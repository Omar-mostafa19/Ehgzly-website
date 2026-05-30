const user = requireAuth();

document.addEventListener('DOMContentLoaded', () => {
  if (!user) return;

  document.getElementById('profileLogoutBtn').addEventListener('click', logout);
  document.getElementById('profileName').textContent = user.name;
  document.getElementById('profileEmail').textContent = user.email;

  const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  document.getElementById('bigAvatar').textContent = initials;

  const tier = getUserTier(user.points || 0);
  document.getElementById('profileTier').innerHTML = `${tier.icon} ${tier.name} Member`;

  document.getElementById('editName').value = user.name;
  document.getElementById('editEmail').value = user.email;
  if (user.phone) document.getElementById('editPhone').value = user.phone;
  if (user.sport) document.getElementById('editSport').value = user.sport;

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedUser = { ...user };
    updatedUser.name = document.getElementById('editName').value;
    updatedUser.phone = document.getElementById('editPhone').value;
    updatedUser.sport = document.getElementById('editSport').value;

    localStorage.setItem('ehgzly_user', JSON.stringify(updatedUser));
    document.getElementById('profileName').textContent = updatedUser.name;
    document.getElementById('navUserName').textContent = updatedUser.name;

    const newInitials = updatedUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    document.getElementById('bigAvatar').textContent = newInitials;

    showToast('Profile updated successfully!', 'success');
  });

  document.getElementById('passwordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Password updated successfully!', 'success');
    e.target.reset();
  });

  document.querySelectorAll('.profile-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });

  renderBookings('all');

  document.getElementById('bookingFilter').addEventListener('change', (e) => {
    renderBookings(e.target.value);
  });
});

function renderBookings(filter) {
  const history = JSON.parse(localStorage.getItem('ehgzly_history') || '[]');
  const container = document.getElementById('bookingsList');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let filtered = history;
  if (filter === 'upcoming') {
    filtered = history.filter(b => new Date(b.date) >= today);
  } else if (filter === 'past') {
    filtered = history.filter(b => new Date(b.date) < today);
  }

  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    container.innerHTML = `<div class="profile-empty-state"><p class="text-muted">No bookings found.</p></div>`;
    return;
  }

  container.innerHTML = filtered.map(b => {
    const d = new Date(b.date);
    const isUpcoming = d >= today;
    return `
      <div class="booking-card">
        <div class="booking-card-main">
          <div class="booking-date-box">
            <div class="bd-day">${d.getDate()}</div>
            <div class="bd-month">${d.toLocaleDateString('en-US', { month: 'short' })}</div>
          </div>
          <div class="booking-details">
            <h4>${b.court.name} — ${b.sport === 'padel' ? 'Padel' : 'Football'}</h4>
            <p>🕒 ${b.time} (${b.duration} mins) • Ref: ${b.ref}</p>
            <p class="booking-price">${b.price} EGP</p>
          </div>
        </div>
        <div class="status-badge ${isUpcoming ? 'status-confirmed' : 'status-past'}">
          ${isUpcoming ? '✓ Confirmed' : 'Past'}
        </div>
      </div>
    `;
  }).join('');
}
