
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import ensure_csrf_cookie
from django.contrib.auth.models import User
from .models import Post, Comment, Profile
import json

@ensure_csrf_cookie
def home(request):
    return render(request, 'index.html')


def load_posts(request):
    posts = Post.objects.all().order_by('-created_at')

    data = []

    for post in posts:
        data.append({
            'id': post.id,
            'username': post.user.username,
            'content': post.content,
            'likes': post.likes.count(),
            'comments': post.comments.count(),
        })

    return JsonResponse(data, safe=False)


@require_POST
def add_post(request):
    try:
        body = json.loads(request.body)

        username = body.get('username', '').strip()
        content = body.get('content', '').strip()

        if not username or not content:
            return JsonResponse(
                {'error': 'Username and content are required'},
                status=400
            )

        user, created = User.objects.get_or_create(
            username=username
        )

        post = Post.objects.create(
            user=user,
            content=content
        )

        return JsonResponse({
            'message': 'Post created successfully!',
            'id': post.id
        })

    except json.JSONDecodeError:
        return JsonResponse(
            {'error': 'Invalid JSON'},
            status=400
        )

@require_POST
def like_post(request, post_id):
    try:
        body = json.loads(request.body)
        username = body.get('username', '').strip()

        if not username:
            return JsonResponse(
                {'error': 'Username is required'},
                status=400
            )

        user, created = User.objects.get_or_create(
            username=username
        )

        post = Post.objects.get(id=post_id)

        if post.likes.filter(id=user.id).exists():
            post.likes.remove(user)
            liked = False
        else:
            post.likes.add(user)
            liked = True

        return JsonResponse({
            'liked': liked,
            'likes': post.likes.count()
        })

    except Post.DoesNotExist:
        return JsonResponse(
            {'error': 'Post not found'},
            status=404
        )
    except json.JSONDecodeError:
        return JsonResponse(
            {'error': 'Invalid JSON'},
            status=400
        )

@require_POST
def add_comment(request, post_id):
    try:
        body = json.loads(request.body)

        username = body.get('username', '').strip()
        content = body.get('content', '').strip()

        if not username or not content:
            return JsonResponse(
                {'error': 'Username and comment are required'},
                status=400
            )
        
        
        user, created = User.objects.get_or_create(
            username=username
        )

        post = Post.objects.get(id=post_id)

        comment = Comment.objects.create(
            post=post,
            user=user,
            content=content
        )

        return JsonResponse({
            'message': 'Comment added successfully!',
            'username': user.username,
            'content': comment.content
        })

    except Post.DoesNotExist:
        return JsonResponse(
            {'error': 'Post not found'},
            status=404
        )

    except json.JSONDecodeError:
        return JsonResponse(
            {'error': 'Invalid JSON'},
            status=400
        )
    
# View user profile
def user_profile(request, username):
    user = get_object_or_404(User, username=username)

    profile, created = Profile.objects.get_or_create(
        user=user
    )

    posts = Post.objects.filter(user=user).order_by('-created_at')

    data = {
        'username': user.username,
        'bio': profile.bio,
        'profile_picture': profile.profile_picture,
        'posts': [
            {
                'id': post.id,
                'content': post.content,
                'likes': post.likes.count(),
                'comments': post.comments.count(),
            }
            for post in posts
        ]
    }

    return JsonResponse(data)
@require_POST
def update_profile(request, username):
    try:
        body = json.loads(request.body)

        user = get_object_or_404(User, username=username)

        profile, created = Profile.objects.get_or_create(
            user=user
        )

        profile.bio = body.get('bio', profile.bio)
        profile.profile_picture = body.get(
            'profile_picture',
            profile.profile_picture
        )

        profile.save()

        return JsonResponse({
            'message': 'Profile updated successfully!',
            'bio': profile.bio,
            'profile_picture': profile.profile_picture
        })

    except json.JSONDecodeError:
        return JsonResponse(
            {'error': 'Invalid JSON'},
            status=400
        )
