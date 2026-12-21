from django.apps import apps
from django.core import serializers
from django.db import transaction, connection
from django.http import JsonResponse
from django.utils.timezone import now
from django.views.decorators.cache import never_cache
from django.utils.decorators import method_decorator
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.throttling import UserRateThrottle
from .permissions import IsAdminOrTPO


class ExportLimit(UserRateThrottle):
    scope = 'admin_export'
    rate = '5/hour'


@method_decorator(never_cache, name='dispatch')
class DataExport(APIView):
    permission_classes = [IsAdminOrTPO]
    throttle_classes = [ExportLimit]

    def post(self, request):
        user = request.user
        password = request.data.get('password')
        if not (user.is_superuser and user.is_staff and isinstance(password, str)
                and user.check_password(password)):
            raise PermissionDenied()
        with transaction.atomic():
            if connection.vendor == 'postgresql':
                with connection.cursor() as cur:
                    cur.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
            rows = []
            for model in apps.get_app_config('api').get_models():
                if model._meta.model_name in ('phoneotp', 'registrationcode'):
                    continue
                fields = [f.name for f in model._meta.get_fields()
                          if not f.auto_created and f.name not in ('password','groups','user_permissions')]
                rows.extend(serializers.serialize('python', model.objects.order_by('pk'), fields=fields))
            return JsonResponse({'snapshot': now(), 'rows': rows})
