from django.conf import settings
from django.http import FileResponse
from django.urls import include, path, re_path

def homepage(request):
    return FileResponse((settings.WHITENOISE_ROOT / 'index.html').open('rb'), content_type='text/html')

urlpatterns = [
    path('api/', include('api.urls')),
    re_path(r'^(?!api/|media/|static/|assets/).*$', homepage),
]
