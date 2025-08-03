echo "✅ All packages installing !"

pip install django==5.1
pip install django-cors-headers==4.4.0
pip install djangorestframework==3.15.2
pip install cryptography==43.0.0
pip install djangorestframework-simplejwt==5.3.1
pip install python-decouple==3.8
pip install pillow==10.4.0
pip install dj-database-url==2.2.0
pip install psycopg2==2.9.9
pip install psycopg2-binary==2.9.9

echo "Freezing dependencies to requirements.txt..."
pip freeze > requirements.txt

echo "✅ All packages installed successfully!"