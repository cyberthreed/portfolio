// ୨୧ the toybox: booster packs, a sticker book, binder covers, glitter, cheat codes ୨୧
// making the internet fun again. everything here saves on the visitor's own device only.
'use strict';

const STICKERS = [
  ['flip', 'first flip', '🃏', 'flip any card'],
  ['peek', 'peeker', '👀', 'open a piece up close'],
  ['pack', 'pack ripper', '🎁', 'open a booster pack'],
  ['heart', 'collector', '♡', 'keep a card in your binder'],
  ['secret', 'secret finder', '✦', 'find the secret rare'],
  ['guest', 'signed it', '✎', 'sign the guestbook'],
  ['pet', "byte's friend", '🐈‍⬛', 'pet Byte 3 times'],
  ['cover', 'redecorator', '🎨', 'change the binder cover'],
  ['trail', 'glitter brain', '✨', 'turn on the glitter trail'],
  ['share', 'show-off', '🔗', 'share your binder'],
  ['night', 'night owl', '🌙', 'visit after midnight'],
  ['konami', 'cheat code', '👾', 'enter a very old cheat code'],
  ['tour', 'tour buddy', '🐾', "take Byte's tour"],
];
// name, label, stickers needed
const COVERS = [['loud', 'loud', 0], ['lime', 'lime', 0], ['lace', 'lace', 0], ['holo', 'holo', 3], ['chrome', 'chrome', 6], ['galaxy', 'galaxy', 10]];

window.FUN = (() => {
  const got = new Set(store.get('stickers', [])), pulled = new Set(store.get('pulled', []));
  let pets = 0, trailOn = store.get('trail', false), lastGlit = 0;
  const toyBtn = document.getElementById('toyBtn');

  // ---------- stickers ----------
  function badge() { toyBtn.dataset.n = got.size; toyBtn.setAttribute('aria-label', `toybox, ${got.size} of ${STICKERS.length} stickers`); }
  function pop(s) {
    const n = document.createElement('div'); n.className = 'stk-pop'; n.setAttribute('role', 'status');
    n.style.bottom = 20 + document.querySelectorAll('.stk-pop').length * 78 + 'px';
    n.innerHTML = `<span class="e">${s[2]}</span><span><small>new sticker!</small><b>${esc(s[1])}</b></span>`;
    document.body.appendChild(n); blip('star'); setTimeout(() => n.remove(), 2800);
  }
  function award(id) {
    if (got.has(id)) return; const s = STICKERS.find(x => x[0] === id); if (!s) return;
    got.add(id); store.set('stickers', [...got]); pop(s); badge();
    const c = COVERS.find(c => c[2] && c[2] === got.size); if (c) setTimeout(() => toast(`🎨 new binder cover unlocked: ${c[1]}`), 1500);
  }

  // ---------- covers ----------
  function setCover(name, quiet) { document.body.dataset.cover = name; store.set('cover', name); if (!quiet && name !== 'loud') award('cover'); }

  // ---------- glitter trail ----------
  addEventListener('pointermove', e => {
    if (!trailOn || reduced || e.timeStamp - lastGlit < 30) return; lastGlit = e.timeStamp;
    const g = document.createElement('span'); g.className = 'glit'; g.textContent = '✦✧⋆♡·'[Math.floor(Math.random() * 5)];
    g.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;color:${['#ff2bd6', '#22c8ff', '#c6ff3d', '#fff3e8', '#ff6a2b'][Math.floor(Math.random() * 5)]};--dx:${(Math.random() - .5) * 40}px;font-size:${10 + Math.random() * 10}px`;
    document.body.appendChild(g); g.addEventListener('animationend', () => g.remove());
  }, { passive: true });

  // ---------- confetti + the cheat code ----------
  function confetti(n = 70) {
    if (reduced) return;
    for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'conf';
      c.style.cssText = `left:${Math.random() * 100}vw;background:${['#ff2bd6', '#22c8ff', '#c6ff3d', '#ff6a2b', '#fff3e8', '#9b30ff'][i % 6]};--dx:${(Math.random() - .5) * 200}px;--t:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s`;
      document.body.appendChild(c); c.addEventListener('animationend', () => c.remove()); }
  }
  const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ci = 0;
  addEventListener('keydown', e => {
    if (/input|textarea/i.test(e.target.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; ci = k === CODE[ci] ? ci + 1 : (k === CODE[0] ? 1 : 0);
    if (ci === CODE.length) { ci = 0; const on = document.body.classList.toggle('party'); if (on) { confetti(); toast('👾 PARTY MODE — enter the code again to stop'); award('konami'); } }
  });

  // ---------- pixel magnifier in the viewer ----------
  function viewer(d, p) {
    if (!p.pixel || !p.img || p.compare || p.pages?.length) return;
    const slide = d.querySelector('.v-slide'), img = slide?.querySelector('img'); if (!img) return;
    const L = document.createElement('div'); L.className = 'loupe'; L.setAttribute('aria-hidden', 'true'); L.style.backgroundImage = `url("${p.img}")`; slide.appendChild(L);
    slide.insertAdjacentHTML('afterend', '<div class="v-row"><small>🔍 hover (or hold) to zoom into the pixels</small></div>');
    const Z = 4, R = 70;
    const move = e => { const r = img.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { L.style.display = 'none'; return; }
      const s = slide.getBoundingClientRect(); L.style.display = 'block';
      L.style.left = e.clientX - s.left - R + 'px'; L.style.top = e.clientY - s.top - R + 'px';
      L.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`; L.style.backgroundPosition = `${-(x * Z - R)}px ${-(y * Z - R)}px`; };
    slide.addEventListener('pointermove', move); slide.addEventListener('pointerdown', move); slide.addEventListener('pointerleave', () => L.style.display = 'none');
  }

  // ---------- booster packs ----------
  function pick3() {
    const pool = FOLIO.real(), out = [];
    while (out.length < Math.min(3, pool.length)) { // rares show up less
      const p = pool[Math.floor(Math.random() * pool.length)]; if (out.includes(p)) continue;
      if ((p.big || p.secret) && Math.random() < .5) continue; out.push(p); }
    return out;
  }
  function openPack() {
    const back = document.activeElement, ov = document.createElement('div');
    ov.className = 'pack-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'booster pack');
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    const close = () => { ov.remove(); document.body.style.overflow = ''; removeEventListener('keydown', key); back?.focus?.(); };
    const key = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-done]')) close(); });
    const fresh = () => {
      ov.innerHTML = `<button class="pack" aria-label="rip the pack open"><span class="pk-top"></span><span class="pk-body"><b>CYBER</b><span>✦ booster ✦</span><small>3 cards · 1 might be rare</small></span></button><p class="pk-hint">tap to rip it open</p>`;
      const pk = ov.querySelector('.pack'); pk.focus();
      pk.onclick = () => { pk.classList.add('rip'); blip('page'); award('pack'); setTimeout(() => deal(pick3()), reduced ? 0 : 520); };
    };
    const deal = cards => {
      cards.forEach(p => pulled.add(p.id)); store.set('pulled', [...pulled]);
      const total = FOLIO.real().length;
      ov.innerHTML = `<div class="pk-cards">${cards.map((p, i) => `<button class="pk k-${p.kind} ${p.big || p.secret ? 'rare' : ''}" style="--i:${i - 1}" data-id="${p.id}" aria-label="card ${i + 1}, tap to flip">
          <span class="pk-in"><span class="pk-b">✦</span><span class="pk-f ${p.pixel ? 'pix' : ''}"><b>${esc(p.title)}</b><span class="pic">${art(p)}</span><small>${p.big || p.secret ? '★★★ rare' : '★'}</small></span></span></button>`).join('')}</div>
        <p class="pk-hint">flip all three ✦ <span class="pk-col">collected ${Math.min(pulled.size, total)} of ${total}</span></p>
        <div class="pk-btns" hidden><button class="pk-again">🎁 open another</button><button data-done>put them in my binder</button></div>`;
      const byId = Object.fromEntries(cards.map(p => [p.id, p]));
      ov.querySelectorAll('.pk').forEach(b => b.onclick = () => {
        if (b.classList.contains('up')) { close(); FOLIO.openPiece(byId[b.dataset.id]); return; }
        b.classList.add('up'); b.setAttribute('aria-label', byId[b.dataset.id].title + ', tap to open'); blip(b.classList.contains('rare') ? 'star' : 'flip');
        if (b.classList.contains('rare')) confetti(30);
        if (ov.querySelectorAll('.pk:not(.up)').length === 0) ov.querySelector('.pk-btns').hidden = false; });
      ov.querySelector('.pk-again').onclick = fresh;
      ov.querySelector('.pk').focus();
    };
    fresh();
  }

  // ---------- the toybox ----------
  function openToybox() {
    openViewer('toybox', '✦ toys & stickers ✦', '<div class="toy"></div>', d => {
      const box = d.querySelector('.toy');
      const draw = () => {
        const party = document.body.classList.contains('party'), cover = document.body.dataset.cover || 'loud';
        box.innerHTML = `<div class="tg-row">
            <button class="tg" data-t="sound" aria-pressed="${soundOn}">${soundOn ? '🔊 sound on' : '🔇 sound off'}</button>
            <button class="tg" data-t="trail" aria-pressed="${trailOn}">✨ glitter trail ${trailOn ? 'on' : 'off'}</button>
            ${got.has('konami') ? `<button class="tg" data-t="party" aria-pressed="${party}">👾 party mode ${party ? 'on' : 'off'}</button>` : ''}
            <button class="tg" data-t="share">🔗 copy my binder link</button>
            <button class="tg" data-t="tour">🐾 replay the tour</button></div>
          <h3>binder covers</h3><div class="covers">${COVERS.map(([n, l, need]) => { const lock = got.size < need;
            return `<button class="cv cv-${n}" data-cv="${n}" ${lock ? 'disabled' : ''} aria-pressed="${cover === n}"><span></span>${lock ? `🔒 ${need} stickers` : esc(l)}</button>`; }).join('')}</div>
          <h3>sticker book <small>${got.size} of ${STICKERS.length}</small></h3>
          <div class="book">${STICKERS.map(([id, name, e, hint]) => got.has(id)
            ? `<div class="stk on"><span>${e}</span><b>${esc(name)}</b></div>`
            : `<div class="stk"><span>?</span><b>${esc(id === 'konami' ? '??? — ' + hint : hint)}</b></div>`).join('')}</div>`;
      };
      draw();
      box.addEventListener('click', e => {
        const t = e.target.closest('[data-t]'), cv = e.target.closest('[data-cv]');
        if (cv && !cv.disabled) { setCover(cv.dataset.cv); blip('flip'); draw(); return; }
        if (!t) return;
        if (t.dataset.t === 'sound') document.getElementById('soundBtn').click();
        if (t.dataset.t === 'trail') { trailOn = !trailOn; store.set('trail', trailOn); if (trailOn) award('trail'); }
        if (t.dataset.t === 'tour') { d.querySelector('.v-x').click(); setTimeout(tour, 300); return; }
        if (t.dataset.t === 'party') document.body.classList.toggle('party');
        if (t.dataset.t === 'share') { const ids = FOLIO.faves(); if (!ids.length) { toast('heart some cards first ♡'); return; }
          const url = location.origin + location.pathname + '#picks=' + ids.join('.');
          navigator.clipboard?.writeText(url).then(() => toast('🔗 link copied — send it to a friend'), () => toast(url)); award('share'); }
        draw();
      });
    });
  }

  // ---------- Byte's first-visit tour ----------
  const STEPS = [
    [null, 'hi, welcome in! ✦', 'this is Byte, the CyberStudios cat. want a quick tour of my page? it takes like 20 seconds.'],
    ['#sHello', 'peel the stickers', 'everything up here comes off. drag a sticker around and it snaps back.'],
    ['#feature .ft-in', 'my big project', 'Elsewhere OS: i built a whole desktop that makes computers fun again. you can try it for free.'],
    ['#spread .pocket', 'the binder', 'every piece is a trading card. tap to flip it and see how it was made. tap again to open it up close.'],
    ['#packBtn', 'rip a pack', 'open a booster pack for 3 random cards. some of them are rare ✦'],
    ['#spread .fav', 'your own binder', 'tap the ♡ on a card to keep it in your binder. you can send your binder to a friend.'],
    ['#toyBtn', 'the toybox', 'earn stickers by poking around, unlock binder covers, turn on glitter. there might be a secret or two…'],
  ];
  function tour() {
    if (document.querySelector('.tour-bub')) return;
    const steps = STEPS.filter(st => !st[0] || document.querySelector(st[0]));
    const back = document.activeElement, block = document.createElement('div'), spot = document.createElement('div'), bub = document.createElement('div');
    block.className = 'tour-block'; spot.className = 'tour-spot'; bub.className = 'tour-bub';
    bub.setAttribute('role', 'dialog'); bub.setAttribute('aria-modal', 'true'); bub.setAttribute('aria-label', "Byte's tour");
    document.body.append(block, spot, bub); document.body.classList.add('touring');
    let i = 0, t = null;
    const place = () => {
      const sel = steps[i][0], el = sel && document.querySelector(sel), bw = bub.offsetWidth, bh = bub.offsetHeight;
      if (!el) { Object.assign(spot.style, { left: innerWidth / 2 + 'px', top: innerHeight / 2 + 'px', width: '0px', height: '0px' });
        bub.style.left = (innerWidth - bw) / 2 + 'px'; bub.style.top = (innerHeight - bh) / 2 + 'px'; return; }
      const r = el.getBoundingClientRect(), pad = 8, top = Math.max(r.top - pad, 4), bot = Math.min(r.bottom + pad, innerHeight - 4);
      Object.assign(spot.style, { left: r.left - pad + 'px', top: top + 'px', width: r.width + pad * 2 + 'px', height: Math.max(bot - top, 0) + 'px' });
      let y = bot + 18; if (y + bh > innerHeight - 10) y = top - bh - 18; if (y < 10) y = innerHeight - bh - 14;
      bub.style.left = Math.min(Math.max(r.left, 12), innerWidth - bw - 12) + 'px'; bub.style.top = y + 'px';
    };
    const end = () => { block.remove(); spot.remove(); bub.remove(); document.body.classList.remove('touring');
      removeEventListener('keydown', key, true); removeEventListener('resize', place); removeEventListener('scroll', place);
      store.set('toured', true); award('tour'); back?.focus?.(); };
    const show = n => {
      i = n; const [sel, h, txt] = steps[i], last = i === steps.length - 1;
      bub.innerHTML = `<span class="tb-cat">${byteSvg()}</span><h3>${esc(h)}</h3><p>${esc(txt)}</p><div class="tb-row"><span class="dots">${steps.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span>
        ${i === 0 ? '<button class="tb-skip">no thanks</button>' : `<button class="tb-skip">skip</button><button class="tb-back">back</button>`}<button class="tb-next">${i === 0 ? 'show me ✦' : last ? "let's go ✦" : 'next →'}</button></div>`;
      bub.querySelector('.tb-next').onclick = () => last ? end() : show(i + 1);
      bub.querySelector('.tb-skip').onclick = end; bub.querySelector('.tb-back')?.addEventListener('click', () => show(i - 1));
      const el = sel && document.querySelector(sel);
      if (el && !el.closest('header')) el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      clearTimeout(t); place(); t = setTimeout(place, reduced ? 0 : 500); bub.querySelector('.tb-next').focus(); blip('flip');
    };
    const key = e => { if (e.key === 'Escape') end(); if (e.key === 'ArrowRight') { e.stopImmediatePropagation(); i < steps.length - 1 ? show(i + 1) : end(); }
      if (e.key === 'ArrowLeft' && i > 0) { e.stopImmediatePropagation(); show(i - 1); }
      if (e.key === 'Tab') { const f = [...bub.querySelectorAll('button')], k = f.indexOf(document.activeElement);
        if (e.shiftKey && k <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); } } };
    addEventListener('keydown', key, true); addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
    show(0);
  }

  // ---------- footer toys ----------
  function footer() {
    const hits = store.get('hits', 0) + 1; store.set('hits', hits);
    document.getElementById('hits').textContent = String(hits).padStart(6, '0');
    document.querySelectorAll('[data-ring]').forEach(a => a.onclick = e => { e.preventDefault(); toast('the cyberstudios webring is coming ✦ want in? ♡'); });
  }

  function ready() {
    setCover(store.get('cover', 'loud'), true); badge(); footer();
    toyBtn.onclick = openToybox; document.getElementById('packBtn').onclick = openPack;
    const h = new Date().getHours(); if (h < 5) setTimeout(() => award('night'), 1500);
    if (!store.get('toured', false) && !location.hash) setTimeout(tour, 900);
    const m = location.hash.match(/^#picks=([\w.]+)$/); if (m) setTimeout(() => FOLIO.showShared(m[1].split('.')), 300);
  }

  return { award, viewer, ready, tour, pet: () => { if (++pets >= 3) award('pet'); } };
})();
