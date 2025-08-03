from django.contrib import admin

from .models import Country,City


@admin.register(Country)
class CountryAdmin(admin.ModelAdmin):
    list_display = ('title', 'country_code', 'flag')
    search_fields = ('title', 'country_code')

@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ('title', 'country')
    search_fields = ('title', 'country__title')