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
        self.assertNotIn('access', response.data)
        self.assertTrue(User.objects.get().registration_verified_at)
        self.assertEqual(User.objects.get().email, 'test@example.org')
        self.assertFalse(RegistrationCode.objects.exists())
        self.assertEqual(self.register(otp=code).status_code, 400)
        self.assertEqual(self.send().status_code, 409)
        self.deliver.assert_called_once()

    def test_recruiter(self):
        self.identity['role'] = 'COMPANY'
        self.assertEqual(self.register().status_code, 400)
        code = self.issue()
        self.assertEqual(self.register(otp=code, company_name='').status_code, 400)
        response = self.register(otp=code)
        self.assertEqual(response.status_code, 201)
        self.assertNotIn('access', response.data)
        response = self.login()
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

    def login(self):
        return self.client.post('/api/auth/login/', dict(email=self.identity['email'],
                                password=self.form['password']), format='json')

    def test_imported_contact(self):
        user = User.objects.create_user(email=self.identity['email'], role='STUDENT',
                                        phone='1234567890')
        self.assertEqual(self.login().data['code'], 'registration_required')
        self.assertEqual(self.send(role='COMPANY').status_code, 409)
        self.deliver.assert_not_called()
        code = self.issue()
        self.assertEqual(self.login().status_code, 403)
        self.assertEqual(self.register(otp=code, phone='', last_name='').status_code, 201)
        self.assertEqual(User.objects.get().phone, '1234567890')
        result = self.login()
        self.assertEqual(result.data['user']['id'], user.id)
        self.assertEqual(self.client.post('/api/auth/refresh/', {'refresh':result.data['refresh']}).status_code, 200)

    def test_existing_company(self):
        self.identity['role'] = 'COMPANY'
        self.assertEqual(self.login().data['code'], 'registration_required')
        user = User.objects.create_user(**self.identity, password=self.form['password'])
        self.assertEqual(self.login().status_code, 403)
        code = self.issue()
        self.assertEqual(self.register(otp=code).status_code, 400)
        self.assertEqual(self.register(otp=code, current_password=self.form['password']).status_code, 201)
        self.assertEqual(self.login().data['user']['id'], user.id)

    def test_old_session_rejected(self):
        from rest_framework_simplejwt.tokens import RefreshToken
        user = User.objects.create_user(**self.identity)
        old = RefreshToken.for_user(user)
        self.assertEqual(self.client.post('/api/auth/refresh/', {'refresh':str(old)}).status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION='Bearer '+str(old.access_token))
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 401)

    def test_password_required_for_both_roles(self):
        for role in ('STUDENT', 'COMPANY'):
            self.identity.update(role=role, email=role.lower()+'@example.org')
            code = self.issue()
            for password in ('', '        ', 'short'):
                self.assertEqual(self.register(otp=code, password=password, password2=password).status_code, 400)
            self.assertFalse(User.objects.exists())
            RegistrationCode.objects.all().delete()
