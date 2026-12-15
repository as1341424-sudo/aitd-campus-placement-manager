import random
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import date, timedelta
from api.models import (
    User, Department, StudentProfile, CompanyProfile,
    PlacementDrive, Application, Notification, Announcement
)

DEPARTMENTS = [
    {'name': 'Computer Science & Engineering', 'code': 'CSE', 'hod_name': 'Dr. R.K. Sharma', 'total_seats': 60},
    {'name': 'Computer Science & Engineering (AI & ML)', 'code': 'CSEAI', 'hod_name': 'Dr. Priya Verma', 'total_seats': 30},
    {'name': 'Information Technology', 'code': 'IT', 'hod_name': 'Prof. Anil Gupta', 'total_seats': 60},
    {'name': 'Electronics Engineering', 'code': 'EC', 'hod_name': 'Dr. S.K. Pandey', 'total_seats': 60},
    {'name': 'Chemical Engineering', 'code': 'CH', 'hod_name': 'Dr. M.P. Singh', 'total_seats': 30},
    {'name': 'Biotechnology', 'code': 'BT', 'hod_name': 'Dr. Anita Srivastava', 'total_seats': 30},
    {'name': 'Applied Sciences & Humanities', 'code': 'AS', 'hod_name': 'Prof. R.N. Mishra', 'total_seats': 0},
]

COMPANIES = [
    {'name': 'Tata Consultancy Services', 'industry': 'IT', 'location': 'Noida', 'package': 7.0},
    {'name': 'Infosys', 'industry': 'IT', 'location': 'Bengaluru', 'package': 6.5},
    {'name': 'Wipro', 'industry': 'IT', 'location': 'Hyderabad', 'package': 6.5},
    {'name': 'HCL Technologies', 'industry': 'IT', 'location': 'Noida', 'package': 7.5},
    {'name': 'Tech Mahindra', 'industry': 'IT', 'location': 'Pune', 'package': 7.0},
    {'name': 'Accenture', 'industry': 'CONSULTING', 'location': 'Bengaluru', 'package': 8.0},
    {'name': 'Capgemini', 'industry': 'CONSULTING', 'location': 'Mumbai', 'package': 7.0},
    {'name': 'Cognizant', 'industry': 'IT', 'location': 'Chennai', 'package': 7.5},
    {'name': 'L&T Infotech', 'industry': 'IT', 'location': 'Mumbai', 'package': 8.5},
    {'name': 'Mphasis', 'industry': 'IT', 'location': 'Bengaluru', 'package': 8.0},
    {'name': 'BSNL', 'industry': 'GOVERNMENT', 'location': 'Kanpur', 'package': 5.5},
    {'name': 'NTPC Limited', 'industry': 'CORE', 'location': 'Delhi', 'package': 9.0},
    {'name': 'BHEL', 'industry': 'CORE', 'location': 'Haridwar', 'package': 8.5},
    {'name': 'Amazon', 'industry': 'ECOMMERCE', 'location': 'Hyderabad', 'package': 18.0},
    {'name': 'Flipkart', 'industry': 'ECOMMERCE', 'location': 'Bengaluru', 'package': 14.0},
]

FIRST_NAMES = [
    'Aarav', 'Ananya', 'Arjun', 'Priya', 'Rohit', 'Sneha', 'Vivek', 'Pooja',
    'Rajesh', 'Sunita', 'Amit', 'Kavita', 'Deepak', 'Meera', 'Vikram', 'Neha',
    'Saurabh', 'Ritu', 'Manish', 'Ankita', 'Gaurav', 'Divya', 'Abhishek', 'Sakshi',
    'Hemant', 'Shweta', 'Pankaj', 'Rekha', 'Aditya', 'Pallavi', 'Nikhil', 'Swati',
]

LAST_NAMES = [
    'Sharma', 'Verma', 'Gupta', 'Singh', 'Pandey', 'Mishra', 'Srivastava',
    'Tiwari', 'Yadav', 'Kumar', 'Agarwal', 'Jaiswal', 'Maurya', 'Rawat',
    'Chauhan', 'Patel', 'Shah', 'Joshi', 'Dubey', 'Shukla',
]

SKILLS_POOL = {
    'CSE': ['Python', 'Java', 'C++', 'JavaScript', 'React', 'Node.js', 'SQL', 'Machine Learning', 'Django', 'Spring Boot', 'Docker', 'AWS', 'Git', 'Data Structures', 'Algorithms'],
    'CSEAI': ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Scikit-learn', 'SQL', 'R', 'Pandas', 'NumPy', 'OpenCV', 'BERT'],
    'IT': ['JavaScript', 'React', 'Node.js', 'Angular', 'PHP', 'Laravel', 'MySQL', 'MongoDB', 'REST API', 'Docker', 'Git', 'Linux', 'Cloud Computing'],
    'EC': ['Embedded C', 'VLSI', 'Arduino', 'MATLAB', 'PCB Design', 'IoT', 'Signal Processing', 'Verilog', 'LabVIEW', 'FPGA'],
    'CH': ['MATLAB', 'AutoCAD', 'ASPEN Plus', 'Process Simulation', 'Python', 'MS Office', 'Chemical Process Design'],
    'BT': ['Bioinformatics', 'MATLAB', 'Python', 'R', 'PCR', 'Gene Cloning', 'Cell Culture', 'Statistical Analysis'],
    'AS': ['MS Office', 'Communication', 'Python', 'Statistics', 'Mathematics'],
}

DISABILITY_TYPES = [
    'Visually Impaired', 'Hearing Impaired', 'Locomotor Disability',
    'Cerebral Palsy', 'Intellectual Disability', 'Speech & Language Disability',
    'Multiple Disabilities', ''
]

class Command(BaseCommand):
    help = 'Seed database with AITD Kanpur demo data'

    def add_arguments(self, parser):
        parser.add_argument('--students', type=int, default=100, help='Number of students to create')

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING('Seeding AITD Kanpur data...'))

        # Create admin/TPO
        admin, _ = User.objects.get_or_create(
            email='tpo@aitd.ac.in',
            defaults={
                'first_name': 'Dr. Rajesh', 'last_name': 'Kumar',
                'role': 'ADMIN', 'is_staff': True, 'is_superuser': True
            }
        )
        admin.set_password('admin@aitd123')
        admin.save()
        self.stdout.write(self.style.SUCCESS('Admin (TPO) created: tpo@aitd.ac.in / admin@aitd123'))

        # Create departments
        dept_objects = {}
        for d in DEPARTMENTS:
            dept, _ = Department.objects.get_or_create(code=d['code'], defaults=d)
            dept_objects[d['code']] = dept
        self.stdout.write(self.style.SUCCESS(f'{len(DEPARTMENTS)} departments ready'))

        # Create faculty
        faculty_data = [
            ('Dr. R.K. Sharma', 'hod.cse@aitd.ac.in', 'CSE'),
            ('Dr. Priya Verma', 'hod.cseai@aitd.ac.in', 'CSEAI'),
            ('Prof. Anil Gupta', 'hod.it@aitd.ac.in', 'IT'),
            ('Dr. S.K. Pandey', 'hod.ec@aitd.ac.in', 'EC'),
        ]
        for (name, email, dept_code) in faculty_data:
            parts = name.replace('Dr. ', '').replace('Prof. ', '').split(' ', 1)
            f, _ = User.objects.get_or_create(email=email, defaults={
                'first_name': parts[0], 'last_name': parts[1] if len(parts) > 1 else '',
                'role': 'FACULTY'
            })
            f.set_password('faculty@aitd123')
            f.save()
        self.stdout.write(self.style.SUCCESS('Faculty accounts ready'))

        # Create company users + profiles
        company_objects = []
        for i, c in enumerate(COMPANIES):
            email = f"hr@{c['name'].lower().replace(' ', '').replace('&', '')[:12]}.com"
            user, _ = User.objects.get_or_create(email=email, defaults={
                'first_name': 'HR', 'last_name': c['name'], 'role': 'COMPANY'
            })
            user.set_password('company@123')
            user.save()
            profile, _ = CompanyProfile.objects.get_or_create(user=user, defaults={
                'company_name': c['name'],
                'industry': c['industry'],
                'location': c['location'],
                'hr_name': 'HR Manager',
                'hr_email': email,
                'hr_phone': f'98{random.randint(10000000, 99999999)}',
                'is_verified': True,
                'description': f'{c["name"]} is a leading {c["industry"]} corporation.',
            })
            company_objects.append((profile, c['package']))
        self.stdout.write(self.style.SUCCESS(f'{len(COMPANIES)} companies ready'))

        # Create students
        dept_codes = ['CSE', 'CSEAI', 'IT', 'EC', 'CH', 'BT']
        batch_years = [2025, 2026, 2027]
        count = options['students']
        created = 0
        for i in range(count):
            first = FIRST_NAMES[i % len(FIRST_NAMES)]
            last = LAST_NAMES[i % len(LAST_NAMES)]
            roll_prefix = dept_codes[i % len(dept_codes)]
            batch = batch_years[i % len(batch_years)]
            roll = f"{batch % 100}{roll_prefix}{str(i+101).zfill(4)}"
            email = f"{first.lower()}.{last.lower()}{i+1}@aitd.ac.in"

            user, _ = User.objects.get_or_create(email=email, defaults={
                'first_name': first, 'last_name': last, 'role': 'STUDENT'
            })
            user.set_password('student@123')
            user.save()

            if not StudentProfile.objects.filter(user=user).exists():
                dept = dept_objects.get(roll_prefix)
                pool = SKILLS_POOL.get(roll_prefix, SKILLS_POOL['CSE'])
                k = min(len(pool), random.randint(3, 7))
                skills = random.sample(pool, k=k)
                cgpa = Decimal(str(round(random.uniform(6.2, 9.6), 2)))
                tenth = Decimal(str(round(random.uniform(60.0, 95.0), 2)))
                twelfth = Decimal(str(round(random.uniform(58.0, 94.0), 2)))
                backlogs = random.choices([0, 0, 1, 2], weights=[65, 20, 10, 5])[0]

                StudentProfile.objects.create(
                    user=user,
                    roll_number=roll,
                    phone=f'9{random.randint(100000000, 999999999)}',
                    department=dept,
                    course='BTECH',
                    batch_year=batch,
                    current_semester=random.randint(4, 8),
                    cgpa=cgpa,
                    tenth_percentage=tenth,
                    twelfth_percentage=twelfth,
                    active_backlogs=backlogs,
                    total_backlogs=backlogs,
                    skills=', '.join(skills),
                    city=random.choice(['Kanpur', 'Lucknow', 'Varanasi', 'Noida', 'Agra']),
                    state='Uttar Pradesh',
                    gender=random.choice(['M', 'F']),
                    category=random.choices(['GEN', 'OBC', 'SC', 'ST'], weights=[40, 30, 20, 10])[0],
                    disability_type=random.choices(DISABILITY_TYPES, weights=[10, 10, 15, 5, 5, 5, 5, 45])[0],
                    placement_status='ACTIVE',
                )
                created += 1

        self.stdout.write(self.style.SUCCESS(f'{created} new students created'))

        # Create placement drives
        drive_templates = [
            {'title': 'Software Development Engineer', 'min_cgpa': 6.5, 'branches': ['CSE', 'IT', 'CSEAI'], 'max_bl': 0},
            {'title': 'Graduate Systems Engineer', 'min_cgpa': 6.0, 'branches': ['CSE', 'IT', 'EC'], 'max_bl': 1},
            {'title': 'Data Analytics Engineer', 'min_cgpa': 7.0, 'branches': ['CSE', 'CSEAI', 'IT'], 'max_bl': 0},
            {'title': 'Graduate Engineer Trainee', 'min_cgpa': 6.5, 'branches': ['CH', 'EC', 'BT'], 'max_bl': 0},
            {'title': 'Associate Software Engineer', 'min_cgpa': 6.0, 'branches': ['CSE', 'IT'], 'max_bl': 2},
            {'title': 'AI/ML Research Associate', 'min_cgpa': 7.5, 'branches': ['CSEAI', 'CSE'], 'max_bl': 0},
        ]

        drives_count = 0
        for company_profile, base_pkg in company_objects[:10]:
            for tmpl in random.sample(drive_templates, k=random.randint(1, 2)):
                batch = random.choice([2025, 2026])
                drive_date = date.today() + timedelta(days=random.randint(10, 60))
                deadline = timezone.now() + timedelta(days=random.randint(5, 20))
                status_choice = random.choices(['OPEN', 'UPCOMING', 'COMPLETED'], weights=[45, 30, 25])[0]

                drive, dcreated = PlacementDrive.objects.get_or_create(
                    company=company_profile,
                    job_title=tmpl['title'],
                    target_batch_year=batch,
                    defaults={
                        'job_description': f"{company_profile.company_name} is inviting applications for the position of {tmpl['title']}.",
                        'package_lpa': Decimal(str(round(base_pkg + random.uniform(-0.5, 1.5), 1))),
                        'location': company_profile.location,
                        'drive_date': drive_date,
                        'application_deadline': deadline,
                        'min_cgpa': Decimal(str(tmpl['min_cgpa'])),
                        'min_tenth_pct': Decimal('60.0'),
                        'min_twelfth_pct': Decimal('60.0'),
                        'max_backlogs': tmpl['max_bl'],
                        'target_batch_year': batch,
                        'status': status_choice,
                        'selection_process': 'Online Assessment -> Technical Interview -> HR Round',
                        'skills_required': ', '.join(SKILLS_POOL.get(tmpl['branches'][0], ['Python', 'SQL'])[:5]),
                        'created_by': admin,
                    }
                )
                if dcreated:
                    branches = [dept_objects[code] for code in tmpl['branches'] if code in dept_objects]
                    drive.eligible_branches.set(branches)
                    drives_count += 1

                    # Seed some applications
                    if status_choice in ['OPEN', 'COMPLETED']:
                        eligible_students = StudentProfile.objects.filter(
                            batch_year=batch,
                            cgpa__gte=tmpl['min_cgpa'],
                            active_backlogs__lte=tmpl['max_bl'],
                            department__code__in=tmpl['branches']
                        )[:15]
                        for student in eligible_students:
                            app_status = 'SELECTED' if status_choice == 'COMPLETED' and random.random() < 0.3 else 'SHORTLISTED'
                            app, app_created = Application.objects.get_or_create(
                                student=student, drive=drive,
                                defaults={
                                    'status': app_status,
                                    'match_score': drive.compute_match_score(student),
                                    'is_eligible': True,
                                }
                            )
                            if app_status == 'SELECTED':
                                student.placement_status = 'PLACED'
                                student.save()

        self.stdout.write(self.style.SUCCESS(f'{drives_count} placement drives created'))

        # Announcements
        Announcement.objects.get_or_create(
            title='Welcome to AITD Campus Placement Portal 2026',
            defaults={
                'content': 'Welcome to Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur placement portal. Update your profile, review eligible companies, and submit your applications.',
                'created_by': admin,
                'target_role': 'STUDENT',
                'is_pinned': True,
            }
        )

        self.stdout.write(self.style.SUCCESS('Seeding complete!'))
        self.stdout.write('TPO Login: tpo@aitd.ac.in / admin@aitd123')
        self.stdout.write('Faculty Login: hod.cse@aitd.ac.in / faculty@aitd123')
