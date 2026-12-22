from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/', include('portfolio.urls')),
]

# Uploaded media (avatar, project images). Fine at this scale; note that Render's
# free plan has an ephemeral filesystem, so uploads do not survive a redeploy.
urlpatterns += [
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]
