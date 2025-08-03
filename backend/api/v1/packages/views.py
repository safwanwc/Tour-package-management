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

from packages.models import TourPackage,TourPackageSchedule,TourPackagePhoto,SchedulePhoto
from .serializers import TourPackageSerializer,TourPackageScheduleSerializer
from general.pagination import CustomPagination

from django.db.models import Q



@api_view(["GET"])
@permission_classes([AllowAny])
def tour_packages_list(request):
    try:
        q = request.GET.get("q", None)
        city = request.GET.get("city", None)

        instances = TourPackage.objects.filter(is_deleted=False).order_by("-date_added")

        if q:
            instances = instances.filter(Q(name__icontains=q) | Q(description__icontains=q) | Q(city__icontains=q) | Q(country__icontains=q))
        if city:
            instances = instances.filter(city_instance__id=city)
        paginator = CustomPagination()
        paginated_queryset = paginator.paginate_queryset(instances, request)
        serialized_data = TourPackageSerializer(paginated_queryset, many=True,context={"request":request}).data

        return paginator.get_paginated_response(serialized_data, message="Tour Packages List")  

    except Exception as e:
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
def tour_package_schedules_list(request):
    try:
        q = request.GET.get("q", None)
        city = request.GET.get("city", None)
        instances = TourPackageSchedule.objects.filter(is_deleted=False).order_by("-date_added")

        if q:
            instances = instances.filter(Q(title__icontains=q) | Q(description__icontains=q) | Q(tour_package__city__icontains=q) | Q(tour_package__country__icontains=q))
        if city:
            instances = instances.filter(tour_package__city_instance__id=city)

        paginator = CustomPagination()
        paginated_queryset = paginator.paginate_queryset(instances, request)
        serialized_data = TourPackageScheduleSerializer(paginated_queryset, many=True,context={"request":request}).data

        return paginator.get_paginated_response(serialized_data, message="Tour Packages List")  

    except Exception as e:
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
def create_tour_package_schedule(request):
    transaction.set_autocommit(False)
    try:
        images = request.FILES.getlist('images')
        serializer = TourPackageScheduleSerializer(data=request.data,context={"request":request})
        if serializer.is_valid():
            # Get the tour_package id from request.data
            tour_package_id = request.data.get("tour_package")
            if not tour_package_id:
                return Response({
                    "StatusCode": 6001,
                    "title": "Validation Error",
                    "message": "tour_package field is required"
                }, status=status.HTTP_400_BAD_REQUEST)
            try:
                tour_package = TourPackage.objects.get(pk=tour_package_id, is_deleted=False)
            except TourPackage.DoesNotExist:
                return Response({
                    "StatusCode": 6002,
                    "title": "Not Found",
                    "message": "Tour Package not found"
                }, status=status.HTTP_404_NOT_FOUND)
            # Create the schedule with the related tour_package
            instance = TourPackageSchedule.objects.create(
                tour_package=tour_package,
                title=serializer.validated_data.get("title"),
                description=serializer.validated_data.get("description"),
                start_date=serializer.validated_data.get("start_date"),
                end_date=serializer.validated_data.get("end_date"),
                amount=serializer.validated_data.get("amount"),
            )

            for image in images:
                SchedulePhoto.objects.create(
                    package_schedule=instance,
                    image=image
                )

            transaction.commit()
            return Response({
                "StatusCode": 6000,
                "title": "Success",
                "message": "Tour Package Schedule created successfully",
                "data": TourPackageScheduleSerializer(instance).data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "StatusCode": 6001,
                "title": "Validation Error",
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        transaction.rollback()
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
def create_tour_package(request):
    transaction.set_autocommit(False)
    try:
        images = request.FILES.getlist('images')

        serializer = TourPackageSerializer(data=request.data)
        if serializer.is_valid():
            instance = serializer.save()
            for image in images:
                TourPackagePhoto.objects.create(
                    tour_package=instance,
                    image=image
                )
            transaction.commit()
            return Response({
                "StatusCode": 6000,
                "title": "Success",
                "message": "Tour Package created successfully",
                "data": TourPackageSerializer(instance,context={"request":request}).data
            }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "StatusCode": 6001,
                "title": "Validation Error",
                "message": "Invalid data",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        transaction.rollback()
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
def delete_tour_package(request, pk):
    try:
        tour_package = TourPackage.objects.get(pk=pk)
        tour_package.delete()
        return Response({
            "StatusCode": 6000,
            "title": "Success",
            "message": "Tour Package deleted successfully"
        }, status=status.HTTP_200_OK)
    except TourPackage.DoesNotExist:
        return Response({
            "StatusCode": 6004,
            "title": "Not Found",
            "message": "Tour Package not found"
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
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
def delete_tour_package_schedule(request, pk):
    try:
        tour_package = TourPackageSchedule.objects.get(pk=pk)
        tour_package.delete()
        return Response({
            "StatusCode": 6000,
            "title": "Success",
            "message": "Tour Package schedule deleted successfully"
        }, status=status.HTTP_200_OK)
    except TourPackage.DoesNotExist:
        return Response({
            "StatusCode": 6004,
            "title": "Not Found",
            "message": "Tour Package Schedule not found"
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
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
