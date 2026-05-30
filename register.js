redirectIfAuth();

document.addEventListener('DOMContentLoaded', () => {
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const registerForm = document.getElementById('registerForm');

  togglePasswordBtn.addEventListener('click', () => {
    passwordInput.type = passwordInput.type === 'password' ? 'text' : 'password';
  });

  passwordInput.addEventListener('input', checkStrength);

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = passwordInput.value;
    let valid = true;

    if (!name || name.trim().length < 2) {
      document.getElementById('nameError').textContent = 'Please enter your full name';
      valid = false;
    } else {
      document.getElementById('nameError').textContent = '';
    }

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
      const btn = document.getElementById('registerBtn');
      btn.textContent = 'Creating account...';
      btn.disabled = true;

      setTimeout(() => {
        localStorage.setItem('ehgzly_user', JSON.stringify({
          name, email,
          points: 100, tier: 'Bronze', bookings: 0,
          referrals: 0, earlyBookings: 0, lateBookings: 0, weekendBookings: 0, streak: 0
        }));
        window.location.href = 'dashboard.html';
      }, 1200);
    }
  });
});

function checkStrength() {
  const val = document.getElementById('password').value;
  const str1 = document.getElementById('str1');
  const str2 = document.getElementById('str2');
  const str3 = document.getElementById('str3');
  const text = document.getElementById('strText');

  str1.style.background = 'transparent';
  str2.style.background = 'transparent';
  str3.style.background = 'transparent';

  if (val.length === 0) {
    text.textContent = 'Password strength';
    return;
  }

  let strength = 0;
  if (val.length >= 6) strength++;
  if (val.match(/[A-Z]/) && val.match(/[0-9]/)) strength++;
  if (val.length >= 10 && val.match(/[^a-zA-Z0-9]/)) strength++;

  if (strength === 1 || (strength === 0 && val.length > 0)) {
    str1.style.background = 'var(--red)';
    text.textContent = 'Weak';
    text.style.color = 'var(--red)';
  } else if (strength === 2) {
    str1.style.background = 'var(--gold)';
    str2.style.background = 'var(--gold)';
    text.textContent = 'Medium';
    text.style.color = 'var(--gold)';
  } else if (strength === 3) {
    str1.style.background = 'var(--green)';
    str2.style.background = 'var(--green)';
    str3.style.background = 'var(--green)';
    text.textContent = 'Strong';
    text.style.color = 'var(--green)';
  }
}
