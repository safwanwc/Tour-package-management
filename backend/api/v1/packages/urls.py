from . import views

from django.conf.urls.static import static
from django.urls import path


app_name = 'api_v1_packages'

urlpatterns = [
    # packages
    path('', views.tour_packages_list, name='tour_packages_list'),
    path('create/', views.create_tour_package, name='create_tour_package'),
    path('<str:pk>/delete/', views.delete_tour_package, name='delete_tour_package'),

    # schedules
    path('schedules/', views.tour_package_schedules_list, name='tour_package_schedules_list'),
    path('schedules/create/', views.create_tour_package_schedule, name='create_tour_package_schedule'),
    path('schedules/<str:pk>/delete/', views.delete_tour_package_schedule, name='delete_tour_package_schedule'),
]