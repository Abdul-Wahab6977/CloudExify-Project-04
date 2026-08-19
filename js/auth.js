// ============================================================================
// js/auth.js
// Handles registration, login, logout, and role-based route guarding.
// Depends on js/supabase.js and js/ui.js being loaded first.
// ============================================================================

/**
 * Register a new customer account.
 * The matching `profiles` row (role: 'customer') is created automatically by
 * a database trigger the instant this user is added to auth.users — see
 * `handle_new_user()` in supabase/schema.sql. We just pass the name along
 * as signup metadata so the trigger can use it.
 */
async function registerUser(fullName, email, password) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) throw error;
  return data;
}

/** Log in an existing user with email + password */
async function loginUser(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

/** Log out the current user and send them to the login page */
async function logoutUser() {
  await supabaseClient.auth.signOut();
  sessionStorage.removeItem('aurelia_cart');
  window.location.href = 'login.html';
}

/** Get the current session's user, or null if logged out */
async function getCurrentUser() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  return user;
}

/** Look up the role ('customer' | 'admin') for a given user id */
async function getUserRole(userId) {
  const { data, error } = await supabaseClient
    .from('profiles')
    .select('role, full_name')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Role lookup failed:', error.message);
    return null;
  }
  return data;
}

/**
 * Call at the top of admin.html's script.
 * Redirects non-admins straight back to the customer menu — this is what
 * stops a regular customer from reaching the admin panel just by typing the URL.
 */
async function requireAdmin() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }

  const profile = await getUserRole(session.user.id);
  if (!profile || profile.role !== 'admin') {
    window.location.href = 'index.html';
    return null;
  }

  return { user: session.user, profile };
}

/**
 * Call on pages that require *any* logged-in user (e.g. before placing an order).
 * Unlike requireAdmin, this doesn't check role — any authenticated customer passes.
 */
async function requireAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  return session.user;
}

/** Call on login.html / register.html so an already-logged-in user skips straight to their panel */
async function redirectIfLoggedIn() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) return;

  const profile = await getUserRole(session.user.id);
  window.location.href = profile?.role === 'admin' ? 'admin.html' : 'index.html';
}

/**
 * Updates the shared navbar auth area on index.html: shows "Sign in" for guests,
 * or the customer's name + logout for logged-in users.
 */
async function renderNavAuthState() {
  const slot = document.getElementById('navAuthSlot');
  if (!slot) return;

  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    slot.innerHTML = `<a href="login.html" class="btn btn-outline-gold btn-sm px-3">Sign In</a>`;
    return;
  }

  const profile = await getUserRole(session.user.id);
  const firstName = (profile?.full_name || session.user.email || 'Guest').split(' ')[0];

  slot.innerHTML = `
    <div class="dropdown">
      <button class="btn btn-outline-gold btn-sm px-3 dropdown-toggle" data-bs-toggle="dropdown">
        <i class="bi bi-person-circle me-1"></i>${escapeHtml(firstName)}
      </button>
      <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark-gold">
        <li><a class="dropdown-item" href="#myOrders"><i class="bi bi-receipt me-2"></i>My Orders</a></li>
        ${profile?.role === 'admin' ? '<li><a class="dropdown-item" href="admin.html"><i class="bi bi-speedometer2 me-2"></i>Admin Dashboard</a></li>' : ''}
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="#" id="logoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Sign Out</a></li>
      </ul>
    </div>`;

  document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    logoutUser();
  });
}
