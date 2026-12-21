// ===== 1. DATA: array of restaurant objects =====
// Item format: "Name|price|rating|emoji|offer" (offer: % number or B = Buy 1 Get 1)
const makeMenu = list => list.map((text, i) => {
  const [name, price, rating, emoji, offer] = text.split("|"); // string method
  return { id: i, name, price: Number(price), rating: Number(rating), emoji,
    bogo: offer === "B", discount: offer === "B" ? 0 : Number(offer),
    combo: name.includes("Combo") };
});
const shop = (id, name, emoji, rating, location, category, offer, items) =>
  ({ id, name, emoji, rating, location, category, offer, menu: makeMenu(items) });

const restaurants = [
  shop(1, "A2B Restaurant", "🍛", 4.5, "T. Nagar", "South Indian", "Up to 30% off",
    ["Idli|40|4.6|🍚|10", "Dosa|80|4.4|🫓|20", "Masala Dosa|100|4.7|🌯|30", "Poori|70|4.2|🫓|0", "Pongal|90|4.3|🥣|B", "Meals|150|4.5|🍱|10", "Tiffin Combo|180|4.6|🍽️|20"]),
  shop(2, "Saravana Bhavan", "🥘", 4.6, "Mylapore", "South Indian", "Buy 1 Get 1 on Vada",
    ["Medu Vada|50|4.5|🍩|B", "Rava Dosa|110|4.6|🫓|10", "Curd Rice|85|4.1|🍚|20", "Filter Coffee|45|4.9|☕|0", "Mini Meals Combo|170|4.4|🍱|30"]),
  shop(3, "Domino's Pizza", "🍕", 4.2, "Anna Nagar", "Fast Food", "30% off pizzas",
    ["Margherita|129|4.2|🍕|10", "Farmhouse Pizza|259|4.5|🍕|30", "Garlic Bread|99|4.3|🥖|B", "Choco Lava Cake|109|4.7|🧁|20", "Pizza Party Combo|449|4.4|🥤|30"]),
  shop(4, "Burger King", "🍔", 4.1, "Velachery", "Fast Food", "Combo deals",
    ["Veg Burger|79|4.0|🍔|10", "Whopper|199|4.5|🍔|20", "French Fries|99|4.2|🍟|B", "Cold Coffee|120|3.9|🥤|0", "Burger Combo|249|4.3|🍱|30"]),
  shop(5, "Subway", "🥪", 4.0, "Adyar", "Fast Food", "20% off subs",
    ["Veggie Delite|169|3.9|🥪|20", "Paneer Tikka Sub|229|4.3|🥙|10", "Cookie|55|4.6|🍪|B", "Salad Bowl|189|3.8|🥗|0", "Sub Combo|299|4.1|🥤|30"]),
  shop(6, "KFC", "🍗", 4.3, "Porur", "Fast Food", "Bucket offers",
    ["Hot Wings|199|4.4|🍗|10", "Chicken Bucket|499|4.6|🪣|30", "Zinger Burger|189|4.5|🍔|20", "Pepsi|60|3.8|🥤|B", "Family Combo|649|4.4|🍱|20"]),
  shop(7, "Indian Kitchen", "🍲", 4.4, "Tambaram", "North Indian", "Up to 30% off",
    ["Butter Naan|45|4.5|🫓|B", "Paneer Butter Masala|210|4.7|🍲|20", "Veg Biryani|180|4.3|🍛|10", "Gulab Jamun|70|4.6|🍡|0", "Thali Combo|320|4.5|🍱|30"]),
  shop(8, "Dragon Wok", "🥡", 3.9, "Nungambakkam", "Chinese", "10% to 30% off",
    ["Veg Noodles|130|4.0|🍜|10", "Fried Rice|140|4.2|🍚|20", "Gobi Manchurian|120|4.4|🥦|30", "Spring Rolls|90|3.8|🌯|B", "Wok Combo|260|4.1|🥡|20"])
];

// ===== 2. STATE =====
let selected = null;   // restaurant being viewed
let cart = [];         // {shop, item, qty}
let sortOrder = "none";

// ===== 3. HELPERS =====
const $ = id => document.getElementById(id);
const finalPrice = item => Math.round(item.price * (100 - item.discount) / 100);
const offerText = item => item.bogo ? "Buy 1 Get 1" : item.discount ? `${item.discount}% off` : "";

function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== name);
  $("filters").hidden = $("grid").hidden = !(name === "home" || name === "menu");
  $("sortBtns").hidden = name !== "menu";
  window.scrollTo(0, 0);
}

function goHome() {
  selected = null;
  resetFilters();
  showView("home");
  render();
}

function resetFilters() {
  $("search").value = "";
  $("category").value = $("price").value = "all";
  $("rating").value = "0";
  $("category").hidden = false;
  sortOrder = "none";
}

// ===== 4. SEARCH, FILTER, SORT, DISPLAY =====
function inRange(price) {
  if ($("price").value === "all") return true;
  const [min, max] = $("price").value.split("-").map(Number);
  return price >= min && price <= max;
}

function render() {
  const word = $("search").value.trim().toLowerCase();
  const minRating = Number($("rating").value);
  let cards;

  if (selected) {
    let foods = selected.menu.filter(f => f.name.toLowerCase().includes(word)
      && f.rating >= minRating && inRange(finalPrice(f)));
    switch (sortOrder) {
      case "low": foods.sort((a, b) => finalPrice(a) - finalPrice(b)); break;
      case "high": foods.sort((a, b) => finalPrice(b) - finalPrice(a)); break;
      default: break; // original menu order
    }
    cards = foods.map(foodCard);
  } else {
    const cat = $("category").value;
    cards = restaurants.filter(r =>
      (r.name.toLowerCase().includes(word) || r.menu.some(f => f.name.toLowerCase().includes(word)))
      && (cat === "all" || r.category === cat)
      && r.rating >= minRating
      && r.menu.some(f => inRange(finalPrice(f)))
    ).map(restaurantCard);
  }
  $("grid").innerHTML = cards.join("") || "<p>No matches. Change the search or filters.</p>";
}

const restaurantCard = r => `
  <article class="card">
    <span class="badge">${r.offer}</span>
    <div class="pic" role="img" aria-label="${r.name}">${r.emoji}</div>
    <div class="body">
      <h3>${r.name}</h3>
      <span>⭐ ${r.rating} | ${r.location}</span>
      <span>${r.category}</span>
      <span>Starts at ₹${Math.min(...r.menu.map(finalPrice))}</span>
      <button class="primary" data-view="${r.id}">View Restaurant</button>
    </div>
  </article>`;

const foodCard = f => `
  <article class="card">
    ${offerText(f) && `<span class="badge">${offerText(f)}</span>`}
    <div class="pic" role="img" aria-label="${f.name}">${f.emoji}</div>
    <div class="body">
      <h3>${f.name}</h3>
      <span>Freshly made ${f.name.toLowerCase()} from ${selected.name}.</span>
      <span>⭐ ${f.rating}</span>
      <span>${f.discount ? `<s>₹${f.price}</s>` : ""}<span class="price">₹${finalPrice(f)}</span></span>
      <button class="primary" data-add="${f.id}">Add to Cart</button>
    </div>
  </article>`;

function openRestaurant(id) {
  selected = restaurants.find(r => r.id === id);
  if (!selected) return alert("Restaurant not found.");
  alert(`You selected ${selected.name}`);
  resetFilters();
  $("category").hidden = true; // one restaurant has one category
  $("menuHead").innerHTML = `<h1>${selected.name}</h1><p>${selected.category}, ${selected.location}. ⭐ ${selected.rating}</p>`;
  let offers = "";
  for (let i = 0; i < selected.menu.length; i++) {
    const f = selected.menu[i];
    if (offerText(f)) offers += `<span>${f.combo ? "Combo offer: " : ""}${f.name}: ${offerText(f)}</span>`;
  }
  $("offers").innerHTML = offers;
  showView("menu");
  render();
}

// ===== 5. CART =====
function addToCart(itemId) {
  // One order can contain food from only one restaurant
  if (cart.length && cart[0].shop.id !== selected.id) {
    if (!confirm(`Your cart has food from ${cart[0].shop.name}. Clear it and continue?`)) return;
    cart = [];
  }
  const item = selected.menu.find(f => f.id === itemId);
  const line = cart.find(c => c.item === item);
  if (line) line.qty++;
  else cart.push({ shop: selected, item, qty: 1 });
  updateCart();
  alert(`${item.name} added to cart.`);
}

function changeQty(index, step) {
  if (cart[index].qty + step < 1) return alert("Quantity cannot be below 1. Use Remove.");
  cart[index].qty += step;
  updateCart();
}

function removeItem(index) {
  const name = cart[index].item.name;
  if (!confirm(`Remove ${name}?`)) return;
  cart.splice(index, 1);
  updateCart();
  alert(`${name} removed.`);
}

// Savings on one cart line (BOGO: every 2nd unit is free)
const lineSaving = ({ item, qty }) => item.bogo
  ? Math.floor(qty / 2) * item.price
  : (item.price - finalPrice(item)) * qty;

function totals() {
  const subtotal = cart.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  const discount = cart.reduce((sum, c) => sum + lineSaving(c), 0);
  const count = cart.reduce((sum, c) => sum + c.qty, 0);
  return { subtotal, discount, count, total: subtotal - discount };
}

const billHTML = ({ subtotal, discount, count, total }) =>
  `<p>Total items: ${count}</p><p>Subtotal: ₹${subtotal}</p><p>Discount: -₹${discount}</p><h3>Final total: ₹${total}</h3>`;

function updateCart() {
  const t = totals();
  $("cartCount").textContent = t.count;
  $("cartItems").innerHTML = cart.map((c, i) => `
    <div class="row">
      <b>${c.item.name} (₹${c.item.price}) ${offerText(c.item)}</b>
      <button data-minus="${i}" aria-label="Decrease">−</button> ${c.qty}
      <button data-plus="${i}" aria-label="Increase">+</button>
      <button data-remove="${i}">Remove</button>
    </div>`).join("") || "<p>Your cart is empty. Add food from a restaurant.</p>";
  $("bill").innerHTML = billHTML(t);
}

function clearCart() {
  if (!cart.length) return alert("Your cart is already empty.");
  if (!confirm("Clear the whole cart?")) return;
  cart = [];
  updateCart();
  alert("All items removed.");
}

// ===== 6. CHECKOUT =====
const validName = v => /^[\p{L} .]{3,}$/u.test(v);
const validPhone = v => /^[6-9]\d{9}$/.test(v);
const validAddress = v => v.length >= 8;

// Repeat the prompt until valid; null means the user pressed Cancel
function ask(question, isValid, error) {
  while (true) {
    const answer = prompt(question);
    if (answer === null) return null;
    if (isValid(answer.trim())) return answer.trim();
    alert(error);
  }
}

const orderLines = () => `<h3>${cart[0].shop.name}</h3>` +
  cart.map(c => `<p>${c.item.name} × ${c.qty} = ₹${c.item.price * c.qty - lineSaving(c)}</p>`).join("") +
  billHTML(totals());

function startCheckout() {
  if (!cart.length) return alert("Add an item before checkout.");
  const name = ask("Your name:", validName, "Enter at least 3 letters.");
  if (name === null) return;
  const address = ask("Delivery location (full address):", validAddress, "Enter at least 8 characters.");
  if (address === null) return;
  const phone = ask("10-digit mobile number:", validPhone, "Enter 10 digits starting with 6-9.");
  if (phone === null) return;
  $("cName").value = name;
  $("cAddress").value = address;
  $("cPhone").value = phone;
  $("summary").innerHTML = orderLines();
  showView("checkout");
}

function placeOrder(event) {
  event.preventDefault(); // stop page reload
  const name = $("cName").value.trim();
  const phone = $("cPhone").value.trim();
  const address = $("cAddress").value.trim();
  if (!validName(name)) return alert("Please enter a valid name.");
  if (!validPhone(phone)) return alert("Please enter a valid phone number.");
  if (!validAddress(address)) return alert("Please enter a complete address.");
  if (!confirm(`Place order for ₹${totals().total}?`)) return;

  const orderId = "FH" + Math.floor(100000 + Math.random() * 900000);
  const receipt = `<div class="receipt"><p id="who"></p>${orderLines()}</div>`;
  cart = [];
  updateCart();
  $("done").innerHTML = "<h2>Placing your order…</h2>";
  showView("done");
  setTimeout(() => {
    $("done").innerHTML = `<h2>Order placed. ID: ${orderId}</h2>${receipt}<button id="again" class="primary">Order again</button>`;
    $("who").textContent = `${name}, ${phone}, ${address}`; // textContent is safe for typed text
    $("again").onclick = goHome; // onclick event
    alert(`Order placed successfully! Order ID: ${orderId}`);
  }, 1000);
}

// ===== 7. EVENTS =====
// One listener handles all dynamically created buttons (event delegation)
document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.view) openRestaurant(Number(d.view));
  else if (d.add) addToCart(Number(d.add));
  else if (d.plus) changeQty(Number(d.plus), 1);
  else if (d.minus) changeQty(Number(d.minus), -1);
  else if (d.remove) removeItem(Number(d.remove));
  else if (d.sort) { sortOrder = d.sort; render(); }
  else if (b.classList.contains("back") || b.id === "homeBtn") goHome();
});
$("cartBtn").addEventListener("click", () => { updateCart(); showView("cart"); });
$("clearBtn").addEventListener("click", clearCart);
$("checkoutBtn").addEventListener("click", startCheckout);
$("orderForm").addEventListener("submit", placeOrder);
$("search").addEventListener("input", render);
["category", "price", "rating"].forEach(id => $(id).addEventListener("change", render));

// ===== 8. START =====
[...new Set(restaurants.map(r => r.category))].forEach(c => $("category").add(new Option(c)));
updateCart();
render();
