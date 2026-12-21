from django.utils.timezone import now
from rest_framework.test import APITestCase
from .models import Application, CompanyProfile, PlacementDrive, StudentProfile, User
from .serializers import InterviewSerializer, OfferSerializer


class StudentPrivacyTests(APITestCase):
    def account(self, name, role):
        return User.objects.create_user(email=name+'@example.org', role=role, registration_verified_at=now())

    def setUp(self):
        self.owner = self.account('applicant', 'STUDENT')
        self.other = self.account('other', 'STUDENT')
        self.employer = self.account('employer', 'COMPANY')
        company = CompanyProfile.objects.create(user=self.employer, company_name='Example')
        self.drive = PlacementDrive.objects.create(company=company, job_title='Graduate',
            package_lpa=5, drive_date=now().date(), application_deadline=now(), target_batch_year=2027)
        for user in (self.owner, self.other):
            StudentProfile.objects.create(user=user, roll_number=str(user.pk),
                cgpa=9, tenth_percentage=90, twelfth_percentage=90, batch_year=2027)
        self.app = Application.objects.create(student=self.owner.student_profile, drive=self.drive)

    def test_visibility(self):
        url = f'/api/applications/{self.app.pk}/'
        self.assertEqual(self.client.get(url).status_code, 401)
        for user, expected in [(self.owner, 200), (self.other, 404), (self.employer, 200),
                               (self.account('elsewhere', 'COMPANY'), 404), (self.account('office','ADMIN'), 200)]:
            self.client.force_authenticate(user=user)
            self.assertEqual(self.client.get(url).status_code, expected)

    def test_recruiter_only_sees_applicants(self):
        self.client.force_authenticate(user=self.employer)
        self.assertEqual(self.client.get('/api/student/list/').status_code, 403)
        response = self.client.get(f'/api/drives/{self.drive.pk}/eligible-students/')
        self.assertEqual([s['email'] for s in response.data['students']], [self.owner.email])

    def test_link_is_fixed(self):
        other = Application.objects.create(student=self.other.student_profile, drive=self.drive)
        for serializer in (InterviewSerializer, OfferSerializer):
            instance = serializer.Meta.model(application=self.app)
            form = serializer(instance, data={'application': other.pk}, partial=True)
            self.assertFalse(form.is_valid())
            self.assertIn('application', form.errors)

