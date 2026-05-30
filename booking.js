const user = requireAuth();

    // Booking State
    const state = {
      sport: 'padel',
      date: null,
      time: null,
      duration: 60,
      court: null,
      price: 0,
      basePricePerHour: 0,
      promoApplied: false
    };

    const courtsDB = [
      { id: 'C1', name: 'Padel Pay', sport: 'padel', price: 300, img: 'Padel pay.jpeg', amenities: '🚿 Showers • 🅿️ Parking • 💡 LED Lighting • Spectator seating', desc: '📍 Ring roud at el mwany club before chillout benzine-Ismailia.' },
      { id: 'C2', name: 'Padel Station', sport: 'padel', price: 250, img: 'Padel station.jpeg', amenities: '💡 LED Lighting • Spectator seating', desc: '📍 Ring roud at el saha sports club next to aswak khdiga market-Ismailia.' },
      { id: 'C3', name: 'Padel Point', sport: 'padel', price: 270, img: 'Padel point.jpeg', amenities: '🅿️ Parking • 💡 LED Lighting • 🚿 Showers', desc: '📍 Tolip elforsan resourt-Nemra 6 street-Ismailia.' },
      { id: 'C4', name: 'Padel Fox', sport: 'padel', price: 250, img: 'Padel Fox.jpeg', amenities: '💡 LED Lighting • Spectator seating', desc: '📍 Ring roud at el saha sports club next to aswak khdiga market-Ismailia.' },
      { id: 'C5', name: 'Padel Square', sport: 'padel', price: 200, img: 'Padel square.jpeg', amenities: '💡 LED Lighting • Spectator seating', desc: '📍 Belajat street at elwaha club-Ismailia.' },
      { id: 'F1', name: 'El Saha 1', sport: 'football', price: 200, img: 'ml3b kora.jpg', amenities: '⚽ 5 Vs 5 • 💡 Floodlights • Artificial grass', desc: '📍 Ring roud at el saha sports club next to aswak khdiga market-Ismailia.' },
      { id: 'F2', name: 'El Saha 2', sport: 'football', price: 250, img: 'ml3b  hd.jpg', amenities: '⚽ 7 Vs 7 • 🚿 Locker Rooms • Spectator seating', desc: '📍 Ring roud at el saha sports club next to aswak khdiga market-Ismailia.' },
      { id: 'F3', name: 'Ehab glal', sport: 'football', price: 200, img: 'Ml3b Ehab Galal.jpeg', amenities: '⚽ 5 Vs 5 • 🚿 Locker Rooms • Spectator seating', desc: '📍 Ring roud next to chillout benzine-Ismailia.' },
      { id: 'F4', name: 'Elmontzah', sport: 'football', price: 300, img: 'ml3b HD2.jpg', amenities: '⚽ 5 Vs 5 • 💡 Floodlights • Artificial grass • 🚿 Locker Rooms', desc: '📍 Eltogary street at montazah club near to abo ali restaurant-Ismailia.' },
      { id: 'F5', name: 'Elshikh Zayed', sport: 'football', price: 350, img: 'mrkz shbab el shikh zayed.jpeg', amenities: '⚽ 11 Vs 11 • 🚿 Locker Rooms • 🅿️ Parking', desc: '📍 Elshikh zayed street at shikh zayed youth center in front of the Palace of Culture-Ismailia.' }
    ];

    document.addEventListener('DOMContentLoaded', () => {
      initIntent();
      initDates();
      initTimes();
      setupListeners();
    });

    let hasIntentCourt = false;

    function initIntent() {
      const intentSport = localStorage.getItem('ehgzly_intent_sport');
      const intentCourtId = localStorage.getItem('ehgzly_intent_court');
      
      if (intentSport) {
        state.sport = intentSport;
        document.querySelectorAll('#sportToggle .toggle-btn').forEach(b => {
          if (b.dataset.sport === intentSport) {
            b.classList.add('active');
          } else {
            b.classList.remove('active');
          }
        });
        localStorage.removeItem('ehgzly_intent_sport');
      }

      if (intentCourtId) {
        state.court = courtsDB.find(c => c.id === intentCourtId);
        if (state.court) {
           state.basePricePerHour = state.court.price;
           hasIntentCourt = true;
           document.getElementById('step2-ind').style.display = 'none';
        }
        localStorage.removeItem('ehgzly_intent_court');
      }
    }

    function initDates() {
      const container = document.getElementById('dateStrip');
      const today = new Date();
      let html = '';

      for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });
        const numStr = d.getDate();
        const iso = d.toISOString().split('T')[0];

        // Let user select manually instead of pre-selecting
        let cls = 'date-btn';

        html += `<div class="${cls}" data-date="${iso}">
          <span class="date-day">${dayStr}</span>
          <span class="date-num">${numStr}</span>
        </div>`;
      }
      container.innerHTML = html;
    }

    function initTimes() {
      const container = document.getElementById('timeGrid');
      let html = '';
      for (let h = 6; h <= 22; h++) {
        for (let m of ['00', '30']) {
          const time = `${h.toString().padStart(2, '0')}:${m}`;
          // Randomly disable some slots for realism
          const disabled = Math.random() > 0.8 ? 'disabled' : '';
          html += `<button class="time-btn" data-time="${time}" ${disabled}>${time}</button>`;
        }
      }
      container.innerHTML = html;
    }

    function setupListeners() {
      // Sport Toggle
      document.querySelectorAll('#sportToggle .toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('#sportToggle .toggle-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          state.sport = e.target.dataset.sport;
          // reset selections
          state.court = null; state.time = null;
          document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
          checkStep1();
        });
      });

      // Duration Toggle
      document.querySelectorAll('#durationToggle .btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('#durationToggle .btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          state.duration = parseInt(e.target.dataset.duration);
          calculatePrice();
        });
      });

      document.getElementById('dateStrip').addEventListener('click', (e) => {
        const dateBtn = e.target.closest('.date-btn');
        if (!dateBtn) return;
        selectDate(dateBtn.dataset.date);
      });

      document.getElementById('timeGrid').addEventListener('click', (e) => {
        const timeBtn = e.target.closest('.time-btn');
        if (!timeBtn) return;
        selectTime(timeBtn.dataset.time);
      });

      document.getElementById('courtList').addEventListener('click', (e) => {
        const courtCard = e.target.closest('.court-card-select');
        if (!courtCard) return;
        selectCourt(courtCard.dataset.courtId);
      });

      document.getElementById('btnNext1').addEventListener('click', proceedFromStep1);
      document.getElementById('btnBack2').addEventListener('click', () => goToStep(1));
      document.getElementById('btnNext2').addEventListener('click', () => goToStep(3));
      document.getElementById('applyPromoBtn').addEventListener('click', applyPromo);
      document.getElementById('btnBack3').addEventListener('click', goBackFromStep3);
      document.getElementById('btnProceedPayment').addEventListener('click', proceedToPayment);
    }

    function selectDate(date) {
      document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('active'));
      document.querySelector(`.date-btn[data-date="${date}"]`)?.classList.add('active');
      state.date = date;
      checkStep1();
    }

    function selectTime(time) {
      const selectedBtn = document.querySelector(`.time-btn[data-time="${time}"]`);
      if (!selectedBtn || selectedBtn.disabled) return;
      document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
      selectedBtn.classList.add('active');
      state.time = time;
      checkStep1();
    }

    function checkStep1() {
      const btn = document.getElementById('btnNext1');
      if (state.sport && state.date && state.time && state.duration) {
        btn.disabled = false;
      } else {
        btn.disabled = true;
      }
    }

    function goToStep(step) {
      // Update UI Tabs
      for (let i = 1; i <= 3; i++) {
        document.getElementById(`step${i}`).classList.remove('active');
        const ind = document.getElementById(`step${i}-ind`);
        ind.classList.remove('active');
        if (i < step) ind.classList.add('completed');
        else ind.classList.remove('completed');
      }
      document.getElementById(`step${step}`).classList.add('active');
      document.getElementById(`step${step}-ind`).classList.add('active');

      // Update line
      const lineMap = { 1: '0%', 2: '50%', 3: '100%' };
      document.getElementById('stepLineFill').style.width = lineMap[step];

      // Step specific logic
      if (step === 2) {
        renderCourts();
        const dStr = new Date(state.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        document.getElementById('step2Sub').textContent = `Showing available ${state.sport} courts for ${dStr} at ${state.time}.`;
      }
      if (step === 3) {
        renderSummary();
      }
      window.scrollTo(0, 0);
    }

    function proceedFromStep1() {
      if (hasIntentCourt) {
        goToStep(3);
      } else {
        goToStep(2);
      }
    }

    function goBackFromStep3() {
      if (hasIntentCourt) {
        goToStep(1);
      } else {
        goToStep(2);
      }
    }

    function renderCourts() {
      const container = document.getElementById('courtList');
      const filtered = courtsDB.filter(c => c.sport === state.sport);

      container.innerHTML = filtered.map(c => `
        <div class="court-card-select ${state.court?.id === c.id ? 'active' : ''}" data-court-id="${c.id}" id="courtCard_${c.id}">
          <div class="court-card-img">
            <img src="${c.img}" alt="${c.name}">
          </div>
          <div class="court-card-info">
            <div class="court-card-header">
              <div>
                <h3>${c.name}</h3>
                <div class="court-card-amenities">${c.amenities}</div>
                <div class="court-card-desc">${c.desc}</div>
              </div>
              <div class="badge badge-green court-sport-badge">${state.sport}</div>
            </div>
            <div class="court-price">${c.price} EGP / hr</div>
          </div>
        </div>
      `).join('');

      checkStep2();
    }

    function selectCourt(id) {
      document.querySelectorAll('.court-card-select').forEach(c => c.classList.remove('active'));
      const el = document.getElementById(`courtCard_${id}`);
      if(el) el.classList.add('active');
      state.court = courtsDB.find(c => c.id === id);
      state.basePricePerHour = state.court.price;
      checkStep2();
    }

    function checkStep2() {
      document.getElementById('btnNext2').disabled = !state.court;
    }

    function calculatePrice() {
      if (!state.court) return;
      let total = state.basePricePerHour * (state.duration / 60);

      // Silver discount 5%, Gold 10%, Platinum 15%
      const tierInfo = getUserTier(user.points || 0);
      let discountPct = 0;
      if (tierInfo.name === 'Silver') discountPct = 0.05;
      if (tierInfo.name === 'Gold') discountPct = 0.10;
      if (tierInfo.name === 'Platinum') discountPct = 0.15;

      if (state.promoApplied) discountPct += 0.20; // 20% promo

      if (discountPct > 0) {
        document.getElementById('discountDisplay').style.display = 'inline';
        document.getElementById('discountDisplay').textContent = total;
        total = total * (1 - discountPct);
      } else {
        document.getElementById('discountDisplay').style.display = 'none';
      }

      state.price = Math.round(total);
      document.getElementById('finalPrice').textContent = state.price;
    }

    function applyPromo() {
      const val = document.getElementById('promoCode').value;
      if (val.toUpperCase() === 'PLAY20') {
        state.promoApplied = true;
        calculatePrice();
        showToast('Promo code applied successfully!', 'success');
        document.getElementById('applyPromoBtn').textContent = 'Applied';
        document.getElementById('applyPromoBtn').disabled = true;
        document.getElementById('promoCode').disabled = true;
      } else {
        showToast('Invalid promo code', 'error');
      }
    }

    function renderSummary() {
      document.getElementById('sumSport').innerHTML = state.sport === 'padel' ? '🎾 Padel' : '⚽ Football';

      // Fix date issue
      const parts = state.date.split('-');
      const d = new Date(parts[0], parts[1] - 1, parts[2]); // local date
      document.getElementById('sumDate').textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });

      document.getElementById('sumTime').textContent = `${state.time} (${state.duration} min)`;
      document.getElementById('sumCourt').textContent = state.court.name;

      calculatePrice();
    }

    function proceedToPayment() {
      localStorage.setItem('ehgzly_booking', JSON.stringify(state));
      window.location.href = 'payment.html';
    }


