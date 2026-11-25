
let products = {};
let cartItems = [];

async function loadProducts() {
    try {
        const response = await fetch("http://127.0.0.1:8000/api/products/");

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const data = await response.json();

        data.forEach(product => {
            products[product.name] = {
                price: product.price,
                description: product.description,
                stock: product.stock
            };
        });

        // Display prices from MySQL
        document.getElementById("price-iphone").innerHTML =
            "Price: ₹" + products["Apple iPhone 18 Pro Max"].price;

        document.getElementById("price-airpods").innerHTML =
            "Price: ₹" + products["Apple AirPods"].price;

        document.getElementById("price-watch").innerHTML =
            "Price: ₹" + products["Apple Watch"].price;

        console.log("Products loaded successfully!", products);

    } catch (error) {
        console.error("Error loading products:", error);
        alert("Could not connect to Django. Please check the server.");
    }
}

loadProducts();

function addToCart(name) {
    if (!products[name]) {
        alert("Product is still loading. Please try again.");
        return;
    }

    let item = cartItems.find(p => p.name === name);

    if (item) {
        item.quantity++;
    } else {
        cartItems.push({
            name: name,
            price: products[name].price,
            quantity: 1
        });
    }

    displayCart();
}

function displayCart() {
    let cart = document.getElementById("cart");
    let total = 0;

    if (cartItems.length === 0) {
        cart.innerHTML = "Cart is empty";
    } else {
        cart.innerHTML = cartItems.map((item, index) => {
            let itemTotal = item.price * item.quantity;
            total += itemTotal;

            return `
                <p>
                    ${item.name} -
                    ₹${item.price} × ${item.quantity}
                    = ₹${itemTotal}
                    <button onclick="removeFromCart(${index})">
                        Remove
                    </button>
                </p>
            `;
        }).join("");
    }

    document.getElementById("total").innerHTML =
        "Total Price: ₹" + total;
}

function removeFromCart(index) {
    cartItems[index].quantity--;

    if (cartItems[index].quantity === 0) {
        cartItems.splice(index, 1);
    }

    displayCart();
}

function showDetails(name) {
    const product = products[name];

    if (!product) {
        alert("Product details are still loading. Please try again.");
        return;
    }

    document.getElementById("details").innerHTML = `
        <h2>${name}</h2>
        <p>${product.description}</p>
        <h3>Price: ₹${product.price}</h3>
        <button onclick="closeDetails()">Close</button>
    `;
}

function closeDetails() {
    document.getElementById("details").innerHTML = "";
}
