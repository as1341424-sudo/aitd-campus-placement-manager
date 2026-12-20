import os
from api.models import User
from django.contrib.auth.password_validation import validate_password

email = os.environ['ADMIN_EMAIL'].strip().lower()
if not User.objects.filter(email__iexact=email).exists():
    password = os.environ['ADMIN_PASSWORD']
    validate_password(password, User(email=email))
    User.objects.create_superuser(email, password, first_name='Portal', last_name='Admin')
