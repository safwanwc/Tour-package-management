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

from enquiries.models import Enquiry
from general.pagination import CustomPagination
from general.models import Country
from packages.models import TourPackageSchedule


@api_view(["POST"])
@permission_classes([AllowAny])
def create_enquiry(request):
    try:
        data = request.data
        name = data.get("name")
        email = data.get("email")
        phone = data.get("phone")
        message = data.get("message")
        package_schedule_id = data.get("package_schedule")

        # Validate required fields
        if not all([name, email, phone, message, package_schedule_id]):
            return Response({
                "StatusCode": 6001,
                "title": "Validation Error",
                "message": "All fields (name, email, phone, message, package_schedule) are required."
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            package_schedule = TourPackageSchedule.objects.get(pk=package_schedule_id)
        except TourPackageSchedule.DoesNotExist:
            return Response({
                "StatusCode": 6003,
                "title": "Not Found",
                "message": "Package schedule not found."
            }, status=status.HTTP_404_NOT_FOUND)

        enquiry = Enquiry.objects.create(
            name=name,
            email=email,
            phone=phone,
            message=message,
            package_schedule=package_schedule
        )

        return Response({
            "StatusCode": 6000,
            "title": "Success",
            "message": "Enquiry submitted successfully.",
            "enquiry_id": enquiry.id
        }, status=status.HTTP_201_CREATED)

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


from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from enquiries.models import Enquiry
from packages.models import TourPackageSchedule

@api_view(['GET'])
def list_enquiries(request):
    """
    API endpoint to list all enquiries.
    Optional query params:
        - package_schedule: filter by package_schedule id
    """
    package_schedule_id = request.query_params.get('package_schedule')
    enquiries = Enquiry.objects.all()
    if package_schedule_id:
        enquiries = enquiries.filter(package_schedule_id=package_schedule_id)
    data = []
    for enquiry in enquiries.select_related('package_schedule', 'country'):
        data.append({
            "id": enquiry.id,
            "date": enquiry.date_added,
            "name": enquiry.name,
            "email": enquiry.email,
            "phone": enquiry.phone,
            "message": enquiry.message,
            "country": enquiry.country.name if enquiry.country else None,
            "package_schedule": {
                "id": enquiry.package_schedule.id,
                "title": enquiry.package_schedule.title,
            } if enquiry.package_schedule else None,
        })
    return Response({
        "StatusCode": 6000,
        "title": "Success",
        "data": data
    }, status=status.HTTP_200_OK)
