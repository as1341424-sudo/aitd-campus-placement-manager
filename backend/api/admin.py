from django.contrib import admin
from django.utils.html import format_html
from .models import (
    User, Department, StudentProfile, StudentProject,
    StudentCertification, StudentInternship, CompanyProfile,
    PlacementDrive, Application, Interview, Offer, Notification, Announcement
)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'full_name', 'role', 'is_active', 'date_joined')
    list_filter = ('role', 'is_active')
    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('-date_joined',)


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'hod_name', 'total_seats', 'is_active')
    search_fields = ('name', 'code')


class StudentProjectInline(admin.TabularInline):
    model = StudentProject
    extra = 0


class StudentCertificationInline(admin.TabularInline):
    model = StudentCertification
    extra = 0


class StudentInternshipInline(admin.TabularInline):
    model = StudentInternship
    extra = 0


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ('roll_number', 'user', 'department', 'batch_year', 'cgpa', 'active_backlogs', 'placement_status')
    list_filter = ('department', 'batch_year', 'placement_status', 'course')
    search_fields = ('roll_number', 'user__first_name', 'user__last_name', 'user__email')
    inlines = [StudentProjectInline, StudentCertificationInline, StudentInternshipInline]
    readonly_fields = ('created_at', 'updated_at')


@admin.register(CompanyProfile)
class CompanyProfileAdmin(admin.ModelAdmin):
    list_display = ('company_name', 'industry', 'location', 'is_verified', 'registered_at')
    list_filter = ('industry', 'is_verified')
    search_fields = ('company_name', 'hr_email')
    actions = ['verify_companies']

    def verify_companies(self, request, queryset):
        queryset.update(is_verified=True)
        self.message_user(request, f"{queryset.count()} companies verified.")
    verify_companies.short_description = "Mark selected companies as verified"


@admin.register(PlacementDrive)
class PlacementDriveAdmin(admin.ModelAdmin):
    list_display = ('job_title', 'company', 'package_lpa', 'drive_date', 'status', 'total_applications')
    list_filter = ('status', 'job_type', 'target_batch_year')
    search_fields = ('job_title', 'company__company_name')
    filter_horizontal = ('eligible_branches',)

    def total_applications(self, obj):
        return obj.applications.count()
    total_applications.short_description = 'Applications'


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('student', 'drive', 'status', 'match_score', 'applied_at')
    list_filter = ('status',)
    search_fields = ('student__roll_number', 'student__user__first_name', 'drive__job_title')
    readonly_fields = ('applied_at', 'updated_at', 'match_score', 'is_eligible', 'eligibility_reasons')


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = ('application', 'round_name', 'scheduled_at', 'mode', 'result')
    list_filter = ('result', 'mode')


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ('application', 'designation', 'package_lpa', 'offer_date', 'is_accepted')
    list_filter = ('is_accepted',)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'notification_type', 'is_read', 'created_at')
    list_filter = ('notification_type', 'is_read')
    search_fields = ('user__email', 'title')


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ('title', 'target_role', 'is_pinned', 'created_at')
    list_filter = ('target_role', 'is_pinned')
