const user = requireAuth();
let booking = null;
let pointsNeeded = 0;

document.addEventListener('DOMContentLoaded', () => {
  const bStr = localStorage.getItem('ehgzly_booking');
  if (!bStr) {
    window.location.href = 'booking.html';
    return;
  }
  booking = JSON.parse(bStr);

  const parts = booking.date.split('-');
  const localD = new Date(parts[0], parts[1] - 1, parts[2]);

  document.getElementById('sumDetails').textContent = `${booking.court.name} — ${booking.sport === 'padel' ? 'Padel' : 'Football'}`;
  document.getElementById('sumTime').textContent = `${localD.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${booking.time}`;
  document.getElementById('sumTotal').textContent = booking.price;
  document.getElementById('btnAmount').textContent = booking.price;

  pointsNeeded = booking.price * 10;
  document.getElementById('pointsAvailable').textContent = user.points.toLocaleString() + ' pts';
  document.getElementById('pointsCost').textContent = pointsNeeded.toLocaleString();

  if (user.points < pointsNeeded) {
    document.getElementById('pointsError').style.display = 'block';
    document.getElementById('pointsShort').textContent = (pointsNeeded - user.points).toLocaleString();
    document.getElementById('payBtnPoints').disabled = true;
  }

  const cardNum = document.getElementById('cardNum');
  cardNum.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 0) val = val.match(/.{1,4}/g)?.join(' ') || val;
    e.target.value = val;
  });

  const cardExp = document.getElementById('cardExp');
  cardExp.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2);
    e.target.value = val;
  });

  document.querySelectorAll('.method-tab').forEach(tab => {
    tab.addEventListener('click', () => switchMethod(tab.dataset.method));
  });

  document.getElementById('cardForm').addEventListener('submit', submitPayment);
  document.getElementById('walletForm').addEventListener('submit', submitPayment);
  document.getElementById('pointsForm').addEventListener('submit', submitPointsPayment);
});

function switchMethod(method) {
  document.querySelectorAll('.method-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.payment-form').forEach(f => f.classList.remove('active'));

  document.getElementById('tab-' + method).classList.add('active');
  document.getElementById(method + 'Form').classList.add('active');
}

function submitPayment(e) {
  e.preventDefault();
  processPayment(booking.price);
}

function submitPointsPayment(e) {
  e.preventDefault();
  const updatedUser = JSON.parse(localStorage.getItem('ehgzly_user'));
  updatedUser.points -= pointsNeeded;
  localStorage.setItem('ehgzly_user', JSON.stringify(updatedUser));
  processPayment(0, true);
}

function processPayment(amountPaid, usedPoints = false) {
  const activeForm = document.querySelector('.payment-form.active');
  const btn = activeForm.querySelector('button[type="submit"]');

  btn.innerHTML = '⏳ Processing...';
  btn.disabled = true;

  setTimeout(() => {
    const pointsEarned = usedPoints ? 0 : Math.floor(amountPaid * 0.5);

    const updatedUser = JSON.parse(localStorage.getItem('ehgzly_user'));
    updatedUser.points += pointsEarned;
    updatedUser.bookings = (updatedUser.bookings || 0) + 1;
    updatedUser.streak = (updatedUser.streak || 0) + 1;

    localStorage.setItem('ehgzly_user', JSON.stringify(updatedUser));

    const history = JSON.parse(localStorage.getItem('ehgzly_history') || '[]');
    const ref = 'EHG-' + Date.now().toString().slice(-6);

    booking.ref = ref;
    booking.status = 'confirmed';
    booking.date_booked = new Date().toISOString();
    history.unshift(booking);
    localStorage.setItem('ehgzly_history', JSON.stringify(history));

    localStorage.removeItem('ehgzly_booking');

    const activities = JSON.parse(localStorage.getItem('ehgzly_activities') || '[]');
    activities.unshift({
      icon: '✅',
      title: `Booking confirmed — ${booking.court.name}`,
      points: pointsEarned > 0 ? pointsEarned : null,
      time: 'Just now'
    });
    localStorage.setItem('ehgzly_activities', JSON.stringify(activities));

    document.getElementById('paymentMain').style.display = 'none';
    document.getElementById('successScreen').style.display = 'block';
    document.getElementById('refNumber').textContent = ref;
    document.getElementById('earnedPointsAmt').textContent = pointsEarned;

    if (pointsEarned === 0) {
      document.querySelector('.points-earned').style.display = 'none';
    }
  }, 1500);
}
