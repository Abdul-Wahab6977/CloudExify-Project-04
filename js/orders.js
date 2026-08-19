// ============================================================================
// js/orders.js
// Places orders into Supabase and renders the customer's own order history.
// ============================================================================

/** Handle the "Place Order" click from the cart offcanvas footer */
async function placeOrder() {
  if (cart.length === 0) {
    showToast('Your cart is empty.', 'danger');
    return;
  }

  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) {
    showToast('Please sign in to place an order.', 'danger');
    setTimeout(() => window.location.href = 'login.html', 1200);
    return;
  }

  const btn = document.getElementById('checkoutBtn');
  const originalLabel = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Placing order…`;

  const orderItems = cart.map(c => ({ id: c.id, name: c.name, price: c.price, qty: c.qty }));
  const total = cartTotal();

  const { data, error } = await supabaseClient
    .from('orders')
    .insert([{ user_id: user.id, items: orderItems, total, status: 'Pending' }])
    .select();

  btn.disabled = false;
  btn.innerHTML = originalLabel;

  if (error) {
    console.error(error);
    showToast('Could not place your order. Please try again.', 'danger');
    return;
  }

  clearCart();
  bootstrap.Offcanvas.getInstance(document.getElementById('cartOffcanvas'))?.hide();
  showOrderConfirmation(data[0].id, total);
  loadMyOrders();
}

/** Show the elegant order-confirmed modal with the order number */
function showOrderConfirmation(orderId, total) {
  document.getElementById('confirmOrderId').textContent = '#' + String(orderId).padStart(5, '0');
  document.getElementById('confirmOrderTotal').textContent = formatCurrency(total);
  const modal = new bootstrap.Modal(document.getElementById('orderConfirmModal'));
  modal.show();
}

/** Fetch + render the logged-in customer's past orders, newest first */
async function loadMyOrders() {
  const container = document.getElementById('myOrdersList');
  if (!container) return;

  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) {
    container.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-lock display-4 text-gold-muted"></i>
        <p class="mt-3 mb-3">Sign in to view your order history.</p>
        <a href="login.html" class="btn btn-outline-gold">Sign In</a>
      </div>`;
    return;
  }

  setLoading(container, true);

  const { data: orders, error } = await supabaseClient
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    container.innerHTML = `<div class="text-center py-5 text-muted">Could not load your orders.</div>`;
    return;
  }

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-journal-text display-4 text-gold-muted"></i>
        <p class="mt-3 mb-0">No orders yet — your history will appear here once you place one.</p>
      </div>`;
    return;
  }

  container.innerHTML = orders.map(order => {
    const meta = statusMeta(order.status);
    const itemsSummary = order.items.map(i => `${i.qty}× ${escapeHtml(i.name)}`).join(', ');
    return `
      <div class="order-history-card">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <div class="order-history-id">Order #${String(order.id).padStart(5, '0')}</div>
            <div class="order-history-date">${formatDateTime(order.created_at)}</div>
          </div>
          <span class="status-badge ${meta.badge}"><i class="bi ${meta.icon} me-1"></i>${order.status}</span>
        </div>
        <p class="order-history-items">${itemsSummary}</p>
        <div class="order-history-total">${formatCurrency(order.total)}</div>
      </div>`;
  }).join('');
}

// Subscribe to realtime updates so a customer's status badge updates itself
// the moment the admin changes it — no refresh needed.
function subscribeToMyOrders(userId) {
  supabaseClient
    .channel('my-orders-channel')
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${userId}` },
      () => loadMyOrders())
    .subscribe();
}
