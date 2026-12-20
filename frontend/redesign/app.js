/* SantaVerse redesign: the same component that runs on the Claude design canvas,
   mounted with Vue 3 so it works as a plain page in this repo.
   Open /redesign/ (or /redesign/?page=matching) to start on a given room. */
"use strict";
(function installBootDiagnostics() {
  function showBootError(value) {
    const panel = document.getElementById("boot-error");
    const text = document.getElementById("boot-error-text");
    if (!panel || !text) return;
    const message = value && value.message ? value.message : String(value || "Unknown startup error");
    text.textContent = message;
    panel.hidden = false;
  }
  window.__svShowBootError = showBootError;
  window.addEventListener("error", (event) => showBootError(event.error || event.message));
  window.addEventListener("unhandledrejection", (event) => showBootError(event.reason));
  window.setTimeout(() => {
    const app = document.getElementById("app");
    if (app && !app.firstElementChild) {
      const template = document.getElementById("sv-template");
      const details = [
        "The redesign did not mount even though its files loaded successfully.",
        "Vue: " + (window.Vue && Vue.version ? Vue.version : "not available"),
        "Template characters: " + (template ? template.textContent.length : "template missing"),
        "Rendered nodes: " + app.childNodes.length,
        "Rendered HTML: " + (app.innerHTML || "(empty)").slice(0, 240)
      ];
      showBootError(details.join("\n"));
    }
  }, 1800);
})();
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch, cb) {
      const p = typeof patch === "function" ? patch(this.state, this.props) : patch;
      Object.assign(this.state, p);
      if (cb) cb();
    }
    forceUpdate() { this.state.__tick = (this.state.__tick || 0) + 1; }
  }

class Component extends DCLogic {
  constructor(...a) {
    super(...a);
    const start = (this.props && this.props.startPage) || 'home';
    this.timers = [];
    this.rung = new Set();
    this.state = Object.assign({}, this.state || {}, {
      page: start, door: 'idle', doorTarget: 'account', mapOpen: false,
      sound: false, snowOn: true, now: Date.now(), toast: '',
      ringIdx: -1, stackOpen: false, stackMsg: '', stockOpen: -1, stockingMsg: 'Psst… tap a stocking to peek inside.',
      role: 'org', demoReveal: false, snowmanTalk: false, snowmanN: 0, waving: false,
      authTab: 'in', email: '', pw: '', dispName: '', signedIn: false, authErr: '',
      avatar: 'av-elf', avBg: '#FDE2EA', revoked: [], delText: '', deleted: false,
      groups: this.seedGroups(), gi: 0, newGroupName: '', newPerson: '', budgetBad: false,
      code: 'JOLLY7', copied: false,
      match: null, bought: [], dropped: [], changed: [], drawing: false, flip: false, repaired: false,
      ruleCouple: true, ruleRepeat: true, ruleProtect: true, dropPick: 'rohan',
      log: [{ icon: '#i-sparkle', color: '#E08E00', text: 'Seven elves are waiting. Choose your rules and press Draw names.' }],
      peek: false,
      wishlist: ['A cosy fantasy novel', 'Hot cocoa with marshmallows', 'Fuzzy winter socks'], newWish: '',
      interests: ['Books', 'Coffee'], aiBudget: 1500, gemini: false, thinking: false, recSeed: 0,
      messages: [
        { from: 'giftee', text: 'Hi Santa! I love anything cosy and purple.' },
        { from: 'santa', text: 'Noted! Are you more of a tea or a coffee person?' },
        { from: 'giftee', text: 'Coffee, always. Strong enough to wake a reindeer.' }
      ], draft: '', rateLeft: 5, typing: false, stage: 2,
      notes: [
        { text: 'The snow globe made my whole week. Thank you, mystery elf!', bg: '#FFE1EC', rot: -3 },
        { text: 'How did you know I needed new paints? Pure magic.', bg: '#FFF1C9', rot: 2 },
        { text: 'Best socks I have ever owned. I am wearing them now.', bg: '#DDF5E6', rot: -1.5 }
      ], noteDraft: '',
      guesses: [], guessMsg: 'Pick the elf you suspect. You have unlimited guesses!', guessWin: false,
      cardTheme: 0, sticker: 0, cardMsg: 'Merry Christmas, Kabir!', cardSent: false,
      lightbox: -1, curtain: false,
      dbCloud: false, s3: false, access: 'idle', testStep: -1, testsRunning: false,
      notify: false
    });
    this.setRoot = (el) => { this.root = el; };
    this.setCanvas = (el) => { this.cv = el; };
    this.onMove = (e) => this.snowPointer(e, false);
    this.onDown = (e) => this.snowPointer(e, true);
  }

  // ---------- data ----------
  seedGroups() {
    return [
      { name: 'Office Party 2026', sym: '#s-gift', color: '#B8434F', budget: 1500, cur: 'INR', date: '2026-12-24', people: ['Isha', 'Aarav', 'Meera', 'Kabir', 'Priya', 'Rohan', 'Zoya', 'Dev'], phase: 'Gathering' },
      { name: 'Family Christmas', sym: '#s-gift2', color: '#2F6B4F', budget: 2500, cur: 'INR', date: '2026-12-25', people: ['Isha', 'Mum', 'Dad', 'Nani', 'Arjun', 'Tara'], phase: 'Drawn' },
      { name: 'College Gang', sym: '#s-bell', color: '#8C42F0', budget: 40, cur: 'USD', date: '2026-12-23', people: ['Isha', 'Sam', 'Neha', 'Vikram', 'Ana'], phase: 'Revealed' }
    ];
  }
  pages() {
    return [
      { key: 'home', short: 'Home', title: 'User Experience & Platform', no: 1, icon: '#i-home', color: '#25362E' },
      { key: 'account', short: 'Account', title: 'Account & Profile', no: 2, icon: '#i-user', color: '#8C42F0' },
      { key: 'exchange', short: 'Exchanges', title: 'Gift Exchange Management', no: 3, icon: '#i-users', color: '#2F7BFF' },
      { key: 'matching', short: 'Matching', title: 'Intelligent Matching Engine', no: 4, icon: '#i-shuffle', color: '#2F6B4F' },
      { key: 'ai', short: 'Santa AI', title: 'Santa AI & Recommendations', no: 5, icon: '#i-sparkle', color: '#E08E00' },
      { key: 'social', short: 'Social', title: 'Social Gifting', no: 6, icon: '#i-chat', color: '#E0287A' },
      { key: 'celebrate', short: 'Celebrate', title: 'Celebration & Memories', no: 7, icon: '#i-star', color: '#B8434F' },
      { key: 'infra', short: 'Workshop', title: 'Infrastructure, Security & Storage', no: 8, icon: '#i-server', color: '#3E4C63' }
    ];
  }
  people() {
    return [
      { id: 'you', name: 'Isha', av: '#av-elf', bg: '#FDE2EA' },
      { id: 'aarav', name: 'Aarav', av: '#av-deer', bg: '#FFF1C9' },
      { id: 'meera', name: 'Meera', av: '#av-penguin', bg: '#DCEBFF' },
      { id: 'kabir', name: 'Kabir', av: '#av-snow', bg: '#DDF5E6' },
      { id: 'priya', name: 'Priya', av: '#av-ginger', bg: '#FFE1D2' },
      { id: 'rohan', name: 'Rohan', av: '#av-bear', bg: '#EDE3FF' },
      { id: 'zoya', name: 'Zoya', av: '#av-owl', bg: '#E0F7F9' }
    ];
  }
  lastYear() { return { you: 'kabir', aarav: 'priya', meera: 'rohan', kabir: 'zoya', priya: 'you', rohan: 'aarav', zoya: 'meera' }; }
  catalog() {
    return [
      { name: 'Hot cocoa & mug kit', tags: ['Coffee', 'Cooking'], price: 900, sym: '#s-gift', bg: '#FFE1D2', fg: '#C7772F', kw: 'cocoa' },
      { name: 'Pour-over coffee set', tags: ['Coffee'], price: 1600, sym: '#s-gift2', bg: '#F6E7CC', fg: '#8B4A22', kw: 'coffee' },
      { name: 'Mystery paperback bundle', tags: ['Books'], price: 800, sym: '#s-gift', bg: '#EDE3FF', fg: '#8C42F0', kw: 'novel' },
      { name: 'Fantasy novel box set', tags: ['Books'], price: 1400, sym: '#s-star', bg: '#FFF1C9', fg: '#E08E00', kw: 'fantasy' },
      { name: 'Pocket wireless speaker', tags: ['Music', 'Tech'], price: 1800, sym: '#s-bell', bg: '#DCEBFF', fg: '#2F7BFF', kw: 'music' },
      { name: 'Watercolour starter set', tags: ['Art'], price: 1100, sym: '#s-gift2', bg: '#FFE1EC', fg: '#FF3D8B', kw: 'paint' },
      { name: 'Strategy board game', tags: ['Games'], price: 1500, sym: '#s-gift', bg: '#DDF5E6', fg: '#2F6B4F', kw: 'game' },
      { name: 'Scratch-off travel map', tags: ['Travel', 'Art'], price: 950, sym: '#s-star', bg: '#E0F7F9', fg: '#0FB5C7', kw: 'travel' },
      { name: 'Cable-knit cosy socks trio', tags: ['Cooking', 'Books'], price: 500, sym: '#s-stocking', bg: '#FDE2EA', fg: '#B8434F', kw: 'socks' },
      { name: 'Instant camera film pack', tags: ['Tech', 'Travel', 'Art'], price: 2400, sym: '#s-gift2', bg: '#EDE3FF', fg: '#8C42F0', kw: 'camera' },
      { name: 'Succulent trio in painted pots', tags: ['Plants'], price: 700, sym: '#s-tree', bg: '#DDF5E6', fg: '#2F6B4F', kw: 'plant' },
      { name: 'Sleep headphones headband', tags: ['Music', 'Tech'], price: 2200, sym: '#s-gift', bg: '#DCEBFF', fg: '#2F7BFF', kw: 'headphones' },
      { name: 'Indoor herb garden', tags: ['Plants', 'Cooking'], price: 1200, sym: '#s-holly', bg: '#DDF5E6', fg: '#2F6B4F', kw: 'herb' },
      { name: 'Retro puzzle cube set', tags: ['Games', 'Tech'], price: 600, sym: '#s-gift2', bg: '#FFF1C9', fg: '#E08E00', kw: 'puzzle' }
    ];
  }

  // ---------- lifecycle ----------
  componentDidMount() {
    this.tick = setInterval(() => this.setState({ now: Date.now() }), 1000);
    this.mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    this.onMq = () => { if (this.reduced()) this.stopSnow(); else if (this.state.snowOn) this.startSnow(); };
    if (this.mq && this.mq.addEventListener) this.mq.addEventListener('change', this.onMq);
    this.onResize = () => this.sizeCanvas();
    window.addEventListener('resize', this.onResize);
    if (!this.reduced()) this.startSnow();
  }
  componentDidUpdate(prev) {
    if (prev && this.props.startPage && prev.startPage !== this.props.startPage) this.setState({ page: this.props.startPage });
  }
  componentWillUnmount() {
    clearInterval(this.tick);
    this.timers.forEach(clearTimeout);
    this.stopSnow();
    window.removeEventListener('resize', this.onResize);
    if (this.mq && this.mq.removeEventListener) this.mq.removeEventListener('change', this.onMq);
  }
  reduced() { return !!(this.mq && this.mq.matches); }
  later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; }
  toast(msg) { clearTimeout(this.toastT); this.setState({ toast: msg }); this.toastT = this.later(() => this.setState({ toast: '' }), 2800); }

  // ---------- sound ----------
  audio() {
    if (!this.state.sound) return null;
    try { if (!this.ac) this.ac = new (window.AudioContext || window.webkitAudioContext)(); return this.ac; } catch (e) { return null; }
  }
  chime(freqs, gap) {
    const ac = this.audio(); if (!ac) return;
    const t0 = ac.currentTime + 0.02; gap = gap || 0.09;
    freqs.forEach((f, i) => {
      [[f, 'triangle', 0.16], [f * 2, 'sine', 0.05]].forEach(([fr, type, vol]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t0 + i * gap);
        g.gain.exponentialRampToValueAtTime(vol, t0 + i * gap + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * gap + 0.9);
        o.connect(g).connect(ac.destination); o.start(t0 + i * gap); o.stop(t0 + i * gap + 1);
      });
    });
  }
  jingle() {
    const E = 659, G = 784, C = 523, D = 587, F = 698;
    this.chime([E, E, E, 0, E, E, E, 0, E, G, C, D, E, 0, F, F, F, F, F, E, E, E].map(f => f || 1), 0.2);
  }

  // ---------- navigation & doors ----------
  scrollTop() {
    try { if (this.root) this.root.scrollIntoView({ block: 'start' }); window.scrollTo(0, 0); } catch (e) {}
  }
  go(key) {
    if (this.state.door !== 'idle') return;
    this.setState({ mapOpen: false });
    if (key === this.state.page) { this.scrollTop(); return; }
    if (this.reduced()) { this.setState({ page: key }); this.scrollTop(); return; }
    this.setState({ door: 'enter', doorTarget: key });
    this.later(() => { this.setState({ door: 'open' }); this.chime([523, 659, 784, 1046]); }, 520);
    this.later(() => this.setState({ door: 'walk' }), 1550);
    this.later(() => { this.setState({ page: key }); this.scrollTop(); }, 2600);
    this.later(() => this.setState({ door: 'arrive' }), 2700);
    this.later(() => this.setState({ door: 'idle' }), 3500);
  }

  // ---------- snow engine ----------
  sizeCanvas() {
    const cv = this.cv; if (!cv) return;
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = (W * H > 2600000) ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    this.W = W; this.H = H; this.dpr = dpr;
    const n = Math.min(240, Math.round(W * Math.min(H, 1200) / 9000));
    const fl = this.flakes || [];
    while (fl.length < n) fl.push(this.newFlake(true));
    fl.length = n; this.flakes = fl;
  }
  newFlake(anyY) {
    const r = 1.2 + Math.random() * 2.8;
    return { x: Math.random() * (this.W || 1200), y: anyY ? Math.random() * (this.H || 800) : -10 - Math.random() * 60, r, vy: 0.45 + r * 0.32 + Math.random() * 0.3, ph: Math.random() * 6.28, sw: 0.3 + Math.random() * 0.6, vx: 0 };
  }
  startSnow() {
    if (this.raf || !this.cv) return;
    this.ctx = this.cv.getContext('2d');
    this.surf = this.surf || new Map();
    this.clumps = this.clumps || [];
    this.sizeCanvas();
    this.lastT = 0; this.scanT = 0;
    const loop = (t) => { this.raf = requestAnimationFrame(loop); this.frame(t); };
    this.raf = requestAnimationFrame(loop);
  }
  stopSnow() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    if (this.ctx && this.cv) this.ctx.clearRect(0, 0, this.cv.width, this.cv.height);
  }
  scanSurfaces() {
    if (!this.root) return;
    const els = this.root.querySelectorAll('[data-snow]');
    const seen = new Set();
    els.forEach((el) => {
      seen.add(el);
      const r = el.getBoundingClientRect();
      if (r.width < 20) return;
      let s = this.surf.get(el);
      const cols = Math.max(2, Math.ceil(r.width / 3));
      if (!s || s.cols !== cols) {
        const ground = el.getAttribute('data-snow') === 'ground';
        const max = ground ? 80 : (parseFloat(el.getAttribute('data-snow')) || 10);
        let rad = 0; try { rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; } catch (e) {}
        const ins = Math.min(rad * 0.55, r.width / 2 - 4, r.height * 0.5);
        const h = new Float32Array(cols), cap = new Float32Array(cols);
        for (let i = 0; i < cols; i++) {
          const px = i * 3, edge = Math.min(px - ins, r.width - ins - px);
          cap[i] = edge <= 0 ? 0 : max * Math.min(1, Math.pow(edge / (max * 1.6 + 8), 0.6));
          h[i] = ground ? 10 + Math.random() * 4 : cap[i] * (0.25 + Math.random() * 0.12);
        }
        const nav = !!el.closest('.nav');
        s = { el, cols, h, cap, max, ground, nav, button: el.matches('button, a') };
        this.smooth(s, 3);
        this.surf.set(el, s);
      }
    });
    this.surf.forEach((s, el) => { if (!seen.has(el) || !el.isConnected) this.surf.delete(el); });
  }
  smooth(s, passes) {
    const h = s.h, cap = s.cap, n = s.cols;
    for (let p = 0; p < passes; p++) {
      for (let i = 0; i < n - 1; i++) {
        const d = h[i] - h[i + 1];
        if (d > 1.4) { const m = (d - 1.4) * 0.45; h[i] -= m; h[i + 1] += m; }
        else if (d < -1.4) { const m = (-d - 1.4) * 0.45; h[i] += m; h[i + 1] -= m; }
      }
      for (let i = 0; i < n; i++) if (h[i] > cap[i]) h[i] = cap[i];
    }
  }
  deposit(s, c, amt) {
    for (let k = -3; k <= 3; k++) {
      const i = c + k; if (i < 0 || i >= s.cols) continue;
      const w = Math.exp(-(k * k) / 4);
      s.h[i] = Math.min(s.cap[i], s.h[i] + amt * w);
    }
    s.dirty = true;
  }
  frame(t) {
    const ctx = this.ctx, cv = this.cv; if (!ctx || !cv) return;
    if (document.hidden) return;
    const dt = this.lastT ? Math.min(2.5, (t - this.lastT) / 16.67) : 1; this.lastT = t;
    if (!this.scanT || t - this.scanT > 450) { this.scanT = t; this.scanSurfaces(); }
    const W = this.W, H = this.H;
    let navB = 0; const navEl = this.root && this.root.querySelector('.nav');
    if (navEl) navB = navEl.getBoundingClientRect().bottom;
    const vis = [];
    let ground = null;
    this.surf.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.r = r;
      if (s.ground) ground = s;
      if (r.bottom < -40 || r.top > H + 40 || r.width < 20) return;
      if (!s.nav && r.top < navB) return;
      if (s.fade === undefined) s.fade = s.el.classList.contains('jr-node');
      if (s.fade) { let o = 1; try { o = parseFloat(getComputedStyle(s.el).opacity); } catch (e) {} if (o < 0.95) return; }
      vis.push(s);
    });
    const land = (p, py, prob, amt) => {
      for (let j = 0; j < vis.length; j++) {
        const s = vis[j], r = s.r;
        if (p.x < r.left || p.x > r.right) continue;
        const c = Math.min(s.cols - 1, Math.max(0, Math.floor((p.x - r.left) / 3)));
        if (s.cap[c] <= 0) continue;
        const top = r.top - s.h[c];
        if (py <= top && p.y >= top && p.y < r.top + 14) {
          if (Math.random() < prob) { this.deposit(s, c, amt); return true; }
          return false;
        }
      }
      return false;
    };
    const ptr = this.ptr;
    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      const py = f.y;
      f.ph += 0.03 * dt;
      if (ptr && t - ptr.t < 200) {
        const dx = f.x - ptr.x, dy = f.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { f.vx += ptr.vx * 0.02 * dt; }
      }
      f.vx *= 0.96;
      f.x += (Math.sin(f.ph) * f.sw + f.vx) * dt;
      f.y += f.vy * dt;
      if (f.x < -10) f.x = W + 8; else if (f.x > W + 10) f.x = -8;
      if (land(f, py, 0.6, f.r * 0.5)) { Object.assign(f, this.newFlake(false)); continue; }
      if (f.y > H + 8) {
        if (ground && ground.r && ground.r.top > H) { const c = Math.floor(f.x / Math.max(1, ground.r.width) * ground.cols); if (c >= 0 && c < ground.cols) this.deposit(ground, c, 0.05); }
        Object.assign(f, this.newFlake(false));
      }
    }
    const cl = this.clumps;
    for (let i = cl.length - 1; i >= 0; i--) {
      const p = cl[i], py = p.y;
      p.vy += 0.22 * dt; p.vx *= 0.99;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.vy > 0 && land(p, py, 1, p.r * 0.7)) { cl.splice(i, 1); continue; }
      if (p.y > H + 20) cl.splice(i, 1);
    }
    for (let j = 0; j < vis.length; j++) if (vis[j].dirty) { this.smooth(vis[j], 1); vis[j].dirty = false; }

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(90,120,170,.35)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1.5;
    for (let j = 0; j < vis.length; j++) {
      const s = vis[j], r = s.r, h = s.h;
      ctx.beginPath();
      ctx.moveTo(r.left, r.top + 1);
      for (let i = 0; i < s.cols; i++) ctx.lineTo(r.left + i * 3 + 1.5, r.top + 1 - h[i]);
      ctx.lineTo(r.left + s.cols * 3, r.top + 1);
      ctx.closePath(); ctx.fill();
    }
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    for (let i = 0; i < this.flakes.length; i++) { const f = this.flakes[i]; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = '#fff';
    for (let i = 0; i < cl.length; i++) { const p = cl[i]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
  }
  snowPointer(e, down) {
    if (!down) this.parallax(e);
    const now = performance.now();
    const prev = this.ptr;
    const vx = prev ? (e.clientX - prev.x) : 0, vy = prev ? (e.clientY - prev.y) : 0;
    this.ptr = { x: e.clientX, y: e.clientY, vx, vy, t: now };
    if (!this.raf || !this.surf) return;
    const speed = Math.min(30, Math.hypot(vx, vy));
    const px = e.clientX, py = e.clientY;
    this.surf.forEach((s) => {
      const r = s.r; if (!r || px < r.left - 12 || px > r.right + 12) return;
      if (py < r.top - s.max - 26 || py > r.bottom) return;
      const inside = py >= r.top && py <= r.bottom;
      if (inside && !s.button) return;
      if (inside && s.button) {
        if (down) return;
        let spawned = 0;
        for (let i = 0; i < s.cols; i += 2) {
          if (s.h[i] < 1.2) continue;
          const take = s.h[i] * 0.22; s.h[i] -= take; if (i + 1 < s.cols) s.h[i + 1] -= Math.min(s.h[i + 1], take);
          if (spawned < 26 && Math.random() < 0.5) { this.spawnClump(r.left + i * 3, r.top - s.h[i], (Math.random() - 0.5) * 3, -1.5 - Math.random() * 2.5); spawned++; }
        }
        return;
      }
      const c0 = Math.floor((px - r.left) / 3);
      const rad = down ? (s.ground ? 16 : 9) : 6;
      const strength = down ? 0.85 : Math.min(0.9, 0.25 + speed / 18);
      let spawned = 0;
      for (let k = -rad; k <= rad; k++) {
        const i = c0 + k; if (i < 0 || i >= s.cols) continue;
        const top = r.top - s.h[i];
        if (!down && py < top - 14) continue;
        if (s.h[i] < 0.6) continue;
        const take = s.h[i] * strength * (1 - Math.abs(k) / (rad + 1));
        s.h[i] -= take;
        if (spawned < (down ? 70 : 18) && Math.random() < Math.min(1, take / 2)) {
          this.spawnClump(r.left + i * 3, top, vx * 0.35 + (Math.random() - 0.5) * (down ? 6 : 2.5), (down ? -5 : -1.8) - Math.random() * (down ? 5 : 2.5) + Math.min(0, vy * 0.2));
          spawned++;
        }
      }
      if (down && spawned > 6) this.chime([880, 1175], 0.06);
    });
  }
  parallax(e) {
    if (this.reduced() || !this.root) return;
    if (this.plxT && performance.now() - this.plxT < 30) return;
    this.plxT = performance.now();
    const W = window.innerWidth || 1, H = window.innerHeight || 1;
    const dx = (e.clientX / W - 0.5), dy = (e.clientY / H - 0.5);
    this.root.querySelectorAll('[data-depth]').forEach((el) => {
      const d = parseFloat(el.getAttribute('data-depth')) || 0;
      el.style.transform = 'translate3d(' + (dx * d).toFixed(1) + 'px,' + (dy * d).toFixed(1) + 'px,0)';
    });
  }
  spawnClump(x, y, vx, vy) {
    if (!this.clumps || this.clumps.length > 500) return;
    this.clumps.push({ x, y, vx, vy, r: 1.4 + Math.random() * 2.2 });
  }

  // ---------- matching engine ----------
  allowed(g, r) {
    if (g === r) return false;
    if (this.state.ruleCouple && ((g === 'aarav' && r === 'meera') || (g === 'meera' && r === 'aarav'))) return false;
    if (this.state.ruleRepeat && this.lastYear()[g] === r) return false;
    return true;
  }
  name(id) { const p = this.people().find(x => x.id === id); return p ? p.name : id; }
  drawNames() {
    if (this.state.drawing) return;
    this.setState({ drawing: true, log: [{ icon: '#i-shuffle', color: '#B8434F', text: 'Shuffling the names in the big red hat…' }] });
    this.chime([392, 494, 587, 784], 0.07);
    this.later(() => {
      const S = this.state;
      const active = this.people().map(p => p.id).filter(id => !S.dropped.includes(id));
      const fixed = {};
      if (S.ruleProtect && S.match) S.bought.forEach(g => { const r = S.match[g]; if (active.includes(g) && r && active.includes(r) && this.allowed(g, r)) fixed[g] = r; });
      const givers = active.filter(g => !fixed[g]);
      const pool = active.filter(r => !Object.values(fixed).includes(r));
      let found = null;
      for (let tries = 0; tries < 6000 && !found; tries++) {
        const sh = pool.slice();
        for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
        if (givers.every((g, i) => this.allowed(g, sh[i]))) { found = {}; givers.forEach((g, i) => { found[g] = sh[i]; }); }
      }
      if (!found) { this.setState({ drawing: false, log: [{ icon: '#i-alert', color: '#8E2B36', text: 'No fair draw exists with these rules. Try relaxing one.' }] }); return; }
      const match = Object.assign({}, fixed, found);
      const log = [
        { icon: '#i-check', color: '#2F6B4F', text: 'Everyone has exactly one giftee and nobody drew themselves.' },
        { icon: S.ruleCouple ? '#i-check' : '#i-x', color: S.ruleCouple ? '#2F6B4F' : '#5B6A5F', text: S.ruleCouple ? 'Aarav and Meera were kept apart.' : 'Partners rule is off.' },
        { icon: S.ruleRepeat ? '#i-history' : '#i-x', color: S.ruleRepeat ? '#8C42F0' : '#5B6A5F', text: S.ruleRepeat ? 'No one got the same person as in 2025.' : 'Repeats from 2025 are allowed.' }
      ];
      if (Object.keys(fixed).length) log.push({ icon: '#i-lock', color: '#E08E00', text: Object.keys(fixed).length + ' bought gift(s) kept their giftee.' });
      this.setState({ match, drawing: false, changed: [], repaired: false, flip: !S.flip, log });
      this.chime([784, 988, 1175, 1568], 0.08);
    }, 1100);
  }
  repairMatch() {
    const S = this.state;
    if (!S.match) { this.toast('Draw names first, then try a dropout.'); return; }
    const d = S.dropPick;
    if (S.dropped.includes(d)) { this.toast(this.name(d) + ' has already left the circle.'); return; }
    const match = Object.assign({}, S.match);
    const g = Object.keys(match).find(k => match[k] === d);
    const r = match[d];
    delete match[d];
    const changed = [];
    const log = [{ icon: '#i-alert', color: '#8E2B36', text: this.name(d) + ' dropped out.' }];
    if (g && r && g !== r && this.allowed(g, r)) {
      match[g] = r; changed.push(g);
      log.push({ icon: '#i-wrench', color: '#E08E00', text: this.name(g) + ' now gifts ' + this.name(r) + '. That single change closes the circle.' });
    } else if (g && r) {
      const x = Object.keys(match).find(k => k !== g && !(S.ruleProtect && S.bought.includes(k)) && this.allowed(g, match[k]) && this.allowed(k, r));
      if (x) {
        const y = match[x]; match[g] = y; match[x] = r; changed.push(g, x);
        log.push({ icon: '#i-wrench', color: '#E08E00', text: 'A two-person swap: ' + this.name(g) + ' takes ' + this.name(y) + ' and ' + this.name(x) + ' takes ' + this.name(r) + '.' });
      } else {
        this.toast('No repair fits these rules. Try a fresh draw.'); return;
      }
    }
    if (g && S.bought.includes(g)) log.push({ icon: '#i-lock', color: '#8C42F0', text: this.name(g) + ' had already bought a gift for ' + this.name(d) + '. It is flagged to re-gift or return.' });
    const locked = S.bought.filter(b => !changed.includes(b) && b !== d).length;
    if (S.ruleProtect && locked) log.push({ icon: '#i-shield', color: '#2F6B4F', text: locked + ' purchased gift(s) were left untouched.' });
    this.setState({ match, dropped: S.dropped.concat([d]), changed, repaired: true, flip: !S.flip, log });
    this.chime([523, 440, 587, 698], 0.09);
  }
  resetMatch() {
    this.setState({ match: null, dropped: [], bought: [], changed: [], repaired: false, log: [{ icon: '#i-sparkle', color: '#E08E00', text: 'Fresh start. Seven elves are waiting.' }] });
  }
  boardGeometry() {
    const ppl = this.people(), N = ppl.length, pos = {};
    ppl.forEach((p, i) => { const a = (-90 + i * 360 / N) * Math.PI / 180; pos[p.id] = [230 + 175 * Math.cos(a), 230 + 175 * Math.sin(a)]; });
    return pos;
  }
  edgePaths(match, which) {
    const pos = this.boardGeometry(); let lines = '', heads = '';
    if (!match) return { lines: 'M0 0', heads: 'M0 0' };
    Object.keys(match).forEach((g) => {
      if (which && !which.includes(g)) return;
      if (!which && this.state.changed.includes(g)) return;
      const r = match[g]; if (!pos[g] || !pos[r]) return;
      const [ax, ay] = pos[g], [bx, by] = pos[r];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const o = 7, sh = 50;
      const sx = ax + ux * sh + nx * o, sy = ay + uy * sh + ny * o, ex = bx - ux * sh + nx * o, ey = by - uy * sh + ny * o;
      lines += 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'L' + (ex - ux * 8).toFixed(1) + ' ' + (ey - uy * 8).toFixed(1);
      heads += 'M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + (ex - ux * 16 + nx * 8).toFixed(1) + ' ' + (ey - uy * 16 + ny * 8).toFixed(1) + 'L' + (ex - ux * 16 - nx * 8).toFixed(1) + ' ' + (ey - uy * 16 - ny * 8).toFixed(1) + 'Z';
    });
    return { lines: lines || 'M0 0', heads: heads || 'M0 0' };
  }

  // ---------- helpers ----------
  pad(n) { return String(n).padStart(2, '0'); }
  countdown() {
    const now = new Date(this.state.now);
    let x = new Date(now.getFullYear(), 11, 25);
    if (x - now < 0) x = new Date(now.getFullYear() + 1, 11, 25);
    let s = Math.max(0, Math.floor((x - now) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    return { d: String(d), h: this.pad(h), m: this.pad(m), s: this.pad(s) };
  }
  money(v, cur) {
    try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur || 'INR', maximumFractionDigits: 0 }).format(v); } catch (e) { return cur + ' ' + v; }
  }
  qrPath(code) {
    const N = 21, on = [];
    let seed = 0; for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const finder = (x, y) => (x >= 0 && x < 7 && y >= 0 && y < 7) && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4));
    const inF = (x, y, fx, fy) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7;
    let d = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let v;
      if (inF(x, y, 0, 0)) v = finder(x, y);
      else if (inF(x, y, 14, 0)) v = finder(x - 14, y);
      else if (inF(x, y, 0, 14)) v = finder(x, y - 14);
      else if (y === 6) v = x % 2 === 0; else if (x === 6) v = y % 2 === 0;
      else v = rnd() > 0.52;
      if (v) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    return d;
  }

  renderVals() {
    const S = this.state, P = this.pages(), page = S.page;
    const pg = P.find(p => p.key === page) || P[0];
    const target = P.find(p => p.key === S.doorTarget) || P[1];
    const go = (k) => () => this.go(k);
    const swCls = (on) => on ? 'switch on' : 'switch';
    const pill = (on) => on ? 'btn b-red b-sm' : 'btn b-ghost b-sm';

    // nav & map
    const navItems = P.map(p => ({ short: p.short, icon: p.icon, cls: p.key === page ? 'nl on' : 'nl', go: go(p.key) }));
    const nodeStyle = {
      home: ['#25362E', '#fff', '#141E19', 'Animated storytelling, interactive demo, PWA, notifications and easter eggs.'],
      account: ['#8C42F0', '#fff', '#5B21B6', 'Email or Google sign-in, festive avatars, sessions and account deletion.'],
      exchange: ['#2F7BFF', '#fff', '#1D4FB8', 'Groups, invites by link, code or QR, budgets, currencies and deadlines.'],
      matching: ['#2F6B4F', '#fff', '#1A2722', 'SmartMatch and SmartRepair, exclusions, gift protection and secret reveals.'],
      ai: ['#FFC23C', '#3A1D00', '#B86E00', 'Private wishlists, personalised picks, compatibility scores and shopping links.'],
      social: ['#FF3D8B', '#3A0016', '#B0175E', 'Anonymous messages, reporting and rate limits, thank-you notes and gift tracking.'],
      celebrate: ['#5FE0EC', '#06343A', '#0B8A97', 'Guess-your-Santa game, greeting cards, memories, the grand reveal and countdown.']
    };
    const node = (p) => ({ no: p.no, title: p.title, icon: p.icon, bg: nodeStyle[p.key][0], fg: nodeStyle[p.key][1], sh: nodeStyle[p.key][2], desc: nodeStyle[p.key][3], go: go(p.key), width: p.key === 'matching' ? 'min(780px, 100%)' : 'min(580px, 100%)' });
    const chainTop = P.slice(0, 4).map(node);
    const chainBranch = P.slice(4, 7).map(node);
    const mapItems = P.map((p, i) => ({ no: p.no, title: p.title, icon: p.icon, go: go(p.key), indent: i >= 4 && i <= 6 ? '28px' : '0', bg: p.key === page ? p.color : '#fff', fg: p.key === page ? '#fff' : '#25362E', border: p.key === page ? p.color : '#E8D6B4', here: p.key === page ? 'You are here' : 'Walk in' }));
    const nextMap = { account: ['exchange'], exchange: ['matching'], matching: ['ai', 'social', 'celebrate'], ai: ['social', 'celebrate', 'infra'], social: ['ai', 'celebrate', 'infra'], celebrate: ['ai', 'social', 'infra'], infra: ['home'] };
    const nextKeys = nextMap[page] || [];
    const nextDoors = nextKeys.map(k => { const p = P.find(x => x.key === k); return { title: p.title, no: p.no, color: p.color, go: go(k) }; });
    const nextTitle = page === 'matching' ? 'Three doors open at once.' : page === 'infra' ? 'Back to the front door.' : nextKeys.length > 1 ? 'Where to next?' : 'The next door awaits.';

    // home
    const orn = [
      ['4%', 150, '#o-stripe', '#FF3D8B', 120, 150, '0 0 120 150', 'pink striped'],
      ['13%', 70, '#o-ball', '#2F7BFF', 104, 130, '0 0 120 150', 'blue'],
      ['23%', 120, '#o-drop', '#8C42F0', 96, 120, '0 0 120 150', 'violet teardrop'],
      ['34%', 40, '#o-star', '#FFC23C', 100, 125, '0 0 120 150', 'golden star'],
      ['45%', 90, '#o-dots', '#B8434F', 110, 138, '0 0 120 150', 'red polka-dot'],
      ['56%', 30, '#o-finial', '#0FB5C7', 88, 140, '0 0 120 190', 'teal finial'],
      ['67%', 50, '#o-ball', '#2F6B4F', 124, 155, '0 0 120 150', 'green'],
      ['79%', 60, '#o-stripe', '#8C42F0', 110, 138, '0 0 120 150', 'violet striped'],
      ['91%', 150, '#o-drop', '#FF3D8B', 110, 138, '0 0 120 150', 'pink teardrop']
    ];
    const notes = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568];
    const ornaments = orn.map((o, i) => ({
      left: o[0], len: o[1], sym: o[2], color: o[3], w: o[4], h: o[5], vb: o[6], name: o[7], ml: -o[4] / 2,
      sw: (5 + (i % 4) * 0.9) + 's', dl: (-i * 0.7) + 's', cls: S.ringIdx === i ? 'ring' : '',
      ring: () => {
        this.setState({ ringIdx: -1 });
        this.later(() => this.setState({ ringIdx: i }), 10);
        this.later(() => { if (this.state.ringIdx === i) this.setState({ ringIdx: -1 }); }, 950);
        this.chime([notes[i]]);
        this.rung.add(i);
        if (this.rung.size === orn.length) { this.rung.clear(); this.toast('You rang every ornament! The elves are applauding.'); }
      }
    }));
    const stockingCols = [['pink', '#FF3D8B', '#FFC23C'], ['violet', '#8C42F0', '#2F7BFF'], ['blue', '#2F7BFF', '#FF3D8B'], ['red', '#B8434F', '#2F6B4F']];
    const stockingLines = ['A pink stocking with a golden gift. Santa AI has more ideas in Room 5.', 'A violet surprise! Every stocking hides a little magic.', 'Blue and bright. Peek in the others too!', 'The red one is the classic. Ho ho ho!'];
    const stockings = stockingCols.map((c, i) => ({ name: c[0], color: c[1], giftColor: c[2], open: S.stockOpen === i, cls: S.stockOpen === i ? 'hang ring' : '', peek: () => { this.setState({ stockOpen: S.stockOpen === i ? -1 : i, stockingMsg: stockingLines[i] }); this.chime([660, 880]); } }));
    const isOrg = S.role === 'org';
    const roleSteps = isOrg
      ? [{ icon: '#i-users', bg: '#2F7BFF', text: 'Invite friends by link, code or QR' }, { icon: '#i-shuffle', bg: '#B8434F', text: 'Draw names with your own house rules' }, { icon: '#i-crown', bg: '#8C42F0', text: 'Host the grand reveal' }]
      : [{ icon: '#i-lock', bg: '#2F6B4F', text: 'See only your own giftee' }, { icon: '#i-sparkle', bg: '#C46F00', text: 'Get gift ideas from Santa AI' }, { icon: '#i-chat', bg: '#E0287A', text: 'Message your giftee anonymously' }];
    const demoNames = [['Isha', '#av-elf'], ['Aarav', '#av-deer'], ['Meera', '#av-penguin'], ['Kabir', '#av-snow'], ['Priya', '#av-ginger'], ['Rohan', '#av-bear'], ['Zoya', '#av-owl'], ['Dev', '#av-santa']];
    const demoPeople = demoNames.map((d, i) => ({ name: d[0], av: d[1], bg: i < 6 ? '#E8F5EC' : '#F6E7CC', op: i < 6 ? 1 : 0.55 }));
    const features = [
      { title: 'SmartMatch', icon: '#i-shuffle', color: '#B8434F', text: 'Fair pairings that respect couples, last year\u2019s matches and every house rule.', go: go('matching') },
      { title: 'SmartRepair', icon: '#i-wrench', color: '#2F6B4F', text: 'Someone drops out? The circle heals itself with the fewest possible changes.', go: go('matching') },
      { title: 'Santa AI', icon: '#i-sparkle', color: '#C46F00', text: 'Personalised gift ideas with compatibility scores, sized to your budget.', go: go('ai') },
      { title: 'Anonymous chat', icon: '#i-chat', color: '#E0287A', text: 'Ask about sizes and colours without ever revealing who you are.', go: go('social') },
      { title: 'Grand reveal', icon: '#i-crown', color: '#8C42F0', text: 'Raise the curtain together and finally discover who had whom.', go: go('celebrate') },
      { title: 'Invite in seconds', icon: '#i-qr', color: '#2F7BFF', text: 'Share a link, a six-letter code or a QR card. Everyone\u2019s in.', go: go('exchange') }
    ];
    const fBgs = ['#FFFBF2', '#F6E7CC', '#FFFBF2', '#F7DDE1', '#FFFBF2', '#D7EADF'], fRots = [-2, 1.5, -1, 2, -1.5, 1];
    features.forEach((f, i) => { f.bg = fBgs[i]; f.rot = fRots[i]; });
    const mq = ['Secret Santa made simple', 'More magic, less planning', 'The joy is in the surprise', 'Draw names in one tap'];
    const mq2 = ['Wishlists', 'SmartMatch', 'Anonymous chat', 'Grand reveal', 'Memories', 'Santa AI'];
    const marquee1 = mq.concat(mq, mq).map(t => ({ text: t })), marquee2 = mq2.concat(mq2, mq2).map(t => ({ text: t }));
    const jrStyle = { home: ['#FFFBF2', '#25362E'], account: ['#EBB8C6', '#25362E'], exchange: ['#BFD7FF', '#25362E'], matching: ['#E9B949', '#25362E'], ai: ['#FFFBF2', '#25362E'], social: ['#F7DDE1', '#25362E'], celebrate: ['#D7EADF', '#25362E'] };
    const jrTop = [];
    P.slice(0, 4).forEach((p, k) => {
      const st = 4 + k * 10;
      if (k) jrTop.push({ isArrow: true, isNode: false, range: 'contain ' + (st - 3) + '% contain ' + (st + 1) + '%' });
      jrTop.push({ isArrow: false, isNode: true, no: p.no, title: p.title, icon: p.icon, desc: nodeStyle[p.key][3], bg: jrStyle[p.key][0], fg: jrStyle[p.key][1], go: go(p.key), range: 'contain ' + st + '% contain ' + (st + 8) + '%' });
    });
    const jrBranch = P.slice(4, 7).map((p, k) => ({ no: p.no, title: p.title, icon: p.icon, desc: nodeStyle[p.key][3], bg: jrStyle[p.key][0], fg: jrStyle[p.key][1], go: go(p.key), range: 'contain ' + (50 + k * 8) + '% contain ' + (58 + k * 8) + '%' }));

    const snowLines = ['Brrr! Hello there, friend.', 'Try brushing the snow off a button. Go on!', 'My hat? Vintage. Very vintage.', 'Room 7 has a grand reveal. You didn\u2019t hear it from me.'];

    // account
    const avNames = [['av-elf', 'Elf'], ['av-deer', 'Reindeer'], ['av-snow', 'Snowman'], ['av-penguin', 'Penguin'], ['av-ginger', 'Gingerbread'], ['av-bear', 'Polar bear'], ['av-santa', 'Santa'], ['av-owl', 'Owl']];
    const avatarOpts = avNames.map(a => ({ sym: '#' + a[0], name: a[1], on: S.avatar === a[0], border: S.avatar === a[0] ? '#B8434F' : '#E8D6B4', pick: () => this.setState({ avatar: a[0] }) }));
    const bgNames = [['Rose', '#FDE2EA'], ['Mint', '#DDF5E6'], ['Sky', '#DCEBFF'], ['Lilac', '#EDE3FF'], ['Butter', '#FFF1C9'], ['Peach', '#FFE1D2']];
    const bgOpts = bgNames.map(c => ({ name: c[0], hex: c[1], on: S.avBg === c[1], ring: S.avBg === c[1] ? '#B8434F' : '#fff', pick: () => this.setState({ avBg: c[1] }) }));
    const sessData = [
      { id: 1, name: 'MacBook Air · Chrome', meta: 'Kolkata · active now', icon: '#i-laptop', bg: '#2F7BFF', current: true },
      { id: 2, name: 'iPhone · SantaVerse app', meta: 'Mumbai · 2 hours ago', icon: '#i-phone', bg: '#E0287A' },
      { id: 3, name: 'iPad · Safari', meta: 'Bengaluru · 3 days ago', icon: '#i-tablet', bg: '#8C42F0' }
    ];
    const sessions = sessData.map(s => { const gone = S.revoked.includes(s.id); return Object.assign({}, s, { current: !!s.current, gone, revocable: !s.current && !gone, op: gone ? 0.55 : 1, revoke: () => { this.setState({ revoked: S.revoked.concat([s.id]) }); this.toast('Signed out of ' + s.name + '.'); } }); });
    const shownName = S.dispName || (S.email ? S.email.split('@')[0] : 'Isha');

    // exchange
    const groups = S.groups;
    const grp = groups[S.gi] || groups[0];
    const curSym = { INR: '₹', USD: '$', EUR: '€', GBP: '£', CAD: '$', AUD: '$', JPY: '¥' };
    const phaseTag = { Gathering: ['#FFF3D6', '#8A4B00'], Drawn: ['#E8F5EC', '#25362E'], Revealed: ['#F1E9FE', '#5B21B6'], New: ['#EAF2FF', '#1D4FB8'] };
    const groupsV = groups.map((g, i) => ({ name: g.name, sym: g.sym, color: g.color, phase: g.phase, tagBg: (phaseTag[g.phase] || phaseTag.New)[0], tagFg: (phaseTag[g.phase] || phaseTag.New)[1], meta: g.people.length + ' people · ' + (curSym[g.cur] || '') + g.budget + ' each', on: i === S.gi, border: i === S.gi ? '#B8434F' : '#E8D6B4', pick: () => this.setState({ gi: i, budgetBad: false }) }));
    const updGroup = (patch) => { const gs = S.groups.slice(); gs[S.gi] = Object.assign({}, gs[S.gi], patch); this.setState({ groups: gs }); };
    const pastel = ['#FDE2EA', '#DDF5E6', '#DCEBFF', '#EDE3FF', '#FFF1C9', '#FFE1D2'];
    const avs = ['#av-elf', '#av-deer', '#av-penguin', '#av-snow', '#av-ginger', '#av-bear', '#av-owl', '#av-santa'];
    const grpPeople = grp.people.map((n, i) => ({ name: n, bg: pastel[i % pastel.length], av: avs[i % avs.length], remove: () => updGroup({ people: grp.people.filter((_, j) => j !== i) }) }));
    const codeCols = ['#B8434F', '#2F6B4F', '#8C42F0', '#2F7BFF', '#C46F00', '#E0287A'];
    const codeChars = S.code.split('').map((ch, i) => ({ ch, bg: codeCols[i % codeCols.length] }));
    const inviteLink = 'https://santaverse.app/join/' + S.code;
    const dateLabel = (() => { try { return new Date(grp.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); } catch (e) { return grp.date; } })();
    const dashTiles = isOrg
      ? [{ icon: '#i-users', color: '#2F7BFF', label: 'Joined', value: grp.people.length + ' / ' + (grp.people.length + 2), note: '2 invitations still glowing' },
         { icon: '#i-coin', color: '#2F6B4F', label: 'Budget', value: this.money(grp.budget, grp.cur), note: 'Per gift, set by you' },
         { icon: '#i-gift', color: '#B8434F', label: 'Gifts bought', value: String(Math.max(0, grp.people.length - 3)), note: 'A few Santas still shopping' },
         { icon: '#i-cal', color: '#8C42F0', label: 'Exchange day', value: dateLabel, note: 'Reminders go out 3 days before' }]
      : [{ icon: '#i-lock', color: '#2F6B4F', label: 'Your giftee', value: 'Hidden', note: 'Revealed in the matching room' },
         { icon: '#i-sparkle', color: '#C46F00', label: 'Ideas saved', value: '3', note: 'Picked with Santa AI' },
         { icon: '#i-chat', color: '#E0287A', label: 'Unread whispers', value: '2', note: 'From your giftee' },
         { icon: '#i-truck', color: '#2F7BFF', label: 'Your gift', value: 'Wrapped', note: 'One step from delivered' }];

    // matching
    const pos = this.boardGeometry();
    const boardPeople = this.people().map((p) => {
      const out = S.dropped.includes(p.id), bought = S.bought.includes(p.id);
      return {
        name: p.name, av: p.av, bg: p.bg, bought,
        left: (pos[p.id][0] / 460 * 100).toFixed(2) + '%', top: (pos[p.id][1] / 460 * 100).toFixed(2) + '%',
        op: out ? 0.3 : 1, ring: out ? '#C9B79C' : bought ? '#FFC23C' : S.changed.includes(p.id) ? '#E08E00' : '#fff',
        label: p.name + (bought ? ', gift bought. Tap to unmark.' : '. Tap to mark their gift as bought.'),
        tap: () => {
          if (out) return;
          const b = bought ? S.bought.filter(x => x !== p.id) : S.bought.concat([p.id]);
          this.setState({ bought: b });
          this.chime([bought ? 440 : 880]);
        }
      };
    });
    const norm = this.edgePaths(S.match, null), hot = this.edgePaths(S.match, S.changed);
    const activeN = 7 - S.dropped.length;
    const stats = { changed: S.match ? S.changed.length : 0, kept: S.match ? Math.max(0, activeN - S.changed.length) : 0, locked: S.bought.filter(b => !S.dropped.includes(b)).length };
    const myGiftee = S.match && S.match.you ? this.name(S.match.you) : 'Kabir';

    // AI
    const interestList = [['Books', '#i-card'], ['Coffee', '#i-gift'], ['Music', '#i-music'], ['Plants', '#i-sparkle'], ['Tech', '#i-laptop'], ['Art', '#i-wand'], ['Cooking', '#i-heart'], ['Games', '#i-play'], ['Travel', '#i-globe']];
    const interestChips = interestList.map(c => { const on = S.interests.includes(c[0]); return { name: c[0], icon: c[1], on, cls: on ? 'chip on' : 'chip', toggle: () => this.setState({ interests: on ? S.interests.filter(x => x !== c[0]) : S.interests.concat([c[0]]) }) }; });
    const wishText = S.wishlist.join(' ').toLowerCase();
    const wishCols = ['#B8434F', '#8C42F0', '#2F7BFF', '#2F6B4F', '#E0287A'];
    let recs = this.catalog().filter(c => c.price <= S.aiBudget * 1.05).map((c) => {
      const hits = c.tags.filter(t => S.interests.includes(t));
      const wish = wishText.includes(c.kw);
      let score = 48 + hits.length * 16 + (wish ? 12 : 0) + (S.gemini ? 6 : 0) + (c.price >= S.aiBudget * 0.5 ? 6 : 0) + ((c.name.length * 7 + S.recSeed * 13) % 7);
      score = Math.min(99, score);
      const spare = S.aiBudget - c.price;
      const why = (hits.length ? 'Matches their love of ' + hits.map(h => h.toLowerCase()).join(' and ') + '. ' : 'A cosy wildcard pick. ') + (wish ? 'It echoes their wishlist too. ' : '') + (S.gemini ? 'Gemini thinks it pairs well with a handwritten note. ' : '') + (spare > 0 ? 'Leaves ' + this.money(spare, 'INR') + ' for wrapping.' : 'Right on budget.');
      return { name: c.name, sym: c.sym, bg: c.bg, fg: c.fg, price: '~' + this.money(c.price, 'INR'), score, dash: (score / 100 * 182.2).toFixed(1) + ' 182.2', ringColor: score >= 80 ? '#2F6B4F' : score >= 65 ? '#E08E00' : '#B8434F', why, link: 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(c.name) };
    }).sort((a, b) => b.score - a.score).slice(0, 6);

    // social
    const replies = ['Ooh, mysterious! Purple or green, I love both.', 'Size M for jumpers, if that helps.', 'I have been eyeing a good board game lately…', 'Ha! You are a very curious Santa.'];
    const messages = S.messages.map((m, i) => {
      const mine = m.from === 'santa';
      return {
        who: mine ? 'You (Secret Santa)' : 'Giftee', align: mine ? 'flex-end' : 'flex-start',
        bg: m.reported ? '#F6E7CC' : mine ? '#B8434F' : '#fff', fg: m.reported ? '#5B6A5F' : mine ? '#fff' : '#25362E',
        radius: mine ? '22px 22px 6px 22px' : '22px 22px 22px 6px',
        text: m.reported ? 'Reported. Hidden while a moderator takes a look.' : m.text,
        canReport: !mine && !m.reported,
        report: () => { const ms = S.messages.slice(); ms[i] = Object.assign({}, m, { reported: true }); this.setState({ messages: ms }); this.toast('Thanks. That message is hidden and queued for review.'); }
      };
    });
    const stepsDef = [['Idea picked', '#i-sparkle'], ['Bought', '#i-tag'], ['Wrapped', '#i-gift'], ['Delivered', '#i-truck']];
    const trackSteps = stepsDef.map((s, i) => { const done = i <= S.stage; return { label: s[0], icon: s[1], on: i === S.stage, dot: done ? '#2F6B4F' : '#C9B79C', bg: i === S.stage ? '#E8F5EC' : '#fff', border: i === S.stage ? '#2F6B4F' : '#E8D6B4', set: () => { this.setState({ stage: i }); this.chime([523 + i * 110]); } }; });

    // celebrate
    const sus = [['aarav', 'Aarav', '#av-deer', '#FFF1C9'], ['meera', 'Meera', '#av-penguin', '#DCEBFF'], ['kabir', 'Kabir', '#av-snow', '#DDF5E6'], ['priya', 'Priya', '#av-ginger', '#FFE1D2'], ['zoya', 'Zoya', '#av-owl', '#E0F7F9']];
    const suspects = sus.map(s => {
      const tried = S.guesses.includes(s[0]), win = S.guessWin && s[0] === 'kabir';
      return { name: s[1], av: s[2], bg: s[3], ring: win ? '#E08E00' : tried ? '#C9B79C' : '#fff', tag: win ? 'Your Santa!' : tried ? 'Not me' : 'Suspect', tagColor: win ? '#8A4B00' : tried ? '#5B6A5F' : '#2F6B4F', guess: () => {
        if (S.guessWin) return;
        if (s[0] === 'kabir') { this.setState({ guesses: S.guesses.concat([s[0]]), guessWin: true, guessMsg: 'Spot on! Kabir was your Secret Santa all along. Ho ho ho!' }); this.chime([784, 988, 1175, 1568, 1976], 0.1); this.toast('Mystery solved!'); }
        else this.setState({ guesses: S.guesses.concat([s[0]]), guessMsg: 'Not ' + s[1] + '. Read the clues again, detective!' });
      } };
    });
    const themes = [['Red', '#AE3C48', '#fff'], ['Green', '#2F6B4F', '#fff'], ['Night', '#1C1554', '#FFE38A'], ['Berry', '#B0175E', '#fff'], ['Snow', '#FFFBF2', '#AE3C48']];
    const cardThemes = themes.map((t, i) => ({ name: t[0], bg: t[1], on: S.cardTheme === i, ring: S.cardTheme === i ? '#FFC23C' : 'rgba(255,255,255,.6)', pick: () => this.setState({ cardTheme: i }) }));
    const stk = [['Tree', '#s-tree', '0 0 100 120'], ['Snowman', '#s-snowman', '0 0 140 180'], ['Gift', '#s-gift', '0 0 100 100'], ['Bells', '#s-bell', '0 0 100 100'], ['Wreath', '#s-wreath', '0 0 100 100']];
    const stickers = stk.map((s, i) => ({ name: s[0], sym: s[1], vb: s[2], on: S.sticker === i, ring: S.sticker === i ? '#FFC23C' : '#fff', pick: () => this.setState({ sticker: i }) }));
    const mem = [
      ['Tree trimming night', '#2F7BFF', '#s-tree', 10, '#2F6B4F', '#s-gift', 58, '#FF3D8B', -3],
      ['Snowman showdown', '#8C42F0', '#s-snowman', 14, '#fff', '#s-candy', 60, '#fff', 2],
      ['Gingerbread chaos', '#B8434F', '#s-ginger', 12, '#fff', '#s-holly', 58, '#fff', -2],
      ['The sock surprise', '#2F6B4F', '#s-stocking', 14, '#FF3D8B', '#s-gift2', 58, '#FFC23C', 3],
      ['Midnight carols', '#1C1554', '#s-bell', 12, '#fff', '#s-star', 60, '#FFC23C', -1.5],
      ['The great unwrap', '#E0287A', '#s-gift2', 12, '#2F7BFF', '#s-gift', 58, '#8C42F0', 2.5]
    ];
    const memories = mem.map((m, i) => ({ cap: m[0], bg: m[1], a: m[2], ax: m[3], ac: m[4], b: m[5], bx: m[6], bc: m[7], rot: m[8], open: () => this.setState({ lightbox: i }) }));
    const lbm = mem[S.lightbox] || mem[0];
    const lb = { cap: lbm[0], bg: lbm[1], a: lbm[2], ax: lbm[3], ac: lbm[4], b: lbm[5], bx: lbm[6], bc: lbm[7] };
    const avById = {}; this.people().forEach(p => { avById[p.id] = p.av; });
    const defPairs = { you: 'aarav', aarav: 'zoya', meera: 'you', kabir: 'priya', priya: 'meera', zoya: 'rohan', rohan: 'kabir' };
    const pairSrc = S.match || defPairs;
    const revealPairs = Object.keys(pairSrc).map(g => ({ from: this.name(g), to: this.name(pairSrc[g]), av: avById[g] }));

    // infra
    const endpoints = [['GET', '/api/groups'], ['POST', '/api/groups/{id}/draw'], ['POST', '/api/groups/{id}/repair'], ['GET', '/api/me/recipient']].map(e => ({ method: e[0], path: e[1], bg: e[0] === 'GET' ? '#2F6B4F' : '#2F7BFF' }));
    const acc = { idle: ['Press a button to send a request.', '#F6E7CC', '#25362E'], part: ['403 Forbidden · Only the organiser can list every pair.', '#FDEBEE', '#6F222C'], org: ['200 OK · 7 pairs returned, organiser view.', '#E8F5EC', '#25362E'] }[S.access];
    const testNames = ['Matching respects every exclusion', 'SmartRepair changes the fewest pairs', 'Purchased gifts stay protected', 'Participants only see their own giftee', 'Messages are rate limited', 'Uploads stay private'];
    const tests = testNames.map((n, i) => { const done = i <= S.testStep; return { name: n, icon: done ? '#i-check' : '#i-play', bg: done ? '#2F6B4F' : '#BFA98A' }; });

    const cardT = themes[S.cardTheme];
    const cd = this.countdown();
    const doorPhase = S.door;

    return Object.assign({
      // shell
      setRoot: this.setRoot, setCanvas: this.setCanvas, onMove: this.onMove, onDown: this.onDown,
      isHome: page === 'home', isAccount: page === 'account', isExchange: page === 'exchange', isMatching: page === 'matching', isAI: page === 'ai', isSocial: page === 'social', isCelebrate: page === 'celebrate', isInfra: page === 'infra',
      navItems, mapItems, chainTop, chainBranch, nextDoors, nextTitle, showNext: nextDoors.length > 0,
      goHome: go('home'), goAccount: go('account'), goExchange: go('exchange'), goMatching: go('matching'), goAI: go('ai'), goInfra: go('infra'),
      openMap: () => this.setState({ mapOpen: true }), closeMap: () => this.setState({ mapOpen: false }), mapOpen: S.mapOpen,
      soundCls: S.sound ? 'iconbtn on' : 'iconbtn', soundIcon: S.sound ? '#i-vol' : '#i-volx', soundLabel: S.sound ? 'Turn festive sounds off' : 'Turn festive sounds on',
      toggleSound: () => { const on = !S.sound; this.setState({ sound: on }); if (on) this.later(() => this.chime([784, 988, 1175]), 40); },
      snowCls: S.snowOn ? 'iconbtn on' : 'iconbtn', snowLabel: S.snowOn ? 'Stop the snowfall' : 'Let it snow',
      toggleSnow: () => { const on = !S.snowOn; this.setState({ snowOn: on }); if (on && !this.reduced()) this.startSnow(); else this.stopSnow(); },
      accountLabel: S.signedIn ? shownName : 'Sign in',
      doorPhase, doorHidden: doorPhase === 'idle' ? 'true' : 'false', doorTitle: target.title, doorColor: target.color,
      toastOn: !!S.toast, toastMsg: S.toast,
      installApp: () => this.toast('SantaVerse is ready to install from your browser menu.'),
      toggleNotify: () => { this.setState({ notify: !S.notify }); this.toast(S.notify ? 'Notifications paused.' : 'We\u2019ll ring a little bell when something happens.'); },
      notifyLabel: S.notify ? 'Notifications on' : 'Notify me',
      cd,
      // home
      ornaments, stockings, stockingMsg: S.stockingMsg,
      stackCls: S.stackOpen ? 'stack-wrap pop' : 'stack-wrap', stackOpen: S.stackOpen, stackMsg: S.stackMsg,
      openStack: () => {
        const eggs = ['You found the hidden elf workshop! Now ring every ornament from left to right.', 'A golden star for you. Try tapping the snowman further down.', 'Sweep the snow off any button with your cursor. It\u2019s oddly satisfying.'];
        this.setState({ stackOpen: true, stackMsg: eggs[Math.floor(Math.random() * eggs.length)] });
        this.chime([659, 784, 988, 1318], 0.08);
        clearTimeout(this.stackT); this.stackT = this.later(() => this.setState({ stackOpen: false }), 4200);
      },
      roleOrgCls: pill(isOrg), rolePartCls: pill(!isOrg), setOrg: () => this.setState({ role: 'org' }), setPart: () => this.setState({ role: 'part' }),
      isOrg, isPart: !isOrg, roleSteps, demoPeople,
      roleHeadBg: isOrg ? '#AE3C48' : '#2F6B4F', roleAvatar: isOrg ? '#av-santa' : '#av-elf', roleWho: isOrg ? 'Organiser dashboard' : 'Participant view', roleBadge: isOrg ? 'You run this' : 'Your secret',
      toggleDemoReveal: () => this.setState({ demoReveal: !S.demoReveal }), demoRevealHint: S.demoReveal ? 'You are Secret Santa for' : 'Tap to reveal your giftee', demoRevealName: S.demoReveal ? 'Kabir' : 'Shhh… it\u2019s a secret',
      features, marquee1, marquee2, jrTop, jrBranch,
      snowmanCls: S.waving ? 'waving' : '', snowmanTalk: S.snowmanTalk, snowmanLine: snowLines[S.snowmanN % snowLines.length],
      pokeSnowman: () => { this.setState({ waving: true, snowmanTalk: true, snowmanN: S.snowmanN + (S.snowmanTalk ? 1 : 0) }); this.chime([523, 659]); clearTimeout(this.snT); this.snT = this.later(() => this.setState({ waving: false, snowmanTalk: false }), 3200); },
      // account
      signedOut: !S.signedIn, signedIn: S.signedIn, authIsIn: S.authTab === 'in', authIsUp: S.authTab === 'up',
      authInCls: pill(S.authTab === 'in'), authUpCls: pill(S.authTab === 'up'),
      setAuthIn: () => this.setState({ authTab: 'in', authErr: '' }), setAuthUp: () => this.setState({ authTab: 'up', authErr: '' }),
      email: S.email, pw: S.pw, dispName: S.dispName,
      onEmail: (e) => this.setState({ email: e.target.value }), onPw: (e) => this.setState({ pw: e.target.value }), onDispName: (e) => this.setState({ dispName: e.target.value }),
      authError: !!S.authErr, authErrorText: S.authErr, authSubmitLabel: S.authTab === 'in' ? 'Sign in' : 'Create my account',
      submitAuth: () => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.email)) { this.setState({ authErr: 'That email looks a little frosty. Check it and try again.' }); return; }
        if (S.pw.length < 8) { this.setState({ authErr: 'Passwords need at least 8 characters.' }); return; }
        this.setState({ signedIn: true, authErr: '', pw: '' }); this.chime([659, 784, 1046]); this.toast(S.authTab === 'in' ? 'Welcome back!' : 'Your account is ready. Merry everything!');
      },
      googleSignIn: () => { this.setState({ signedIn: true, authErr: '', email: S.email || 'isha.festive@example.com', dispName: S.dispName || 'Isha' }); this.chime([659, 784, 1046]); this.toast('Signed in with Google (demo).'); },
      signOut: () => this.setState({ signedIn: false }), shownName, shownEmail: S.email || 'isha.festive@example.com',
      avSym: '#' + S.avatar, avBg: S.avBg, avatarOpts, bgOpts,
      saveAvatar: () => { this.toast('Looking festive! Avatar saved.'); this.chime([880, 1175]); },
      sessions, revokeAll: () => { this.setState({ revoked: [2, 3] }); this.toast('Signed out of every other device.'); },
      delText: S.delText, onDelText: (e) => this.setState({ delText: e.target.value }), delDisabled: S.delText.trim() !== 'DELETE', deleted: S.deleted,
      deleteAccount: () => { if (S.delText.trim() === 'DELETE') this.setState({ deleted: true, delText: '' }); },
      // exchange
      groups: groupsV, grp, grpCount: grp.people.length, grpPeople, budgetBad: S.budgetBad,
      newGroupName: S.newGroupName, onNewGroupName: (e) => this.setState({ newGroupName: e.target.value }),
      addGroup: () => { const n = S.newGroupName.trim(); if (!n) { this.toast('Give your exchange a name first.'); return; } const gs = S.groups.concat([{ name: n, sym: '#s-gift2', color: '#2F7BFF', budget: 1000, cur: 'INR', date: '2026-12-24', people: ['Isha'], phase: 'New' }]); this.setState({ groups: gs, gi: gs.length - 1, newGroupName: '' }); this.toast('“' + n + '” is ready for invitations.'); this.chime([659, 880]); },
      onBudget: (e) => { const v = parseFloat(e.target.value); this.setState({ budgetBad: !(v > 0) }); updGroup({ budget: isNaN(v) ? 0 : v }); },
      onCur: (e) => updGroup({ cur: e.target.value }), onDate: (e) => updGroup({ date: e.target.value }),
      newPerson: S.newPerson, onNewPerson: (e) => this.setState({ newPerson: e.target.value }),
      addPerson: () => { const n = S.newPerson.trim(); if (!n) return; updGroup({ people: grp.people.concat([n.split('@')[0]]) }); this.setState({ newPerson: '' }); this.chime([784]); },
      inviteLink, joinCode: S.code, codeChars, qrPath: this.qrPath(S.code),
      copyLabel: S.copied ? 'Copied!' : 'Copy link', copyIcon: S.copied ? '#i-check' : '#i-copy',
      copyLink: () => { try { navigator.clipboard && navigator.clipboard.writeText(inviteLink).catch(() => {}); } catch (e) {} this.setState({ copied: true }); this.later(() => this.setState({ copied: false }), 2000); },
      newCode: () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]; this.setState({ code: c }); this.chime([988]); },
      dashTiles,
      // matching
      boardPeople, edgeLines: norm.lines, edgeHeads: norm.heads, hotLines: hot.lines, hotHeads: hot.heads, edgeAnim: S.flip ? 'ea' : 'eb',
      centerSpin: S.drawing ? 'spin-fast' : 'bob', boardStatus: S.drawing ? 'Shuffling…' : S.repaired ? 'Repaired!' : S.match ? 'Drawn!' : 'Ready',
      ruleCouple: S.ruleCouple, ruleRepeat: S.ruleRepeat, ruleProtect: S.ruleProtect,
      ruleCoupleCls: swCls(S.ruleCouple), ruleRepeatCls: swCls(S.ruleRepeat), ruleProtectCls: swCls(S.ruleProtect),
      toggleRuleCouple: () => this.setState({ ruleCouple: !S.ruleCouple }), toggleRuleRepeat: () => this.setState({ ruleRepeat: !S.ruleRepeat }), toggleRuleProtect: () => this.setState({ ruleProtect: !S.ruleProtect }),
      drawNames: () => this.drawNames(), drawing: S.drawing, resetMatch: () => this.resetMatch(), repairMatch: () => this.repairMatch(),
      dropPick: S.dropPick, onDropPick: (e) => this.setState({ dropPick: e.target.value }),
      stats, matchLog: S.log,
      peekEnvelope: () => { const o = !S.peek; this.setState({ peek: o }); if (o) { this.chime([523, 784, 1046]); clearTimeout(this.peekT); this.peekT = this.later(() => this.setState({ peek: false }), 4000); } },
      envLabel: S.peek ? 'Seal the envelope' : 'Open the envelope to see your giftee', letterTop: S.peek ? '-40%' : '14%', flapTf: S.peek ? 'rotateX(180deg)' : 'none', flapZ: S.peek ? 0 : 3, letterOp: S.peek ? 1 : 0, myGiftee,
      // ai
      wishlist: S.wishlist.map((w, i) => ({ text: w, color: wishCols[i % wishCols.length], remove: () => this.setState({ wishlist: S.wishlist.filter((_, j) => j !== i) }) })),
      newWish: S.newWish, onNewWish: (e) => this.setState({ newWish: e.target.value }),
      addWish: () => { const w = S.newWish.trim(); if (!w) return; this.setState({ wishlist: S.wishlist.concat([w]), newWish: '' }); this.chime([880]); },
      interestChips, aiBudget: S.aiBudget, aiBudgetLabel: this.money(S.aiBudget, 'INR'), onAiBudget: (e) => this.setState({ aiBudget: parseInt(e.target.value, 10) || 1500 }),
      gemini: S.gemini, geminiCls: swCls(S.gemini), toggleGemini: () => this.setState({ gemini: !S.gemini }),
      askLabel: S.thinking ? 'Santa is thinking…' : 'Ask Santa AI',
      askSanta: () => { if (S.thinking) return; this.setState({ thinking: true }); this.chime([659, 880, 1175], 0.12); this.later(() => { this.setState({ thinking: false, recSeed: S.recSeed + 1 }); this.toast('Fresh ideas are on the shelf below.'); }, 1100); },
      recs, noRecs: recs.length === 0, recTitle: recs.length + ' picks for Kabir under ' + this.money(S.aiBudget, 'INR'), aiEngine: S.gemini ? 'Enhanced with Gemini' : 'Santa AI recommender',
      // social
      messages, typing: S.typing, draft: S.draft, onDraft: (e) => this.setState({ draft: e.target.value }),
      rateLeft: S.rateLeft, ratePct: S.rateLeft * 20, rateColor: S.rateLeft > 2 ? '#2F6B4F' : S.rateLeft > 0 ? '#E08E00' : '#B8434F',
      sendDisabled: S.rateLeft <= 0,
      sendMsg: () => {
        const t = S.draft.trim(); if (!t || S.rateLeft <= 0) { if (S.rateLeft <= 0) this.toast('Easy there, Santa! Wait a moment before sending more.'); return; }
        this.setState({ messages: S.messages.concat([{ from: 'santa', text: t }]), draft: '', rateLeft: S.rateLeft - 1, typing: true });
        if (!this.rateT) this.rateT = this.later(() => { this.rateT = null; this.setState({ rateLeft: 5 }); }, 60000);
        this.later(() => { this.setState({ typing: false, messages: this.state.messages.concat([{ from: 'giftee', text: replies[this.state.messages.length % replies.length] }]) }); this.chime([988]); }, 1500);
      },
      safety: [{ icon: '#i-shield', bg: '#2F6B4F', title: 'Identities stay masked', text: 'Names become Santa and Giftee in every message.' }, { icon: '#i-flag', bg: '#B8434F', title: 'Report in one tap', text: 'Anything unkind is hidden instantly and reviewed.' }, { icon: '#i-history', bg: '#8C42F0', title: 'Gentle rate limits', text: 'Five messages a minute keeps chats friendly and spam-free.' }],
      trackSteps, trackPct: (S.stage / 3 * 100).toFixed(0),
      notes: S.notes, noteDraft: S.noteDraft, onNoteDraft: (e) => this.setState({ noteDraft: e.target.value }),
      addNote: () => { const t = S.noteDraft.trim(); if (!t) return; const bgs = ['#FFE1EC', '#FFF1C9', '#DDF5E6', '#DCEBFF', '#EDE3FF']; this.setState({ notes: S.notes.concat([{ text: t, bg: bgs[S.notes.length % bgs.length], rot: (Math.random() * 6 - 3).toFixed(1) }]), noteDraft: '' }); this.chime([784, 988]); },
      // celebrate
      playCarol: () => { if (!S.sound) { this.setState({ sound: true }); this.later(() => this.jingle(), 40); } else this.jingle(); },
      guessCount: S.guesses.length, clues: [{ text: 'Your Santa knows you love purple.' }, { text: 'They asked about coffee last week.' }, { text: 'Their avatar never takes off its hat.' }],
      suspects, guessMsg: S.guessMsg, guessColor: S.guessWin ? '#2F6B4F' : '#25362E',
      cardThemes, stickers, cardBg: cardT[1], cardInk: cardT[2], stickerSym: stk[S.sticker][1], stickerVb: stk[S.sticker][2],
      cardMsg: S.cardMsg, onCardMsg: (e) => this.setState({ cardMsg: e.target.value }),
      cardSendLabel: S.cardSent ? 'Card sent!' : 'Send the card',
      sendCard: () => { this.setState({ cardSent: true }); this.toast('Your card is flying off by reindeer post.'); this.chime([784, 1046, 1318]); this.later(() => this.setState({ cardSent: false }), 2500); },
      memories, lightbox: S.lightbox >= 0, lb, closeLightbox: () => this.setState({ lightbox: -1 }),
      stageCls: S.curtain ? 'opened' : '', curtainLabel: S.curtain ? 'Close the curtain' : 'Raise the curtain', revealPairs,
      raiseCurtain: () => { const o = !S.curtain; this.setState({ curtain: o }); if (o) { this.jingle(); this.toast('Ta-da! Every Santa is revealed.'); } },
      // infra
      endpoints, dbCloud: S.dbCloud, s3: S.s3, dbCls: swCls(S.dbCloud), s3Cls: swCls(S.s3),
      toggleDb: () => this.setState({ dbCloud: !S.dbCloud }), toggleS3: () => this.setState({ s3: !S.s3 }),
      storageNote: (S.dbCloud ? 'AWS DynamoDB' : 'SQLite') + ' keeps the data and ' + (S.s3 ? 'a private S3 bucket' : 'private local storage') + ' keeps the photos. Switching is one setting, no code changes.',
      tryAsPart: () => { this.setState({ access: 'part' }); this.chime([330]); }, tryAsOrg: () => { this.setState({ access: 'org' }); this.chime([880]); },
      accessMsg: acc[0], accessBg: acc[1], accessFg: acc[2],
      tests, testsRunning: S.testsRunning, testsLabel: S.testsRunning ? 'Running…' : S.testStep >= testNames.length - 1 ? 'All green! Run again' : 'Run the test suite',
      runTests: () => { if (S.testsRunning) return; this.setState({ testsRunning: true, testStep: -1 }); testNames.forEach((_, i) => this.later(() => { this.setState({ testStep: i }); this.chime([523 + i * 90]); if (i === testNames.length - 1) this.setState({ testsRunning: false }); }, 420 * (i + 1))); }
    });
  }
}

  try {
    if (typeof Vue === "undefined") throw new Error("Vue did not load from /vendor/vue.global.prod.js.");
    const pages = ["home", "account", "exchange", "matching", "ai", "social", "celebrate", "infra"];
    const want = new URLSearchParams(location.search).get("page");
    const inst = new Component({ startPage: pages.includes(want) ? want : "home" });
    inst.state = Vue.reactive(inst.state);
    const app = Vue.createApp({
      template: document.getElementById("sv-template").textContent,
      setup() {
        const V = Vue.computed(() => inst.renderVals());
        Vue.onMounted(() => inst.componentDidMount && inst.componentDidMount());
        Vue.onBeforeUnmount(() => inst.componentWillUnmount && inst.componentWillUnmount());
        return { V };
      }
    });
    app.config.errorHandler = (error, instance, info) => {
      const detail = error && error.message ? error.message : String(error);
      window.__svShowBootError(detail + "\n\nVue phase: " + info);
    };
    app.config.warnHandler = (message) => {
      if (/Failed|error|invalid|missing/i.test(message)) window.__svShowBootError("Vue warning: " + message);
    };
    app.mount("#app");
  } catch (error) {
    if (window.__svShowBootError) window.__svShowBootError(error);
    else throw error;
  }
})();
