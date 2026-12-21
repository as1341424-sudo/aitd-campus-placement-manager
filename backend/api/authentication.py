from django.utils.crypto import constant_time_compare, salted_hmac
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken


def registration_required():
    return {'code': 'registration_required', 'detail': 'Please register'}


def password_stamp(user):
    return salted_hmac('portal.jwt.password', user.password, algorithm='sha256').hexdigest()


def session_tokens(user):
    refresh = RefreshToken.for_user(user)
    refresh['pwd_version'] = password_stamp(user)
    if user.registration_verified_at:
        refresh['registered'] = True
    return {'access': str(refresh.access_token), 'refresh': str(refresh)}


class PortalAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if user.role in ('STUDENT', 'COMPANY') and (
                user.needs_registration or not validated_token.get('registered')):
            raise AuthenticationFailed('Please register')
        if not constant_time_compare(validated_token.get('pwd_version', ''), password_stamp(user)):
            raise AuthenticationFailed('Please sign in again.')
        return user


class PortalRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        PortalAuthentication().get_user(self.token_class(attrs['refresh']))
        return super().validate(attrs)
