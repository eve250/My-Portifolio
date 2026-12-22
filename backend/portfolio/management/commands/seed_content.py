import shutil
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from portfolio.models import Education, Experience, Profile, Project, Service

SEED_PROFILE = {
    'name': 'Zziwa Eve Kobusingye',
    'initials': 'ZE',
    'roles': ['Full-Stack Developer', 'JavaScript & Django'],
    'available': True,
    'age': 22,
    'city': 'Kampala',
    'residence': 'Uganda',
    'languages': [
        {'name': 'Luganda', 'level': 100},
        {'name': 'English', 'level': 100},
    ],
    'skills': [
        {'name': 'HTML', 'level': 95},
        {'name': 'CSS & Tailwind', 'level': 92},
        {'name': 'JavaScript', 'level': 88},
        {'name': 'React', 'level': 86},
        {'name': 'Django', 'level': 82},
        {'name': 'Database Management', 'level': 78},
    ],
    'tools': ['Tailwind CSS', 'Vite', 'Git & GitHub', 'Figma', 'PostgreSQL', 'Trello'],
    'socials': [
        {'name': 'GitHub', 'icon': 'github', 'url': '#'},
        {'name': 'LinkedIn', 'icon': 'linkedin', 'url': '#'},
        {'name': 'Twitter', 'icon': 'twitter', 'url': '#'},
        {'name': 'Email', 'icon': 'mail', 'url': 'mailto:evezziwa@gmail.com'},
    ],
    'cv_url': '#',
    'email': 'evezziwa@gmail.com',
    'phone': '+256 783 508 962',
    'hero_eyebrow': 'Portfolio 2026',
    'hero_phrases': ['web interfaces.', 'full-stack apps.', 'responsive designs.', 'clean databases.'],
    'review_url': (
        'mailto:evezziwa@gmail.com?subject=Review%20for%20Zziwa%20Eve%20Kobusingye'
        '&body=Hi%20Eve%2C%20here%20is%20my%20review%3A%0A%0A'
    ),
    'brands': ['React', 'Django', 'Tailwind', 'JavaScript', 'Python', 'PostgreSQL'],
}

SEED_SERVICES = [
    {
        'title': 'Full-Stack Development',
        'icon': 'layers',
        'color': '#DE6449',
        'text': 'Complete web applications with React on the front end and Django on the back end.',
    },
    {
        'title': 'Front-end Development',
        'icon': 'code',
        'color': '#7C3550',
        'text': 'Fast, responsive and accessible interfaces built with HTML, CSS and Tailwind CSS.',
    },
    {
        'title': 'Backend & APIs',
        'icon': 'server',
        'color': '#EE9663',
        'text': 'REST APIs, authentication and business logic powered by Django and Python.',
    },
    {
        'title': 'Database Management',
        'icon': 'database',
        'color': '#DE6449',
        'text': 'Relational data modelling, queries and clean data structures that scale.',
    },
    {
        'title': 'UI Implementation',
        'icon': 'palette',
        'color': '#7C3550',
        'text': 'Turning designs into pixel-perfect layouts that work on every screen size.',
    },
    {
        'title': 'Deployment & Maintenance',
        'icon': 'globe',
        'color': '#EE9663',
        'text': 'Launching, monitoring and keeping your web project fast and up to date.',
    },
]

SEED_PROJECTS = [
    {
        'title': 'Executive Intelligence Dashboard',
        'category': 'Full-Stack Development',
        'stack': 'React.Django',
        'icon': 'code',
        'color_from': '#DE6449',
        'color_to': '#EE9663',
        'description': (
            'This is a system that integrates with other systems to provide aggregated '
            'data for the executives enabling them to make quick decisions and have '
            'access to information from different systems in one system'
        ),
        'links': [
            {'label': 'EID', 'url': 'https://eid.greenhillacademy.ac.ug/'},
        ],
    },
    {
        'title': 'Authentication System',
        'category': 'Backend',
        'stack': 'React.Django',
        'icon': 'code',
        'color_from': '#DE6449',
        'color_to': '#EE9663',
        'description': (
            'This is a system that enables users access different systems through one auth'
        ),
        'links': [
            {'label': 'Auth System', 'url': 'https://auth.greenhillacademy.ac.ug'},
        ],
    },
    {
        'title': 'Inventory System',
        'category': 'Full-Stack',
        'stack': 'python-Django',
        'icon': 'code',
        'color_from': '#DE6449',
        'color_to': '#EE9663',
        'description': 'A system that nyondo hardware can use to manage their stock',
        'links': [
            {'label': 'Nyondo Inventory System', 'url': 'https://nyondo-system-4.onrender.com'},
        ],
    },
]

SEED_EXPERIENCE = [
    {
        'when': '2026 — Present',
        'title': 'Freelance Full-Stack Developer',
        'place': 'Remote',
        'text': 'Designing and building web applications for clients with React, Django and Tailwind CSS.',
    },
    {
        'when': '2026',
        'title': 'Freelance Full-Stack Developer',
        'place': 'GreenHill Academy, Uganda',
        'text': 'Built an Executive Intelligence Dashboard that intergrated with all systems in the academy.',
    },
    {
        'when': '2026',
        'title': 'Freelance Full-Stack Developer',
        'place': 'School projects',
        'text': 'Built a Store Management system and a video hosting system.',
    },
]

SEED_EDUCATION = [
    {
        'when': '2026 — Present',
        'title': 'Apprenticeship',
        'place': 'Refactory Academy',
        'text': 'Studying software development, databases and computer science fundamentals.',
    },
    {
        'when': '2026',
        'title': 'Certificate in Software Engineering',
        'place': 'Refactory Academy',
        'text': 'Full-stack web development with HTML, CSS, Django, Python.',
    },
    {
        'when': '2026',
        'title': 'Certificate in Database Management',
        'place': 'NextSolutech Academy',
        'text': 'Database management with MySQL and PostgreSQL.',
    },
    {
        'when': '2022-2023',
        'title': 'High School',
        'place': 'Mengo Senior School',
        'text': 'Completed secondary education.',
    },
]


class Command(BaseCommand):
    help = 'Seed the database with the current portfolio content from the site.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--reset',
            action='store_true',
            help='Delete existing profile/services/projects/experience/education first.',
        )

    def handle(self, *args, **options):
        if options['reset']:
            Project.objects.all().delete()
            Service.objects.all().delete()
            Experience.objects.all().delete()
            Education.objects.all().delete()
            Profile.objects.all().delete()
            self.stdout.write(self.style.WARNING('Cleared existing content.'))

        if Profile.objects.exists() and not options['reset']:
            self.stdout.write(self.style.WARNING('Content already exists. Use --reset to reseed.'))
            return

        profile = Profile.objects.create(**SEED_PROFILE)

        # Copy the avatar already used by the React app into MEDIA_ROOT.
        avatar_source = Path(settings.BASE_DIR).parent / 'public' / 'avatar.jpg'
        if avatar_source.exists():
            avatar_dir = Path(settings.MEDIA_ROOT) / 'avatar'
            avatar_dir.mkdir(parents=True, exist_ok=True)
            avatar_dest = avatar_dir / 'avatar.jpg'
            shutil.copyfile(avatar_source, avatar_dest)
            profile.avatar.name = 'avatar/avatar.jpg'
            profile.save(update_fields=['avatar'])

        for i, data in enumerate(SEED_SERVICES):
            Service.objects.create(order=i, **data)
        for i, data in enumerate(SEED_PROJECTS):
            Project.objects.create(order=i, **data)
        for i, data in enumerate(SEED_EXPERIENCE):
            Experience.objects.create(order=i, **data)
        for i, data in enumerate(SEED_EDUCATION):
            Education.objects.create(order=i, **data)

        self.stdout.write(
            self.style.SUCCESS(
                f'Seeded 1 profile, {Service.objects.count()} services, '
                f'{Project.objects.count()} projects, '
                f'{Experience.objects.count()} experience entries, '
                f'{Education.objects.count()} education entries.'
            )
        )
