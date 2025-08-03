from rest_framework import  serializers

from general.models import City, Country


class CitySerializer(serializers.ModelSerializer):
    country = serializers.SerializerMethodField()

    class Meta:
        model = City
        fields = ["id", "title", "country"]

    def get_country(self,instance):
        return instance.country.title if instance.country else None
    
class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ["id", "title","country_code","flag"]