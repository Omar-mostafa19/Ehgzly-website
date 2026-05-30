const user = requireAuth();

    if (user) {
      document.getElementById('welcomeName').textContent = user.name;
      document.getElementById('totalPoints').textContent = user.points ? user.points.toLocaleString() : '0';
      document.getElementById('totalBookings').textContent = user.bookings || '0';
      document.getElementById('streak').textContent = user.streak || '0';

      const tierInfo = getUserTier(user.points || 0);
      document.getElementById('dashTierBadge').innerHTML = `${tierInfo.icon} ${tierInfo.name} Member`;

      // Animate counters if greater than 0
      if (user.points > 0) animateCounter('totalPoints', 0, user.points, 1500);
      if (user.bookings > 0) animateCounter('totalBookings', 0, user.bookings, 1000);
      if (user.streak > 0) animateCounter('streak', 0, user.streak, 800);

      loadDashboardData();
    }

    function loadDashboardData() {
      const history = JSON.parse(localStorage.getItem('ehgzly_history') || '[]');
      // Fix date filtering logic:
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcoming = history.filter(b => b.status === 'confirmed' && new Date(b.date) >= today);

      document.getElementById('upcomingCount').textContent = upcoming.length;

      if (upcoming.length > 0) {
        // Sort to get next closest booking
        upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));
        const next = upcoming[0];
        const d = new Date(next.date); // parse date string, handling different formats if necessary

        let validDate = !isNaN(d.getTime());
        if (validDate) {
          document.getElementById('nextBookingContainer').innerHTML = `
            <div class="next-booking-wrap">
              <div class="next-booking-date">
                <div class="nb-day">${d.getDate()}</div>
                <div class="nb-month">${d.toLocaleString('default', { month: 'short' })}</div>
              </div>
              <div class="next-booking-info">
                <h4>${next.court} — ${next.sport === 'padel' ? 'Padel' : 'Football'}</h4>
                <p>🕒 ${next.time} (${next.duration} min)</p>
              </div>
            </div>
            <div class="action-buttons">
              <button class="btn btn-outline action-btn-small">Reschedule</button>
              <button class="btn btn-outline action-btn-small action-btn-danger">Cancel</button>
            </div>
          `;
        }
      }

      // Load Activities
      // Generate some dummy activities if empty
      let activities = JSON.parse(localStorage.getItem('ehgzly_activities') || '[]');
      if (activities.length === 0) {
        activities = [
          { icon: '✅', title: 'Account created successfully', points: +100, time: 'Just now' }
        ];
        if (user.bookings > 0) {
          activities.unshift({ icon: '🏅', title: `Completed ${user.bookings} bookings milestones`, points: +50, time: '2 days ago' });
        }
        localStorage.setItem('ehgzly_activities', JSON.stringify(activities));
      }

      const activityList = document.getElementById('activityList');
      activityList.innerHTML = activities.map(act => `
        <li class="activity-item fade-in">
          <div class="activity-icon">${act.icon}</div>
          <div class="activity-content">
            <div class="activity-title">${act.title}</div>
            <div class="activity-meta">
              ${act.points ? `<span class="activity-points">+${act.points} pts</span>` : ''}
              <span>${act.time}</span>
            </div>
          </div>
        </li>
      `).join('');
    }

