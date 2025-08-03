from . import views

from django.urls import path


app_name = 'api_v1_enquiries'

urlpatterns = [
    path('', views.list_enquiries, name='list_enquiries'),
    path('create/', views.create_enquiry, name='create_enquiry'),
]