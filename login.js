redirectIfAuth();

document.addEventListener('DOMContentLoaded', () => {
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const loginForm = document.getElementById('loginForm');

  togglePasswordBtn.addEventListener('click', () => {
    passwordInput.type = passwordInput.type === 'password' ? 'text' : 'password';
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = passwordInput.value;
    let valid = true;

    if (!email || !email.includes('@')) {
      document.getElementById('emailError').textContent = 'Please enter a valid email address';
      valid = false;
    } else {
      document.getElementById('emailError').textContent = '';
    }

    if (!password || password.length < 6) {
      document.getElementById('passwordError').textContent = 'Password must be at least 6 characters';
      valid = false;
    } else {
      document.getElementById('passwordError').textContent = '';
    }

    if (valid) {
      const btn = document.getElementById('loginBtn');
      btn.textContent = 'Signing in...';
      btn.disabled = true;

      setTimeout(() => {
        localStorage.setItem('ehgzly_user', JSON.stringify({
          name: 'Ahmed', email,
          points: 1230, tier: 'Silver', bookings: 14,
          referrals: 1, earlyBookings: 2, lateBookings: 1, weekendBookings: 4, streak: 5
        }));
        window.location.href = 'dashboard.html';
      }, 1200);
    }
  });
});
