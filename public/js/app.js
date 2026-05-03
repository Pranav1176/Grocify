// ===== Grocify - Shared App Utilities =====
const API = '';
const ICONS = {
  leaf: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.9C15.5 4.9 17 3.5 19 1c1 2 2 4.5 2 8 0 5.5-4.78 11-10 11Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  cart: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
  sun: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  user: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  logout: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  x: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  search: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  plus: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  edit: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
};

// ===== Auth State =====
function getToken() { return localStorage.getItem('grocery_token'); }
function getUser() { try { return JSON.parse(localStorage.getItem('grocery_user')); } catch { return null; } }
function setAuth(token, user) { localStorage.setItem('grocery_token', token); localStorage.setItem('grocery_user', JSON.stringify(user)); }
function clearAuth() { localStorage.removeItem('grocery_token'); localStorage.removeItem('grocery_user'); }
function isLoggedIn() { return !!getToken(); }
function isAdmin() { const u = getUser(); return u && u.role === 'admin'; }
function isVendor() { const u = getUser(); return u && u.role === 'vendor'; }

// ===== API Fetch Wrapper =====
async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${url}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) { clearAuth(); window.location.href = '/login'; }
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

// ===== Cart =====
function getCart() { try { return JSON.parse(localStorage.getItem('grocery_cart')) || []; } catch { return []; } }
function saveCart(cart) { localStorage.setItem('grocery_cart', JSON.stringify(cart)); updateCartBadge(); }
function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(i => i.product_id === product.product_id);
  if (existing) { existing.quantity += 1; } else { cart.push({ ...product, quantity: 1 }); }
  saveCart(cart);
  showToast('Added to cart!', 'success');
}
function removeFromCart(productId) { saveCart(getCart().filter(i => i.product_id !== productId)); }
function updateCartQty(productId, qty) {
  const cart = getCart();
  const item = cart.find(i => i.product_id === productId);
  if (item) { item.quantity = Math.max(1, qty); }
  saveCart(cart);
}
function clearCart() { saveCart([]); }
function getCartTotal() { return getCart().reduce((s, i) => s + i.price * i.quantity, 0); }
function getCartCount() { return getCart().reduce((s, i) => s + i.quantity, 0); }
function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = getCartCount();
  badges.forEach(b => { b.textContent = count; b.style.display = count > 0 ? 'flex' : 'none'; });
}

// ===== Theme =====
function initTheme() {
  const saved = localStorage.getItem('grocery_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('grocery_theme', next);
  const toggles = document.querySelectorAll('.theme-toggle');
  toggles.forEach(t => { t.innerHTML = next === 'dark' ? ICONS.sun : ICONS.moon; });
}
initTheme();

// ===== Toast =====
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `${type === 'success' ? ICONS.check : ''}<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ===== Modal =====
function openModal(id) { document.getElementById(id)?.classList.add('active'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('active'); }

// ===== Navbar Renderer =====
function renderNavbar(activePage = '') {
  const user = getUser();
  const theme = localStorage.getItem('grocery_theme') || 'light';
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  nav.innerHTML = `
    <div class="nav-container">
      <a href="/" class="nav-logo">${ICONS.leaf}Grocify</a>
      <div class="nav-links" id="navLinks">
        <a href="/" class="${activePage === 'home' ? 'active' : ''}">Home</a>
        <a href="/products" class="${activePage === 'products' ? 'active' : ''}">Products</a>
        <a href="/deals" class="${activePage === 'deals' ? 'active' : ''}">Deals</a>
        ${user && user.role === 'customer' ? `<a href="/orders" class="${activePage === 'orders' ? 'active' : ''}">Orders</a>` : ''}
        ${user && user.role === 'admin' ? `<a href="/admin" class="${activePage === 'admin' ? 'active' : ''}">Admin</a>` : ''}
        ${user && user.role === 'vendor' ? `<a href="/vendor" class="${activePage === 'vendor' ? 'active' : ''}">Vendor Panel</a>` : ''}
      </div>
      <div class="nav-actions">
        <button class="theme-toggle" onclick="toggleTheme()" title="Toggle theme">${theme === 'dark' ? ICONS.sun : ICONS.moon}</button>
        <a href="/cart" class="nav-cart">${ICONS.cart}<span class="cart-badge" style="display:${getCartCount() > 0 ? 'flex' : 'none'}">${getCartCount()}</span></a>
        ${user
          ? `<a href="/profile" class="btn btn-sm btn-secondary">${ICONS.user} ${user.name}</a>
             <button onclick="logout()" class="btn btn-sm btn-outline" title="Logout">${ICONS.logout}</button>`
          : `<a href="/login" class="btn btn-sm btn-primary">Login</a>`}
        <button class="hamburger" onclick="document.getElementById('navLinks').classList.toggle('open')">${ICONS.menu}</button>
      </div>
    </div>`;
}

function logout() { clearAuth(); clearCart(); window.location.href = '/'; }

// ===== Skeleton Loaders =====
function showSkeletons(container, count = 8) {
  container.innerHTML = Array(count).fill('<div class="skeleton skeleton-card"></div>').join('');
}

// ===== Format Currency =====
function formatPrice(p) { return `₹${Number(p).toFixed(2)}`; }

// ===== Stock Indicator =====
function stockBadge(stock) {
  if (stock <= 0) return `<span class="stock-indicator stock-low"></span> Out of Stock`;
  if (stock < 20) return `<span class="stock-indicator stock-low"></span> Low Stock`;
  if (stock < 50) return `<span class="stock-indicator stock-medium"></span> Limited`;
  return `<span class="stock-indicator stock-high"></span> In Stock`;
}

// Init navbar on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => { updateCartBadge(); });
