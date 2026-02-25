/* =========================================
   PayFlow – App Logic
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---------- Screen navigation ----------
  const screens = document.querySelectorAll('.screen');

  function showScreen(id) {
    screens.forEach(s => {
      if (s.classList.contains('active')) {
        s.classList.remove('active');
        s.classList.add('exit-left');
        // Clean up after transition
        setTimeout(() => s.classList.remove('exit-left'), 400);
      }
    });
    // Small delay so exit animation plays first
    setTimeout(() => {
      const target = document.getElementById(id);
      if (target) target.classList.add('active');
    }, 60);

    // Update bottom-nav highlights
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active',
        btn.dataset.screen === id && !btn.classList.contains('nav-qr')
      );
    });
  }

  // Onboarding → Dashboard
  const btnNext = document.getElementById('btn-onboarding-next');
  if (btnNext) {
    btnNext.addEventListener('click', () => showScreen('screen-dashboard'));
  }

  // Bottom nav buttons
  document.querySelectorAll('.nav-item[data-screen]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.screen;
      if (target) showScreen(target);
    });
  });

  // Back button on Transactions
  const btnBack = document.getElementById('btn-back-trans');
  if (btnBack) {
    btnBack.addEventListener('click', () => showScreen('screen-dashboard'));
  }

  // ---------- Filter pill toggle (demo) ----------
  const filterToggle = document.getElementById('filter-toggle');
  const filters = ['Monthly', 'Weekly', 'Daily'];
  let filterIdx = 0;
  if (filterToggle) {
    filterToggle.addEventListener('click', () => {
      filterIdx = (filterIdx + 1) % filters.length;
      filterToggle.querySelector('span').textContent = filters[filterIdx];
    });
  }

  // ---------- Bar chart entrance animation ----------
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.bar').forEach(bar => {
          const h = bar.style.height;
          bar.style.height = '0%';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              bar.style.height = h;
            });
          });
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const chartContainer = document.querySelector('.chart-container');
  if (chartContainer) observer.observe(chartContainer);

  // ---------- Greeting based on time ----------
  const greetingEl = document.querySelector('.greeting');
  if (greetingEl) {
    const hour = new Date().getHours();
    if (hour < 12) greetingEl.textContent = 'Good morning 👋';
    else if (hour < 18) greetingEl.textContent = 'Good afternoon ☀️';
    else greetingEl.textContent = 'Good evening 🌙';
  }

  // ---------- Balance counter animation ----------
  const balanceEl = document.querySelector('.balance-amount');
  if (balanceEl) {
    const target = 12480;
    const duration = 1200;
    let start = null;
    function animateBalance(timestamp) {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.round(eased * target);
      balanceEl.innerHTML = '$' + current.toLocaleString() + '<span class="balance-cents">.50</span>';
      if (progress < 1) requestAnimationFrame(animateBalance);
    }
    // Start animation when dashboard becomes visible
    const dashObserver = new MutationObserver(() => {
      const dash = document.getElementById('screen-dashboard');
      if (dash && dash.classList.contains('active')) {
        start = null;
        requestAnimationFrame(animateBalance);
      }
    });
    dashObserver.observe(document.getElementById('screen-dashboard'), {
      attributes: true, attributeFilter: ['class']
    });
  }

  // ---------- Notification badge pulse ----------
  const badge = document.querySelector('.notif-badge');
  if (badge) {
    badge.style.animation = 'pulse 2s ease-in-out infinite';
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.4); opacity: .7; }
      }
    `;
    document.head.appendChild(style);
  }
});
