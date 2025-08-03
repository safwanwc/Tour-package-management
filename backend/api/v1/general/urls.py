from . import views

from django.urls import path


app_name = 'api_v1_general'

urlpatterns = [
    path('countries/', views.country_listing, name='country-listing'),

    path('cities/', views.city_listing, name='city-listing'),
    path('cities/create/', views.create_city, name='create-city'),
    path('cities/<str:pk>/delete/', views.delete_city, name='delete-city'),
]