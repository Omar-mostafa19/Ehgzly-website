const user = requireAuth();

    document.addEventListener('DOMContentLoaded', () => {
      if (!user) return;

      // Points Balance
      animateCounter('bigPoints', 0, user.points, 1500);

      // Tier Logic
      const pts = user.points || 0;
      let curr = { name: 'Bronze', icon: '🥉', min: 0, next: 500, nextName: '🥈 Silver', color: '#CD7F32' };

      if (pts >= 4000) {
        curr = { name: 'Platinum', icon: '💎', min: 4000, next: 4000, nextName: 'Max Tier', color: '#4F46E5' };
        document.getElementById('progressFill').style.width = '100%';
        document.getElementById('progressText').textContent = 'Maximum tier reached!';
      } else if (pts >= 1500) {
        curr = { name: 'Gold', icon: '🥇', min: 1500, next: 4000, nextName: '💎 Platinum', color: '#F59E0B' };
      } else if (pts >= 500) {
        curr = { name: 'Silver', icon: '🥈', min: 500, next: 1500, nextName: '🥇 Gold', color: '#64748B' };
      }

      document.getElementById('currentTier').innerHTML = `<span class="tier-${curr.name.toLowerCase()}">${curr.icon} ${curr.name}</span>`;
      document.getElementById('nextTier').textContent = curr.nextName;

      if (pts < 4000) {
        const range = curr.next - curr.min;
        const progress = pts - curr.min;
        const percent = Math.min(100, Math.max(0, (progress / range) * 100));
        setTimeout(() => document.getElementById('progressFill').style.width = percent + '%', 500);
        document.getElementById('progressText').textContent = `${(curr.next - pts).toLocaleString()} points to ${curr.nextName.split(' ')[1]}`;
      }

      // Badges Logic
      const badges = [
        { id: 'first_serve', icon: '🎾', name: 'First Serve', desc: 'Complete your first booking', trigger: u => u.bookings >= 1 },
        { id: 'court_king', icon: '👑', name: 'Court King', desc: '10 total bookings', trigger: u => u.bookings >= 10 },
        { id: 'hat_trick', icon: '🎩', name: 'Hat Trick', desc: '3 bookings in one month', trigger: u => u.bookings >= 3 },
        { id: 'streak', icon: '🔥', name: 'Streak Master', desc: '7-day booking streak', trigger: u => u.streak >= 7 },
        { id: 'early_bird', icon: '🌅', name: 'Early Bird', desc: '3 bookings before 8 AM', trigger: u => u.earlyBookings >= 3 },
        { id: 'night_owl', icon: '🦉', name: 'Night Owl', desc: '3 bookings after 9 PM', trigger: u => u.lateBookings >= 3 },
        { id: 'warrior', icon: '⚔️', name: 'Weekend Warrior', desc: '5 weekend bookings', trigger: u => u.weekendBookings >= 5 },
        { id: 'social', icon: '👥', name: 'Social Player', desc: 'Refer 3 friends', trigger: u => u.referrals >= 3 }
      ];

      let unlockedCount = 0;
      const badgesHtml = badges.map(b => {
        const earned = b.trigger(user);
        if (earned) unlockedCount++;
        return `<div class="badge-card ${earned ? 'earned fade-in' : 'locked'}">
          <div class="badge-icon">${b.icon}</div>
          <div class="badge-name">${b.name}</div>
          <div class="badge-desc">${b.desc}</div>
          ${earned ? '<div class="badge-check">✅</div>' : '<div class="badge-lock">🔒</div>'}
        </div>`;
      }).join('');

      document.getElementById('badgesContainer').innerHTML = badgesHtml;
      document.getElementById('badgesCount').textContent = `${unlockedCount}/8 Unlocked`;

      // History Logic
      let activities = JSON.parse(localStorage.getItem('ehgzly_activities') || '[]');
      const pointsOnly = activities.filter(a => a.points);

      if (pointsOnly.length === 0) {
        document.getElementById('pointsHistoryList').innerHTML = `<li class="history-item"><div class="history-info"><h4 class="text-muted">No points history yet</h4></div></li>`;
      } else {
        document.getElementById('pointsHistoryList').innerHTML = pointsOnly.map(a => `
          <li class="history-item fade-in">
            <div class="history-info">
              <h4>${a.title}</h4>
              <div class="history-date">${a.time}</div>
            </div>
            <div class="history-pts">+${a.points} pts</div>
          </li>
        `).join('');
      }
    });

