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
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CompanyProfile, RegistrationCode, User
from .serializers import UserSerializer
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


class Destination(serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    role = serializers.ChoiceField(choices=['STUDENT', 'COMPANY'])

    def validate_email(self, value):
        return value.strip().lower()


class Signup(Destination):
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    company_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    phone = serializers.RegexField(r'^[0-9]{10}$', required=False, allow_blank=True)
    otp = serializers.RegexField(r'^[0-9]{6}$', write_only=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    password2 = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate(self, data):
        if data['role'] == 'COMPANY' and not data.get('company_name'):
            raise serializers.ValidationError('Enter your company name.')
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
    account = 'student' if role == 'STUDENT' else 'recruiter'
    message = {
        'From': {'Email': sender, 'Name': 'AITD Placement Portal'},
        'To': [{'Email': email}],
        'Subject': 'Verify your placement portal email',
        'TextPart': (f'Your {account} registration code is {code}. It expires in five minutes. '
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


class SendOTPView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [SendLimit]

    def post(self, request):
        serializer = Destination(data=request.data)
        serializer.is_valid(raise_exception=True)
        email, role = (serializer.validated_data[k] for k in ('email', 'role'))
        now = timezone.now()
        RegistrationCode.objects.filter(sent_at__lt=now - timedelta(days=1)).delete()
        code = f'{secrets.randbelow(1000000):06d}'
        with transaction.atomic():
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
            row.digest = digest(email, role, code)
            row.save()
            if not User.objects.filter(email__iexact=email).exists():
                deliver(email, role, code)
        return Response({'message': 'If this email is available, a code has been sent. Already registered? Sign in.'})


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [VerifyLimit]

    def post(self, request):
        serializer = Signup(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        email, role, code = data['email'], data['role'], data.pop('otp')
        company = data.pop('company_name', '')
        invalid = {'detail': 'Invalid or expired code. Check the latest email or request a new code.'}
        with transaction.atomic():
            row = RegistrationCode.objects.select_for_update().filter(email=email, role=role).first()
            if not row or row.attempts >= 5 or row.sent_at <= timezone.now() - timedelta(minutes=5):
                return Response(invalid, status=400)
            if not constant_time_compare(row.digest, digest(email, role, code)):
                row.attempts += 1
                row.save(update_fields=['attempts'])
                return Response(invalid, status=400)
            if User.objects.filter(email__iexact=email).exists():
                return Response(invalid, status=400)
            row.delete()
            user = User.objects.create_user(**data)
            if role == 'COMPANY':
                CompanyProfile.objects.create(user=user, company_name=company, industry='OTHER',
                                              hr_name=user.full_name[:100], hr_email=email, hr_phone=user.phone)
            refresh = RefreshToken.for_user(user)
            return Response({'user': UserSerializer(user).data, 'access': str(refresh.access_token),
                             'refresh': str(refresh)}, status=201)
