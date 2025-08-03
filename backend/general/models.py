import uuid
from django.conf import settings
from django.db import models

from django.utils import timezone 


class BaseModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    auto_id = models.PositiveIntegerField(db_index=True, unique=True)

    creator = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="creator_%(class)s_objects",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
    )
    updater = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="updater_%(class)s_objects",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
    )

    date_added = models.DateTimeField(db_index=True, auto_now_add=True)
    date_updated = models.DateTimeField(auto_now=True)
    is_deleted = models.BooleanField(default=False)

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        if not self.auto_id:
            last = self.__class__.objects.order_by('-auto_id').first()
            self.auto_id = (last.auto_id + 1) if last else 1
        self.date_updated = timezone.now()
        super(BaseModel, self).save(*args, **kwargs)


class Country(BaseModel):
    title = models.CharField(max_length=255)
    country_code = models.CharField(max_length=10)
    flag = models.URLField(max_length=500, blank=True, null=True)

    def __str__(self):
        return self.title


class City(BaseModel):
    title = models.CharField(max_length=255)
    country = models.ForeignKey(
        Country,
        on_delete=models.CASCADE,
        related_name="cities"
    )

    def __str__(self):
        return self.title
