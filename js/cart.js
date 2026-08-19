// ============================================================================
// js/cart.js
// In-memory cart, mirrored into sessionStorage so it survives a page refresh
// (but intentionally clears when the browser tab fully closes).
// ============================================================================

const CART_KEY = 'aurelia_cart';
let cart = loadCart();

/** Read the cart back out of sessionStorage on page load */
function loadCart() {
  try {
    return JSON.parse(sessionStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

/** Persist the in-memory cart to sessionStorage after every change */
function saveCart() {
  sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
  updateCartBadge();
}

/** Add a menu item to the cart, or bump its quantity if it's already in there */
function addToCart(item) {
  const existing = cart.find(c => c.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: item.id, name: item.name, price: Number(item.price), qty: 1 });
  }
  saveCart();
  showToast(`${item.name} added to cart`, 'success');
}

/** Increase / decrease quantity; removes the line if it drops to 0 */
function changeQty(itemId, delta) {
  const line = cart.find(c => c.id === itemId);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) {
    cart = cart.filter(c => c.id !== itemId);
  }
  saveCart();
}

/** Remove a line item entirely regardless of quantity */
function removeFromCart(itemId) {
  cart = cart.filter(c => c.id !== itemId);
  saveCart();
}

/** Empty the cart — called after a successful order */
function clearCart() {
  cart = [];
  saveCart();
}

/** Running total across every line item */
function cartTotal() {
  return cart.reduce((sum, c) => sum + c.price * c.qty, 0);
}

/** Total item count, shown as the badge on the cart icon */
function cartCount() {
  return cart.reduce((sum, c) => sum + c.qty, 0);
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const count = cartCount();
  badge.textContent = count;
  badge.classList.toggle('d-none', count === 0);
}

/** Re-draw the offcanvas cart contents from the current `cart` array */
function renderCart() {
  const list = document.getElementById('cartItemsList');
  const emptyState = document.getElementById('cartEmptyState');
  const footer = document.getElementById('cartFooter');
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = '';
    emptyState?.classList.remove('d-none');
    footer?.classList.add('d-none');
    return;
  }

  emptyState?.classList.add('d-none');
  footer?.classList.remove('d-none');

  list.innerHTML = cart.map(c => `
    <div class="cart-line d-flex align-items-center gap-3 py-3">
      <div class="flex-grow-1">
        <div class="cart-line-name">${escapeHtml(c.name)}</div>
        <div class="cart-line-price">${formatCurrency(c.price)} each</div>
      </div>
      <div class="qty-stepper d-flex align-items-center">
        <button class="qty-btn" data-action="dec" data-id="${c.id}" aria-label="Decrease quantity"><i class="bi bi-dash"></i></button>
        <span class="qty-value">${c.qty}</span>
        <button class="qty-btn" data-action="inc" data-id="${c.id}" aria-label="Increase quantity"><i class="bi bi-plus"></i></button>
      </div>
      <div class="cart-line-total">${formatCurrency(c.price * c.qty)}</div>
      <button class="btn-remove-line" data-action="remove" data-id="${c.id}" aria-label="Remove item"><i class="bi bi-trash3"></i></button>
    </div>
  `).join('');

  const totalEl = document.getElementById('cartTotal');
  if (totalEl) totalEl.textContent = formatCurrency(cartTotal());
}

// Event delegation for the stepper / remove buttons inside the cart offcanvas
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || !document.getElementById('cartItemsList')?.contains(btn)) return;

  const id = Number(btn.dataset.id);
  if (btn.dataset.action === 'inc') changeQty(id, 1);
  if (btn.dataset.action === 'dec') changeQty(id, -1);
  if (btn.dataset.action === 'remove') removeFromCart(id);
});

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  updateCartBadge();
});
