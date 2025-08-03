import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

from general.models import BaseModel

USER_ROLE_CHOICES = [
    ('super_admin', 'Super Admin'),
    ('user', 'user'),
]

class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150,null=True,blank=True)
    username = models.CharField(max_length=150, unique=True)
    user_role = models.CharField(max_length=20, choices=USER_ROLE_CHOICES, default='user')
    USERNAME_FIELD = 'username'

    def __str__(self):
        return self.username