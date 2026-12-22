from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Education, Experience, Profile, Project, Service
from .permissions import ReadOnlyOrAdmin
from .serializers import (
    EducationSerializer,
    ExperienceSerializer,
    ProfileSerializer,
    ProjectSerializer,
    ServiceSerializer,
)


class ProfileView(APIView):
    """GET is public; PATCH is staff-only (accepts multipart for the avatar)."""

    permission_classes = [ReadOnlyOrAdmin]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        profile = Profile.load()
        return Response(ProfileSerializer(profile, context={'request': request}).data)

    def patch(self, request):
        profile = Profile.load()
        serializer = ProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ContentView(APIView):
    """One public call that returns everything the site renders."""

    permission_classes = [AllowAny]

    def get(self, request):
        profile = Profile.load()
        ctx = {'request': request}
        return Response(
            {
                'profile': ProfileSerializer(profile, context=ctx).data,
                'services': ServiceSerializer(Service.objects.all(), many=True, context=ctx).data,
                'projects': ProjectSerializer(Project.objects.all(), many=True, context=ctx).data,
                'experience': ExperienceSerializer(Experience.objects.all(), many=True, context=ctx).data,
                'education': EducationSerializer(Education.objects.all(), many=True, context=ctx).data,
            }
        )


class BaseItemViewSet(viewsets.ModelViewSet):
    permission_classes = [ReadOnlyOrAdmin]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    pagination_class = None


class ProjectViewSet(BaseItemViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer


class ServiceViewSet(BaseItemViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer


class ExperienceViewSet(BaseItemViewSet):
    queryset = Experience.objects.all()
    serializer_class = ExperienceSerializer


class EducationViewSet(BaseItemViewSet):
    queryset = Education.objects.all()
    serializer_class = EducationSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(
        {
            'id': request.user.id,
            'username': request.user.username,
            'is_staff': request.user.is_staff,
        },
        status=status.HTTP_200_OK,
    )
