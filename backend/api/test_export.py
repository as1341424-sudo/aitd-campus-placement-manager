from django.test import TestCase
from rest_framework.test import APIClient
from .models import User, PhoneOTP, Department
from .data_export import ExportLimit
from django.core.cache import cache


class ExportTest(TestCase):
    def test_access_and_exclusions(self):
        cache.clear()
        c = APIClient()
        endpoint = '/api/admin/data-export/'
        admin = User.objects.create_superuser('admin@example.org', 'Test!only831')
        normal = User.objects.create_user('person@example.org', 'Test!only831')
        PhoneOTP.objects.create(phone='1234567890',otp='123456')
        Department.objects.create(code='IT',name='IT')
        self.assertEqual(c.post(endpoint).status_code,401)
        c.force_authenticate(user=normal)
        self.assertEqual(c.post(endpoint, {'password':'Test!only831'}).status_code,403)
        c.force_authenticate(user=admin)
        self.assertEqual(c.post(endpoint).status_code,403)
        r = c.post(endpoint, {'password':'Test!only831'})
        self.assertEqual(r.status_code,200)
        self.assertIn('no-store',r['Cache-Control'])
        self.assertNotIn(b'password', r.content)
        self.assertNotIn(b'123456', r.content)
        self.assertEqual(len(r.json()['rows']),3)
