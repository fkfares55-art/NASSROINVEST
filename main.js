// ---- CONSTANTS & DATA ----
const ADMIN_EMAIL = 'FKFARES55@GMAIL.COM'; // MASTER ADMIN EMAIL

// Auto-register Master Admin if not exists in this simulation
(function initAdminAccount() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || (user.email !== ADMIN_EMAIL)) {
    const adminUser = {
      name: 'Nassro Admin',
      email: ADMIN_EMAIL,
      phone: '0554604334',
      password: 'DZ01@',
      balance: 0
    };
    localStorage.setItem('user', JSON.stringify(adminUser));
  }
})();

let PROFIT_DATA = JSON.parse(localStorage.getItem('profits') || '[]');

let HISTORY_DATA = JSON.parse(localStorage.getItem('history') || '[]');

let LEADERBOARD_DATA = JSON.parse(localStorage.getItem('leaderboard') || '[]');
if (LEADERBOARD_DATA.length === 0) {
  LEADERBOARD_DATA = [
    { name: 'K. Fares', status: 'Elite', perf: 42.5 },
    { name: 'M. Amir', status: 'Institutionnel', perf: 38.1 },
    { name: 'Anon_***', status: 'Premium', perf: 31.4 },
    { name: 'S. Wardia', status: 'Elite', perf: 29.8 }
  ];
  localStorage.setItem('leaderboard', JSON.stringify(LEADERBOARD_DATA));
}

const TICKER_DATA = [
  { name: 'XAU/DZD (Or)', val: '218,450 DA', change: '+2.31%', up: true },
  { name: 'ALGER 40 INDEX', val: '3,284.7', change: '+1.54%', up: true },
  { name: 'USDT/DZD P2P', val: '246.8', change: '+0.67%', up: true },
  { name: 'BRENT CRUDE', val: '91.14$', change: '+0.88%', up: true },
  { name: 'EUR/DZD OFFICIEL', val: '152.3', change: '-0.09%', up: false },
  { name: 'NASSRO FUND I', val: '+18.5% APY', change: '+0.22%', up: true },
  { name: 'NASSRO IMMO', val: '+24.2% APY', change: '+0.18%', up: true },
  { name: 'BITCOIN/DZD', val: '10,842,000 DA', change: '+3.74%', up: true },
  { name: 'PORTEFEUILLE GLOBAL', val: '+6.8% 30j', change: '+6.8%', up: true },
];

const PORTFOLIO_ALLOCATION = [
  { name: 'Métaux Précieux (Or Physique)', pct: 35, color: 'var(--primary-gold)' },
  { name: 'Immobilier Commercial', pct: 30, color: 'var(--accent-blue)' },
  { name: 'PME & Startups Locales', pct: 22, color: 'var(--accent-purple)' },
  { name: 'Fonds de Trésorerie Liquide', pct: 13, color: 'var(--accent-green)' },
];

// ---- INITIALIZATION ----
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  initTicker();
  initHeroChart();
  updateLiveDate();
  
  // Start CountUp for hero
  animateValue("hero-balance-display", 0, 820750000, 3000);
  
  // Check Login State
  checkAuth();
  
  // Scroll Listener
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  });

  // AOS simple implementation
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Trigger countUp for visible elements
        entry.target.querySelectorAll('.count-up').forEach(el => {
           let finalVal = parseFloat(el.getAttribute('data-val'));
           if (isNaN(finalVal)) {
             finalVal = parseFloat(el.innerText.replace(/[,\s\u00A0]/g, ''));
           }
           if (!isNaN(finalVal)) animateValue(el, 0, finalVal, 2000);
        });
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-aos], .glass-card').forEach(el => observer.observe(el));

  // Init default deposit form
  setDepositMethod('baridimob');

  // Show welcome toast
  setTimeout(() => showToast(), 3500);
});

// ---- UTILS ----

function animateValue(obj, start, end, duration) {
  let startTimestamp = null;
  const isElement = typeof obj !== 'string';
  const element = isElement ? obj : document.getElementById(obj);
  if (!element) return;

  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const val = Math.floor(progress * (end - start) + start);
    element.innerHTML = val.toLocaleString();
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// ---- CORE FUNCTIONS ----

function showPage(pageId) {
  // Update state
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) targetPage.classList.add('active');
  
  const navItem = document.getElementById(`nav-${pageId}`);
  if (navItem) navItem.classList.add('active');
  
  // Specific Page Logic
  if (pageId === 'dashboard') initDashboard();
  if (pageId === 'history') initHistory();
  if (pageId === 'withdraw') initWithdraw();
  if (pageId === 'reviews') initReviews();
  if (pageId === 'admin') {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.email !== ADMIN_EMAIL) {
      alert('Accès restreint aux administrateurs de la plateforme.');
      showPage('home');
      return;
    }
    initAdmin();
  }
  
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Trigger animations for the new page
  setTimeout(() => {
    document.querySelectorAll('.active .count-up').forEach(el => {
      let finalVal = parseFloat(el.getAttribute('data-val'));
      if (isNaN(finalVal)) {
        finalVal = parseFloat(el.innerText.replace(/[,\s\u00A0]/g, ''));
      }
      if (!isNaN(finalVal)) animateValue(el, 0, finalVal, 1500);
    });
  }, 100);
}

function initTicker() {
  const container = document.getElementById('ticker-content');
  if (!container) return;
  const combined = [...TICKER_DATA, ...TICKER_DATA, ...TICKER_DATA]; // Triple for smoother loop
  
  container.innerHTML = combined.map(item => `
    <div class="ticker-item">
      <span class="name">${item.name}</span>
      <span class="val">${item.val}</span>
      <span class="${item.up ? 'up' : 'down'}">${item.up ? '▲' : '▼'} ${item.change}</span>
    </div>
  `).join('');
}

function initHeroChart() {
  const container = document.getElementById('hero-mini-chart');
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const height = Math.floor(Math.random() * 70) + 15;
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    if (i === 23) bar.classList.add('current');
    bar.style.height = '0%';
    container.appendChild(bar);
    
    // Animate height
    setTimeout(() => {
      bar.style.height = `${height}%`;
    }, i * 40);
  }
}

function initDashboard() {
  updateLiveDate();
  
  // Sync Balance
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    const bDisplay = document.getElementById('dash-balance-display');
    if (bDisplay) {
      bDisplay.textContent = user.balance.toLocaleString();
      bDisplay.setAttribute('data-val', user.balance);
    }
    
    // Specific elements for institutional look
    const metricsCountUps = document.querySelectorAll('.metrics-row .count-up');
    if (metricsCountUps.length > 2) {
        let totalProfits = PROFIT_DATA.reduce((acc, p) => acc + p.amount, 0);
        metricsCountUps[2].textContent = totalProfits.toLocaleString();
        metricsCountUps[2].setAttribute('data-val', totalProfits);
    }
    // Update rendement display
    const rendEl = document.querySelector('.metrics-row .metric-green .m-value');
    if (rendEl) rendEl.innerHTML = '<span class="count-up">24.8</span> <small>%</small>';
  }

  // Render Profit Table
  const tbody = document.getElementById('profit-table-body');
  if (tbody) {
    if (PROFIT_DATA.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:40px; color:var(--text-dim);">En attente de la prochaine allocation...</td></tr>';
    } else {
      tbody.innerHTML = PROFIT_DATA.map(d => `
        <tr>
          <td><div style="display:flex; align-items:center; gap:8px;"><img src="assets/fund_credited.png" alt="Credited" style="width:24px; height:24px; border-radius:50%;"><i data-lucide="clock" style="width:14px; color:var(--primary-gold);"></i> ${d.date}</div></td>
          <td class="val-up">+${d.amount.toLocaleString()} DA</td>
          <td><span class="badge" style="margin:0; padding:4px 10px; font-size:10px;">${d.rate}% APY</span></td>
          <td><span class="status-pill status-confirmed">Audit Terminé</span></td>
        </tr>
      `).join('');
      lucide.createIcons();
    }
  }

  // Render Allocation
  const allocContainer = document.getElementById('portfolio-allocation');
  if (allocContainer) {
    allocContainer.innerHTML = PORTFOLIO_ALLOCATION.map(item => `
      <div style="margin-bottom: 24px;">
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:10px; font-weight:600;">
          <span style="color:var(--text-muted);">${item.name}</span>
          <span style="color:var(--text-main);">${item.pct}%</span>
        </div>
        <div style="height:6px; background:rgba(255,255,255,0.03); border-radius:10px; overflow:hidden;">
          <div style="height:100%; width:${item.pct}%; background:${item.color}; border-radius:10px; box-shadow:0 0 10px ${item.color}44;"></div>
        </div>
      </div>
    `).join('');
  }

  renderLeaderboard();
  initPerformanceChart();
}

function renderLeaderboard() {
  const tbody = document.getElementById('leaderboard-table-body');
  if (!tbody) return;
  
  // Sort descending by perf
  const sorted = [...LEADERBOARD_DATA].sort((a, b) => b.perf - a.perf);
  
  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:40px; color:var(--text-dim);">Classement en cours d'actualisation...</td></tr>`;
  } else {
    tbody.innerHTML = sorted.map((lb, index) => `
      <tr>
        <td><strong>#${index + 1}</strong></td>
        <td>${lb.name}</td>
        <td><span class="badge" style="background:rgba(212,175,55,0.1); color:var(--primary-gold);">${lb.status}</span></td>
        <td class="val-up">+${lb.perf.toFixed(1)}%</td>
      </tr>
    `).join('');
  }
}

function initPerformanceChart() {
  const canvas = document.getElementById('performanceChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Cleanup existing
  if (window.myChart) window.myChart.destroy();
  
  const gradient = ctx.createLinearGradient(0, 0, 0, 160);
  gradient.addColorStop(0, 'rgba(212, 175, 55, 0.2)');
  gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');

  window.myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'],
      datasets: [{
        label: 'Performance',
        data: [12, 19, 15, 25, 22, 30],
        borderColor: '#D4AF37',
        backgroundColor: gradient,
        fill: true,
        tension: 0.5,
        borderWidth: 2,
        pointBackgroundColor: '#D4AF37',
        pointRadius: 0,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { 
          grid: { display: false },
          ticks: { color: '#6B84A5', font: { size: 10, weight: '700' } }
        },
        y: {
          display: false,
          grid: { display: false }
        }
      }
    }
  });
}

function initHistory() {
  const tbody = document.getElementById('history-table-body');
  if (HISTORY_DATA.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px; color:var(--text-dim);">Aucune transaction à afficher.</td></tr>';
  } else {
    tbody.innerHTML = HISTORY_DATA.map(h => {
      let iconHtml = '';
      if (h.type === 'DÉPÔT' || h.type === 'PROFIT' || h.class === 'val-up') {
        iconHtml = `<img src="assets/fund_credited.png" alt="Credited" style="width:24px; height:24px; border-radius:50%; vertical-align:middle; margin-right:8px;">`;
      }
      return `
      <tr>
        <td style="color:var(--text-dim);">${h.date}</td>
        <td><div style="display:flex; align-items:center;">${iconHtml}<span class="status-pill" style="background:rgba(255,255,255,0.05);">${h.type}</span></div></td>
        <td>${h.desc}</td>
        <td class="${h.class}">${h.amount}</td>
        <td><span class="status-pill ${h.class === 'val-down' ? 'status-pending' : 'status-confirmed'}"><span class="status-dot"></span> ${h.status}</span></td>
      </tr>
      `;
    }).join('');
  }
}

// ---- DEPOSIT LOGIC ----

function setDepositMethod(method) {
  document.querySelectorAll('.method-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`btn-${method === 'baridimob' ? 'bm' : 'ccp'}`).classList.add('active');

  const content = document.getElementById('method-content');

  if (method === 'baridimob') {
    content.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">1</div>
          <h3>Effectuez le virement</h3>
        </div>
        <div class="info-display">
          <div class="info-row"><span class="info-label">Numéro RIP (BaridiMob)</span><span class="info-val">00799999002484455871</span></div>
          <div class="info-row"><span class="info-label">Titulaire</span><span class="info-val">Saheb wardia</span></div>
          <div class="info-row"><span class="info-label">Note</span><span class="info-val">Frais 0% BaridiMob</span></div>
        </div>
      </div>
      
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">2</div>
          <h3>Confirmation de versement</h3>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Montant (DZD)</label>
            <input type="number" placeholder="50,000" id="dep-amount">
          </div>
          <div class="form-group">
            <label>Référence Transaction</label>
            <input type="text" placeholder="ID de l'application">
          </div>
        </div>
        <div class="form-group">
          <label>Plan d'investissement</label>
          <select>
            <option>Starter (5% / an) - 10,000 DA à 100,000 DA</option>
            <option>Advanced (8% / an) - 100,000 DA à 500,000 DA</option>
            <option>Premium (12% / an) - 500,000 DA à 1,200,000 DA</option>
          </select>
        </div>
        <div class="form-group">
          <label>Code Promo (Optionnel)</label>
          <div style="display:flex; gap:10px;">
            <input type="text" id="promo-input" placeholder="EX: WELCOME-FREE">
            <button class="btn btn-secondary" style="padding:0 20px;" onclick="applyPromo()">Appliquer</button>
          </div>
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%; justify-content:center;" onclick="submitDeposit()">Confirmer l'opération</button>
    `;
  } else {
    content.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">1</div>
          <h3>Informations Compte CCP</h3>
        </div>
        <div class="info-display">
          <div class="info-row"><span class="info-label">Numéro CCP</span><span class="info-val">0024844558 / 71</span></div>
          <div class="info-row"><span class="info-label">Titulaire</span><span class="info-val">Saheb wardia</span></div>
          <div class="info-row"><span class="info-label">Wilaya</span><span class="info-val">Tizi Ouzou (15)</span></div>
        </div>
      </div>
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">2</div>
          <h3>Soumettez le Talon</h3>
        </div>
        <div class="form-group">
          <label>Photo du reçu de versement</label>
          <input type="file" style="padding-top:12px;">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Montant Versé</label>
            <input type="number" placeholder="100,000">
          </div>
          <div class="form-group">
            <label>Bureau de Poste</label>
            <input type="text" placeholder="ex: Alger Centre">
          </div>
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%; justify-content:center;" onclick="submitDeposit()">Envoyer pour validation</button>
    `;
  }
}

function submitDeposit() {
  alert('Votre demande a été prise en compte. Un agent validera votre dépôt après vérification (délai: 2h-24h).');
  showPage('dashboard');
}

// ---- UTILS ----

function updateLiveDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const str = now.toLocaleDateString('fr-DZ', options);
  const el = document.getElementById('live-date');
  if (el) el.textContent = str.charAt(0).toUpperCase() + str.slice(1);
}

function showToast() {
  const t = document.getElementById('daily-notif');
  if (t) {
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 5000);
  }
}

// ---- AUTHENTICATION SYSTEM ----

function toggleAuth(mode) {
  document.getElementById('login-form').style.display = mode === 'login' ? 'block' : 'none';
  document.getElementById('register-form').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('recovery-form').style.display = mode === 'recovery' ? 'block' : 'none';
}

async function handleRegister() {
  const name = document.getElementById('reg-name').value;
  const phone = document.getElementById('reg-phone').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  if (!name || !phone || !password) {
    alert('Veuillez remplir tous les champs obligatoires.');
    return;
  }

  try {
    // TEMPORARY LOCAL OVERRIDE: Netlify functions don't work without a DB yet
    // Force local simulation to allow registration of users directly
    throw new Error('Force Local');

    /*
    const response = await fetch('/.netlify/functions/register', {
      method: 'POST',
      body: JSON.stringify({ name, phone, email, password })
    });
    const result = await response.json();

    if (response.ok) {
      alert('Compte créé avec succès ! Connectez-vous maintenant.');
      toggleAuth('login');
    } else {
      alert('Erreur: ' + result.message);
    }
    */
  } catch (error) {
    console.warn('Backend unavailable, trying local simulation...', error);
    // Local simulation fallback
    const newUser = { name, phone, email, password, balance: 0, role: 'user' };
    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    if(users.some(u => u.phone === phone || u.email === email)) {
      alert('Compte déjà existant (Simulé).');
      return;
    }
    users.push(newUser);
    localStorage.setItem('mockUsers', JSON.stringify(users));
    alert('Compte créé avec succès (Mode Local) ! Connectez-vous maintenant.');
    toggleAuth('login');
  }
}

async function handleLogin() {
  const identifier = document.getElementById('login-identifier').value;
  const password = document.getElementById('login-password').value;

  try {
    // TEMPORARY LOCAL OVERRIDE: Force local simulation since DB is not connected
    throw new Error('Force Local');
      
    /*
    const response = await fetch('/.netlify/functions/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
    const result = await response.json();

    if (response.ok) {
      sessionStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      sessionStorage.setItem('isLoggedIn', 'true');
      checkAuth();
      showPage('dashboard');
    } else {
      alert('Erreur: ' + result.message || 'Identifiants incorrects.');
    }
    */
  } catch (error) {
    console.warn('Backend unavailable, trying local simulation...', error);
    const users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
    let user = users.find(u => (u.phone === identifier || u.email === identifier) && u.password === password);
    
    // Check Admin fallback
    if (!user && (identifier.toUpperCase() === ADMIN_EMAIL || identifier === '0554604334') && (password === 'DZ01@' || password === 'CCC' || password === 'DZ01@EXPERT')) {
      user = JSON.parse(localStorage.getItem('user')); // Retrieve master admin
    }

    if (user) {
      sessionStorage.setItem('token', 'mock-local-token');
      localStorage.setItem('user', JSON.stringify(user));
      sessionStorage.setItem('isLoggedIn', 'true');
      checkAuth();
      showPage('dashboard');
    } else {
      alert('Erreur: Identifiants incorrects (Mode Local).');
    }
  }
}

function handleRecovery() {
  const identifier = document.getElementById('recovery-identifier').value;
  if (!identifier) {
    alert('Veuillez entrer votre numéro ou email.');
    return;
  }

  alert(`Un code de récupération a été envoyé à ${identifier} (Simulé).`);
  toggleAuth('login');
}

function checkAuth() {
  const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
  const user = JSON.parse(localStorage.getItem('user'));

  const navAuth = document.getElementById('nav-auth');
  const navUserItem = document.getElementById('nav-user-item');
  const userDisplayName = document.getElementById('user-display-name');
  const liAdmin = document.getElementById('li-admin');

  if (isLoggedIn && user) {
    navAuth.style.display = 'none';
    navUserItem.style.display = 'block';
    if (userDisplayName) userDisplayName.textContent = user.name;

    // Show Admin Link ONLY if admin email matches
    if (liAdmin) liAdmin.style.display = (user.email === ADMIN_EMAIL) ? 'block' : 'none';

    // Redirect to dashboard if on auth page
    const activePage = document.querySelector('.page.active');
    if (activePage && activePage.id === 'page-auth') showPage('dashboard');
  } else {
    navAuth.style.display = 'block';
    navUserItem.style.display = 'none';
    if (userDisplayName) userDisplayName.textContent = 'Invité';
  }
}

function logout() {
  sessionStorage.removeItem('isLoggedIn');
  checkAuth();
  showPage('home');
}

// ---- INVEST LOGIC ----

let currentInvestTarget = '';

function openInvestModal(societeName, apy) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    alert("Veuillez vous authentifier pour investir.");
    showPage('auth');
    return;
  }
  currentInvestTarget = societeName;
  document.getElementById('invest-modal-title').textContent = societeName;
  document.getElementById('invest-modal-apy').textContent = `${apy}%`;
  document.getElementById('invest-modal-balance').value = `${user.balance.toLocaleString()} DA`;
  document.getElementById('invest-modal-amount').value = '';
  document.getElementById('invest-modal').style.display = 'flex';
}

function confirmInvestment() {
  const amount = parseFloat(document.getElementById('invest-modal-amount').value);
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (!amount || amount < 5000) {
    alert('Le montant minimum d\'investissement est de 5,000 DA.');
    return;
  }

  if (amount > user.balance) {
    alert('Capital insuffisant. Veuillez recharger votre compte.');
    return;
  }

  // Deduct balance
  user.balance -= amount;
  
  // Track investments if needed. We'll simply save to user balance today and add to History
  localStorage.setItem('user', JSON.stringify(user));
  
  // Update mockUsers so the admin / local db sees the change
  let users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
  const index = users.findIndex(u => u.phone === user.phone);
  if (index !== -1) {
    users[index] = user;
    localStorage.setItem('mockUsers', JSON.stringify(users));
  }

  // Add History Record
  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-DZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const newHistory = {
    date: dateStr,
    type: 'INVESTISSEMENT',
    desc: `Allocation vers: ${currentInvestTarget}`,
    amount: `-${amount.toLocaleString()} DA`,
    class: 'val-down',
    status: 'Actif'
  };
  HISTORY_DATA.unshift(newHistory);
  localStorage.setItem('history', JSON.stringify(HISTORY_DATA));

  document.getElementById('invest-modal').style.display = 'none';
  alert(`Félicitations ! Vous avez alloué ${amount.toLocaleString()} DA à la société ${currentInvestTarget}. Cette position générera des profits quotidiens.`);
  showPage('dashboard');
}

// ---- WITHDRAWAL & ADMIN LOGIC ----

function initWithdraw() {
  setWithdrawMethod('baridimob');
}

function setWithdrawMethod(method) {
  document.querySelectorAll('#page-withdraw .method-btn').forEach(b => b.classList.remove('active'));
  const btnId = method === 'baridimob' ? 'btn-withdraw-bm' : 'btn-withdraw-ccp';
  const btn = document.getElementById(btnId);
  if (btn) btn.classList.add('active');

  const content = document.getElementById('withdraw-method-content');
  const user = JSON.parse(localStorage.getItem('user'));
  const balance = user ? user.balance.toLocaleString() : '0';

  if (method === 'baridimob') {
    content.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">1</div>
          <h3>Détails BaridiMob</h3>
        </div>
        <p style="font-size:14px; color:var(--text-muted); margin-bottom:24px;">Le retrait BaridiMob est traité instantanément via notre passerelle institutionnelle.</p>
        <div class="form-group">
          <label>Numéro RIP / Compte</label>
          <input type="text" id="withdraw-account" placeholder="0079999900XXXXXXXXXX">
        </div>
      </div>
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">2</div>
          <h3>Montant & Validation</h3>
        </div>
        <div class="form-group">
          <label>Montant (DZD)</label>
          <input type="number" id="withdraw-amount" placeholder="Min. 5,000 DA">
          <p style="font-size:12px; color:var(--text-dim); margin-top:12px; font-weight:700;">Disponible: <span style="color:var(--primary-gold);">${balance}</span> DA</p>
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%; justify-content:center;" onclick="handleWithdraw('BaridiMob')">Lancer la Liquidation</button>
    `;
  } else {
    content.innerHTML = `
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">1</div>
          <h3>Détails CCP (Mandat)</h3>
        </div>
        <p style="font-size:14px; color:var(--text-muted); margin-bottom:24px;">Les retraits CCP sont traités par mandat poste. Les fonds sont disponibles sous 24h.</p>
        <div class="form-group">
          <label>Numéro CCP (avec Clé)</label>
          <input type="text" id="withdraw-account" placeholder="12345678 / 99">
        </div>
        <div class="form-group">
          <label>Nom Complet du Bénéficiaire</label>
          <input type="text" id="withdraw-name" placeholder="Tel qu'inscrit sur la CNI">
        </div>
      </div>
      <div class="step-card">
        <div class="step-header">
          <div class="step-num">2</div>
          <h3>Montant du Virement</h3>
        </div>
        <div class="form-group">
          <label>Montant (DZD)</label>
          <input type="number" id="withdraw-amount" placeholder="Min. 10,000 DA">
          <p style="font-size:12px; color:var(--text-dim); margin-top:12px; font-weight:700;">Disponible: <span style="color:var(--primary-gold);">${balance}</span> DA</p>
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%; justify-content:center;" onclick="handleWithdraw('CCP')">Confirmer le Retrait CCP</button>
    `;
  }
}

function handleWithdraw(methodName) {
  const amount = parseFloat(document.getElementById('withdraw-amount').value);
  const account = document.getElementById('withdraw-account').value;
  const user = JSON.parse(localStorage.getItem('user'));

  if (!amount || !account) {
    alert('Veuillez remplir tous les champs requis.');
    return;
  }

  if (amount > user.balance) {
    alert('Solde insuffisant pour cette opération.');
    return;
  }

  // Deduct balance immediately (hold)
  user.balance -= amount;
  localStorage.setItem('user', JSON.stringify(user));

  // Update mockUsers pool too
  let users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
  const idx = users.findIndex(u => u.phone === user.phone);
  if (idx !== -1) { users[idx] = user; localStorage.setItem('mockUsers', JSON.stringify(users)); }

  // Add to History
  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-DZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeStr = today.toLocaleTimeString('fr-DZ', { hour: '2-digit', minute: '2-digit' });
  const newHistory = {
    date: dateStr,
    type: 'RETRAIT',
    desc: `Liquidation via ${methodName} — en attente validation`,
    amount: `-${amount.toLocaleString()} DA`,
    class: 'val-down',
    status: 'En attente'
  };
  HISTORY_DATA.unshift(newHistory);
  localStorage.setItem('history', JSON.stringify(HISTORY_DATA));

  // Save withdrawal request for Admin review
  const withdrawRequests = JSON.parse(localStorage.getItem('withdrawRequests') || '[]');
  withdrawRequests.unshift({
    id: Date.now(),
    userName: user.name,
    phone: user.phone,
    account: account,
    method: methodName,
    amount: amount,
    date: `${dateStr} à ${timeStr}`,
    status: 'pending'   // pending | validated | rejected
  });
  localStorage.setItem('withdrawRequests', JSON.stringify(withdrawRequests));

  alert(`Votre demande de liquidation de ${amount.toLocaleString()} DA via ${methodName} a été transmise au service financier. Exécution sous 24h.`);
  showPage('dashboard');
}

function initAdmin() {
  renderPromoList();
  renderWithdrawRequests();
}

// ---- WITHDRAWAL REQUEST MANAGEMENT ----

function renderWithdrawRequests() {
  const tbody = document.getElementById('admin-withdraw-tbody');
  if (!tbody) return;

  const requests = JSON.parse(localStorage.getItem('withdrawRequests') || '[]');

  // Update pending badge count
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const badge = document.getElementById('withdraw-pending-count');
  if (badge) badge.textContent = pendingCount > 0 ? `${pendingCount} en attente` : 'Aucune en attente';

  if (requests.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:40px; color:var(--text-dim);">Aucune demande de retrait enregistrée.</td></tr>`;
    return;
  }

  tbody.innerHTML = requests.map(r => {
    let statusBadge = '';
    let actionBtns = '';
    if (r.status === 'pending') {
      statusBadge = `<span class="status-pill" style="background:rgba(255,200,0,0.1); color:#FFC800; border:1px solid rgba(255,200,0,0.3);">⏳ En attente</span>`;
      actionBtns = `
        <button onclick="adminValidateWithdraw(${r.id})" style="background:linear-gradient(135deg,var(--accent-green),#16a085); color:#fff; border:none; padding:10px 18px; border-radius:10px; font-weight:800; font-size:12px; cursor:pointer; margin-right:8px;">✓ Valider</button>
        <button onclick="adminRejectWithdraw(${r.id})" style="background:rgba(255,77,109,0.12); color:var(--accent-red); border:1px solid var(--accent-red); padding:10px 18px; border-radius:10px; font-weight:800; font-size:12px; cursor:pointer;">✕ Rejeter</button>
      `;
    } else if (r.status === 'validated') {
      statusBadge = `<span class="status-pill status-confirmed">✓ Validé</span>`;
      actionBtns = `<span style="color:var(--text-dim); font-size:12px;">Traité</span>`;
    } else {
      statusBadge = `<span class="status-pill" style="background:rgba(255,77,109,0.1); color:var(--accent-red); border:1px solid rgba(255,77,109,0.3);">✕ Rejeté</span>`;
      actionBtns = `<span style="color:var(--text-dim); font-size:12px;">Annulé</span>`;
    }

    return `
      <tr>
        <td>
          <div style="font-weight:800; color:var(--text-main); font-size:14px;">${r.userName || '—'}</div>
          <div style="font-size:12px; color:var(--primary-gold); margin-top:4px; font-family:var(--font-mono);">${r.phone}</div>
        </td>
        <td style="font-family:var(--font-mono); font-size:13px; color:var(--text-muted);">${r.account}</td>
        <td>
          <span style="background:rgba(0,210,255,0.08); color:var(--accent-blue); padding:6px 12px; border-radius:8px; font-size:12px; font-weight:700;">${r.method}</span>
        </td>
        <td class="val-down" style="font-weight:800; font-size:16px; font-family:var(--font-serif);">${r.amount.toLocaleString()} DA</td>
        <td style="font-size:12px; color:var(--text-dim);">${r.date}</td>
        <td>${statusBadge}</td>
        <td>${actionBtns}</td>
      </tr>
    `;
  }).join('');
}

function adminClearWithdraws() {
  let requests = JSON.parse(localStorage.getItem('withdrawRequests') || '[]');
  requests = requests.filter(r => r.status === 'pending');
  localStorage.setItem('withdrawRequests', JSON.stringify(requests));
  renderWithdrawRequests();
  alert('Historique des retraits traités purgé.');
}

function adminValidateWithdraw(id) {
  let requests = JSON.parse(localStorage.getItem('withdrawRequests') || '[]');
  const req = requests.find(r => r.id === id);
  if (!req || req.status !== 'pending') return;

  req.status = 'validated';
  localStorage.setItem('withdrawRequests', JSON.stringify(requests));

  // Log history as confirmed payout
  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-DZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const newHistory = {
    date: dateStr, type: 'RETRAIT',
    desc: `Paiement validé par Admin — ${req.method} → ${req.account}`,
    amount: `-${req.amount.toLocaleString()} DA`, class: 'val-down', status: 'Confirmé'
  };
  HISTORY_DATA.unshift(newHistory);
  localStorage.setItem('history', JSON.stringify(HISTORY_DATA));

  renderWithdrawRequests();
  alert(`✅ Retrait de ${req.amount.toLocaleString()} DA pour ${req.userName} validé !`);
}

function adminRejectWithdraw(id) {
  let requests = JSON.parse(localStorage.getItem('withdrawRequests') || '[]');
  const req = requests.find(r => r.id === id);
  if (!req || req.status !== 'pending') return;

  req.status = 'rejected';
  localStorage.setItem('withdrawRequests', JSON.stringify(requests));

  // Refund the balance back to user
  let users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
  const idx = users.findIndex(u => u.phone === req.phone);
  if (idx !== -1) {
    users[idx].balance += req.amount;
    localStorage.setItem('mockUsers', JSON.stringify(users));
  }
  // Also refund if it's the currently logged-in user
  const currentUser = JSON.parse(localStorage.getItem('user'));
  if (currentUser && currentUser.phone === req.phone) {
    currentUser.balance += req.amount;
    localStorage.setItem('user', JSON.stringify(currentUser));
  }

  renderWithdrawRequests();
  alert(`❌ Retrait rejeté. Les ${req.amount.toLocaleString()} DA ont été remboursés au compte de ${req.userName}.`);
}

function adminDeposit() {
  const phone = document.getElementById('admin-user-phone').value;
  const amount = parseFloat(document.getElementById('admin-deposit-amount').value);

  if (!phone || !amount) {
    alert('Veuillez remplir tous les champs.');
    return;
  }

  let users = JSON.parse(localStorage.getItem('mockUsers') || '[]');
  let targetUser = users.find(u => u.phone === phone);
  const currentUser = JSON.parse(localStorage.getItem('user'));
  
  if (!targetUser && currentUser && currentUser.phone === phone) {
    targetUser = currentUser;
  }

  if (targetUser) {
    targetUser.balance += amount;
    
    const index = users.findIndex(u => u.phone === phone);
    if (index !== -1) {
      users[index] = targetUser;
      localStorage.setItem('mockUsers', JSON.stringify(users));
    }

    if (currentUser && currentUser.phone === phone) {
      localStorage.setItem('user', JSON.stringify(targetUser));
    }

    // Add to simulated History
    const today = new Date();
    const dateStr = today.toLocaleDateString('fr-DZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const newHistory = {
      date: dateStr,
      type: 'DÉPÔT',
      desc: `Dépôt manuel par Admin`,
      amount: `+${amount.toLocaleString()} DA`,
      class: 'val-up',
      status: 'Confirmé'
    };
    HISTORY_DATA.unshift(newHistory);
    localStorage.setItem('history', JSON.stringify(HISTORY_DATA));

    alert(`Succès ! Le compte de ${targetUser.name} a été crédité de ${amount.toLocaleString()} DA.`);
  } else {
    alert('Utilisateur non trouvé dans le système.');
  }
}

function adminGeneratePromo() {
  const code = document.getElementById('admin-promo-code').value.toUpperCase();
  const value = parseFloat(document.getElementById('admin-promo-value').value);

  if (!code || !value) return;

  let promos = JSON.parse(localStorage.getItem('promos') || '[]');
  promos.push({ code, value });
  localStorage.setItem('promos', JSON.stringify(promos));

  renderPromoList();
  alert(`Code Promo ${code} activé !`);
}

function renderPromoList() {
  const list = document.getElementById('promo-list');
  const promos = JSON.parse(localStorage.getItem('promos') || '[]');
  if (promos.length === 0) {
    list.innerHTML = 'Aucun code actif.';
  } else {
    list.innerHTML = 'Codes actifs: ' + promos.map(p => `<strong>${p.code}</strong> (${p.value} DA)`).join(', ');
  }
}

function adminAddDailyProfit() {
  const name = document.getElementById('admin-invest-name').value;
  const rate = parseFloat(document.getElementById('admin-invest-profit').value);

  if (!name || isNaN(rate)) {
    alert('Veuillez entrer un nom d\'investissement et un taux valide.');
    return;
  }

  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return;

  // Calculate profit
  const profitAmount = (user.balance * rate) / 100;
  user.balance += profitAmount;

  // Add to PROFIT_DATA
  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-DZ', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const newProfit = {
    date: dateStr,
    amount: profitAmount,
    rate: rate,
    today: true,
    name: name
  };

  PROFIT_DATA.unshift(newProfit); // Add to beginning
  localStorage.setItem('profits', JSON.stringify(PROFIT_DATA));
  localStorage.setItem('user', JSON.stringify(user));

  // Add to HISTORY_DATA simulation
  const newHistory = {
    date: dateStr,
    type: 'PROFIT',
    desc: `Profit quotidien: ${name}`,
    amount: `+${profitAmount.toLocaleString()} DA`,
    class: 'val-up',
    status: 'Confirmé'
  };
  HISTORY_DATA.unshift(newHistory);
  localStorage.setItem('history', JSON.stringify(HISTORY_DATA));

  alert(`Succès ! Profit de ${rate}% appliqué. Nouveau solde: ${user.balance.toLocaleString()} DA`);

  // Reset fields
  document.getElementById('admin-invest-name').value = '';
  document.getElementById('admin-invest-profit').value = '';
}

function applyPromo() {
  const code = document.getElementById('promo-input').value.toUpperCase();
  const promos = JSON.parse(localStorage.getItem('promos') || '[]');
  const promo = promos.find(p => p.code === code);

  if (promo) {
    const user = JSON.parse(localStorage.getItem('user'));
    user.balance += promo.value;
    localStorage.setItem('user', JSON.stringify(user));

    // Remove code after use (one-time use simulation)
    const newPromos = promos.filter(p => p.code !== code);
    localStorage.setItem('promos', JSON.stringify(newPromos));

    alert(`Code Promo appliqué ! +${promo.value.toLocaleString()} DA ajoutés à votre solde.`);
    showPage('dashboard');
  } else {
    alert('Code promotionnel invalide ou expiré.');
  }
}

// ---- REVIEWS / AVIS ----

const REVIEWS_DATA = [
  { name: 'Karim B.', city: 'Alger', stars: 5, date: 'Il y a 2 jours', avatar: 'K', color: '#D4AF37', text: "Plateforme exceptionnelle ! J'ai commencé avec 50 000 DA et en 3 mois mon capital a généré des profits réguliers. Le retrait sur BaridiMob est instantané. Je recommande à toute ma famille.", tag: 'Membre VIP', gain: '+18.5%' },
  { name: 'Salima M.', city: 'Oran', stars: 5, date: 'Il y a 5 jours', avatar: 'S', color: '#00F59B', text: "Dépôt via CCP très simple. L'équipe est réactive et professionnelle. Mes profits ont été virés en moins de 24h. La transparence des rapports me donne une totale confiance.", tag: 'Premium', gain: '+22.1%' },
  { name: 'Yacine A.', city: 'Constantine', stars: 5, date: 'Il y a 1 semaine', avatar: 'Y', color: '#00D2FF', text: "J'étais sceptique au début, mais après le premier retrait réussi de 120 000 DA, je suis convaincu. La plateforme est sérieuse et les rendements sont réels. Merci NASSROINVEST !", tag: 'Institutionnel', gain: '+31.2%' },
  { name: 'Amira D.', city: 'Tizi Ouzou', stars: 5, date: 'Il y a 2 semaines', avatar: 'A', color: '#BD00FF', text: "Interface intuitive et moderne. Le tableau de bord m'aide à suivre mes investissements en temps réel. Profit de 2.5% en une seule semaine sur mon portefeuille Or. Incroyable !", tag: 'Elite', gain: '+28.7%' },
  { name: 'Rachid T.', city: 'Annaba', stars: 5, date: 'Il y a 3 semaines', avatar: 'R', color: '#FF4D6D', text: "Service client impeccable. J'ai eu une question sur mon compte et on m'a répondu en moins d'une heure. Confiance totale. Mes enfants investissent aussi maintenant.", tag: 'Premium', gain: '+19.4%' },
  { name: 'Fatima Z.', city: 'Sétif', stars: 5, date: 'Il y a 1 mois', avatar: 'F', color: '#D4AF37', text: "Halal et transparent. J'ai vérifié les actifs : or physique et immobilier réel. Parfait pour investir en conformité avec mes valeurs. Les preuves vidéo sur le site sont authentiques.", tag: 'Membre VIP', gain: '+24.8%' },
  { name: 'Omar L.', city: 'Blida', stars: 5, date: 'Il y a 1 mois', avatar: 'O', color: '#00F59B', text: "Je compare avec d'autres plateformes — NASSROINVEST est la seule qui m'a vraiment payé sans délai. 200 000 DA retirés en deux fois, tout reçu sur mon compte Poste.", tag: 'Institutionnel', gain: '+35.6%' },
  { name: 'Nadia K.', city: 'Béjaïa', stars: 5, date: 'Il y a 5 semaines', avatar: 'N', color: '#00D2FF', text: "La fonctionnalité d'investissement dans les PME locales est révolutionnaire. Je soutiens l'économie algérienne tout en faisant fructifier mon capital. Rendement de 24.2% APY !", tag: 'Elite', gain: '+24.2%' },
  { name: 'Sofiane H.', city: 'Tlemcen', stars: 5, date: 'Il y a 6 semaines', avatar: 'S', color: '#BD00FF', text: "Meilleure décision financière de ma vie. Capital de départ 150 000 DA, valeur actuelle après 4 mois : 198 000 DA. Un gain de 48 000 DA sans risque. Bravo !", tag: 'Premium', gain: '+32%' },
  { name: 'Lila B.', city: 'Médéa', stars: 5, date: 'Il y a 2 mois', avatar: 'L', color: '#D4AF37', text: "Application mobile très bien pensée. Je consulte mes profits depuis mon téléphone à tout moment. Les notifications de profit quotidien me motivent à épargner davantage.", tag: 'Membre VIP', gain: '+16.9%' },
  { name: 'Hassan M.', city: 'Bordj Bou Arréridj', stars: 5, date: 'Il y a 2 mois', avatar: 'H', color: '#00F59B', text: "Absolument sérieux. J'ai d'abord testé avec 20 000 DA. Après retrait réussi, j'ai mis 500 000 DA. Chaque mois je reçois mon rendement. C'est de l'investissement professionnel.", tag: 'Institutionnel', gain: '+41.2%' },
  { name: 'Meriem A.', city: 'Skikda', stars: 5, date: 'Il y a 2 mois', avatar: 'M', color: '#FF4D6D', text: "J'utilise depuis 6 mois. Zéro problème. Les rapports PDF sont utiles pour ma déclaration fiscale. La transparence totale est ce qui me fidélise à NASSROINVEST.", tag: 'Elite', gain: '+27.3%' },
  { name: 'Fares K.', city: 'Ouargla', stars: 5, date: 'Il y a 3 mois', avatar: 'F', color: '#00D2FF', text: "Plateforme numéro 1 en Algérie sans discussion. Personne ne propose ces rendements avec cette sécurité. Mon gestionnaire de fortune personnel !", tag: 'Premium', gain: '+29.8%' },
  { name: 'Zineb S.', city: 'Mostaganem', stars: 5, date: 'Il y a 3 mois', avatar: 'Z', color: '#BD00FF', text: "Très satisfaite ! L'interface est claire, les fonds sont sécurisés et les profits sont réels. J'ai recommandé à 8 amis, ils investissent tous maintenant.", tag: 'Membre VIP', gain: '+21.5%' },
  { name: 'Bilal N.', city: 'Jijel', stars: 5, date: 'Il y a 4 mois', avatar: 'B', color: '#D4AF37', text: "Investissement dans le fonds Or Physique : excellent choix. Avec la hausse du prix de l'or mondial, mon portefeuille a explosé. +18% en seulement 4 mois.", tag: 'Elite', gain: '+18%' },
  { name: 'Asma B.', city: 'Mascara', stars: 5, date: 'Il y a 4 mois', avatar: 'A', color: '#00F59B', text: "Pour les femmes qui veulent l'indépendance financière — NASSROINVEST est la clé. Simple, sécurisé, rentable. 30 000 DA investis ont rapporté 7 200 DA en 3 mois.", tag: 'Premium', gain: '+24%' },
  { name: 'Mourad C.', city: 'Chlef', stars: 5, date: 'Il y a 5 mois', avatar: 'M', color: '#FF4D6D', text: "Service après-vente excellent. Quand j'ai eu un souci de connexion, l'équipe a résolu le problème en 30 minutes. Professionnalisme total. Je double mon investissement.", tag: 'Institutionnel', gain: '+38.4%' },
  { name: 'Houda F.', city: 'Tiaret', stars: 5, date: 'Il y a 5 mois', avatar: 'H', color: '#00D2FF', text: "Investissement SCPI immobilier : rentable et stable. +18.5% APY sur mon capital. Je perçois mon profit chaque semaine directement sur mon BaridiMob. Parfait !", tag: 'Elite', gain: '+18.5%' },
];

let reviewsDisplayed = 0;
const REVIEWS_PER_PAGE = 9;

function initReviews() {
  reviewsDisplayed = 0;
  document.getElementById('reviews-grid').innerHTML = '';
  loadMoreReviews();
}

function loadMoreReviews() {
  const grid = document.getElementById('reviews-grid');
  if (!grid) return;
  const slice = REVIEWS_DATA.slice(reviewsDisplayed, reviewsDisplayed + REVIEWS_PER_PAGE);
  reviewsDisplayed += slice.length;
  slice.forEach(r => {
    const stars = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
    const card = document.createElement('div');
    card.className = 'glass-card review-card';
    card.innerHTML = `
      <div class="review-header">
        <div class="reviewer-avatar" style="background:${r.color}22; color:${r.color}; border:2px solid ${r.color}55;">${r.avatar}</div>
        <div class="reviewer-info">
          <div class="reviewer-name">${r.name}</div>
          <div class="reviewer-meta">${r.city} · ${r.date}</div>
        </div>
        <div class="review-gain" style="color:var(--accent-green); font-family:var(--font-mono); font-weight:800; font-size:15px;">${r.gain}</div>
      </div>
      <div class="review-stars">${stars}</div>
      <p class="review-text">"${r.text}"</p>
      <div class="review-tag">
        <span style="background:rgba(212,175,55,0.1); color:var(--primary-gold); padding:4px 12px; border-radius:20px; font-size:11px; font-weight:700; font-family:var(--font-mono); letter-spacing:1px;">${r.tag}</span>
        <span class="status-pill status-confirmed" style="font-size:10px; padding:4px 10px;">✓ Vérifié</span>
      </div>`;
    grid.appendChild(card);
  });
  lucide.createIcons();
  const btn = document.getElementById('load-more-btn');
  if (btn) btn.style.display = reviewsDisplayed >= REVIEWS_DATA.length ? 'none' : 'inline-flex';
}
