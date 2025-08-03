from django.db import models

from general.models import BaseModel

# Create your models here.
from packages.models import TourPackageSchedule
from general.models import Country

class Enquiry(models.Model):
    date_added = models.DateTimeField(auto_now_add=True)
    name = models.CharField(max_length=255)
    email = models.EmailField()
    country = models.ForeignKey(Country, on_delete=models.SET_NULL, null=True, blank=True)
    phone = models.CharField(max_length=50)
    message = models.TextField()
    package_schedule = models.ForeignKey(TourPackageSchedule, on_delete=models.CASCADE, related_name='enquiries')

    def __str__(self):
        return f"Enquiry from {self.name} for {self.package_schedule.title}"
