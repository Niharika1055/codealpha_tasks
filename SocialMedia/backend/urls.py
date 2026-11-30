from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('load-posts/', views.load_posts, name='load_posts'),
    path('add-post/', views.add_post, name='add_post'),
    path('like-post/<int:post_id>/', views.like_post, name='like_post'),
    path('add-comment/<int:post_id>/', views.add_comment, name='add_comment'),
    path('profile/<str:username>/', views.user_profile, name='user_profile'),
    path('update-profile/<str:username>/', views.update_profile, name='update_profile'),
]