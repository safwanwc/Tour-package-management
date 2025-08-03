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

from general.models import City,Country
from general.pagination import CustomPagination
from .serializers import CitySerializer,CountrySerializer


  # your custom User model
@api_view(["GET"])
@permission_classes([AllowAny])
def city_listing(request):
    try:
        country = request.GET.get("country", None)
        instances = City.objects.filter(is_deleted=False)

        if country:
            instances = instances.filter(country__id=country)

        paginator = CustomPagination()
        paginated_instances = paginator.paginate_queryset(instances, request)

        serializer = CitySerializer(many=True, instance=paginated_instances)
        return paginator.get_paginated_response(serializer.data, message="Cities retrieved successfully")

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
    
@api_view(["DELETE"])
def delete_city(request, pk):
    try:
        city = City.objects.get(pk=pk, is_deleted=False)
        city.delete()
        return Response({
            "StatusCode": 6000,
            "title": "Success",
            "message": "City deleted successfully"
        }, status=status.HTTP_200_OK)
    except City.DoesNotExist:
        return Response({
            "StatusCode": 6004,
            "title": "Not Found",
            "message": "City not found"
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        transaction.set_rollback(True)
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

    
@api_view(["POST"])
@permission_classes([AllowAny])
def create_city(request):
    try:
        data = request.data.copy()
        country_id = data.get("country")
        if not country_id:
            return Response({
                "StatusCode": 6001,
                "title": "Validation Error",
                "message": "Country is required"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            country = Country.objects.get(id=country_id, is_deleted=False)
        except Country.DoesNotExist:
            return Response({
                "StatusCode": 6004,
                "title": "Not Found",
                "message": "Country not found"
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CitySerializer(data=data)
        # Set country instance directly if not using PK in serializer
        if serializer.is_valid():
            city = City(
                title=serializer.validated_data.get("title"),
                country=country
            )
            city.save()
            response_serializer = CitySerializer(city)
            return Response({
                "StatusCode": 6000,
                "title": "Success",
                "message": "City created successfully",
                "data": response_serializer.data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "StatusCode": 6001,
                "title": "Validation Error",
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        transaction.set_rollback(True)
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

    
@api_view(["GET"])
@permission_classes([AllowAny])
def country_listing(request):
    try:
        instances = Country.objects.filter(is_deleted=False)

        paginator = CustomPagination()
        paginated_instances = paginator.paginate_queryset(instances, request)

        serializer = CountrySerializer(many=True, instance=paginated_instances)
        return paginator.get_paginated_response(serializer.data, message="Countries retrieved successfully")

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
