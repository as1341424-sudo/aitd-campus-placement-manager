from datetime import timedelta
from unittest.mock import patch
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient
from .models import RegistrationCode, User, CompanyProfile
from .registration import DeliveryUnavailable


class RegistrationTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.identity = dict(email='Test@example.org', role='STUDENT')
        self.form = dict(first_name='Test', last_name='Person', password='Sample!12345x',
                         password2='Sample!12345x', company_name='Test Co')
        mock = patch('api.registration.deliver')
        self.deliver = mock.start()
        self.addCleanup(mock.stop)

    def send(self, **changes):
        return self.client.post('/api/auth/send-otp/', {**self.identity, **changes}, format='json')

    def register(self, **changes):
        return self.client.post('/api/auth/register/', {**self.identity, **self.form, **changes}, format='json')

    def issue(self):
        response = self.send()
        self.assertEqual(response.status_code, 200)
        code = self.deliver.call_args.args[2]
        self.assertRegex(code, r'^[0-9]{6}$')
        self.assertNotIn(code, str(response.data))
        self.assertNotEqual(RegistrationCode.objects.get().digest, code)
        return code

    def test_student(self):
        code = self.issue()
        self.assertEqual(self.register().status_code, 400)
        self.assertEqual(self.register(otp=code, email='other@example.org').status_code, 400)
        self.assertEqual(self.register(otp=code, role='COMPANY').status_code, 400)
        self.assertEqual(self.register(otp=code, role='ADMIN').status_code, 400)
        self.assertEqual(self.register(otp=code, password2='bad').status_code, 400)
        self.assertFalse(User.objects.exists())
        response = self.register(otp=code)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['user']['role'], 'STUDENT')
        self.assertEqual(User.objects.get().email, 'test@example.org')
        self.assertFalse(RegistrationCode.objects.exists())
        self.assertEqual(self.register(otp=code).status_code, 400)
        self.assertEqual(self.send().status_code, 200)
        self.deliver.assert_called_once()

    def test_recruiter(self):
        self.identity['role'] = 'COMPANY'
        self.assertEqual(self.register().status_code, 400)
        code = self.issue()
        self.assertEqual(self.register(otp=code, company_name='').status_code, 400)
        response = self.register(otp=code)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['user']['role'], 'COMPANY')
        self.assertFalse(CompanyProfile.objects.get().is_verified)
        self.client.credentials(HTTP_AUTHORIZATION='Bearer '+response.data['access'])
        self.assertEqual(self.client.get('/api/company/dashboard/').status_code, 200)

    def test_expiry_and_resend(self):
        code = self.issue()
        self.assertEqual(self.send().status_code, 429)
        row = RegistrationCode.objects.get()
        row.sent_at -= timedelta(minutes=6)
        row.save()
        self.assertEqual(self.register(otp=code).status_code, 400)
        with patch('api.registration.secrets.randbelow', return_value=(int(code)+1)%1000000):
            new = self.issue()
        self.assertEqual(self.register(otp=code).status_code, 400)
        self.assertEqual(self.register(otp=new).status_code, 201)

    def test_attempts(self):
        code = self.issue()
        for _ in range(5):
            self.assertEqual(self.register(otp=f'{(int(code)+1)%1000000:06d}').status_code,400)
        self.assertEqual(self.register(otp=code).status_code,400)
        self.assertFalse(User.objects.exists())

    def test_delivery_error(self):
        self.deliver.side_effect = DeliveryUnavailable()
        self.assertEqual(self.send().status_code,503)
        self.assertFalse(RegistrationCode.objects.exists())
        self.assertEqual(self.send(role='ADMIN').status_code,400)
        self.assertEqual(self.send(email='abc').status_code,400)

    def test_delivery_failure_during_resend_keeps_original_code(self):
        code = self.issue()
        row = RegistrationCode.objects.get()
        row.sent_at -= timedelta(seconds=65)
        row.save()
        self.deliver.side_effect = DeliveryUnavailable()
        self.assertEqual(self.send().status_code, 503)
        self.assertEqual(self.register(otp=code).status_code, 201)

    def test_cooldown_shared_across_roles_and_email_case(self):
        self.issue()
        self.assertEqual(self.send(email='TEST@example.org', role='COMPANY').status_code, 429)
        self.deliver.assert_called_once()
