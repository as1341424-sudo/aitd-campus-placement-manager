from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('api', '0003_registrationcode')]
    operations = [
        migrations.AddField(
            model_name='user', name='registration_verified_at',
            field=models.DateTimeField(null=True, blank=True),
        ),
    ]
