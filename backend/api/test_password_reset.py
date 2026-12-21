from datetime import timedelta
from unittest.mock import patch

from django.core.cache import cache
from django.utils.timezone import now
from rest_framework.test import APITestCase

from .models import RegistrationCode, User
from .registration import DeliveryUnavailable


class RecoveryTests(APITestCase):
    def setUp(self):
        cache.clear()
        mock = patch('api.registration.deliver')
        self.mail = mock.start()
        self.addCleanup(mock.stop)
        self.original = 'OldSecret!8321'
        self.new = 'Updated!93845secret'
        self.email = 'sample@example.org'

    def create(self, role='STUDENT'):
        return User.objects.create_user(email=self.email, password=self.original,
                                        role=role, registration_verified_at=now() if role in ('STUDENT','COMPANY') else None)

    def send(self):
        return self.client.post('/api/auth/forgot-password/', {'email': self.email.upper()})

    def issue(self):
        res = self.send()
        self.assertEqual(res.status_code, 200)
        email, purpose, code = self.mail.call_args.args
        self.assertEqual((email, purpose), (self.email, 'RESET'))
        self.assertNotIn(code, str(res.data))
        return code

    def reset(self, code, **extra):
        return self.client.post('/api/auth/reset-password/', {
            'email': self.email, 'otp': code, 'password': self.new, 'password2': self.new, **extra})

    def login(self, password):
        return self.client.post('/api/auth/login/', {'email': self.email, 'password': password})

    def test_password_only(self):
        self.create()
        for endpoint in ('student-login', 'student-otp'):
            self.assertEqual(self.client.post('/api/auth/'+endpoint+'/', {'email':self.email}).status_code, 404)
        self.assertEqual(self.client.post('/api/auth/login/', {'email':self.email, 'otp':'123456'}).status_code, 400)
        self.mail.assert_not_called()

    def test_all_roles(self):
        for role in ('ADMIN','FACULTY','STUDENT','COMPANY'):
            self.email = role.lower()+'@example.org'
            user = self.create(role)
            old = self.login(self.original).data
            code = self.issue()
            result = self.reset(code)
            self.assertEqual(result.status_code, 200)
            self.assertNotIn('access', result.data)
            self.assertEqual(self.reset(code).status_code, 400)
            self.assertEqual(self.login(self.original).status_code, 401)
            self.assertEqual(self.login(self.new).data['user']['id'], user.pk)
            self.assertEqual(self.client.get('/api/auth/me/', HTTP_AUTHORIZATION='Bearer '+old['access']).status_code, 401)
            self.assertEqual(self.client.post('/api/auth/refresh/', {'refresh':old['refresh']}).status_code, 401)

    def test_unregistered_and_inactive(self):
        notice = self.send().data
        user = User.objects.create_user(email=self.email, role='STUDENT')
        self.assertEqual(self.send().data, notice)
        user.is_active = False
        user.set_password(self.original)
        user.registration_verified_at = now()
        user.save()
        self.assertEqual(self.send().data, notice)
        self.mail.assert_not_called()

    def test_limits(self):
        self.create()
        code = self.issue()
        self.assertEqual(self.send().status_code, 429)
        wrong = f'{(int(code)+1)%1000000:06d}'
        for _ in range(5):
            self.assertEqual(self.reset(wrong).status_code, 400)
        self.assertEqual(self.reset(code).status_code, 400)

    def test_password_and_expiry(self):
        self.create()
        code = self.issue()
        self.assertEqual(self.reset(code, password2='other').status_code, 400)
        self.assertEqual(self.reset(code, password='abc', password2='abc').status_code, 400)
        self.assertEqual(self.reset(code, password=self.original, password2=self.original).status_code, 400)
        RegistrationCode.objects.update(sent_at=now()-timedelta(minutes=6))
        self.assertEqual(self.reset(code).status_code, 400)

    def test_delivery_and_purpose(self):
        self.create()
        self.mail.side_effect = DeliveryUnavailable()
        self.assertEqual(self.send().status_code, 503)
        self.assertFalse(RegistrationCode.objects.exists())
        self.mail.side_effect = None
        code = self.issue()
        RegistrationCode.objects.update(role='STUDENT')
        self.assertEqual(self.reset(code).status_code, 400)
