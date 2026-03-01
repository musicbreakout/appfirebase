/* =========================================
   PayFlow – Full Interactive App Logic
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ========== MODAL & TOAST SYSTEM ========== */
  const overlay = document.getElementById('modal-overlay');
  const modalBody = document.getElementById('modal-body');
  const toastEl = document.getElementById('toast');
  let toastTimer;

  function openModal(html) {
    modalBody.innerHTML = html;
    overlay.classList.add('open');
  }
  function closeModal() { overlay.classList.remove('open'); }
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  function toast(msg, type) {
    toastEl.textContent = msg;
    toastEl.className = 'toast show ' + (type || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.className = 'toast', 2500);
  }

  /* ========== BOTTOM NAV TEMPLATE ========== */
  const navHTML = (activeId) => {
    const items = [
      { id: 'screen-dashboard', icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>', label: 'Home' },
      { id: 'screen-transactions', icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', label: 'Transactions' },
      { id: '__qr__', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="3" height="3"/><line x1="21" y1="14" x2="21" y2="21"/><line x1="14" y1="21" x2="21" y2="21"/>', label: '' },
      { id: 'screen-cards', icon: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>', label: 'Cards' },
      { id: 'screen-profile', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', label: 'Profile' },
    ];
    return items.map(it => {
      if (it.id === '__qr__') return `<button class="nav-item nav-qr" data-screen="screen-payments" aria-label="QR"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg></button>`;
      const cls = it.id === activeId ? 'nav-item active' : 'nav-item';
      return `<button class="${cls}" data-screen="${it.id}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${it.icon}</svg><span>${it.label}</span></button>`;
    }).join('');
  };
  const navMap = { 'nav-dashboard': 'screen-dashboard', 'nav-transactions': 'screen-transactions', 'nav-payments': 'screen-dashboard', 'nav-cards': 'screen-cards', 'nav-analytics': 'screen-dashboard', 'nav-budgets': 'screen-dashboard', 'nav-notif': 'screen-dashboard', 'nav-profile': 'screen-profile' };
  Object.entries(navMap).forEach(([id, active]) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = navHTML(active);
  });

  /* ========== SCREEN NAVIGATION ========== */
  const screens = document.querySelectorAll('.screen');
  let currentScreen = 'screen-onboarding';

  function showScreen(id) {
    if (id === currentScreen) return;
    screens.forEach(s => {
      if (s.classList.contains('active')) { s.classList.remove('active'); s.classList.add('exit-left'); setTimeout(() => s.classList.remove('exit-left'), 400); }
    });
    setTimeout(() => { const t = document.getElementById(id); if (t) { t.classList.add('active'); t.scrollTop = 0; } }, 60);
    currentScreen = id;
    document.querySelectorAll('.bottom-nav .nav-item').forEach(b => { if (!b.classList.contains('nav-qr')) b.classList.toggle('active', b.dataset.screen === id); });
  }

  // Onboarding dots + next
  const onboardingData = [
    { title: 'Easy way to manage<br/>your <span class="text-accent">finances</span>', desc: 'Track your spending, set budgets and reach your financial goals — all in one beautiful app.' },
    { title: 'Instant <span class="text-accent">payments</span><br/>anywhere', desc: 'Send money to friends, split bills, and pay with QR — fast, secure, and free.' },
    { title: 'Smart <span class="text-accent">savings</span><br/>on autopilot', desc: 'Set goals, auto-save from income, and watch your money grow effortlessly.' }
  ];
  let onboardingIdx = 0;
  const btnNext = document.getElementById('btn-onboarding-next');
  const dots = document.querySelectorAll('.dot');
  const obTitle = document.querySelector('.onboarding-title');
  const obDesc = document.querySelector('.onboarding-desc');
  if (btnNext) btnNext.addEventListener('click', () => {
    onboardingIdx++;
    if (onboardingIdx >= onboardingData.length) {
      // Místo přechodu na dashboard ukážeme auth tlačítka
      const authBtns = document.getElementById('auth-buttons');
      if (authBtns) { authBtns.style.display = 'flex'; btnNext.style.display = 'none'; }
      return;
    }
    obTitle.innerHTML = onboardingData[onboardingIdx].title;
    obDesc.textContent = onboardingData[onboardingIdx].desc;
    dots.forEach((d, i) => d.classList.toggle('active', i === onboardingIdx));
    btnNext.textContent = onboardingIdx === onboardingData.length - 1 ? 'Get Started' : 'Next';
  });

  // Delegated nav
  document.addEventListener('click', e => { const b = e.target.closest('[data-screen]'); if (b) showScreen(b.dataset.screen); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-back]'); if (b) showScreen(b.dataset.back); });

  /* ========== FILTER PILL (Transactions) ========== */
  const filterToggle = document.getElementById('filter-toggle');
  const filters = ['Monthly', 'Weekly', 'Daily'];
  let filterIdx = 0;
  if (filterToggle) filterToggle.addEventListener('click', () => { filterIdx = (filterIdx + 1) % filters.length; filterToggle.querySelector('span').textContent = filters[filterIdx]; });

  /* ========== CHART ANIMATION ========== */
  const chartObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('.bar').forEach(b => { const h = b.style.height; b.style.height = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.height = h; })); }); chartObs.unobserve(e.target); } });
  }, { threshold: 0.3 });
  const cc = document.querySelector('.chart-container');
  if (cc) chartObs.observe(cc);

  /* ========== GREETING ========== */
  const greetEl = document.querySelector('.greeting');
  if (greetEl) { const h = new Date().getHours(); greetEl.textContent = h < 12 ? 'Good morning 👋' : h < 18 ? 'Good afternoon ☀️' : 'Good evening 🌙'; }

  /* ========== BALANCE COUNTER ========== */
  let balance = 12480.50;
  const balanceEl = document.querySelector('.balance-amount');
  function renderBalance() {
    const w = Math.floor(balance);
    const c = Math.round((balance - w) * 100).toString().padStart(2, '0');
    if (balanceEl) balanceEl.innerHTML = '$' + w.toLocaleString() + '<span class="balance-cents">.' + c + '</span>';
  }
  if (balanceEl) {
    const dash = document.getElementById('screen-dashboard');
    let start = null;
    function animBal(ts) { if (!start) start = ts; const p = Math.min((ts - start) / 1200, 1); const e = 1 - Math.pow(1 - p, 3); const cur = Math.round(e * Math.floor(balance)); balanceEl.innerHTML = '$' + cur.toLocaleString() + '<span class="balance-cents">.50</span>'; if (p < 1) requestAnimationFrame(animBal); }
    if (dash) new MutationObserver(() => { if (dash.classList.contains('active')) { start = null; requestAnimationFrame(animBal); } }).observe(dash, { attributes: true, attributeFilter: ['class'] });
  }

  /* ========== PROGRESS BAR ANIMATIONS ========== */
  function animateBars(el) { el.querySelectorAll('.limit-fill,.cat-fill,.bo-fill,.bcat-fill,.goal-fill').forEach(b => { const w = b.style.width; b.style.width = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = w; })); }); }
  screens.forEach(s => new MutationObserver(() => { if (s.classList.contains('active')) animateBars(s); }).observe(s, { attributes: true, attributeFilter: ['class'] }));

  /* ========== NOTIF BADGE PULSE ========== */
  const badge = document.querySelector('.notif-badge');
  if (badge) { const st = document.createElement('style'); st.textContent = '@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.4);opacity:.7}}'; document.head.appendChild(st); badge.style.animation = 'pulse 2s ease-in-out infinite'; }

  /* ========== FREEZE CARD ========== */
  const btnFreeze = document.getElementById('btn-freeze');
  if (btnFreeze) {
    let frozen = false;
    btnFreeze.addEventListener('click', () => {
      frozen = !frozen;
      btnFreeze.classList.toggle('frozen', frozen);
      btnFreeze.querySelector('span:last-child').textContent = frozen ? 'Unfreeze' : 'Freeze Card';
      toast(frozen ? '❄️ Card frozen' : '✅ Card unfrozen', frozen ? '' : 'success');
    });
  }

  /* ========== CONNECT CARD BUTTON ========== */
  document.querySelectorAll('.btn-small').forEach(btn => {
    if (btn.textContent.trim() === 'Connect') {
      btn.addEventListener('click', () => openModal(`
        <h3>Connect Your Card</h3>
        <div class="form-group"><label class="form-label">Card Number</label><input class="form-input" placeholder="1234 5678 9012 3456" maxlength="19" id="m-card-num"/></div>
        <div class="form-row"><div class="form-group"><label class="form-label">Expiry</label><input class="form-input" placeholder="MM/YY" maxlength="5" id="m-card-exp"/></div><div class="form-group"><label class="form-label">CVV</label><input class="form-input" placeholder="•••" maxlength="3" type="password" id="m-card-cvv"/></div></div>
        <div class="form-group"><label class="form-label">Cardholder Name</label><input class="form-input" placeholder="Edita Kolator" id="m-card-name"/></div>
        <button class="modal-btn" onclick="document.getElementById('modal-overlay').classList.remove('open');document.querySelector('.toast').textContent='✅ Card connected!';document.querySelector('.toast').className='toast show success';setTimeout(()=>document.querySelector('.toast').className='toast',2500);">Connect Card</button>
      `));
    }
  });

  /* ========== QUICK SEND AVATARS ========== */
  document.querySelectorAll('.quick-send-item').forEach(item => {
    if (item.classList.contains('add-new')) {
      item.addEventListener('click', () => openModal(`
        <h3>Add Contact</h3>
        <div class="form-group"><label class="form-label">Name</label><input class="form-input" placeholder="Contact name" id="m-contact-name"/></div>
        <div class="form-group"><label class="form-label">Phone or Email</label><input class="form-input" placeholder="Email or phone number" id="m-contact-phone"/></div>
        <button class="modal-btn" id="m-add-contact-btn">Add Contact</button>
      `));
    } else {
      item.addEventListener('click', () => {
        const name = item.querySelector('.qs-name').textContent;
        openModal(`
          <h3>Send to ${name}</h3>
          <div class="form-group" style="text-align:center;padding:12px 0;"><input class="form-input form-amount" placeholder="$0.00" id="m-send-amt" type="number" step="0.01"/></div>
          <div class="form-group"><label class="form-label">Note (optional)</label><input class="form-input" placeholder="What's it for?" id="m-send-note"/></div>
          <button class="modal-btn" id="m-send-btn">Send Money</button>
        `);
      });
    }
  });

  /* ========== PAYMENT TYPE BUTTONS ========== */
  document.querySelectorAll('.pay-card-btn').forEach(btn => {
    const label = btn.querySelector('span').textContent.trim();
    btn.addEventListener('click', () => {
      if (label === 'QR Payment') {
        openModal(`<h3>QR Payment</h3><div style="width:160px;height:160px;margin:20px auto;border-radius:18px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(0,0,0,.08);"><svg width="120" height="120" viewBox="0 0 120 120"><rect x="10" y="10" width="30" height="30" rx="4" fill="#1E1E2D"/><rect x="50" y="10" width="10" height="10" fill="#1E1E2D"/><rect x="70" y="10" width="10" height="10" fill="#1E1E2D"/><rect x="80" y="10" width="30" height="30" rx="4" fill="#1E1E2D"/><rect x="10" y="80" width="30" height="30" rx="4" fill="#1E1E2D"/><rect x="15" y="15" width="20" height="20" rx="2" fill="#A8E063"/><rect x="85" y="15" width="20" height="20" rx="2" fill="#A8E063"/><rect x="15" y="85" width="20" height="20" rx="2" fill="#A8E063"/><rect x="50" y="30" width="10" height="10" fill="#1E1E2D"/><rect x="60" y="50" width="10" height="10" fill="#1E1E2D"/><rect x="50" y="60" width="10" height="10" fill="#1E1E2D"/><rect x="80" y="50" width="10" height="10" fill="#1E1E2D"/><rect x="50" y="80" width="10" height="10" fill="#1E1E2D"/><rect x="80" y="80" width="30" height="30" rx="4" fill="none" stroke="#1E1E2D" stroke-width="3"/><rect x="90" y="90" width="10" height="10" fill="#A8E063"/></svg></div><p class="modal-desc" style="text-align:center;">Scan this code or show it to the merchant to make a payment.</p><button class="modal-btn secondary" onclick="document.getElementById('modal-overlay').classList.remove('open')">Close</button>`);
        return;
      }
      if (label === 'Split Bill') {
        openModal(`<h3>Split Bill</h3>
          <div class="form-group" style="text-align:center;padding:8px 0;"><input class="form-input form-amount" placeholder="$0.00" id="m-split-total" type="number" step="0.01"/></div>
          <div class="form-group"><label class="form-label">Split between</label><select class="form-input" id="m-split-ppl"><option>2 people</option><option>3 people</option><option>4 people</option><option>5 people</option></select></div>
          <p class="modal-desc" id="m-split-result" style="text-align:center;font-weight:700;font-size:16px;color:#1E1E2D;"></p>
          <button class="modal-btn" id="m-split-btn">Send Split Request</button>`);
        return;
      }
      if (label === 'Recurring') {
        openModal(`<h3>Recurring Payment</h3>
          <div class="form-group"><label class="form-label">Recipient</label><input class="form-input" placeholder="Name or IBAN" id="m-rec-to"/></div>
          <div class="form-group"><label class="form-label">Amount</label><input class="form-input" placeholder="$0.00" type="number" step="0.01" id="m-rec-amt"/></div>
          <div class="form-row"><div class="form-group"><label class="form-label">Frequency</label><select class="form-input"><option>Monthly</option><option>Weekly</option><option>Bi-weekly</option></select></div><div class="form-group"><label class="form-label">Start Date</label><input class="form-input" type="date"/></div></div>
          <div class="form-group"><label class="form-label">Description</label><input class="form-input" placeholder="e.g. Rent" id="m-rec-desc"/></div>
          <button class="modal-btn" id="m-rec-btn">Set Up Recurring</button>`);
        return;
      }
      if (label === 'Scheduled') {
        openModal(`<h3>Schedule Payment</h3>
          <div class="form-group"><label class="form-label">Recipient</label><input class="form-input" placeholder="Name or IBAN"/></div>
          <div class="form-group"><label class="form-label">Amount</label><input class="form-input" placeholder="$0.00" type="number" step="0.01"/></div>
          <div class="form-group"><label class="form-label">Date & Time</label><input class="form-input" type="datetime-local"/></div>
          <div class="form-group"><label class="form-label">Note</label><input class="form-input" placeholder="Optional note"/></div>
          <button class="modal-btn" id="m-sched-btn">Schedule Payment</button>`);
        return;
      }
      if (label === 'International') {
        openModal(`<h3>International Transfer</h3>
          <div class="form-group"><label class="form-label">Recipient Name</label><input class="form-input" placeholder="Full name"/></div>
          <div class="form-group"><label class="form-label">IBAN / Account</label><input class="form-input" placeholder="IBAN or account number"/></div>
          <div class="form-group"><label class="form-label">SWIFT / BIC</label><input class="form-input" placeholder="SWIFT code"/></div>
          <div class="form-row"><div class="form-group"><label class="form-label">Amount</label><input class="form-input" placeholder="0.00" type="number" step="0.01"/></div><div class="form-group"><label class="form-label">Currency</label><select class="form-input"><option>EUR €</option><option>USD $</option><option>GBP £</option><option>CZK Kč</option></select></div></div>
          <p class="modal-desc">Exchange rate: 1 USD = 0.92 EUR · Fee: $4.99</p>
          <button class="modal-btn" id="m-intl-btn">Send Transfer</button>`);
        return;
      }
      // Default: Instant Transfer, Bank Transfer, Request
      const isRequest = label === 'Request';
      openModal(`<h3>${label}</h3>
        <div class="form-group"><label class="form-label">${isRequest ? 'Request From' : 'Recipient'}</label><input class="form-input" placeholder="${isRequest ? 'Name or email' : 'Name, IBAN or phone'}" id="m-pay-to"/></div>
        <div class="form-group" style="text-align:center;padding:8px 0;"><input class="form-input form-amount" placeholder="$0.00" type="number" step="0.01" id="m-pay-amt"/></div>
        <div class="form-group"><label class="form-label">Note</label><input class="form-input" placeholder="What's it for?" id="m-pay-note"/></div>
        <button class="modal-btn" id="m-pay-btn">${isRequest ? 'Request Money' : 'Send'}</button>`);
    });
  });

  /* ========== CARD CONTROLS (Set Limits, PIN) ========== */
  document.querySelectorAll('.ctrl-btn').forEach(btn => {
    const label = btn.querySelector('span:last-child').textContent.trim();
    if (label === 'Set Limits') {
      btn.addEventListener('click', () => openModal(`<h3>Spending Limits</h3>
        <div class="form-group"><label class="form-label">Daily Limit</label><input type="range" class="form-range" min="100" max="5000" value="1000" id="m-lim-daily" oninput="document.getElementById('m-lim-daily-v').textContent='$'+this.value"/><div class="range-labels"><span>$100</span><span id="m-lim-daily-v">$1,000</span><span>$5,000</span></div></div>
        <div class="form-group"><label class="form-label">Online Limit</label><input type="range" class="form-range" min="50" max="2000" value="500" id="m-lim-online" oninput="document.getElementById('m-lim-online-v').textContent='$'+this.value"/><div class="range-labels"><span>$50</span><span id="m-lim-online-v">$500</span><span>$2,000</span></div></div>
        <div class="form-group"><label class="form-label">Abroad Limit</label><input type="range" class="form-range" min="0" max="2000" value="500" id="m-lim-abroad" oninput="document.getElementById('m-lim-abroad-v').textContent='$'+this.value"/><div class="range-labels"><span>$0</span><span id="m-lim-abroad-v">$500</span><span>$2,000</span></div></div>
        <button class="modal-btn" id="m-lim-btn">Save Limits</button>`));
    }
    if (label === 'PIN') {
      btn.addEventListener('click', () => openModal(`<h3>Change PIN</h3>
        <div class="form-group"><label class="form-label">Current PIN</label><input class="form-input" type="password" maxlength="4" placeholder="••••" id="m-pin-old"/></div>
        <div class="form-group"><label class="form-label">New PIN</label><input class="form-input" type="password" maxlength="4" placeholder="••••" id="m-pin-new"/></div>
        <div class="form-group"><label class="form-label">Confirm New PIN</label><input class="form-input" type="password" maxlength="4" placeholder="••••" id="m-pin-conf"/></div>
        <button class="modal-btn" id="m-pin-btn">Update PIN</button>`));
    }
  });

  /* ========== CREATE VIRTUAL CARD ========== */
  document.querySelectorAll('.see-all').forEach(link => {
    if (link.textContent.trim() === '+ Create') {
      link.addEventListener('click', e => {
        e.preventDefault(); openModal(`<h3>Create Virtual Card</h3>
        <div class="form-group"><label class="form-label">Purpose</label><select class="form-input" id="m-vc-purpose"><option>Online Shopping</option><option>Subscription</option><option>Travel</option><option>Other</option></select></div>
        <div class="form-group"><label class="form-label">Spending Limit</label><input class="form-input" placeholder="$500" type="number" id="m-vc-limit"/></div>
        <div class="modal-check"><input type="checkbox" id="m-vc-single" checked/><label for="m-vc-single">Single use (expires after one transaction)</label></div>
        <button class="modal-btn" id="m-vc-btn">Create Card</button>`);
      });
    }
  });

  /* ========== EXPORT REPORT ========== */
  const btnExport = document.getElementById('btn-export');
  if (btnExport) btnExport.addEventListener('click', () => toast('📄 Monthly report exported as PDF!', 'success'));

  /* ========== BUDGET: EDIT CATEGORY LIMITS ========== */
  document.querySelectorAll('.see-all').forEach(link => {
    if (link.textContent.trim() === 'Edit') {
      link.addEventListener('click', e => {
        e.preventDefault(); openModal(`<h3>Edit Category Limits</h3>
        <div class="form-group"><label class="form-label">🛍️ Shopping</label><input class="form-input" type="number" value="1000" id="m-bl-shop"/></div>
        <div class="form-group"><label class="form-label">🍔 Food & Drink</label><input class="form-input" type="number" value="600" id="m-bl-food"/></div>
        <div class="form-group"><label class="form-label">🎬 Entertainment</label><input class="form-input" type="number" value="400" id="m-bl-fun"/></div>
        <div class="form-group"><label class="form-label">🏠 Housing</label><input class="form-input" type="number" value="1500" id="m-bl-house"/></div>
        <button class="modal-btn" id="m-bl-btn">Save Limits</button>`);
      });
    }
  });

  /* ========== BUDGET: ADD GOAL ========== */
  document.querySelectorAll('.see-all').forEach(link => {
    if (link.textContent.trim() === '+ Add') {
      link.addEventListener('click', e => {
        e.preventDefault(); openModal(`<h3>New Savings Goal</h3>
        <div class="form-group"><label class="form-label">Goal Name</label><input class="form-input" placeholder="e.g. New Car" id="m-goal-name"/></div>
        <div class="form-group"><label class="form-label">Target Amount</label><input class="form-input" placeholder="$0" type="number" id="m-goal-target"/></div>
        <div class="form-group"><label class="form-label">Emoji</label><input class="form-input" placeholder="🎯" maxlength="2" id="m-goal-emoji"/></div>
        <div class="form-group"><label class="form-label">Monthly Contribution</label><input class="form-input" placeholder="$100" type="number" id="m-goal-monthly"/></div>
        <button class="modal-btn" id="m-goal-btn">Create Goal</button>`);
      });
    }
  });

  /* ========== SEE ALL LINKS ========== */
  document.querySelectorAll('.see-all').forEach(link => {
    const text = link.textContent.trim();
    if (['See all', 'Feb 2026'].includes(text)) {
      link.addEventListener('click', e => {
        e.preventDefault();
        const section = link.closest('.section-header')?.querySelector('h3')?.textContent || '';
        if (section === 'Quick Send') { showScreen('screen-payments'); }
        else if (section === 'Recent') { showScreen('screen-transactions'); }
        else if (section === 'Recent Transfers') { showScreen('screen-transactions'); }
        else if (section === 'By Category') { showScreen('screen-analytics'); }
        else { toast('📋 Full list view', ''); }
      });
    }
  });

  /* ========== TRANSACTION ITEMS (click for details) ========== */
  document.querySelectorAll('.transaction-item').forEach(item => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => {
      const name = item.querySelector('.tx-name')?.textContent || '';
      const date = item.querySelector('.tx-date')?.textContent || '';
      const amt = item.querySelector('.tx-amount')?.textContent || '';
      const isIncome = item.querySelector('.tx-amount')?.classList.contains('income');
      openModal(`<h3>Transaction Details</h3>
        <div style="text-align:center;padding:16px 0;">
          <p style="font-size:32px;font-weight:800;color:${isIncome ? '#4CAF50' : '#1E1E2D'}">${amt}</p>
          <p style="font-size:16px;font-weight:600;margin-top:8px;">${name}</p>
          <p style="font-size:13px;color:#9E9EB0;margin-top:4px;">${date}</p>
        </div>
        <div style="background:#fff;border-radius:18px;padding:16px;margin-bottom:16px;box-shadow:0 2px 10px rgba(0,0,0,.04);">
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;"><span style="color:#9E9EB0;font-size:13px;">Status</span><span style="font-weight:600;font-size:13px;color:#4CAF50;">Completed</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:10px;"><span style="color:#9E9EB0;font-size:13px;">Category</span><span style="font-weight:600;font-size:13px;">${date.split('·')[1]?.trim() || 'General'}</span></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:#9E9EB0;font-size:13px;">Reference</span><span style="font-weight:600;font-size:13px;">PF-${Math.random().toString(36).substring(2, 8).toUpperCase()}</span></div>
        </div>
        <button class="modal-btn secondary" onclick="document.getElementById('modal-overlay').classList.remove('open')">Close</button>`);
    });
  });

  /* ========== NOTIFICATIONS (dismiss on click) ========== */
  document.querySelectorAll('.notif-item').forEach(item => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => {
      item.classList.remove('unread');
      item.classList.add('dismissed');
      const title = item.querySelector('.notif-title')?.textContent || '';
      toast(`✓ "${title}" dismissed`, '');
    });
  });

  /* ========== PROFILE: CLICKABLE SETTINGS ========== */
  document.querySelectorAll('.setting-item.clickable').forEach(item => {
    const label = item.querySelector('span')?.textContent.trim() || '';
    item.addEventListener('click', () => {
      if (label.includes('Login History')) {
        openModal(`<h3>Login History</h3>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div style="background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 6px rgba(0,0,0,.04);"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong style="font-size:13px;">Chrome · Windows</strong><span style="font-size:11px;color:#4CAF50;">Current</span></div><span style="font-size:11px;color:#9E9EB0;">Prague, CZ · Today, 9:15 AM</span></div>
            <div style="background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 6px rgba(0,0,0,.04);"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong style="font-size:13px;">Safari · iPhone</strong><span style="font-size:11px;color:#9E9EB0;">Active</span></div><span style="font-size:11px;color:#9E9EB0;">Prague, CZ · Yesterday, 6:42 PM</span></div>
            <div style="background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 6px rgba(0,0,0,.04);"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong style="font-size:13px;">Firefox · MacOS</strong><span style="font-size:11px;color:#E8405E;">Suspicious</span></div><span style="font-size:11px;color:#9E9EB0;">Berlin, DE · Feb 20, 11:30 PM</span></div>
          </div>
          <button class="modal-btn secondary" onclick="document.getElementById('modal-overlay').classList.remove('open')">Close</button>`);
      } else if (label.includes('Block Account')) {
        openModal(`<h3>Block Account</h3><p class="modal-desc">This will immediately block all cards and freeze your account. You can unblock it later by contacting support.</p><button class="modal-btn danger" id="m-block-btn">Block My Account</button><button class="modal-btn secondary" onclick="document.getElementById('modal-overlay').classList.remove('open')">Cancel</button>`);
      } else if (label.includes('Shared Account')) {
        openModal(`<h3>Shared Account</h3><p class="modal-desc">Invite a partner or family member to share this account. Both will have full access to balances and transactions.</p><div class="form-group"><label class="form-label">Partner's Email</label><input class="form-input" placeholder="partner@email.com" id="m-shared-email"/></div><button class="modal-btn" id="m-shared-btn">Send Invitation</button>`);
      } else if (label.includes('Joint Budget')) {
        openModal(`<h3>Joint Budget</h3><p class="modal-desc">Set up a shared monthly budget with your partner. Both can contribute and track spending together.</p><div class="form-group"><label class="form-label">Monthly Budget</label><input class="form-input" type="number" placeholder="$3,000" id="m-joint-amt"/></div><button class="modal-btn" id="m-joint-btn">Create Joint Budget</button>`);
      } else if (label.includes('Settlement')) {
        openModal(`<h3>Settlement History</h3>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="background:#fff;border-radius:14px;padding:14px;box-shadow:0 1px 6px rgba(0,0,0,.04);display:flex;justify-content:space-between;align-items:center;"><div><strong style="font-size:13px;">Anna → You</strong><br/><span style="font-size:11px;color:#9E9EB0;">Split Bill · Feb 3</span></div><span style="color:#4CAF50;font-weight:700;">+$45.00</span></div>
            <div style="background:#fff;border-radius:14px;padding:14px;box-shadow:0 1px 6px rgba(0,0,0,.04);display:flex;justify-content:space-between;align-items:center;"><div><strong style="font-size:13px;">You → Martin</strong><br/><span style="font-size:11px;color:#9E9EB0;">Dinner · Jan 28</span></div><span style="font-weight:700;">-$32.50</span></div>
            <div style="background:#fff;border-radius:14px;padding:14px;box-shadow:0 1px 6px rgba(0,0,0,.04);display:flex;justify-content:space-between;align-items:center;"><div><strong style="font-size:13px;">Julia → You</strong><br/><span style="font-size:11px;color:#9E9EB0;">Rent Split · Jan 1</span></div><span style="color:#4CAF50;font-weight:700;">+$600.00</span></div>
          </div>
          <button class="modal-btn secondary" onclick="document.getElementById('modal-overlay').classList.remove('open')">Close</button>`);
      } else if (label.includes('Invite')) {
        openModal(`<h3>Invite Friends</h3><p class="modal-desc">Share your referral link and both you and your friend get $10 bonus when they sign up!</p><div class="form-group"><label class="form-label">Your Referral Link</label><input class="form-input" value="https://payflow.app/ref/edita42" readonly id="m-ref-link"/></div><button class="modal-btn" id="m-copy-btn">Copy Link</button>`);
      } else if (label.includes('External Banks')) {
        openModal(`<h3>External Banks</h3><p class="modal-desc">Connect your other bank accounts to see all balances in one place.</p><div class="form-group"><label class="form-label">Bank Name</label><select class="form-input"><option>Choose bank...</option><option>Revolut</option><option>N26</option><option>Wise</option><option>Česká spořitelna</option><option>Komerční banka</option></select></div><button class="modal-btn" id="m-bank-btn">Connect Bank</button>`);
      } else if (label.includes('Investment')) {
        openModal(`<h3>Investment Account</h3><p class="modal-desc">Link your investment portfolio to track your total net worth.</p><div class="form-group"><label class="form-label">Provider</label><select class="form-input"><option>Choose provider...</option><option>Degiro</option><option>Trading 212</option><option>Interactive Brokers</option><option>eToro</option></select></div><button class="modal-btn" id="m-invest-btn">Connect</button>`);
      } else if (label.includes('API')) {
        openModal(`<h3>API Access</h3><p class="modal-desc">Generate an API key to connect PayFlow to your accounting software.</p><div class="form-group"><label class="form-label">Your API Key</label><input class="form-input" value="pk_live_4f8d...a2b7" readonly id="m-api-key"/></div><div class="form-group"><label class="form-label">Webhook URL</label><input class="form-input" placeholder="https://your-app.com/webhook" id="m-webhook"/></div><button class="modal-btn" id="m-api-btn">Regenerate Key</button>`);
      }
    });
  });

  /* ========== LOG OUT ========== */
  document.querySelector('.btn-logout')?.addEventListener('click', () => {
    openModal(`<h3>Odhlásit se</h3><p class="modal-desc">Opravdu se chcete odhlásit z PayFlow?</p><button class="modal-btn danger" id="m-logout-yes">Ano, odhlásit</button><button class="modal-btn secondary" onclick="document.getElementById('modal-overlay').classList.remove('open')">Zrušit</button>`);
  });

  /* ========== DELEGATED MODAL BUTTON HANDLERS ========== */
  document.addEventListener('click', e => {
    const id = e.target.id;
    if (!id || !id.startsWith('m-')) return;

    switch (id) {
      case 'm-send-btn': {
        const a = document.getElementById('m-send-amt')?.value;
        if (!a || parseFloat(a) <= 0) { toast('Enter an amount', 'error'); return; }
        balance -= parseFloat(a); closeModal(); renderBalance(); toast(`✅ $${parseFloat(a).toFixed(2)} sent!`, 'success'); break;
      }
      case 'm-add-contact-btn': {
        const n = document.getElementById('m-contact-name')?.value;
        if (!n) { toast('Enter a name', 'error'); return; }
        closeModal(); toast(`✅ ${n} added to contacts`, 'success'); break;
      }
      case 'm-pay-btn': {
        const a = document.getElementById('m-pay-amt')?.value;
        if (!a || parseFloat(a) <= 0) { toast('Enter an amount', 'error'); return; }
        balance -= parseFloat(a); closeModal(); renderBalance(); toast(`✅ $${parseFloat(a).toFixed(2)} sent!`, 'success'); break;
      }
      case 'm-split-btn': {
        const t = document.getElementById('m-split-total')?.value;
        if (!t || parseFloat(t) <= 0) { toast('Enter total amount', 'error'); return; }
        closeModal(); toast('✅ Split request sent!', 'success'); break;
      }
      case 'm-rec-btn': closeModal(); toast('✅ Recurring payment set up!', 'success'); break;
      case 'm-sched-btn': closeModal(); toast('✅ Payment scheduled!', 'success'); break;
      case 'm-intl-btn': {
        const a = document.getElementById('m-pay-amt')?.value || '0';
        closeModal(); toast('✅ International transfer initiated!', 'success'); break;
      }
      case 'm-lim-btn': {
        const d = document.getElementById('m-lim-daily')?.value || 1000;
        const o = document.getElementById('m-lim-online')?.value || 500;
        const a = document.getElementById('m-lim-abroad')?.value || 500;
        const limitRows = document.querySelectorAll('.limit-row');
        if (limitRows[0]) { limitRows[0].querySelector('.limit-fill').style.width = '0%'; limitRows[0].querySelector('.limit-val').textContent = `$450 / $${parseInt(d).toLocaleString()}`; }
        if (limitRows[1]) { limitRows[1].querySelector('.limit-fill').style.width = '0%'; limitRows[1].querySelector('.limit-val').textContent = `$150 / $${parseInt(o).toLocaleString()}`; }
        if (limitRows[2]) { limitRows[2].querySelector('.limit-fill').style.width = '0%'; limitRows[2].querySelector('.limit-val').textContent = `$50 / $${parseInt(a).toLocaleString()}`; }
        closeModal(); toast('✅ Limits updated!', 'success');
        setTimeout(() => animateBars(document.getElementById('screen-cards')), 100);
        break;
      }
      case 'm-pin-btn': {
        const n = document.getElementById('m-pin-new')?.value;
        const c = document.getElementById('m-pin-conf')?.value;
        if (!n || n.length < 4) { toast('Enter a 4-digit PIN', 'error'); return; }
        if (n !== c) { toast('PINs do not match', 'error'); return; }
        closeModal(); toast('✅ PIN updated!', 'success'); break;
      }
      case 'm-vc-btn': closeModal(); toast('✅ Virtual card created!', 'success'); break;
      case 'm-bl-btn': closeModal(); toast('✅ Category limits saved!', 'success'); break;
      case 'm-goal-btn': {
        const n = document.getElementById('m-goal-name')?.value;
        if (!n) { toast('Enter a goal name', 'error'); return; }
        closeModal(); toast(`✅ Goal "${n}" created!`, 'success'); break;
      }
      case 'm-block-btn': closeModal(); toast('🚫 Account blocked! Contact support to unblock.', 'error'); break;
      case 'm-shared-btn': closeModal(); toast('✅ Invitation sent!', 'success'); break;
      case 'm-joint-btn': closeModal(); toast('✅ Joint budget created!', 'success'); break;
      case 'm-copy-btn': {
        const link = document.getElementById('m-ref-link');
        if (link) { navigator.clipboard?.writeText(link.value).catch(() => { }); }
        closeModal(); toast('📋 Link copied!', 'success'); break;
      }
      case 'm-bank-btn': closeModal(); toast('✅ Bank connected!', 'success'); break;
      case 'm-invest-btn': closeModal(); toast('✅ Investment account linked!', 'success'); break;
      case 'm-api-btn': closeModal(); toast('🔑 New API key generated!', 'success'); break;

      /* ===== FIREBASE AUTH MODAL HANDLERS ===== */
      case 'm-logout-yes': {
        closeModal();
        if (window.fbLogout) {
          window.fbLogout().then(() => {
            toast('👋 Odhlášeno', '');
          }).catch(err => toast('Chyba: ' + err.message, 'error'));
        } else {
          showScreen('screen-onboarding');
          toast('👋 Odhlášeno', '');
        }
        break;
      }
      case 'm-register-btn': {
        const email = document.getElementById('m-auth-email')?.value;
        const pass = document.getElementById('m-auth-pass')?.value;
        if (!email || !pass) { toast('Vyplňte e-mail a heslo', 'error'); return; }
        if (pass.length < 6) { toast('Heslo musí mít min. 6 znaků', 'error'); return; }
        window.fbRegister(email, pass)
          .then(() => { closeModal(); toast('✅ Registrace úspěšná!', 'success'); })
          .catch(err => {
            let msg = err.message;
            if (err.code === 'auth/email-already-in-use') msg = 'Tento e-mail je již registrován';
            if (err.code === 'auth/invalid-email') msg = 'Neplatný e-mail';
            toast(msg, 'error');
          });
        break;
      }
      case 'm-login-btn': {
        const email = document.getElementById('m-auth-email')?.value;
        const pass = document.getElementById('m-auth-pass')?.value;
        if (!email || !pass) { toast('Vyplňte e-mail a heslo', 'error'); return; }
        window.fbLogin(email, pass)
          .then(() => { closeModal(); toast('✅ Přihlášení úspěšné!', 'success'); })
          .catch(err => {
            let msg = err.message;
            if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') msg = 'Špatné heslo';
            if (err.code === 'auth/user-not-found') msg = 'Uživatel nenalezen';
            if (err.code === 'auth/invalid-email') msg = 'Neplatný e-mail';
            toast(msg, 'error');
          });
        break;
      }
      case 'm-addnote-btn': {
        const text = document.getElementById('m-note-text')?.value;
        if (!text || !text.trim()) { toast('Napište poznámku', 'error'); return; }
        window.fbAddNote(text.trim())
          .then(() => { closeModal(); toast('✅ Poznámka uložena!', 'success'); })
          .catch(err => toast('Chyba: ' + err.message, 'error'));
        break;
      }
    }
  });

  /* ========== SPLIT BILL LIVE CALCULATION ========== */
  document.addEventListener('input', e => {
    if (e.target.id === 'm-split-total' || e.target.id === 'm-split-ppl') {
      const total = parseFloat(document.getElementById('m-split-total')?.value || 0);
      const ppl = parseInt(document.getElementById('m-split-ppl')?.value) || 2;
      const result = document.getElementById('m-split-result');
      if (result && total > 0) result.textContent = `Each person pays $${(total / ppl).toFixed(2)}`;
    }
  });

  /* ===========================================================
     FIREBASE AUTH + FIRESTORE NOTES INTEGRATION
     =========================================================== */

  let notesUnsubscribe = null; // Firestore listener cleanup

  // Počkáme než se Firebase SDK načte přes module script
  function waitForFirebase(cb) {
    if (window.fbOnAuthStateChanged) { cb(); return; }
    const iv = setInterval(() => {
      if (window.fbOnAuthStateChanged) { clearInterval(iv); cb(); }
    }, 100);
  }

  // === AUTH modals ===
  function openLoginModal() {
    openModal(`
      <h3>Přihlášení</h3>
      <div class="form-group"><label class="form-label">E-mail</label><input class="form-input" type="email" placeholder="vas@email.cz" id="m-auth-email"/></div>
      <div class="form-group"><label class="form-label">Heslo</label><input class="form-input" type="password" placeholder="••••••" id="m-auth-pass"/></div>
      <button class="modal-btn" id="m-login-btn">Přihlásit se</button>
      <p style="text-align:center;margin-top:12px;font-size:13px;color:#9E9EB0;">Nemáte účet? <a href="#" id="link-to-register" style="color:#7CB342;font-weight:600;">Registrovat se</a></p>
    `);
  }

  function openRegisterModal() {
    openModal(`
      <h3>Registrace</h3>
      <div class="form-group"><label class="form-label">E-mail</label><input class="form-input" type="email" placeholder="vas@email.cz" id="m-auth-email"/></div>
      <div class="form-group"><label class="form-label">Heslo (min. 6 znaků)</label><input class="form-input" type="password" placeholder="••••••" id="m-auth-pass"/></div>
      <button class="modal-btn" id="m-register-btn">Vytvořit účet</button>
      <p style="text-align:center;margin-top:12px;font-size:13px;color:#9E9EB0;">Máte účet? <a href="#" id="link-to-login" style="color:#7CB342;font-weight:600;">Přihlásit se</a></p>
    `);
  }

  // Přepínání mezi login/register v modalu
  document.addEventListener('click', e => {
    if (e.target.id === 'link-to-register') { e.preventDefault(); openRegisterModal(); }
    if (e.target.id === 'link-to-login') { e.preventDefault(); openLoginModal(); }
  });

  // === Notes UI ===
  function openAddNoteModal() {
    openModal(`
      <h3>Nová poznámka</h3>
      <div class="form-group"><label class="form-label">Text poznámky</label><textarea class="form-input" rows="4" placeholder="Napište svou poznámku…" id="m-note-text" style="resize:vertical;min-height:80px;font-family:inherit;"></textarea></div>
      <button class="modal-btn" id="m-addnote-btn">Uložit poznámku</button>
    `);
  }

  function renderNotes(notes) {
    const container = document.getElementById('notes-list');
    if (!container) return;
    if (notes.length === 0) {
      container.innerHTML = '<p style="text-align:center;color:#9E9EB0;font-size:13px;padding:20px 0;">Zatím nemáte žádné poznámky.</p>';
      return;
    }
    container.innerHTML = notes.map(n => {
      const date = n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString('cs-CZ') : '';
      return `<div class="transaction-item" style="cursor:default;">
        <div class="tx-icon" style="background:#E8F9D4;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7CB342" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
        <div class="tx-info"><span class="tx-name" style="word-break:break-word;">${n.text}</span><span class="tx-date">${date}</span></div>
        <button class="icon-btn note-delete-btn" data-note-id="${n.id}" aria-label="Smazat" style="width:36px;height:36px;background:#FCE4EC;flex-shrink:0;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E91E63" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      </div>`;
    }).join('');
  }

  // Mazání poznámky – delegated
  document.addEventListener('click', e => {
    const btn = e.target.closest('.note-delete-btn');
    if (!btn) return;
    const noteId = btn.dataset.noteId;
    if (!noteId) return;
    window.fbDeleteNote(noteId)
      .then(() => toast('🗑️ Poznámka smazána', 'success'))
      .catch(err => toast('Chyba: ' + err.message, 'error'));
  });

  // === NOTES SECTION – vložená do profilu ===
  function injectNotesSection() {
    const profileScreen = document.getElementById('screen-profile');
    if (!profileScreen || document.getElementById('notes-section')) return;
    // Vlož před .btn-logout
    const logoutBtn = profileScreen.querySelector('.btn-logout');
    const section = document.createElement('div');
    section.id = 'notes-section';
    section.innerHTML = `
      <div class="section-header"><h3>📝 Moje poznámky</h3><a href="#" class="see-all" id="btn-add-note">+ Přidat</a></div>
      <div id="notes-list" style="padding:0 24px 16px;"></div>
    `;
    if (logoutBtn) {
      logoutBtn.parentNode.insertBefore(section, logoutBtn);
    } else {
      profileScreen.appendChild(section);
    }
    // Button pro přidání poznámky
    document.getElementById('btn-add-note')?.addEventListener('click', e => {
      e.preventDefault();
      openAddNoteModal();
    });
  }

  // === AUTH STATE – hlavní logika ===
  waitForFirebase(() => {
    window.fbOnAuthStateChanged(user => {
      // Vyčistit starý notes listener
      if (notesUnsubscribe) { notesUnsubscribe(); notesUnsubscribe = null; }

      if (user) {
        // === PŘIHLÁŠEN ===
        // Přepnout na dashboard
        showScreen('screen-dashboard');

        // Aktualizovat jméno/email v profilu
        const profileEmail = document.querySelector('.profile-email');
        if (profileEmail) profileEmail.textContent = user.email;
        const userName = document.querySelector('.user-name');
        if (userName) userName.textContent = user.email.split('@')[0];
        const profileName = document.querySelector('.profile-card h3');
        if (profileName) profileName.textContent = user.email.split('@')[0];
        const avatar = document.getElementById('dash-avatar');
        if (avatar) avatar.textContent = user.email.charAt(0).toUpperCase();
        const lgAvatar = document.querySelector('.avatar.lg');
        if (lgAvatar) lgAvatar.textContent = user.email.charAt(0).toUpperCase();

        // Inject notes section a spustit listener
        injectNotesSection();
        notesUnsubscribe = window.fbListenNotes(user.uid, renderNotes);

      } else {
        // === ODHLÁŠEN ===
        showScreen('screen-onboarding');
        onboardingIdx = 0;
        if (obTitle) obTitle.innerHTML = onboardingData[0].title;
        if (obDesc) obDesc.textContent = onboardingData[0].desc;
        dots.forEach((d, i) => d.classList.toggle('active', i === 0));
        if (btnNext) { btnNext.textContent = 'Next'; btnNext.style.display = ''; }
        const authBtns = document.getElementById('auth-buttons');
        if (authBtns) authBtns.style.display = 'none';

        // Vyčistit notes list
        const notesList = document.getElementById('notes-list');
        if (notesList) notesList.innerHTML = '';
      }
    });

    // === Onboarding "Next" button přepíšeme – po posledním slide ukážeme login ===
    const origNextHandler = btnNext?.onclick;
    if (btnNext) {
      // Přidáme auth-aware tlačítka do onboardingu
      const obContent = document.querySelector('.onboarding-content');
      if (obContent && !document.getElementById('auth-buttons')) {
        const authDiv = document.createElement('div');
        authDiv.id = 'auth-buttons';
        authDiv.style.cssText = 'display:none;width:100%;max-width:320px;gap:12px;flex-direction:column;';
        authDiv.innerHTML = `
          <button class="btn-primary" id="btn-show-login" style="margin-bottom:10px;">Přihlásit se</button>
          <button class="btn-primary" id="btn-show-register" style="background:linear-gradient(135deg,#1E1E2D,#3A3A55);box-shadow:0 8px 28px rgba(30,30,45,.25);">Vytvořit účet</button>
        `;
        obContent.appendChild(authDiv);

        document.addEventListener('click', e => {
          if (e.target.id === 'btn-show-login') openLoginModal();
          if (e.target.id === 'btn-show-register') openRegisterModal();
        });
      }

      // Override: po posledním onboarding slide ukáž auth tlačítka
      const originalClickHandler = btnNext.onclick;
      btnNext.addEventListener('click', () => {
        if (onboardingIdx >= onboardingData.length) {
          // Zobrazit auth tlačítka místo přechodu na dashboard
          const authBtns = document.getElementById('auth-buttons');
          if (authBtns) authBtns.style.display = 'flex';
          btnNext.style.display = 'none';
        }
      }, true);
    }
  });
});
