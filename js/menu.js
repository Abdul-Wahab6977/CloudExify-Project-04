// ============================================================================
// js/menu.js
// Fetches the live menu from Supabase and renders it as cards.
// Category filtering and search both run against the local copy for an
// instant, no-flicker experience after the initial load.
// ============================================================================

let allMenuItems = [];   // full menu as returned by Supabase
let activeCategory = 'All';
let searchTerm = '';

/** Fetch every available menu item from Supabase, ordered by category then name */
async function loadMenu() {
  const grid = document.getElementById('menuGrid');
  setLoading(grid, true);

  const { data, error } = await supabaseClient
    .from('menu_items')
    .select('*')
    .eq('available', true)
    .order('category')
    .order('name');

  if (error) {
    console.error(error);
    grid.innerHTML = `<div class="col-12 text-center py-5 text-muted">Could not load the menu. Please refresh.</div>`;
    return;
  }

  allMenuItems = data;
  buildCategoryFilters(data);
  renderMenu();
}

/** Build the category pill buttons from whatever categories actually exist in the data */
function buildCategoryFilters(items) {
  const wrap = document.getElementById('categoryFilters');
  if (!wrap) return;

  const categories = ['All', ...new Set(items.map(i => i.category))];
  wrap.innerHTML = categories.map(cat => `
    <button class="category-pill ${cat === activeCategory ? 'active' : ''}" data-category="${escapeHtml(cat)}">
      ${escapeHtml(cat)}
    </button>
  `).join('');
}

/** Apply the current category + search filters to allMenuItems and redraw the grid */
function renderMenu() {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;

  let items = allMenuItems;

  if (activeCategory !== 'All') {
    items = items.filter(i => i.category === activeCategory);
  }
  if (searchTerm.trim() !== '') {
    const q = searchTerm.trim().toLowerCase();
    items = items.filter(i => i.name.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q));
  }

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-search display-4 text-gold-muted"></i>
        <p class="text-muted mt-3 mb-0">No dishes match "${escapeHtml(searchTerm)}"${activeCategory !== 'All' ? ` in ${escapeHtml(activeCategory)}` : ''}.</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map((item, idx) => `
    <div class="col-md-6 col-lg-4 menu-card-col" style="--stagger:${idx % 6}">
      <div class="menu-card">
        <div class="menu-card-img" style="background-image:url('${escapeHtml(item.image_url || 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&h=600&q=80')}')">
          <span class="menu-card-category">${escapeHtml(item.category)}</span>
        </div>
        <div class="menu-card-body">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <h3 class="menu-card-title">${escapeHtml(item.name)}</h3>
            <span class="menu-card-price">${formatCurrency(item.price)}</span>
          </div>
          <p class="menu-card-desc">${escapeHtml(item.description || '')}</p>
          <button class="btn btn-add-cart w-100" data-add-id="${item.id}">
            <i class="bi bi-bag-plus me-2"></i>Add to Cart
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Category pill clicks (event delegation, since pills are re-rendered)
document.addEventListener('click', (e) => {
  const pill = e.target.closest('.category-pill');
  if (pill) {
    activeCategory = pill.dataset.category;
    document.querySelectorAll('.category-pill').forEach(p => p.classList.toggle('active', p === pill));
    renderMenu();
    return;
  }

  const addBtn = e.target.closest('[data-add-id]');
  if (addBtn) {
    const item = allMenuItems.find(i => i.id === Number(addBtn.dataset.addId));
    if (item) addToCart(item);
  }
});

// Live search
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('menuSearch');
  searchInput?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderMenu();
  });
});
