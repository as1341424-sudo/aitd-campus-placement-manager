import random
from rest_framework import generics, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Q, Avg, Max, Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import (
    User, PhoneOTP, Department, StudentProfile, StudentProject,
    StudentCertification, StudentInternship, CompanyProfile,
    PlacementDrive, Application, Interview, Offer, Notification, Announcement
)
from .serializers import (
    RegisterSerializer, UserSerializer, ChangePasswordSerializer,
    DepartmentSerializer, StudentProfileSerializer, StudentProfileUpdateSerializer,
    StudentListSerializer, StudentProjectSerializer, StudentCertificationSerializer,
    StudentInternshipSerializer, CompanyProfileSerializer, CompanyListSerializer,
    PlacementDriveSerializer, PlacementDriveCreateSerializer,
    ApplicationSerializer, ApplicationStatusUpdateSerializer,
    InterviewSerializer, OfferSerializer,
    NotificationSerializer, AnnouncementSerializer
)
from .permissions import IsAdminOrTPO, IsStudent, IsCompany, IsFaculty, IsAdminOrFaculty, IsAdminOrCompany


# ─────────────────────────────────────────────
#  AUTH VIEWS
# ─────────────────────────────────────────────
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)

class SendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone')
        if not isinstance(phone, str):
            return Response(
                {'error': 'Please provide a valid 10-digit mobile number.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        phone = phone.strip()
        clean_phone = ''.join(filter(str.isdigit, phone))
        if len(clean_phone) < 10:
            return Response(
                {'error': 'Please provide a valid 10-digit mobile number.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        clean_phone = clean_phone[-10:]

        if User.objects.filter(phone=clean_phone).exists() or StudentProfile.objects.filter(phone=clean_phone).exists():
            return Response(
                {'error': f'An account with mobile number +91 {clean_phone} already exists. Please Sign In.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        otp = f'{random.randint(100000, 999999)}'
        PhoneOTP.objects.create(phone=clean_phone, otp=otp)

        return Response({
            'success': True,
            'message': f'Verification OTP sent to +91 {clean_phone}',
            'phone': clean_phone,
            'otp': otp,
        }, status=status.HTTP_200_OK)


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone')
        if not isinstance(phone, str):
            return Response(
                {'error': 'Please provide a valid 10-digit mobile number.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        phone = phone.strip()
        otp = request.data.get('otp')
        if not isinstance(otp, str):
            return Response({'error': 'Please provide the 6-digit OTP.'}, status=status.HTTP_400_BAD_REQUEST)
        otp = otp.strip()

        clean_phone = ''.join(filter(str.isdigit, phone))
        if len(clean_phone) < 10:
            return Response({'error': 'Please provide a valid 10-digit mobile number.'}, status=status.HTTP_400_BAD_REQUEST)

        clean_phone = clean_phone[-10:]

        if not otp:
            return Response({'error': 'Please provide the 6-digit OTP.'}, status=status.HTTP_400_BAD_REQUEST)

        otp_record = PhoneOTP.objects.filter(phone=clean_phone, otp=otp).order_by('-created_at').first()
        if not otp_record:
            return Response({'error': 'Invalid OTP code. Please enter the correct 6-digit OTP.'}, status=status.HTTP_400_BAD_REQUEST)

        if otp_record.is_expired():
            return Response({'error': 'OTP has expired. Please request a new OTP.'}, status=status.HTTP_400_BAD_REQUEST)

        otp_record.is_verified = True
        otp_record.save()

        return Response({
            'success': True,
            'verified': True,
            'message': 'Mobile number verified successfully!'
        }, status=status.HTTP_200_OK)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        if not isinstance(request.data.get('email'), str) or not isinstance(request.data.get('password'), str):
            return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)
        email = (request.data.get('email') or '').strip().lower()
        password = request.data.get('password') or ''
        user = authenticate(request, email=email, password=password)
        if not user:
            # Look up email case-insensitively; passwords remain case-sensitive.
            try:
                db_user = User.objects.get(email__iexact=email)
                user = authenticate(request, email=db_user.email, password=password)
            except (User.DoesNotExist, User.MultipleObjectsReturned):
                pass
        if user:
            if not user.is_active:
                return Response({'error': 'Account is disabled.'}, status=status.HTTP_403_FORBIDDEN)
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            })
        return Response({'error': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response({'error': 'Old password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'message': 'Password changed successfully.'})


# ─────────────────────────────────────────────
#  DEPARTMENT VIEWS
# ─────────────────────────────────────────────
class DepartmentListView(generics.ListCreateAPIView):
    queryset = Department.objects.filter(is_active=True)
    serializer_class = DepartmentSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrTPO()]
        return [IsAuthenticated()]


class DepartmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdminOrTPO]


# ─────────────────────────────────────────────
#  STUDENT VIEWS
# ─────────────────────────────────────────────
class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = StudentProfile.objects.get(user=request.user)
            serializer = StudentProfileSerializer(profile)
            return Response(serializer.data)
        except StudentProfile.DoesNotExist:
            return Response({'error': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)

    def post(self, request):
        if StudentProfile.objects.filter(user=request.user).exists():
            return Response({'error': 'Profile already exists.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = StudentProfileUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def put(self, request):
        try:
            profile = StudentProfile.objects.get(user=request.user)
            serializer = StudentProfileUpdateSerializer(profile, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(StudentProfileSerializer(profile).data)
        except StudentProfile.DoesNotExist:
            return Response({'error': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)


class StudentProfileDetailView(generics.RetrieveAPIView):
    queryset = StudentProfile.objects.all()
    serializer_class = StudentProfileSerializer
    permission_classes = [IsAdminOrFaculty]


class StudentListView(generics.ListAPIView):
    serializer_class = StudentListSerializer
    permission_classes = [IsAdminOrFaculty]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['roll_number', 'user__first_name', 'user__last_name', 'user__email', 'skills']
    ordering_fields = ['cgpa', 'batch_year', 'created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = StudentProfile.objects.select_related('user', 'department')
        dept = self.request.query_params.get('department')
        batch = self.request.query_params.get('batch_year')
        min_cgpa = self.request.query_params.get('min_cgpa')
        max_backlogs = self.request.query_params.get('max_backlogs')
        status_filter = self.request.query_params.get('placement_status')
        if dept:
            qs = qs.filter(department__code=dept)
        if batch:
            qs = qs.filter(batch_year=batch)
        if min_cgpa:
            qs = qs.filter(cgpa__gte=min_cgpa)
        if max_backlogs is not None:
            qs = qs.filter(active_backlogs__lte=max_backlogs)
        if status_filter:
            qs = qs.filter(placement_status=status_filter)
        return qs


class StudentProjectView(generics.ListCreateAPIView):
    serializer_class = StudentProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudentProject.objects.filter(student__user=self.request.user)

    def perform_create(self, serializer):
        profile = StudentProfile.objects.get(user=self.request.user)
        serializer.save(student=profile)


class StudentProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StudentProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudentProject.objects.filter(student__user=self.request.user)


class StudentCertificationView(generics.ListCreateAPIView):
    serializer_class = StudentCertificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudentCertification.objects.filter(student__user=self.request.user)

    def perform_create(self, serializer):
        profile = StudentProfile.objects.get(user=self.request.user)
        serializer.save(student=profile)


class StudentCertificationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StudentCertificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudentCertification.objects.filter(student__user=self.request.user)


class StudentInternshipView(generics.ListCreateAPIView):
    serializer_class = StudentInternshipSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudentInternship.objects.filter(student__user=self.request.user)

    def perform_create(self, serializer):
        profile = StudentProfile.objects.get(user=self.request.user)
        serializer.save(student=profile)


class StudentInternshipDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StudentInternshipSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudentInternship.objects.filter(student__user=self.request.user)


class StudentDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = StudentProfile.objects.get(user=request.user)
        except StudentProfile.DoesNotExist:
            return Response({'error': 'Complete your profile first.'}, status=404)

        apps = Application.objects.filter(student=profile)
        eligible_drives = [
            d for d in PlacementDrive.objects.filter(
                status__in=['OPEN', 'UPCOMING'],
                target_batch_year=profile.batch_year
            )
            if d.check_eligibility(profile)[0]
        ]

        return Response({
            'cgpa': profile.cgpa,
            'placement_status': profile.placement_status,
            'total_applications': apps.count(),
            'shortlisted': apps.filter(status='SHORTLISTED').count(),
            'selected': apps.filter(status='SELECTED').count(),
            'rejected': apps.filter(status='REJECTED').count(),
            'eligible_drives_count': len(eligible_drives),
            'unread_notifications': Notification.objects.filter(user=request.user, is_read=False).count(),
            'recent_applications': ApplicationSerializer(apps.order_by('-applied_at')[:5], many=True).data,
            'upcoming_drives': PlacementDriveSerializer(eligible_drives[:5], many=True).data,
        })


# ─────────────────────────────────────────────
#  COMPANY VIEWS
# ─────────────────────────────────────────────
class CompanyProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = CompanyProfile.objects.get(user=request.user)
            return Response(CompanyProfileSerializer(profile).data)
        except CompanyProfile.DoesNotExist:
            return Response({'error': 'Company profile not found.'}, status=404)

    def post(self, request):
        if CompanyProfile.objects.filter(user=request.user).exists():
            return Response({'error': 'Company profile already exists.'}, status=400)
        serializer = CompanyProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=201)

    def put(self, request):
        profile = get_object_or_404(CompanyProfile, user=request.user)
        serializer = CompanyProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class CompanyListView(generics.ListAPIView):
    queryset = CompanyProfile.objects.all()
    serializer_class = CompanyListSerializer
    permission_classes = [IsAdminOrFaculty]
    filter_backends = [filters.SearchFilter]
    search_fields = ['company_name', 'industry', 'location']


class CompanyDetailView(generics.RetrieveAPIView):
    queryset = CompanyProfile.objects.all()
    serializer_class = CompanyProfileSerializer
    permission_classes = [IsAuthenticated]


class CompanyVerifyView(APIView):
    permission_classes = [IsAdminOrTPO]

    def post(self, request, pk):
        company = get_object_or_404(CompanyProfile, pk=pk)
        company.is_verified = True
        company.save()
        Notification.objects.create(
            user=company.user,
            title='Company Verified',
            message=f'Your company {company.company_name} has been verified by the TPO.',
            notification_type='GENERAL'
        )
        return Response({'message': 'Company verified successfully.'})


class CompanyDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            company = CompanyProfile.objects.get(user=request.user)
        except CompanyProfile.DoesNotExist:
            return Response({'error': 'Company profile not found.'}, status=404)
        drives = PlacementDrive.objects.filter(company=company)
        all_apps = Application.objects.filter(drive__in=drives)
        return Response({
            'total_drives': drives.count(),
            'open_drives': drives.filter(status__in=['OPEN', 'UPCOMING']).count(),
            'total_applications': all_apps.count(),
            'shortlisted': all_apps.filter(status='SHORTLISTED').count(),
            'selected': all_apps.filter(status='SELECTED').count(),
            'recent_drives': PlacementDriveSerializer(drives.order_by('-created_at')[:5], many=True).data,
        })


# ─────────────────────────────────────────────
#  PLACEMENT DRIVE VIEWS
# ─────────────────────────────────────────────
class DriveListView(generics.ListAPIView):
    serializer_class = PlacementDriveSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['job_title', 'company__company_name', 'location']
    ordering_fields = ['drive_date', 'package_lpa', 'created_at']
    ordering = ['-drive_date']

    def get_queryset(self):
        qs = PlacementDrive.objects.select_related('company').prefetch_related('eligible_branches')
        role = self.request.user.role
        if role == 'COMPANY':
            return qs.filter(company__user=self.request.user)
        status_filter = self.request.query_params.get('status')
        dept = self.request.query_params.get('department')
        batch = self.request.query_params.get('batch_year')
        if status_filter:
            qs = qs.filter(status=status_filter)
        if dept:
            qs = qs.filter(eligible_branches__code=dept)
        if batch:
            qs = qs.filter(target_batch_year=batch)
        return qs


class DriveCreateView(generics.CreateAPIView):
    serializer_class = PlacementDriveCreateSerializer
    permission_classes = [IsAdminOrCompany]

    def perform_create(self, serializer):
        if self.request.user.role == 'COMPANY':
            try:
                company = CompanyProfile.objects.get(user=self.request.user)
            except CompanyProfile.DoesNotExist:
                raise ValidationError({'error': 'Complete your company profile before creating a drive.'})
        else:
            company_id = self.request.data.get('company_id')
            if not company_id:
                raise ValidationError({'error': 'Please select a hiring company.'})
            try:
                company = CompanyProfile.objects.get(id=company_id)
            except (CompanyProfile.DoesNotExist, ValueError, TypeError):
                raise ValidationError({'error': 'Invalid hiring company selected.'})
        drive = serializer.save(company=company, created_by=self.request.user)
        # Notify eligible students
        self._notify_eligible_students(drive)

    def _notify_eligible_students(self, drive):
        students = StudentProfile.objects.filter(
            batch_year=drive.target_batch_year,
            placement_status='ACTIVE'
        )
        notifications = []
        for student in students:
            is_eligible, _ = drive.check_eligibility(student)
            if is_eligible:
                notifications.append(Notification(
                    user=student.user,
                    title=f'New Drive: {drive.job_title} at {drive.company.company_name}',
                    message=f'{drive.company.company_name} is hiring for {drive.job_title} ({drive.package_lpa} LPA). Deadline: {drive.application_deadline.strftime("%d %b %Y")}.',
                    notification_type='DRIVE',
                    link=f'/drives/{drive.id}/'
                ))
        Notification.objects.bulk_create(notifications)


class DriveDetailView(generics.RetrieveAPIView):
    queryset = PlacementDrive.objects.all()
    serializer_class = PlacementDriveSerializer
    permission_classes = [IsAuthenticated]


class DriveUpdateView(generics.UpdateAPIView):
    queryset = PlacementDrive.objects.all()
    serializer_class = PlacementDriveCreateSerializer
    permission_classes = [IsAdminOrCompany]

    def get_queryset(self):
        if self.request.user.role == 'COMPANY':
            return PlacementDrive.objects.filter(company__user=self.request.user)
        return PlacementDrive.objects.all()


class DriveEligibleStudentsView(APIView):
    permission_classes = [IsAdminOrCompany]

    def get(self, request, pk):
        qs = (
            PlacementDrive.objects.filter(company__user=request.user)
            if request.user.role == 'COMPANY'
            else PlacementDrive.objects.all()
        )
        drive = get_object_or_404(qs, pk=pk)
        students = StudentProfile.objects.filter(
            batch_year=drive.target_batch_year,
            placement_status='ACTIVE'
        ).select_related('user', 'department')
        eligible = [s for s in students if drive.check_eligibility(s)[0]]
        return Response({
            'total_eligible': len(eligible),
            'students': StudentListSerializer(eligible, many=True).data
        })


class CheckEligibilityView(APIView):
    permission_classes = [IsStudent]

    def get(self, request, pk):
        drive = get_object_or_404(PlacementDrive, pk=pk)
        try:
            profile = StudentProfile.objects.get(user=request.user)
        except StudentProfile.DoesNotExist:
            return Response({'error': 'Complete your profile first.'}, status=404)
        is_eligible, reasons = drive.check_eligibility(profile)
        match_score = drive.compute_match_score(profile)
        return Response({
            'is_eligible': is_eligible,
            'match_score': match_score,
            'reasons': reasons,
            'drive': PlacementDriveSerializer(drive).data,
        })


# ─────────────────────────────────────────────
#  APPLICATION VIEWS
# ─────────────────────────────────────────────
class ApplicationListView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STUDENT':
            return Application.objects.filter(student__user=user).select_related('student', 'drive', 'drive__company')
        if user.role == 'COMPANY':
            return Application.objects.filter(drive__company__user=user).select_related('student', 'drive', 'drive__company')
        return Application.objects.all().select_related('student', 'drive', 'drive__company')


class ApplyView(APIView):
    permission_classes = [IsStudent]

    def post(self, request, drive_id):
        try:
            profile = StudentProfile.objects.get(user=request.user)
            drive = PlacementDrive.objects.get(pk=drive_id)
        except (StudentProfile.DoesNotExist, PlacementDrive.DoesNotExist):
            return Response({'error': 'Profile or Drive not found.'}, status=404)

        if drive.status not in ['OPEN', 'UPCOMING']:
            return Response({'error': 'Drive is not accepting applications.'}, status=400)

        if Application.objects.filter(student=profile, drive=drive).exists():
            return Response({'error': 'Already applied.'}, status=400)

        if timezone.now() > drive.application_deadline:
            return Response({'error': 'Application deadline has passed.'}, status=400)

        is_eligible, reasons = drive.check_eligibility(profile)
        match_score = drive.compute_match_score(profile)

        app = Application.objects.create(
            student=profile,
            drive=drive,
            cover_letter=request.data.get('cover_letter', ''),
            is_eligible=is_eligible,
            eligibility_reasons='; '.join(reasons),
            match_score=match_score,
        )
        # Notify TPO/Admin
        admins = User.objects.filter(role='ADMIN')
        for admin in admins:
            Notification.objects.create(
                user=admin,
                title='New Application',
                message=f'{profile.user.full_name} applied for {drive.job_title} at {drive.company.company_name}.',
                notification_type='APPLICATION'
            )
        return Response(ApplicationSerializer(app).data, status=201)


class ApplicationDetailView(generics.RetrieveAPIView):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]


class ApplicationStatusUpdateView(APIView):
    permission_classes = [IsAdminOrCompany]

    def patch(self, request, pk):
        qs = (
            Application.objects.filter(drive__company__user=request.user)
            if request.user.role == 'COMPANY'
            else Application.objects.all()
        )
        app = get_object_or_404(qs, pk=pk)
        old_status = app.status
        serializer = ApplicationStatusUpdateSerializer(app, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        # Notify student
        if app.status != old_status:
            status_messages = {
                'SHORTLISTED': f'Congratulations! You have been shortlisted for {app.drive.job_title} at {app.drive.company.company_name}.',
                'SELECTED': f'Excellent! You have been SELECTED for {app.drive.job_title} at {app.drive.company.company_name}. Package: {app.package_offered or app.drive.package_lpa} LPA.',
                'REJECTED': f'We regret to inform you that your application for {app.drive.job_title} at {app.drive.company.company_name} was not successful.',
                'INTERVIEW': f'You are invited for an interview for {app.drive.job_title} at {app.drive.company.company_name}.',
                'TEST': f'You are scheduled for an aptitude test for {app.drive.job_title} at {app.drive.company.company_name}.',
            }
            msg = status_messages.get(app.status, f'Your application status has been updated to {app.status}.')
            Notification.objects.create(
                user=app.student.user,
                title=f'Application Update: {app.status}',
                message=msg,
                notification_type='APPLICATION'
            )
            if app.status == 'SELECTED':
                app.student.placement_status = 'PLACED'
                app.student.save()
        return Response(ApplicationSerializer(app).data)


class WithdrawApplicationView(APIView):
    permission_classes = [IsStudent]

    def post(self, request, pk):
        app = get_object_or_404(Application, pk=pk, student__user=request.user)
        if app.status in ['SELECTED', 'REJECTED']:
            return Response({'error': 'Cannot withdraw from finalized application.'}, status=400)
        app.status = 'WITHDRAWN'
        app.save()
        return Response({'message': 'Application withdrawn.'})


# ─────────────────────────────────────────────
#  INTERVIEW VIEWS
# ─────────────────────────────────────────────
class InterviewListView(generics.ListCreateAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrCompany()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STUDENT':
            return Interview.objects.filter(application__student__user=user)
        if user.role == 'COMPANY':
            return Interview.objects.filter(application__drive__company__user=user)
        return Interview.objects.all()

    def perform_create(self, serializer):
        application = serializer.validated_data['application']
        if self.request.user.role == 'COMPANY' and application.drive.company.user != self.request.user:
            raise ValidationError({'application': 'You can only schedule interviews for your own company drives.'})
        interview = serializer.save()
        Notification.objects.create(
            user=interview.application.student.user,
            title=f'Interview Scheduled: {interview.round_name}',
            message=f'Your {interview.round_name} for {interview.application.drive.job_title} is scheduled on {interview.scheduled_at.strftime("%d %b %Y at %I:%M %p")}. Venue: {interview.venue}.',
            notification_type='INTERVIEW'
        )


class InterviewDetailView(generics.RetrieveUpdateAPIView):
    queryset = Interview.objects.all()
    serializer_class = InterviewSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH'):
            return [IsAdminOrCompany()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STUDENT':
            return Interview.objects.filter(application__student__user=user)
        if user.role == 'COMPANY':
            return Interview.objects.filter(application__drive__company__user=user)
        return Interview.objects.all()


# ─────────────────────────────────────────────
#  OFFER VIEWS
# ─────────────────────────────────────────────
class OfferListView(generics.ListCreateAPIView):
    serializer_class = OfferSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminOrCompany()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STUDENT':
            return Offer.objects.filter(application__student__user=user)
        if user.role == 'COMPANY':
            return Offer.objects.filter(application__drive__company__user=user)
        return Offer.objects.all()

    def perform_create(self, serializer):
        application = serializer.validated_data['application']
        if self.request.user.role == 'COMPANY' and application.drive.company.user != self.request.user:
            raise ValidationError({'application': 'You can only issue offers for your own company drives.'})
        offer = serializer.save()
        Notification.objects.create(
            user=offer.application.student.user,
            title='Offer Letter Received!',
            message=f'You have received an offer for {offer.designation} at {offer.package_lpa} LPA from {offer.application.drive.company.company_name}. Joining: {offer.joining_date}.',
            notification_type='OFFER'
        )


class OfferDetailView(generics.RetrieveUpdateAPIView):
    queryset = Offer.objects.all()
    serializer_class = OfferSerializer
    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH'):
            return [IsAdminOrCompany()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STUDENT':
            return Offer.objects.filter(application__student__user=user)
        if user.role == 'COMPANY':
            return Offer.objects.filter(application__drive__company__user=user)
        return Offer.objects.all()


# ─────────────────────────────────────────────
#  NOTIFICATIONS
# ─────────────────────────────────────────────
class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class MarkNotificationReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        notif = get_object_or_404(Notification, pk=pk, user=request.user)
        notif.is_read = True
        notif.save()
        return Response({'message': 'Marked as read.'})


class MarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'message': 'All notifications marked as read.'})


# ─────────────────────────────────────────────
#  ANNOUNCEMENTS
# ─────────────────────────────────────────────
class AnnouncementListView(generics.ListAPIView):
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        role = self.request.user.role
        return Announcement.objects.filter(
            Q(target_role='ALL') | Q(target_role=role)
        )


class AnnouncementCreateView(generics.CreateAPIView):
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAdminOrTPO]

    def perform_create(self, serializer):
        ann = serializer.save(created_by=self.request.user)
        target = ann.target_role
        if target == 'ALL':
            users = User.objects.filter(is_active=True)
        else:
            users = User.objects.filter(role=target, is_active=True)
        Notification.objects.bulk_create([
            Notification(user=u, title=ann.title, message=ann.content[:200], notification_type='GENERAL')
            for u in users
        ])


# ─────────────────────────────────────────────
#  ANALYTICS VIEWS
# ─────────────────────────────────────────────
class AdminAnalyticsView(APIView):
    permission_classes = [IsAdminOrFaculty]

    def get(self, request):
        total_students = StudentProfile.objects.count()
        placed = StudentProfile.objects.filter(placement_status='PLACED').count()
        apps = Application.objects.all()
        offers = Offer.objects.all()

        dept_stats = []
        for dept in Department.objects.filter(is_active=True):
            dept_students = StudentProfile.objects.filter(department=dept)
            dept_placed = dept_students.filter(placement_status='PLACED').count()
            dept_total = dept_students.count()
            dept_stats.append({
                'department': dept.code,
                'name': dept.name,
                'total': dept_total,
                'placed': dept_placed,
                'rate': round((dept_placed / dept_total * 100) if dept_total else 0, 1),
            })

        package_data = offers.values_list('package_lpa', flat=True)
        avg_pkg = offers.aggregate(avg=Avg('package_lpa'))['avg'] or 0
        max_pkg = offers.aggregate(mx=Max('package_lpa'))['mx'] or 0

        return Response({
            'total_students': total_students,
            'total_companies': CompanyProfile.objects.count(),
            'total_drives': PlacementDrive.objects.count(),
            'total_applications': apps.count(),
            'students_placed': placed,
            'placement_percentage': round((placed / total_students * 100) if total_students else 0, 1),
            'avg_package_lpa': round(float(avg_pkg), 2),
            'highest_package_lpa': round(float(max_pkg), 2),
            'department_stats': dept_stats,
            'application_status_breakdown': {
                s: apps.filter(status=s).count()
                for s in ['APPLIED', 'SHORTLISTED', 'SELECTED', 'REJECTED', 'WITHDRAWN']
            },
            'active_drives': PlacementDrive.objects.filter(status__in=['OPEN', 'UPCOMING']).count(),
        })


class FacultyAnalyticsView(APIView):
    permission_classes = [IsAdminOrFaculty]

    def get(self, request):
        dept_code = request.query_params.get('department')
        qs = StudentProfile.objects.all()
        if dept_code:
            qs = qs.filter(department__code=dept_code)

        total = qs.count()
        placed = qs.filter(placement_status='PLACED').count()
        offers = Offer.objects.filter(application__student__in=qs)

        return Response({
            'total_students': total,
            'placed': placed,
            'placement_rate': round((placed / total * 100) if total else 0, 1),
            'avg_package': round(float(offers.aggregate(a=Avg('package_lpa'))['a'] or 0), 2),
            'highest_package': round(float(offers.aggregate(m=Max('package_lpa'))['m'] or 0), 2),
            'batch_wise': list(
                qs.values('batch_year').annotate(
                    total=Count('id'),
                    placed=Count('id', filter=Q(placement_status='PLACED'))
                ).order_by('batch_year')
            ),
        })


class PlacementTrendsView(APIView):
    permission_classes = [IsAdminOrFaculty]

    def get(self, request):
        from django.db.models.functions import TruncMonth
        monthly = (
            Application.objects
            .filter(status='SELECTED')
            .annotate(month=TruncMonth('updated_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )
        return Response({
            'monthly_selections': [
                {'month': m['month'].strftime('%b %Y'), 'selected': m['count']}
                for m in monthly
            ]
        })
