from celery import shared_task
from django.conf import settings
from accounts.models import User, UserOTP
from django.template.loader import render_to_string
#from django.utils.html import strip_tags
import random

# @shared_task
# def send_otp_to_email_async(user_id, email, name):
#     try:
#         # Get user and delete old OTPs
#         user = User.objects.get(id=user_id)
#         UserOTP.objects.filter(user=user).delete()

#         # Generate 4-digit OTP
#         otp = f"{random.randint(1000, 9999)}"
#         UserOTP.objects.create(user=user, otp=otp)

#         # Render HTML email template
#         html_content = render_to_string("templates/otp_verifications.html", {
#             "name": name,
#             "otp": otp
#         })
#         text_content = strip_tags(html_content)

#         # Queue the email
#         MailerMessage.objects.create(
#             subject="Fimkin - Email Verification OTP",
#             to_address=email,
#             from_address=settings.DEFAULT_FROM_EMAIL,
#             message=text_content,
#             html_message=html_content,
#             content_type='text/html'
#         )

#     except Exception as e:
        # print("❌ Failed to send OTP email:", str(e))
