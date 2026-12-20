from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import (
    User, PhoneOTP, Department, StudentProfile, StudentProject,
    StudentCertification, StudentInternship, CompanyProfile,
    PlacementDrive, Application, Interview, Offer, Notification, Announcement
)


# ─────────────────────────────────────────────
#  AUTH SERIALIZERS
# ─────────────────────────────────────────────
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=15)
    otp = serializers.CharField(required=False, allow_blank=True, write_only=True, max_length=6)

    class Meta:
        model = User
        fields = ('email', 'first_name', 'last_name', 'role', 'phone', 'otp', 'password', 'password2')

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})

        role = attrs.get('role', 'STUDENT')
        if role not in ('STUDENT', 'COMPANY'):
            raise serializers.ValidationError({'role': 'Public registration is only allowed for STUDENT or COMPANY accounts.'})
        if role == 'STUDENT':
            phone = attrs.get('phone', '').strip()
            if not phone:
                raise serializers.ValidationError({'phone': 'Mobile number is required for student registration.'})

            clean_phone = ''.join(filter(str.isdigit, phone))
            if len(clean_phone) < 10:
                raise serializers.ValidationError({'phone': 'Please enter a valid 10-digit mobile number.'})

            clean_phone = clean_phone[-10:]
            otp = attrs.get('otp', '').strip()
            if not otp:
                raise serializers.ValidationError({'otp': '6-digit OTP is required to verify your mobile number.'})

            otp_record = PhoneOTP.objects.filter(phone=clean_phone, otp=otp).order_by('-created_at').first()
            if not otp_record:
                raise serializers.ValidationError({'otp': 'Invalid OTP code. Please enter the correct 6-digit OTP.'})
            if otp_record.is_expired():
                raise serializers.ValidationError({'otp': 'OTP has expired. Please click "Send OTP" to request a new one.'})

            otp_record.is_verified = True
            otp_record.save()
            attrs['phone'] = clean_phone

        return attrs

    def create(self, validated_data):
        validated_data.pop('password2', None)
        validated_data.pop('otp', None)
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'role', 'phone', 'full_name', 'profile_photo', 'date_joined')
        read_only_fields = ('id', 'date_joined', 'role')


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])


# ─────────────────────────────────────────────
#  DEPARTMENT
# ─────────────────────────────────────────────
class DepartmentSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = Department
        fields = '__all__'

    def get_student_count(self, obj):
        return obj.students.filter(placement_status='ACTIVE').count()


# ─────────────────────────────────────────────
#  STUDENT
# ─────────────────────────────────────────────
class StudentProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProject
        fields = '__all__'
        read_only_fields = ('student',)


class StudentCertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentCertification
        fields = '__all__'
        read_only_fields = ('student',)


class StudentInternshipSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentInternship
        fields = '__all__'
        read_only_fields = ('student',)


class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)
    projects = StudentProjectSerializer(many=True, read_only=True)
    certifications = StudentCertificationSerializer(many=True, read_only=True)
    internships = StudentInternshipSerializer(many=True, read_only=True)
    skills_list = serializers.SerializerMethodField()
    applications_count = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = '__all__'

    def get_skills_list(self, obj):
        return obj.get_skills_list()

    def get_applications_count(self, obj):
        return obj.applications.count()


class StudentProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        exclude = ('user', 'placement_status', 'created_at', 'updated_at')


class StudentListSerializer(serializers.ModelSerializer):
    """Compact serializer for listing students"""
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)

    class Meta:
        model = StudentProfile
        fields = (
            'id', 'roll_number', 'full_name', 'email', 'department_code',
            'course', 'batch_year', 'cgpa', 'active_backlogs',
            'placement_status', 'created_at'
        )


# ─────────────────────────────────────────────
#  COMPANY
# ─────────────────────────────────────────────
class CompanyProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    total_drives = serializers.SerializerMethodField()

    class Meta:
        model = CompanyProfile
        fields = '__all__'

    def get_total_drives(self, obj):
        return obj.drives.count()


class CompanyListSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyProfile
        fields = ('id', 'company_name', 'industry', 'location', 'is_verified', 'logo')


# ─────────────────────────────────────────────
#  PLACEMENT DRIVE
# ─────────────────────────────────────────────
class PlacementDriveSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.company_name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    company_industry = serializers.CharField(source='company.industry', read_only=True)
    eligible_branches_data = DepartmentSerializer(source='eligible_branches', many=True, read_only=True)
    total_applications = serializers.SerializerMethodField()
    shortlisted_count = serializers.SerializerMethodField()
    selected_count = serializers.SerializerMethodField()

    class Meta:
        model = PlacementDrive
        fields = '__all__'

    def get_total_applications(self, obj):
        return obj.applications.count()

    def get_shortlisted_count(self, obj):
        return obj.applications.filter(status='SHORTLISTED').count()

    def get_selected_count(self, obj):
        return obj.applications.filter(status='SELECTED').count()


class PlacementDriveCreateSerializer(serializers.ModelSerializer):
    eligible_branches = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Department.objects.all()
    )

    class Meta:
        model = PlacementDrive
        exclude = ('company', 'created_by', 'created_at', 'updated_at')


# ─────────────────────────────────────────────
#  APPLICATION
# ─────────────────────────────────────────────
class ApplicationSerializer(serializers.ModelSerializer):
    student_data = StudentListSerializer(source='student', read_only=True)
    drive_data = serializers.SerializerMethodField()
    company_name = serializers.CharField(source='drive.company.company_name', read_only=True)

    class Meta:
        model = Application
        fields = '__all__'
        read_only_fields = ('student', 'match_score', 'is_eligible', 'eligibility_reasons', 'applied_at', 'updated_at')

    def get_drive_data(self, obj):
        return {
            'id': obj.drive.id,
            'job_title': obj.drive.job_title,
            'package_lpa': str(obj.drive.package_lpa),
            'location': obj.drive.location,
            'drive_date': obj.drive.drive_date,
            'company_name': obj.drive.company.company_name,
        }


class ApplicationStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ('status', 'admin_notes', 'package_offered')


# ─────────────────────────────────────────────
#  INTERVIEW & OFFER
# ─────────────────────────────────────────────
class InterviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interview
        fields = '__all__'


class OfferSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='application.student.user.full_name', read_only=True)
    company_name = serializers.CharField(source='application.drive.company.company_name', read_only=True)

    class Meta:
        model = Offer
        fields = '__all__'


# ─────────────────────────────────────────────
#  NOTIFICATION & ANNOUNCEMENT
# ─────────────────────────────────────────────
class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ('user', 'created_at')


class AnnouncementSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)

    class Meta:
        model = Announcement
        fields = '__all__'
        read_only_fields = ('created_by', 'created_at')


# ─────────────────────────────────────────────
#  ELIGIBILITY CHECK
# ─────────────────────────────────────────────
class EligibilityCheckSerializer(serializers.Serializer):
    drive_id = serializers.IntegerField()
    is_eligible = serializers.BooleanField(read_only=True)
    match_score = serializers.IntegerField(read_only=True)
    reasons = serializers.ListField(child=serializers.CharField(), read_only=True)
