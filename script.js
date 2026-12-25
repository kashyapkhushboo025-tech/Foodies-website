
"use strict";

// ======================================
// FOODIES - COMPLETE FRONTEND JAVASCRIPT
// ======================================

// STORAGE
let cart = JSON.parse(localStorage.getItem("foodiesCart") || "[]");
let orders = JSON.parse(localStorage.getItem("foodiesOrders") || "[]");
let currentUser = JSON.parse(localStorage.getItem("foodiesUser") || "null");

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const money = (amount) => "₹" + amount.toLocaleString("en-IN");

function saveCart() {
    localStorage.setItem("foodiesCart", JSON.stringify(cart));
}

function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ======================================
// CART
// ======================================

function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }

    saveCart();
    updateCart();
    showToast(name + " added to cart!");
}

function updateCart() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    $("#cartCount").textContent = count;

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const delivery = count === 0 ? 0 : (subtotal >= 499 ? 0 : 30);

    $("#subtotal").textContent = money(subtotal);
    $("#deliveryFee").textContent = delivery === 0 && count > 0
        ? "FREE" : money(delivery);
    $("#cartTotal").textContent = money(subtotal + delivery);

    if (cart.length === 0) {
        $("#cartItems").innerHTML =
            '<p class="cart-empty">🛒 Your cart is empty. Explore our delicious menu!</p>';
    } else {
        $("#cartItems").innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div>
                    <h4>${escapeHTML(item.name)}</h4>
                    <small>${money(item.price)} each</small>
                </div>
                <div class="quantity-controls">
                    <button data-action="minus" data-index="${index}">−</button>
                    <strong>${item.quantity}</strong>
                    <button data-action="plus" data-index="${index}">+</button>
                </div>
                <strong>${money(item.price * item.quantity)}</strong>
                <button class="remove-item" data-action="remove" data-index="${index}">✕</button>
            </div>
        `).join("");
    }

    $("#checkoutBtn").disabled = cart.length === 0;
    $("#checkoutBtn").style.opacity = cart.length === 0 ? ".5" : "1";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

$("#cartItems").addEventListener("click", function(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const index = Number(button.dataset.index);
    const item = cart[index];

    if (!item) return;

    if (button.dataset.action === "plus") {
        item.quantity++;
    }

    if (button.dataset.action === "minus") {
        item.quantity--;
        if (item.quantity <= 0) cart.splice(index, 1);
    }

    if (button.dataset.action === "remove") {
        cart.splice(index, 1);
    }

    saveCart();
    updateCart();
});


// ======================================
// MODALS
// ======================================

function openModal(id) {
    $("#" + id).classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeModal(id) {
    $("#" + id).classList.remove("show");
    document.body.style.overflow = "";
}

$$("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

$$(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", event => {
        if (event.target === overlay) closeModal(overlay.id);
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        $$(".modal-overlay.show").forEach(modal => closeModal(modal.id));
    }
});

$("#openCart").addEventListener("click", () => {
    updateCart();
    openModal("cartModal");
});


// ======================================
// FOOD ADD BUTTONS
// ======================================

$$(".add-btn").forEach(button => {
    button.addEventListener("click", () => {
        addToCart(button.dataset.name, Number(button.dataset.price));
    });
});


// ======================================
// CATEGORY FILTER
// ======================================

let activeCategory = "All";
let searchTerm = "";

function filterFoods() {
    let visible = 0;

    $$(".food-card").forEach(card => {
        const category = card.dataset.category;
        const name = card.dataset.name.toLowerCase();

        const categoryMatch =
            activeCategory === "All" || category === activeCategory;

        const searchMatch = name.includes(searchTerm);

        const show = categoryMatch && searchMatch;

        card.style.display = show ? "" : "none";
        if (show) visible++;
    });

    $("#resultCount").textContent = visible + " dishes";
    $("#noResults").hidden = visible !== 0;

    $$(".filter").forEach(button => {
        button.classList.toggle(
            "active", button.dataset.category === activeCategory
        );
    });

    $$(".category").forEach(button => {
        button.classList.toggle(
            "active", button.dataset.category === activeCategory
        );
    });
}

$$(".filter, .category").forEach(button => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        filterFoods();

        if (button.classList.contains("category")) {
            $("#menu").scrollIntoView({ behavior: "smooth" });
        }
    });
});


// ======================================
// SEARCH
// ======================================

$("#searchToggle").addEventListener("click", () => {
    $("#searchBar").classList.toggle("show");

    if ($("#searchBar").classList.contains("show")) {
        $("#searchInput").focus();
    }
});

$("#searchClose").addEventListener("click", () => {
    $("#searchBar").classList.remove("show");
    $("#searchInput").value = "";
    searchTerm = "";
    filterFoods();
});

$("#searchInput").addEventListener("input", event => {
    searchTerm = event.target.value.trim().toLowerCase();
    filterFoods();
});


// ======================================
// MOBILE NAVIGATION
// ======================================

$("#menuToggle").addEventListener("click", () => {
    $("#navigation").classList.toggle("show");
});

$$("#navigation a").forEach(link => {
    link.addEventListener("click", () => {
        $("#navigation").classList.remove("show");
    });
});


// ======================================
// LOGIN / SIGN IN DEMO
// ======================================

function updateLoginButton() {
    const button = $("#openLogin");

    if (currentUser) {
        button.textContent = currentUser.name.split(" ")[0];
    } else {
        button.textContent = "Sign In";
    }
}

$("#openLogin").addEventListener("click", () => {
    $("#loginTitle").textContent = currentUser ? "Your Account" : "Sign In";

    if (currentUser) {
        $("#customerName").value = currentUser.name;
        $("#customerEmail").value = currentUser.email;
    }

    openModal("loginModal");
});

$("#loginForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("#customerName").value.trim();
    const email = $("#customerEmail").value.trim();

    if (!name || !email) return;

    currentUser = { name, email };

    localStorage.setItem("foodiesUser", JSON.stringify(currentUser));

    updateLoginButton();
    closeModal("loginModal");
    showToast("Welcome to FOODIES, " + name + "!");
});


// ======================================
// CHECKOUT
// ======================================

$("#checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) return;

    closeModal("cartModal");

    if (currentUser) {
        $("#deliveryName").value = currentUser.name;
    }

    openModal("checkoutModal");
});

$("#checkoutForm").addEventListener("submit", event => {
    event.preventDefault();

    if (cart.length === 0) return;

    const name = $("#deliveryName").value.trim();
    const phone = $("#deliveryPhone").value.trim();
    const address = $("#deliveryAddress").value.trim();
    const payment = $("#paymentMethod").value;

    if (!name || !/^[0-9]{10}$/.test(phone) || !address) {
        showToast("Please enter valid delivery details.");
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const delivery = subtotal >= 499 ? 0 : 30;
    const total = subtotal + delivery;

    const order = {
        id: "FD" + Date.now().toString().slice(-8),
        name,
        phone,
        address,
        payment,
        items: [...cart],
        total,
        date: new Date().toLocaleString("en-IN"),
        status: "Order Confirmed"
    };

    orders.unshift(order);
    localStorage.setItem("foodiesOrders", JSON.stringify(orders));

    cart = [];
    saveCart();
    updateCart();

    closeModal("checkoutModal");
    $("#successMessage").innerHTML =
        "Your demo order <strong>" + order.id +
        "</strong> has been placed successfully.<br>Total: <strong>" +
        money(total) + "</strong><br>Payment: " + escapeHTML(payment);

    openModal("successModal");
    $("#checkoutForm").reset();
});

$("#finishOrder").addEventListener("click", () => {
    closeModal("successModal");
    window.location.hash = "menu";
});


// ======================================
// INITIALIZE WEBSITE
// ======================================

updateCart();
updateLoginButton();
filterFoods();

console.log("FOODIES Premium Website is Ready!");
console.log("Saved demo orders:", orders.length);

const heroSlides = document.querySelectorAll(".hero-slide");
const sliderDots = document.querySelectorAll(".slider-dot");
const slideTitle = document.getElementById("slideTitle");

const slideNames = [
    "Delicious Pizza",
    "Juicy Burger",
    "Special Biryani",
    "Sweet Desserts",
    "Fresh Drinks"
];

let currentSlide = 0;

function showHeroSlide(index) {
    heroSlides.forEach((slide, i) => {
        slide.classList.toggle("active", i === index);
    });

    sliderDots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
    });

    slideTitle.textContent = slideNames[index];
    currentSlide = index;
}

sliderDots.forEach(dot => {
    dot.addEventListener("click", () => {
        showHeroSlide(Number(dot.dataset.slide));
    });
});

setInterval(() => {
    showHeroSlide((currentSlide + 1) % heroSlides.length);
}, 3000);

