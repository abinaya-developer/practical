/* script.js
 Implements tasks 1-12 for the provided HTML structure.
 - Task 1: Shopping cart (add products, view cart)
 - Task 2: Remove items from cart
 - Task 3: Cart total calculation (auto updates)
 - Task 4: Product price filter
 - Task 5: Checkout form validation (simple)
 - Task 6: Discount code application
 - Task 7: Product rating system (1-5 stars)
 - Task 8: Wishlist functionality
 - Task 9: Multi-step checkout (3 steps)
 - Task 10: Order summary page
 - Task 11: Language toggle (EN/ES/FR small demo)
 - Task 12: Interactive calendar (color-coded sample events)
*/

/* ------------------ Sample Data & State ------------------ */
const PRODUCTS = [
  { id: 'p1', name: 'Blue T-Shirt', price: 499, desc: 'Comfort cotton tee' },
  { id: 'p2', name: 'Sneakers', price: 2599, desc: 'Running shoes' },
  { id: 'p3', name: 'Backpack', price: 1499, desc: 'Waterproof backpack' },
  { id: 'p4', name: 'Headphones', price: 1999, desc: 'Noise-cancelling' },
  { id: 'p5', name: 'Coffee Mug', price: 299, desc: 'Ceramic mug' }
];

const VALID_DISCOUNTS = { 'SAVE10': 0.10, 'STUDENT5': 0.05 };

let cart = {};         // { productId: qty }
let wishlist = [];     // [productId,...]
let ratings = {};      // { productId: [1,5,...] }
let appliedDiscount = null; // {code, rate}

/* ---------- Utility functions ---------- */
function q(selector, el = document) { return el.querySelector(selector); }
function qAll(selector, el = document) { return Array.from(el.querySelectorAll(selector)); }
function money(n) { return '₹' + Number(n).toFixed(2); }
function cents(p) { return Math.round(Number(p)); } // p is rupees in our dataset
function getSubtotal() {
  return Object.keys(cart).reduce((sum, id) => {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return sum;
    return sum + cents(prod.price) * cart[id];
  }, 0);
}
function saveState() {
  try {
    localStorage.setItem('demo_cart', JSON.stringify(cart));
    localStorage.setItem('demo_wishlist', JSON.stringify(wishlist));
    localStorage.setItem('demo_ratings', JSON.stringify(ratings));
    localStorage.setItem('demo_discount', JSON.stringify(appliedDiscount));
  } catch (e) { /* ignore */ }
}
function loadState() {
  try {
    const c = JSON.parse(localStorage.getItem('demo_cart')); if (c) cart = c;
    const w = JSON.parse(localStorage.getItem('demo_wishlist')); if (w) wishlist = w;
    const r = JSON.parse(localStorage.getItem('demo_ratings')); if (r) ratings = r;
    const d = JSON.parse(localStorage.getItem('demo_discount')); if (d) appliedDiscount = d;
  } catch (e) { /* ignore */ }
}

/* ------------------ Renderers ------------------ */
function renderProductCard(product) {
  const div = document.createElement('div');
  div.className = 'product';
  const avg = getAverageRating(product.id).toFixed(1);
  const inWishlist = wishlist.includes(product.id) ? ' (wishlisted)' : '';
  div.innerHTML = `
    <div style="font-weight:700">${product.name}</div>
    <div class="small">${product.desc}</div>
    <div style="margin-top:6px">${money(product.price)}</div>
    <div style="margin-top:8px">
      <button data-action="add" data-id="${product.id}">Add to Cart</button>
      <button data-action="wishlist" data-id="${product.id}" style="margin-left:6px">Wishlist</button>
    </div>
    <div style="margin-top:8px;font-size:13px">Avg Rating: <span data-avg="${product.id}">${avg}</span>${inWishlist}</div>
  `;
  return div;
}

function renderProductsContainer(containerEl, list = PRODUCTS) {
  containerEl.innerHTML = '';
  list.forEach(p => containerEl.appendChild(renderProductCard(p)));
}

function renderCart() {
  const ul = q('#cart-items');
  ul.innerHTML = '';
  const ids = Object.keys(cart);
  if (ids.length === 0) {
    ul.innerHTML = '<li>Your cart is empty</li>';
    q('#cart-total').innerText = '0.00';
    return;
  }
  ids.forEach(id => {
    const prod = PRODUCTS.find(p => p.id === id);
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${prod.name} (${money(prod.price)})</span>
      <span>
        <input type="number" min="1" value="${cart[id]}" data-id="${id}" class="cart-qty" style="width:60px">
        <button data-remove="${id}" style="margin-left:6px">Remove</button>
      </span>
    `;
    ul.appendChild(li);
  });
  updateCartTotals();
}

function updateCartTotals() {
  const sub = getSubtotal();
  const discount = appliedDiscount ? Math.round(sub * appliedDiscount.rate) : 0;
  const total = sub - discount;
  q('#cart-total').innerText = total.toFixed(2);
  // show discount message in task6 area
  if (appliedDiscount) {
    q('#discount-msg').innerText = `Discount ${appliedDiscount.code} applied: -${(appliedDiscount.rate*100)}%`;
  } else {
    q('#discount-msg').innerText = '';
  }
}

/* ---------- Rating helpers ---------- */
function getAverageRating(productId) {
  const arr = ratings[productId] || [];
  if (!arr.length) return 0;
  return arr.reduce((a,b) => a+b, 0) / arr.length;
}

/* ------------------ Product rendering (Task 1 + Task 4 + Task 8) ------------------ */
const productsContainer = q('#products');
const filteredContainer = q('#filtered-products');
const wishlistProductsContainer = q('#wishlist-products');
const wishlistList = q('#wishlist-items');

function renderAllProductAreas() {
  renderProductsContainer(productsContainer, PRODUCTS);
  renderProductsContainer(filteredContainer, PRODUCTS);
  renderWishlistProducts();
}

function renderWishlistProducts() {
  wishlistProductsContainer.innerHTML = '';
  const list = PRODUCTS.filter(p => !wishlist.includes(p.id));
  // show products with "Add to wishlist" on Task8 area (demo)
  list.forEach(p => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `
      <div style="font-weight:700">${p.name}</div>
      <div class="small">${money(p.price)}</div>
      <div style="margin-top:8px">
        <button data-wish="${p.id}">Add to Wishlist</button>
      </div>
    `;
    wishlistProductsContainer.appendChild(div);
  });
  // render wishlist list
  wishlistList.innerHTML = '';
  if (wishlist.length === 0) {
    wishlistList.innerHTML = '<li>No items in wishlist</li>';
  } else {
    wishlist.forEach(id => {
      const p = PRODUCTS.find(x => x.id === id);
      const li = document.createElement('li');
      li.innerHTML = `${p.name} <button data-wish-remove="${id}">Remove</button> <button data-wish-addtocart="${id}">Add to Cart</button>`;
      wishlistList.appendChild(li);
    });
  }
}

/* ------------------ Event wiring ------------------ */

// Load saved state
loadState();
renderAllProductAreas();
renderCart();
updateCartTotals();

/* -- Delegated click for product add/wishlist from main product containers -- */
document.addEventListener('click', (ev) => {
  const t = ev.target;
  // Add to cart buttons (in products / filtered / wishlist area)
  if (t.matches('button[data-action="add"]') || t.matches('button[data-action="add-to-cart"]')) {
    const id = t.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    saveState();
    renderCart();
    updateCartTotals();
    alert('Added to cart');
    return;
  }
  // wishlist toggle
  if (t.matches('button[data-action="wishlist"]')) {
    const id = t.dataset.id;
    if (!wishlist.includes(id)) wishlist.push(id);
    saveState();
    renderWishlistProducts();
    renderProductsContainer(productsContainer, PRODUCTS);
    alert('Added to wishlist');
    return;
  }
  // Task4 filtered products 'Add to Cart' / 'Wishlist' (we built generic product cards there)
  if (t.matches('#filtered-products button[data-action="add"]')) {
    const id = t.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    saveState();
    renderCart();
    updateCartTotals();
    alert('Added to cart from filtered list');
    return;
  }
  // Task8 add to wishlist from wishlist-products area
  if (t.matches('button[data-wish]')) {
    const id = t.dataset.wish;
    if (!wishlist.includes(id)) wishlist.push(id);
    saveState();
    renderWishlistProducts();
    alert('Added to wishlist');
    return;
  }
  // remove wishlist item
  if (t.matches('button[data-wish-remove]')) {
    const id = t.dataset.wishRemove;
    wishlist = wishlist.filter(x => x !== id);
    saveState();
    renderWishlistProducts();
    alert('Removed from wishlist');
    return;
  }
  // wishlist add to cart
  if (t.matches('button[data-wish-addtocart]')) {
    const id = t.dataset.wishAddtocart;
    cart[id] = (cart[id] || 0) + 1;
    wishlist = wishlist.filter(x => x !== id);
    saveState();
    renderCart();
    renderWishlistProducts();
    updateCartTotals();
    alert('Moved from wishlist to cart');
    return;
  }
});

/* ------------------ Cart quantity change & remove (Task 2 & 3) ------------------ */
document.addEventListener('input', (ev) => {
  if (ev.target.matches('.cart-qty')) {
    const id = ev.target.dataset.id;
    let val = parseInt(ev.target.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    cart[id] = val;
    saveState();
    updateCartTotals();
  }
});
document.addEventListener('click', (ev) => {
  if (ev.target.matches('button[data-remove]')) {
    const id = ev.target.dataset.remove;
    delete cart[id];
    saveState();
    renderCart();
    updateCartTotals();
    alert('Item removed from cart'); // Task 2 UX
  }
});

/* ------------------ Task 4: Price Range Filter ------------------ */
q('#filter-btn').addEventListener('click', () => {
  const min = parseFloat(q('#min-price').value || '0');
  const max = parseFloat(q('#max-price').value || '9999999');
  const list = PRODUCTS.filter(p => p.price >= min && p.price <= max);
  renderProductsContainer(filteredContainer, list);
});

/* ------------------ Task 5: Checkout Form Validation ------------------ */
q('#checkout-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const name = q('#name').value.trim();
  const email = q('#email').value.trim();
  const address = q('#address').value.trim();
  const card = q('#card').value.replace(/\s+/g,'').trim();

  // Simple checks
  if (!name || !email || !address || !card) {
    q('#form-msg').innerText = 'Please fill all fields';
    q('#form-msg').style.color = 'red';
    return;
  }
  // email regex basic
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email)) {
    q('#form-msg').innerText = 'Email format invalid';
    q('#form-msg').style.color = 'red';
    return;
  }
  // Luhn check for card
  if (!luhnCheck(card)) {
    q('#form-msg').innerText = 'Card number invalid';
    q('#form-msg').style.color = 'red';
    return;
  }

  q('#form-msg').innerText = 'Checkout form valid (demo) — ready to submit';
  q('#form-msg').style.color = 'green';
});

/* Luhn algorithm for card validation */
function luhnCheck(numStr) {
  const digits = numStr.split('').reverse().map(x => parseInt(x, 10)).filter(x => !isNaN(x));
  if (digits.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let v = digits[i];
    if (i % 2 === 1) {
      v *= 2;
      if (v > 9) v -= 9;
    }
    sum += v;
  }
  return sum % 10 === 0;
}

/* ------------------ Task 6: Apply Discount Code ------------------ */
q('#apply-discount').addEventListener('click', () => {
  const code = q('#discount-code').value.trim().toUpperCase();
  if (!code) { q('#discount-msg').innerText = 'Enter code'; q('#discount-msg').style.color = 'red'; return; }
  if (VALID_DISCOUNTS[code]) {
    appliedDiscount = { code, rate: VALID_DISCOUNTS[code] };
    saveState();
    updateCartTotals();
    q('#discount-msg').innerText = `Code ${code} applied: ${(VALID_DISCOUNTS[code]*100)}% off`;
    q('#discount-msg').style.color = 'green';
  } else {
    appliedDiscount = null;
    saveState();
    updateCartTotals();
    q('#discount-msg').innerText = 'Invalid code';
    q('#discount-msg').style.color = 'red';
  }
});

/* ------------------ Task 7: Rating System ------------------ */
/* Rating UI in HTML is simple star icons inside .rating (single demo element).
   We'll also add rating functionality to product cards by letting the user click avg rating (small demo).
*/
function attachRatingUI() {
  // For generic product cards we created an avg span with data-avg attribute.
  // We'll make them clickable to add a 1-5 rating via prompt (simple).
  qAll('[data-avg]').forEach(span => {
    span.style.cursor = 'pointer';
    span.title = 'Click to rate (1-5)';
    span.onclick = () => {
      const idAttr = span.getAttribute('data-avg');
      const prodId = idAttr;
      const val = prompt('Rate this product 1 to 5 (integer)');
      const intVal = parseInt(val, 10);
      if (!intVal || intVal < 1 || intVal > 5) { alert('Invalid rating'); return; }
      ratings[prodId] = ratings[prodId] || [];
      ratings[prodId].push(intVal);
      saveState();
      span.innerText = getAverageRating(prodId).toFixed(1);
      // refresh product areas
      renderAllProductAreas();
      attachRatingUI();
      alert('Thanks for rating!');
    };
  });

  // For the dedicated rating widget in Task7 (there's a .rating div)
  const widget = q('.rating');
  if (widget) {
    const pid = widget.getAttribute('data-product') || 'p1';
    widget.innerHTML = ''; // build 5 stars
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement('span');
      s.innerText = '☆';
      s.dataset.value = i;
      s.style.cursor = 'pointer';
      s.onclick = () => {
        ratings[pid] = ratings[pid] || [];
        ratings[pid].push(i);
        saveState();
        q('#avg-rating').innerText = 'Average Rating: ' + getAverageRating(pid).toFixed(1);
        fillStars(widget, pid);
      };
      widget.appendChild(s);
    }
    // fill initial
    q('#avg-rating').innerText = 'Average Rating: ' + getAverageRating(pid).toFixed(1);
    fillStars(widget, pid);
  }
}
function fillStars(widget, pid) {
  const avg = Math.round(getAverageRating(pid));
  qAll('span', widget).forEach(s => {
    const v = Number(s.dataset.value);
    s.innerText = v <= avg ? '★' : '☆';
    s.style.color = v <= avg ? 'gold' : '#ccc';
  });
}

/* ------------------ Task 9: Multi-step checkout ------------------ */
let step = 1;
function showStep(n) {
  q('#step1').style.display = (n === 1 ? '' : 'none');
  q('#step2').style.display = (n === 2 ? '' : 'none');
  q('#step3').style.display = (n === 3 ? '' : 'none');
  step = n;
}
qAll('#checkout-steps .next').forEach(btn => {
  btn.addEventListener('click', (ev) => {
    if (step === 1) {
      // basic validation
      const addr = q('#step-address').value.trim();
      if (!addr) { alert('Enter address'); return; }
      showStep(2);
    } else if (step === 2) {
      const card = q('#step-payment').value.replace(/\s+/g,'');
      if (!luhnCheck(card)) { alert('Invalid card'); return; }
      // build review
      const sub = getSubtotal();
      const discount = appliedDiscount ? Math.round(sub * appliedDiscount.rate) : 0;
      const total = sub - discount;
      q('#review-summary').innerText = `Address: ${q('#step-address').value}\nCart items: ${Object.keys(cart).length}\nTotal: ${money(total)}`;
      showStep(3);
    }
  });
});
qAll('#checkout-steps .prev').forEach(btn => btn.addEventListener('click', () => {
  if (step > 1) showStep(step - 1);
}));

// Complete order (Task 9 -> Task 10)
q('#complete').addEventListener('click', () => {
  if (Object.keys(cart).length === 0) { alert('Cart empty'); return; }
  // create order summary
  const sub = getSubtotal();
  const discount = appliedDiscount ? Math.round(sub * appliedDiscount.rate) : 0;
  const total = sub - discount;
  const orderHtml = [];
  orderHtml.push('<div style="font-weight:700">Order Summary</div>');
  orderHtml.push('<ul>');
  Object.keys(cart).forEach(id => {
    const p = PRODUCTS.find(x => x.id === id);
    orderHtml.push(`<li>${p.name} x ${cart[id]} — ${money(p.price * cart[id])}</li>`);
  });
  orderHtml.push('</ul>');
  orderHtml.push(`<div>Subtotal: ${money(sub)}</div>`);
  if (appliedDiscount) orderHtml.push(`<div>Discount (${appliedDiscount.code}): -${(appliedDiscount.rate*100)}%</div>`);
  orderHtml.push(`<div style="font-weight:700">Total: ${money(total)}</div>`);
  q('#order-summary').innerHTML = orderHtml.join('');
  // clear cart for demo
  cart = {};
  appliedDiscount = null;
  saveState();
  renderCart();
  renderAllProductAreas();
  alert('Order placed (demo). See Task 10 Order Summary.');
  // move view to Task10 by scrolling
  document.querySelector('#task10').scrollIntoView({ behavior: 'smooth' });
});

/* ------------------ Task 11: Language Toggle (very small demo) ------------------ */
const LANG_MAP = {
  en: 'Hello! Welcome to our store.',
  es: '¡Hola! Bienvenido a nuestra tienda.',
  fr: 'Bonjour! Bienvenue dans notre magasin.'
};
qAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.lang || 'en';
    q('#lang-text').innerText = LANG_MAP[lang] || LANG_MAP.en;
  });
});

/* ------------------ Task 12: Interactive Calendar ------------------ */
/* Simple calendar grid for the current month — clicking a day will show details.
   Color code sample events by type. */
const calendarEl = q('#calendar');
const eventDetailEl = q('#event-details');

const sampleEvents = {
  // date in YYYY-MM-DD
  '2025-10-06': [{ title: 'Lecture: HTML', type: 'lecture' }],
  '2025-10-08': [{ title: 'Exam: Math', type: 'exam' }],
  '2025-10-15': [{ title: 'Office Hours', type: 'office' }]
};

function renderCalendarForMonth(date = new Date()) {
  calendarEl.innerHTML = '';
  // show month days layout simple: 1..n
  const year = date.getFullYear();
  const month = date.getMonth();
  const first = new Date(year, month, 1);
  const startDay = first.getDay(); // 0..6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // add blanks
  for (let i = 0; i < startDay; i++) {
    const blank = document.createElement('div');
    blank.className = 'calendar-day';
    blank.innerHTML = '&nbsp;';
    calendarEl.appendChild(blank);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = new Date(year, month, d).toISOString().slice(0, 10);
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    const evs = sampleEvents[iso];
    if (evs && evs.some(e => e.type === 'exam')) dayEl.classList.add('exam');
    if (evs && evs.some(e => e.type === 'lecture')) dayEl.classList.add('lecture');
    if (evs && evs.some(e => e.type === 'office')) dayEl.classList.add('office');
    dayEl.innerHTML = `<div style="font-weight:700">${d}</div>`;
    if (evs) {
      evs.forEach(ev => {
        const badge = document.createElement('div');
        badge.textContent = ev.title;
        badge.style.fontSize = '12px';
        badge.style.marginTop = '4px';
        dayEl.appendChild(badge);
      });
    }
    dayEl.addEventListener('click', () => {
      showEventDetails(iso);
    });
    calendarEl.appendChild(dayEl);
  }
}
function showEventDetails(iso) {
  const evs = sampleEvents[iso];
  if (!evs) {
    eventDetailEl.innerText = `No events on ${iso}`;
    return;
  }
  const out = evs.map(e => `• ${e.title} (${e.type})`).join('\n');
  eventDetailEl.innerText = `Events on ${iso}:\n${out}`;
}

// initialize calendar for current month
renderCalendarForMonth(new Date('2025-10-01')); // sample month used in CSS data

/* ------------------ Attach rating UI after product areas are rendered ------------------ */
attachRatingUI();

/* ------------------ Final small UX setup ------------------ */
window.addEventListener('load', () => {
  // ensure product avg clickable handlers attached again (in case initial render didn't)
  attachRatingUI();
});
