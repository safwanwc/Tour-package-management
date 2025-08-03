import traceback


from django.db import transaction
from django.contrib.auth import authenticate

from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status

from accounts.models import User
from general.functions import *
from general.encryptions import *

from .functions import *
from .serializers import*


  # your custom User model
@api_view(["POST"])
@permission_classes([AllowAny])
def admin_login(request):
    try:

        serialized = LoginSerializer(data=request.data)
        if serialized.is_valid():
            username = request.data.get("username")
            password = request.data.get("password")
            # Use authenticate() with email if you're using email-based auth
            user = authenticate(username=username, password=password)

            if user is not None:
                # You probably don't need to check `User.objects.filter(user=user).exists()`
                # unless you meant some related profile model
                token = get_user_login_credentials(user)
                return Response({
                    "StatusCode": 6000,
                    "title": "Success",
                    "message": "Login successful",
                    "data": {
                        "token": token,
                        "name": user.name,
                        "username": username,
                        "user_role": user.user_role,
                    }
                })

            else:
                return Response({
                    "StatusCode": 6001,
                    "message": "Incorrect Credentials"
                }, status=status.HTTP_200_OK)  

        else:
            return Response({
                "StatusCode": 6001,
                "message": generate_serializer_errors(serialized.errors)
            }, status=status.HTTP_200_OK)  

    except Exception as e:
        transaction.set_rollback(True)  # now safe because of @transaction.atomic
        return Response({
            "StatusCode": 6005,
            "title": "Failed",
            "api": request.get_full_path(),
            "request": request.data,
            "message": str(e),
            "response": {
                type(e).__name__: traceback.format_exc()
            }
        }, status=status.HTTP_200_OK)
