from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'ADMIN')
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('ADMIN', 'Admin/TPO'),
        ('STUDENT', 'Student'),
        ('COMPANY', 'Company'),
        ('FACULTY', 'Faculty/HOD'),
    ]
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='STUDENT')
    phone = models.CharField(max_length=15, blank=True, default='')
    registration_verified_at = models.DateTimeField(null=True, blank=True)

    @property
    def needs_registration(self):
        return self.role in ('STUDENT', 'COMPANY') and not self.registration_verified_at

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    profile_photo = models.ImageField(upload_to='profile_photos/', null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.role})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class PhoneOTP(models.Model):
    phone = models.CharField(max_length=15, db_index=True)
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(default=timezone.now)
    is_verified = models.BooleanField(default=False)

    class Meta:
        db_table = 'phone_otps'
        ordering = ['-created_at']

    def is_expired(self):
        from datetime import timedelta
        return timezone.now() > self.created_at + timedelta(minutes=10)

    def __str__(self):
        return f"{self.phone} - {self.otp} ({'Verified' if self.is_verified else 'Pending'})"


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, unique=True)
    hod_name = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    total_seats = models.PositiveIntegerField(default=60)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'departments'
        ordering = ['name']

    def __str__(self):
        return f"{self.code} - {self.name}"


class StudentProfile(models.Model):
    COURSE_CHOICES = [
        ('BTECH', 'B.Tech'),
        ('MTECH', 'M.Tech'),
        ('BCA', 'BCA'),
        ('MCA', 'MCA'),
        ('BSC', 'B.Sc'),
        ('MSC', 'M.Sc'),
        ('DIPLOMA', 'Diploma'),
    ]
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('PLACED', 'Placed'),
        ('HIGHER_STUDIES', 'Higher Studies'),
        ('NOT_INTERESTED', 'Not Interested'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    roll_number = models.CharField(max_length=30, unique=True)
    phone = models.CharField(max_length=15)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, related_name='students')
    course = models.CharField(max_length=20, choices=COURSE_CHOICES, default='BTECH')
    batch_year = models.PositiveIntegerField(help_text='Graduation year e.g. 2026')
    current_semester = models.PositiveIntegerField(default=1)
    cgpa = models.DecimalField(max_digits=4, decimal_places=2, default=0.0)
    tenth_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    twelfth_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    diploma_percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    active_backlogs = models.PositiveIntegerField(default=0)
    total_backlogs = models.PositiveIntegerField(default=0)
    skills = models.TextField(blank=True, help_text='Comma-separated skills')
    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    resume = models.FileField(upload_to='resumes/', null=True, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=[('M','Male'),('F','Female'),('O','Other')], blank=True)
    category = models.CharField(max_length=20, choices=[('GEN','General'),('OBC','OBC'),('SC','SC'),('ST','ST')], blank=True)
    disability_type = models.CharField(max_length=100, blank=True, help_text='Type of disability (for AITD Divyangjan)')
    placement_status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'student_profiles'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['batch_year']),
            models.Index(fields=['department']),
            models.Index(fields=['cgpa']),
            models.Index(fields=['placement_status']),
        ]

    def __str__(self):
        return f"{self.roll_number} - {self.user.full_name}"

    def get_skills_list(self):
        return [s.strip() for s in self.skills.split(',') if s.strip()]


class StudentProject(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=200)
    description = models.TextField()
    tech_stack = models.CharField(max_length=300)
    github_link = models.URLField(blank=True)
    live_link = models.URLField(blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = 'student_projects'

    def __str__(self):
        return f"{self.student.roll_number} - {self.title}"


class StudentCertification(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='certifications')
    name = models.CharField(max_length=200)
    issuing_organization = models.CharField(max_length=200)
    issue_date = models.DateField(null=True, blank=True)
    credential_url = models.URLField(blank=True)

    class Meta:
        db_table = 'student_certifications'


class StudentInternship(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='internships')
    company_name = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    description = models.TextField(blank=True)
    is_current = models.BooleanField(default=False)

    class Meta:
        db_table = 'student_internships'


class CompanyProfile(models.Model):
    INDUSTRY_CHOICES = [
        ('IT', 'Information Technology'),
        ('FINANCE', 'Finance & Banking'),
        ('CORE', 'Core Engineering'),
        ('CONSULTING', 'Consulting'),
        ('HEALTHCARE', 'Healthcare'),
        ('ECOMMERCE', 'E-Commerce'),
        ('MANUFACTURING', 'Manufacturing'),
        ('EDUCATION', 'Education'),
        ('GOVERNMENT', 'Government / PSU'),
        ('STARTUP', 'Startup'),
        ('OTHER', 'Other'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='company_profile')
    company_name = models.CharField(max_length=200)
    logo = models.ImageField(upload_to='company_logos/', null=True, blank=True)
    industry = models.CharField(max_length=30, choices=INDUSTRY_CHOICES, default='IT')
    website = models.URLField(blank=True)
    description = models.TextField(blank=True)
    hr_name = models.CharField(max_length=100, blank=True)
    hr_email = models.EmailField(blank=True)
    hr_phone = models.CharField(max_length=15, blank=True)
    location = models.CharField(max_length=200, blank=True)
    founded_year = models.PositiveIntegerField(null=True, blank=True)
    employee_count = models.CharField(max_length=50, blank=True)
    is_verified = models.BooleanField(default=False)
    registered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'company_profiles'
        ordering = ['company_name']

    def __str__(self):
        return self.company_name


class PlacementDrive(models.Model):
    STATUS_CHOICES = [
        ('UPCOMING', 'Upcoming'),
        ('OPEN', 'Open'),
        ('ONGOING', 'Ongoing'),
        ('CLOSED', 'Closed'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]
    company = models.ForeignKey(CompanyProfile, on_delete=models.CASCADE, related_name='drives')
    job_title = models.CharField(max_length=200)
    job_description = models.TextField()
    job_type = models.CharField(max_length=30, choices=[
        ('FULL_TIME','Full Time'),('INTERNSHIP','Internship'),('PART_TIME','Part Time')
    ], default='FULL_TIME')
    package_lpa = models.DecimalField(max_digits=6, decimal_places=2, help_text='Package in LPA')
    package_stipend = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, help_text='Monthly stipend for internships')
    location = models.CharField(max_length=200)
    drive_date = models.DateField()
    application_deadline = models.DateTimeField()
    # Eligibility
    min_cgpa = models.DecimalField(max_digits=4, decimal_places=2, default=6.0)
    min_tenth_pct = models.DecimalField(max_digits=5, decimal_places=2, default=60.0)
    min_twelfth_pct = models.DecimalField(max_digits=5, decimal_places=2, default=60.0)
    max_backlogs = models.PositiveIntegerField(default=0)
    eligible_branches = models.ManyToManyField(Department, related_name='eligible_drives', blank=True)
    target_batch_year = models.PositiveIntegerField(help_text='e.g. 2026')
    bond_years = models.PositiveIntegerField(default=0)
    selection_process = models.TextField(blank=True, help_text='e.g. Aptitude, GD, Technical Interview, HR')
    skills_required = models.TextField(blank=True, help_text='Comma-separated required skills')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='UPCOMING')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_drives')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'placement_drives'
        ordering = ['-drive_date']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['drive_date']),
        ]

    def __str__(self):
        return f"{self.company.company_name} - {self.job_title} ({self.drive_date})"

    def get_required_skills(self):
        return [s.strip() for s in self.skills_required.split(',') if s.strip()]

    def check_eligibility(self, student):
        """Returns (is_eligible: bool, reasons: list)"""
        reasons = []
        if student.cgpa < self.min_cgpa:
            reasons.append(f"CGPA {student.cgpa} < required {self.min_cgpa}")
        if student.tenth_percentage < self.min_tenth_pct:
            reasons.append(f"10th {student.tenth_percentage}% < required {self.min_tenth_pct}%")
        if student.twelfth_percentage < self.min_twelfth_pct:
            reasons.append(f"12th {student.twelfth_percentage}% < required {self.min_twelfth_pct}%")
        if student.active_backlogs > self.max_backlogs:
            reasons.append(f"Active backlogs {student.active_backlogs} > allowed {self.max_backlogs}")
        if student.batch_year != self.target_batch_year:
            reasons.append(f"Batch {student.batch_year} not eligible (target: {self.target_batch_year})")
        eligible_branches = self.eligible_branches.all()
        if eligible_branches.exists() and student.department not in eligible_branches:
            reasons.append(f"Branch {student.department} not in eligible list")
        return (len(reasons) == 0, reasons)

    def compute_match_score(self, student):
        """AI-like weighted matching score 0-100"""
        score = 0
        # CGPA weight: 35 pts
        if self.min_cgpa > 0:
            cgpa_ratio = min(float(student.cgpa) / 10.0, 1.0)
            score += cgpa_ratio * 35
        # Skills weight: 40 pts
        required = set(s.lower() for s in self.get_required_skills())
        student_skills = set(s.lower() for s in student.get_skills_list())
        if required:
            matched = len(required & student_skills)
            skill_ratio = matched / len(required)
            score += skill_ratio * 40
        else:
            score += 40
        # Experience weight (internships): 15 pts
        internship_count = student.internships.count()
        score += min(internship_count * 5, 15)
        # Backlogs penalty: -10 pts each
        score -= student.active_backlogs * 10
        return max(0, min(100, round(score)))


class Application(models.Model):
    STATUS_CHOICES = [
        ('APPLIED', 'Applied'),
        ('UNDER_REVIEW', 'Under Review'),
        ('SHORTLISTED', 'Shortlisted'),
        ('TEST', 'Aptitude Test'),
        ('GD', 'Group Discussion'),
        ('INTERVIEW', 'Interview'),
        ('SELECTED', 'Selected'),
        ('REJECTED', 'Rejected'),
        ('WITHDRAWN', 'Withdrawn'),
    ]
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='applications')
    drive = models.ForeignKey(PlacementDrive, on_delete=models.CASCADE, related_name='applications')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='APPLIED')
    match_score = models.PositiveIntegerField(default=0)
    is_eligible = models.BooleanField(default=True)
    eligibility_reasons = models.TextField(blank=True)
    cover_letter = models.TextField(blank=True)
    admin_notes = models.TextField(blank=True)
    applied_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    offer_letter = models.FileField(upload_to='offer_letters/', null=True, blank=True)
    package_offered = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)

    class Meta:
        db_table = 'applications'
        unique_together = ('student', 'drive')
        ordering = ['-applied_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['student']),
            models.Index(fields=['drive']),
        ]

    def __str__(self):
        return f"{self.student.roll_number} → {self.drive.job_title} [{self.status}]"


class Interview(models.Model):
    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name='interviews')
    round_number = models.PositiveIntegerField(default=1)
    round_name = models.CharField(max_length=100, help_text='e.g. Technical Round 1')
    scheduled_at = models.DateTimeField()
    venue = models.CharField(max_length=200, blank=True)
    mode = models.CharField(max_length=20, choices=[('ONLINE','Online'),('OFFLINE','Offline')], default='OFFLINE')
    result = models.CharField(max_length=20, choices=[('PENDING','Pending'),('PASSED','Passed'),('FAILED','Failed')], default='PENDING')
    feedback = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'interviews'
        ordering = ['scheduled_at']


class Offer(models.Model):
    application = models.OneToOneField(Application, on_delete=models.CASCADE, related_name='offer')
    offer_date = models.DateField()
    joining_date = models.DateField(null=True, blank=True)
    package_lpa = models.DecimalField(max_digits=6, decimal_places=2)
    designation = models.CharField(max_length=200)
    location = models.CharField(max_length=200)
    offer_letter_url = models.FileField(upload_to='offers/', null=True, blank=True)
    is_accepted = models.BooleanField(null=True, blank=True)
    accepted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'offers'

    def __str__(self):
        return f"{self.application.student.roll_number} - {self.designation} @ {self.package_lpa} LPA"


class Notification(models.Model):
    TYPE_CHOICES = [
        ('DRIVE', 'New Drive'),
        ('APPLICATION', 'Application Update'),
        ('SHORTLIST', 'Shortlisted'),
        ('INTERVIEW', 'Interview Scheduled'),
        ('OFFER', 'Offer Received'),
        ('GENERAL', 'General Announcement'),
        ('DEADLINE', 'Deadline Reminder'),
        ('SYSTEM', 'System'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='GENERAL')
    is_read = models.BooleanField(default=False)
    link = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
        indexes = [models.Index(fields=['user', 'is_read'])]

    def __str__(self):
        return f"{self.user.email} - {self.title}"


class Announcement(models.Model):
    title = models.CharField(max_length=300)
    content = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    target_role = models.CharField(max_length=20, choices=[
        ('ALL','All'),('STUDENT','Students'),('COMPANY','Companies'),('FACULTY','Faculty')
    ], default='ALL')
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'announcements'
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return self.title

class RegistrationCode(models.Model):
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10)
    digest = models.CharField(max_length=64)
    sent_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    window_start = models.DateTimeField()
    sends = models.PositiveSmallIntegerField(default=0)
