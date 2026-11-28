"use strict";

const products = [
  { id: "studio-jacket", name: "Studio Jacket", category: "Outerwear", color: "Assorted", price: 128, image: "jacket.jpg", sizes: ["XS", "S", "M", "L", "XL"], description: "A relaxed outer layer with room to move and room to layer." },
  { id: "daily-tee", name: "Daily Tee", category: "Tops", color: "White", price: 42, image: "tee.jpg", sizes: ["XS", "S", "M", "L", "XL"], description: "A clean crew-neck cut for the days you want to keep it simple." },
  { id: "straight-denim", name: "Straight Denim", category: "Bottoms", color: "Indigo", price: 94, image: "denim.jpg", sizes: ["26", "28", "30", "32", "34", "36"], description: "Straight through the leg, with an easy rise and a classic indigo finish." },
  { id: "day-pack", name: "Day Pack", category: "Accessories", color: "Black", price: 68, image: "bag.jpg", sizes: ["One size"], description: "An everyday backpack for the things you always take with you." }
];

const main = document.querySelector("#main");
const notice = document.querySelector("#notice");
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const money = amount => currency.format(amount);
const getProduct = id => products.find(product => product.id === id);
const bagKey = "off-form-bag-v1";
let bag = readBag();
let receipt = null;
let noticeTimer;

function readBag() {
  try {
    const saved = JSON.parse(localStorage.getItem(bagKey));
    return Array.isArray(saved) ? saved.filter(item => {
      const product = getProduct(item?.id);
      return product?.sizes.includes(item.size) && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 10;
    }) : [];
  } catch {
    return [];
  }
}

function saveBag() {
  try {
    localStorage.setItem(bagKey, JSON.stringify(bag));
  } catch {
    announce("Your bag is available for this tab only.");
  }
  updateBagCount();
}

function updateBagCount() {
  document.querySelector("#bag-count").textContent = bag.reduce((count, item) => count + item.quantity, 0);
}

function announce(message) {
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ""; }, 3800);
}

function image(product, lazy = false) {
  return `<img src="images/${product.image}" alt="${product.name}" ${lazy ? 'loading="lazy"' : ""}>`;
}

function cards(items) {
  if (!items.length) return "<p>No pieces match your search.</p>";
  return `<div class="grid">${items.map(product => `
    <article class="card"><a href="#product/${product.id}">
      <div class="product-image">${image(product, true)}</div>
      <div class="card-meta"><h3>${product.name}</h3><span class="price">${money(product.price)}</span></div>
      <p>${product.color} · ${product.category}</p>
    </a></article>`).join("")}</div>`;
}

function page(title, content, modifier = "") {
  return `<section class="page ${modifier}"><h1>${title}</h1>${content}</section>`;
}

function home() {
  return `<section class="hero"><div class="hero-copy">
    <p class="kicker">The First Edit / 001</p>
    <h1>Dress outside<br>the lines.</h1>
    <p>Everyday uniforms for people who dress on their own terms.</p>
    <a class="button acid" href="#shop">Shop the first edit</a>
  </div></section>
  <section class="section"><div class="section-head"><div><p class="kicker">The collection</p><h2>First in rotation.</h2></div><a href="#shop" class="text-link">View all pieces</a></div>${cards(products)}</section>
  <section class="feature"><div><p class="kicker">✦ OFF FORM Stylist</p><h2>Find your fit.</h2><p>Pick an occasion and a mood to build a look from the collection.</p></div><a class="button" href="#stylist">Try the stylist</a></section>`;
}

function shop() {
  const categories = [...new Set(products.map(product => product.category))];
  return page("Shop the edit.", `
    <div class="controls">
      <label class="field">Search <input id="search" type="search" placeholder="Search the collection"></label>
      <label class="field">Category <select id="category"><option value="">All pieces</option>${categories.map(category => `<option>${category}</option>`).join("")}</select></label>
      <label class="field">Sort by <select id="sort"><option value="featured">Featured</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></label>
    </div>
    <p id="product-count" role="status"></p><div id="catalog"></div>`);
}

function refreshCatalog() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const category = document.querySelector("#category").value;
  const sort = document.querySelector("#sort").value;
  const items = products.filter(product => (!category || product.category === category) &&
    [product.name, product.category, product.color].some(value => value.toLowerCase().includes(query)));
  if (sort !== "featured") items.sort((a, b) => sort === "low" ? a.price - b.price : b.price - a.price);
  document.querySelector("#product-count").textContent = `${items.length} ${items.length === 1 ? "piece" : "pieces"}`;
  document.querySelector("#catalog").innerHTML = cards(items);
}

function detail(product) {
  if (!product) return missing();
  return `<section class="page columns detail"><div class="product-image">${image(product)}</div><div>
    <p><a class="text-link" href="#shop">Shop</a> / ${product.category}</p>
    <h1>${product.name}</h1><p class="price">${money(product.price)}</p>
    <p>${product.description}</p><p>Color: ${product.color}</p>
    <form class="stack" id="add-product">
      <label class="field">Size <select name="size" required><option value="">Choose a size</option>${product.sizes.map(size => `<option>${size}</option>`).join("")}</select></label>
      <button class="button">Add to bag</button>
    </form>
    <p class="results"><a class="text-link" href="#support">Shipping &amp; returns</a></p>
  </div></section>`;
}

function totals() {
  const subtotal = bag.reduce((sum, item) => sum + getProduct(item.id).price * item.quantity, 0);
  const shipping = subtotal >= 150 ? 0 : 8;
  return { subtotal, shipping, total: subtotal + shipping };
}

function summary() {
  const { subtotal, shipping, total } = totals();
  return `<h2>Order summary</h2>
    <p class="total"><span>Subtotal</span><span>${money(subtotal)}</span></p>
    <p class="total"><span>US shipping</span><span>${shipping ? money(shipping) : "Free"}</span></p>
    <p class="total"><span>Estimated total</span><span>${money(total)}</span></p>`;
}

function bagPage() {
  if (!bag.length) return page("Your bag.", '<p>Your bag is empty.</p><a class="button" href="#shop">Explore the collection</a>');
  return page("Your bag.", `<div class="columns"><div>${bag.map((item, index) => {
    const product = getProduct(item.id);
    return `<article class="row">
      <a href="#product/${product.id}">${image(product)}</a>
      <div><a href="#product/${product.id}"><strong>${product.name}</strong></a>
      <p>${item.size} · ${money(product.price * item.quantity)}</p>
      <button class="remove" type="button" data-remove="${index}">Remove</button></div>
      <label class="field">Qty <select aria-label="Quantity for ${product.name}, ${item.size}" data-quantity="${index}">${Array.from({ length: 10 }, (_, offset) => {
        const quantity = offset + 1;
        return `<option ${quantity === item.quantity ? "selected" : ""}>${quantity}</option>`;
      }).join("")}</select></label>
    </article>`;
  }).join("")}</div><aside class="summary">${summary()}<a class="button" href="#checkout">Checkout</a></aside></div>`);
}

function checkout() {
  if (!bag.length) return page("Checkout.", '<p>Add a piece to your bag to start checkout.</p><a class="button" href="#shop">Shop the collection</a>');
  return page("Checkout.", `<div class="columns"><div><p class="lead">Demo checkout. Use sample details to preview the order flow.</p>
    <form class="stack" id="checkout-form">
      <label class="field">Full name <input name="name" autocomplete="name" required></label>
      <label class="field">Email <input type="email" name="email" autocomplete="email" required></label>
      <label class="field">US street address <input name="address" autocomplete="street-address" required></label>
      <label class="field">City <input name="city" autocomplete="address-level2" required></label>
      <label class="field">State <input name="state" autocomplete="address-level1" required></label>
      <label class="field">ZIP code <input name="zip" autocomplete="postal-code" inputmode="numeric" required></label>
      <button class="button">Place demo order</button>
    </form></div><aside class="summary">${summary()}</aside></div>`);
}

function account(mode) {
  if (mode === "account") return page("Your account.", `<p class="lead">Preview the account screens for the OFF FORM storefront.</p>
    <div class="controls"><a class="button" href="#sign-in">Sign in</a><a class="button outline" href="#register">Create account</a><a class="button outline" href="#orders">Order history</a></div>`, "narrow");
  if (mode === "orders") return page("Order history.", `<p>${receipt ? `This session’s demo order totaled ${money(receipt.total)}.` : "Demo orders placed in this tab appear here."}</p><a class="text-link" href="#account">Back to account</a>`, "narrow");
  const titles = { "sign-in": "Sign in", register: "Create account", reset: "Reset password" };
  const title = titles[mode];
  return page(title + ".", `<p class="lead">Account UI preview. Use sample credentials.</p>
    <form class="stack" id="account-form">
      ${mode === "register" ? '<label class="field">Name <input name="name" autocomplete="name" required></label>' : ""}
      <label class="field">Email <input name="email" type="email" autocomplete="email" required></label>
      ${mode !== "reset" ? `<label class="field">Password <input name="password" type="password" autocomplete="${mode === "register" ? "new-password" : "current-password"}" ${mode === "register" ? 'minlength="8"' : ""} required></label>` : ""}
      <button class="button">${title}</button><p id="account-feedback" role="status"></p>
    </form>
    <div class="controls">${mode === "sign-in" ? '<a class="text-link" href="#reset">Forgot password?</a> <a class="text-link" href="#register">Create account</a>' : '<a class="text-link" href="#sign-in">Back to sign in</a>'}</div>`, "narrow");
}

function stylist() {
  return page("Style it your way.", `<p class="kicker">✦ OFF FORM AI Stylist preview</p>
    <p class="lead">Tell us what you’re dressing for. This demo builds a look using rules and pieces from the First Edit.</p>
    <form class="stack" id="stylist-form">
      <label class="field">Occasion <select name="occasion"><option value="daily">Everyday</option><option value="evening">Evening out</option><option value="travel">Travel</option></select></label>
      <label class="field">Mood <select name="mood"><option value="minimal">Minimal</option><option value="layered">Layered</option></select></label>
      <button class="button acid">Build my look</button>
    </form><div class="results" id="stylist-result" aria-live="polite"></div>`);
}

function missing() {
  return page("Page not found.", '<a class="button" href="#home">Back to home</a>');
}

const routes = {
  home,
  shop,
  product: id => detail(getProduct(id)),
  bag: bagPage,
  checkout,
  confirmation: () => receipt
    ? page("Demo order placed.", `<p>Your demo order total was ${money(receipt.total)}.</p><a class="button" href="#orders">View demo order history</a>`, "narrow")
    : page("Order confirmation.", '<p>Place a demo order to see your confirmation here.</p><a class="button" href="#shop">Shop the collection</a>', "narrow"),
  stylist,
  about: () => page("About OFF FORM.", '<p class="lead">OFF FORM is an independent clothing concept built around easy silhouettes, repeat wears, and room for individual style.</p><a class="button" href="#shop">Explore the First Edit</a>', "narrow"),
  support: () => page("Shipping &amp; returns.", '<p class="lead">Sample US shipping for this storefront demo is $8, with free shipping on orders of $150 or more.</p><p>Orders placed here are simulations. No payment is processed and no products ship.</p><a class="text-link" href="#shop">Back to shop</a>', "narrow"),
  account: () => account("account"),
  "sign-in": () => account("sign-in"),
  register: () => account("register"),
  reset: () => account("reset"),
  orders: () => account("orders")
};

function currentRoute() {
  return (location.hash.slice(1) || "home").split("/");
}

function render(moveFocus = true) {
  const [route, id] = currentRoute();
  main.innerHTML = Object.hasOwn(routes, route) ? routes[route](id) : missing();
  const heading = main.querySelector("h1");
  document.title = route === "home" ? "OFF FORM® — Independent clothing" : heading.textContent + " — OFF FORM®";
  document.querySelectorAll(".header a").forEach(link => {
    if (link.hash === "#" + route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (route === "shop") refreshCatalog();
  updateBagCount();
  if (moveFocus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

main.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const fields = new FormData(form);
  if (form.id === "add-product") {
    const product = getProduct(currentRoute()[1]);
    const size = fields.get("size");
    if (!product?.sizes.includes(size)) return;
    const item = bag.find(entry => entry.id === product.id && entry.size === size);
    if (item?.quantity === 10) return announce("This size is already at the bag limit.");
    if (item) item.quantity++;
    else bag.push({ id: product.id, size, quantity: 1 });
    saveBag();
    announce(product.name + " added to your bag.");
  }
  if (form.id === "checkout-form" && bag.length) {
    receipt = totals();
    bag = [];
    saveBag();
    location.hash = "#confirmation";
  }
  if (form.id === "account-form") {
    form.reset();
    document.querySelector("#account-feedback").textContent = "Form preview complete. Live accounts will be available once authentication is connected.";
  }
  if (form.id === "stylist-form") {
    const occasion = fields.get("occasion");
    const layered = fields.get("mood") === "layered";
    const looks = {
      daily: ["The everyday uniform", "Start with a white tee and straight denim.", ["daily-tee", "straight-denim"]],
      evening: ["After dark", "Pair a relaxed jacket with straight denim.", ["studio-jacket", "straight-denim"]],
      travel: ["In transit", "Keep it easy with a tee, straight denim, and a day pack.", ["daily-tee", "straight-denim", "day-pack"]]
    };
    const [title, description, base] = looks[occasion];
    const rotation = layered ? [...new Set([...base, "studio-jacket", "daily-tee"])] : base;
    document.querySelector("#stylist-result").innerHTML = `<h2>${title}</h2><p>${description}${layered ? " Wear the jacket open over the tee." : ""}</p>${cards(rotation.map(getProduct))}`;
  }
});

main.addEventListener("input", event => {
  if (event.target.id === "search") refreshCatalog();
});

main.addEventListener("change", event => {
  const { id, dataset, value } = event.target;
  if (id === "sort" || id === "category") refreshCatalog();
  if (dataset.quantity !== undefined && bag[dataset.quantity]) {
    bag[dataset.quantity].quantity = Number(value);
    saveBag();
    render(false);
    main.querySelector(`[data-quantity="${Number(dataset.quantity)}"]`)?.focus({ preventScroll: true });
    announce("Bag quantity updated.");
  }
});

main.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = Number(button.dataset.remove);
  bag.splice(index, 1);
  saveBag();
  render(false);
  (main.querySelectorAll("[data-remove]")[Math.min(index, bag.length - 1)] ?? main.querySelector(".button"))?.focus({ preventScroll: true });
  announce("Item removed.");
});

document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener("hashchange", () => render());
render(false);
