from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

class StatusCode:
    SUCCESS = 6000
    ERROR = 6001

from rest_framework.exceptions import NotFound

class CustomPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

    def paginate_queryset(self, queryset, request, view=None):
        try:
            return super().paginate_queryset(queryset, request, view)
        except NotFound as exc:
            # Return a custom error response for invalid page
            self.invalid_page_message = str(exc)
            self._invalid_page = True
            return []

    def get_paginated_response(self, data, message="Success"):
        # If invalid page was requested, return a custom error response
        if hasattr(self, '_invalid_page') and self._invalid_page:
            return Response({
                'StatusCode': StatusCode.ERROR,
                'message': getattr(self, 'invalid_page_message', 'Invalid page.'),
                'data': [],
                'pagination':{
                    'count': self.page.paginator.count,
                    'total_pages': self.page.paginator.num_pages,
                    'current_page': self.page.number,
                    'next': self.get_next_link(),
                    'previous': self.get_previous_link(),
                },
            }, status=400)
        return Response({
            'StatusCode': StatusCode.SUCCESS,
            'message': message if message else "Success",
            'data': data if data else [],
            'pagination':{
                'count': self.page.paginator.count,
                'total_pages': self.page.paginator.num_pages,
                'current_page': self.page.number,
                'next': self.get_next_link(),
                'previous': self.get_previous_link(),
            },
        })