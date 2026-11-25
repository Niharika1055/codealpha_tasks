from django.http import JsonResponse
from .models import Product

def product_list(request):
    products = Product.objects.all()

    data = []
    for product in products:
        data.append({
            'id': product.id,
            'name': product.name,
            'price': float(product.price),
            'description': product.description,
            'image_url': product.image_url,
            'stock': product.stock
        })

    return JsonResponse(data, safe=False)