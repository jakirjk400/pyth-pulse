(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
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
  link: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>',
  x: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7.6 8.7L23.3 22h-6.9l-5.4-7-6.2 7H1.7l8.1-9.3L1 2h7.1l4.9 6.4L18.9 2zm-1.2 18h1.9L7.1 3.9H5.1L17.7 20z"/></svg>',
  ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  alert: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2L12 3z"/><path d="M12 10v4M12 17.5v.01"/></svg>'
};
const CATS = {
  'Content quality': { w: 35, desc: 'AI rating of recent posts for originality, accuracy and usefulness.' },
  'Engagement': { w: 25, desc: 'Likes, replies and reposts relative to views on recent posts.' },
  'Sorsa strength': { w: 20, desc: 'The account\'s Sorsa score, scaled to 0–100.' },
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
  if (m < 1) return 'Checked just now';
  if (m < 60) return 'Checked ' + m + ' min ago';
  const hrs = Math.round(m / 60);
  return 'Checked ' + hrs + (hrs === 1 ? ' hour ago' : ' hours ago');
}

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

// Nav background on scroll
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Reveal on scroll
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }) : null;
document.querySelectorAll('.reveal').forEach(e => io ? io.observe(e) : e.classList.add('in'));

// ---------- Result rendering ----------
const result = $('#result');
const form = $('#f'), input = $('#u'), go = $('#go');

function showResult() { result.hidden = false; }

function renderSkeleton(name) {
  result.replaceChildren(h('div', { class: 'result-grid' },
    h('div', { class: 'card sk-card' },
      h('div', { class: 'skel', style: 'width:76px;height:76px;border-radius:22px' }),
      h('div', { class: 'skel', style: 'width:160px;height:22px' }),
      h('div', { class: 'skel', style: 'width:220px;height:220px;border-radius:50%' }),
      h('div', { class: 'skel', style: 'width:100%;height:64px;border-radius:14px' }),
      h('p', { class: 'loading-msg', text: 'Analysing @' + name + '… reading recent posts and scoring them.' })),
    h('div', { class: 'side' },
      h('div', { class: 'card panel' }, h('div', { class: 'skel', style: 'width:40%;height:18px;margin-bottom:18px' }),
        ...[0, 1, 2, 3].map(() => h('div', { style: 'margin-bottom:16px' }, h('div', { class: 'skel', style: 'width:55%;height:14px;margin-bottom:8px' }), h('div', { class: 'skel', style: 'width:100%;height:9px;border-radius:99px' })))),
      h('div', { class: 'card panel' }, h('div', { class: 'skel', style: 'width:30%;height:18px;margin-bottom:16px' }), h('div', { style: 'display:flex;gap:10px' }, h('div', { class: 'skel', style: 'width:180px;height:52px;border-radius:14px' }), h('div', { class: 'skel', style: 'width:180px;height:52px;border-radius:14px' }))))
  ));
  showResult();
}

function renderError(title, msg, retryName) {
  const box = h('div', { class: 'card error', role: 'alert' },
    h('div', { class: 'ei' }, svg(ICONS.alert)),
    h('div', {}, h('h3', { text: title }), h('p', { text: msg }),
      retryName ? h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: 'Try again', onclick: () => check(retryName) }) : null));
  result.replaceChildren(box); showResult();
}

function ring(total) {
  const R = 92, C = 2 * Math.PI * R;
  const s = svg('<svg class="ring" viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b2fc4"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#e6dafe"/></linearGradient></defs><circle class="track" cx="110" cy="110" r="' + R + '"/><circle class="bar" cx="110" cy="110" r="' + R + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg>');
  const num = h('div', { class: 'ring-num', text: '0' });
  const wrap = h('div', { class: 'ring-wrap', role: 'img', 'aria-label': 'Pulse score ' + total + ' out of 100' }, s,
    h('div', { class: 'ring-center' }, num, h('div', { class: 'ring-of', text: 'out of 100' })));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    s.querySelector('.bar').style.strokeDashoffset = String(C * (1 - total / 100));
    if (reduceMotion) { num.textContent = total; return; }
    const start = performance.now(), dur = 1400;
    const tick = now => { const p = Math.min(1, Math.max(0, (now - start) / dur)), e = 1 - Math.pow(1 - p, 3); num.textContent = Math.round(total * e); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }));
  return wrap;
}

function shareUrl(name) { return location.origin + '/?u=' + encodeURIComponent(name); }

async function copyLink(name) {
  const url = shareUrl(name);
  try { await navigator.clipboard.writeText(url); toast('Link copied: ' + url.replace(/^https?:\/\//, '')); }
  catch {
    const ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = url; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); toast('Link copied'); } catch { prompt('Copy this link:', url); }
    ta.remove();
  }
}

function shareOnX(d) {
  const text = 'My Pyth Pulse score is ' + d.total + '/100 (@' + d.name + ')' + (d.badges && d.badges.length ? ' · ' + d.badges.join(', ') : '') + '. Check your own Pulse score:';
  window.open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(shareUrl(d.name)), '_blank', 'noopener');
}

function bars(parts) {
  const box = h('div', { class: 'bars' });
  const fills = [];
  for (const [k, meta] of Object.entries(CATS)) {
    const v = parts ? parts[k] : null;
    const fill = h('i');
    fills.push([fill, v]);
    box.append(h('div', { class: 'bar-row' },
      h('div', { class: 'bar-top' },
        h('span', { class: 'bar-name' }, k, h('span', { class: 'w', title: 'Weight in the total score', text: meta.w + '%' })),
        v === null || v === undefined ? h('span', { class: 'bar-val na', text: 'Unavailable' }) : h('span', { class: 'bar-val', text: String(v) })),
      h('div', { class: 'track-bar', role: 'progressbar', 'aria-label': k, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': v === null || v === undefined ? null : String(v) }, fill),
      h('p', { class: 'bar-desc', text: meta.desc })));
  }
  requestAnimationFrame(() => requestAnimationFrame(() => fills.forEach(([f, v]) => { f.style.width = (v || 0) + '%'; })));
  return box;
}

function badgeList(earned) {
  const set = new Set(earned || []);
  const box = h('div', { class: 'badges' });
  for (const [name, b] of Object.entries(BADGES)) {
    const has = set.has(name);
    box.append(h('div', { class: 'badge' + (has ? '' : ' locked'), title: has ? 'Earned' : 'Not earned yet' },
      h('span', { class: 'bi' }, svg(b.icon)),
      h('span', {}, h('b', { text: name }), h('span', { text: has ? b.desc : 'Locked · ' + b.desc }))));
  }
  for (const name of set) if (!BADGES[name]) box.append(h('div', { class: 'badge' }, h('span', {}, h('b', { text: name }))));
  return box;
}

function chart(history) {
  const W = 640, H = 220, pl = 34, pr = 16, pt = 18, pb = 30;
  const data = (history || []).slice(-14);
  const s = svg('<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Score history"></svg>');
  const ns = 'http://www.w3.org/2000/svg';
  const add = (tag, attrs, text) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; s.append(e); return e; };
  const defs = document.createElementNS(ns, 'defs');
  defs.innerHTML = '<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".45"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></linearGradient><linearGradient id="cl" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#e6dafe"/></linearGradient>';
  s.append(defs);
  const y = v => pt + (1 - v / 100) * (H - pt - pb);
  [0, 25, 50, 75, 100].forEach(v => { add('line', { x1: pl, x2: W - pr, y1: y(v), y2: y(v), stroke: 'rgba(230,218,254,.08)' }); add('text', { x: pl - 8, y: y(v) + 4, 'text-anchor': 'end' }, String(v)); });
  if (!data.length) { add('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle' }, 'No history yet'); return s; }
  const n = data.length;
  const x = i => n === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (n - 1);
  const pts = data.map((d, i) => [x(i), y(d.total)]);
  if (n > 1) {
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    add('path', { d: line + ' L' + pts[n - 1][0].toFixed(1) + ' ' + y(0) + ' L' + pts[0][0].toFixed(1) + ' ' + y(0) + ' Z', fill: 'url(#cg)' });
    const p = add('path', { d: line, fill: 'none', stroke: 'url(#cl)', 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    if (!reduceMotion) { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.transition = 'stroke-dashoffset 1.4s ease'; requestAnimationFrame(() => requestAnimationFrame(() => { p.style.strokeDashoffset = '0'; })); }
  }
  pts.forEach((p, i) => {
    add('circle', { cx: p[0], cy: p[1], r: 6, fill: '#0d0818', stroke: '#c4b0ff', 'stroke-width': '3' });
    add('text', { x: p[0], y: p[1] - 13, 'text-anchor': 'middle', fill: '#e6dafe', 'font-weight': '600' }, String(data[i].total));
    const lbl = (data[i].date || '').slice(5).replace('-', '/');
    if (n <= 7 || i % 2 === 0 || i === n - 1) add('text', { x: p[0], y: H - 8, 'text-anchor': 'middle' }, lbl);
  });
  return s;
}

function cleanPost(t) {
  return String(t || '').replace(/https?:\/\/pbs\.twimg\.com\/\S+/g, '[image]').replace(/\n{3,}/g, '\n\n').trim();
}

function renderProfile(d) {
  const name = d.name;
  const profile = h('article', { class: 'card profile' },
    h('div', { class: 'profile-glow', 'aria-hidden': 'true' }),
    h('div', { class: 'avatar', 'aria-hidden': 'true', text: initials(name) }),
    h('h2', {}, h('a', { href: 'https://x.com/' + encodeURIComponent(name), target: '_blank', rel: 'noopener', style: 'color:inherit', text: '@' + name })),
    h('div', { class: 'handle', text: 'Pulse scorecard' }),
    ring(Number(d.total) || 0),
    h('div', { class: 'tier', text: tier(Number(d.total) || 0) }),
    h('div', { class: 'stats' },
      h('div', { class: 'stat' }, h('b', { text: fmt(d.followers) }), h('span', { text: 'Followers' })),
      h('div', { class: 'stat' }, h('b', { text: fmt(d.posts) }), h('span', { text: 'Total posts' })),
      h('div', { class: 'stat' }, h('b', { text: fmt(d.likes) }), h('span', { text: 'Avg. likes, recent posts' })),
      h('div', { class: 'stat' }, h('b', { text: d.sorsaScore === null || d.sorsaScore === undefined ? 'n/a' : fmt(Math.round(d.sorsaScore)) }), h('span', { text: 'Sorsa score' }))),
    h('div', { class: 'actions' },
      h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => copyLink(name) }, svg(ICONS.link), 'Copy link'),
      h('button', { class: 'btn btn-x btn-sm', type: 'button', onclick: () => shareOnX(d) }, svg(ICONS.x), 'Share on X'),
      h('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: () => downloadCard(d) }, svg(ICONS.download), 'Download card')),
    h('p', { class: 'updated', text: timeAgo(d.at) + (d.at ? ' · cached for 24 hours' : '') }));

  const side = h('div', { class: 'side' },
    h('section', { class: 'card panel' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Score breakdown' }), h('small', { text: 'Category · weight' })),
      bars(d.parts)),
    h('section', { class: 'card panel' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Badges' }), h('small', { text: (d.badges || []).length + ' of ' + Object.keys(BADGES).length + ' earned' })),
      badgeList(d.badges)));

  const tips = Array.isArray(d.tips) ? d.tips : [];
  const tipsBlock = h('section', { class: 'card block' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'AI tips to improve' }), h('small', { text: 'Based on recent posts' })),
    tips.length ? h('ol', { class: 'tips' }, tips.map((t, i) => h('li', {}, h('span', { class: 'n', text: String(i + 1) }), h('span', { text: t }))))
      : h('p', { class: 'empty-note', text: 'No tips are available for this check.' }));

  const hist = Array.isArray(d.history) ? d.history : [];
  const histBlock = h('section', { class: 'card block' },
    h('div', { class: 'panel-head' }, h('h3', { text: 'Score history' }), h('small', { text: 'Last 14 recorded days' })),
    chart(hist),
    hist.length < 2 ? h('p', { class: 'empty-note', text: 'Only one day recorded so far. A new point is added each day this account is checked again after its 24-hour cache expires.' }) : null);

  const ins = d.insights && typeof d.insights === 'object' ? d.insights : null;
  const profileUrl = 'https://x.com/' + encodeURIComponent(name);
  const postUrl = t => t && t.id && /^\d+$/.test(String(t.id)) ? profileUrl + '/status/' + t.id : profileUrl;
  const fmtDate = iso => { if (!iso) return ''; const dt = new Date(iso); return isNaN(dt) ? '' : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  const metric = (icon, val, label) => val === null || val === undefined ? null : h('span', { class: 'metric', title: label }, svg(icon), h('b', { text: fmt(val) }), h('span', { class: 'sr-only', text: ' ' + label }));
  const MI = {
    views: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    repost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
    reply: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.1A8.4 8.4 0 1 1 21 11.5z"/></svg>'
  };
  function postCard(t, i) {
    const direct = !!(t.id && /^\d+$/.test(String(t.id)));
    return h('a', { class: 'post', href: postUrl(t), target: '_blank', rel: 'noopener', 'aria-label': direct ? 'Open this post by @' + name + ' on X' : 'Open @' + name + ' on X' },
      h('div', { class: 'post-head' }, h('span', { class: 'post-rank', text: '#' + (i + 1) }), h('span', { text: fmtDate(t.createdAt) || '@' + name })),
      h('p', { text: cleanPost(t.text) || '(no text)' }),
      h('div', { class: 'post-metrics' },
        metric(MI.views, t.views, 'views'),
        metric(ICONS.heart, t.likes, 'likes'),
        metric(MI.repost, t.reposts, 'reposts'),
        metric(MI.reply, t.replies, 'replies')),
      h('div', { class: 'post-foot' }, h('span', {}, '@' + name), h('span', { class: 'open' }, direct ? 'View post on X' : 'Open profile on X', svg(ICONS.ext))));
  }
  const viewProfile = h('a', { class: 'btn btn-ghost btn-sm', href: profileUrl, target: '_blank', rel: 'noopener' }, 'View @' + name + ' on X', svg(ICONS.ext));

  // Pyth contribution insights
  let insightsBlock;
  if (ins) {
    const tiles = [
      [fmt(ins.pythPosts) + ' / ' + fmt(ins.sampleSize), 'Pyth posts out of the last ' + fmt(ins.sampleSize) + ' posts analysed'],
      [(ins.pythShare ?? 0) + '%', 'Share of analysed posts that mention Pyth'],
      [ins.avgViews === null || ins.avgViews === undefined ? 'n/a' : fmt(ins.avgViews), 'Avg. views per analysed post'],
      [ins.avgEngagementRate === null || ins.avgEngagementRate === undefined ? 'n/a' : ins.avgEngagementRate + '%', 'Avg. engagement rate (interactions ÷ views)'],
      [ins.avgInteractions === null || ins.avgInteractions === undefined ? 'n/a' : String(ins.avgInteractions), 'Avg. interactions per post (likes, reposts, replies, quotes)'],
      [ins.postsPerWeek === null || ins.postsPerWeek === undefined ? 'n/a' : String(ins.postsPerWeek), ins.spanDays ? 'Posts per week across the ' + ins.spanDays + '-day sample window' : 'Posts per week (sample window too short)']
    ];
    const topics = (Array.isArray(ins.topics) ? ins.topics : []).filter(t => /\p{L}/u.test(String(t.tag || '')));
    const c = ins.contribution && typeof ins.contribution === 'object' ? ins.contribution : null;
    insightsBlock = h('section', { class: 'card block wide insights' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Pyth contribution insights' }), h('small', { text: 'Based on the last ' + fmt(ins.sampleSize) + ' posts analysed' })),
      h('div', { class: 'pyth-count' },
        h('div', { class: 'pc-num' }, h('b', { text: fmt(ins.pythPosts) }), h('span', { text: ' of ' + fmt(ins.sampleSize) })),
        h('div', {}, h('b', { text: 'Pyth-related posts in the sample' }), h('p', { text: fmt(ins.pythPosts) + ' of the last ' + fmt(ins.sampleSize) + ' posts analysed mention Pyth ($PYTH, @PythNetwork or similar), ' + (ins.pythShare ?? 0) + '% of the sample. This covers only the recent posts checked, not the account\'s all-time history.' }))),
      c ? h('div', { class: 'contrib' },
        h('div', { class: 'contrib-score' }, h('b', { text: String(c.score) }), h('span', { text: '/ 100' })),
        h('div', { class: 'contrib-body' }, h('b', { text: 'Pyth Contribution Score' }),
          h('p', { text: 'Used for the leaderboard. Combines Pyth post share (40%), Pyth impressions (35%) and successful Pyth posts (25%).' }),
          h('div', { class: 'contrib-parts' },
            h('span', {}, 'Pyth posts ', h('b', { text: fmt(c.pythPosts) + '/' + fmt(c.sampleSize) })),
            h('span', {}, 'Pyth impressions ', h('b', { text: fmt(c.impressions) })),
            h('span', {}, 'Avg. per Pyth post ', h('b', { text: c.avgImpressions === null || c.avgImpressions === undefined ? 'n/a' : fmt(c.avgImpressions) })),
            h('span', {}, 'Successful Pyth posts ', h('b', { text: fmt(c.successful) }))))) : h('p', { class: 'empty-note', text: 'The Pyth Contribution Score for the leaderboard will appear here the next time this score is refreshed, after its 24-hour cache expires.' }),
      h('div', { class: 'tiles' }, tiles.slice(2).map(([v, l]) => h('div', { class: 'tile' }, h('b', { text: v }), h('span', { text: l })))),
      h('div', { class: 'topics' }, h('span', { class: 'topics-label', text: 'Most-used tags in Pyth posts' }),
        topics.length ? topics.map(t => h('span', { class: 'topic' }, t.tag, h('b', { text: '×' + t.count }))) : h('span', { class: 'empty-note', text: ins.pythPosts ? 'No hashtags or cashtags found in the Pyth posts.' : 'No Pyth posts in this sample.' })),
      ins.firstPostAt && ins.lastPostAt ? h('p', { class: 'empty-note sample-range', text: 'Sample window: ' + fmtDate(ins.firstPostAt) + ' – ' + fmtDate(ins.lastPostAt) + (ins.repliesInSample ? ' · includes ' + ins.repliesInSample + (ins.repliesInSample === 1 ? ' reply' : ' replies') : '') }) : null);
  } else {
    insightsBlock = h('section', { class: 'card block wide insights' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Pyth contribution insights' })),
      h('p', { class: 'empty-note', text: 'Pyth post counts, reach and topic stats will appear here the next time this score is refreshed, after its 24-hour cache expires. The score above is unaffected.' }));
  }

  const rankedBy = ins && ins.rankedBy === 'interactions' ? 'interactions (likes + reposts + replies + quotes)' : 'views';
  let pythPostsBlock = null;
  if (ins) {
    const tp = Array.isArray(ins.topPyth) ? ins.topPyth : [];
    pythPostsBlock = h('section', { class: 'card block wide' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Best Pyth posts by reach' }), h('small', { text: 'Top ' + (tp.length || '') + ' Pyth-related posts, ranked by ' + rankedBy })),
      tp.length ? h('div', { class: 'posts posts-grid' }, tp.map(postCard)) : h('p', { class: 'empty-note', text: 'No Pyth-related posts were found in the analysed sample.' }));
  }

  let postsBlock;
  if (ins && Array.isArray(ins.topReach) && ins.topReach.length) {
    postsBlock = h('section', { class: 'card block wide' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Top posts by reach' }), viewProfile),
      h('p', { class: 'empty-note', style: 'margin:-.3rem 0 .2rem', text: 'The most-viewed posts in the analysed sample, ranked by ' + rankedBy + '.' }),
      h('div', { class: 'posts posts-grid' }, ins.topReach.map(postCard)));
  } else {
    const top = Array.isArray(d.top) ? d.top : [];
    postsBlock = h('section', { class: 'card block wide' },
      h('div', { class: 'panel-head' }, h('h3', { text: 'Top recent posts' }), viewProfile),
      h('p', { class: 'empty-note', style: 'margin:-.3rem 0 .2rem', text: 'Ranked by likes. Reach and direct post links appear after this score refreshes.' }),
      top.length ? h('div', { class: 'posts' }, top.map(postCard)) : h('p', { class: 'empty-note', text: 'No recent original posts were found.' }));
  }

  result.replaceChildren(h('div', { class: 'result-grid' }, profile, side), warriorCard(d), insightsBlock, h('div', { class: 'blocks' }, tipsBlock, histBlock), ...(pythPostsBlock ? [pythPostsBlock] : []), postsBlock);

  showResult();
  if (pendingScroll) { pendingScroll = false; requestAnimationFrame(scrollToResult); }
}

// ---------- Pyth Warrior avatar ----------
const warriorImages = new Map(); // username(lower) -> object URL of the generated PNG
const WARRIOR_STEPS = ['Reading your profile picture…', 'Putting on the Pyth cap and gi…', 'Forging the glowing purple sword…', 'Charging the purple energy…', 'Adding the final details…'];
function warriorShare(name) {
  const text = 'I turned my X profile picture into a Pyth Warrior on Pyth Pulse ⚔️ Create yours:';
  window.open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(shareUrl(name)), '_blank', 'noopener');
}
function warriorCard(d) {
  const name = d.name, key = String(name).toLowerCase();
  const st = d.avatar && typeof d.avatar === 'object' ? d.avatar : null;
  const stage = h('div', { class: 'warrior-stage' });
  const body = h('div', { class: 'warrior-body' });
  const card = h('section', { class: 'card block wide warrior', id: 'warrior' },
    h('div', { class: 'warrior-grid' }, stage, body));
  const pic = typeof d.profileImage === 'string' && /^https:\/\/pbs\.twimg\.com\//.test(d.profileImage) ? d.profileImage : null;

  const preview = () => h('div', { class: 'warrior-preview', 'aria-hidden': 'true' },
    h('div', { class: 'wp-ring' }),
    pic ? h('img', { class: 'wp-pic', src: pic, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' })
      : h('div', { class: 'wp-pic wp-initials', text: initials(name) }),
    h('img', { class: 'wp-logo', src: '/pyth-logo.png', alt: '' }),
    h('span', { class: 'wp-spark s1' }), h('span', { class: 'wp-spark s2' }), h('span', { class: 'wp-spark s3' }));

  const spark = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16z"/></svg>';
  const kicker = (...extra) => h('div', { class: 'warrior-kicker' }, h('img', { src: '/pyth-logo.png', alt: '' }), 'Pyth Warrior', ...extra);
  const note = 'Turn the profile picture of @' + name + ' into a cel-shaded anime warrior with the Pyth sword, cap and purple energy. Your face, hair and glasses are kept.';
  const head = sub => [kicker(h('span', { class: 'warrior-free', text: 'Free' })), h('h3', { class: 'warrior-title', text: 'Generate your Pyth Warrior' }), h('p', { class: 'warrior-sub', text: sub })];

  function showIdle() {
    stage.replaceChildren(preview());
    const btn = h('button', { class: 'btn btn-primary warrior-btn', type: 'button', onclick: () => generate() }, svg(spark), 'Generate your Pyth Warrior');
    body.replaceChildren(...head(note), h('div', { class: 'warrior-actions' }, btn),
      h('p', { class: 'warrior-fine', text: 'Takes about 5–20 seconds. Each warrior is created once and saved, so you can come back to it anytime.' }));
  }
  function showMessage(title, msg, kind) {
    stage.replaceChildren(preview());
    body.replaceChildren(...head(note), h('div', { class: 'warrior-msg' + (kind ? ' ' + kind : ''), role: 'status' }, h('b', { text: title }), h('span', { text: msg })));
  }
  function showLoading() {
    const label = h('p', { class: 'warrior-step', text: WARRIOR_STEPS[0] });
    const bar = h('i');
    stage.replaceChildren(h('div', { class: 'warrior-loading', role: 'status', 'aria-live': 'polite' },
      h('div', { class: 'wl-aura' }), h('div', { class: 'wl-ring' }), h('div', { class: 'wl-ring r2' }),
      h('img', { class: 'wl-logo', src: '/pyth-logo.png', alt: '' })));
    body.replaceChildren(kicker(h('span', { class: 'warrior-free', text: 'Free' })), h('h3', { class: 'warrior-title', text: 'Generate your Pyth Warrior' }),
      h('p', { class: 'warrior-sub', text: 'Creating the Pyth Warrior for @' + name + '. Please keep this page open.' }), label,
      h('div', { class: 'wl-bar' }, bar));
    const start = Date.now();
    const timer = setInterval(() => {
      if (!card.isConnected || !stage.querySelector('.warrior-loading')) { clearInterval(timer); return; }
      const sec = (Date.now() - start) / 1000;
      label.textContent = WARRIOR_STEPS[Math.min(WARRIOR_STEPS.length - 1, Math.floor(sec / 3.5))];
      bar.style.width = Math.min(95, 100 * (1 - Math.exp(-sec / 7))) + '%';
    }, 300);
  }
  function showResultImage(url) {
    warriorImages.set(key, url);
    stage.replaceChildren(h('img', { class: 'warrior-img', src: url, alt: 'Pyth Warrior avatar of @' + name, width: '1024', height: '1024' }));
    body.replaceChildren(
      kicker(h('span', { class: 'warrior-free', text: 'Free' })),
      h('h3', { class: 'warrior-title' }, '@' + name + ' as a Pyth Warrior'),
      h('p', { class: 'warrior-sub', text: 'Download the image and share it with the Pyth community.' }),
      h('div', { class: 'warrior-actions' },
        h('a', { class: 'btn btn-primary', href: url, download: name + '-pyth-warrior.png', onclick: () => toast('Pyth Warrior image downloaded') }, svg(ICONS.download), 'Download PNG'),
        h('button', { class: 'btn btn-x', type: 'button', onclick: () => warriorShare(name) }, svg(ICONS.x), 'Share on X')),
      h('p', { class: 'warrior-fine', text: 'AI-generated community art. Not affiliated with or endorsed by Pyth Network.' }));
  }
  async function generate() {
    showLoading();
    try {
      const r = await fetch('/api/avatar?u=' + encodeURIComponent(name), { method: 'POST' });
      if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) {
        showResultImage(URL.createObjectURL(await r.blob()));
        return;
      }
      let j = {}; try { j = await r.json(); } catch {}
      if (j.state === 'quota') showMessage('Free quota used up', j.error || "Today's free avatar quota is used up — try again after 6:00 AM Bangladesh time (00:00 UTC)", 'warn');
      else if (j.state === 'ip_limit' || r.status === 429) showMessage('Hourly limit reached', j.error || 'Please try again later.', 'warn');
      else if (j.state === 'coming_soon') showMessage('Coming soon', 'Pyth Warrior avatars are coming soon. Please check back later.');
      else if (j.state === 'refresh') showMessage('Available after refresh', j.error || 'Your Pyth Warrior becomes available after this profile refreshes.');
      else showMessage('Could not create the image', j.error || 'Please try again in a moment.', 'warn');
    } catch { showMessage('Connection problem', 'Could not reach Pyth Pulse. Check your connection and try again.', 'warn'); }
  }
  async function loadCached() {
    stage.replaceChildren(preview());
    try {
      const r = await fetch('/api/avatar?u=' + encodeURIComponent(name) + '&image=1');
      if (!r.ok) { showIdle(); return; }
      showResultImage(URL.createObjectURL(await r.blob()));
    } catch { showIdle(); }
  }

  if (warriorImages.has(key)) showResultImage(warriorImages.get(key));
  else if (st && st.state === 'ready') loadCached();
  else if (!st || st.state === 'coming_soon') showMessage('Coming soon', 'Pyth Warrior avatars are coming soon. Please check back later.');
  else if (st.state === 'refresh') showMessage('Available after refresh', 'Your Pyth Warrior becomes available after this profile refreshes (each score refreshes at most once every 24 hours).');
  else if (st.state === 'quota') showMessage('Free quota used up', st.message || "Today's free avatar quota is used up — try again after 6:00 AM Bangladesh time (00:00 UTC)", 'warn');
  else showIdle();
  return card;
}

// ---------- Share card (canvas → PNG) ----------
function rr(x, a, b, w, hh, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + hh, r); x.arcTo(a + w, b + hh, a, b + hh, r); x.arcTo(a, b + hh, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
async function downloadCard(d) {
  try { await Promise.all([document.fonts.load('700 64px "Space Grotesk"'), document.fonts.load('600 28px Inter'), document.fonts.load('500 24px Inter')]); } catch {}
  const W = 1200, H = 675, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#160d2b'); bg.addColorStop(.55, '#0c0818'); bg.addColorStop(1, '#07050d');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(250, 120, 20, 250, 120, 520); glow.addColorStop(0, 'rgba(139,92,246,.45)'); glow.addColorStop(1, 'rgba(139,92,246,0)');
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  const glow2 = x.createRadialGradient(1100, 650, 10, 1100, 650, 420); glow2.addColorStop(0, 'rgba(91,47,196,.35)'); glow2.addColorStop(1, 'rgba(91,47,196,0)');
  x.fillStyle = glow2; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(230,218,254,.05)'; x.lineWidth = 1;
  for (let i = 0; i <= W; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (let j = 0; j <= H; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
  rr(x, 24, 24, W - 48, H - 48, 28); x.strokeStyle = 'rgba(230,218,254,.16)'; x.lineWidth = 2; x.stroke();

  // logo mark
  let brandLogo = null;
  try { brandLogo = new Image(); brandLogo.src = '/pyth-logo.png'; await brandLogo.decode(); } catch { brandLogo = null; }
  if (brandLogo) {
    x.save(); x.beginPath(); x.arc(64 + 23, 56 + 23, 23, 0, Math.PI * 2); x.clip();
    x.drawImage(brandLogo, 64, 56, 46, 46); x.restore();
  } else {
    // logo mark
    x.save(); x.translate(64, 56); x.scale(.72, .72);
    rr(x, 0, 0, 64, 64, 16); x.fillStyle = '#120b22'; x.fill();
    const lg = x.createLinearGradient(0, 0, 64, 64); lg.addColorStop(0, '#9b6bff'); lg.addColorStop(1, '#5b2fc4');
    rr(x, 1.5, 1.5, 61, 61, 15); x.strokeStyle = lg; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.moveTo(8, 34); x.lineTo(18, 34); x.lineTo(23, 20); x.lineTo(31, 46); x.lineTo(37, 28); x.lineTo(41, 34); x.lineTo(56, 34);
    x.strokeStyle = lg; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); x.restore();
  }
  x.fillStyle = '#f4f0ff'; x.font = '700 32px "Space Grotesk", Inter, sans-serif'; x.fillText('Pyth Pulse', 124, 90);
  x.fillStyle = '#b3a9cc'; x.font = '500 20px Inter, sans-serif'; x.textAlign = 'right'; x.fillText('Community X scorecard', W - 64, 88); x.textAlign = 'left';

  // left: handle + ring
  x.fillStyle = '#f4f0ff'; x.font = '700 52px "Space Grotesk", Inter, sans-serif'; x.fillText('@' + d.name, 64, 200);
  x.fillStyle = '#b3a9cc'; x.font = '500 22px Inter, sans-serif';
  x.fillText(fmt(d.followers) + ' followers   ·   ' + fmt(d.posts) + ' posts', 64, 238);

  const cx = 215, cy = 430, R = 118, total = Number(d.total) || 0;
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.strokeStyle = 'rgba(230,218,254,.09)'; x.lineWidth = 20; x.stroke();
  const rg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, '#5b2fc4'); rg.addColorStop(.55, '#8b5cf6'); rg.addColorStop(1, '#e6dafe');
  x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * total / 100); x.strokeStyle = rg; x.lineWidth = 20; x.lineCap = 'round'; x.stroke();
  x.textAlign = 'center';
  x.fillStyle = '#ffffff'; x.font = '700 92px "Space Grotesk", Inter, sans-serif'; x.fillText(String(total), cx, cy + 22);
  x.fillStyle = '#b3a9cc'; x.font = '500 20px Inter, sans-serif'; x.fillText('out of 100', cx, cy + 56);
  x.fillStyle = '#e6dafe'; x.font = '600 24px Inter, sans-serif'; x.fillText(tier(total), cx, cy + R + 40);
  x.textAlign = 'left';

  // right: breakdown
  const bx = 470, bw = 660; let by = 180;
  x.fillStyle = '#c4b0ff'; x.font = '600 18px Inter, sans-serif'; x.fillText('SCORE BREAKDOWN', bx, by); by += 26;
  for (const [k, meta] of Object.entries(CATS)) {
    const v = d.parts ? d.parts[k] : null;
    x.fillStyle = '#f4f0ff'; x.font = '600 24px Inter, sans-serif'; x.fillText(k, bx, by + 26);
    const kw = x.measureText(k).width;
    x.fillStyle = '#8b81a6'; x.font = '500 18px Inter, sans-serif'; x.fillText(meta.w + '%', bx + kw + 14, by + 25);
    x.textAlign = 'right'; x.fillStyle = v === null || v === undefined ? '#8b81a6' : '#e6dafe'; x.font = '700 26px "Space Grotesk", Inter, sans-serif';
    x.fillText(v === null || v === undefined ? 'n/a' : String(v), bx + bw, by + 27); x.textAlign = 'left';
    rr(x, bx, by + 40, bw, 12, 6); x.fillStyle = 'rgba(230,218,254,.08)'; x.fill();
    if (v) { const fg = x.createLinearGradient(bx, 0, bx + bw, 0); fg.addColorStop(0, '#5b2fc4'); fg.addColorStop(.6, '#8b5cf6'); fg.addColorStop(1, '#c4b0ff'); rr(x, bx, by + 40, Math.max(12, bw * v / 100), 12, 6); x.fillStyle = fg; x.fill(); }
    by += 78;
  }
  // badges
  let px = bx; const pyb = by + 6;
  (d.badges || []).forEach(b => {
    x.font = '600 20px Inter, sans-serif'; const w = x.measureText(b).width + 36;
    if (px + w > bx + bw) return;
    rr(x, px, pyb, w, 42, 21); x.fillStyle = 'rgba(139,92,246,.2)'; x.fill(); x.strokeStyle = 'rgba(169,139,255,.45)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#e6dafe'; x.fillText(b, px + 18, pyb + 28); px += w + 12;
  });

  // footer
  x.fillStyle = '#8b81a6'; x.font = '500 18px Inter, sans-serif';
  x.fillText(location.host, 64, H - 46);
  x.textAlign = 'right'; x.fillText('Community-made · Not affiliated with Pyth Network', W - 64, H - 46); x.textAlign = 'left';

  c.toBlob(blob => {
    if (!blob) { toast('Could not create the image'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = d.name + '-pyth-pulse.png';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Score card downloaded');
  }, 'image/png');
}

// ---------- Lookup ----------
let current = 0, pendingScroll = false;
function scrollToResult() {
  const top = result.getBoundingClientRect().top + scrollY - 88;
  scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
}
async function check(raw, { push = true, scroll = true } = {}) {
  const name = String(raw || '').trim().replace(/^@+/, '');
  input.value = name;
  if (!/^\w{1,15}$/.test(name)) {
    renderError('That username doesn\'t look right', 'X usernames are 1–15 characters and can only contain letters, numbers and underscores. Example: JACK__400');
    scrollToResult();
    return;
  }
  const id = ++current;
  renderSkeleton(name);
  go.disabled = true;
  pendingScroll = scroll;
  if (scroll) scrollToResult();
  try {
    const r = await fetch('/api/profile?u=' + encodeURIComponent(name));
    let d = {}; try { d = await r.json(); } catch {}
    if (id !== current) return;
    if (!r.ok) {
      const e = String(d.error || '');
      if (r.status === 400) renderError('Invalid username', 'Please enter a valid X username (letters, numbers and underscores only).');
      else if (r.status === 429) renderError('Too many checks', 'You have reached the hourly limit for score checks. Please try again later.', name);
      else if (/sorsa/i.test(e) || r.status === 502) renderError('Data provider limit reached', 'Pyth Pulse couldn\'t load @' + name + ' right now. This usually means the data provider\'s usage limit has been reached, or the account doesn\'t exist or is private. Please try again later.', name);
      else renderError('Something went wrong', e || 'Please try again later.', name);
      return;
    }
    renderProfile(d);
    if (push) history.pushState({ u: d.name }, '', '?u=' + encodeURIComponent(d.name));
    document.title = '@' + d.name + ' · ' + d.total + '/100 · Pyth Pulse';
    loadBoard();
  } catch {
    if (id === current) renderError('Connection problem', 'Could not reach Pyth Pulse. Check your connection and try again.', name);
  } finally { if (id === current) go.disabled = false; }
}

form.addEventListener('submit', e => { e.preventDefault(); check(input.value); });

// ---------- Leaderboard ----------
async function loadBoard() {
  const board = $('#board');
  try {
    const list = await (await fetch('/api/leaderboard')).json();
    board.replaceChildren();
    if (!Array.isArray(list) || !list.length) { board.append(h('div', { class: 'lb-empty', text: 'No accounts checked yet. Be the first: enter a username above.' })); return; }
    const ranked = list.filter(u => u.contribution !== null && u.contribution !== undefined);
    board.append(h('div', { class: 'lb-row lb-head', role: 'row' },
      h('span', { text: 'Rank' }), h('span', { text: 'User' }),
      h('span', { class: 'lb-num', text: 'Pyth posts' }), h('span', { class: 'lb-num', text: 'Pyth impressions' }),
      h('span', { class: 'lb-num', text: 'Successful posts' }), h('span', { class: 'lb-num lb-contrib-h', text: 'Contribution' })));
    let pendingHeader = false;
    list.forEach((u, i) => {
      const has = u.contribution !== null && u.contribution !== undefined;
      if (!has && !pendingHeader) {
        pendingHeader = true;
        board.append(h('div', { class: 'lb-pending', text: 'Waiting for refresh: these accounts were checked before Pyth contribution stats were added. They get ranked after their next refresh (each score refreshes at most once every 24 hours).' }));
      }
      const cls = !has ? 'mn' : i === 0 ? 'm1' : i === 1 ? 'm2' : i === 2 ? 'm3' : 'mn';
      const cell = (v, label) => h('span', { class: 'lb-num' + (has ? '' : ' na') }, h('span', { class: 'lb-lbl', text: label }), has ? fmt(v) : '—');
      board.append(h('button', { class: 'lb-row' + (has ? '' : ' is-pending'), type: 'button', role: 'row', 'aria-label': 'View scorecard for @' + u.name, onclick: () => check(u.name) },
        h('span', { class: 'rank' }, h('span', { class: 'medal ' + cls, text: has ? String(i + 1) : '–' })),
        h('span', { class: 'lb-user' }, h('span', { class: 'lb-av', 'aria-hidden': 'true', text: initials(u.name) }),
          h('span', { class: 'lb-name' }, '@' + u.name, h('small', { class: 'lb-pulse', text: 'Pulse ' + u.total }))),
        h('span', { class: 'lb-metrics' }, cell(u.pythPosts, 'Pyth posts'), cell(u.impressions, 'Pyth impressions'), cell(u.successful, 'Successful')),
        h('span', { class: 'lb-score lb-contrib' + (has ? '' : ' na') }, has ? String(u.contribution) : '—')));
    });
  } catch { board.replaceChildren(h('div', { class: 'lb-empty', text: 'Could not load the leaderboard right now.' })); }
}
$('#lbRefresh').addEventListener('click', () => { loadBoard(); toast('Leaderboard refreshed'); });

// ---------- Deep link ----------
addEventListener('popstate', () => {
  const u = new URLSearchParams(location.search).get('u');
  if (u) check(u, { push: false }); else { result.hidden = true; document.title = 'Pyth Pulse — Community X scorecard for the Pyth community'; }
});
loadBoard();
const initial = new URLSearchParams(location.search).get('u');
if (initial) check(initial, { push: false, scroll: true });
})();
