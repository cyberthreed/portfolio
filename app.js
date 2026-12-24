// ୨୧ cyber's portfolio ୨୧
'use strict';

const KINDS = { all: 'everything', '3d': '3D art', pixel: 'pixel art', digital: 'digital art', graphic: 'graphic design', editorial: 'magazines & editorials', dev: 'dev work' };
const REAL = ['3d', 'pixel', 'digital', 'graphic', 'editorial', 'dev'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^(https?:|mailto:)/i.test(u || '') || /^[\w-]+\/$/.test(u || '') ? u : '';
const safeFile = u => /^[\w./ -]+$/.test(u || '') && !/\.\./.test(u) && u !== 'none' ? u : '';
const yes = v => /^(yes|y|true|1)$/i.test(String(v || '').trim());
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('cyberfolio:' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('cyberfolio:' + k, JSON.stringify(v)); } catch {} } };

// ---------- read work.txt ----------
function parse(txt) {
  const profile = { tools: [] }, hire = { offers: [], dms: [] }, feature = { apps: [] }, github = { pins: [] }, work = [], order = []; let cur = null;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || line.startsWith('#')) continue;
    if (/^\[profile\]$/i.test(line)) { cur = profile; continue; }
    if (/^\[hire\]$/i.test(line)) { cur = hire; continue; }
    if (/^\[feature\]$/i.test(line)) { cur = feature; continue; }
    if (/^\[github\]$/i.test(line)) { cur = github; continue; }
    if (/^\[everything\]$/i.test(line)) { cur = order; continue; }
    if (cur === order && !line.startsWith('[')) { order.push(line.toLowerCase()); continue; }
    if (/^\[piece\]$/i.test(line)) { cur = {}; work.push(cur); continue; }
    const m = line.match(/^([^:]+):\s*(.*)$/); if (!m || !cur) continue;
    const key = m[1].trim().toLowerCase(), val = m[2].trim();
    if (cur === profile && key.startsWith('tools')) { profile.tools.push([key.replace(/^tools\s*/, '') || 'tools', val.split(',').map(s => s.trim()).filter(Boolean)]); continue; }
    if (cur === feature && key === 'app') { const [n, im, ...t] = val.split('|').map(s => s.trim()); feature.apps.push({ name: n, imgs: (im || '').split(',').map(s => safeFile(s.trim())).filter(Boolean), text: t.join(' | ') }); continue; }
    if (cur === github && key === 'pin') { const [repo, ...t] = val.split('|').map(s => s.trim()); if (/^[\w.-]+\/[\w.-]+$/.test(repo)) github.pins.push({ repo, note: t.join(' | ') }); continue; }
    if (cur === hire && key === 'dm') { hire.dms.push(val.split('|').map(s => s.trim())); continue; }
    if (cur === hire && key === 'offer') { hire.offers.push(val.split('|').map(s => s.trim())); continue; }
    if (work.includes(cur) && ['chapter', 'solved', 'when'].includes(key)) { (cur[key] ||= []).push(val.split('|').map(s => s.trim())); continue; }
    cur[key] = val;
  }
  const list = v => (v || '').split(',').map(s => safeFile(s.trim())).filter(Boolean);
  const pieces = work.filter(p => p.title && REAL.includes((p.kind || '').toLowerCase())).map((p, i) => {
    const [cmp, l1, l2] = (p.compare || '').split('|').map(s => s.trim()), [spr, fr] = (p.sprite || '').split('|').map(s => s.trim());
    return { id: 'p' + i, title: p.title, kind: p.kind.toLowerCase(), img: safeFile(p.image), video: safeFile(p.video), model: safeFile(p.model),
      compare: !!p.compare, pair: safeFile(cmp), pairLabel: [l1 || 'before', l2 || 'after'], pixel: yes(p.pixel), big: yes(p.big), link: safeUrl(p.link),
      year: p.year || '', note: p.note || '', tools: p.tools || '', hours: p.hours || '', how: p.how || '', first: /first/i.test(p.edition || ''), secret: yes(p.secret),
      pages: list(p.pages), sprite: safeFile(spr), frames: parseInt(fr) || 1,
      case: p['case problem'] ? { problem: p['case problem'], sketches: list(p['case sketches']), how: p['case how'], result: p['case result'],
        numbers: (p['case numbers'] || '').split(/,(?!\d)/).map(s => s.split('|').map(x => x.trim())).filter(x => x[1]), chapters: (p.chapter || []).map(([h, x, im]) => ({ h, text: x || '', imgs: list(im) })), solved: p.solved || [], when: p.when || [] } : null };
  });
  for (const k of REAL) if (!pieces.some(p => p.kind === k)) pieces.push({ id: 'soon-' + k, title: KINDS[k], kind: k, soon: true, note: 'coming soon' });
  return { profile, hire, feature, github, pieces, order };
}

// ---------- my github: pinned repos, with live stars + last push straight from GitHub ----------
const ghName = u => /^[\w-]+$/.test(u || '') ? u : '';
const LANG = { TypeScript: '#22c8ff', JavaScript: '#c6ff3d', Python: '#ff6a2b', Lua: '#9b30ff', HTML: '#ff2bd6', CSS: '#ff2bd6' };
function ago(iso) {
  const d = Math.floor((Date.now() - new Date(iso)) / 86400000);
  return isNaN(d) ? '' : d < 1 ? 'pushed today' : d < 2 ? 'pushed yesterday' : d < 60 ? `pushed ${d} days ago` : `pushed ${Math.round(d / 30)} months ago`;
}
async function ghLive(accounts) {
  const key = 'cyberfolio:gh', hit = (() => { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } })();
  if (hit && Date.now() - hit.t < 3600000) return hit.d;
  const d = { repos: {}, counts: {} };
  for (const [i, a] of accounts.entries()) {
    const r = await fetch(`https://api.github.com/${i ? 'orgs' : 'users'}/${a}/repos?per_page=100&sort=pushed`); if (!r.ok) throw new Error(r.status);
    const list = await r.json(); d.counts[a] = list.filter(x => !x.fork).length;
    for (const x of list) d.repos[x.full_name.toLowerCase()] = { stars: x.stargazers_count, lang: x.language, pushed: x.pushed_at };
  }
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch {}
  return d;
}
function buildGithub(G) {
  const el = document.getElementById('github'), user = ghName(G.user), org = ghName(G.org);
  if (!el || !user) return;
  const accounts = [user, org].filter(Boolean), link = a => `https://github.com/${a}`;
  el.innerHTML = `<div class="gh-head"><h2>my github</h2><p class="gh-say">${esc(G.say || '')}</p>
    <a class="gh-go" href="${link(user)}" target="_blank" rel="noopener">see all my code ↗</a></div>
    <div class="gh-ids">${accounts.map((a, i) => `<a class="gh-id" href="${link(a)}" target="_blank" rel="noopener">
      <img src="${link(a)}.png?size=120" alt="" width="60" height="60" loading="lazy"><span><b>@${esc(a)}</b><small>${i ? 'the CyberStudios org' : 'me, personally'}</small><small class="gh-n" data-acct="${esc(a)}"></small></span></a>`).join('')}</div>
    <div class="gh-pins">${G.pins.map(p => `<a class="gh-pin" href="${link(p.repo)}" target="_blank" rel="noopener" data-repo="${esc(p.repo.toLowerCase())}">
      <span class="gh-owner">${esc(p.repo.split('/')[0])} /</span><b>${esc(p.repo.split('/')[1])}</b><span class="gh-note">${esc(p.note)}</span>
      <span class="gh-meta"><i class="gh-lang"></i><i class="gh-star"></i><i class="gh-when"></i></span></a>`).join('')}</div>`;
  el.hidden = false;
  ghLive(accounts).then(d => {
    for (const n of el.querySelectorAll('.gh-n')) { const c = d.counts[n.dataset.acct]; if (c) n.textContent = c + ' public repos'; }
    for (const pin of el.querySelectorAll('.gh-pin')) {
      const r = d.repos[pin.dataset.repo]; if (!r) continue;
      if (r.lang) { const l = pin.querySelector('.gh-lang'); l.textContent = r.lang; l.style.setProperty('--dot', LANG[r.lang] || '#fff3e8'); }
      if (r.stars) pin.querySelector('.gh-star').textContent = '★ ' + r.stars;
      pin.querySelector('.gh-when').textContent = ago(r.pushed);
    }
  }).catch(() => {}); // offline or rate-limited: the pinned cards still work without the live bits
}

// ---------- sound: off until the visitor turns it on ----------
let AC = null, soundOn = store.get('sound', false);
function blip(type) {
  if (!soundOn) return; AC ||= new (window.AudioContext || window.webkitAudioContext)();
  const t = AC.currentTime, len = type === 'page' ? .18 : .07, buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, type === 'page' ? 2 : 4);
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = type === 'page' ? 1800 : 3200; g.gain.value = type === 'star' ? .05 : .12;
  src.connect(f).connect(g).connect(AC.destination); src.start(t);
  if (type === 'star') { const o = AC.createOscillator(), og = AC.createGain(); o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(1760, t + .15);
    og.gain.setValueAtTime(.06, t); og.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(og).connect(AC.destination); o.start(t); o.stop(t + .3); }
}

// ---------- building blocks ----------
function standIn(p, label) {
  if (p.kind === '3d') return `<span class="stand stand-3d"><span class="tt"><span class="cube">${'<i></i>'.repeat(6)}</span><span class="floor"></span></span><span>${esc(label || 'turntable render goes here')}</span></span>`;
  return `<span class="soon"><span>${esc(label || p.title)}</span></span>`;
}
function art(p) {
  if (p.soon) return `<span class="soon"><span><b>soon ✦</b>${esc(KINDS[p.kind])}<br>coming soon</span></span>`;
  if (p.sprite) return `<span class="sprite" style="--src:url('${esc(p.sprite)}');--n:${p.frames}" role="img" aria-label="${esc(p.title)}, animated"></span>`;
  if (p.video) return `<video src="${esc(p.video)}" ${p.img ? `poster="${esc(p.img)}"` : ''} muted loop playsinline ${reduced ? '' : 'autoplay'} aria-label="${esc(p.title)}"></video>`;
  if (p.img) return `<img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy" draggable="false">`;
  return standIn(p);
}

// ---------- the viewer ----------
function openViewer(title, kindLine, body, after = () => {}, wide = false) {
  const d = document.createElement('div');
  d.className = 'viewer' + (wide ? ' wide' : ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', title);
  d.innerHTML = `<div class="v-card"><button class="v-x" aria-label="close">✕</button><div class="v-kind">${kindLine}</div><h2>${esc(title)}</h2>${body}</div>`;
  const back = document.activeElement;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const close = () => { d.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); back?.focus?.(); };
  const key = e => { if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = [...d.querySelectorAll('button, a, input, textarea, video[controls]')]; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } };
  document.addEventListener('keydown', key);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.v-x')) close(); });
  d.querySelector('.v-x').focus(); after(d, close); return d;
}
function stats(p) {
  const rows = [['tools', p.tools], ['hours', p.hours], ['year', p.year]].filter(r => r[1]);
  return (rows.length || p.how) ? `<dl class="v-stats">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${p.how ? `<p class="v-how">✎ ${esc(p.how)}</p>` : ''}` : '';
}
function openPiece(p) {
  if (!p || p.soon) return;
  seen.add(p.id); window.FUN?.award('peek');
  if (p.case) return openCase(p);
  let body = '';
  if (p.pages.length) body = `<div class="v-mag"><button class="mg-prev" aria-label="previous page">‹</button><div class="mg-pages">${p.pages.map((s, i) => /\.mp4$/i.test(s) ? `<video src="${esc(s)}" muted loop playsinline controls preload="${i ? 'none' : 'auto'}" ${i || reduced ? '' : 'autoplay'} aria-label="page ${i + 1}" ${i ? 'hidden' : ''}></video>` : `<img src="${esc(s)}" alt="page ${i + 1}" ${i ? 'hidden' : ''}>`).join('')}</div><button class="mg-next" aria-label="next page">›</button></div>
      <div class="v-row"><small class="mg-n">page 1 of ${p.pages.length}</small></div>`;
  else if (p.video) body = `<video class="v-video" src="${esc(p.video)}" muted loop playsinline controls ${reduced ? '' : 'autoplay'}></video>`;
  else if (p.compare) {
    const a = p.img ? `<img src="${esc(p.img)}" alt="">` : standIn(p, p.pairLabel[1]), b = p.pair ? `<img src="${esc(p.pair)}" alt="">` : standIn({ kind: 'x', title: p.pairLabel[0] }, p.pairLabel[0]);
    body = `<div class="v-slide ${p.pixel ? 'pix' : ''} ${p.img ? '' : 'standin'}" style="--x:50%">${a}<div class="v-sketch real">${b}</div><i class="v-handle"></i>
        <input type="range" min="0" max="100" value="50" aria-label="compare ${esc(p.pairLabel[0])} and ${esc(p.pairLabel[1])}"></div>
      <div class="v-row"><small>slide: ${esc(p.pairLabel[0])} ← → ${esc(p.pairLabel[1])}</small></div>`;
  }
  else if (p.kind === '3d' && !p.img) body = `<div class="v-3d" data-spin><span class="cube big">${'<i></i>'.repeat(6)}</span></div><div class="v-row"><small>drag to spin it — your real model or turntable goes here</small></div>`;
  else if (p.kind === 'graphic') body = `<div class="v-wall"><div class="v-poster">${art(p)}</div></div>
      <div class="v-row"><button data-mock="wall" class="on">on a wall</button><button data-mock="phone">on a phone</button><button data-mock="flat">flat</button></div>`;
  else if (p.kind === 'dev') body = `<div class="v-demo"><div class="v-bar"><i></i><i></i><i></i><span>${esc(p.link || p.title)}</span></div><div class="v-screen">${p.sprite ? `<div class="v-live">${art(p)}</div>` : art(p)}</div></div>`;
  else body = `<div class="v-slide ${p.pixel ? 'pix' : ''}">${art(p)}</div>`;
  const open = p.link ? `<a class="v-open" href="${esc(p.link)}" target="_blank" rel="noopener">${p.kind === 'dev' ? '▶ try it' : 'open it'} ↗</a>` : '';
  openViewer(p.title, `${esc(KINDS[p.kind])}${p.year ? ' · ' + esc(p.year) : ''}${p.first ? ' · <b class="ed">1st edition</b>' : ''}`, body + stats(p) + (p.note ? `<p>${esc(p.note)}</p>` : '') + open, d => {
    window.FUN?.viewer(d, p); const r = d.querySelector('input[type=range]'); if (r) r.addEventListener('input', () => d.querySelector('.v-slide').style.setProperty('--x', r.value + '%'));
    d.querySelectorAll('[data-mock]').forEach(b => b.onclick = () => { d.querySelectorAll('[data-mock]').forEach(x => x.classList.toggle('on', x === b)); d.querySelector('.v-wall').dataset.mock = b.dataset.mock; });
    const pg = [...d.querySelectorAll('.mg-pages > *')]; let at = 0;
    const go = n => { at = (n + pg.length) % pg.length; pg.forEach((im, i) => { im.hidden = i !== at; if (im.pause) i === at && !reduced ? im.play().catch(() => {}) : im.pause(); }); d.querySelector('.mg-n').textContent = `page ${at + 1} of ${pg.length}`; blip('page'); };
    d.querySelector('.mg-prev')?.addEventListener('click', () => go(at - 1)); d.querySelector('.mg-next')?.addEventListener('click', () => go(at + 1));
    const spin = d.querySelector('[data-spin]');
    if (spin) { let rx = -20, ry = 30, dr = null; const c = spin.querySelector('.cube'), set = () => c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; set();
      spin.onpointerdown = e => { dr = [e.clientX, e.clientY, rx, ry]; spin.setPointerCapture(e.pointerId); };
      spin.onpointermove = e => { if (!dr) return; ry = dr[3] + (e.clientX - dr[0]) * .6; rx = dr[2] - (e.clientY - dr[1]) * .6; set(); }; spin.onpointerup = () => dr = null; }
  });
}
function openCase(p) {
  const c = p.case;
  if (c.chapters.length) {
    const paras = x => x.split('\\n').map(s => `<p>${esc(s)}</p>`).join(''), pics = a => `<div class="st-pics n${Math.min(a.length, 6)}">${a.map(s => `<a href="${esc(s)}" target="_blank" rel="noopener" aria-label="see it bigger" class="${/ew-(pl|device)|messenger-(pink|skins)|\.gif$/.test(s) ? 'cut' : ''}"><img src="${esc(s)}" alt="" loading="lazy"></a>`).join('')}</div>`;
    const jump = [...c.chapters.map(x => x.h), ...(c.solved.length ? ['what broke'] : []), ...(c.when.length ? ['timeline'] : [])];
    const story = `<div class="cs-hero">${art(p)}</div><div class="st-why">${paras(c.problem)}</div>
      ${c.numbers.length ? `<div class="st-nums">${c.numbers.map(n => `<div><b>${esc(n[0])}</b><span>${esc(n[1])}</span></div>`).join('')}</div>` : ''}
      <div class="st-jump" aria-label="chapters">${jump.map((h, i) => `<button data-j="${i}">${esc(h)}</button>`).join('')}</div>
      ${c.chapters.map((x, i) => `<section class="st-ch" data-s="${i}"><span class="cs-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(x.h)}</h3>${paras(x.text)}${x.imgs.length ? pics(x.imgs) : ''}</section>`).join('')}
      ${c.solved.length ? `<section class="st-ch" data-s="${c.chapters.length}"><h3>what broke, and how i fixed it</h3><div class="st-fix">${c.solved.map(s => `<div><p>${esc(s[0])}</p><p><b>fixed:</b> ${esc(s[1] || '')}</p></div>`).join('')}</div></section>` : ''}
      ${c.when.length ? `<section class="st-ch" data-s="${jump.length - 1}"><h3>timeline</h3><ol class="st-when">${c.when.map(w => `<li><b>${esc(w[0])}</b><span>${esc(w[1] || '')}</span></li>`).join('')}</ol></section>` : ''}
      <section class="st-ch st-now"><h3>where it is now</h3>${paras(c.result || '')}</section>${stats(p)}${p.link ? `<a class="v-open" href="${esc(p.link)}" target="_blank" rel="noopener">▶ try it ↗</a>` : ''}`;
    openViewer(p.title, `the full story · ${esc(KINDS[p.kind])}${p.year ? ' · ' + esc(p.year) : ''}`, story, d => d.querySelectorAll('[data-j]').forEach(b => b.onclick = () => d.querySelector(`[data-s="${b.dataset.j}"]`).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })), true);
    return;
  }
  const body = `<div class="cs-hero">${art(p)}</div>
    <div class="cs-grid">
      <section><span class="cs-n">01</span><h3>the problem</h3><p>${esc(c.problem)}</p></section>
      <section><span class="cs-n">02</span><h3>sketches & early looks</h3><div class="cs-sk">${c.sketches.map(s => `<img src="${esc(s)}" alt="">`).join('') || standIn({ kind: 'x' }, 'sketches go here')}</div></section>
      <section><span class="cs-n">03</span><h3>how it works</h3><p>${esc(c.how)}</p></section>
      <section><span class="cs-n">04</span><h3>the result</h3><p>${esc(c.result)}</p></section>
    </div>${stats(p)}${p.link ? `<a class="v-open" href="${esc(p.link)}" target="_blank" rel="noopener">▶ try it ↗</a>` : ''}`;
  openViewer(p.title, `case study · ${esc(KINDS[p.kind])}${p.year ? ' · ' + esc(p.year) : ''}`, body, () => {}, true);
}

// ---------- Byte: wanders, sits on the card you're looking at, naps if nobody moves ----------
const BYTE_PX = ['..k.....k..', '.kpk...kpk.', '.kkkkkkkkk.', 'kkwkkkkkwkk', 'kkwbkkkbwkk', 'kkkkkpkkkkk', '.kkkkkkkkk.', '..kkkkkkk..', '..kk.k.kk..'];
function byteSvg() {
  const c = { k: '#2a2233', p: '#f4a7c8', w: '#ffffff', b: '#7d5cff' }; let r = '';
  BYTE_PX.forEach((row, y) => [...row].forEach((ch, x) => { if (c[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c[ch]}" class="px-${ch}"/>`; }));
  return `<svg viewBox="0 0 11 9" shape-rendering="crispEdges" width="44" height="36" aria-hidden="true">${r}</svg>`;
}
const BYTE = { goTo: null };
function startByte() {
  if (reduced) return;
  const b = document.createElement('div'); b.className = 'byte'; b.innerHTML = byteSvg() + '<span class="byte-say">mrrp</span><span class="zzz">z<br>z z</span>'; b.title = 'Byte';
  document.body.appendChild(b);
  let x = -60, y = innerHeight - 70, tx = x, ty = y, wait = 240, flee = false, sitting = false, idle = performance.now();
  const pick = () => { tx = 40 + Math.random() * (innerWidth - 120); ty = 80 + Math.random() * (innerHeight - 160); };
  BYTE.goTo = (px, py) => { if (flee) return; tx = px; ty = py; sitting = true; wait = 99999; };
  addEventListener('pointermove', e => { idle = performance.now(); b.classList.remove('nap');
    if (e.pointerType === 'mouse' && !sitting && Math.hypot(e.clientX - x - 22, e.clientY - y - 18) < 70 && !flee) { flee = true; tx = x < innerWidth / 2 ? -80 : innerWidth + 80; b.classList.add('scared'); } });
  addEventListener('scroll', () => { if (sitting) { sitting = false; b.classList.remove('sit'); wait = 60; } }, { passive: true });
  b.addEventListener('click', () => { b.classList.add('pet'); b.classList.remove('nap'); idle = performance.now(); setTimeout(() => b.classList.remove('pet'), 900); window.FUN?.pet(); });
  (function step(now) {
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy), sp = flee ? 7 : sitting ? 3 : 1.6;
    if (d > 2) { x += dx / d * Math.min(sp, d); y += dy / d * Math.min(sp, d); b.classList.add('walk'); b.classList.remove('sit'); b.style.setProperty('--flip', dx < 0 ? -1 : 1); }
    else { b.classList.remove('walk'); if (sitting) b.classList.add('sit');
      if (flee) { flee = false; b.classList.remove('scared'); wait = 400 + Math.random() * 500; x = tx; }
      if (!sitting && --wait <= 0) { pick(); wait = 200 + Math.random() * 300; } }
    if (now - idle > 20000 && d <= 2) b.classList.add('nap');
    b.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(step);
  })(performance.now());
}

// ---------- build ----------
const seen = new Set();
function toast(msg) { document.querySelector('.shopnote')?.remove(); const n = document.createElement('div'); n.className = 'shopnote'; n.setAttribute('role', 'status'); n.textContent = msg; document.body.appendChild(n); setTimeout(() => n.remove(), 3000); }

// "words | link" → [words, link], or nothing if the link isn't safe
const follow = v => { const [w, l] = (v || '').split('|').map(s => s.trim()); return w && safeUrl(l) ? [w, l] : null; };
function build({ profile: P, hire: H, feature: F, github: G, pieces: ALL, order: ORDER = [] }) {
  const $ = id => document.getElementById(id);
  if (P.name) { $('logo').textContent = P.name; document.title = P.name + ' — portfolio'; }
  $('sHello').textContent = P.hello || 'HI!';
  $('sDoes').textContent = P.does || ''; if (!P.does) $('sDoes').remove();
  $('sBadge').innerHTML = esc(P.badge || '').replace(/ (\S+)$/, '<br>$1'); if (!P.badge) $('sBadge').remove();
  $('aboutText').innerHTML = esc(P.about || '').replace(/\*([^*]+)\*/g, '<span>$1</span>');
  $('tools').innerHTML = P.tools.map(([g, list]) => `<div class="tgroup"><b>${esc(g)}</b><ul>${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
  if (safeUrl(P.links)) $('linksLink').href = P.links;
  buildGithub(G);
  $('shopLink').onclick = e => { e.preventDefault(); toast('the shop is ' + (P.shop || 'coming soon') + ' ♡'); };

  // the big feature spot (Elsewhere OS): a little desktop with a taskbar that walks through every app
  if (F.title) {
    const apps = F.apps.filter(a => a.imgs.length), story = ALL.find(p => p.title === F.story);
    const shot = a => a.imgs.every(s => /\.gif$/i.test(s)) ? `<div class="ft-grid">${a.imgs.map(s => `<img src="${esc(s)}" alt="" loading="lazy">`).join('')}</div>`
      : a.imgs.map((s, i) => `<img src="${esc(s)}" alt="${i ? '' : esc(F.title + ' ' + a.name)}" ${i ? 'aria-hidden="true"' : ''} class="${i ? '' : 'on'}" loading="lazy">`).join('');
    $('feature').innerHTML = `<div class="ticker" aria-hidden="true"><span>${(F.marquee ? F.marquee.split(',') : [F.label || 'now building', F.title]).map(s => `★ ${esc(s.trim())} `).join('').repeat(8)}</span></div>
      <div class="ft-in"><div class="ft-win"><div class="ft-bar"><i></i><i></i><i></i><span class="ft-name">elsewhere</span></div>
        <div class="ft-shots">${apps.map((a, i) => `<div class="ft-app ${i ? '' : 'on'}" data-app="${i}">${shot(a)}</div>`).join('')}</div>
        <div class="ft-task" role="tablist" aria-label="${esc(F.title)} apps"><span class="ft-orb" aria-hidden="true">✦</span>${apps.map((a, i) => `<button role="tab" aria-selected="${!i}" data-app="${i}">${esc(a.name)}</button>`).join('')}</div></div>
      <div class="ft-txt"><small>${esc(F.label || 'now building')}</small><h2>${esc(F.title)}</h2><p>${esc(F.tagline || '')}</p>
        <div class="ft-now" aria-live="polite"><b></b><span></span></div>
        ${F.chips ? `<ul>${F.chips.split(',').map(c => `<li>${esc(c.trim())}</li>`).join('')}</ul>` : ''}
        <div class="ft-btns">${safeUrl(F.link) ? `<a class="ft-go" href="${esc(F.link)}" target="_blank" rel="noopener">▶ ${esc(F.button || 'try it')} ↗</a>` : ''}${story ? '<button class="ft-story">read the story</button>' : ''}${follow(F.follow) ? `<a class="ft-fol" href="${esc(follow(F.follow)[1])}" target="_blank" rel="noopener">${esc(follow(F.follow)[0])}</a>` : ''}</div></div></div>`;
    $('feature').hidden = false;
    const fe = $('feature'); let cur = 0, auto = !reduced, flick = 0;
    const show = n => { cur = (n + apps.length) % apps.length; const a = apps[cur];
      fe.querySelectorAll('.ft-app').forEach(x => x.classList.toggle('on', +x.dataset.app === cur));
      fe.querySelectorAll('.ft-task button').forEach(b => b.setAttribute('aria-selected', +b.dataset.app === cur));
      fe.querySelector('.ft-name').textContent = 'elsewhere — ' + a.name.toLowerCase(); fe.querySelector('.ft-now b').textContent = a.name; fe.querySelector('.ft-now span').textContent = a.text; flick = 0; };
    fe.querySelector('.ft-task').addEventListener('click', e => { const b = e.target.closest('[data-app]'); if (!b) return; auto = false; show(+b.dataset.app); blip('flip'); });
    // cycle the skins inside an app, and walk through the apps until someone clicks
    setInterval(() => { if (document.hidden) return; const pane = fe.querySelector('.ft-app.on'), ims = [...pane.querySelectorAll(':scope > img')];
      if (ims.length > 1) { const i = ims.findIndex(x => x.classList.contains('on')); ims.forEach((x, j) => x.classList.toggle('on', j === (i + 1) % ims.length)); }
      if (auto && ++flick >= Math.max(2, ims.length)) show(cur + 1); }, 2600);
    show(0);
    fe.querySelector('.ft-story')?.addEventListener('click', () => openPiece(story));
    if (F.sticker) { $('sOS').textContent = F.sticker; } else $('sOS').remove();
  } else { $('feature').remove(); $('sOS').remove(); }

  // sound toggle (off by default)
  const sb = $('soundBtn'), showSound = () => { sb.innerHTML = soundOn ? '🔊<span class="wd"> sound on</span>' : '🔇<span class="wd"> sound off</span>'; sb.setAttribute('aria-label', soundOn ? 'sound on' : 'sound off'); sb.setAttribute('aria-pressed', soundOn); };
  sb.onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); showSound(); blip('flip'); }; showSound();

  // stickers + portrait
  document.querySelectorAll('[data-drag]').forEach(el => { let s = null;
    el.addEventListener('pointerdown', e => { s = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; el.style.zIndex = 9; });
    el.addEventListener('pointermove', e => { if (!s) return; el.style.transform = `translate(${e.clientX - s[0]}px, ${e.clientY - s[1]}px) rotate(${(e.clientX - s[0]) / 20}deg) scale(1.06)`; });
    const done = () => { s = null; el.style.transition = 'transform .7s cubic-bezier(.2,1.8,.4,1)'; el.style.transform = ''; };
    el.addEventListener('pointerup', done); el.addEventListener('pointercancel', done); });
  const por = $('portrait'), hv = $('heroVid');
  hv.muted = true; if (!reduced) hv.play().catch(() => {}); hv.onclick = () => hv.paused ? hv.play() : hv.pause();
  if (!reduced) $('hero').addEventListener('pointermove', e => { const r = por.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
    por.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) rotate(-2deg)`; });

  // secret rare stays hidden until you've flipped 5 different cards
  let unlocked = store.get('secret', false);
  const WORK = () => ALL.filter(p => !p.secret || unlocked);
  // "everything" follows the [everything] list in work.txt; anything not on the list goes after it
  const spot = p => { const i = ORDER.indexOf(p.title.toLowerCase()); return i < 0 ? 1e6 : i; }, MIXED = () => WORK().map((p, i) => [spot(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  const byId = Object.fromEntries(ALL.map(p => [p.id, p]));
  const ME = { id: 'me', title: 'ME', kind: 'me', img: 'art/me-bubble.jpg', note: P.does || '' };
  const HIRE = { id: 'hire', title: H.title || 'work with me', kind: 'hire' }, GB = { id: 'guest', title: 'guestbook', kind: 'guest' };
  let faves = new Set(store.get('faves', [])), shared = [], kind = 'all', view = 'binder', at = 0; const flippedIds = new Set();
  const favBtn = $('favBtn'), showFav = () => { favBtn.innerHTML = `♡<span class="wd"> my binder</span> (${faves.size})`; favBtn.setAttribute("aria-label", `my binder, ${faves.size}`); favBtn.setAttribute('aria-pressed', kind === 'faves'); }; showFav();
  const list = () => kind === 'shared' ? WORK().filter(p => shared.includes(p.id)) : kind === 'faves' ? WORK().filter(p => faves.has(p.id)) : kind === 'all' ? MIXED() : WORK().filter(p => p.kind === kind);
  const wall = $('wall'), tabs = $('tabs'), bview = $('bview'), spread = $('spread');
  tabs.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === 'all'}">${v}</button>`).join('') + '<button class="rand">🎲 surprise me</button>';

  // the wall
  function drawWall() {
    const first = new Map([...wall.children].map(t => [t.dataset.id, t.getBoundingClientRect()]));
    wall.innerHTML = list().map(p => `<button class="tile k-${p.kind} ${p.big ? 'big' : ''} ${p.pixel ? 'pix' : ''}" data-id="${p.id}" aria-label="${esc(p.title)}" ${p.soon ? 'disabled' : ''}>${art(p)}<span class="lbl"><b>${esc(p.title)}</b><i>${esc(KINDS[p.kind])}</i></span></button>`).join('')
      || '<p class="empty">nothing here yet — tap ♡ on a card to keep it</p>';
    if (reduced) return;
    [...wall.children].forEach((t, i) => { const a = first.get(t.dataset.id), b = t.getBoundingClientRect();
      t.animate([{ transform: a ? `translate(${a.left - b.left}px, ${a.top - b.top}px)` : 'scale(.6) rotate(8deg)', opacity: a ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: a ? 0 : i * 25, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'backwards' }); });
  }
  wall.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openPiece(byId[t.dataset.id]); });

  // the binder
  const small = () => matchMedia('(max-width: 760px)').matches, per = () => small() ? 6 : 9, perView = () => small() ? 1 : 2;
  const deck = () => kind === 'all' ? [ME, HIRE, ...MIXED(), GB] : (kind === 'faves' || kind === 'shared') ? list() : [...list(), HIRE];
  function card(p, n) {
    if (!p) return '<div class="pocket"></div>';
    if (p.kind === 'hire') return `<div class="pocket"><button class="card k-hire rare" data-id="hire" aria-label="work with me"><span class="face front"><span class="nm"><span class="t">${esc(HIRE.title)}</span><small>✦</small></span>
        <span class="pic hirepic"><b>${esc((H.open || 'open for work').replace(/\s*✦\s*$/, ''))}</b>${H.offers.slice(0, 3).map(o => `<span>${esc(o[0])}</span>`).join('')}</span><span class="ty"><span>commissions</span><span>tap me</span></span><span class="holo"></span></span></button></div>`;
    if (p.kind === 'guest') return `<div class="pocket"><button class="card k-guest" data-id="guest" aria-label="sign the guestbook"><span class="face front"><span class="nm"><span class="t">guestbook</span><small>✎</small></span>
        <span class="pic gbpic">${store.get('guest', []).slice(-6).map(g => `<i>${esc(g.s)}</i>`).join('') || '<i>✦</i><i>♡</i><i>☆</i>'}<b>leave a sticker</b></span><span class="ty"><span>the back page</span><span>sign it</span></span></span></button></div>`;
    const rare = p.big || p.kind === 'me', lab = p.kind === 'me' ? 'the artist' : ({ '3d': '3D', pixel: 'pixel art', digital: 'digital', graphic: 'graphic', editorial: 'editorial', dev: 'dev' }[p.kind] || KINDS[p.kind]), k = p.soon ? 'soon' : p.kind;
    const fav = (p.kind === 'me' || p.soon) ? '' : `<button class="fav ${faves.has(p.id) ? 'on' : ''}" data-fav="${p.id}" aria-pressed="${faves.has(p.id)}" aria-label="keep ${esc(p.title)}">${faves.has(p.id) ? '♥' : '♡'}</button>`;
    const back = p.kind === 'me' ? `<span class="bt">${esc(p.title)}</span><span class="bn">${esc(p.note)}</span>`
      : `<span class="bt">${esc(p.title)}</span>${p.tools ? `<span class="bs"><b>tools</b>${esc(p.tools)}</span>` : ''}${p.hours ? `<span class="bs"><b>hours</b>${esc(p.hours)}</span>` : ''}${p.year ? `<span class="bs"><b>year</b>${esc(p.year)}</span>` : ''}${p.how ? `<span class="bn">✎ ${esc(p.how)}</span>` : `<span class="bn">${esc(p.note)}</span>`}<span class="open">${p.case ? 'read the story ↗' : 'open it ↗'}</span>`;
    return `<div class="pocket">${fav}<button class="card k-${k} ${rare ? 'rare' : ''} ${p.secret ? 'secret rare' : ''} ${p.pixel ? 'pix' : ''}" data-id="${p.id}" aria-label="${esc(p.title)}${p.soon ? ' — coming soon' : ''}" ${p.soon ? 'aria-disabled="true"' : ''}>
      <span class="face front"><span class="nm"><span class="t">${esc(p.soon ? 'coming soon' : p.title)}</span><small>${p.secret ? '✦✦✦✦' : rare ? '★★★' : '★'}</small></span><span class="pic">${art(p)}${p.first ? '<span class="stamp">1st ED.</span>' : ''}${p.secret ? '<span class="stamp sr">SECRET RARE</span>' : ''}</span>
        <span class="ty"><span>${esc(lab)}</span><span>#${String(n).padStart(3, '0')}</span></span><span class="holo"></span></span>
      <span class="face back">${back}</span></button></div>`;
  }
  function drawBinder(dir = 0) {
    const d = deck(), pv = perView(), PER = per(), total = Math.max(1, Math.ceil(d.length / PER)); at = Math.min(at, total - 1);
    let h = '<div class="rings" aria-hidden="true">' + '<i></i>'.repeat(4) + '</div>';
    for (let i = 0; i < pv; i++) { const s = (at + i) * PER; h += `<div class="page">${Array.from({ length: PER }, (_, j) => card(d[s + j], s + j + 1)).join('')}</div>`; }
    spread.innerHTML = h; if (dir && !reduced) spread.querySelectorAll('.page').forEach(pg => pg.classList.add('flip-in'));
    $('count').textContent = `page ${at + 1}${pv > 1 && at + 2 <= total ? '–' + (at + 2) : ''} of ${total}`;
    $('count').parentElement.hidden = total <= pv;
    $('prev').disabled = at === 0; $('next').disabled = at + pv >= total;
  }
  function turn(dd) { const n = at + dd * perView(), total = Math.ceil(deck().length / per()); if (n < 0 || n >= total) return; blip('page');
    if (reduced) { at = n; drawBinder(); return; }
    spread.querySelectorAll('.page').forEach(pg => pg.classList.add('flip-out')); setTimeout(() => { at = n; drawBinder(dd); }, 320); }
  $('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1);
  addEventListener('keydown', e => { if (view !== 'binder' || document.querySelector('.viewer') || /input|textarea/i.test(e.target.tagName)) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
  spread.addEventListener('pointermove', e => { const c = e.target.closest('.card'); if (!c || c.classList.contains('flipped') || reduced) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); c.style.setProperty('--ry', (x - .5) * 24 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 24 + 'deg'); c.style.zIndex = 5; });
  // Byte comes and sits on top of the card you linger on
  let linger = null;
  spread.addEventListener('pointerover', e => { const c = e.target.closest('.card'); clearTimeout(linger); if (!c) return;
    linger = setTimeout(() => { const r = c.getBoundingClientRect(); BYTE.goTo?.(r.left + r.width / 2 - 22, r.top - 30); }, 1200); });
  spread.addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); c.style.zIndex = ''; } });
  spread.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]');
    if (f) { const id = f.dataset.fav; faves.has(id) ? faves.delete(id) : faves.add(id); store.set('faves', [...faves]); blip('star'); showFav(); if (faves.has(id)) window.FUN?.award('heart');
      f.classList.toggle('on', faves.has(id)); f.textContent = faves.has(id) ? '♥' : '♡'; f.setAttribute('aria-pressed', faves.has(id)); if (kind === 'faves') drawBinder(); return; }
    const c = e.target.closest('.card'); if (!c || c.getAttribute('aria-disabled')) return;
    if (c.dataset.id === 'hire') return openHire(); if (c.dataset.id === 'guest') return openGuest();
    if (c.classList.contains('flipped') && c.dataset.id !== 'me') { openPiece(byId[c.dataset.id]); return; }
    spread.querySelectorAll('.card.flipped').forEach(x => x !== c && x.classList.remove('flipped')); blip('flip');
    c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); c.classList.toggle('flipped');
    if (c.dataset.id !== 'me') flippedIds.add(c.dataset.id); window.FUN?.award('flip');
    if (!unlocked && flippedIds.size >= 5) { unlocked = true; store.set('secret', true); blip('star'); toast('✦ you found a SECRET RARE card ✦'); window.FUN?.award('secret');
      setTimeout(() => { kind = 'all'; at = Math.floor(deck().findIndex(p => p.secret) / per() / perView()) * perView(); drawBinder(1);
        spread.querySelector('.card.secret')?.animate([{ transform: 'scale(1.4) rotate(-10deg)', filter: 'brightness(2)' }, { transform: 'none', filter: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,1.4,.4,1)' }); }, 1000); } });

  function openHire() {
    const pages = (H.pages || '').split(',').map(s => safeFile(s.trim())).filter(Boolean);
    const body = `<p class="hire-open">${esc(H.open || '')}</p><table class="hire-t"><thead><tr><th>what</th><th>price</th><th>takes</th></tr></thead><tbody>
      ${H.offers.map(o => `<tr><td>${esc(o[0])}</td><td>${esc(o[1] || '')}</td><td>${esc(o[2] || '')}</td></tr>`).join('')}</tbody></table>
      ${H.email || H.dms.length ? '<button class="v-open" data-touch>✉ get in touch</button>' : ''}
      ${pages.length ? `<div class="hire-pages">${pages.map((s, i) => `<a href="${esc(s)}" target="_blank" rel="noopener" aria-label="commission page ${i + 1}, see it bigger"><img src="${esc(s)}" alt="${['commissions are open: 3D renders and game assets, pixel art and 2D illustration, graphic design and promo, websites and apps', 'the menu, with what i make and how long it takes', 'how it works: send me your idea, we talk it out, i make the thing, it is yours'][i] || ''}" loading="lazy"></a>`).join('')}</div>` : ''}`;
    openViewer(H.title || 'work with me', 'commissions', body, (d, close) => { const b = d.querySelector('[data-touch]'); if (b) b.onclick = () => { close(); openTouch(); }; }, true);
  }
  // the get in touch popup: email (tap to write, or copy it) + dms
  function openTouch() {
    const m = H.email || '';
    const body = `${H.touch ? `<p class="touch-say">${esc(H.touch)}</p>` : ''}
      ${m ? `<div class="touch-mail"><small>email me</small><b>${esc(m).replace('@', '<wbr>@')}</b><div><a class="v-open" href="mailto:${esc(m)}?subject=${encodeURIComponent('commission ✦')}">✉ write to me</a><button class="v-open cp" data-copy>copy it</button></div></div>` : ''}
      ${H.dms.filter(x => safeUrl(x[1])).map(x => `<a class="touch-dm" href="${esc(x[1])}" target="_blank" rel="noopener"><span>or dm me</span><b>${esc(x[0])}</b><i>↗</i></a>`).join('')}
      ${follow(H.universe) ? `<a class="touch-dm uni" href="${esc(follow(H.universe)[1])}" target="_blank" rel="noopener"><span>see my universe</span><b>${esc(follow(H.universe)[0])}</b><i>↗</i></a>` : ''}
      <button class="touch-back" data-back>← back to the list</button>`;
    openViewer('get in touch', 'commissions', body, (d, close) => {
      d.classList.add('touch');
      d.querySelector('[data-back]').onclick = () => { close(); openHire(); };
      const c = d.querySelector('[data-copy]');
      if (c) c.onclick = async () => {
        try { await navigator.clipboard.writeText(m); c.textContent = 'copied ♡'; }
        catch { getSelection().selectAllChildren(d.querySelector('.touch-mail b')); c.textContent = 'press copy ♡'; }
        setTimeout(() => { c.textContent = 'copy it'; }, 2000);
      };
    });
  }
  function openGuest() {
    const STICKERS = ['♡', '✦', '☆', '🐈‍⬛', '🎀', '💿', '🦋', '👾', '🍓', '⚡'];
    const draw = () => (store.get('guest', []).map(g => `<li><span>${esc(g.s)}</span><b>${esc(g.n)}</b>${esc(g.m)}</li>`).join('') || '<li class="none">no one yet — be first ✦</li>');
    const body = `<p>for now your note saves on your own device. the shared wall is coming soon ♡</p>
      <form class="gb"><div class="gb-st" role="radiogroup" aria-label="pick a sticker">${STICKERS.map((s, i) => `<label><input type="radio" name="s" value="${s}" ${i ? '' : 'checked'}><span>${s}</span></label>`).join('')}</div>
      <input name="n" maxlength="24" placeholder="your name" aria-label="your name" required><textarea name="m" maxlength="140" placeholder="say hi (140 letters)" aria-label="message"></textarea><button type="submit">stick it on ✦</button></form>
      <ul class="gb-list">${draw()}</ul>`;
    openViewer('guestbook', 'the back page', body, d => { d.querySelector('form').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target);
      const g = store.get('guest', []); g.push({ s: f.get('s'), n: String(f.get('n')).slice(0, 24), m: String(f.get('m') || '').slice(0, 140) }); store.set('guest', g.slice(-50));
      d.querySelector('.gb-list').innerHTML = draw(); e.target.reset(); blip('star'); window.FUN?.award('guest'); }; });
  }

  // switches
  $('views').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v;
    $('views').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    wall.hidden = view !== 'wall'; bview.hidden = view !== 'binder'; if (view === 'binder') { at = 0; drawBinder(1); } else { wall.innerHTML = ''; drawWall(); } });
  const setKind = k => { kind = k; tabs.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); showFav(); at = 0; view === 'binder' ? drawBinder(1) : drawWall(); };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('rand')) { const real = WORK().filter(p => !p.soon); openPiece(real[Math.floor(Math.random() * real.length)]); return; } setKind(b.dataset.k); });
  favBtn.onclick = () => { setKind(kind === 'faves' ? 'all' : 'faves'); $('work').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); };
  let rw = innerWidth; addEventListener('resize', () => { if (view === 'binder' && (innerWidth > 760) !== (rw > 760)) drawBinder(); rw = innerWidth; });
  window.FOLIO = { real: () => WORK().filter(p => !p.soon), openPiece, faves: () => [...faves], redraw: () => view === 'binder' ? drawBinder() : drawWall(),
    showShared: ids => { shared = ids.filter(id => byId[id]); if (!shared.length) return; setKind('shared'); toast(`✦ someone shared their binder with you: ${shared.length} card${shared.length > 1 ? 's' : ''} ✦`); $('work').scrollIntoView(); } };
  drawBinder(); startByte(); window.FUN?.ready();
  // portfolio/#commissions opens straight to the work-with-me card (my links page uses it)
  const toHire = () => { if (location.hash !== '#commissions' || !H.offers.length || document.querySelector('.viewer')) return;
    $('work').scrollIntoView({ behavior: 'instant' }); openHire(); };
  toHire(); addEventListener('hashchange', toHire);
}

fetch('work.txt', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(t => build(parse(t)))
  .catch(err => { console.error(err); document.getElementById('work').insertAdjacentHTML('beforeend', '<p>the work didn\'t load — try refreshing ♡</p>'); });
