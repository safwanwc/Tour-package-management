from . import views

from django.conf.urls.static import static
from django.urls import re_path


app_name = 'api_v1_accounts'

urlpatterns = [
    re_path(r'^admin/login/$', views.admin_login, name='admin_login'),
]