from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views, registration, data_export

urlpatterns = [
    path('admin/data-export/', data_export.DataExport.as_view()),
    path('auth/forgot-password/', registration.SendResetCode.as_view()),
    path('auth/reset-password/', registration.ResetPassword.as_view()),
    path('auth/send-otp/', registration.SendOTPView.as_view()),
    path('auth/register/', registration.RegisterView.as_view()),
    # ── Auth ──────────────────────────────────────────────────────
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', views.MeView.as_view(), name='me'),
    path('auth/change-password/', views.ChangePasswordView.as_view(), name='change_password'),

    # ── Departments ───────────────────────────────────────────────
    path('departments/', views.DepartmentListView.as_view(), name='departments'),
    path('departments/<int:pk>/', views.DepartmentDetailView.as_view(), name='department_detail'),

    # ── Student ───────────────────────────────────────────────────
    path('student/profile/', views.StudentProfileView.as_view(), name='student_profile'),
    path('student/profile/<int:pk>/', views.StudentProfileDetailView.as_view(), name='student_profile_detail'),
    path('student/list/', views.StudentListView.as_view(), name='student_list'),
    path('student/projects/', views.StudentProjectView.as_view(), name='student_projects'),
    path('student/projects/<int:pk>/', views.StudentProjectDetailView.as_view(), name='student_project_detail'),
    path('student/certifications/', views.StudentCertificationView.as_view(), name='student_certs'),
    path('student/certifications/<int:pk>/', views.StudentCertificationDetailView.as_view(), name='student_cert_detail'),
    path('student/internships/', views.StudentInternshipView.as_view(), name='student_internships'),
    path('student/internships/<int:pk>/', views.StudentInternshipDetailView.as_view(), name='student_internship_detail'),
    path('student/dashboard/', views.StudentDashboardView.as_view(), name='student_dashboard'),

    # ── Company ───────────────────────────────────────────────────
    path('company/profile/', views.CompanyProfileView.as_view(), name='company_profile'),
    path('company/list/', views.CompanyListView.as_view(), name='company_list'),
    path('company/<int:pk>/', views.CompanyDetailView.as_view(), name='company_detail'),
    path('company/<int:pk>/verify/', views.CompanyVerifyView.as_view(), name='company_verify'),
    path('company/dashboard/', views.CompanyDashboardView.as_view(), name='company_dashboard'),

    # ── Placement Drives ──────────────────────────────────────────
    path('drives/', views.DriveListView.as_view(), name='drive_list'),
    path('drives/create/', views.DriveCreateView.as_view(), name='drive_create'),
    path('drives/<int:pk>/', views.DriveDetailView.as_view(), name='drive_detail'),
    path('drives/<int:pk>/update/', views.DriveUpdateView.as_view(), name='drive_update'),
    path('drives/<int:pk>/eligible-students/', views.DriveEligibleStudentsView.as_view(), name='drive_eligible_students'),
    path('drives/<int:pk>/check-eligibility/', views.CheckEligibilityView.as_view(), name='check_eligibility'),

    # ── Applications ──────────────────────────────────────────────
    path('applications/', views.ApplicationListView.as_view(), name='application_list'),
    path('applications/apply/<int:drive_id>/', views.ApplyView.as_view(), name='apply'),
    path('applications/<int:pk>/', views.ApplicationDetailView.as_view(), name='application_detail'),
    path('applications/<int:pk>/status/', views.ApplicationStatusUpdateView.as_view(), name='application_status'),
    path('applications/<int:pk>/withdraw/', views.WithdrawApplicationView.as_view(), name='withdraw_application'),

    # ── Interviews ────────────────────────────────────────────────
    path('interviews/', views.InterviewListView.as_view(), name='interview_list'),
    path('interviews/<int:pk>/', views.InterviewDetailView.as_view(), name='interview_detail'),

    # ── Offers ────────────────────────────────────────────────────
    path('offers/', views.OfferListView.as_view(), name='offer_list'),
    path('offers/<int:pk>/', views.OfferDetailView.as_view(), name='offer_detail'),

    # ── Notifications ─────────────────────────────────────────────
    path('notifications/', views.NotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/read/', views.MarkNotificationReadView.as_view(), name='mark_read'),
    path('notifications/read-all/', views.MarkAllReadView.as_view(), name='mark_all_read'),

    # ── Announcements ─────────────────────────────────────────────
    path('announcements/', views.AnnouncementListView.as_view(), name='announcements'),
    path('announcements/create/', views.AnnouncementCreateView.as_view(), name='announcement_create'),

    # ── Analytics & Reports ───────────────────────────────────────
    path('analytics/admin/', views.AdminAnalyticsView.as_view(), name='admin_analytics'),
    path('analytics/faculty/', views.FacultyAnalyticsView.as_view(), name='faculty_analytics'),
    path('analytics/placement-trends/', views.PlacementTrendsView.as_view(), name='placement_trends'),
]

