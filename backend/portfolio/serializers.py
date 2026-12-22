from rest_framework import serializers

from .models import Education, Experience, Profile, Project, Service


class ProfileSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(required=False, allow_null=True)
    cvUrl = serializers.CharField(source='cv_url', required=False, allow_blank=True)
    reviewUrl = serializers.CharField(source='review_url', required=False, allow_blank=True)
    heroEyebrow = serializers.CharField(source='hero_eyebrow', required=False, allow_blank=True)
    heroPhrases = serializers.JSONField(source='hero_phrases', required=False)

    class Meta:
        model = Profile
        fields = [
            'name',
            'initials',
            'roles',
            'avatar',
            'available',
            'age',
            'city',
            'residence',
            'languages',
            'skills',
            'tools',
            'socials',
            'cvUrl',
            'email',
            'phone',
            'heroEyebrow',
            'heroPhrases',
            'reviewUrl',
            'brands',
        ]


class ProjectSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'category',
            'stack',
            'icon',
            'color_from',
            'color_to',
            'description',
            'links',
            'image',
            'order',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['from'] = data.pop('color_from')
        data['to'] = data.pop('color_to')
        return data

    def to_internal_value(self, data):
        if hasattr(data, 'copy'):
            data = data.copy()
        else:
            data = dict(data)
        if 'from' in data and 'color_from' not in data:
            data['color_from'] = data['from']
        if 'to' in data and 'color_to' not in data:
            data['color_to'] = data['to']
        return super().to_internal_value(data)


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ['id', 'title', 'icon', 'color', 'text', 'order']


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = ['id', 'when', 'title', 'place', 'text', 'order']


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = ['id', 'when', 'title', 'place', 'text', 'order']
