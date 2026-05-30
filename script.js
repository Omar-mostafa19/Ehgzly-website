// ============================================
// EHGZLY Global JavaScript
// ============================================

// --- Auth Guard ---
function requireAuth() {
  const user = localStorage.getItem('ehgzly_user');
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return JSON.parse(user);
}

function redirectIfAuth() {
  const user = localStorage.getItem('ehgzly_user');
  if (user) {
    window.location.href = 'dashboard.html';
  }
}

// --- Update Navbar ---
function initNavbar() {
  const user = JSON.parse(localStorage.getItem('ehgzly_user') || 'null');
  const avatarEl = document.getElementById('userAvatar');
  const nameEl = document.getElementById('navUserName');
  const bookBtn = document.querySelector('.navbar .btn-primary');

  if (user && avatarEl) {
    avatarEl.style.display = 'inline-flex';
    if (nameEl) nameEl.textContent = user.name;

    // Add logout link to navbar conditionally
    const actions = document.querySelector('.nav-actions');
    if (actions && !document.getElementById('logoutBtn')) {
      const logoutBtn = document.createElement('a');
      logoutBtn.href = "#";
      logoutBtn.className = "btn btn-outline";
      logoutBtn.id = "logoutBtn";
      logoutBtn.textContent = "Logout";
      logoutBtn.style.padding = "8px 16px";
      logoutBtn.onclick = (e) => {
        e.preventDefault();
        logout();
      };
      actions.appendChild(logoutBtn);
    }
  }

  // Active state for navbar
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === currentPath || link.getAttribute('href').startsWith(currentPath + '#')) {
      link.classList.add('active');
    }
  });
}

// --- Logout ---
function logout() {
  localStorage.removeItem('ehgzly_user');
  window.location.href = 'index.html';
}

// --- Format date ---
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric'
  });
}

// --- Toast Notifications ---
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position:fixed; bottom:84px; right:24px; z-index:9999;
    background:${type === 'success' ? 'var(--green)' : 'var(--red)'};
    color:white; padding:14px 20px; border-radius:var(--radius);
    font-weight:600; box-shadow:var(--shadow-lg);
    animation: slideIn 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// --- Determine User Tier ---
function getUserTier(points) {
  if (points >= 4000) return { name: 'Platinum', icon: '💎', color: '#818CF8' };
  if (points >= 1500) return { name: 'Gold', icon: '🥇', color: '#F59E0B' };
  if (points >= 500) return { name: 'Silver', icon: '🥈', color: '#94A3B8' };
  return { name: 'Bronze', icon: '🥉', color: '#CD7F32' };
}

// --- Animate Number Counter ---
function animateCounter(id, start, end, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  const step = (end - start) / (duration / 16);
  let current = start;
  const timer = setInterval(() => {
    current += step;
    if (current >= end) { current = end; clearInterval(timer); }
    el.textContent = Math.floor(current).toLocaleString();
  }, 16);
}

// --- Common bottom mobile nav generation ---
function renderMobileNav() {
  if (!document.querySelector('.auth-page') && !document.querySelector('.bottom-nav')) {
    const nav = document.createElement('div');
    nav.className = 'bottom-nav';
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';

    const isHome = currentPath === 'index.html' ? 'active' : '';
    const isPadel = currentPath === 'padel.html' ? 'active' : '';
    const isFoot = currentPath === 'football.html' ? 'active' : '';
    const isProfile = currentPath === 'profile.html' ? 'active' : '';

    nav.innerHTML = `
      <a href="index.html" class="${isHome}"><span class="nav-icon">🏠</span>Home</a>
      <a href="padel.html" class="${isPadel}"><span class="nav-icon">🎾</span>Padel</a>
      <a href="football.html" class="${isFoot}"><span class="nav-icon">⚽</span>Football</a>
      <a href="profile.html" class="${isProfile}"><span class="nav-icon">👤</span>Profile</a>
    `;
    document.body.appendChild(nav);
  }
}

// --- Preselect logic for booking ---
function preselect(sport, courtId) {
  localStorage.setItem('ehgzly_intent_sport', sport);
  localStorage.setItem('ehgzly_intent_court', courtId);
}

function bindPreselectLinks() {
  document.querySelectorAll('[data-intent-sport][data-intent-court]').forEach(link => {
    link.addEventListener('click', () => {
      preselect(link.dataset.intentSport, link.dataset.intentCourt);
    });
  });
}

// Init on load
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  renderMobileNav();
  bindPreselectLinks();
});
