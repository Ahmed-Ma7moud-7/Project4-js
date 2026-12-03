// ---------- Products ----------
class Product {
  constructor(id, name, price, category, image) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.category = category;
    this.image = image;
  }
}

const products = [
  new Product(1, "Home Jersey", 400, "Jerseys", "images/home-jersey.jpeg"),
  new Product(2, "Match Ball", 150, "Balls", "images/match-ball.jpeg"),
  new Product(3, "Goalkeeper Gloves", 200, "Gloves", "images/goalkeeper-gloves.jpeg"),
  new Product(4, "Away Jersey", 350, "Jerseys", "images/away-jersey.jpeg"),
  new Product(5, "Training Socks Set", 580, "Socks", "images/training-socks.jpeg"),
  new Product(6, "Training Ball", 150, "Balls", "images/training-ball.jpeg"),
  new Product(7, "Black Boots", 100, "Boots", "images/black-boots.jpeg"),
  new Product(8, "Ball Set", 500, "Balls", "images/ball-set.jpeg"),
  new Product(9, "Training Boots Set", 300, "Boots", "images/training-boots-set.jpeg"),
];

// ---------- localStorage helpers ----------
// cart: [{id, quantity}]   favorites: [id, id, ...]
function getCart() { return JSON.parse(localStorage.getItem("cart")) || []; }
function saveCart(c) { localStorage.setItem("cart", JSON.stringify(c)); }
function getFavs() { return JSON.parse(localStorage.getItem("favorites")) || []; }
function saveFavs(f) { localStorage.setItem("favorites", JSON.stringify(f)); }
function isLoggedIn() { return localStorage.getItem("loggedIn") === "true"; }
function findProduct(id) { return products.find(function (p) { return p.id === id; }); }
function inCart(id) { return getCart().some(function (i) { return i.id === id; }); }
function isFav(id) { return getFavs().includes(id); }
function $(id) { return document.getElementById(id); }

function redirectTo(url) { window.location.href = url; }

// ---------- Register / Login / Logout ----------
function register() {
  const firstName = $("firstName").value;
  const lastName = $("lastName").value;
  const email = $("email").value;
  const password = $("password").value;
  if (!firstName || !lastName || !email || !password) {
    alert("Please fill in all fields.");
    return;
  }
  const users = JSON.parse(localStorage.getItem("users")) || {};
  users[email] = { password: password, firstName: firstName, lastName: lastName };
  localStorage.setItem("users", JSON.stringify(users));
  alert("Account created successfully!");
  redirectTo("login.html");
}

function login() {
  const email = $("email").value;
  const password = $("password").value;
  const users = JSON.parse(localStorage.getItem("users")) || {};
  if (users[email] && users[email].password === password) {
    localStorage.setItem("loggedInUser", JSON.stringify(users[email]));
    localStorage.setItem("loggedIn", "true");
    // Remember Me: keep the email to fill it next time
    if ($("rememberMe").checked) {
      localStorage.setItem("rememberedEmail", email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }
    redirectTo("loggedin.html");
  } else {
    alert("Invalid email or password.");
  }
}

function logout() {
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("cart");
  localStorage.removeItem("favorites");
  redirectTo("index.html");
}

// ---------- Product cards ----------
function renderProducts(list) {
  const row = $("products-row");
  row.innerHTML = "";
  list.forEach(function (p) {
    const added = inCart(p.id);
    row.innerHTML += `
      <div class="col-md-4 mb-4">
        <div class="card">
          <img src="${p.image}" class="card-img-top" alt="${p.name}">
          <div class="card-body">
            <h5 class="card-title">${p.name}</h5>
            <p class="card-text">Price: $${p.price}</p>
            <p class="card-text">Category: ${p.category}</p>
            <div class="action-container">
              <i class="fas fa-heart ${isFav(p.id) ? "active" : ""}" onclick="toggleFavorite(${p.id})"></i>
              <button class="btn ${added ? "btn-outline-danger active" : "btn-primary"}" onclick="toggleCart(${p.id})">
                ${added ? "Remove from Cart" : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>
      </div>`;
  });
}

function searchProducts() {
  const type = $("searchType").value;
  const text = $("searchBox").value.toLowerCase();
  renderProducts(products.filter(function (p) {
    return p[type].toLowerCase().includes(text);
  }));
}

// ---------- Cart ----------
function toggleCart(id) {
  if (!isLoggedIn()) { redirectTo("login.html"); return; }
  let cart = getCart();
  if (inCart(id)) {
    cart = cart.filter(function (i) { return i.id !== id; });
  } else {
    cart.push({ id: id, quantity: 1 });
  }
  saveCart(cart);
  refreshAll();
}

function changeQuantity(id, step) {
  let cart = getCart();
  const item = cart.find(function (i) { return i.id === id; });
  if (!item) return;
  item.quantity += step;
  if (item.quantity <= 0) {
    cart = cart.filter(function (i) { return i.id !== id; });
  }
  saveCart(cart);
  refreshAll();
}
function increaseQuantity(id) { changeQuantity(id, 1); }
function decreaseQuantity(id) { changeQuantity(id, -1); }
function removeFromCart(id) {
  saveCart(getCart().filter(function (i) { return i.id !== id; }));
  refreshAll();
}

function updateCartCount() {
  const total = getCart().reduce(function (sum, i) { return sum + i.quantity; }, 0);
  $("cartCount").textContent = total;
}

function toggleCartDropdown(e) {
  e.preventDefault();
  $("cartDropdownMenu").classList.toggle("show");
}

function updateCartDropdown() {
  const box = $("cartDropdownItems");
  const cart = getCart();
  box.innerHTML = "";
  if (cart.length === 0) {
    box.innerHTML = '<p style="text-align: center;">Your cart is empty.</p>';
    return;
  }
  cart.forEach(function (i) {
    const p = findProduct(i.id);
    box.innerHTML += `
      <div class="cart-item_dd d-flex justify-content-between align-items-center mb-2 p-2">
        <div class="ml-2 d-flex">
          <h6 class="mb-0">${p.name}</h6>
          <p class="mb-0 ml-2">Price: $<span>${p.price * i.quantity}</span></p>
        </div>
        <div class="d-flex align-items-center ml-2">
          <button class="btn btn-sm btn-outline-secondary" onclick="decreaseQuantity(${p.id})">-</button>
          <span class="mx-2">${i.quantity}</span>
          <button class="btn btn-sm btn-outline-secondary" onclick="increaseQuantity(${p.id})">+</button>
        </div>
      </div>`;
  });
}

function renderCartItems() {
  const box = $("cart-items");
  const cart = getCart();
  if (cart.length === 0) {
    box.innerHTML = '<p style="text-align: center;">Your cart is empty.</p>';
  } else {
    box.innerHTML = '<div class="row">' + cart.map(function (i) {
      const p = findProduct(i.id);
      return `
        <div class="col-md-6 mb-4">
          <div class="card d-flex flex-row align-items-center">
            <img src="${p.image}" class="card-img-left" alt="${p.name}" style="width: 100px; height: auto;">
            <div class="card-body">
              <h5 class="card-title">${p.name}</h5>
              <p class="card-text">Category: ${p.category}</p>
              <p class="card-text">Price: $${p.price * i.quantity}</p>
              <div class="d-flex align-items-center">
                <button class="btn btn-sm btn-outline-secondary" onclick="decreaseQuantity(${p.id})">-</button>
                <span class="mx-2">${i.quantity}</span>
                <button class="btn btn-sm btn-outline-secondary" onclick="increaseQuantity(${p.id})">+</button>
                <button class="btn btn-danger ml-5" onclick="removeFromCart(${p.id})">Remove from Cart</button>
              </div>
            </div>
          </div>
        </div>`;
    }).join("") + "</div>";
  }
  const total = cart.reduce(function (sum, i) { return sum + findProduct(i.id).price * i.quantity; }, 0);
  $("totalPrice").textContent = total.toFixed(2);
}

// ---------- Favorites ----------
function toggleFavorite(id) {
  if (!isLoggedIn()) { redirectTo("login.html"); return; }
  let favs = getFavs();
  if (favs.includes(id)) {
    favs = favs.filter(function (f) { return f !== id; });
  } else {
    favs.push(id);
  }
  saveFavs(favs);
  refreshAll();
}

function renderFavoriteItems() {
  const box = $("favorite-items");
  const favs = getFavs();
  if (favs.length === 0) {
    box.innerHTML = '<p class="text-center">You have no favorite items.</p>';
    return;
  }
  box.innerHTML = favs.map(function (id) {
    const p = findProduct(id);
    return `
      <div class="card card_fav">
        <img src="${p.image}" class="card-img-top" alt="${p.name}">
        <div class="card-body">
          <h5 class="card-title">${p.name}</h5>
          <p class="card-text">Category: ${p.category}</p>
          <i class="fas fa-heart active" onclick="toggleFavorite(${p.id})"></i>
        </div>
      </div>`;
  }).join("");
}

// ---------- Redraw whatever this page has ----------
function refreshAll() {
  if ($("products-row")) searchProducts();
  if ($("cart-items")) renderCartItems();
  if ($("favorite-items")) renderFavoriteItems();
  if ($("cartCount")) { updateCartCount(); updateCartDropdown(); }
}

document.addEventListener("DOMContentLoaded", function () {
  // pages with the cart icon are for logged-in users only
  if ($("cartCount")) {
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if (!user || !isLoggedIn()) { redirectTo("index.html"); return; }
    $("usernameDisplay").textContent = "Hello, " + user.firstName;
    document.querySelector(".fa-shopping-cart").parentElement.addEventListener("click", toggleCartDropdown);
  }
  // login page: fill the remembered email
  if ($("rememberMe")) {
    const saved = localStorage.getItem("rememberedEmail");
    if (saved) { $("email").value = saved; $("rememberMe").checked = true; }
  }
  refreshAll();
});
