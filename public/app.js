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
  'Content quality': { w: 35, desc: 'AI rating of recent posts for originality, accuracy and usefulness.' },
  'Engagement': { w: 25, desc: 'Likes, replies and reposts relative to views on recent posts.' },
  'Sorsa strength': { w: 20, desc: "The account's Sorsa score, scaled to 0–100." },
  'Pyth loyalty': { w: 20, desc: 'Share of recent original posts that mention Pyth.' }
};

const BADGES = {
  'Educator': { desc: 'Content quality 75+', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>' },
  'Pyth Loyalist': { desc: '40%+ of recent posts mention Pyth', icon: ICONS.heart },
  'Conversation Starter': { desc: 'Engagement 70+', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.1A8.4 8.4 0 1 1 21 11.5z"/></svg>' }
};

const fmt = n => Number(n || 0).toLocaleString('en-US');
const initials = name => (name || '?').replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || '?';
function tier(t) {
  if (t >= 85) return 'Exceptional';
  if (t >= 70) return 'Strong';
  if (t >= 55) return 'Solid';
  if (t >= 40) return 'Growing';
  return 'Early stage';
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
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

// ---- Mobile drawer ----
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
  }, { threshold: 0.1 });
  $$('.reveal').forEach(el => io.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('is-visible'));
}

// ---- Interactive Scoring Timeline ----
const PILLARS = [
  { weight: '35%', tag: 'PILLAR 01 · AI EVALUATION', title: 'CONTENT QUALITY', desc: 'AI rates recent original posts for originality, factual clarity and usefulness to the Pyth community. Pure retweets are excluded so your own voice drives the score.' },
  { weight: '25%', tag: 'PILLAR 02 · AUDIENCE SIGNAL', title: 'ENGAGEMENT RATE', desc: 'Measures likes, replies and reposts relative to views across recent original posts — rewarding real conversation rather than passive follower counts.' },
  { weight: '20%', tag: 'PILLAR 03 · REPUTATION GRAPH', title: 'SORSA STRENGTH', desc: "Pulls the account's public Sorsa reputation score and scales it logarithmically to 0–100, balancing rising voices alongside established Pyth builders." },
  { weight: '20%', tag: 'PILLAR 04 · ECOSYSTEM FOCUS', title: 'PYTH LOYALTY', desc: 'Tracks the share of recent original posts referencing Pyth, $PYTH, @PythNetwork or Pythenians. Hitting 40%+ unlocks the Pyth Loyalist badge.' }
];
let curPillar = 0;
function setPillar(idx) {
  curPillar = (idx + PILLARS.length) % PILLARS.length;
  const p = PILLARS[curPillar];
  $('#tpWeight').textContent = p.weight;
  $('#tpTag').textContent = p.tag;
  $('#tpTitle').textContent = p.title;
  $('#tpDesc').textContent = p.desc;
  $('#tpCount').textContent = '0' + (curPillar + 1) + ' / 0' + PILLARS.length;
  $$('.tl-node').forEach((n, i) => {
    const on = i === curPillar;
    n.classList.toggle('is-active', on);
    n.setAttribute('aria-selected', String(on));
  });
}
$$('.tl-node').forEach(n => n.addEventListener('click', () => setPillar(Number(n.dataset.pillar))));
$('#tpPrev')?.addEventListener('click', () => setPillar(curPillar - 1));
$('#tpNext')?.addEventListener('click', () => setPillar(curPillar + 1));

// ---- Interactive FAQ / Layers Case Files ----
const FAQS = [
  {
    pill: 'CASE 01', cat: 'DATA SOURCES & PRIVACY',
    title: 'Where does the data come from?',
    body: 'Pyth Pulse reads only public X profile metadata, recent original posts and public Sorsa reputation scores. No wallet connection, no X login and no private permissions are ever requested.',
    metrics: [['100% Public', 'DATA SOURCES'], ['Zero Login', 'NO WALLET OR OAUTH'], ['Sorsa + AI', 'SCORING ENGINE']]
  },
  {
    pill: 'CASE 02', cat: 'LEADERBOARD METHODOLOGY',
    title: 'How is Pyth Contribution ranked?',
    body: 'The leaderboard ranks accounts by Pyth Contribution Score — combining how many Pyth posts you publish, total impressions on those Pyth posts, and how many breakout successful tweets you hit.',
    metrics: [['Pyth Posts', 'CONSISTENCY'], ['Impressions', 'TOTAL PYTH REACH'], ['Breakouts', 'SUCCESSFUL TWEETS']]
  },
  {
    pill: 'CASE 03', cat: 'AUTOMATIC ARTWORK ENGINE',
    title: 'How does the Warrior banner work?',
    body: 'Every time you check a profile, Pyth Pulse automatically requests a custom anime Pyth Warrior banner built from that account’s profile character — complete with the purple Pyth blade — and sets it as the scorecard background with one-click download.',
    metrics: ['Auto-Forged', 'Free Daily Cap', 'PNG Download'].map((v, i) => [v, ['ON PROFILE LOAD', 'CLOUDFLARE AI', 'ONE-CLICK SAVE'][i]])
  },
  {
    pill: 'CASE 04', cat: 'CACHE & FRESHNESS',
    title: 'How often do scores refresh?',
    body: 'Each checked account is cached for 24 hours so repeated visits load instantaneously without burning API credits. After 24 hours, checking the username again pulls a fresh snapshot and appends to your 14-day history chart.',
    metrics: [['24 Hours', 'CACHE WINDOW'], ['14 Days', 'HISTORY CHART'], ['Instant', 'CACHED LOADS']]
  },
  {
    pill: 'CASE 05', cat: 'COMMUNITY DISCLAIMER',
    title: 'Is this affiliated with Pyth Network?',
    body: 'No. Pyth Pulse is an independent, community-made tool built by @JACK__400 for Pythians. It is not affiliated with, funded by, or officially endorsed by Pyth Network or the Pyth Data Association.',
    metrics: [['Community', 'BUILT BY @JACK__400'], ['Independent', 'NOT OFFICIAL PYTH'], ['Open Signal', 'FOR PYTHIANS']]
  }
];
let curFaq = 0;
function setFaq(idx) {
  curFaq = (idx + FAQS.length) % FAQS.length;
  const f = FAQS[curFaq];
  $('#casePill').textContent = f.pill;
  $('#caseCat').textContent = f.cat;
  $('#caseTitle').textContent = f.title;
  $('#caseBody').textContent = f.body;
  $('#caseCount').textContent = '0' + (curFaq + 1) + ' / 0' + FAQS.length;
  const mBox = $('#caseMetrics');
  mBox.replaceChildren(...f.metrics.map(([val, lbl]) => h('div', { class: 'cm-cell' }, h('strong', { text: val }), h('span', { text: lbl }))));
  $$('#caseDots span').forEach((d, i) => d.classList.toggle('is-on', i === curFaq));
  $$('.layer-item').forEach((btn, i) => {
    const on = i === curFaq;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', String(on));
    const tag = btn.querySelector('.li-tag');
    if (tag) tag.textContent = on ? 'SELECTED' : 'OPEN';
  });
}
$$('.layer-item').forEach(btn => btn.addEventListener('click', () => setFaq(Number(btn.dataset.faq))));
$('#casePrev')?.addEventListener('click', () => setFaq(curFaq - 1));
$('#caseNext')?.addEventListener('click', () => setFaq(curFaq + 1));

// ---- Score Ring & Chart ----
function ring(score) {
  const r = 54, C = 2 * Math.PI * r;
  const s = svg(`<svg viewBox="0 0 132 132" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9b5cff"/><stop offset="55%" stop-color="#c2478f"/><stop offset="100%" stop-color="#f7841f"/></linearGradient></defs><circle class="ring-bg" cx="66" cy="66" r="${r}"/><circle class="ring-fg" cx="66" cy="66" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg>`);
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
  defs.innerHTML = '<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7b3fd4" stop-opacity=".45"/><stop offset="100%" stop-color="#7b3fd4" stop-opacity="0"/></linearGradient><linearGradient id="cl" x1="0" x2="1"><stop offset="0%" stop-color="#9b5cff"/><stop offset="100%" stop-color="#f7841f"/></linearGradient>';
  s.append(defs);
  const y = v => pt + (1 - v / 100) * (H - pt - pb);
  [0, 25, 50, 75, 100].forEach(v => {
    add('line', { x1: pl, x2: W - pr, y1: y(v), y2: y(v), stroke: 'rgba(242,236,226,.08)' });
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
    add('circle', { cx: p[0], cy: p[1], r: 5.5, fill: '#0d0b09', stroke: '#f7841f', 'stroke-width': '2.5' });
    add('text', { x: p[0], y: p[1] - 12, 'text-anchor': 'middle', fill: '#f2ece2', 'font-weight': '600' }, String(data[i].total));
    const lbl = (data[i].date || '').slice(5).replace('-', '/');
    if (n <= 7 || i % 2 === 0 || i === n - 1) add('text', { x: p[0], y: H - 6, 'text-anchor': 'middle' }, lbl);
  });
  return s;
}

function cleanPost(t) {
  return String(t || '').replace(/https?:\/\/pbs\.twimg\.com\/\S+/g, '[image]').replace(/\n{3,}/g, '\n\n').trim();
}

let activeBlobUrl = null;
let avatarReqSeq = 0;

function renderResult(d) {
  if (activeBlobUrl) { URL.revokeObjectURL(activeBlobUrl); activeBlobUrl = null; }
  const seq = ++avatarReqSeq;
  const name = d.name;
  const total = Number(d.total) || 0;
  const shareUrl = location.origin + '/?u=' + encodeURIComponent(name);
  const shareText = '@' + name + ' scored ' + total + '/100 (' + tier(total) + ') on Pyth Pulse — check your Pyth community scorecard:';

  // ---- Warrior Background Result Hero ----
  const fallbackImg = d.profileImage ? h('img', { class: 'wh-bg-fallback', src: d.profileImage, alt: '', referrerpolicy: 'no-referrer' }) : null;
  const warriorImg = h('img', { class: 'wh-bg-warrior', alt: '' });
  const shimmer = h('div', { class: 'wh-shimmer', 'aria-hidden': 'true' });
  const genIndicator = h('span', { class: 'wh-gen-dot', text: 'Forging Warrior banner…' });
  genIndicator.hidden = true;

  let currentWarriorUrl = null;
  const dlBtn = h('a', {
    class: 'ghost-pill',
    href: '#',
    download: 'pyth-warrior-' + name.toLowerCase() + '.png',
    onclick: e => { if (!currentWarriorUrl) e.preventDefault(); }
  }, svg(ICONS.download), h('span', { text: 'Download' }));
  dlBtn.hidden = true;

  const shareBtn = h('a', {
    class: 'ivory-pill pill-sm',
    href: 'https://x.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodeURIComponent(shareUrl),
    target: '_blank', rel: 'noopener'
  }, svg(ICONS.x), h('span', { text: 'Share on X' }));

  const copyBtn = h('button', {
    class: 'ghost-pill', type: 'button',
    onclick: async () => {
      try { await navigator.clipboard.writeText(shareUrl); toast('Scorecard link copied'); }
      catch { toast(shareUrl); }
    }
  }, svg(ICONS.link), h('span', { text: 'Copy link' }));

  const pfpEl = h('div', { class: 'wh-pfp' },
    d.profileImage
      ? h('img', { src: d.profileImage, alt: '@' + name, referrerpolicy: 'no-referrer', onerror: e => { e.target.remove(); pfpEl.textContent = initials(name); } })
      : initials(name)
  );

  const hero = h('article', { class: 'warrior-hero' },
    h('div', { class: 'wh-bg-layer', 'aria-hidden': 'true' }, fallbackImg, warriorImg, shimmer),
    h('div', { class: 'wh-scrim', 'aria-hidden': 'true' }),
    h('div', { class: 'wh-content' },
      h('div', { class: 'wh-top' },
        h('div', { class: 'wh-identity' },
          pfpEl,
          h('div', {},
            h('div', { class: 'wh-handle-row' },
              h('h2', { class: 'wh-name' }, h('a', { href: 'https://x.com/' + encodeURIComponent(name), target: '_blank', rel: 'noopener', text: '@' + name })),
              h('span', { class: 'tier-pill', text: tier(total) })
            ),
            h('div', { class: 'wh-meta' },
              d.at ? h('span', { text: timeAgo(d.at) }) : null,
              genIndicator
            )
          )
        ),
        h('div', { class: 'wh-actions' }, dlBtn, copyBtn, shareBtn)
      ),
      h('div', { class: 'wh-bottom' },
        h('div', { class: 'wh-ring-wrap' }, ring(total)),
        h('div', { class: 'wh-stats' },
          h('div', { class: 'wh-stat' }, h('b', { text: fmt(d.followers) }), h('span', { text: 'Followers' })),
          h('div', { class: 'wh-stat' }, h('b', { text: fmt(d.posts) }), h('span', { text: 'Total Posts' })),
          h('div', { class: 'wh-stat' }, h('b', { text: fmt(d.likes) }), h('span', { text: 'Avg Likes' })),
          h('div', { class: 'wh-stat' }, h('b', { text: d.sorsaScore === null || d.sorsaScore === undefined ? '—' : Math.round(d.sorsaScore).toLocaleString('en-US') }), h('span', { text: 'Sorsa Score' }))
        )
      )
    )
  );

  // Automatic Warrior banner loading / generation (no separate button/section!)
  const applyWarrior = url => {
    if (seq !== avatarReqSeq) return;
    currentWarriorUrl = url;
    warriorImg.onload = () => {
      if (seq !== avatarReqSeq) return;
      hero.classList.remove('is-generating');
      hero.classList.add('has-warrior');
      genIndicator.hidden = true;
      dlBtn.href = url;
      dlBtn.hidden = false;
    };
    warriorImg.onerror = () => {
      hero.classList.remove('is-generating');
      genIndicator.hidden = true;
    };
    warriorImg.src = url;
  };

  const av = d.avatar || {};
  if (av.state === 'ready' && av.image) {
    applyWarrior(av.image);
  } else if (av.state === 'available' || !av.state) {
    hero.classList.add('is-generating');
    genIndicator.hidden = false;
    fetch('/api/avatar?u=' + encodeURIComponent(name), { method: 'POST' })
      .then(async r => {
        if (seq !== avatarReqSeq) return;
        const ct = r.headers.get('content-type') || '';
        if (r.ok && ct.startsWith('image/')) {
          const blob = await r.blob();
          if (seq !== avatarReqSeq) return;
          activeBlobUrl = URL.createObjectURL(blob);
          applyWarrior(activeBlobUrl);
        } else {
          // Silent fallback to blurred/stylised profile picture background
          hero.classList.remove('is-generating');
          genIndicator.hidden = true;
        }
      })
      .catch(() => {
        if (seq !== avatarReqSeq) return;
        hero.classList.remove('is-generating');
        genIndicator.hidden = true;
      });
  }

  // ---- Breakdown Card ----
  const bars = h('div', { class: 'bars' });
  for (const [k, meta] of Object.entries(CATS)) {
    const val = d.parts && d.parts[k] !== null && d.parts[k] !== undefined ? Number(d.parts[k]) : null;
    const fill = h('div', { class: 'bar-fill' });
    bars.append(h('div', { class: 'bar-row' },
      h('div', { class: 'bar-top' },
        h('span', {}, h('strong', { text: k }), h('span', { class: 'bw', text: meta.w + '% weight' })),
        h('span', { class: 'bv', text: val === null ? '—' : String(val) })
      ),
      h('div', { class: 'bar-track' }, fill),
      h('div', { class: 'bar-desc', text: meta.desc })
    ));
    if (val !== null) {
      if (reduceMotion) fill.style.width = val + '%';
      else requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = val + '%'; }));
    }
  }
  const breakdownCard = h('section', { class: 'stone-card' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Score breakdown' }), h('small', { text: 'Weighted 0–100 pillars' })),
    bars
  );

  // ---- Badges + Tips Card ----
  const earned = new Set(d.badges || []);
  const badgeBox = h('div', { class: 'res-badges' });
  for (const [bName, b] of Object.entries(BADGES)) {
    const has = earned.has(bName);
    badgeBox.append(h('div', { class: 'res-badge' + (has ? '' : ' locked') },
      h('span', { class: 'bi' }, svg(b.icon)),
      h('span', {}, h('b', { text: bName }), h('span', { text: has ? b.desc : 'Locked · ' + b.desc }))
    ));
  }
  const tipsEl = (d.tips && d.tips.length)
    ? h('ul', { class: 'tips-list', style: 'margin-top:16px' }, d.tips.map(t => h('li', { text: t })))
    : null;
  const badgesCard = h('section', { class: 'stone-card' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Badges & growth tips' }), h('small', { text: earned.size + ' earned' })),
    badgeBox,
    tipsEl
  );

  // ---- Pyth Contribution Insights ----
  const ins = d.insights;
  let insightsCard;
  if (ins) {
    const c = ins.contribution || {};
    const boxes = [
      c.score !== undefined ? h('div', { class: 'ins-box is-hero' }, h('b', { text: String(c.score) }), h('span', { text: 'Pyth Contribution' }), h('small', { text: 'Leaderboard ranking score' })) : null,
      h('div', { class: 'ins-box' }, h('b', { text: fmt(ins.pythPosts) }), h('span', { text: 'Pyth Posts' }), h('small', { text: (ins.pythShare || 0) + '% of ' + fmt(ins.sampleSize) + ' sampled' })),
      h('div', { class: 'ins-box' }, h('b', { text: ins.pythViews !== null && ins.pythViews !== undefined ? fmt(ins.pythViews) : '—' }), h('span', { text: 'Pyth Impressions' }), h('small', { text: 'Total views on Pyth posts' })),
      h('div', { class: 'ins-box' }, h('b', { text: c.successful !== undefined ? fmt(c.successful) : '—' }), h('span', { text: 'Successful Posts' }), h('small', { text: 'High-reach Pyth tweets' })),
      h('div', { class: 'ins-box' }, h('b', { text: ins.avgViews !== null && ins.avgViews !== undefined ? fmt(ins.avgViews) : '—' }), h('span', { text: 'Avg Views / Post' }), h('small', { text: 'Across sampled posts' }))
    ];
    const tags = Array.isArray(ins.topics) && ins.topics.length
      ? h('div', { class: 'tag-row' }, ins.topics.slice(0, 10).map(t => h('span', { class: 'tag-chip', text: t.tag + ' ×' + t.count })))
      : null;
    insightsCard = h('section', { class: 'stone-card wide' },
      h('div', { class: 'panel-head' },
        h('h3', { text: 'Pyth contribution insights' }),
        h('small', { text: ins.firstPostAt && ins.lastPostAt ? 'Window: ' + fmtDate(ins.firstPostAt) + ' – ' + fmtDate(ins.lastPostAt) : 'From recent original posts' })
      ),
      h('div', { class: 'ins-grid' }, boxes),
      tags
    );
  } else {
    insightsCard = h('section', { class: 'stone-card wide' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Pyth contribution insights' })),
      h('p', { class: 'empty-note', text: 'Pyth post counts, reach and topic stats will appear here the next time this score refreshes (24-hour cache).' })
    );
  }

  // ---- Post Card Helper ----
  const postCard = p => {
    const url = p.id ? 'https://x.com/' + encodeURIComponent(name) + '/status/' + encodeURIComponent(p.id) : 'https://x.com/' + encodeURIComponent(name);
    const stats = [];
    if (p.views !== null && p.views !== undefined) stats.push(fmt(p.views) + ' views');
    stats.push(fmt(p.likes) + ' likes');
    if (p.reposts) stats.push(fmt(p.reposts) + ' reposts');
    if (p.replies) stats.push(fmt(p.replies) + ' replies');
    return h('article', { class: 'post-card' },
      h('p', { class: 'post-text', text: cleanPost(p.text) || '(media post)' }),
      h('div', { class: 'post-foot' },
        h('div', { class: 'post-stats' }, stats.map(s => h('span', { text: s }))),
        h('a', { class: 'post-link', href: url, target: '_blank', rel: 'noopener' }, 'Open on X ', svg(ICONS.ext))
      )
    );
  };

  // ---- Best Pyth Posts ----
  let pythPostsCard = null;
  if (ins) {
    const tp = Array.isArray(ins.topPyth) ? ins.topPyth : [];
    pythPostsCard = h('section', { class: 'stone-card wide' },
      h('div', { class: 'panel-head' },
        h('h3', { text: 'Best Pyth posts by reach' }),
        h('small', { text: tp.length ? 'Top ' + tp.length + ' Pyth posts linked to X' : 'No Pyth posts in sample' })
      ),
      tp.length ? h('div', { class: 'posts-grid' }, tp.map(postCard)) : h('p', { class: 'empty-note', text: 'No Pyth-related posts were found in the analysed sample.' })
    );
  }

  // ---- Top Posts by Reach ----
  const topList = (ins && Array.isArray(ins.topReach) && ins.topReach.length) ? ins.topReach : (d.top || []);
  const topPostsCard = h('section', { class: 'stone-card wide' },
    h('div', { class: 'panel-head' },
      h('h3', { text: 'Top posts by reach' }),
      h('a', { class: 'post-link', href: 'https://x.com/' + encodeURIComponent(name), target: '_blank', rel: 'noopener' }, 'View @' + name + ' on X ', svg(ICONS.ext))
    ),
    topList.length ? h('div', { class: 'posts-grid' }, topList.map(postCard)) : h('p', { class: 'empty-note', text: 'No recent original posts found.' })
  );

  // ---- History Chart ----
  const histCard = h('section', { class: 'stone-card wide' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Score history' }), h('small', { text: 'Up to 14 recorded days' })),
    chart(d.history)
  );

  const inner = $('#resultInner');
  inner.replaceChildren(
    hero,
    h('div', { class: 'result-grid' }, breakdownCard, badgesCard, insightsCard, pythPostsCard, topPostsCard, histCard)
  );
  $('#result').hidden = false;
}

// ---- Check Username ----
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
  statusEl.textContent = 'Checking @' + name + '…';
  goBtn.disabled = true;
  if (push) history.pushState(null, '', '/?u=' + encodeURIComponent(name));
  document.title = '@' + name + ' — Pyth Pulse';

  try {
    const r = await fetch('/api/profile?u=' + encodeURIComponent(name));
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Could not check @' + name + ' (' + r.status + ')');
    statusEl.textContent = '';
    renderResult(d);
    if (scroll) resultSec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    loadBoard();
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
  const board = $('#board'), stat = $('#lbStat'), statAccounts = $('#statAccounts');
  try {
    const r = await fetch('/api/leaderboard');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rows = await r.json();
    if (!Array.isArray(rows) || !rows.length) {
      if (stat) stat.textContent = '0 ACCOUNTS';
      if (statAccounts) statAccounts.textContent = '0';
      board.replaceChildren(h('div', { class: 'lb-empty', text: 'No accounts checked yet. Search an X handle above to claim #1.' }));
      return;
    }
    if (stat) stat.textContent = rows.length + (rows.length === 1 ? ' ACCOUNT' : ' ACCOUNTS');
    if (statAccounts) statAccounts.textContent = fmt(rows.length);
    board.replaceChildren();
    let pendingHeader = false;
    rows.forEach((u, i) => {
      const has = u.contribution !== null && u.contribution !== undefined;
      if (!has && !pendingHeader) {
        pendingHeader = true;
        board.append(h('div', { class: 'lb-pending', text: 'Waiting for refresh: these accounts were checked before Pyth contribution stats were added. They rank after their next 24h refresh.' }));
      }
      const cls = !has ? 'mn' : i === 0 ? 'm1' : i === 1 ? 'm2' : i === 2 ? 'm3' : 'mn';
      const cell = (v, label) => h('span', { class: 'lb-num' + (has ? '' : ' na') }, h('span', { class: 'lb-lbl', text: label }), has ? fmt(v) : '—');
      board.append(h('button', {
        class: 'lb-row' + (has ? '' : ' is-pending'), type: 'button', role: 'row',
        'aria-label': 'View scorecard for @' + u.name,
        onclick: () => check(u.name)
      },
        h('span', { class: 'rank' }, h('span', { class: 'medal ' + cls, text: has ? String(i + 1) : '–' })),
        h('span', { class: 'lb-user' },
          h('span', { class: 'lb-av', 'aria-hidden': 'true', text: initials(u.name) }),
          h('span', { class: 'lb-name' }, '@' + u.name, h('small', { class: 'lb-pulse', text: 'Pulse ' + u.total }))
        ),
        h('span', { class: 'lb-metrics' },
          cell(u.pythPosts, 'Pyth posts'),
          cell(u.impressions, 'Impressions'),
          cell(u.successful, 'Successful')
        ),
        h('span', { class: 'lb-score' + (has ? '' : ' na') }, has ? String(u.contribution) : '—')
      ));
    });
  } catch {
    board.replaceChildren(h('div', { class: 'lb-empty', text: 'Could not load the leaderboard right now.' }));
  }
}
$('#lbRefresh')?.addEventListener('click', () => { loadBoard(); toast('Leaderboard refreshed'); });

// ---- Deep Link ----
addEventListener('popstate', () => {
  const u = new URLSearchParams(location.search).get('u');
  if (u) check(u, { push: false });
  else { resultSec.hidden = true; document.title = 'Pyth Pulse — Community X scorecard for the Pyth community'; }
});
loadBoard();
const initial = new URLSearchParams(location.search).get('u');
if (initial) check(initial, { push: false, scroll: true });
})();
