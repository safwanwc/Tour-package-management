from django.contrib import admin

from .models import TourPackage, TourPackagePhoto, TourPackageSchedule, SchedulePhoto


class TourPackagePhotoInline(admin.TabularInline):
    model = TourPackagePhoto
    extra = 1

class SchedulePhotoInline(admin.TabularInline):
    model = SchedulePhoto
    extra = 1

@admin.register(TourPackage)
class TourPackageAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'country')
    search_fields = ('name', 'city', 'country')
    inlines = [TourPackagePhotoInline]

@admin.register(TourPackageSchedule)
class TourPackageScheduleAdmin(admin.ModelAdmin):
    list_display = ('id','title', 'tour_package', 'start_date', 'end_date', 'amount')
    search_fields = ('tour_package__name', 'title')
    inlines = [SchedulePhotoInline]
