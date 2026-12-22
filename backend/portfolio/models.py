from django.db import models


class Profile(models.Model):
    """Single row holding everything that is not a list of cards."""

    name = models.CharField(max_length=120, default='Zziwa Eve Kobusingye')
    initials = models.CharField(max_length=4, default='ZE')
    roles = models.JSONField(default=list, blank=True)
    avatar = models.ImageField(upload_to='avatar/', blank=True, null=True)
    available = models.BooleanField(default=True)
    age = models.PositiveIntegerField(default=22)
    city = models.CharField(max_length=80, default='Kampala')
    residence = models.CharField(max_length=80, default='Uganda')
    languages = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    tools = models.JSONField(default=list, blank=True)
    socials = models.JSONField(default=list, blank=True)
    cv_url = models.CharField(max_length=300, default='#')
    email = models.EmailField(default='evezziwa@gmail.com')
    phone = models.CharField(max_length=50, default='+256 783 508 962')
    hero_eyebrow = models.CharField(max_length=80, default='Portfolio 2026')
    hero_phrases = models.JSONField(default=list, blank=True)
    review_url = models.CharField(max_length=500, default='')
    brands = models.JSONField(default=list, blank=True)

    class Meta:
        verbose_name = 'Profile'

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return self.name


class OrderedItem(models.Model):
    order = models.PositiveIntegerField(default=0)

    class Meta:
        abstract = True
        ordering = ['order', 'id']


class Service(OrderedItem):
    title = models.CharField(max_length=120)
    icon = models.CharField(max_length=40, default='code')
    color = models.CharField(max_length=20, default='#DE6449')
    text = models.TextField(blank=True)

    def __str__(self):
        return self.title


class Project(OrderedItem):
    title = models.CharField(max_length=120)
    category = models.CharField(max_length=60, default='Full-Stack')
    stack = models.CharField(max_length=160, blank=True)
    icon = models.CharField(max_length=40, default='code')
    color_from = models.CharField(max_length=20, default='#DE6449')
    color_to = models.CharField(max_length=20, default='#EE9663')
    description = models.TextField(blank=True)
    links = models.JSONField(default=list, blank=True)
    image = models.ImageField(upload_to='projects/', blank=True, null=True)

    def __str__(self):
        return self.title


class Experience(OrderedItem):
    when = models.CharField(max_length=80)
    title = models.CharField(max_length=140)
    place = models.CharField(max_length=140, blank=True)
    text = models.TextField(blank=True)

    def __str__(self):
        return f'{self.title} ({self.when})'


class Education(OrderedItem):
    when = models.CharField(max_length=80)
    title = models.CharField(max_length=140)
    place = models.CharField(max_length=140, blank=True)
    text = models.TextField(blank=True)

    def __str__(self):
        return f'{self.title} ({self.when})'
