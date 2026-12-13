const AVG_LIFESPAN_YEARS = 80;
const HEARTBEATS_PER_MIN = 72;
const BREATHS_PER_MIN = 16;
const BLINKS_PER_MIN = 17;

const app = document.getElementById('app');
let birthDate = localStorage.getItem('lifeClock.birthDate');
let intervalId = null;

const fmt = (n) => Math.floor(n).toLocaleString('en-US');

function render() {
  if (intervalId) { clearInterval(intervalId); intervalId = null; }
  if (!birthDate) renderSetup(); else renderDashboard();
}

function renderSetup() {
  app.innerHTML = `
    <div class="setup">
      <span class="setup-badge">✨ Real-time life stats</span>
      <h1>LifeClock</h1>
      <p class="tagline">Your entire life, measured in numbers.<br>Every heartbeat. Every breath. Every moment.</p>
      <form class="setup-form" id="setup-form">
        <label for="dob">When were you born?</label>
        <input type="date" id="dob" required max="${new Date().toISOString().slice(0,10)}">
        <button type="submit">Reveal My Life →</button>
      </form>
    </div>`;
  document.getElementById('setup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('dob').value;
    if (!val) return;
    birthDate = val;
    localStorage.setItem('lifeClock.birthDate', val);
    render();
  });
}

function renderDashboard() {
  app.innerHTML = `
    <div class="dashboard">
      <header class="dash-header">
        <h2>You have been alive for</h2>
        <div class="live-age" id="live-age">…</div>
        <div class="birth-date" id="birth-date"></div>
      </header>
      <section class="progress-wrap">
        <div class="progress-label">
          <span>Life progress</span>
          <b id="progress-pct">0%</b>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" id="progress-fill" style="width:0%"></div>
        </div>
        <div class="progress-note" id="progress-note"></div>
      </section>
      <section class="stats-grid" id="stats-grid"></section>
      <section class="weeks-section">
        <h3>Your life in weeks</h3>
        <div class="weeks-grid" id="weeks-grid"></div>
        <div class="weeks-legend">
          <span><span class="legend-dot" style="background:rgba(255,255,255,0.06)"></span>Future</span>
          <span><span class="legend-dot" style="background:#ff2d75"></span>Lived</span>
          <span><span class="legend-dot" style="background:#fff"></span>Now</span>
        </div>
      </section>
      <section class="share-section">
        <h3>Share your life</h3>
        <p class="subtitle">Challenge your friends to see their numbers</p>
        <div class="share-buttons" id="share-buttons"></div>
        <div class="share-actions">
          <button class="btn btn-primary" id="share-card">📸 Download Card</button>
          <button class="btn" id="reset-btn">↺ Reset</button>
        </div>
      </section>
      <footer class="site-footer">
        Built with ❤️ · <a href="https://github.com/naeemkureshi88665-dotcom/lifeclock" target="_blank" rel="noopener">Open source on GitHub</a> · MIT License
      </footer>
    </div>`;

  document.getElementById('birth-date').textContent = 'Born: ' +
    new Date(birthDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

  document.getElementById('reset-btn').addEventListener('click', () => {
    if (!confirm('Reset your data?')) return;
    localStorage.removeItem('lifeClock.birthDate');
    birthDate = null;
    render();
  });
  document.getElementById('share-card').addEventListener('click', shareCard);

  renderShareButtons();
  renderWeeks();
  tick();
  intervalId = setInterval(tick, 1000);
}

function renderShareButtons() {
  const url = 'https://naeemkureshi88665-dotcom.github.io/lifeclock/';
  const d = calc();
  const text = `I've been alive for ${fmt(d.days)} days — that's ${fmt(d.heartbeats)} heartbeats and ${fmt(d.fullMoons)} full moons. How many have you lived? Check yours:`;
  const eT = encodeURIComponent(text);
  const eU = encodeURIComponent(url);
  const eTitle = encodeURIComponent('LifeClock — Your Life in Numbers');

  const buttons = [
    { name: 'WhatsApp', cls: 'whatsapp', icon: '💬', url: `https://wa.me/?text=${eT}%20${eU}` },
    { name: 'X / Twitter', cls: 'twitter', icon: '𝕏', url: `https://twitter.com/intent/tweet?text=${eT}&url=${eU}` },
    { name: 'Facebook', cls: 'facebook', icon: '📘', url: `https://www.facebook.com/sharer/sharer.php?u=${eU}` },
    { name: 'Telegram', cls: 'telegram', icon: '✈️', url: `https://t.me/share/url?url=${eU}&text=${eT}` },
    { name: 'LinkedIn', cls: 'linkedin', icon: '💼', url: `https://www.linkedin.com/sharing/share-offsite/?url=${eU}` },
    { name: 'Reddit', cls: 'reddit', icon: '🔴', url: `https://reddit.com/submit?url=${eU}&title=${eTitle}` },
  ];

  const container = document.getElementById('share-buttons');
  container.innerHTML = buttons.map(b => `
    <a class="share-btn ${b.cls}" href="${b.url}" target="_blank" rel="noopener noreferrer">
      <span>${b.icon}</span><span>${b.name}</span>
    </a>
  `).join('');

  const copyBtn = document.createElement('button');
  copyBtn.className = 'share-btn copy';
  copyBtn.innerHTML = '<span>🔗</span><span>Copy Link</span>';
  copyBtn.addEventListener('click', () => copyLink(url));
  container.appendChild(copyBtn);

  if (navigator.share) {
    const nativeBtn = document.createElement('button');
    nativeBtn.className = 'share-btn copy';
    nativeBtn.innerHTML = '<span>📤</span><span>Share</span>';
    nativeBtn.addEventListener('click', async () => {
      try { await navigator.share({ title: 'LifeClock', text, url }); }
      catch (e) { /* cancelled */ }
    });
    container.appendChild(nativeBtn);
  }
}

function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

function copyLink(url) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => showToast('✓ Link copied to clipboard!'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('✓ Link copied!');
  }
}

function calc() {
  const birth = new Date(birthDate);
  const now = new Date();
  const ms = now - birth;
  const sec = ms / 1000;
  const min = sec / 60;
  const hr = min / 60;
  const days = hr / 24;
  const years = days / 365.25;
  return {
    days, years, sec, min, hr,
    heartbeats: Math.floor(min * HEARTBEATS_PER_MIN),
    breaths: Math.floor(min * BREATHS_PER_MIN),
    blinks: Math.floor(min * BLINKS_PER_MIN),
    sleeps: Math.floor(days),
    meals: Math.floor(days * 3),
    fullMoons: Math.floor(days / 29.53),
    weekends: Math.floor(days / 7),
    laughs: Math.floor(days * 15),
    words: Math.floor(days * 16000),
    kilometers: Math.floor(days * 5),
  };
}

function formatAge(d) {
  return `${Math.floor(d.years)}y ${Math.floor(d.days % 365.25)}d ` +
         `${Math.floor(d.hr % 24)}h ${Math.floor(d.min % 60)}m ${Math.floor(d.sec % 60)}s`;
}

function tick() {
  const d = calc();
  document.getElementById('live-age').textContent = formatAge(d);

  const pct = Math.min(100, (d.years / AVG_LIFESPAN_YEARS) * 100);
  document.getElementById('progress-pct').textContent = pct.toFixed(2) + '%';
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-note').textContent =
    `Based on an average lifespan of ${AVG_LIFESPAN_YEARS} years, you've lived ${pct.toFixed(1)}% of your life.`;

  const stats = [
    { emoji: '📅', value: fmt(d.days), label: 'Days alive' },
    { emoji: '⏰', value: fmt(d.hr), label: 'Hours' },
    { emoji: '❤️', value: fmt(d.heartbeats), label: 'Heartbeats' },
    { emoji: '🌬️', value: fmt(d.breaths), label: 'Breaths' },
    { emoji: '👁️', value: fmt(d.blinks), label: 'Blinks' },
    { emoji: '🌙', value: fmt(d.fullMoons), label: 'Full moons' },
    { emoji: '🍽️', value: fmt(d.meals), label: 'Meals eaten' },
    { emoji: '😴', value: fmt(d.sleeps), label: 'Nights slept' },
    { emoji: '🎉', value: fmt(d.weekends), label: 'Weekends' },
    { emoji: '😂', value: fmt(d.laughs), label: 'Laughs' },
    { emoji: '🗣️', value: fmt(d.words), label: 'Words spoken' },
    { emoji: '🚶', value: fmt(d.kilometers), label: 'KM walked' },
  ];
  document.getElementById('stats-grid').innerHTML = stats.map(s => `
    <div class="stat-card">
      <span class="emoji">${s.emoji}</span>
      <span class="value">${s.value}</span>
      <span class="label">${s.label}</span>
    </div>`).join('');
}

function renderWeeks() {
  const birth = new Date(birthDate);
  const now = new Date();
  const weeksLived = Math.floor((now - birth) / (1000 * 60 * 60 * 24 * 7));
  const totalWeeks = 52 * AVG_LIFESPAN_YEARS;
  const grid = document.getElementById('weeks-grid');
  let html = '';
  for (let i = 0; i < totalWeeks; i++) {
    let cls = 'week-dot';
    if (i < weeksLived) cls += ' lived';
    else if (i === weeksLived) cls += ' current';
    html += `<div class="${cls}"></div>`;
  }
  grid.innerHTML = html;
}

function shareCard() {
  const d = calc();
  const W = 1080, H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#ff2d75');
  grad.addColorStop(0.5, '#8b5cf6');
  grad.addColorStop(1, '#06b6d4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(5,5,16,0.85)';
  roundRect(ctx, 60, 60, W - 120, H - 120, 40);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 56px -apple-system, system-ui, sans-serif';
  ctx.fillText('LifeClock', W / 2, 180);

  ctx.fillStyle = '#8888a8';
  ctx.font = '600 28px -apple-system, system-ui, sans-serif';
  ctx.fillText('I HAVE BEEN ALIVE FOR', W / 2, 280);

  ctx.fillStyle = '#ff2d75';
  ctx.font = 'bold 160px -apple-system, system-ui, sans-serif';
  ctx.fillText(fmt(d.days), W / 2, 460);

  ctx.fillStyle = '#fff';
  ctx.font = '600 48px -apple-system, system-ui, sans-serif';
  ctx.fillText('DAYS', W / 2, 530);

  const lines = [
    ['❤️', 'Heartbeats', fmt(d.heartbeats)],
    ['🌬️', 'Breaths', fmt(d.breaths)],
    ['🌙', 'Full moons', fmt(d.fullMoons)],
    ['🍽️', 'Meals', fmt(d.meals)],
    ['😴', 'Sleeps', fmt(d.sleeps)],
  ];
  lines.forEach((l, i) => {
    const y = 640 + i * 76;
    ctx.textAlign = 'left';
    ctx.font = '40px -apple-system, system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(l[0], 130, y);
    ctx.fillStyle = '#8888a8';
    ctx.font = '500 32px -apple-system, system-ui, sans-serif';
    ctx.fillText(l[1], 200, y);
    ctx.fillStyle = '#ff2d75';
    ctx.font = 'bold 44px -apple-system, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(l[2], W - 130, y);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#666';
  ctx.font = '500 26px -apple-system, system-ui, sans-serif';
  ctx.fillText('lifeclock · your life in numbers', W / 2, H - 100);

  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifeclock-card.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('✓ Card downloaded!');
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* Animated starfield background */
function initStars() {
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [], w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    stars = [];
    const count = Math.floor((w * h) / 8000);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2,
        a: Math.random(), speed: Math.random() * 0.02 + 0.005,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    stars.forEach(s => {
      s.a += s.speed;
      const alpha = 0.3 + Math.abs(Math.sin(s.a)) * 0.7;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
}

initStars();
render();