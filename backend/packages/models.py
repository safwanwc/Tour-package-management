from django.db import models

from general.models import BaseModel,City


class TourPackage(BaseModel):
    name = models.CharField(max_length=255)
    description = models.TextField()
    tnc = models.TextField(help_text="Terms and conditions",null=True,blank=True)
    city_instance = models.ForeignKey(City,on_delete=models.SET_NULL,null=True,blank=True,related_name="tour_packages")
    city = models.CharField(max_length=255,null=True,blank=True)
    country = models.CharField(max_length=255,null=True,blank=True)

    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if self.city_instance:
            self.city = self.city_instance.title
            self.country = self.city_instance.country.title
        return super().save(*args, **kwargs)


class TourPackagePhoto(BaseModel):
    tour_package = models.ForeignKey(
        TourPackage,
        on_delete=models.CASCADE,
        related_name='photos'
    )
    image = models.ImageField(upload_to='tour_package_photos/')

    def __str__(self):
        return f"Photo for {self.tour_package.name}"


class TourPackageSchedule(BaseModel):
    tour_package = models.ForeignKey(
        TourPackage,
        on_delete=models.CASCADE,
        related_name='schedules'
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField()
    amount = models.FloatField()

    def __str__(self):
        return f"{self.title} ({self.tour_package.name})"


class SchedulePhoto(BaseModel):
    package_schedule = models.ForeignKey(
        TourPackageSchedule,
        on_delete=models.CASCADE,
        related_name='photos'
    )
    image = models.ImageField(upload_to='schedule_photos/')

    def __str__(self):
        return f"Photo for {self.package_schedule.title}"
