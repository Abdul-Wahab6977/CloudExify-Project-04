// ============================================================================
// js/ui.js
// Small shared helpers used by every page: toast notifications, currency
// formatting, and safe HTML escaping. Keeping these in one place avoids
// duplicating the same boilerplate inside menu.js / cart.js / orders.js / admin.js
// ============================================================================

/**
 * Show a Bootstrap toast in the bottom-right corner.
 * @param {string} message
 * @param {'success'|'danger'|'info'} type
 */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) {
    // Fallback so nothing ever silently fails
    console.log(`[${type}] ${message}`);
    return;
  }

  const icon = type === 'success' ? 'bi-check-circle-fill'
             : type === 'danger'  ? 'bi-exclamation-triangle-fill'
             : 'bi-info-circle-fill';

  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center border-0 toast-${type}`;
  toastEl.setAttribute('role', 'alert');
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body"><i class="bi ${icon} me-2"></i>${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
  container.appendChild(toastEl);

  const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
  toast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/** Format a number as currency, e.g. 42 -> "AED 42.00" */
function formatCurrency(amount) {
  return 'AED ' + Number(amount || 0).toFixed(2);
}

/** Escape user-provided text before injecting into innerHTML */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/** Format an ISO timestamp into something readable, e.g. "18 Aug, 3:45 PM" */
function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ', ' +
         d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** Returns the Bootstrap color + icon pairing for an order status */
function statusMeta(status) {
  switch (status) {
    case 'Pending':   return { badge: 'status-pending',   icon: 'bi-hourglass-split' };
    case 'Preparing': return { badge: 'status-preparing', icon: 'bi-fire' };
    case 'Ready':     return { badge: 'status-ready',     icon: 'bi-check-circle-fill' };
    default:          return { badge: 'status-pending',   icon: 'bi-question-circle' };
  }
}

/** Toggle a simple full-width loading skeleton inside a container */
function setLoading(container, isLoading, colSpan) {
  if (!isLoading) return;
  container.innerHTML = colSpan
    ? `<tr><td colspan="${colSpan}" class="text-center py-5 text-muted"><div class="spinner-border spinner-gold" role="status"></div></td></tr>`
    : `<div class="col-12 text-center py-5 text-muted"><div class="spinner-border spinner-gold" role="status"></div><p class="mt-3">Loading…</p></div>`;
}
