(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return e;
}
function svg(markup) { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstChild; }

const ICONS = {
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg>',
  link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>',
  x: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7.6 8.7L23.3 22h-6.9l-5.4-7-6.2 7H1.7l8.1-9.3L1 2h7.1l4.9 6.4L18.9 2zm-1.2 18h1.9L7.1 3.9H5.1L17.7 20z"/></svg>',
  ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2L12 3z"/><path d="M12 10v4M12 17.5v.01"/></svg>'
};

const CATS = {
  'Content quality': { w: 45, label: 'Pyth Content Quality', desc: "AI rating of your latest 20 Pyth posts for originality, insight, accuracy and usefulness to the Pyth community: 70% average score, 30% views-weighted average. Low-effort, gm, spam, pure shill and copy-paste posts score low. No Pyth posts means a score of 0." },
  'Engagement': { w: 30, desc: 'Likes, replies and reposts relative to views, measured on all your Pyth posts, on a gentle curve.' },
  'Reach': { w: 15, desc: "Average of two log-scaled measures: followers (10 or fewer = 0, 50,000+ = 100) and average views on all your Pyth posts (10 or fewer = 0, 10,000+ = 100)." },
  'Pyth loyalty': { w: 10, label: 'Post count + consistency', desc: 'Based on all your Pyth posts: 70% all-time post count on a continuous log curve (1 = 11, 50 = 63, 243 = 88, 500+ = 100) and 30% the share of recent posts about Pyth.' }
};

const BADGES = {
  "Official Pyth": {
    "desc": "An official Pyth account, scored separately from the community.",
    "logo": "/badges/official-pyth.svg",
    "official": true,
    "tier": "Official"
  },
  "Pyth Team": {
    "desc": "A Pyth Network team member or core contributor, scored separately from the community.",
    "logo": "/badges/pyth-team.svg",
    "official": true,
    "tier": "Team"
  },
  "Gold Pyth": {
    "desc": "200+ all-time Pyth posts.",
    "logo": "/badges/gold-pyth.svg",
    "tier": "Gold"
  },
  "Viral": {
    "desc": "A Pyth post with 10,000+ views.",
    "logo": "/badges/viral.svg"
  },
  "Spotlight": {
    "desc": "10,000+ Pyth impressions. 50,000+ upgrades to Gold.",
    "logo": "/badges/spotlight.svg"
  },
  "Silver Pyth": {
    "desc": "100+ all-time Pyth posts.",
    "logo": "/badges/silver-pyth.svg",
    "tier": "Silver"
  },
  "Hit Maker": {
    "desc": "10+ successful Pyth posts.",
    "logo": "/badges/hit-maker.svg"
  },
  "Pyth OG": {
    "desc": "First Pyth post at least 12 months ago.",
    "logo": "/badges/pyth-og.svg"
  },
  "Consistent": {
    "desc": "Pyth posts in 6 or more different months.",
    "logo": "/badges/consistent.svg"
  },
  "Bronze Pyth": {
    "desc": "25+ all-time Pyth posts.",
    "logo": "/badges/bronze-pyth.svg",
    "tier": "Bronze"
  },
  "Wide Reach": {
    "desc": "Reach score of 60+.",
    "logo": "/badges/wide-reach.svg"
  },
  "Educator": {
    "desc": "Pyth Content Quality 70+ for clear, informative Pyth posts.",
    "logo": "/badges/educator.svg"
  },
  "Pyth Loyalist": {
    "desc": "Pyth Loyalty 70+.",
    "logo": "/badges/pyth-loyalist.svg"
  },
  "Conversation Starter": {
    "desc": "Engagement 70+ for sparking community discussion.",
    "logo": "/badges/conversation-starter.svg"
  }
};
function badgeLogo(name, d) {
  if (name === 'Spotlight' && d && d.badgeTiers && d.badgeTiers.Spotlight === 'Gold') return '/badges/spotlight-gold.svg';
  return BADGES[name] ? BADGES[name].logo : '/badges/educator.svg';
}
function earnedBadges(d) {
  const set = new Set(d.badges || []);
  const names = Object.keys(BADGES).filter(n => set.has(n));
  if (d.badgeTiers && d.badgeTiers.Spotlight === 'Gold' && set.has('Spotlight')) {
    names.splice(names.indexOf('Spotlight'), 1);
    names.splice(names[0] === 'Official Pyth' || names[0] === 'Pyth Team' ? 1 : 0, 0, 'Spotlight');
  }
  return names;
}
function badgeNamesFor(d) {
  return Object.keys(BADGES).filter(n => !BADGES[n].official || (n === 'Pyth Team' ? d.team : d.official && !d.team));
}
const LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';
function badgeEmblem(name, earned, size, d) {
  const b = BADGES[name];
  return h('span', { class: 'emblem' + (earned ? ' is-earned' : ' is-locked'), style: '--sz:' + (size || 64) + 'px', title: earned ? name + ' · Earned' : name + ' · Locked' },
    h('img', { src: badgeLogo(name, d), alt: name + ' badge', width: '128', height: '128' }),
    earned ? null : h('span', { class: 'emblem-lock', 'aria-hidden': 'true' }, svg(LOCK_SVG)));
}

const fmt = n => Number(n || 0).toLocaleString('en-US');
const initials = name => (name || '?').replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || '?';
const hiResPfp = u => (typeof u === 'string' && u) ? u.replace(/_normal\.(jpg|jpeg|png|webp|gif)$/i, '_400x400.$1') : null;
function tier(t) {
  if (t >= 85) return 'Exceptional';
  if (t >= 70) return 'Strong';
  if (t >= 55) return 'Solid';
  if (t >= 40) return 'Growing';
  if (t >= 10) return 'Early stage';
  return 'Not started';
}
function noPythPosts(d) {
  if (d.official || d.team || !d.insights) return false;
  const n = d.insights.contribution?.pythPosts ?? d.insights.pythPosts;
  return n !== undefined && n !== null && Number(n) === 0;
}
function resultTier(d) {
  if (d.historyPending) return 'Pending';
  return noPythPosts(d) ? 'Not started' : tier(Number(d.total) || 0);
}
function timeAgo(ts) {
  if (!ts) return '';
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 2) return 'Checked just now';
  if (m < 60) return 'Checked ' + m + 'm ago';
  const hr = Math.round(m / 60);
  return hr < 24 ? 'Checked ' + hr + 'h ago' : 'Checked ' + Math.round(hr / 24) + 'd ago';
}
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

// Track latest leaderboard ranks for scorecard badge & downloaded PNG
const rankMap = new Map();

// ---- Mobile nav ----
const menuBtn = $('#menuBtn'), drawer = $('#mobileDrawer');
if (menuBtn && drawer) {
  menuBtn.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  drawer.addEventListener('click', e => {
    if (e.target.closest('a')) { drawer.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  });
}

// ---- Scroll reveal ----
if (!reduceMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(el => io.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('is-visible'));
}

// ---- Score Ring & History Chart ----
function ring(score) {
  const r = 56, C = 2 * Math.PI * r;
  const s = svg(`<svg viewBox="0 0 136 136" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9366f9"/><stop offset="65%" stop-color="#c4b0ff"/><stop offset="100%" stop-color="#2ee8a5"/></linearGradient></defs><circle class="ring-bg" cx="68" cy="68" r="${r}"/><circle class="ring-fg" cx="68" cy="68" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg>`);
  const fg = s.querySelector('.ring-fg');
  const num = h('b', { text: reduceMotion ? String(score) : '0' });
  const box = h('div', { class: 'ring', role: 'img', 'aria-label': 'Pulse score ' + score + ' out of 100' },
    s, h('div', { class: 'ring-val' }, num, h('span', { text: 'PULSE' })));
  const target = C * (1 - Math.max(0, Math.min(100, score)) / 100);
  if (reduceMotion) {
    fg.setAttribute('stroke-dashoffset', target.toFixed(1));
  } else {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fg.setAttribute('stroke-dashoffset', target.toFixed(1));
      const t0 = performance.now(), dur = 900;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        num.textContent = String(Math.round(score * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }));
  }
  return box;
}

function chart(history) {
  const W = 640, H = 210, pl = 34, pr = 16, pt = 18, pb = 28;
  const data = (history || []).slice(-14);
  const s = svg('<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Score history"></svg>');
  const ns = 'http://www.w3.org/2000/svg';
  const add = (tag, attrs, text) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; s.append(e); return e; };
  const defs = document.createElementNS(ns, 'defs');
  defs.innerHTML = '<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9366f9" stop-opacity=".4"/><stop offset="100%" stop-color="#9366f9" stop-opacity="0"/></linearGradient><linearGradient id="cl" x1="0" x2="1"><stop offset="0%" stop-color="#9366f9"/><stop offset="100%" stop-color="#2ee8a5"/></linearGradient>';
  s.append(defs);
  const y = v => pt + (1 - v / 100) * (H - pt - pb);
  [0, 25, 50, 75, 100].forEach(v => {
    add('line', { x1: pl, x2: W - pr, y1: y(v), y2: y(v), stroke: 'rgba(196,176,255,.09)' });
    add('text', { x: pl - 8, y: y(v) + 4, 'text-anchor': 'end' }, String(v));
  });
  if (!data.length) { add('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle' }, 'No history yet'); return s; }
  const n = data.length;
  const x = i => n === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (n - 1);
  const pts = data.map((d, i) => [x(i), y(d.total)]);
  if (n > 1) {
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    add('path', { d: line + ' L' + pts[n - 1][0].toFixed(1) + ' ' + y(0) + ' L' + pts[0][0].toFixed(1) + ' ' + y(0) + ' Z', fill: 'url(#cg)' });
    const p = add('path', { d: line, fill: 'none', stroke: 'url(#cl)', 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    if (!reduceMotion) {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.transition = 'stroke-dashoffset 1.2s ease';
      requestAnimationFrame(() => requestAnimationFrame(() => { p.style.strokeDashoffset = '0'; }));
    }
  }
  pts.forEach((p, i) => {
    add('circle', { cx: p[0], cy: p[1], r: 5.5, fill: '#07040e', stroke: '#2ee8a5', 'stroke-width': '2.5' });
    add('text', { x: p[0], y: p[1] - 12, 'text-anchor': 'middle', fill: '#f7f5ff', 'font-weight': '700' }, String(data[i].total));
    const lbl = (data[i].date || '').slice(5).replace('-', '/');
    if (n <= 7 || i % 2 === 0 || i === n - 1) add('text', { x: p[0], y: H - 6, 'text-anchor': 'middle' }, lbl);
  });
  return s;
}

// ---- 1080x1080 DESIGNED SCORE CARD PNG GENERATOR (CLIENT-SIDE CANVAS, CORS-SAFE VIA /api/pfp) ----
function loadImg(src) {
  return new Promise(resolve => {
    if (!src) return resolve(null);
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Community artwork used behind the downloadable card. Set ART_CREDIT to show a small credit line.
const CARD_ART = '/pyth-community-card.webp?v=pulse11';
const ART_CREDIT = ''; // e.g. 'Art: community'

function pinnedView(d) { return d && d.team ? { ...d, official: true } : d; }
function pinnedLabel(d) { return d && d.team ? 'Pyth Team' : 'Official Pyth'; }
function pinnedBadge(d) { return d && d.team ? '/badges/pyth-team.svg' : '/badges/official-pyth.svg'; }

async function generateScoreCardBlob(d) {
  d = pinnedView(d);
  try { await document.fonts.ready; } catch {}
  const W = 1080, H = 1080;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  const [logoImg, pfpImg, artImg, ...loaded] = await Promise.all([
    loadImg('/pyth-logo.png'),
    d.profileImage ? loadImg('/api/pfp?u=' + encodeURIComponent(d.name)) : Promise.resolve(null),
    loadImg(CARD_ART),
    ...Object.keys(BADGES).map(n => loadImg(badgeLogo(n, d)))
  ]);
  const badgeImgs = {};
  Object.keys(BADGES).forEach((n, i) => { badgeImgs[n] = loaded[i]; });

  // 1. Deep Cosmic Pyth Night Base
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#07040e');
  bgGrad.addColorStop(0.55, '#110a24');
  bgGrad.addColorStop(1, '#080512');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  let blurredArt = null;
  if (artImg) {
    // Full-bleed community artwork, cover-cropped around the portal.
    const iw = artImg.naturalWidth || artImg.width, ih = artImg.naturalHeight || artImg.height;
    const scale = Math.max(W / iw, H / ih);
    const dw = iw * scale, dh = ih * scale;
    ctx.drawImage(artImg, (W - dw) / 2, (H - dh) / 2, dw, dh);

    // Pre-render a blurred copy for the frosted glass panels.
    blurredArt = document.createElement('canvas');
    blurredArt.width = W; blurredArt.height = H;
    const bc = blurredArt.getContext('2d');
    bc.filter = 'blur(18px) saturate(1.25)';
    bc.drawImage(c, -36, -36, W + 72, H + 72);
    if (bc.filter === 'none') {
      // Browsers without canvas filters: approximate the blur by downscaling and upscaling.
      const small = document.createElement('canvas');
      small.width = 54; small.height = 54;
      const sc = small.getContext('2d');
      sc.drawImage(c, 0, 0, 54, 54);
      bc.imageSmoothingEnabled = true;
      bc.drawImage(small, 0, 0, W, H);
    }

    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(18, 7, 38, 0.82)');
    scrim.addColorStop(0.14, 'rgba(20, 8, 42, 0.60)');
    scrim.addColorStop(0.27, 'rgba(22, 8, 46, 0.22)');
    scrim.addColorStop(0.36, 'rgba(20, 8, 42, 0.32)');
    scrim.addColorStop(0.68, 'rgba(18, 7, 38, 0.34)');
    scrim.addColorStop(0.86, 'rgba(18, 7, 38, 0.42)');
    scrim.addColorStop(1, 'rgba(14, 5, 30, 0.86)');
    ctx.fillStyle = scrim; ctx.fillRect(0, 0, W, H);

    // Darker behind the name and tier, fading smoothly towards the artwork on the right.
    ctx.save();
    ctx.translate(380, 272);
    ctx.scale(1, 0.36);
    const nameScrim = ctx.createRadialGradient(0, 0, 80, 0, 0, 560);
    nameScrim.addColorStop(0, 'rgba(16, 6, 34, 0.84)');
    nameScrim.addColorStop(0.48, 'rgba(16, 6, 34, 0.72)');
    nameScrim.addColorStop(0.75, 'rgba(16, 6, 34, 0.38)');
    nameScrim.addColorStop(1, 'rgba(16, 6, 34, 0)');
    ctx.fillStyle = nameScrim;
    ctx.fillRect(-560, -560, 1120, 1120);
    ctx.restore();
  } else {
      // Subtle blurred real X profile picture ambient wash at top
      if (pfpImg) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.filter = 'blur(48px)';
        ctx.drawImage(pfpImg, -60, -80, W + 120, 620);
        ctx.restore();
      }

      // Ambient purple & mint radial glows
      const g1 = ctx.createRadialGradient(180, 160, 20, 180, 160, 480);
      g1.addColorStop(0, 'rgba(147, 102, 249, 0.34)');
      g1.addColorStop(1, 'rgba(147, 102, 249, 0)');
      ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);

      const g2 = ctx.createRadialGradient(920, 860, 20, 920, 860, 420);
      g2.addColorStop(0, 'rgba(46, 232, 165, 0.2)');
      g2.addColorStop(1, 'rgba(46, 232, 165, 0)');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

      // Subtle telemetry grid
      ctx.strokeStyle = 'rgba(196, 176, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = 54; gx < W; gx += 72) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 54; gy < H; gy += 72) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

}

  // A soft shadow keeps text readable wherever the artwork is bright.
  if (artImg) {
    const fillText = ctx.fillText.bind(ctx);
    ctx.fillText = (t, ...args) => {
      ctx.save();
      ctx.shadowColor = 'rgba(10, 3, 24, 0.9)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 2;
      fillText(t, ...args);
      ctx.restore();
    };
  }

  const glassPanel = (x, y, w, h, r, fallbackFill) => {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    if (blurredArt) {
      ctx.drawImage(blurredArt, x, y, w, h, x, y, w, h);
      const glass = ctx.createLinearGradient(x, y, x + w, y + h);
      glass.addColorStop(0, 'rgba(27, 13, 51, 0.76)');
      glass.addColorStop(1, 'rgba(14, 8, 32, 0.70)');
      ctx.fillStyle = glass;
      ctx.fillRect(x, y, w, h);
      const shine = ctx.createLinearGradient(0, y, 0, y + Math.min(h, 90));
      shine.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
      shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shine;
      ctx.fillRect(x, y, w, h);
    } else {
      ctx.fillStyle = fallbackFill;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    roundRect(ctx, x, y, w, h, r);
  };

  // Outer card frame
  roundRect(ctx, 36, 36, W - 72, H - 72, 34);
  if (artImg) {
    const frame = ctx.createLinearGradient(0, 0, W, H);
    frame.addColorStop(0, 'rgba(229, 212, 255, 0.65)');
    frame.addColorStop(0.5, 'rgba(196, 176, 255, 0.25)');
    frame.addColorStop(1, 'rgba(133, 240, 205, 0.55)');
    ctx.strokeStyle = frame;
  } else ctx.strokeStyle = 'rgba(196, 176, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Top Brand Bar
  if (logoImg) {
    ctx.save();
    roundRect(ctx, 78, 76, 54, 54, 14);
    ctx.clip();
    ctx.drawImage(logoImg, 78, 76, 54, 54);
    ctx.restore();
  }
  ctx.fillStyle = '#f7f5ff';
  ctx.font = '800 30px "Syne", sans-serif';
  ctx.fillText('PYTH PULSE', 148, 108);
  ctx.fillStyle = artImg ? '#e4d8ff' : '#c4b0ff';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('COMMUNITY X SCORECARD', 148, 130);

  // Leaderboard rank pill (top-right)
  const rank = d.official ? null : rankMap.get(String(d.name || '').toLowerCase());
  const pillText = d.official ? pinnedLabel(d).toUpperCase() : rank ? 'LEADERBOARD #' + rank : 'VERIFIED SIGNAL';
  ctx.font = '700 17px "JetBrains Mono", monospace';
  const pw = ctx.measureText(pillText).width + 40;
  roundRect(ctx, W - 78 - pw, 82, pw, 44, 22);
  if (artImg) { ctx.fillStyle = 'rgba(18, 8, 36, 0.72)'; ctx.fill(); }
  ctx.fillStyle = rank ? 'rgba(46, 232, 165, 0.16)' : 'rgba(147, 102, 249, 0.22)';
  ctx.fill();
  ctx.strokeStyle = rank ? 'rgba(46, 232, 165, 0.55)' : 'rgba(196, 176, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = rank ? '#2ee8a5' : '#e6dafe';
  ctx.fillText(pillText, W - 78 - pw + 20, 110);

  // Divider
  ctx.strokeStyle = 'rgba(196, 176, 255, 0.14)';
  ctx.beginPath(); ctx.moveTo(78, 162); ctx.lineTo(W - 78, 162); ctx.stroke();

  // 3. Identity Block (Real X Profile Picture + Display Name + @handle + Tier)
  const avX = 78, avY = 198, avSize = 148;
  const ringGrad = ctx.createLinearGradient(avX, avY, avX + avSize, avY + avSize);
  ringGrad.addColorStop(0, '#9366f9');
  ringGrad.addColorStop(1, '#2ee8a5');
  roundRect(ctx, avX - 4, avY - 4, avSize + 8, avSize + 8, 36);
  ctx.fillStyle = ringGrad;
  ctx.fill();

  ctx.save();
  roundRect(ctx, avX, avY, avSize, avSize, 32);
  ctx.clip();
  if (pfpImg) {
    ctx.drawImage(pfpImg, avX, avY, avSize, avSize);
  } else {
    ctx.fillStyle = '#241545';
    ctx.fillRect(avX, avY, avSize, avSize);
    ctx.fillStyle = '#e6dafe';
    ctx.font = '800 54px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(initials(d.name), avX + avSize / 2, avY + avSize / 2 + 18);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  const tx = avX + avSize + 34;
  const hasDisp = !!(d.displayName && d.displayName.trim() && d.displayName.trim().toLowerCase() !== d.name.toLowerCase());
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((hasDisp ? d.displayName.trim() : '@' + d.name).slice(0, 22), tx, avY + (hasDisp ? 52 : 68));
  if (hasDisp) {
    ctx.fillStyle = artImg ? '#e4d8ff' : '#c4b0ff';
    ctx.font = '600 23px "JetBrains Mono", monospace';
    ctx.fillText('@' + d.name, tx, avY + 92);
  }

  const total = Number(d.total) || 0;
  const resultLabel = resultTier(d);
  const tLabel = d.official ? pinnedLabel(d).toUpperCase() : resultLabel === 'Not started' ? 'NOT STARTED' : resultLabel.toUpperCase() + ' TIER';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  const tw = ctx.measureText(tLabel).width + 32;
  roundRect(ctx, tx, avY + 114, tw, 36, 18);
  if (artImg) { ctx.fillStyle = 'rgba(18, 8, 36, 0.78)'; ctx.fill(); }
  ctx.fillStyle = 'rgba(46, 232, 165, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(46, 232, 165, 0.5)';
  ctx.stroke();
  ctx.fillStyle = '#2ee8a5';
  ctx.fillText(tLabel, tx + 16, avY + 138);
  if (d.official && badgeImgs[pinnedLabel(d)]) {
    ctx.drawImage(badgeImgs[pinnedLabel(d)], W - 78 - 136, avY + 4, 136, 136);
  }

  // 4. Centerpiece: Pulse Score Ring + 4 Pillar Bars
  glassPanel(78, 386, W - 156, 336, 26, 'rgba(19, 13, 36, 0.85)');
  ctx.strokeStyle = 'rgba(196, 176, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cx = 258, cy = 554, rad = 112;
  ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(196, 176, 255, 0.14)'; ctx.lineWidth = 22; ctx.stroke();

  const arcGrad = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
  arcGrad.addColorStop(0, '#9366f9');
  arcGrad.addColorStop(0.55, '#c4b0ff');
  arcGrad.addColorStop(1, '#2ee8a5');
  ctx.beginPath();
  ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + (Math.max(0, Math.min(100, total)) / 100) * Math.PI * 2);
  ctx.strokeStyle = arcGrad; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 86px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(String(total), cx, cy + 22);
  ctx.fillStyle = artImg ? '#e4d8ff' : '#c4b0ff';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('PULSE SCORE', cx, cy + 56);
  ctx.textAlign = 'left';

  // 4 Pillar bars on right
  const bx = 436, bw = 520;
  let by = 434;
  for (const [label, meta] of Object.entries(CATS)) {
    const val = d.parts && d.parts[label] !== null && d.parts[label] !== undefined ? Number(d.parts[label]) : null;
    ctx.fillStyle = '#f7f5ff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    const shown = meta.label || label;
    ctx.fillText(shown, bx, by);
    const lw = ctx.measureText(shown).width;
    ctx.fillStyle = (artImg ? 'rgba(247,245,255,0.78)' : 'rgba(247,245,255,0.48)');
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(meta.w + '%', bx + Math.max(210, lw + 16), by);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2ee8a5';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(val === null ? '—' : String(val), bx + bw, by);
    ctx.textAlign = 'left';

    roundRect(ctx, bx, by + 12, bw, 14, 7);
    ctx.fillStyle = 'rgba(196, 176, 255, 0.12)';
    ctx.fill();

    const fw = Math.max(12, (Math.max(0, Math.min(100, val)) / 100) * bw);
    const barG = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    barG.addColorStop(0, '#7142cf');
    barG.addColorStop(0.6, '#9366f9');
    barG.addColorStop(1, '#2ee8a5');
    roundRect(ctx, bx, by + 12, fw, 14, 7);
    ctx.fillStyle = barG;
    ctx.fill();

    by += 68;
  }

  // 5. Bottom 4-Stat Telemetry Row
  const ins = d.insights || {};
  const contrib = ins.contribution || {};
  const allTime = ins.pythScope === 'all';
  const stats = [
    [ins.pythPosts !== undefined ? fmt(ins.pythPosts) + (allTime && ins.pythComplete === false ? '+' : '') : '—', allTime ? 'ALL-TIME PYTH POSTS' : 'RECENT PYTH POSTS'],
    [(contrib.impressions ?? ins.pythViews) !== null && (contrib.impressions ?? ins.pythViews) !== undefined ? fmt(contrib.impressions ?? ins.pythViews) : '—', ins.recentMetrics ? 'RECENT IMPRESSIONS' : allTime ? 'ALL-TIME IMPRESSIONS' : 'RECENT IMPRESSIONS'],
    [contrib.successful !== undefined ? fmt(contrib.successful) : '—', ins.recentMetrics ? 'RECENT SUCCESSFUL' : 'SUCCESSFUL POSTS'],
    [fmt(d.followers), 'FOLLOWERS']
  ];
  const sw = (W - 156 - 42) / 4;
  stats.forEach(([val, lbl], i) => {
    const sx = 78 + i * (sw + 14), sy = 736;
    glassPanel(sx, sy, sw, 88, 18, 'rgba(19, 13, 36, 0.9)');
    ctx.strokeStyle = i === 0 ? 'rgba(46, 232, 165, 0.35)' : 'rgba(196, 176, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(val, sx + 20, sy + 43);
    ctx.fillStyle = artImg ? '#e4d8ff' : '#c4b0ff';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(lbl, sx + 20, sy + 69);
  });

  // 5b. Earned badges row: up to six, highest tiers first
  {
    const earnedNames = earnedBadges(d);
    const ry = 836, rh = 100;
    glassPanel(78, ry, W - 156, rh, 18, 'rgba(19, 13, 36, 0.72)');
    ctx.strokeStyle = 'rgba(196, 176, 255, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = artImg ? '#e4d8ff' : '#c4b0ff';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText('BADGES', 96, ry + 38);
    ctx.fillStyle = '#f7f5ff';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(earnedNames.length + ' of ' + badgeNamesFor(d).length, 96, ry + 63);
    ctx.beginPath(); ctx.moveTo(190, ry + 18); ctx.lineTo(190, ry + rh - 18);
    ctx.strokeStyle = 'rgba(196, 176, 255, 0.18)'; ctx.stroke();

    if (!earnedNames.length) {
      ctx.fillStyle = (artImg ? 'rgba(247, 245, 255, 0.86)' : 'rgba(247, 245, 255, 0.5)');
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('No badges yet', 214, ry + rh / 2);
    } else {
      const shown = earnedNames.slice(0, 6);
      const more = earnedNames.length - shown.length;
      const left = 200, right = W - 88 - (more ? 84 : 0);
      const col = (right - left) / Math.max(shown.length, 4);
      const offset = left;
      shown.forEach((n, i) => {
        const center = offset + col * i + col / 2;
        const img = badgeImgs[n];
        const size = 58;
        if (img) ctx.drawImage(img, center - size / 2, ry + 5, size, size);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f7f5ff';
        let fontSize = 13;
        ctx.font = '700 ' + fontSize + 'px "Plus Jakarta Sans", sans-serif';
        const label = n === 'Spotlight' && d.badgeTiers && d.badgeTiers.Spotlight === 'Gold' ? 'Gold Spotlight' : n;
        let lines = [label];
        if (ctx.measureText(label).width > col - 8 && label.includes(' ')) {
          const words = label.split(' ');
          let best = 1, bestDiff = Infinity;
          for (let j = 1; j < words.length; j++) {
            const diff = Math.abs(ctx.measureText(words.slice(0, j).join(' ')).width - ctx.measureText(words.slice(j).join(' ')).width);
            if (diff < bestDiff) { bestDiff = diff; best = j; }
          }
          lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
        }
        while (fontSize > 9 && lines.some(l => ctx.measureText(l).width > col - 6)) {
          fontSize--;
          ctx.font = '700 ' + fontSize + 'px "Plus Jakarta Sans", sans-serif';
        }
        lines.forEach((l, j) => ctx.fillText(l, center, ry + (lines.length === 1 ? 79 : 72 + j * 15)));
        ctx.textAlign = 'left';
      });
      if (more) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#2ee8a5';
        ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('+' + more, right + 40, ry + 40);
        ctx.fillStyle = artImg ? '#e4d8ff' : '#c4b0ff';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('more', right + 40, ry + 63);
        ctx.textAlign = 'left';
      }
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  // 6. Footer Bar
  ctx.strokeStyle = 'rgba(196, 176, 255, 0.14)';
  ctx.beginPath(); ctx.moveTo(78, 944); ctx.lineTo(W - 78, 944); ctx.stroke();

  ctx.fillStyle = '#2ee8a5';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('pyth-pulse.onrender.com', 78, 992);

  ctx.textAlign = 'right';
  ctx.fillStyle = (artImg ? 'rgba(247, 245, 255, 0.94)' : 'rgba(247, 245, 255, 0.56)');
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Community-made by @JACK__400 · Not affiliated with Pyth Network', W - 78, 992);
  if (artImg && ART_CREDIT) {
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ART_CREDIT, W - 78, 1020);
  }
  ctx.textAlign = 'left';

  return new Promise(resolve => c.toBlob(b => resolve(b), 'image/png'));
}

function cleanPost(t) {
  return String(t || '').replace(/https?:\/\/pbs\.twimg\.com\/\S+/g, '[image]').replace(/\n{3,}/g, '\n\n').trim();
}

function renderResult(d) {
  d = pinnedView(d);
  const name = d.name;
  const hasDisplayName = !!(d.displayName && d.displayName.trim() && d.displayName.trim().toLowerCase() !== name.toLowerCase());
  const displayName = hasDisplayName ? d.displayName.trim() : '@' + name;
  const total = Number(d.total) || 0;
  const pfpUrl = hiResPfp(d.profileImage);
  const rank = d.official ? null : rankMap.get(String(name).toLowerCase());
  const shareUrl = location.origin + '/?u=' + encodeURIComponent(name);
  const shareText = '@' + name + ' scored ' + total + '/100 (' + (d.official ? pinnedLabel(d) : resultTier(d)) + ') on Pyth Pulse — check your Pyth community scorecard:';

  // ---- Result Hero Card (Real X Profile Picture Only!) ----
  const bgLayer = pfpUrl
    ? h('div', { class: 'ph-bg', 'aria-hidden': 'true' }, h('img', { src: pfpUrl, alt: '', referrerpolicy: 'no-referrer' }))
    : null;

  const avInner = h('div', { class: 'ph-avatar-in' });
  if (pfpUrl) {
    avInner.append(h('img', {
      src: pfpUrl, alt: '@' + name + ' profile picture', referrerpolicy: 'no-referrer',
      onerror: e => { e.target.remove(); avInner.textContent = initials(name); }
    }));
  } else {
    avInner.textContent = initials(name);
  }

  const dlBtn = h('button', {
    class: 'btn-primary btn-sm', type: 'button', id: 'dlCardBtn',
    onclick: async () => {
      dlBtn.disabled = true;
      const lbl = dlBtn.querySelector('span');
      const prev = lbl.textContent;
      lbl.textContent = 'Rendering PNG…';
      try {
        const blob = await generateScoreCardBlob(d);
        if (!blob) throw new Error('Could not render score card');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pyth-pulse-' + name.toLowerCase() + '.png';
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('Score card downloaded (1080×1080 PNG)');
      } catch {
        toast('Could not generate score card');
      } finally {
        lbl.textContent = prev;
        dlBtn.disabled = false;
      }
    }
  }, svg(ICONS.download), h('span', { text: 'Download Card' }));

  const copyBtn = h('button', {
    class: 'btn-ghost btn-sm', type: 'button',
    onclick: async () => {
      try { await navigator.clipboard.writeText(shareUrl); toast('Scorecard link copied'); }
      catch { toast(shareUrl); }
    }
  }, svg(ICONS.link), h('span', { text: 'Copy Link' }));

  const shareBtn = h('a', {
    class: 'btn-ghost btn-sm',
    href: 'https://x.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodeURIComponent(shareUrl),
    target: '_blank', rel: 'noopener'
  }, svg(ICONS.x), h('span', { text: 'Share on X' }));

  const hero = h('article', { class: 'profile-hero' },
    bgLayer,
    h('div', { class: 'ph-scrim', 'aria-hidden': 'true' }),
    h('div', { class: 'ph-content' },
      h('div', { class: 'ph-top' },
        h('div', { class: 'ph-user' },
          h('div', { class: 'ph-avatar' }, avInner),
          h('div', { class: 'ph-names' },
            h('h2', { class: 'ph-display', text: displayName }),
            h('div', { class: 'ph-handle-line' },
              h('a', { class: 'ph-handle', href: 'https://x.com/' + encodeURIComponent(name), target: '_blank', rel: 'noopener', text: hasDisplayName ? '@' + name : 'x.com/' + name }),
              d.official
                ? h('span', { class: 'tier-badge official-label' + (d.team ? ' team-label' : '') }, h('img', { src: pinnedBadge(d), alt: '', width: '22', height: '22' }), pinnedLabel(d))
                : h('span', { class: 'tier-badge', text: resultTier(d) }),
              rank ? h('span', { class: 'rank-badge', text: 'RANK #' + rank }) : null
            ),
            d.at ? h('div', { class: 'ph-checked', text: timeAgo(d.at) }) : null
          )
        ),
        h('div', { class: 'ph-actions' }, dlBtn, copyBtn, shareBtn)
      ),
      h('div', { class: 'ph-bottom' },
        ring(total),
        h('div', { class: 'ph-stats' },
          h('div', { class: 'ph-stat' }, h('b', { text: fmt(d.followers) }), h('span', { text: 'Followers' })),
          h('div', { class: 'ph-stat' }, h('b', { text: fmt(d.posts) }), h('span', { text: 'Total Posts' })),
          h('div', { class: 'ph-stat' }, h('b', { text: fmt(d.likes) }), h('span', { text: 'Avg Likes' })),
          h('div', { class: 'ph-stat' }, h('b', { text: d.avgViews === null || d.avgViews === undefined ? '—' : fmt(d.avgViews) }), h('span', { text: 'Avg Views' }))
        )
      )
    )
  );

  // ---- Breakdown Panel ----
  const bars = h('div', { class: 'bars' });
  for (const [k, meta] of Object.entries(CATS)) {
    const val = d.parts && d.parts[k] !== null && d.parts[k] !== undefined ? Number(d.parts[k]) : null;
    const fill = h('div', { class: 'bar-fill' });
    bars.append(h('div', { class: 'bar-row' },
      h('div', { class: 'bar-top' },
        h('span', {}, h('strong', { text: meta.label || k }), h('span', { class: 'bw', text: meta.w + '% weight' })),
        h('span', { class: 'bv', text: val === null ? '—' : String(val) })
      ),
      h('div', { class: 'bar-track' }, fill),
      h('div', { class: 'bar-desc', text: (k === 'Content quality' && noPythPosts(d)) ? 'No Pyth posts found' : (k === 'Content quality' && !d.official && d.qualityBasis !== 'pyth' && (d.parts?.['Content quality'] ?? null) === null) ? 'A rating for this account\'s Pyth posts is not available yet.' : meta.desc })
    ));
    if (val !== null) {
      if (reduceMotion) fill.style.width = val + '%';
      else requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = val + '%'; }));
    }
  }
  const breakdownPanel = h('section', { class: 'panel' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Score Breakdown' }), h('small', { text: 'Weighted 0–100 pillars' })),
    bars,
    h('p', { class: 'score-note', text: d.official ? (d.team ? 'Pyth Team accounts receive a Pulse score of 100 and are shown separately from the community ranking.' : 'Official Pyth accounts receive a Pulse score of 100. Every original post counts as a Pyth post.') : 'Your Pulse and Contribution scores are built from all your Pyth posts and their quality. Accounts with fewer than 5 Pyth posts get a reduced Pulse, and with no Pyth posts both scores are 0.' })
  );

  // ---- Badges & Tips Panel ----
  const earned = new Set(d.badges || []);
  const availableBadges = badgeNamesFor(d);
  const orderedBadges = [...earnedBadges(d), ...availableBadges.filter(n => !earned.has(n))];
  const badgeTile = bName => {
    const b = BADGES[bName], has = earned.has(bName);
    const tierName = has && ((d.badgeTiers && d.badgeTiers[bName]) || b.tier);
    return h('div', { class: 'res-badge badge-tile' + (has ? '' : ' locked'), title: bName + ' — ' + b.desc + (has ? ' (Earned)' : ' (Locked)') },
      badgeEmblem(bName, has, 52, d),
      h('span', { class: 'rb-text' },
        h('b', { class: 'badge-name', text: bName }),
        tierName ? h('span', { class: 'badge-tier tier-' + tierName.toLowerCase(), text: tierName }) : null,
        h('span', { class: 'rb-desc', text: b.desc }))
    );
  };
  const earnedList = orderedBadges.filter(n => earned.has(n));
  const lockedList = orderedBadges.filter(n => !earned.has(n));
  const tipsEl = (d.tips && d.tips.length)
    ? h('ul', { class: 'tips-list' }, d.tips.map(t => h('li', { text: t })))
    : null;
  const badgesPanel = h('section', { class: 'panel wide badges-panel' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Badges' }), h('small', { text: earnedList.length + ' of ' + availableBadges.length + ' earned' })),
    earnedList.length ? h('div', { class: 'res-badges badge-grid' }, earnedList.map(badgeTile)) : h('p', { class: 'score-note', text: 'No badges earned yet.' }),
    lockedList.length ? h('div', { class: 'locked-badges' },
      h('div', { class: 'locked-heading', text: 'Locked · ' + lockedList.length }),
      h('div', { class: 'res-badges badge-grid' }, lockedList.map(badgeTile))) : null
  );
  const tipsPanel = tipsEl ? h('section', { class: 'panel' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Growth Tips' })),
    tipsEl) : h('section', { class: 'panel' },
      h('div', { class: 'panel-head' }, h('h3', { text: d.official ? pinnedLabel(d) : 'Badge Progress' })),
      d.official ? h('div', { class: 'official-summary' }, badgeEmblem(pinnedLabel(d), true, 88, d),
        h('p', { class: 'score-note', text: (d.team ? 'This Pyth Team account is shown separately and is not ranked against community members.' : 'This official account is shown separately and is not ranked against community members.') })) :
      h('p', { class: 'score-note', text: earnedList.length + ' of ' + availableBadges.length + ' badges earned. See all badges below.' }));

  // ---- Pyth Contribution Insights ----
  // ---- Pyth Contribution Insights ----
  const ins = d.insights;
  let insightsPanel;
  if (ins) {
    const c = ins.contribution || {};
    const allTime = ins.pythScope === 'all';
    const capped = allTime && ins.pythComplete === false;
    const scopeNote = allTime
      ? (capped ? 'All-time Pyth posts (newest ' + fmt(ins.pythPosts) + '+ found)' : 'All-time Pyth posts')
      : 'Recent posts only';
    const shareNote = d.official
      ? (d.team ? '100% · Pyth Team' : '100% · official Pyth posts')
      : (ins.pythShare || 0) + '% of ' + fmt(ins.recentShareCount ?? ins.sampleSize) + ' recent own posts';
    const boxes = [
      c.score !== undefined ? h('div', { class: 'ins-box is-hero' }, h('b', { text: String(c.score) }), h('span', { text: 'Pyth Contribution' }), h('small', { text: d.official ? (d.team ? 'Pyth Team · not ranked' : 'Official · not ranked') : 'Not used for ranking' })) : null,
      h('div', { class: 'ins-box' }, h('b', { text: fmt(ins.pythPosts) + (capped ? '+' : '') }), h('span', { text: allTime ? 'All-time Pyth Posts' : 'Recent Pyth Posts' }), h('small', { text: shareNote }),
        (capped || !allTime) && !ins.pythLimitReached
          ? h('small', { class: 'count-pending', role: 'status', text: 'Still counting older posts — check back in a few minutes' })
          : d.updating ? h('small', { class: 'count-pending', role: 'status', text: 'Updating — showing the previous result for now' }) : null),
      h('div', { class: 'ins-box' }, h('b', { text: (c.impressions ?? ins.pythViews) !== null && (c.impressions ?? ins.pythViews) !== undefined ? fmt(c.impressions ?? ins.pythViews) : '—' }), h('span', { text: allTime && !ins.recentMetrics ? 'All-time Pyth Impressions' : 'Recent Pyth Impressions' }), h('small', { text: allTime && !ins.recentMetrics ? 'Total views on all Pyth posts' : 'Total views on recent Pyth posts' })),
      h('div', { class: 'ins-box' }, h('b', { text: c.successful !== undefined ? fmt(c.successful) : '—' }), h('span', { text: 'Successful Posts' }), h('small', { text: allTime && !ins.recentMetrics ? 'Breakout posts among all Pyth posts' : 'Breakout Pyth tweets (recent)' })),
      h('div', { class: 'ins-box' }, h('b', { text: ins.avgViews !== null && ins.avgViews !== undefined ? fmt(ins.avgViews) : '—' }), h('span', { text: 'Avg Views / Post' }), h('small', { text: 'Across recent own posts' }))
    ];
    const tags = Array.isArray(ins.topics) && ins.topics.length
      ? h('div', { class: 'tag-row' }, ins.topics.slice(0, 10).map(t => h('span', { class: 'tag-chip', text: t.tag + ' ×' + t.count })))
      : null;
    insightsPanel = h('section', { class: 'panel wide' },
      h('div', { class: 'panel-head' },
        h('h3', { text: 'Pyth Contribution Insights' }),
        h('small', { text: (d.official ? (d.team ? 'Pyth Team account' : 'Official Pyth account') : scopeNote) + (d.official ? (!d.team || d.insights.recentMetrics ? ' · based on profile post count' : '') : allTime && ins.pythFirstAt && ins.pythLastAt ? ' · ' + fmtDate(ins.pythFirstAt) + ' – ' + fmtDate(ins.pythLastAt) : (!allTime && ins.firstPostAt && ins.lastPostAt ? ' · ' + fmtDate(ins.firstPostAt) + ' – ' + fmtDate(ins.lastPostAt) : '')) })
      ),
      h('div', { class: 'ins-grid' }, boxes),
      tags
    );
  } else {
    insightsPanel = h('section', { class: 'panel wide' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Pyth Contribution Insights' })),
      h('p', { class: 'empty-note', text: 'Pyth post counts, reach and topic stats will appear here after the next 24-hour refresh.' })
    );
  }

  // ---- Compact post rows (whole row links to the post on X) ----
  const snippet = t => {
    let s = cleanPost(t).replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
    if (!s) return 'Media post';
    if (s.length > 64) s = s.slice(0, 64).replace(/\s+\S*$/, '') + '…';
    return s;
  };
  const postRow = (p, i, prefix) => {
    const url = p.id ? 'https://x.com/' + encodeURIComponent(name) + '/status/' + encodeURIComponent(p.id) : 'https://x.com/' + encodeURIComponent(name);
    const stat = (p.views !== null && p.views !== undefined) ? fmt(p.views) + ' views' : fmt(p.likes) + ' likes';
    const extra = (p.views !== null && p.views !== undefined) ? fmt(p.likes) + ' likes' : null;
    return h('a', { class: 'post-row', href: url, target: '_blank', rel: 'noopener', 'aria-label': 'Open ' + prefix + ' #' + (i + 1) + ' by @' + name + ' on X' },
      h('span', { class: 'pr-rank', text: String(i + 1) }),
      h('span', { class: 'pr-main' },
        h('span', { class: 'pr-label', text: prefix + ' #' + (i + 1) }),
        h('span', { class: 'pr-snippet', text: snippet(p.text) })
      ),
      h('span', { class: 'pr-stats' }, h('span', { text: stat }), extra ? h('span', { class: 'pr-likes', text: extra }) : null),
      h('span', { class: 'pr-arrow', 'aria-hidden': 'true' }, svg(ICONS.ext))
    );
  };

  let pythPostsPanel = null;
  if (ins) {
    const tp = (Array.isArray(ins.topPyth) ? ins.topPyth : []).slice(0, 5);
    pythPostsPanel = h('section', { class: 'panel wide compact-posts' },
      h('div', { class: 'panel-head' },
        h('h3', { text: 'Best Pyth Posts' }),
        h('small', { text: tp.length ? 'Top ' + tp.length + ' by views · ' + (ins.pythScope === 'all' && !ins.recentMetrics ? 'from all-time Pyth posts' : 'from recent posts') + ' · tap a row to open it on X' : 'No Pyth posts found' })
      ),
      tp.length ? h('div', { class: 'post-list' }, tp.map((p, i) => postRow(p, i, 'Post'))) : h('p', { class: 'empty-note', text: ins.pythScope === 'all' ? 'No Pyth-related posts were found on this profile.' : 'No Pyth-related posts were found in the recent posts.' })
    );
  }

  const topAll = ((ins && Array.isArray(ins.topReach) && ins.topReach.length) ? ins.topReach : (d.top || []));
  const pythIds = new Set(((ins && ins.topPyth) || []).map(p => p.id).filter(Boolean));
  const topList = topAll.filter(p => !(p.id && pythIds.has(p.id))).slice(0, 3);
  const topPostsPanel = topList.length ? h('section', { class: 'panel wide compact-posts' },
    h('div', { class: 'panel-head' },
      h('h3', { text: 'Other Top Posts' }),
      h('a', { class: 'post-link', href: 'https://x.com/' + encodeURIComponent(name), target: '_blank', rel: 'noopener' }, 'View @' + name + ' on X ', svg(ICONS.ext))
    ),
    h('div', { class: 'post-list' }, topList.map((p, i) => postRow(p, i, 'Post')))
  ) : null;

  const histPanel = h('section', { class: 'panel wide' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Score History' }), h('small', { text: 'Up to 14 recorded days' })),
    chart(d.history)
  );

  breakdownPanel.classList.add('wide');
  if (tipsEl) badgesPanel.append(h('div', { class: 'badge-tips' }, h('h4', { text: 'Growth Tips' }), tipsEl));

  $('#resultInner').replaceChildren(
    hero,
    ...(noPythPosts(d) ? [h('div', { class: 'no-pyth-note', role: 'note', text: 'No Pyth posts found yet — post about Pyth to start building your Pulse.' })] : []),
    ...(d.ratingPending && d.insights && d.insights.rating ? [h('div', { class: 'no-pyth-note rating-note', role: 'status', text: 'Rating your Pyth posts: ' + fmt(d.insights.rating.rated) + ' of ' + fmt(d.insights.rating.total) + ' rated so far. This score is partial and updates automatically as rating finishes.' })] : []),
    h('div', { class: 'result-grid' }, breakdownPanel, badgesPanel, insightsPanel, pythPostsPanel, topPostsPanel, histPanel)
  );
  $('#result').hidden = false;
}

// ---- Username Search Flow ----
const form = $('#f'), input = $('#u'), goBtn = $('#go'), statusEl = $('#status'), resultSec = $('#result');

async function check(raw, { push = true, scroll = true } = {}) {
  const name = String(raw || '').trim().replace(/^@/, '');
  if (!/^\w{1,15}$/.test(name)) {
    statusEl.className = 'status err';
    statusEl.textContent = 'Enter a valid X username (1–15 letters, numbers or underscores).';
    input.focus();
    return;
  }
  input.value = name;
  statusEl.className = 'status';
  statusEl.textContent = 'Analyzing @' + name + '…';
  goBtn.disabled = true;
  if (push) history.pushState(null, '', '/?u=' + encodeURIComponent(name));
  shownU = name.toLowerCase();
  document.title = '@' + name + ' — Pyth Pulse';

  try {
    const r = await fetch('/api/profile?u=' + encodeURIComponent(name));
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Could not check @' + name + ' (' + r.status + ')');
    statusEl.textContent = '';
    await loadBoard().catch(() => {});
    renderResult(d);
    if (scroll) resultSec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  } catch (err) {
    statusEl.className = 'status err';
    statusEl.textContent = err.message || 'Something went wrong.';
    $('#resultInner').replaceChildren(h('div', { class: 'err-card' }, svg(ICONS.alert), h('span', { text: err.message || 'Could not load scorecard.' })));
    resultSec.hidden = false;
  } finally {
    goBtn.disabled = false;
  }
}

form.addEventListener('submit', e => { e.preventDefault(); check(input.value); });
$$('.chip[data-user]').forEach(c => c.addEventListener('click', () => check(c.dataset.user)));

// ---- Leaderboard ----
async function loadBoard() {
  const board = $('#board'), stat = $('#lbStat');
  try {
    const r = await fetch('/api/leaderboard');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rows = await r.json();
    rankMap.clear();
    if (!Array.isArray(rows) || !rows.length) {
      if (stat) stat.textContent = '0 accounts';
      board.replaceChildren(h('div', { class: 'lb-empty', text: 'No accounts checked yet. Search an X handle above to claim #1.' }));
      return;
    }
    const communityRows = rows.filter(u => !u.official && !u.team && !u.pending);
    const pendingRows = rows.filter(u => !u.official && !u.team && u.pending);
    const teamRows = rows.filter(u => u.team && !u.official);
    if (stat) stat.textContent = communityRows.length + (communityRows.length === 1 ? ' community account' : ' community accounts');
    board.replaceChildren();
    let pendingHeader = false;
    const teamRowsView = teamRows.map(pinnedView);
    [...rows.filter(u => u.official), ...teamRowsView, ...communityRows, ...pendingRows].forEach(u => {
      if (u.team && u === teamRowsView[0]) board.append(h('div', { class: 'lb-section', role: 'row', text: 'Pyth Team · pinned, not ranked' }));
      if (teamRows.length && u === communityRows[0]) board.append(h('div', { class: 'lb-section', role: 'row', text: 'Community ranking' }));
      const pending = !!u.pending && !u.official && !u.team;
      const i = communityRows.indexOf(u);
      const has = !pending && u.total !== null && u.total !== undefined;
      if (has && !u.official && !u.team) rankMap.set(String(u.name).toLowerCase(), i + 1);
      if (pending && !pendingHeader) {
        pendingHeader = true;
        board.append(h('div', { class: 'lb-pending', text: 'Calculating / pending: these accounts are still being counted or rated, so they are not ranked yet. A partial count is not a final score.' }));
      }
      const cls = u.official ? 'mn' : !has ? 'mn' : i === 0 ? 'm1' : i === 1 ? 'm2' : i === 2 ? 'm3' : 'mn';
      const cell = (v, label) => h('span', { class: 'lb-num' + (has ? '' : ' na') }, h('span', { class: 'lb-lbl', text: label }), has ? fmt(v) : '—');
      board.append(h('button', {
        class: 'lb-row' + (u.official ? ' is-official' : '') + (has ? '' : ' is-pending'), type: 'button', role: 'row',
        'aria-label': 'View scorecard for @' + u.name,
        onclick: () => check(u.name)
      },
        h('span', { class: 'rank' }, u.official ? h('span', { class: 'official-rank' + (u.team ? ' team-rank' : '') }, h('img', { src: pinnedBadge(u), alt: '', width: '28', height: '28' }), h('span', { text: u.team ? 'Team' : 'Official' })) : h('span', { class: 'medal ' + cls, text: has ? String(i + 1) : '–' })),
        h('span', { class: 'lb-user' },
          h('span', { class: 'lb-av', 'aria-hidden': 'true', text: initials(u.name) }),
          h('span', { class: 'lb-name' }, '@' + u.name, h('small', { class: 'lb-pulse', text: pending ? 'Calculating' : ('Contribution ' + (u.contribution === null || u.contribution === undefined ? '—' : u.contribution)) }))
        ),
        h('span', { class: 'lb-metrics' },
          u.foundSoFar ? h('span', { class: 'lb-num' }, h('span', { class: 'lb-lbl', text: 'Found so far' }), fmt(u.foundSoFar) + '+') : cell(u.pythPosts, u.partial ? 'Partial count' : (u.scope === 'all' ? 'All-time Pyth' : 'Recent Pyth')),
          cell(u.impressions, u.official && !u.team ? 'Recent Views' : 'Impressions'),
          cell(u.successful, 'Successful')
        ),
        h('span', { class: 'lb-score' + (has ? '' : ' na') }, pending ? 'Pending' : (has ? String(u.total) : '—'))
      ));
    });
  } catch {
    board.replaceChildren(h('div', { class: 'lb-empty', text: 'Could not load the leaderboard right now.' }));
  }
}
$('#lbRefresh')?.addEventListener('click', () => { loadBoard(); toast('Leaderboard refreshed'); });


// ---- Badge collection on the homepage ----
const showcase = $('.badge-showcase');
if (showcase) {
  showcase.replaceChildren(...Object.keys(BADGES).sort((a, b) => {
    const order = ['Bronze Pyth', 'Silver Pyth', 'Gold Pyth'];
    const badgeOrder = n => order.includes(n) ? 10 + order.indexOf(n) : (BADGES[n].official ? 100 : 20 + Object.keys(BADGES).indexOf(n));
    return badgeOrder(a) - badgeOrder(b);
  }).map(n => h('div', { class: 'bs-card' },
    h('div', { class: 'bs-emblem' }, h('img', { src: BADGES[n].logo, alt: '', width: '112', height: '112', loading: 'lazy' })),
    h('div', {}, h('h3', { text: n }), h('p', { text: BADGES[n].desc })))));
}

// ---- In-page navigation (nav links, mobile menu, footer, CTA) ----
// Handled explicitly so hash changes never re-trigger the ?u= result flow.
function headerOffset() {
  const tb = $('#nav');
  return (tb ? tb.getBoundingClientRect().height : 72) + 12;
}
function scrollToSection(id, smooth = true) {
  const el = document.getElementById(id);
  if (!el || el.hidden) return false;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (id === 'main' || id === 'check' ? (id === 'check' ? 0 : headerOffset()) : headerOffset()));
  window.scrollTo({ top, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
  return true;
}
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = decodeURIComponent(a.getAttribute('href').slice(1));
  if (!id || !document.getElementById(id)) return;
  e.preventDefault();
  if (drawer && !drawer.hidden) { drawer.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  const url = location.pathname + location.search + '#' + id;
  if (location.hash !== '#' + id) history.pushState(history.state, '', url);
  // let the mobile drawer finish collapsing before measuring
  requestAnimationFrame(() => requestAnimationFrame(() => {
    scrollToSection(id);
    if (id === 'check') { const inp = $('#u'); if (inp && matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true }); }
  }));
});

// ---- Deep Link ----
// Chrome fires popstate for same-document hash navigations too; only react when the ?u= value changes.
let shownU = (new URLSearchParams(location.search).get('u') || '').replace(/^@/, '').toLowerCase();
addEventListener('popstate', () => {
  const u = (new URLSearchParams(location.search).get('u') || '').replace(/^@/, '');
  if (location.hash && document.getElementById(location.hash.slice(1)) && u.toLowerCase() === shownU) {
    scrollToSection(location.hash.slice(1));
    return;
  }
  if (u.toLowerCase() === shownU) return;
  shownU = u.toLowerCase();
  if (u) check(u, { push: false });
  else { resultSec.hidden = true; document.title = 'Pyth Pulse — Community X Scorecard for Pyth Network'; }
});
loadBoard();
const initial = new URLSearchParams(location.search).get('u');
if (initial) check(initial, { push: false, scroll: !location.hash }).then(() => { if (location.hash) scrollToSection(location.hash.slice(1), false); });
else if (location.hash) setTimeout(() => scrollToSection(location.hash.slice(1), false), 50);
})();
