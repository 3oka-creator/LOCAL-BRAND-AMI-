// ===== AMI Store - script.js (simple) =====
// 1) Add to Cart   2) Shopping Cart   3) Quantity   4) Remove Product
// 5) Search        6) Filter          7) Newsletter
// style.css and the HTML files are NOT changed.

// ---------- 0) Styles for the new elements ----------
var style = document.createElement("style");
style.textContent =
  "header{position:relative}" +
  "#cart-btn{position:absolute;top:20px;right:40px;background:none;border:1px solid white;color:white;padding:6px 12px;cursor:pointer}" +
  ".add-btn{display:block;width:100%;margin-top:10px;padding:8px;background:#194b40;color:white;border:none;cursor:pointer}" +
  "#tools{max-width:1360px;margin:20px auto;padding:0 20px}" +
  "#search-box{display:block;width:100%;margin-bottom:10px;padding:10px;border:1.5px solid #194b40;border-radius:6px;font-size:16px}" +
  ".filter-btn{margin:0 8px 8px 0;padding:6px 14px;border:1px solid #194b40;border-radius:20px;background:white;color:#194b40;cursor:pointer}" +
  ".filter-btn.active{background:#194b40;color:white}" +
  "#scrim{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.5);z-index:998}" +
  "#scrim.on{display:block}" +
  "#panel{position:fixed;top:0;right:0;width:min(400px,100%);height:100%;background:#194b40;color:#f5f5f5;padding:20px;overflow-y:auto;z-index:999;font-family:Georgia,serif;transform:translateX(100%);transition:transform .3s}" +
  "#panel.on{transform:translateX(0)}" +
  "#panel h2{display:flex;justify-content:space-between;align-items:center;font-weight:normal;margin:-20px -20px 15px;padding:18px 20px;border-bottom:1px solid rgba(245,245,245,.3);color:#f5f5f5;letter-spacing:2px;text-transform:uppercase;font-size:18px}" +
  "#panel p{margin:10px 0}" +
  "#panel .x{background:none;border:none;font-size:26px;cursor:pointer;color:#f5f5f5}" +
  "#panel .item{padding:12px 0;border-bottom:1px solid rgba(245,245,245,.25)}" +
  "#panel .row{display:flex;justify-content:space-between;align-items:center;margin-top:8px}" +
  "#panel .qty button{width:28px;height:28px;cursor:pointer;background:none;border:1px solid rgba(245,245,245,.7);color:#f5f5f5}" +
  "#panel .qty span{margin:0 10px}" +
  "#panel .remove-btn{padding:4px 10px;cursor:pointer;background:none;border:1px solid rgba(245,245,245,.7);color:#f5f5f5}" +
  "#panel .total{display:flex;justify-content:space-between;margin-top:15px;font-weight:bold;font-size:18px}" +
  ".subscribe-btn{display:block;margin:15px auto 0;padding:10px 25px;cursor:pointer}";
document.head.appendChild(style);

// ---------- 1) Cart data (saved in the browser) ----------
var cart = JSON.parse(localStorage.getItem("ami_cart")) || [];

function save() {
  localStorage.setItem("ami_cart", JSON.stringify(cart));
}

// ---------- 2) Cart button + side panel ----------
var cartBtn = document.createElement("button");
cartBtn.id = "cart-btn";
document.querySelector("header").appendChild(cartBtn);

var scrim = document.createElement("div");   // the dark layer behind the panel
scrim.id = "scrim";
document.body.appendChild(scrim);

var panel = document.createElement("div");
panel.id = "panel";
document.body.appendChild(panel);

function openPanel() {
  scrim.classList.add("on");
  panel.classList.add("on");
}

function closePanel() {
  scrim.classList.remove("on");
  panel.classList.remove("on");
}

cartBtn.addEventListener("click", openPanel);
scrim.addEventListener("click", closePanel);

// Shopping Cart: show the products inside the cart
function showCart() {
  var count = 0;
  var total = 0;
  var html = '<h2>Your cart<button class="x" data-act="close">×</button></h2>';

  if (cart.length === 0) {
    html += "<p>Your cart is empty.</p>";
  }

  for (var i = 0; i < cart.length; i++) {
    count += cart[i].qty;
    total += cart[i].price * cart[i].qty;
    html += '<div class="item">' +
            "<b>" + cart[i].name + "</b><br>" +
            "<small>" + cart[i].price + " EGP each</small>" +
            '<div class="row">' +
            '<div class="qty">' +
            '<button data-act="dec" data-i="' + i + '">-</button>' +
            "<span>" + cart[i].qty + "</span>" +
            '<button data-act="inc" data-i="' + i + '">+</button>' +
            "</div>" +
            '<button class="remove-btn" data-act="remove" data-i="' + i + '">Remove</button>' +
            "</div></div>";
  }

  if (cart.length > 0) {
    html += '<div class="total"><span>Total</span><span>' + total + " EGP</span></div>";
  }

  panel.innerHTML = html;
  cartBtn.textContent = "Cart (" + count + ")";
}

// Quantity (+ / -) and Remove Product
panel.addEventListener("click", function (event) {
  var act = event.target.dataset.act;
  var i = event.target.dataset.i;
  if (act === undefined) return;

  if (act === "close") {
    closePanel();
    return;
  }
  if (act === "inc") {
    cart[i].qty++;
  } else if (act === "dec") {
    cart[i].qty--;
    if (cart[i].qty < 1) cart.splice(i, 1);
  } else if (act === "remove") {
    cart.splice(i, 1);
  }
  save();
  showCart();
});

// ---------- 3) Add to Cart ----------
function addToCart(card) {
  var name = card.querySelector("h3").textContent.trim();
  var priceText = card.querySelector(".new-price").textContent;
  var price = Number(priceText.replace(/[^0-9.]/g, "")); // "LE 749.00 EGP" -> 749

  var found = false;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].name === name) {
      cart[i].qty++;
      found = true;
    }
  }
  if (found === false) {
    cart.push({ name: name, price: price, qty: 1 });
  }
  save();
  showCart();
  openPanel();
}

// ---------- 4) Prepare every product card ----------
// find the category from the product name
function getCategory(name) {
  name = name.toLowerCase();
  if (name.includes("polo")) return "Polos";
  if (name.includes("sweater")) return "Sweaters";
  if (name.includes("hoodie")) return "Hoodies";
  if (name.includes("pants")) return "Pants";
  if (name.includes("jeans")) return "Jeans";
  return "Other";
}

function setupCard(card) {
  card.dataset.category = getCategory(card.querySelector("h3").textContent);

  var btn = document.createElement("button");
  btn.className = "add-btn";
  btn.textContent = "Add to cart";
  btn.addEventListener("click", function () {
    addToCart(card);
  });
  card.querySelector(".product-info").appendChild(btn);
}

var cards = document.querySelectorAll(".product-card");
for (var i = 0; i < cards.length; i++) {
  setupCard(cards[i]);
}

// ---------- 5) Search + Filter ----------
var category = "All";
var searchBox;

function applyFilters() {
  var text = searchBox.value.toLowerCase();

  // show a card only if it matches the search AND the category
  for (var i = 0; i < cards.length; i++) {
    var name = cards[i].querySelector("h3").textContent.toLowerCase();
    var okText = name.includes(text);
    var okCategory = category === "All" || cards[i].dataset.category === category;
    cards[i].style.display = (okText && okCategory) ? "" : "none";
  }

  // hide a section if all its cards are hidden
  var sections = document.querySelectorAll(".products-section");
  for (var s = 0; s < sections.length; s++) {
    var visible = 0;
    var inner = sections[s].querySelectorAll(".product-card");
    for (var k = 0; k < inner.length; k++) {
      if (inner[k].style.display !== "none") visible++;
    }
    sections[s].style.display = visible > 0 ? "" : "none";
  }
}

if (cards.length > 0) {
  var tools = document.createElement("div");
  tools.id = "tools";

  searchBox = document.createElement("input");
  searchBox.id = "search-box";
  searchBox.placeholder = "Search products...";
  tools.appendChild(searchBox);

  // one filter button for every category found in the page
  var names = ["All"];
  for (var i = 0; i < cards.length; i++) {
    if (names.indexOf(cards[i].dataset.category) === -1) {
      names.push(cards[i].dataset.category);
    }
  }
  var filters = document.createElement("div");
  for (var i = 0; i < names.length; i++) {
    var fb = document.createElement("button");
    fb.className = "filter-btn" + (i === 0 ? " active" : "");
    fb.textContent = names[i];
    fb.dataset.cat = names[i];
    filters.appendChild(fb);
  }
  tools.appendChild(filters);
  document.querySelector("header").insertAdjacentElement("afterend", tools);

  searchBox.addEventListener("input", applyFilters);

  filters.addEventListener("click", function (event) {
    if (event.target.dataset.cat === undefined) return;
    category = event.target.dataset.cat;

    var buttons = filters.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.remove("active");
    }
    event.target.classList.add("active");
    applyFilters();
  });
}

// ---------- 6) Newsletter (email check) ----------
function setupNewsletter(form) {
  var input = form.querySelector("input[type='email']");
  if (input === null) return;

  var button = document.createElement("button");
  button.textContent = "Subscribe";
  button.className = "subscribe-btn";
  var message = document.createElement("p");
  message.style.marginTop = "12px";
  input.insertAdjacentElement("afterend", button);
  button.insertAdjacentElement("afterend", message);

  form.setAttribute("novalidate", "");
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading
    if (/^\S+@\S+\.\S+$/.test(input.value)) {
      message.textContent = "You're subscribed. Thank you.";
      input.value = "";
    } else {
      message.textContent = "Enter a valid email address.";
    }
  });
}

var forms = document.querySelectorAll("form");
for (var f = 0; f < forms.length; f++) {
  setupNewsletter(forms[f]);
}

// ---------- 7) Start ----------
showCart();