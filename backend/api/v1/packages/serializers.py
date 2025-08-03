from rest_framework import  serializers

from packages.models import TourPackage,TourPackageSchedule



class TourPackageSerializer(serializers.ModelSerializer):
    images = serializers.SerializerMethodField()
    
    class Meta:
        model = TourPackage
        fields = ["id","name", "description", "tnc", "city_instance","city","country","images"]
        read_only_fields = ["id","city","country","images"]

    def get_images(self, instance):
        request = self.context.get('request')
        return [request.build_absolute_uri(photo.image.url) for photo in instance.photos.all()] if instance.photos.exists() else []


class TourPackageScheduleSerializer(serializers.ModelSerializer):
    tour_package = TourPackageSerializer(read_only=True)
    images = serializers.SerializerMethodField()

    class Meta:
        model = TourPackageSchedule
        fields = ["id","title","amount","start_date","end_date","description","tour_package","images"]

    def get_images(self, instance):
        request = self.context.get('request')
        return [request.build_absolute_uri(photo.image.url) for photo in instance.photos.all()] if instance.photos.exists() else []