const user = requireAuth();

    // Simulated Data
    const baseLeaderboardData = [
      { id: 1, name: 'Ahmed K.', points: 4230, tier: 'Platinum', bookings: 84 },
      { id: 2, name: 'Sara M.', points: 3105, tier: 'Gold', bookings: 61 },
      { id: 3, name: 'Omar T.', points: 2890, tier: 'Gold', bookings: 57 },
      { id: 4, name: 'Layla R.', points: 2340, tier: 'Gold', bookings: 46 },
      { id: 5, name: 'Karim N.', points: 1980, tier: 'Gold', bookings: 39 },
      { id: 6, name: 'Hassan A.', points: 1650, tier: 'Gold', bookings: 33 },
      { id: 7, name: 'Nour H.', points: 1420, tier: 'Silver', bookings: 28 },
      { id: 8, name: 'Tarek S.', points: 1150, tier: 'Silver', bookings: 23 },
      { id: 9, name: 'Jana F.', points: 980, tier: 'Silver', bookings: 19 },
      { id: 10, name: 'Ali B.', points: 850, tier: 'Silver', bookings: 17 },
      { id: 11, name: 'Mona E.', points: 760, tier: 'Silver', bookings: 15 },
      { id: 12, name: 'Youssef', points: 640, tier: 'Silver', bookings: 12 },
    ];

    document.addEventListener('DOMContentLoaded', () => {
      // Add current user to data
      if (user) {
        let userEntry = baseLeaderboardData.find(u => u.id === 'curr');
        if (!userEntry) {
          userEntry = {
            id: 'curr',
            name: user.name + ' (You)',
            points: user.points || 0,
            tier: getUserTier(user.points).name,
            bookings: user.bookings || 0
          };
          baseLeaderboardData.push(userEntry);
        }
        document.getElementById('myRankBar').style.display = 'flex';
      }

      setupFilters();
      renderLeaderboard();
    });

    function setupFilters() {
      document.querySelectorAll('#timeFilters .filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('#timeFilters .filter-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          renderLeaderboard();
        });
      });
      document.querySelectorAll('#sportFilters .filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('#sportFilters .filter-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          renderLeaderboard();
        });
      });
    }

    function renderLeaderboard() {
      // Simulate filtering by just shaking the data slightly
      const timeFilter = document.querySelector('#timeFilters .filter-btn.active').dataset.filter;

      let data = [...baseLeaderboardData];

      if (timeFilter === 'week') {
        data.forEach(d => { d.tempPts = Math.floor(d.points * 0.1); });
      } else if (timeFilter === 'month') {
        data.forEach(d => { d.tempPts = Math.floor(d.points * 0.4); });
      } else {
        data.forEach(d => { d.tempPts = d.points; });
      }

      data.sort((a, b) => b.tempPts - a.tempPts);

      // Assign ranks
      data.forEach((d, i) => d.rank = i + 1);

      renderPodium(data.slice(0, 3));
      renderTable(data.slice(3));
      updateStickyBar(data);
    }

    function renderPodium(top3) {
      if (top3.length < 3) return;

      const podiumHtml = `
        <div class="podium-place second">
          <div class="podium-info">
            <div class="podium-avatar">${getInitials(top3[1].name)}</div>
            <div class="podium-name">${top3[1].name.split(' ')[0]}</div>
            <div class="podium-points">${top3[1].tempPts.toLocaleString()}</div>
          </div>
          <div class="podium-block podium-block-silver">🥈</div>
        </div>
        
        <div class="podium-place first">
          <div class="podium-crown">👑</div>
          <div class="podium-info">
            <div class="podium-avatar large">${getInitials(top3[0].name)}</div>
            <div class="podium-name">${top3[0].name.split(' ')[0]}</div>
            <div class="podium-points podium-points-gold">${top3[0].tempPts.toLocaleString()}</div>
          </div>
          <div class="podium-block podium-block-gold">🥇</div>
        </div>
        
        <div class="podium-place third">
          <div class="podium-info">
            <div class="podium-avatar">${getInitials(top3[2].name)}</div>
            <div class="podium-name">${top3[2].name.split(' ')[0]}</div>
            <div class="podium-points">${top3[2].tempPts.toLocaleString()}</div>
          </div>
          <div class="podium-block podium-block-bronze">🥉</div>
        </div>
      `;
      document.getElementById('podiumContainer').innerHTML = podiumHtml;
    }

    function renderTable(restData) {
      const tbody = document.getElementById('leaderboardBody');
      tbody.innerHTML = restData.map(d => {
        const isMe = d.id === 'curr';
        const tierObj = getUserTier(d.tempPts);
        return `
          <tr class="${isMe ? 'current-user' : ''}">
            <td class="rank-cell">#${d.rank}</td>
            <td>
              <div class="player-cell">
                <div class="player-av">${getInitials(d.name)}</div>
                <span>${d.name}</span>
              </div>
            </td>
            <td class="leaderboard-points-cell">${d.tempPts.toLocaleString()}</td>
            <td class="hide-mobile"><span class="leaderboard-tier tier-${tierObj.name.toLowerCase()}">${tierObj.name}</span></td>
            <td class="hide-mobile">${d.bookings}</td>
          </tr>
        `;
      }).join('');
    }

    function updateStickyBar(data) {
      if (!user) return;
      const myData = data.find(d => d.id === 'curr');
      const myRank = myData.rank;

      document.getElementById('myRank').textContent = `#${myRank}`;
      document.getElementById('myPoints').textContent = `${myData.tempPts.toLocaleString()} pts`;

      if (myRank > 1) {
        const aboveMe = data.find(d => d.rank === myRank - 1);
        const diff = aboveMe.tempPts - myData.tempPts + 1;
        document.getElementById('myProgress').textContent = `${diff.toLocaleString()} pts to #${myRank - 1} ↑`;
      } else {
        document.getElementById('myProgress').textContent = `You are top of the leaderboard! 👑`;
      }
    }

    function getInitials(name) {
      if (!name) return 'U';
      const cleanName = name.replace(' (You)', '');
      const parts = cleanName.split(' ');
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return cleanName.substring(0, 2).toUpperCase();
    }

