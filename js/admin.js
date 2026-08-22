// ============================================================================
// js/admin.js
// Everything that runs on admin.html: the role guard, the four stat cards,
// the live orders table, and menu item CRUD (create / edit / delete).
// ============================================================================

let statsInterval = null;
let editingMenuItemId = null; // null = "create" mode in the menu item modal

document.addEventListener('DOMContentLoaded', async () => {
  const auth = await requireAdmin();   // redirects away immediately if not an admin
  if (!auth) return;

  document.getElementById('adminName').textContent = auth.profile.full_name || auth.user.email;

  await Promise.all([loadStats(), loadAllOrders(), loadAdminMenu()]);

  // Keep the stat cards fresh without a manual refresh
  statsInterval = setInterval(loadStats, 30000);

  // Live orders: the moment ANY customer places a new order, drop it into the table
  supabaseClient
    .channel('admin-orders-channel')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => {
      loadAllOrders();
      loadStats();
      showToast('New order received', 'info');
    })
    .subscribe();

  document.getElementById('adminLogoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    logoutUser();
  });

  document.getElementById('menuItemForm')?.addEventListener('submit', handleMenuItemSubmit);
  document.getElementById('addMenuItemBtn')?.addEventListener('click', () => openMenuItemModal());
});


// ----------------------------------------------------------------------------
// STAT CARDS
// ----------------------------------------------------------------------------
async function loadStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [{ data: todaysOrders, error: ordersErr }, { count: menuCount, error: menuErr }] = await Promise.all([
    supabaseClient.from('orders').select('total, status, created_at').gte('created_at', startOfToday.toISOString()),
    supabaseClient.from('menu_items').select('*', { count: 'exact', head: true }),
  ]);

  if (ordersErr || menuErr) {
    console.error(ordersErr || menuErr);
    return;
  }

  const revenueToday = todaysOrders.reduce((sum, o) => sum + Number(o.total), 0);
  const pendingCount = todaysOrders.filter(o => o.status === 'Pending').length;

  animateStatValue('statOrdersToday', todaysOrders.length);
  animateStatValue('statRevenueToday', revenueToday, true);
  animateStatValue('statPendingOrders', pendingCount);
  animateStatValue('statMenuItems', menuCount ?? 0);
}

function animateStatValue(elId, value, isCurrency = false) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = isCurrency ? formatCurrency(value) : value;
}


// ----------------------------------------------------------------------------
// ORDERS DASHBOARD
// ----------------------------------------------------------------------------
async function loadAllOrders() {
  const tbody = document.getElementById('ordersTableBody');
  setLoading(tbody, true, 6);

  const { data: orders, error } = await supabaseClient
    .from('orders')
    .select('*, profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error(error);
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Could not load orders.</td></tr>`;
    return;
  }

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No orders yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders.map(order => {
    const meta = statusMeta(order.status);
    const customerName = order.profiles?.full_name || order.profiles?.email || 'Unknown customer';
    const itemsSummary = order.items.map(i => `${i.qty}× ${escapeHtml(i.name)}`).join(', ');

    return `
      <tr>
        <td class="fw-semibold">#${String(order.id).padStart(5, '0')}</td>
        <td>${escapeHtml(customerName)}</td>
        <td class="items-summary-cell" title="${escapeHtml(itemsSummary)}">${itemsSummary}</td>
        <td class="text-nowrap">${formatCurrency(order.total)}</td>
        <td class="text-nowrap text-muted">${formatDateTime(order.created_at)}</td>
        <td>
          <select class="form-select status-select status-select-${meta.badge}" data-order-id="${order.id}">
            <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
            <option value="Ready" ${order.status === 'Ready' ? 'selected' : ''}>Ready</option>
          </select>
        </td>
      </tr>`;
  }).join('');
}

async function updateOrderStatus(orderId, newStatus) {
  const { error } = await supabaseClient
    .from('orders')
    .update({ status: newStatus })
    .eq('id', orderId);

  if (error) {
    console.error('Status update failed:', error.message);
    showToast('Could not update order status.', 'danger');
    return;
  }

  showToast(`Order #${String(orderId).padStart(5, '0')} marked ${newStatus}`, 'success');
  loadStats();
}

// Event delegation: fires whenever any status <select> changes
document.addEventListener('change', (e) => {
  if (e.target.classList.contains('status-select')) {
    const orderId = e.target.dataset.orderId;
    updateOrderStatus(orderId, e.target.value);
    // Re-color the select to match the newly chosen status
    e.target.className = 'form-select status-select status-select-' + statusMeta(e.target.value).badge;
  }
});


// ----------------------------------------------------------------------------
// MENU MANAGEMENT (create / edit / delete)
// ----------------------------------------------------------------------------
async function loadAdminMenu() {
  const tbody = document.getElementById('adminMenuTableBody');
  setLoading(tbody, true, 6);

  const { data: items, error } = await supabaseClient
    .from('menu_items')
    .select('*')
    .order('category')
    .order('name');

  if (error) {
    console.error(error);
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Could not load menu items.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map(item => `
    <tr>
      <td><img src="${escapeHtml(item.image_url || 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=80&h=80&q=80')}" class="menu-thumb" alt=""></td>
      <td class="fw-semibold">${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.category)}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>
        <span class="badge ${item.available ? 'bg-availability-on' : 'bg-availability-off'}">
          ${item.available ? 'Available' : 'Hidden'}
        </span>
      </td>
      <td class="text-end text-nowrap">
        <button class="btn btn-icon" data-edit-id="${item.id}" title="Edit"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-icon text-danger" data-delete-id="${item.id}" data-name="${escapeHtml(item.name)}" title="Delete"><i class="bi bi-trash3"></i></button>
      </td>
    </tr>
  `).join('');

  // Cache for instant edit-modal population without a refetch
  window._adminMenuCache = items;
}

function openMenuItemModal(item = null) {
  editingMenuItemId = item?.id ?? null;
  document.getElementById('menuItemModalTitle').textContent = item ? 'Edit Dish' : 'Add New Dish';
  document.getElementById('menuItemName').value = item?.name || '';
  document.getElementById('menuItemDescription').value = item?.description || '';
  document.getElementById('menuItemPrice').value = item?.price ?? '';
  document.getElementById('menuItemCategory').value = item?.category || 'Starters';
  document.getElementById('menuItemImage').value = item?.image_url || '';
  document.getElementById('menuItemAvailable').checked = item ? item.available : true;

  new bootstrap.Modal(document.getElementById('menuItemModal')).show();
}

async function handleMenuItemSubmit(e) {
  e.preventDefault();

  const payload = {
    name: document.getElementById('menuItemName').value.trim(),
    description: document.getElementById('menuItemDescription').value.trim(),
    price: Number(document.getElementById('menuItemPrice').value),
    category: document.getElementById('menuItemCategory').value,
    image_url: document.getElementById('menuItemImage').value.trim() || null,
    available: document.getElementById('menuItemAvailable').checked,
  };

  if (!payload.name || !payload.price) {
    showToast('Name and price are required.', 'danger');
    return;
  }

  const submitBtn = document.getElementById('menuItemSubmitBtn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Saving…`;

  let error;
  if (editingMenuItemId) {
    ({ error } = await supabaseClient.from('menu_items').update(payload).eq('id', editingMenuItemId));
  } else {
    ({ error } = await supabaseClient.from('menu_items').insert([payload]));
  }

  submitBtn.disabled = false;
  submitBtn.innerHTML = 'Save Dish';

  if (error) {
    console.error(error);
    showToast('Could not save this dish. Please try again.', 'danger');
    return;
  }

  showToast(editingMenuItemId ? 'Dish updated' : 'Dish added to menu', 'success');
  bootstrap.Modal.getInstance(document.getElementById('menuItemModal'))?.hide();
  loadAdminMenu();
  loadStats();
}

async function deleteMenuItem(id, name) {
  if (!confirm(`Remove "${name}" from the menu? This cannot be undone.`)) return;

  const { error } = await supabaseClient.from('menu_items').delete().eq('id', id);
  if (error) {
    console.error(error);
    showToast('Could not delete this dish.', 'danger');
    return;
  }

  showToast(`"${name}" removed from menu`, 'success');
  loadAdminMenu();
  loadStats();
}

document.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit-id]');
  if (editBtn) {
    const item = (window._adminMenuCache || []).find(i => i.id === Number(editBtn.dataset.editId));
    if (item) openMenuItemModal(item);
  }

  const deleteBtn = e.target.closest('[data-delete-id]');
  if (deleteBtn) {
    deleteMenuItem(Number(deleteBtn.dataset.deleteId), deleteBtn.dataset.name);
  }
});
