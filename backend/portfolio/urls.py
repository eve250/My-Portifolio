from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

router = DefaultRouter()
router.register('projects', views.ProjectViewSet, basename='project')
router.register('services', views.ServiceViewSet, basename='service')
router.register('experience', views.ExperienceViewSet, basename='experience')
router.register('education', views.EducationViewSet, basename='education')

urlpatterns = [
    path('content/', views.ContentView.as_view(), name='content'),
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('me/', views.me, name='me'),
    path('auth/token/', TokenObtainPairView.as_view(), name='token-obtain'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('', include(router.urls)),
]
