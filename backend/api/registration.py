import base64
import json
import os
import secrets
from datetime import timedelta
from http.client import HTTPException
from urllib.request import Request, urlopen

from django.db import transaction
from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac
from rest_framework import serializers
from rest_framework.exceptions import APIException, Throttled
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import CompanyProfile, RegistrationCode, User
from django.core.exceptions import ValidationError as PasswordError
from django.contrib.auth.password_validation import validate_password


class DeliveryUnavailable(APIException):
    status_code = 503
    default_detail = 'Email delivery is unavailable. Please try again later or contact the placement office.'


class SendLimit(AnonRateThrottle):
    scope = 'registration_send'
    rate = '12/hour'


class VerifyLimit(AnonRateThrottle):
    scope = 'registration_check'
    rate = '40/hour'


class CodeVerifyLimit(AnonRateThrottle):
    scope = 'email_code_attempt'
    rate = '40/hour'

    def get_cache_key(self, request, view):
        email = request.data.get('email', '') if isinstance(request.data, dict) else ''
        email = email.strip().lower()[:254] if isinstance(email, str) else ''
        return self.scope + ':' + salted_hmac('otp.rate', email, algorithm='sha256').hexdigest()


class CodeSendLimit(CodeVerifyLimit):
    scope = 'email_code_send'
    rate = '12/hour'


def eligible_contact(email, role):
    accounts = list(User.objects.select_for_update().filter(email__iexact=email)[:2])
    if not accounts:
        return True, None
    user = accounts[0]
    allowed = (len(accounts) == 1 and user.role == role and user.needs_registration
               and user.is_active and not user.is_staff and not user.is_superuser)
    return allowed, user


class EmailAddress(serializers.Serializer):
    email = serializers.EmailField(max_length=254)

    def validate_email(self, value):
        return value.strip().lower()


class Destination(EmailAddress):
    role = serializers.ChoiceField(choices=['STUDENT', 'COMPANY'])


class Signup(Destination):
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100, allow_blank=True, required=False, default='')
    current_password = serializers.CharField(required=False, write_only=True, trim_whitespace=False, max_length=128)
    company_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    phone = serializers.RegexField(r'^[0-9]{10}$', required=False, allow_blank=True)
    otp = serializers.RegexField(r'^[0-9]{6}$', write_only=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    password2 = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate(self, data):
        if data['role'] == 'COMPANY' and not data.get('company_name'):
            raise serializers.ValidationError('Enter your company name.')
        if not data['password'].strip():
            raise serializers.ValidationError('Enter a password.')
        if data['password'] != data.pop('password2'):
            raise serializers.ValidationError('Passwords do not match.')
        validate_password(data['password'], User(email=data['email'], first_name=data['first_name'], last_name=data['last_name']))
        return data


def digest(email, role, code):
    return salted_hmac('portal.registration', f'{email}|{role}|{code}', algorithm='sha256').hexdigest()


def deliver(email, role, code):
    key = os.environ.get('MAILJET_API_KEY', '').strip()
    secret = os.environ.get('MAILJET_SECRET_KEY', '').strip()
    sender = os.environ.get('MAILJET_SENDER_EMAIL', '').strip()
    if not (key and secret and sender):
        raise DeliveryUnavailable()
    purpose = {'COMPANY': 'recruiter registration', 'STUDENT': 'student registration',
               'RESET': 'password reset'}[role]
    message = {
        'From': {'Email': sender, 'Name': 'AITD Placement Portal'},
        'To': [{'Email': email}],
        'Subject': 'Reset your placement portal password' if role == 'RESET' else 'Verify your placement portal email',
        'TextPart': (f'Your {purpose} code is {code}. It expires in five minutes. '
                     'Enter it only on the AITD Placement Portal. Never share this code. '
                     'If you did not request it, ignore this email.'),
        'TrackOpens': 'disabled',
        'TrackClicks': 'disabled',
    }
    auth = base64.b64encode(f'{key}:{secret}'.encode()).decode()
    req = Request('https://api.mailjet.com/v3.1/send',
                  data=json.dumps({'Messages': [message]}).encode(),
                  headers={'Content-Type': 'application/json', 'Authorization': 'Basic ' + auth})
    try:
        with urlopen(req, timeout=10) as response:
            result = json.load(response)['Messages'][0]
            if (response.status != 200 or result['Status'] != 'success'
                    or not result['To'][0]['MessageID']):
                raise DeliveryUnavailable()
    except (OSError, HTTPException, ValueError, KeyError, IndexError, TypeError):
        raise DeliveryUnavailable() from None


RESET_NOTICE = 'If your account is eligible, check your email for a password reset code.'


def recovery_user(email):
    matches = list(User.objects.select_for_update().filter(email__iexact=email)[:2])
    if len(matches) == 1:
        user = matches[0]
        if user.is_active and user.has_usable_password() and not user.needs_registration:
            return user


def reset_digest(user, code):
    # Bind the reset to this account and invalidate it on any password change.
    return digest(user.email.lower(), 'RESET', f'{user.pk}|{user.password}|{code}')


def valid_code(row, expected):
    if not row or row.attempts >= 5 or row.sent_at <= timezone.now() - timedelta(minutes=5):
        return False
    if not constant_time_compare(row.digest, expected):
        row.attempts += 1
        row.save(update_fields=['attempts'])
        return False
    return True


class SendOTPView(APIView):
    reset_mode = False
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [SendLimit, CodeSendLimit]

    def post(self, request):
        serializer = (EmailAddress if self.reset_mode else Destination)(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        role = 'RESET' if self.reset_mode else serializer.validated_data['role']
        now = timezone.now()
        RegistrationCode.objects.filter(sent_at__lt=now - timedelta(days=1)).delete()
        code = f'{secrets.randbelow(1000000):06d}'
        with transaction.atomic():
            contact = None
            if self.reset_mode:
                contact = recovery_user(email)
                if not contact:
                    return Response({'message': RESET_NOTICE})
            else:
                allowed, contact = eligible_contact(email, role)
                if not allowed:
                    return Response({'detail': 'This email is unavailable for registration. Check your role or sign in.'}, status=409)
            row, created = RegistrationCode.objects.select_for_update().get_or_create(
                email=email, defaults={'role': role, 'sent_at': now, 'window_start': now, 'digest': ''})
            if not created and row.sent_at > now - timedelta(seconds=60):
                raise Throttled(60, 'Wait a minute before requesting another code.')
            if row.window_start <= now - timedelta(hours=1):
                row.window_start, row.sends = now, 0
            if row.sends >= 5:
                raise Throttled(3600, 'Too many requests for this email.')
            row.role, row.sent_at, row.attempts = role, now, 0
            row.sends += 1
            row.digest = reset_digest(contact, code) if self.reset_mode else digest(email, role, code)
            row.save()
            deliver(email, role, code)
        if self.reset_mode:
            return Response({'message': RESET_NOTICE})
        return Response({'message': 'Registration code sent.',
                         'requires_password': bool(contact and contact.has_usable_password())})


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [VerifyLimit, CodeVerifyLimit]

    def post(self, request):
        serializer = Signup(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        email, role, code = data['email'], data['role'], data.pop('otp')
        company = data.pop('company_name', '')
        invalid = {'detail': 'Invalid or expired code. Check the latest email or request a new code.'}
        with transaction.atomic():
            row = RegistrationCode.objects.select_for_update().filter(email=email, role=role).first()
            if not valid_code(row, digest(email, role, code)):
                return Response(invalid, status=400)
            allowed, user = eligible_contact(email, role)
            if not allowed:
                return Response(invalid, status=400)
            current = data.pop('current_password', '')
            if user and user.has_usable_password() and not user.check_password(current):
                row.attempts += 1
                row.save(update_fields=['attempts'])
                return Response({'detail': 'Check your current password.'}, status=400)
            if not user:
                user = User(email=email, role=role)
            user.first_name = data['first_name']
            user.last_name = data['last_name']
            user.phone = data.get('phone') or user.phone
            user.set_password(data['password'])
            user.registration_verified_at = timezone.now()
            user.save()
            if role == 'COMPANY':
                CompanyProfile.objects.get_or_create(user=user, defaults={
                    'company_name': company, 'industry': 'OTHER', 'hr_name': user.full_name[:100],
                    'hr_email': email, 'hr_phone': user.phone})
            row.delete()
            return Response({'message': 'Email verified. Please sign in.'}, status=201)


class SendResetCode(SendOTPView):
    reset_mode = True


class ResetForm(EmailAddress):
    otp = serializers.RegexField(r'^[0-9]{6}$', write_only=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    password2 = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate(self, data):
        if not data['password'].strip() or data['password'] != data['password2']:
            raise serializers.ValidationError('Enter and confirm your new password.')
        return data


class ResetPassword(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [VerifyLimit, CodeVerifyLimit]

    def post(self, request):
        form = ResetForm(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        email, password = data['email'], data['password']
        with transaction.atomic():
            user = recovery_user(email)
            row = RegistrationCode.objects.select_for_update().filter(email=email, role='RESET').first()
            if not user or not valid_code(row, reset_digest(user, data['otp'])):
                return Response({'detail': 'Invalid or expired reset code.'}, status=400)
            try:
                validate_password(password, user)
            except PasswordError as error:
                return Response({'password': error.messages}, status=400)
            if user.check_password(password):
                return Response({'detail': 'Choose a different password.'}, status=400)
            user.set_password(password)
            user.save(update_fields=['password'])
            row.delete()
        return Response({'message': 'Password reset. Please sign in.', 'role': user.role})
