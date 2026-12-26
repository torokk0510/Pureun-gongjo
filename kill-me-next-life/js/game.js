/* 《다음 생에는 나를 죽여라》 V0.1 — 게임 본체 (모바일 가로 844×390 · 100% 터치) */
(function () {
  'use strict';
  const DATA = window.NL_DATA, MAPS = window.MAPS, SM = window.SPRITE_META;
  const W = 844, H = 390, WW = 844, WH = 474, CAM_MAX = WH - H;
  const SAVE_KEY = 'kml_v01_save';
  const $ = (id) => document.getElementById(id);
  const assetURL = (p) => (window.__ASSETS && window.__ASSETS[p]) || p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const josa = (name, a, b) => { const str = String(name); const c = str.charCodeAt(str.length - 1); const has = c >= 0xAC00 && c <= 0xD7A3 && ((c - 0xAC00) % 28) !== 0; return str + (has ? a : b); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COMP = {};
  DATA.COMPANIONS.forEach((c) => { COMP[c.id] = c; });
  const INH = {};
  DATA.INHERIT.forEach((x) => { INH[x.id] = x; });
  const SEAL_TOTAL = 4;

  /* ─────────────────────────── 이미지 로드 ─────────────────────────── */
  const IMG = {}, MASKDATA = {}, MASKIMG = {}, SPARK = {};
  function collectAssets() {
    const set = new Set();
    Object.keys(MAPS).forEach((k) => { set.add(MAPS[k].bg); set.add(MAPS[k].mask); });
    ['assets/bg/title.png', 'assets/bg/battle_prologue.png', 'assets/bg/battle_field.png'].forEach((p) => set.add(p));
    Object.keys(SM).forEach((k) => { set.add(SM[k].idle); if (SM[k].atk) set.add(SM[k].atk); set.add(SM[k].portrait); });
    Object.keys(DATA.RACES).forEach((r) => set.add('assets/portraits/sil_' + DATA.RACES[r].key + '.png'));
    DATA.COMPANIONS.forEach((c) => set.add(c.portrait));
    ['general', 'woodboy'].forEach((h) => set.add(DATA.HERO[h].portrait));
    set.add('assets/portraits/npc-elder.png');
    return Array.from(set);
  }
  function loadImage(src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => { console.warn('이미지 로드 실패', src); res(null); };
      im.src = assetURL(src);
    });
  }
  async function loadAll() {
    const list = collectAssets();
    await Promise.all(list.map(async (p) => { IMG[p] = await loadImage(p); }));
    Object.keys(MAPS).forEach(buildMask);
  }
  function buildMask(scene) {
    const img = IMG[MAPS[scene].mask];
    const c = document.createElement('canvas'); c.width = WW; c.height = WH;
    const x = c.getContext('2d');
    if (img) x.drawImage(img, 0, 0, WW, WH);
    const d = x.getImageData(0, 0, WW, WH).data;
    const m = new Uint8Array(WW * WH);
    for (let y = 0; y < WH; y++) {
      if (scene === 'field' && y < 50) continue; // 하늘 오탐 제거
      for (let xx = 0; xx < WW; xx++) { const i = y * WW + xx; m[i] = d[i * 4] > 128 ? 1 : 0; }
    }
    MASKDATA[scene] = m;
    // 물 마스크 캔버스(반사 클리핑용): 흰색=물
    const mc = document.createElement('canvas'); mc.width = WW; mc.height = WH;
    const mx = mc.getContext('2d');
    const id = mx.createImageData(WW, WH);
    for (let i = 0; i < m.length; i++) { id.data[i * 4] = 255; id.data[i * 4 + 1] = 255; id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = m[i] ? 255 : 0; }
    mx.putImageData(id, 0, 0);
    MASKIMG[scene] = mc;
    // 반짝임 포인트
    const pts = []; let seed = 1337 + scene.length * 97;
    const nr = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    let guard = 0;
    while (pts.length < 60 && guard++ < 9000) {
      const px = Math.floor(nr() * WW), py = Math.floor(nr() * WH);
      if (m[py * WW + px]) pts.push({ x: px + 0.5, y: py + 0.5, ph: nr() * 6.283, sp: 0.7 + nr() * 1.6, big: nr() < 0.22 });
    }
    SPARK[scene] = pts;
  }

  /* ─────────────────────────── 상태 ─────────────────────────── */
  function defaultState() {
    return {
      ver: '0.1', screen: 'title', scene: 'village', paused: false,
      hero: { form: 'general', lv: 28, hp: 120, maxHp: 120, mp: 30, maxMp: 30, atk: 24, def: 10 },
      x: 430, y: 238, dir: 'down', camY: 30,
      coins: 0, seals: [], roster: [], party: [null, null, null], guide: null,
      killLedger: [], bondLedger: [], branch: null, inheritSkill: null,
      memories: [], flags: {}, herbs: 3, exp: 0, sound: true, battlesWon: 0
    };
  }
  let state = defaultState();
  let lastSaveSnapshot = '';

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); lastSaveSnapshot = JSON.stringify(state); } catch (e) { /* 파일 모드 등 */ }
  }
  function autosave() { if (state.screen === 'field' || state.screen === 'battle' || state.screen === 'title') save(); }
  function loadSave() {
    try {
      const s = localStorage.getItem(SAVE_KEY);
      if (!s) return null;
      const o = JSON.parse(s);
      if (o && o.ver === '0.1' && o.hero && o.flags && o.flags.prologueDone) return o;
    } catch (e) { /* ignore */ }
    return null;
  }
  function encodeSave(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function decodeSave(str) {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(String(str).replace(/\s+/g, '')))));
      if (o && o.ver === '0.1' && o.hero && Array.isArray(o.roster)) return o;
    } catch (e) { /* invalid */ }
    return null;
  }
  function applyLoadedState(o) {
    const d = defaultState();
    state = Object.assign(d, o);
    state.hero = Object.assign(defaultState().hero, o.hero || {});
    state.party = (state.party && state.party.length === 3) ? state.party : [null, null, null];
    state.paused = false; state.modal = null;
    clampHero(); lastSaveSnapshot = JSON.stringify(state);
  }

  /* ─────────────────────────── 사운드(합성) ─────────────────────────── */
  const SFX = (function () {
    let ac = null;
    function ctx() {
      if (!state.sound) return null;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        return ac;
      } catch (e) { return null; }
    }
    function tone(f, dur, type, vol, slide, delay) {
      const c = ctx(); if (!c) return;
      try {
        const t = c.currentTime + (delay || 0);
        const o = c.createOscillator(), g = c.createGain();
        o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.04, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
      } catch (e) { /* ignore */ }
    }
    return {
      tap: () => tone(520, 0.06, 'square', 0.03),
      card: () => tone(700, 0.07, 'square', 0.035, 120),
      error: () => tone(160, 0.12, 'square', 0.045, -40),
      slash: () => { tone(260, 0.12, 'sawtooth', 0.045, -150); tone(700, 0.08, 'square', 0.03, 130, 0.02); },
      hit: () => { tone(150, 0.14, 'square', 0.06, -70); tone(90, 0.18, 'triangle', 0.06, -30, 0.01); },
      heal: () => { [520, 660, 784].forEach((f, i) => tone(f, 0.14, 'sine', 0.05, 0, i * 0.08)); },
      sense: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.36, 'sine', 0.045, 0, i * 0.07)); },
      seal: () => { [659, 880, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.055, 0, i * 0.09)); },
      recruit: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'square', 0.035, 0, i * 0.06)); },
      reinc: () => { tone(110, 0.9, 'sine', 0.055, 180); tone(220, 0.7, 'sine', 0.04, 220, 0.2); },
      flee: () => tone(300, 0.15, 'triangle', 0.045, -120)
    };
  })();

  /* ─────────────────────────── 캔버스 ─────────────────────────── */
  const cv = $('cv'), ctx = cv.getContext('2d');
  let DPR = 1;
  function resizeCanvas() {
    DPR = clamp(window.devicePixelRatio || 1, 1, 2.5);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  function fitStage() {
    const vp = $('viewport');
    const cs = getComputedStyle(vp);
    const aw = vp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = vp.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const s = Math.max(0.2, Math.min(aw / W, ah / H));
    $('stage').style.transform = 'scale(' + s + ')';
    window.__stageScale = s;
  }

  /* ─────────────────────────── UI 헬퍼 ─────────────────────────── */
  const uiCache = {};
  function setText(id, v) { v = String(v); if (uiCache[id] !== v) { uiCache[id] = v; const el = $(id); if (el) el.textContent = v; } }
  function setHTML(el, html) { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } }
  function showToast(msg, cls) {
    const w = $('toastWrap');
    const d = document.createElement('div');
    d.className = 'toast' + (cls ? ' ' + cls : '');
    d.textContent = msg;
    w.appendChild(d);
    while (w.children.length > 3) w.removeChild(w.firstChild);
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 2700);
  }
  let bannerTimer = null;
  function showBanner(msg, cls, ms) {
    const b = $('banner');
    b.textContent = msg; b.className = 'show' + (cls ? ' ' + cls : '');
    if (bannerTimer) clearTimeout(bannerTimer);
    if (ms !== 0) bannerTimer = setTimeout(() => { b.className = ''; }, ms || 2600);
  }
  function hideBanner() { const b = $('banner'); b.className = ''; if (bannerTimer) clearTimeout(bannerTimer); }
  function flashScreen(color) {
    const f = $('flash');
    f.style.background = color || '#fff';
    f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  }
  function fadeOut(cb) {
    const f = $('fade'); f.classList.add('on');
    setTimeout(() => { cb(); setTimeout(() => f.classList.remove('on'), 40); }, 330);
  }

  /* ─────────────────────────── 스탯 · 시너지 ─────────────────────────── */
  function getSynergy() {
    const counts = {};
    state.party.forEach((id) => { if (id && state.roster.includes(id)) counts[COMP[id].race] = (counts[COMP[id].race] || 0) + 1; });
    for (const race in counts) if (counts[race] >= 2) return Object.assign({ race, n: counts[race] }, DATA.SYNERGY[race]);
    return null;
  }
  function heroMaxHp() { const s = getSynergy(); return (s && s.race === '목령') ? Math.round(state.hero.maxHp * 1.12) : state.hero.maxHp; }
  function heroAtk() { const s = getSynergy(); return (s && s.race === '목령') ? Math.round(state.hero.atk * 1.10) : state.hero.atk; }
  function heroMaxMp() { return state.hero.maxMp; }
  function heroDef() { return state.hero.def; }
  function clampHero() {
    state.hero.hp = clamp(Math.round(state.hero.hp), 0, heroMaxHp());
    state.hero.mp = clamp(Math.round(state.hero.mp), 0, heroMaxMp());
  }

  /* ─────────────────────────── 필드 (탐험) ─────────────────────────── */
  const hist = [];
  const follower = { x: 430, y: 252, dir: 'down' };
  const input = { jx: 0, jy: 0, kx: 0, ky: 0 };
  let tSec = 0;
  let heroAtkT = 0, heroAtkKind = 'skill', senseFx = [], worldFx = [], grassDist = 0, transitionLock = false;
  let lastNearestEntity = null, lastNearestSense = null;

  function isWaterScene(scene, x, y) {
    if (x < 0 || x >= WW || y < 0 || y >= WH) return false;
    return !!MASKDATA[scene][(y | 0) * WW + (x | 0)];
  }
  function isWater(x, y) { return isWaterScene(state.scene, x, y); }
  function blockedAt(scene, x, y) {
    const M = MAPS[scene];
    if (x < 8 || x > WW - 8 || y < 14 || y > 404) return true;
    const blocks = M.blocks;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.t === 'rect') { if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; }
      else if (b.t === 'circle') { const dx = x - b.x, dy = y - b.y; if (dx * dx + dy * dy < b.r * b.r) return true; }
      else if (b.t === 'ellipse') { const dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry; if (dx * dx + dy * dy < 1) return true; }
    }
    const m = MASKDATA[scene];
    const chk = (px, py) => { if (px < 0 || px >= WW || py < 0 || py >= WH) return false; return !!m[(py | 0) * WW + (px | 0)]; };
    if (chk(x, y + 1) || chk(x - 5, y + 1) || chk(x + 5, y + 1) || chk(x, y - 3)) return true;
    return false;
  }

  function motherAtCampfire() {
    if (state.party[0] === 'yeonhwa' && state.roster.includes('yeonhwa')) return false;
    if (state.roster.includes('yeonhwa')) return true;
    return state.guide === 'yeonhwa' && !!state.party[0];
  }
  function followerInfo() {
    const leader = state.party[0];
    if (leader && state.roster.includes(leader) && COMP[leader].sprite) return { id: leader, sprite: COMP[leader].sprite, kind: 'party' };
    if (state.guide && COMP[state.guide] && COMP[state.guide].sprite) return { id: state.guide, sprite: COMP[state.guide].sprite, kind: 'guide' };
    return null;
  }
  function resetTrail() {
    hist.length = 0; hist.push({ x: state.x, y: state.y });
    const d = DIRV[state.dir] || DIRV.down;
    follower.x = state.x - d.x * 27; follower.y = state.y - d.y * 27; follower.dir = state.dir;
  }
  function pushTrail() {
    const last = hist[hist.length - 1];
    if (!last || Math.hypot(state.x - last.x, state.y - last.y) >= 4) {
      hist.push({ x: state.x, y: state.y });
      if (hist.length > 90) hist.shift();
    }
  }
  const DIRV = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  function trailTarget(dist) {
    let acc = 0, prev = { x: state.x, y: state.y };
    for (let i = hist.length - 1; i >= 0; i--) {
      const p = hist[i];
      const seg = Math.hypot(prev.x - p.x, prev.y - p.y);
      if (acc + seg >= dist) {
        const t = (dist - acc) / Math.max(0.001, seg);
        return { x: prev.x + (p.x - prev.x) * t, y: prev.y + (p.y - prev.y) * t };
      }
      acc += seg; prev = p;
    }
    const back = Math.max(0, dist - acc);
    const d = DIRV[state.dir] || DIRV.down;
    return { x: prev.x - d.x * back, y: prev.y - d.y * back };
  }
  function updateFollower(dt) {
    const fi = followerInfo();
    if (!fi) { const d = DIRV[state.dir] || DIRV.down; follower.x = state.x - d.x * 27; follower.y = state.y - d.y * 27; return; }
    const tgt = trailTarget(27);
    const k = 1 - Math.exp(-dt * 9);
    follower.x += (tgt.x - follower.x) * k;
    follower.y += (tgt.y - follower.y) * k;
    follower.dir = state.dir;
  }
  function moveHero(dx, dy) {
    const nx = state.x + dx;
    if (!blockedAt(state.scene, nx, state.y)) state.x = nx;
    const ny = state.y + dy;
    if (!blockedAt(state.scene, state.x, ny)) state.y = ny;
    let moved = false;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 0.01) { state.dir = dx < 0 ? 'left' : 'right'; moved = true; }
    else if (Math.abs(dy) > 0.01) { state.dir = dy < 0 ? 'up' : 'down'; moved = true; }
    if (moved) pushTrail();
    return moved;
  }
  function inRect(r, x, y) { return x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1; }

  function updateField(dt, t) {
    const M = MAPS[state.scene];
    const blocked = state.modal || dialog.active || transitionLock;
    let mx = input.jx + input.kx, my = input.jy + input.ky;
    const len = Math.hypot(mx, my);
    let movedDist = 0;
    if (!blocked && len > 0.05) {
      if (len > 1) { mx /= len; my /= len; }
      const sp = 108 * Math.min(1, len);
      const bx = state.x, by = state.y;
      moveHero(mx * sp * dt, my * sp * dt);
      movedDist = Math.hypot(state.x - bx, state.y - by);
      // 풀숲 야생 조우
      if (movedDist > 0 && M.grass && M.grass.length) {
        const inGrass = M.grass.some((g) => inRect(g, state.x, state.y));
        if (inGrass) {
          grassDist += movedDist;
          if (grassDist > 30) {
            grassDist = 0;
            if (Math.random() < 0.5) { startWildBattle(false); return; }
          }
        } else grassDist = Math.min(grassDist, 10);
      }
      // 출구
      for (const ex of M.exits) {
        if (inRect(ex, state.x, state.y) && !transitionLock) { doExit(ex); return; }
      }
    }
    updateFollower(dt);
    // 카메라
    const target = camTargetFor(state.y);
    state.camY += (target - state.camY) * Math.min(1, dt * 6);
    // 타이머
    if (heroAtkT > 0) heroAtkT = Math.max(0, heroAtkT - dt);
    // fx
    for (let i = senseFx.length - 1; i >= 0; i--) { senseFx[i].t += dt; if (senseFx[i].t > 1.5) senseFx.splice(i, 1); }
    // 주변 감지
    lastNearestEntity = nearestEntity();
    lastNearestSense = nearestSense();
    // 버튼 상태
    const okReady = !!lastNearestEntity || dialog.active;
    $('btnOk').classList.toggle('ready', okReady);
    const sb = $('btnSense');
    const senseSmall = sb.querySelector('small');
    if (lastNearestSense) { sb.classList.add('ready'); const used = lastNearestSense.seal && state.seals.includes(lastNearestSense.seal); sb.classList.toggle('used', !!used); if (senseSmall) { const tx = lastNearestSense.short || lastNearestSense.name; if (senseSmall.textContent !== tx) senseSmall.textContent = tx; } }
    else { sb.classList.remove('ready'); sb.classList.remove('used'); if (senseSmall && senseSmall.textContent !== '기억') senseSmall.textContent = '기억'; }
    const okSmall = $('btnOk').querySelector('small');
    if (okSmall) {
      const txt = dialog.active ? '다음' : (lastNearestEntity ? (lastNearestEntity.type === 'den' ? '조사' : '대화') : '대화');
      if (okSmall.textContent !== txt) okSmall.textContent = txt;
    }
  }
  function camTargetFor(y) { return clamp(y - 268, 0, CAM_MAX); }
  function doExit(ex) {
    transitionLock = true;
    SFX.tap();
    fadeOut(() => {
      state.scene = ex.to; state.x = ex.sx; state.y = ex.sy; state.dir = ex.to === 'field' ? 'right' : 'left';
      state.camY = camTargetFor(state.y);
      resetTrail(); senseFx = [];
      $('locChip').textContent = MAPS[ex.to].name;
      showToast(MAPS[ex.to].name);
      transitionLock = false;
      updateUI(); save();
    });
  }
  function nearestEntity() {
    const M = MAPS[state.scene];
    let best = null, bd = 1e9;
    for (const e of M.entities) {
      if (e.id === 'mother' && !motherAtCampfire()) continue;
      if (e.kind === 'comp' && state.party[0] === e.id && state.roster.includes(e.id)) continue;
      const d = Math.hypot(state.x - e.x, state.y - e.y);
      if (d < (e.r || 32) && d < bd) { bd = d; best = { type: 'entity', e }; }
    }
    if (state.scene === 'village' && state.guide === 'yeonhwa' && !state.roster.includes('yeonhwa') && !state.party[0]) {
      const d = Math.hypot(state.x - follower.x, state.y - follower.y);
      if (d < 44 && d < bd) { bd = d; best = { type: 'entity', e: { id: 'mother', kind: 'npc', name: '어머니', sprite: 'comp-yeonhwa', x: follower.x, y: follower.y, r: 44 } }; }
    }
    if (best) return best;
    for (const e of (M.density || [])) {
      const d = Math.hypot(state.x - e.x, state.y - e.y);
      if (d < (e.r || 30)) return { type: 'den', e, d };
    }
    return null;
  }
  function nearestSense() {
    const M = MAPS[state.scene];
    let best = null, bd = 1e9;
    for (const s of M.sense) {
      const d = Math.hypot(state.x - s.x, state.y - s.y);
      if (d < s.r && d < bd) { bd = d; best = s; }
    }
    return best;
  }

  /* ─────────────────────────── 대화 ─────────────────────────── */
  const dialog = { active: false, queue: [], idx: 0, onDone: null, speaker: '', portrait: null, tag: null, full: '', shown: 0, timer: null };
  function startDialog(opts) {
    dialog.active = true; dialog.queue = (opts.lines || []).slice(); dialog.idx = 0; dialog.onDone = opts.onDone || null;
    dialog.speaker = opts.speaker || ''; dialog.portrait = opts.portrait || null; dialog.tag = opts.tag || null;
    hideBanner();
    $('dialog').classList.remove('hidden');
    renderDialogLine();
  }
  function renderDialogLine() {
    const line = dialog.queue[dialog.idx] || '';
    const dlg = $('dialog');
    dlg.innerHTML =
      '<div class="dlg-head">' +
      (dialog.portrait ? '<div class="dlg-portrait"><img src="' + assetURL(dialog.portrait) + '" alt=""></div>' : '') +
      '<span class="dlg-speaker">' + esc(dialog.speaker) + '</span>' +
      (dialog.tag ? '<span class="dlg-tag">' + esc(dialog.tag) + '</span>' : '') +
      '</div><div class="dlg-text" id="dlgText"></div><div class="dlg-next">▼ 계속</div>';
    dialog.full = line; dialog.shown = 0; $('dlgText').textContent = '';
    clearInterval(dialog.timer);
    dialog.timer = setInterval(() => {
      dialog.shown += 2;
      const el = $('dlgText');
      if (el) el.textContent = dialog.full.slice(0, dialog.shown);
      if (dialog.shown >= dialog.full.length) clearInterval(dialog.timer);
    }, 22);
  }
  function advanceDialog() {
    if (!dialog.active) return;
    const el = $('dlgText');
    if (dialog.shown < dialog.full.length) {
      clearInterval(dialog.timer); dialog.shown = dialog.full.length;
      if (el) el.textContent = dialog.full;
      return;
    }
    dialog.idx++; SFX.tap();
    if (dialog.idx >= dialog.queue.length) {
      dialog.active = false; clearInterval(dialog.timer);
      $('dialog').classList.add('hidden');
      const cb = dialog.onDone; dialog.onDone = null;
      if (cb) cb();
    } else renderDialogLine();
  }

  /* ─────────────────────────── 상호작용 ─────────────────────────── */
  function onOkPressed() {
    if (dialog.active) { advanceDialog(); return; }
    if (state.screen !== 'field' || state.modal || transitionLock) return;
    const near = nearestEntity();
    if (!near) return;
    if (near.type === 'den') { SFX.tap(); startWildBattle(true); return; }
    const e = near.e;
    SFX.tap();
    if (e.id === 'mother') talkMother();
    else if (e.id === 'elder') talkElder();
    else talkCompanion(e);
  }
  function talkMother() {
    const owned = state.roster.includes('yeonhwa');
    const T = DATA.TALK.mother;
    if (!owned) {
      const lines = T.intro.slice();
      if (state.branch === 'kill') lines.splice(1, 0, '네 검이… 괜찮단다. 다음 생의 너를 위해, 내가 여기 있겠다.');
      else lines.splice(1, 0, '네가 검을 거두던 날, 나는 그 이름을 잊지 않기로 했다.');
      startDialog({
        speaker: '어머니 · 연화', portrait: 'assets/portraits/comp-yeonhwa.png', tag: state.branch === 'kill' ? '전생 인연' : '어머니', lines,
        onDone: () => {
          if (state.guide === 'yeonhwa') state.guide = null;
          const first = recruit('yeonhwa', { leader: true });
          startDialog({
            speaker: '어머니 · 연화', portrait: 'assets/portraits/comp-yeonhwa.png', tag: '전생 인연',
            lines: [T.join].concat(T.after), onDone: () => { save(); }
          });
        }
      });
    } else {
      startDialog({ speaker: '어머니 · 연화', portrait: 'assets/portraits/comp-yeonhwa.png', tag: '전생 인연', lines: T.after });
    }
  }
  function talkElder() {
    const T = DATA.TALK.elder;
    let lines;
    if (state.seals.length >= SEAL_TOTAL) lines = T.all;
    else if (state.seals.length > 0) {
      const left = MAPS.village.sense.filter((s) => s.seal && !state.seals.includes(s.seal)).map((s) => s.name).join(' · ');
      lines = [T.mid, '아직 읽지 못한 기억 — ' + left];
    } else lines = T.lens;
    startDialog({ speaker: '장로 · 그루', portrait: 'assets/portraits/npc-elder.png', tag: '목령의 장로', lines });
  }
  function talkCompanion(e) {
    const T = DATA.TALK[e.id]; const c = COMP[e.id];
    if (!T) return;
    if (!state.roster.includes(e.id)) {
      startDialog({
        speaker: c.name + ' · ' + c.role, portrait: c.portrait, tag: c.race, lines: T.intro.concat([T.join]),
        onDone: () => {
          recruit(e.id, { leader: !state.party[0] });
        }
      });
    } else {
      startDialog({ speaker: c.name + ' · ' + c.role, portrait: c.portrait, tag: c.grade, lines: [c.quote] });
    }
  }
  function recruit(id, opts) {
    opts = opts || {};
    const c = COMP[id]; if (!c) return false;
    const first = !state.roster.includes(id);
    if (first) state.roster.push(id);
    if (state.guide === id) state.guide = null;
    if (opts.leader || !state.party[0]) assignParty(id, 0, true);
    if (first) {
      SFX.recruit(); flashScreen('#ffe6a0');
      showToast('도감 등록 — ' + c.name + ' (' + state.roster.length + '/32)', 'gold');
      if (c.bond) setTimeout(() => showToast('[전생 인연] ' + c.name + ' — 전생에 만난 이름', 'gold'), 350);
    }
    clampHero(); updateUI(); save();
    return first;
  }
  function assignParty(id, slot, silent) {
    if (!state.roster.includes(id)) return;
    const cur = state.party.indexOf(id);
    if (cur === slot) return;
    if (cur >= 0) { state.party[cur] = state.party[slot]; }
    state.party[slot] = id;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (state.party[i] && state.party[i] === state.party[j]) state.party[j] = null;
    clampHero();
    if (!silent) { SFX.tap(); }
    updateUI();
  }
  function unassignParty(id) {
    for (let i = 0; i < 3; i++) if (state.party[i] === id) state.party[i] = null;
    clampHero(); SFX.tap(); updateUI();
  }

  function onSensePressed() {
    if (state.screen !== 'field' || state.modal || dialog.active || transitionLock) return;
    const s = nearestSense();
    if (!s) {
      SFX.tap();
      senseFx.push({ x: state.x, y: state.y, t: 0, color: '#7fd8c8', r0: 6, r1: 34, thin: true });
      showToast('주변에서 기억이 느껴지지 않는다 — 고목·장승·물가·모닥불 곁에서 눌러 보자');
      return;
    }
    doSense(s);
  }
  function doSense(s) {
    const mem = DATA.MEMORIES[s.id]; if (!mem) return;
    SFX.sense();
    senseFx.push({ x: s.x, y: s.y, t: 0, color: mem.color, r0: 14, r1: 118 });
    senseFx.push({ x: s.x, y: s.y, t: -0.22, color: '#ffe9a8', r0: 8, r1: 88 });
    senseFx.push({ x: s.x, y: s.y, t: -0.44, color: mem.color, r0: 4, r1: 56 });
    const isNew = !!(s.seal && !state.seals.includes(s.seal));
    const lines = isNew ? mem.lines.slice() : mem.lines.slice(0, -1).concat(['기억이 잔잔히 되살아난다.']);
    startDialog({
      speaker: mem.title + ' · ' + mem.sub, tag: '감각', portrait: null, lines,
      onDone: () => {
        if (isNew) {
          state.seals.push(s.seal); SFX.seal(); flashScreen('#ffd980');
          showToast('인장 획득 — 「' + s.seal + '」 (' + state.seals.length + '/4)', 'gold');
          if (state.seals.length >= SEAL_TOTAL) setTimeout(() => showToast('인장을 모두 모았다 — 장로에게 가 보자', 'gold'), 400);
        }
        if (!state.memories.includes(s.id)) state.memories.push(s.id);
        updateUI(); save();
      }
    });
  }

  /* ─────────────────────────── 필드 렌더 ─────────────────────────── */
  const reflCanvas = document.createElement('canvas'); reflCanvas.width = W; reflCanvas.height = H;
  const rctx = reflCanvas.getContext('2d');

  function spriteAt(key, frame, sx, sy, scale, yoff, flip) {
    const m = SM[key]; if (!m) return;
    const img = IMG[(frame === 'atk' && m.atk) ? m.atk : m.idle]; if (!img) return;
    const w = m.w * scale, h = m.h * scale;
    const dx = Math.round(sx - m.ax * scale), dy = Math.round(sy - m.ay * scale + (yoff || 0));
    if (flip) {
      ctx.save(); ctx.translate(Math.round(sx), 0); ctx.scale(-1, 1);
      ctx.drawImage(img, Math.round(-m.ax * scale), dy, w, h); ctx.restore();
    } else ctx.drawImage(img, dx, dy, w, h);
  }
  function drawShadow(x, y, r) {
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y - 1, r || 13, (r || 13) * 0.36, 0, 0, 6.283); ctx.fill(); ctx.restore();
  }
  function drawWaterSparkles(t, camY) {
    const pts = SPARK[state.scene] || [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const a = 0.18 + 0.4 * (0.5 + 0.5 * Math.sin(t * p.sp * 2.1 + p.ph));
      ctx.fillStyle = 'rgba(214,246,255,' + a.toFixed(3) + ')';
      const sz = p.big ? 2 : 1;
      ctx.fillRect(Math.round(p.x), Math.round(p.y - camY), sz, sz);
    }
  }
  function mirrorYFor(x, y) {
    for (let d = 2; d <= 84; d++) {
      const yy = Math.round(y + d);
      if (yy >= WH) break;
      if (isWater(x, yy) || isWater(x - 9, yy) || isWater(x + 9, yy)) return yy;
    }
    return -1;
  }
  function drawReflections(t, camY) {
    rctx.setTransform(1, 0, 0, 1, 0, 0);
    rctx.clearRect(0, 0, W, H);
    rctx.imageSmoothingEnabled = false;
    let any = false;
    const items = [];
    const M = MAPS[state.scene];
    for (const e of M.entities) {
      if (e.id === 'mother' && !motherAtCampfire()) continue;
      if (e.kind === 'comp' && state.party[0] === e.id && state.roster.includes(e.id)) continue;
      items.push({ x: e.x, y: e.y, key: e.sprite });
    }
    const fi = followerInfo();
    if (fi) items.push({ x: follower.x, y: follower.y, key: fi.sprite });
    items.push({ x: state.x, y: state.y, key: DATA.HERO[state.hero.form].sprite });
    for (const it of items) {
      const m = SM[it.key]; if (!m) continue;
      const img = IMG[m.idle]; if (!img) continue;
      const my = mirrorYFor(Math.round(it.x), Math.round(it.y));
      if (my < 0) continue;
      any = true;
      const sy = my - camY;
      const bands = 6, bh = m.ay / bands;
      rctx.save();
      rctx.globalAlpha = 0.74;
      for (let b = 0; b < bands; b++) {
        const sy1 = m.ay - b * bh, sy0 = m.ay - (b + 1) * bh;
        const wob = Math.sin(t * 2.6 + b * 0.95 + it.x * 0.06) * (0.8 + b * 0.55);
        const dy = sy + (m.ay - sy1);
        rctx.drawImage(img, 0, sy0, m.w, sy1 - sy0, Math.round(it.x - m.ax + wob), Math.round(dy), m.w, Math.ceil(sy1 - sy0));
      }
      rctx.restore();
    }
    if (!any) return;
    rctx.globalCompositeOperation = 'source-atop';
    rctx.fillStyle = 'rgba(70, 150, 192, 0.22)';
    rctx.fillRect(0, 0, W, H);
    rctx.globalCompositeOperation = 'destination-in';
    rctx.drawImage(MASKIMG[state.scene], 0, -Math.round(camY));
    rctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(reflCanvas, 0, 0);
  }
  function drawSenseFx(t, camY) {
    for (const f of senseFx) {
      if (f.t < 0) continue;
      const p = clamp(f.t / 1.25, 0, 1);
      const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - p, 2.2));
      const a = (1 - p) * (f.thin ? 0.5 : 0.9);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = f.color; ctx.globalAlpha = a;
      ctx.lineWidth = f.thin ? 2 : 3;
      ctx.beginPath(); ctx.ellipse(f.x, f.y - camY, r, r * 0.62, 0, 0, 6.283); ctx.stroke();
      if (!f.thin) {
        ctx.lineWidth = 1.5; ctx.globalAlpha = a * 0.7;
        ctx.beginPath(); ctx.ellipse(f.x, f.y - camY, r * 0.62, r * 0.38, 0, 0, 6.283); ctx.stroke();
        // 상승하는 빛기둥
        const bh = 68 * (1 - p * 0.5);
        const g = ctx.createLinearGradient(0, f.y - camY - bh, 0, f.y - camY + 6);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.45, f.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = (1 - p) * 0.42; ctx.fillStyle = g;
        ctx.fillRect(f.x - 13 * (1 - p * 0.4), f.y - camY - bh, 26 * (1 - p * 0.4), bh + 6);
        // 입자
        for (let k = 0; k < 7; k++) {
          const ang = k * 0.9 + f.t * 1.6;
          const rr = r * 0.75;
          const px = f.x + Math.cos(ang) * rr, py = f.y - camY - 12 - Math.sin(ang * 1.3) * rr * 0.45 - p * 26;
          ctx.globalAlpha = (1 - p) * 0.9; ctx.fillStyle = k % 2 ? '#fff2c4' : f.color;
          ctx.fillRect(Math.round(px), Math.round(py), 3, 3);
        }
      }
      ctx.restore();
    }
  }
  function bubble(x, y, text, color, hl) {
    ctx.save();
    ctx.font = '700 11px Galmuri11, sans-serif';
    const tw = Math.max(20, ctx.measureText(text).width + 12);
    const bx = Math.round(x - tw / 2), by = Math.round(y - 22 + Math.sin(tSec * 3 + x) * 1.6);
    ctx.fillStyle = 'rgba(10,15,28,0.92)'; ctx.strokeStyle = color || '#e2ac47'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by - 15, tw, 18, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 4, by + 3); ctx.lineTo(x, by + 8); ctx.lineTo(x + 4, by + 3); ctx.closePath(); ctx.fillStyle = 'rgba(10,15,28,0.92)'; ctx.fill();
    ctx.fillStyle = hl ? '#fff3c8' : (color || '#ffe2a6'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by - 5);
    ctx.restore();
  }
  function drawWorldFx(t, camY, dt) {
    // 촛불/반딧불 입자
    const M = MAPS[state.scene];
    const spots = state.scene === 'village'
      ? [[277, 200, '#ffb454', 10], [303, 62, '#ffd88a', 4], [388, 92, '#ffd88a', 4], [510, 44, '#ffd88a', 4], [430, 268, '#c7f4ff', 5], [560, 250, '#c7f4ff', 5], [96, 250, '#ffb454', 3], [660, 200, '#ffd88a', 4]]
      : [[205, 150, '#c7f4ff', 6], [348, 95, '#ffd88a', 4], [640, 250, '#c7f4ff', 4], [420, 280, '#ffd88a', 3], [140, 340, '#ffe08a', 5]];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < spots.length; s++) {
      const [sx, sy, col, n] = spots[s];
      for (let i = 0; i < n; i++) {
        const ph = s * 1.7 + i * 2.1;
        const rise = ((t * (0.18 + (i % 3) * 0.05) + i * 0.37 + s * 0.2) % 1);
        const px = sx + Math.sin(t * 0.9 + ph) * (8 + (i % 4) * 5) + (i - n / 2) * 4;
        const py = sy - rise * (state.scene === 'village' ? 42 : 24) + Math.cos(t * 1.3 + ph) * 3;
        ctx.globalAlpha = (1 - rise) * 0.75;
        ctx.fillStyle = col; ctx.fillRect(Math.round(px), Math.round(py - camY), 2, 2);
      }
    }
    ctx.restore();
  }
  function drawField(t, dt) {
    const M = MAPS[state.scene];
    const camY = state.camY;
    ctx.imageSmoothingEnabled = false;
    const bg = IMG[M.bg];
    if (bg) ctx.drawImage(bg, 0, -Math.round(camY), WW, WH);
    drawWaterSparkles(t, camY);
    drawReflections(t, camY);
    drawSenseFx(t, camY);

    const list = [];
    for (const e of M.entities) {
      if (e.id === 'mother' && !motherAtCampfire()) continue;
      if (e.kind === 'comp' && state.party[0] === e.id && state.roster.includes(e.id)) continue;
      list.push({ y: e.y, x: e.x, key: e.sprite, kind: e.kind, e });
    }
    const fi = followerInfo();
    if (fi) list.push({ y: follower.y, x: follower.x, key: fi.sprite, kind: 'follower' });
    list.push({ y: state.y, x: state.x, key: DATA.HERO[state.hero.form].sprite, kind: 'hero' });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) {
      const bob = Math.round(Math.sin(t * 2.6 + d.x * 0.07) * 0.9);
      drawShadow(d.x, d.y - camY, d.kind === 'hero' ? 13 : 12);
      let frame = 'idle', lunge = 0, yoff = bob;
      if (d.kind === 'hero') {
        if (heroAtkT > 0) { frame = 'atk'; lunge = (d.lungeX || 0); yoff = -2; }
        else if (state.dir === 'left') { /* flip */ }
      }
      if (d.kind === 'hero' && state.dir === 'left') {
        spriteAt(d.key, frame, Math.round(d.x + lunge), Math.round(d.y - camY), 1, yoff, true);
      } else {
        spriteAt(d.key, frame, Math.round(d.x + lunge), Math.round(d.y - camY), 1, yoff, false);
      }
    }
    // 영웅 스킬 궤적 (탐험)
    if (heroAtkT > 0) {
      const a = clamp(heroAtkT / 0.34, 0, 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = heroAtkKind === 'skill2' ? '#9bea8a' : '#ffd98a';
      ctx.globalAlpha = a * 0.9; ctx.lineWidth = 4;
      const cx = state.x + (state.dir === 'left' ? -22 : 22), cy = state.y - camY - 22;
      ctx.beginPath(); ctx.arc(cx, cy, 22 + (1 - a) * 14, -0.9 + (state.dir === 'left' ? Math.PI : 0), 0.9 + (state.dir === 'left' ? Math.PI : 0)); ctx.stroke();
      ctx.restore();
    }
    // 말풍선
    for (const d of list) {
      if (d.kind === 'hero') continue;
      if (d.kind === 'follower') {
        if (state.guide === 'yeonhwa' && !state.roster.includes('yeonhwa') && !state.party[0]) {
          const topYf = d.y - camY - (SM[d.key] ? (SM[d.key].ay - 4) : 40);
          bubble(d.x, topYf, '어머니', '#ffd98a', !!(lastNearestEntity && lastNearestEntity.e && lastNearestEntity.e.id === 'mother'));
        }
        continue;
      }
      const e = d.e;
      const topY = d.y - camY - (SM[d.key] ? (SM[d.key].ay - 4) : 40);
      if (e.id === 'mother') {
        bubble(d.x, topY, '어머니', '#ffd98a', lastNearestEntity && lastNearestEntity.e === e);
      } else if (e.id === 'elder') {
        bubble(d.x, topY, state.seals.length >= SEAL_TOTAL ? '장로 !' : '장로', '#e2ac47', lastNearestEntity && lastNearestEntity.e === e);
      } else if (!state.roster.includes(e.id)) {
        bubble(d.x, topY, e.name + ' !', '#8de8c8', lastNearestEntity && lastNearestEntity.e === e);
      }
    }
    // 감각 지점 표시 (가까울 때)
    if (lastNearestSense && !dialog.active) {
      const s = lastNearestSense;
      const pulse = 0.55 + 0.45 * Math.sin(t * 4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,224,140,' + (0.35 + pulse * 0.5) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(s.x, s.y - camY, 16 + pulse * 5, 8 + pulse * 3, 0, 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    // 미니맵 없음 — 대신 이동 안내(첫 진입 시)
    drawWorldFx(t, camY, dt);
    // 화면 가장자리 비네트
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,6,12,0.5)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  /* ─────────────────────────── 전투 ─────────────────────────── */
  const battle = {
    active: false, kind: 'wild', phase: 'idle', enemy: null, ehp: 0, emax: 0, hp: 0, mp: 0, maxHp: 0, maxMp: 0,
    turn: 1, broken: false, asked: false, heroAtkT: 0, enemyAtkT: 0, heroLunge: 0, enemyLunge: 0, shake: 0,
    floaters: [], fx: [], log: '', token: 0, allyBuff: 0, enemyStun: 0, inheritRevive: false, guard: 0, bg: null,
    over: false, compAtk: 0, flash: 0, startedAt: 0
  };
  function battleCompInfo() {
    if (battle.kind === 'prologue') return null;
    return followerInfo();
  }
  function heroSkillName(i) { return DATA.HERO[state.hero.form].skills[i].name; }

  function startPrologueBattle() {
    hideBanner();
    $('prologueCard').classList.add('hidden');
    state.screen = 'battle';
    battle.active = true; battle.kind = 'prologue';
    const e = DATA.ENEMIES.yeonhwa;
    battle.enemy = e; battle.ehp = e.hp; battle.emax = e.hp;
    const g = DATA.HERO.general;
    battle.hp = g.hp; battle.maxHp = g.hp; battle.mp = g.mp; battle.maxMp = g.mp;
    battle.turn = 1; battle.broken = false; battle.asked = false; battle.token++;
    battle.heroAtkT = battle.enemyAtkT = battle.heroLunge = battle.enemyLunge = battle.shake = battle.flash = 0;
    battle.floaters = []; battle.fx = []; battle.allyBuff = 0; battle.enemyStun = 0; battle.guard = 0; battle.over = false;
    battle.bg = 'assets/bg/battle_prologue.png'; battle.phase = 'player'; battle.log = '목령 전사 연화가 길을 막아섰다.';
    battle.startedAt = tSec;
    $('battleUI').classList.remove('hidden');
    $('battleTop').classList.remove('hidden');
    $('battleBottom').classList.remove('hidden');
    $('hud').classList.remove('hidden');
    $('topright').classList.add('hidden'); $('exploreBottom').classList.add('hidden'); $('joystick').classList.add('hidden'); $('actions').classList.add('hidden');
    $('battleMsg').classList.remove('hidden'); $('toastWrap').innerHTML = '';
    updateUI(); setEnemyUI(); renderBattleCmds(); updateBattleBars();
    SFX.card();
  }
  function startWildBattle(force) {
    if (battle.active || state.screen !== 'field' || dialog.active) return;
    SFX.card();
    state.screen = 'battle';
    battle.active = true; battle.kind = 'wild';
    const pool = ['boar', 'wisp'];
    const id = force ? (state.battlesWon % 2 === 0 ? 'boar' : 'wisp') : pool[ri(0, 1)];
    const base = DATA.ENEMIES[id];
    const scale = 1 + Math.min(0.6, state.battlesWon * 0.07);
    battle.enemy = Object.assign({}, base, { hp: Math.round(base.hp * scale), atk: Math.round(base.atk * (1 + Math.min(0.4, state.battlesWon * 0.04))) });
    battle.ehp = battle.enemy.hp; battle.emax = battle.enemy.hp;
    battle.maxHp = heroMaxHp(); battle.maxMp = heroMaxMp();
    battle.hp = clamp(state.hero.hp, 1, battle.maxHp); battle.mp = state.hero.mp;
    battle.turn = 1; battle.broken = false; battle.asked = false; battle.token++;
    battle.heroAtkT = battle.enemyAtkT = battle.heroLunge = battle.enemyLunge = battle.shake = battle.flash = 0;
    battle.floaters = []; battle.fx = []; battle.allyBuff = 0; battle.enemyStun = 0; battle.guard = 0; battle.over = false;
    battle.inheritRevive = false; battle.compAtk = 0;
    battle.bg = 'assets/bg/battle_field.png'; battle.phase = 'player';
    battle.log = josa(battle.enemy.name, '이', '가') + ' 튀어나왔다!';
    battle.startedAt = tSec;
    $('battleUI').classList.remove('hidden');
    $('battleTop').classList.remove('hidden');
    $('battleBottom').classList.remove('hidden');
    $('hud').classList.remove('hidden');
    $('topright').classList.add('hidden'); $('exploreBottom').classList.add('hidden'); $('joystick').classList.add('hidden'); $('actions').classList.add('hidden');
    $('battleMsg').classList.remove('hidden'); $('toastWrap').innerHTML = '';
    updateUI(); setEnemyUI(); renderBattleCmds(); updateBattleBars();
  }
  function setEnemyUI() {
    const e = battle.enemy;
    setText('enemyTitle', e.title); setText('enemyName', e.name); setText('enemyHpText', Math.max(0, battle.ehp) + ' / ' + battle.emax);
    $('enemyHpFill').style.width = clamp(battle.ehp / battle.emax * 100, 0, 100) + '%';
    const st = $('enemyState');
    if (battle.kind === 'prologue') {
      if (battle.broken) { st.textContent = '숨이 가빠졌다 — 이름을 물을 수 있다'; st.className = 'broken'; }
      else { st.textContent = '체력 ' + Math.round(battle.ehp / battle.emax * 100) + '% — 30% 이하가 되면 이름을 물을 수 있다'; st.className = ''; }
    } else st.textContent = battle.enemy.race === '야생' ? '야생의 기운' : '';
    setText('battleMsg', battle.log || '');
  }
  function updateBattleBars() {
    setText('bHpText', Math.max(0, battle.hp) + '/' + battle.maxHp);
    $('bHpFill').style.width = clamp(battle.hp / battle.maxHp * 100, 0, 100) + '%';
    setText('bMpText', battle.mp + '/' + battle.maxMp);
    $('bMpFill').style.width = clamp(battle.mp / Math.max(1, battle.maxMp) * 100, 0, 100) + '%';
    const heroName = battle.kind === 'prologue' ? '인간 대장군' : DATA.HERO.woodboy.name;
    setText('bAllyName', heroName + ' 레벨 ' + (battle.kind === 'prologue' ? 28 : state.hero.lv));
    const ci = battleCompInfo();
    setText('bCompName', ci ? ('동행 · ' + COMP[ci.id].name + (ci.kind === 'guide' ? ' (안내)' : '')) : (battle.kind === 'wild' ? '혼자' : ''));
    setEnemyUI();
  }
  function partySwapHint() {
    const ids = state.party.filter((id) => id && state.roster.includes(id) && COMP[id].sprite);
    if (ids.length <= 1) return '동료 없음';
    return ids.length + '명 교대';
  }
  function renderBattleCmds() {
    const el = $('battleCmds'); let html = '';
    if (battle.kind === 'prologue') {
      const locked = battle.broken;
      html += '<button class="bbtn' + (locked ? ' locked' : '') + '" data-bcmd="attack">베기<small>대검</small></button>';
      html += '<button class="bbtn' + (locked || battle.mp < 6 ? ' locked' : '') + '" data-bcmd="heavy">강타<small>기력 6</small></button>';
      html += '<button class="bbtn' + (locked ? ' locked' : '') + '" data-bcmd="charge">기합<small>기력 회복</small></button>';
      html += '<button class="bbtn ask' + (battle.broken ? ' ready' : ' locked') + '" data-bcmd="ask">이름 묻기<small>' + (battle.broken ? '지금 묻는다' : '체력 30% 이하') + '</small></button>';
    } else {
      const inh = state.inheritSkill ? INH[state.inheritSkill] : null;
      html += '<button class="bbtn" data-bcmd="attack">공격<small>' + esc(heroSkillName(0)) + '</small></button>';
      html += '<button class="bbtn' + (battle.mp < 6 ? ' locked' : '') + '" data-bcmd="heavy">강타<small>기력 6</small></button>';
      if (inh) html += '<button class="bbtn' + (battle.mp < inh.mp ? ' locked' : '') + '" data-bcmd="inherit">' + esc(inh.name.replace('전생 · ', '전생 ')) + '<small>' + (inh.mp ? '기력 ' + inh.mp : '기력 0') + '</small></button>';
      html += '<button class="bbtn" data-bcmd="swap">교대<small>' + esc(partySwapHint()) + '</small></button>';
      html += '<button class="bbtn' + (state.herbs <= 0 ? ' locked' : '') + '" data-bcmd="item">약초<small>' + state.herbs + '개</small></button>';
      html += '<button class="bbtn" data-bcmd="flee">도망<small>숲길로</small></button>';
    }
    el.innerHTML = html;
    Array.prototype.forEach.call(el.querySelectorAll('button'), (b) => {
      b.addEventListener('click', () => onBattleCmd(b.dataset.bcmd));
    });
  }
  function floater(text, x, y, color, big) { battle.floaters.push({ text, x, y, t: 0, color: color || '#fff', big: !!big }); }

  function onBattleCmd(cmd) {
    if (!battle.active || battle.phase !== 'player') return;
    if (battle.kind === 'prologue' && battle.broken && cmd !== 'ask') { SFX.error(); showToast('쓰러뜨리기 전에 — 이름을 물어야 한다'); return; }
    if (battle.kind === 'prologue' && cmd === 'ask' && !battle.broken) { SFX.error(); showToast('적의 숨이 가빠져야 이름을 물을 수 있다 — 체력 30% 이하'); return; }
    if (cmd === 'ask') { openNameAsk(); return; }
    if (cmd === 'heavy' && battle.mp < 6) { SFX.error(); showToast('기력이 부족하다'); return; }
    if (cmd === 'item' && state.herbs <= 0) { SFX.error(); showToast('약초가 없다'); return; }
    if (cmd === 'inherit' && state.inheritSkill && battle.mp < INH[state.inheritSkill].mp) { SFX.error(); showToast('기력이 부족하다'); return; }
    if (cmd === 'swap' && partySwapHint() === '동료 없음') { SFX.error(); showToast('교대할 동료가 없다'); return; }
    SFX.tap();
    runPlayerTurn(cmd);
  }

  async function runPlayerTurn(cmd) {
    battle.phase = 'anim';
    const tk = ++battle.token;
    const atk = battle.kind === 'prologue' ? DATA.HERO.general.atk : heroAtk();
    let dmg = 0, label = '';
    if (cmd === 'swap') {
      const order = state.party.map((id, i) => ({ id, i })).filter((x) => x.id && state.roster.includes(x.id) && COMP[x.id].sprite).map((x) => x.id);
      const cur = order.indexOf(state.party[0]);
      const next = order[(cur + 1) % order.length];
      if (next && next !== state.party[0]) {
        const prev = state.party[0];
        assignParty(next, 0, true);
        state.party[order.indexOf(prev)] = prev;
        battle.maxHp = heroMaxHp(); battle.maxMp = heroMaxMp();
        battle.hp = Math.min(battle.hp, battle.maxHp);
        battle.log = '교대 — ' + josa(COMP[next].name, '이', '가') + ' 앞에 섰다!';
        updateBattleBars(); renderBattleCmds(); SFX.card();
        await sleep(520); if (tk !== battle.token) return;
      }
      await companionAction(tk);
      if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    if (cmd === 'item') {
      state.herbs--; const heal = Math.round(battle.maxHp * 0.3);
      battle.hp = Math.min(battle.maxHp, battle.hp + heal);
      battle.log = '약초를 사용했다 — 체력 +' + heal; floater('+' + heal, 590, 190, '#8de8a0', true); SFX.heal();
      updateBattleBars(); renderBattleCmds();
      await sleep(620); if (tk !== battle.token) return;
      await companionAction(tk); if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    if (cmd === 'flee') {
      battle.log = '재빨리 몸을 돌렸다…'; setEnemyUI(); SFX.flee();
      await sleep(500); if (tk !== battle.token) return;
      if (Math.random() < 0.8) { showToast('무사히 빠져나왔다'); endBattle(false); return; }
      battle.log = '도망치지 못했다!'; setEnemyUI(); await sleep(400); if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    if (cmd === 'charge') {
      const gain = 9; battle.mp = Math.min(battle.maxMp, battle.mp + gain); battle.guard = 5;
      battle.log = '기합 — 숨을 고르고 기력을 +' + gain + ' (다음 피해 -5)'; floater('기력 +' + gain, 590, 180, '#8fc4ff');
      SFX.card(); updateBattleBars();
      await sleep(560); if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    // 공격 계열
    let mult = 1; let color = '#ffd98a';
    const syn = getSynergy();
    const firstTurn = battle.turn === 1;
    if (cmd === 'attack') { dmg = ri(atk * 0.85, atk * 1.15); label = heroSkillName(0); }
    else if (cmd === 'heavy') { battle.mp -= 6; dmg = ri(atk * 1.35, atk * 1.6); label = '강타'; color = '#ffb46a'; updateBattleBars(); }
    else if (cmd === 'inherit') {
      const inh = INH[state.inheritSkill];
      battle.mp -= inh.mp; updateBattleBars(); renderBattleCmds();
      if (state.inheritSkill === 'issum') { dmg = ri(atk * 1.5, 1.62 * atk); label = '전생 · 일섬'; color = '#ff9c86'; }
      else if (state.inheritSkill === 'name') {
        dmg = ri(atk * 0.65, atk * 0.85); label = '전생 · 이름읽기'; color = '#9fd8ff';
        battle.enemyStun = 1; battle.allyBuff = 1; battle.log = '이름과 약점을 읽었다 — 적이 움츠러든다 (다음 공격 130%)'; setEnemyUI();
      } else if (state.inheritSkill === 'giback') {
        const heal = Math.round(battle.maxHp * 0.4); battle.hp = Math.min(battle.maxHp, battle.hp + heal);
        battle.log = '불굴의 기백 — 체력 +' + heal; floater('+' + heal, 590, 180, '#ffd98a', true); SFX.heal(); updateBattleBars();
        await sleep(700); if (tk !== battle.token) return;
        await companionAction(tk); if (tk !== battle.token) return;
        await enemyTurn(tk); if (tk !== battle.token) return;
        finishTurn(); return;
      }
    }
    // 첫 공격 · 시너지 치명타
    let crit = Math.random() < (firstTurn && syn && syn.race === '무영' ? 0.32 : 0.10);
    if (crit) dmg = Math.round(dmg * 1.6);
    if (battle.allyBuff > 0 && cmd !== 'inherit') { dmg = Math.round(dmg * 1.3); battle.allyBuff--; }
    if (state.inheritSkill === 'issum' && cmd === 'inherit' && Math.random() < 0.3) dmg = Math.round(dmg * 1.27);
    // 연출
    battle.heroAtkT = 0.42; battle.heroLunge = 1; SFX.slash();
    battle.log = label + '!'; setEnemyUI();
    await sleep(230); if (tk !== battle.token) return;
    battle.heroAtkT = 0; battle.heroLunge = 0;
    // 피해 적용
    if (battle.kind === 'prologue') {
      battle.ehp = Math.max(1, battle.ehp - dmg);
      if (battle.ehp <= Math.floor(battle.emax * 0.3)) battle.broken = true;
    } else battle.ehp = Math.max(0, battle.ehp - dmg);
    battle.shake = 1; battle.flash = 1; SFX.hit();
    floater((crit ? '치명 ' : '') + dmg, 300, 190, crit ? '#ffe36a' : '#ff8d7a', crit || cmd !== 'attack');
    updateBattleBars(); renderBattleCmds();
    await sleep(520); if (tk !== battle.token) return;
    if (battle.kind === 'prologue' && battle.broken && battle.ehp > 0) {
      battle.log = '';
      setEnemyUI(); renderBattleCmds();
      SFX.card();
      battle.phase = 'player';
      return;
    }
    if (battle.ehp <= 0) { return winBattle(tk); }
    await companionAction(tk); if (tk !== battle.token) return;
    await enemyTurn(tk); if (tk !== battle.token) return;
    finishTurn();
  }
  async function companionAction(tk) {
    const ci = battleCompInfo();
    if (!ci) return;
    const c = COMP[ci.id];
    if (!c || !c.sprite) return;
    battle.compAtk = 1; battle.log = c.name + '의 공격!'; setEnemyUI(); SFX.slash();
    await sleep(240); if (tk !== battle.token) return;
    battle.compAtk = 0;
    let dmg = Math.round(c.atk * rnd(0.85, 1.15));
    if (battle.kind !== 'prologue') { battle.ehp = Math.max(0, battle.ehp - dmg); }
    floater(String(dmg), 340, 210, '#a8e6ff');
    battle.shake = 0.6; SFX.hit(); updateBattleBars();
    await sleep(420); if (tk !== battle.token) return;
    if (battle.kind !== 'prologue' && battle.ehp <= 0) { return winBattle(tk); }
  }
  async function enemyTurn(tk) {
    battle.phase = 'anim';
    if (battle.enemyStun > 0) {
      battle.enemyStun--; battle.log = battle.enemy.name + ' — 움츠러들어 움직이지 못한다!'; setEnemyUI();
      await sleep(620); return;
    }
    battle.enemyAtkT = 0.42; battle.enemyLunge = 1;
    battle.log = battle.enemy.name + '의 ' + battle.enemy.moves[ri(0, battle.enemy.moves.length - 1)] + '!'; setEnemyUI(); SFX.slash();
    await sleep(240); if (tk !== battle.token) return;
    battle.enemyAtkT = 0; battle.enemyLunge = 0;
    let dmg = Math.max(2, ri(battle.enemy.atk * 0.8, battle.enemy.atk * 1.25) - Math.floor((battle.kind === 'prologue' ? DATA.HERO.general.def : heroDef()) * 0.35) - (battle.guard || 0));
    battle.guard = 0;
    battle.hp = Math.max(0, battle.hp - dmg);
    battle.shake = 1; battle.flash = 1; SFX.hit();
    floater('-' + dmg, 590, 200, '#ff7a6a', true);
    updateBattleBars(); renderBattleCmds();
    await sleep(500); if (tk !== battle.token) return;
    if (battle.hp <= 0) {
      if (battle.kind === 'wild' && state.inheritSkill === 'giback' && !battle.inheritRevive) {
        battle.inheritRevive = true;
        battle.hp = Math.round(battle.maxHp * 0.4);
        battle.log = '불굴의 기백 — 쓰러지려는 순간 다시 일어섰다!'; floater('불굴!', 590, 170, '#ffe36a', true);
        SFX.heal(); updateBattleBars();
        await sleep(760); if (tk !== battle.token) return;
        return;
      }
      return loseBattle(tk);
    }
  }
  function finishTurn() {
    battle.turn++;
    battle.phase = 'player';
    updateBattleBars(); renderBattleCmds();
  }
  async function winBattle(tk) {
    if (battle.phase === 'over') return;
    battle.phase = 'over'; battle.over = true;
    const syn = getSynergy();
    let coins = battle.enemy.coins || 5;
    if (syn && syn.race === '인간') coins = Math.round(coins * 1.3);
    battle.log = josa(battle.enemy.name, '을', '를') + ' 물리쳤다! 엽전 +' + coins; setEnemyUI();
    battle.ehp = 0; updateBattleBars(); SFX.recruit(); flashScreen('#ffe6a0');
    await sleep(820); if (tk !== battle.token) return;
    state.coins += coins; state.battlesWon++;
    state.hero.hp = Math.max(1, battle.hp); state.hero.mp = battle.mp;
    state.exp += 35;
    const lvUp = checkLevelUp();
    save();
    endBattle(true);
    showToast('전투 승리! 엽전 +' + coins + (lvUp ? ' · 레벨 ' + state.hero.lv : ''));
    if (lvUp) showBanner('레벨 상승 — 레벨 ' + state.hero.lv + '!', 'pulse', 2400);
  }
  async function loseBattle(tk) {
    battle.phase = 'over'; battle.over = true;
    battle.log = '쓰러졌다… 그러나 환생은 계속된다.'; setEnemyUI();
    await sleep(1000); if (tk !== battle.token) return;
    state.hero.hp = Math.round(heroMaxHp() * 0.5); state.coins = Math.max(0, state.coins - 3);
    endBattle(false);
    fadeOut(() => {
      state.scene = 'village'; state.x = MAPS.village.heroSpawn[0]; state.y = MAPS.village.heroSpawn[1]; state.dir = 'down';
      state.camY = camTargetFor(state.y); resetTrail(); syncFieldUI();
    });
    showToast('정신을 차려 보니 — 황혼의 목령 마을. 엽전 -3');
  }
  function checkLevelUp() {
    let up = false;
    while (true) {
      const need = 60 + (state.hero.lv - 1) * 40;
      if (state.exp >= need) {
        state.exp -= need; state.hero.lv++; state.hero.maxHp += 8; state.hero.atk += 2; state.hero.maxMp += 2;
        state.hero.hp = heroMaxHp(); state.hero.mp = heroMaxMp(); up = true;
      } else break;
    }
    return up;
  }
  function endBattle(reward) {
    battle.token++;
    battle.active = false; battle.phase = 'idle';
    $('battleUI').classList.add('hidden'); $('nameAsk').classList.add('hidden');
    state.screen = 'field';
    syncFieldUI();
    updateUI(); save();
  }
  function syncFieldUI() {
    $('hud').classList.remove('hidden');
    $('topright').classList.remove('hidden');
    $('exploreBottom').classList.remove('hidden');
    $('joystick').classList.remove('hidden');
    $('actions').classList.remove('hidden');
    $('locChip').textContent = MAPS[state.scene].name;
    state.camY = camTargetFor(state.y);
    updateUI();
  }

  function updateBattle(dt) {
    battle.shake = Math.max(0, battle.shake - dt * 3.2);
    battle.flash = Math.max(0, battle.flash - dt * 4.5);
    if (battle.heroAtkT > 0) battle.heroAtkT = Math.max(0, battle.heroAtkT - dt);
    if (battle.enemyAtkT > 0) battle.enemyAtkT = Math.max(0, battle.enemyAtkT - dt);
    for (let i = battle.floaters.length - 1; i >= 0; i--) { battle.floaters[i].t += dt; if (battle.floaters[i].t > 1.15) battle.floaters.splice(i, 1); }
    for (let i = senseFx.length - 1; i >= 0; i--) { senseFx[i].t += dt; if (senseFx[i].t > 1.5) senseFx.splice(i, 1); }
  }
  function drawBattle(t) {
    const bg = IMG[battle.bg];
    ctx.imageSmoothingEnabled = false;
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    if (!battle.enemy) return;
    const sh = battle.shake;
    const ox = sh > 0 ? Math.round((Math.random() - 0.5) * 9 * sh) : 0;
    const oy = sh > 0 ? Math.round((Math.random() - 0.5) * 6 * sh) : 0;
    ctx.save(); ctx.translate(ox, oy);

    // 어둠 그라데이션 (하단 UI 가독)
    const g = ctx.createLinearGradient(0, H - 130, 0, H); g.addColorStop(0, 'rgba(4,6,12,0)'); g.addColorStop(1, 'rgba(4,6,12,0.62)');
    ctx.fillStyle = g; ctx.fillRect(-10, H - 130, W + 20, 140);

    // 적
    const e = battle.enemy;
    const ebig = 2.2;
    const elunge = battle.enemyLunge > 0 ? 0.42 : 0;
    const ex = 286 + (battle.enemyAtkT > 0 ? (1 - battle.enemyAtkT / 0.42) * 46 : 0) - (battle.enemyAtkT > 0 && battle.enemyAtkT < 0.2 ? (0.2 - battle.enemyAtkT) / 0.2 * 46 : 0);
    const ey = 306 + Math.sin(t * 2.1) * 2;
    drawShadow(ex, 307, 48);
    // 저체력 붉은 오라 (프롤로그)
    if (battle.kind === 'prologue' && battle.broken) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(ex, 250, 10, ex, 250, 120);
      rg.addColorStop(0, 'rgba(255,90,60,' + (0.16 + 0.08 * Math.sin(t * 5)) + ')'); rg.addColorStop(1, 'rgba(255,90,60,0)');
      ctx.fillStyle = rg; ctx.fillRect(ex - 130, 120, 260, 260); ctx.restore();
    }
    spriteAt(e.sprite, battle.enemyAtkT > 0 ? 'atk' : 'idle', Math.round(ex), Math.round(ey), ebig, 0);

    // 아군 (주인공)
    const heroKey = DATA.HERO[state.hero.form].sprite;
    const hx = 586 - (battle.heroAtkT > 0 ? Math.sin(clamp(battle.heroAtkT / 0.42, 0, 1) * Math.PI) * 54 : 0);
    const hy = 318 + Math.sin(t * 2.4 + 1) * 1.5;
    drawShadow(hx, 319, 44);
    spriteAt(heroKey, battle.heroAtkT > 0 ? 'atk' : 'idle', Math.round(hx), Math.round(hy), 2.0, 0);

    // 동행 (선발 동료)
    const ci = battleCompInfo();
    if (ci) {
      const cx = 676 + (battle.compAtk ? Math.sin(clamp(1 - battle.compAtk, 0, 1) * Math.PI) * -18 : 0) + Math.sin(t * 2.2) * 2;
      drawShadow(cx, 327, 32);
      spriteAt(ci.sprite, battle.compAtk ? 'atk' : 'idle', Math.round(cx), 328, 1.7, 0);
      ctx.save(); ctx.font = '700 10px Galmuri11, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#d7ecff';
      ctx.strokeStyle = '#050812'; ctx.lineWidth = 3; ctx.strokeText(COMP[ci.id].name, cx, 342); ctx.fillText(COMP[ci.id].name, cx, 342);
      ctx.restore();
    }

    // 베기 궤적
    for (const f of battle.floaters) {
      if (battle.heroAtkT > 0 && f === battle.floaters[battle.floaters.length - 1]) { /* noop */ }
    }
    const slashA = battle.heroAtkT > 0 ? clamp(battle.heroAtkT / 0.42, 0, 1) : 0;
    if (slashA > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const col = state.inheritSkill === 'issum' && battle.kind === 'wild' ? '#ff9c86' : (state.hero.form === 'general' ? '#ffd6a0' : '#a8f09a');
      ctx.strokeStyle = col; ctx.globalAlpha = slashA * 0.95; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(330, 240, 62 + (1 - slashA) * 24, -1.15, 1.05); ctx.stroke();
      ctx.globalAlpha = slashA * 0.5; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(330, 240, 48 + (1 - slashA) * 24, -1.0, 0.95); ctx.stroke();
      ctx.restore();
    }
    if (battle.enemyAtkT > 0) {
      const a = clamp(battle.enemyAtkT / 0.42, 0, 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#ff8a6a'; ctx.globalAlpha = a * 0.9; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(520, 250, 56 + (1 - a) * 22, -1.1, 1.0); ctx.stroke();
      ctx.restore();
    }
    // 피해 숫자
    for (const f of battle.floaters) {
      const p = clamp(f.t / 1.15, 0, 1);
      const fy = f.y - 36 * (1 - Math.pow(1 - p, 2)) - p * 10;
      const alpha = p < 0.75 ? 1 : (1 - (p - 0.75) / 0.25);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = (f.big ? '700 24px' : '700 18px') + ' Galmuri14, Galmuri11, sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(8,10,20,0.95)';
      ctx.strokeText(f.text, f.x, fy); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, fy);
      ctx.restore();
    }
    ctx.restore();
    // 피격 붉은 플래시
    if (battle.flash > 0) {
      ctx.save(); ctx.globalAlpha = battle.flash * 0.22; ctx.fillStyle = battle.hp > 0 ? '#ff5a3c' : '#fff';
      ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    // 상단·하단 가독용 스크림
    const tg = ctx.createLinearGradient(0, 0, 0, 80); tg.addColorStop(0, 'rgba(4,6,12,0.55)'); tg.addColorStop(1, 'rgba(4,6,12,0)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 80);
  }

  /* ── 이름 묻기 ── */
  function openNameAsk() {
    battle.phase = 'ask'; SFX.card();
    $('battleTop').classList.add('hidden'); $('battleBottom').classList.add('hidden'); $('battleMsg').classList.add('hidden'); hideBanner();
    $('battleCmds').innerHTML = '';
    const e = battle.enemy;
    const pct = Math.round(battle.ehp / battle.emax * 100);
    $('nameAsk').innerHTML =
      '<div class="ask-card panel">' +
      '<div class="ask-head"><span class="ask-kicker">이름을 묻다</span><span class="ask-race">' + esc(e.title) + ' · 체력 ' + battle.ehp + ' / ' + battle.emax + ' (' + pct + '%)</span></div>' +
      '<div class="ask-nameline"><span class="ask-name">' + esc(e.name) + '</span><span class="ask-sub">' + esc(e.race) + ' · 네 검이 닿기 직전의 적</span></div>' +
      '<div class="ask-rule"></div>' +
      '<div class="ask-story">마을 아이들을 숨기러 홀로 남았던 목령의 어머니.</div>' +
      '<div class="ask-quote">“아이들아, 아직 숨 쉬고 있단다.”</div>' +
      '<div class="ask-note">이름을 새기면 베게 되고, 이름을 기억하면 인연이 된다.<br>다음 생은 — 그 이름 위에 시작된다.</div>' +
      '<div class="ask-btns">' +
      '<button class="abtn kill" id="askKill">베어버리기<small>전생 기록에 이름을 새긴다</small></button>' +
      '<button class="abtn spare" id="askSpare">살려보내기<small>인연으로 이름을 기억한다</small></button>' +
      '</div></div>';
    $('nameAsk').classList.remove('hidden');
    $('askKill').addEventListener('click', () => chooseNameAsk('kill'));
    $('askSpare').addEventListener('click', () => chooseNameAsk('spare'));
  }
  function chooseNameAsk(kind) {
    if (battle.phase !== 'ask') return;
    battle.phase = 'anim'; battle.token++;
    battle.active = false;
    $('nameAsk').classList.add('hidden'); $('battleUI').classList.add('hidden');
    bounceBanner();
    if (kind === 'kill') {
      state.branch = 'kill';
      state.killLedger.push({ id: 'yeonhwa', name: '연화', race: '목령', place: '황혼의 목령 마을', role: '목령 전사' });
      SFX.hit(); flashScreen('#b3202a');
      startDialog({
        speaker: '전장', tag: '베어버리기', lines: ['대장군의 검이 내려졌다. 붉은 낙엽이 흩날렸다.', '「…아이들아.」 — 목령 · 연화, 마지막 숨이 멎었다.', '이름을 새기며, 인간 대장군의 전생이 막을 내린다.'],
        onDone: () => startReincarnation('kill')
      });
    } else {
      state.branch = 'spare';
      state.bondLedger.push({ id: 'yeonhwa', name: '연화', race: '목령', place: '황혼의 목령 마을', role: '목령 전사' });
      SFX.heal(); flashScreen('#ffe6a0');
      startDialog({
        speaker: '연화', portrait: 'assets/portraits/comp-yeonhwa.png', tag: '살려보내기', lines: ['…왜 검을 거두었나. 나는 너의 적인데.', '대장군은 아무 말 없이 검을 내렸다. 그 이름을, 처음으로 기억하며.', '그 순간 — 천 년 만에 멈춘 환생의 길이, 대장군의 운명을 삼켰다.'],
        onDone: () => startReincarnation('spare')
      });
    }
  }
  function bounceBanner() { hideBanner(); }

  /* ─────────────────────────── 환생 시퀀스 (15초) ─────────────────────────── */
  const reinc = { active: false, t0: 0, stage: 0, chosen: null, chosenAt: 0, auto: false, finishAt: 0, startedAt: 0 };
  let reCanvas = null, reCtx = null, reDots = [];
  function startReincarnation(branch) {
    state.screen = 'reincarnation';
    hideBanner(); $('dialog').classList.add('hidden'); dialog.active = false; clearInterval(dialog.timer);
    $('hud').classList.add('hidden'); $('topright').classList.add('hidden'); $('exploreBottom').classList.add('hidden');
    $('joystick').classList.add('hidden'); $('actions').classList.add('hidden'); $('battleUI').classList.add('hidden');
    const el = $('reincarnation'); el.classList.remove('hidden');
    el.innerHTML = '<canvas id="reCanvas" width="844" height="390"></canvas><div id="reStage"></div>';
    reCanvas = $('reCanvas'); reCtx = reCanvas.getContext('2d');
    reDots = [];
    for (let i = 0; i < 70; i++) reDots.push({ x: Math.random() * W, y: Math.random() * H, sp: 0.15 + Math.random() * 0.5, r: 1 + Math.random() * 2.2, ph: Math.random() * 6.28, gold: Math.random() < 0.7 });
    reinc.active = true; reinc.t0 = tSec; reinc.stage = 0; reinc.chosen = null; reinc.chosenAt = 0; reinc.auto = false; reinc.finishAt = 0;
    SFX.reinc();
    setReincStage(1);
  }
  function setReincStage(n) {
    reinc.stage = n;
    const host = $('reStage'); if (!host) return;
    const b = state.branch;
    if (n === 1) {
      host.innerHTML = '<div class="re-stage"><div class="re-void-line">…숨이 멎었다</div><div class="re-void-line small">끊어진 환생의 길이, 그대의 영혼을 부른다</div></div>';
      SFX.reinc();
    } else if (n === 2) {
      SFX.card();
      const bigLabel = b === 'kill' ? '마지막으로 베었던 이름' : '마지막으로 이름을 기억한 자';
      const row2 = b === 'kill' ? ['칼에 베인 이', '목령 · 연화'] : ['살려둔 이', '목령 · 연화'];
      host.innerHTML =
        '<div class="re-stage"><div class="re-card panel">' +
        '<div class="re-kicker">전생 기록 <span>인간 제국 · 대장군</span></div>' +
        '<div class="re-who">인간 대장군 <small>전생의 종족 · 인간</small></div>' +
        '<div class="re-rule"></div>' +
        '<div class="re-biglabel">' + bigLabel + '</div>' +
        '<div class="re-bigname"><span class="race">목령</span>연화</div>' +
        '<div class="re-rows">' +
        '<div class="re-row"><i>종족</i><b>인간 대장군</b></div>' +
        '<div class="re-row"><i>' + row2[0] + '</i><b>' + row2[1] + '</b></div>' +
        '<div class="re-row"><i>다음 생</i><b>목령의 아이</b></div>' +
        '<div class="re-row"><i>계승 방식</i><b>순수 보너스</b></div>' +
        '</div>' +
        '<div class="re-quote">“다음 생에는, 나를 죽여라.”</div>' +
        '</div></div>';
    } else if (n === 3) {
      SFX.card();
      let cards = '';
      DATA.INHERIT.forEach((sk) => {
        cards += '<button class="re-skill" data-inh="' + sk.id + '">' +
          '<div class="sk-top"><div class="sk-glyph">' + sk.glyph + '</div><div><div class="sk-name">' + sk.name + '</div><span class="sk-tag">순수 보너스 · 죄악 없음</span></div></div>' +
          '<div class="sk-desc">' + sk.desc + '</div>' +
          '<div class="sk-detail">' + sk.detail + (sk.mp ? ' · 기력 ' + sk.mp : ' · 기력 0') + '</div></button>';
      });
      host.innerHTML =
        '<div class="re-stage"><div class="re-inherit-head"><div class="re-inherit-title">전생 스킬 계승 — 하나를 고른다</div>' +
        '<div class="re-inherit-sub">전생의 기술 하나만이 다음 생에 남는다 · 순수 보너스(죄악 없음)</div></div>' +
        '<div class="re-cards">' + cards + '</div>' +
        '<div class="re-timer"><span>남은 시간</span><b id="reTimerNum">5</b></div></div>';
      Array.prototype.forEach.call(host.querySelectorAll('[data-inh]'), (btn) => btn.addEventListener('click', () => reincChoose(btn.dataset.inh)));
    } else if (n === 4) {
      const sk = INH[reinc.chosen];
      SFX.heal();
      host.innerHTML =
        '<div class="re-stage re-wake">' +
        '<img class="re-wake-img" src="' + assetURL('assets/sprites/hero-woodboy_idle.webp') + '" alt="">' +
        '<div class="re-wake-line">…따뜻하다.</div>' +
        '<div class="re-wake-sub">눈을 뜬 곳은 — 황혼의 목령 마을 · 목령 소년으로 태어났다</div>' +
        '<div class="re-wake-sub" style="color:#ffe6a8">전생 스킬 «' + esc(sk ? sk.name : '') + '»이(가) 손끝에 남았다</div>' +
        '</div>';
    }
  }
  function reincChoose(id) {
    if (!reinc.active || reinc.stage !== 3 || reinc.chosen) return;
    if (!INH[id]) return;
    reinc.chosen = id; reinc.chosenAt = tSec - reinc.t0;
    SFX.recruit(); flashScreen('#ffe6a0');
    const host = $('reStage');
    Array.prototype.forEach.call(host.querySelectorAll('.re-skill'), (b) => { b.classList.toggle('picked', b.dataset.inh === id); });
    state.inheritSkill = id;
  }
  function updateReinc(t) {
    if (!reinc.active) return;
    const el = t - reinc.t0;
    if (reinc.stage === 1 && el >= 2.2) setReincStage(2);
    else if (reinc.stage === 2 && el >= 6.0) setReincStage(3);
    else if (reinc.stage === 3) {
      const left = Math.max(0, 10.8 - el);
      const num = $('reTimerNum'); if (num) num.textContent = Math.ceil(left).toString();
      if (reinc.chosen && (el >= reinc.chosenAt + 0.9)) {
        reinc.finishAt = Math.max(11.6, reinc.t0 + el + 3.2);
        setReincStage(4);
      } else if (!reinc.chosen && el >= 10.8) {
        reinc.auto = true; reinc.chosen = DATA.INHERIT[0].id; state.inheritSkill = reinc.chosen; reinc.chosenAt = el;
        const host = $('reStage'); Array.prototype.forEach.call(host.querySelectorAll('.re-skill'), (b) => { b.classList.toggle('picked', b.dataset.inh === reinc.chosen); });
        SFX.recruit();
      }
    } else if (reinc.stage === 4 && reinc.finishAt && t >= reinc.finishAt) finishReincarnation();
  }
  function drawReinc(t) {
    if (!reCtx) return;
    const el = t - reinc.t0;
    // 배경: 짙은 남색 → 황혼 (stage 4에서 따뜻하게)
    const warm = reinc.stage >= 4 ? clamp((el - (reinc.t0 ? 0 : 0)) * 0, 0, 1) : 0;
    const g = reCtx.createRadialGradient(W / 2, H * 0.46, 20, W / 2, H * 0.5, W * 0.62);
    if (reinc.stage >= 4) { g.addColorStop(0, '#5a3a2a'); g.addColorStop(0.5, '#2a1a22'); g.addColorStop(1, '#06060c'); }
    else { g.addColorStop(0, '#20204a'); g.addColorStop(0.45, '#0c0c22'); g.addColorStop(1, '#020308'); }
    reCtx.fillStyle = g; reCtx.fillRect(0, 0, W, H);
    // 상승하는 금빛 입자
    for (const d of reDots) {
      const y = (d.y - el * 26 * d.sp) % H; const yy = y < 0 ? y + H : y;
      const a = 0.35 + 0.5 * Math.sin(t * 1.7 + d.ph);
      reCtx.fillStyle = d.gold ? 'rgba(255,214,130,' + (a * 0.8).toFixed(3) + ')' : 'rgba(140,220,235,' + (a * 0.55).toFixed(3) + ')';
      reCtx.fillRect(Math.round(d.x + Math.sin(t * 0.6 + d.ph) * 12), Math.round(yy), d.r, d.r);
    }
    // 중앙 빛무리
    const rg = reCtx.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, 300);
    rg.addColorStop(0, reinc.stage >= 4 ? 'rgba(255,200,120,0.22)' : 'rgba(120,110,220,0.16)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    reCtx.fillStyle = rg; reCtx.fillRect(0, 0, W, H);
  }
  function finishReincarnation() {
    reinc.active = false;
    $('reincarnation').classList.add('hidden');
    // 목령 소년으로 환생
    const wb = DATA.HERO.woodboy;
    state.hero = { form: 'woodboy', lv: 1, hp: wb.hp, maxHp: wb.maxHp, mp: wb.mp, maxMp: wb.maxMp, atk: wb.atk, def: wb.def };
    state.scene = 'village'; state.x = MAPS.village.heroSpawn[0]; state.y = MAPS.village.heroSpawn[1]; state.dir = 'down';
    state.guide = 'yeonhwa'; state.flags.prologueDone = true;
    state.camY = camTargetFor(state.y); resetTrail(); senseFx = [];
    state.screen = 'field';
    syncFieldUI();
    clampHero(); updateUI(); save();
    fadeFlashIn();
    setTimeout(() => { showBanner('황혼의 목령 마을 — 어머니가 뒤따라온다. 확인으로 말을 걸자', 'pulse', 3600); }, 400);
  }
  function fadeFlashIn() { const f = $('fade'); f.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on'))); }

  /* ─────────────────────────── 타이틀 · 프롤로그 ─────────────────────────── */
  function showTitle(saved) {
    state.screen = 'title';
    $('hud').classList.add('hidden'); $('topright').classList.add('hidden'); $('exploreBottom').classList.add('hidden');
    $('joystick').classList.add('hidden'); $('actions').classList.add('hidden'); $('battleUI').classList.add('hidden');
    $('dialog').classList.add('hidden'); $('codexModal').classList.add('hidden'); $('saveModal').classList.add('hidden');
    hideBanner();
    const ts = $('titleScreen');
    ts.style.backgroundImage = 'url(' + assetURL('assets/bg/title.png') + ')';
    ts.innerHTML =
      '<div class="shade"></div>' +
      '<div class="t-sprout">✦ 새싹 한 가지 — 황혼의 목령 마을</div>' +
      '<div class="tw">' +
      '<div class="t-kicker">가제 · 판타지 RPG 도트 모험</div>' +
      '<h1 class="t-main"><span>다음 생에는</span><span>나를 죽여라</span></h1>' +
      '<div class="t-rule"><i></i><b></b></div>' +
      '<div class="t-sub">황혼의 목령 마을 — V0.1 버티컬 슬라이스</div>' +
      '<div class="t-btns">' +
      '<button class="tbtn gold" id="btnNew">새로 시작</button>' +
      '<button class="tbtn" id="btnContinue"' + (saved ? '' : ' disabled') + '>이어하기</button>' +
      '</div>' +
      '<div class="t-quote">“이 세계에서 죽음은 끝이 아니다 — 자신이 죽인 자의 종족으로 다시 태어난다.”</div>' +
      '</div>' +
      '<div class="t-foot">가로 화면 전용 · 터치 조작</div>';
    ts.classList.remove('hidden');
    $('btnNew').addEventListener('click', () => { SFX.tap(); startNewGame(); });
    $('btnContinue').addEventListener('click', () => { if (!saved) return; SFX.tap(); continueGame(); });
  }
  function continueGame() {
    const saved = loadSave(); if (!saved) return;
    applyLoadedState(saved);
    fadeOut(() => {
      $('titleScreen').classList.add('hidden');
      state.screen = 'field';
      syncFieldUI(); resetTrail(); clampHero(); updateUI();
      showToast('저장된 기억을 이어서 — ' + MAPS[state.scene].name);
    });
  }
  function startNewGame() {
    state = defaultState();
    state.hero = Object.assign({}, DATA.HERO.general);
    state.hero = { form: 'general', lv: 28, hp: 120, maxHp: 120, mp: 30, maxMp: 30, atk: 24, def: 10 };
    state.screen = 'prologue';
    $('titleScreen').classList.add('hidden');
    hideBanner();
    updateUI();
    renderPrologueCard();
  }
  function renderPrologueCard() {
    const c = $('prologueCard');
    c.innerHTML =
      '<div class="pro-wrap panel">' +
      '<div class="pro-kicker">프롤로그 — 불타는 목령의 경계</div>' +
      '<div class="pro-lines">' +
      DATA.PROLOGUE.map((l, i) => '<div class="pro-line" style="opacity:0;animation:reFade .8s ease ' + (0.25 + i * 0.8) + 's both">' + esc(l) + '</div>').join('') +
      '</div>' +
      '<div class="pro-actions"><button class="abtn-gold" id="btnPrologueStart">전투 시작</button></div>' +
      '</div>';
    c.classList.remove('hidden');
    $('btnPrologueStart').addEventListener('click', () => { SFX.tap(); startPrologueBattle(); });
  }

  /* ─────────────────────────── 동료·도감 모달 ─────────────────────────── */
  const codex = { open: false, selId: 'yeonhwa', returnScreen: 'field' };
  function openCodex(selId) {
    if (state.screen !== 'field' || dialog.active) return;
    codex.open = true; codex.selId = selId || state.roster[0] || 'yeonhwa';
    $('codexModal').classList.remove('hidden');
    renderCodex(); SFX.tap();
  }
  function closeCodex() {
    codex.open = false; $('codexModal').classList.add('hidden');
    updateUI(); save();
  }
  function renderCodex() {
    const modal = $('codexModal');
    const sel = COMP[codex.selId] || DATA.COMPANIONS[0];
    const owned = state.roster.includes(sel.id);
    const syn = getSynergy();
    // 파티 슬롯
    let partyHtml = '';
    for (let i = 0; i < 3; i++) {
      const id = state.party[i]; const c = id ? COMP[id] : null;
      const tag = i === 0 ? '선발' : (i === 1 ? '대기 1' : '대기 2');
      partyHtml += '<div class="pslot' + (i === 0 ? ' leader' : '') + '" data-pslot="' + i + '">' +
        (c ? '<div class="pimg"><img src="' + assetURL(c.portrait) + '" alt=""></div>' : '<div class="pimg empty">＋</div>') +
        '<div class="pinfo"><span class="ptag">' + tag + '</span><span class="pname">' + (c ? esc(c.name) : '빈 자리') + '</span><span class="prace">' + (c ? esc(c.race + ' · ' + c.role) : '동료 없음') + '</span></div>' +
        '</div>';
    }
    // 시너지
    let synHtml;
    if (syn) {
      synHtml = '<span class="syn-chip">종족 시너지</span><b style="color:#ffe9b4">' + esc(syn.race) + ' ×' + syn.n + ' — ' + esc(syn.name) + '</b><span>· ' + esc(syn.desc) + '</span>';
    } else {
      synHtml = '<span class="syn-chip" style="background:#2a3550;border-color:#5a6a88;color:#a9b8cf">종족 시너지</span><span>같은 종족 2명을 편성하면 발동한다 (예: 목령 ×2 — 조상의 울림)</span>';
    }
    // 32 그리드
    let grid = '';
    DATA.COMPANIONS.forEach((c) => {
      const own = state.roster.includes(c.id);
      const inParty = state.party.includes(c.id);
      const gc = c.grade === '전설 수호자' ? ' g-legend' : (c.grade === '희귀' ? ' g-rare' : '');
      const imgSrc = own ? c.portrait : ('assets/portraits/sil_' + DATA.RACES[c.race].key + '.png');
      grid += '<button class="cell' + (own ? '' : ' locked') + gc + (c.id === sel.id ? ' sel' : '') + (inParty ? ' inparty' : '') + '" data-cell="' + c.id + '">' +
        '<span class="num">' + c.no + '</span>' +
        '<img src="' + assetURL(imgSrc) + '" alt="">' +
        (own ? '' : '<span class="lk">잠김</span>') +
        '</button>';
    });
    // 상세 카드
    let detail;
    if (owned) {
      const gc = sel.grade === '전설 수호자' ? ' g-legend' : (sel.grade === '희귀' ? ' g-rare' : '');
      const gtag = sel.grade === '전설 수호자' ? ' legend' : (sel.grade === '희귀' ? ' rare' : '');
      const slot = state.party.indexOf(sel.id);
      detail =
        '<div class="dt-top">' +
        '<div class="dt-port' + gc + '"><img src="' + assetURL(sel.portrait) + '" alt=""></div>' +
        '<div class="dt-head">' +
        '<div class="dt-name">' + esc(sel.name) + (sel.bond ? '<span class="dt-bond">[전생 인연]</span>' : '') + '</div>' +
        '<div class="dt-tags"><span class="tagchip">' + esc(sel.race) + '</span><span class="tagchip' + gtag + '">' + esc(sel.grade) + '</span><span class="tagchip">' + esc(sel.role) + '</span></div>' +
        '<div class="dt-title">' + esc(sel.title) + '</div>' +
        '</div></div>' +
        '<div class="dt-stats">' +
        '<div class="stat"><i>체력</i><b>' + sel.hp + '</b></div><div class="stat"><i>공격</i><b>' + sel.atk + '</b></div>' +
        '<div class="stat"><i>방어</i><b>' + sel.def + '</b></div><div class="stat"><i>속도</i><b>' + sel.spd + '</b></div></div>' +
        '<div class="dt-skills">' +
        sel.skills.map((s) => '<div class="dt-skill"><b>' + esc(s.name) + '</b><span>' + esc(s.desc) + '</span></div>').join('') +
        '</div>' +
        '<div class="dt-story">“' + esc(sel.quote) + '”<br>' + esc(sel.story) + '</div>' +
        '<div class="dt-btns">' +
        '<button class="dt-btn gold" data-act="leader" ' + (slot === 0 ? 'disabled' : '') + '>선발 편성</button>' +
        '<button class="dt-btn" data-act="bench" ' + (slot === 1 ? 'disabled' : '') + '>대기 편성</button>' +
        '<button class="dt-btn" data-act="out" ' + (slot < 0 ? 'disabled' : '') + '>편성 해제</button>' +
        '</div>';
    } else {
      detail =
        '<div class="dt-top">' +
        '<div class="dt-port" style="filter:saturate(.25) brightness(.8)"><img src="' + assetURL('assets/portraits/sil_' + DATA.RACES[sel.race].key + '.png') + '" alt=""></div>' +
        '<div class="dt-head">' +
        '<div class="dt-name" style="color:#8ea0bc">???</div>' +
        '<div class="dt-tags"><span class="tagchip">' + esc(sel.race) + '</span><span class="tagchip">' + esc(sel.grade) + '</span><span class="tagchip">미발견</span></div>' +
        '<div class="dt-title">아직 만나지 못한 동료 — ' + sel.no + '번째 자리</div>' +
        '</div></div>' +
        '<div class="dt-stats">' +
        '<div class="stat"><i>체력</i><b>?</b></div><div class="stat"><i>공격</i><b>?</b></div><div class="stat"><i>방어</i><b>?</b></div><div class="stat"><i>속도</i><b>?</b></div></div>' +
        '<div class="dt-skills">' +
        '<div class="dt-skill" style="border-left-color:#3d4d6b"><b style="color:#8093b0">고유 스킬 1</b><span style="color:#6c7b96">아직 봉인되어 있다.</span></div>' +
        '<div class="dt-skill" style="border-left-color:#3d4d6b"><b style="color:#8093b0">고유 스킬 2</b><span style="color:#6c7b96">아직 봉인되어 있다.</span></div>' +
        '</div>' +
        '<div class="dt-lockmsg">실루엣으로만 남아 있는 동료 — ' + esc(DATA.RACES[sel.race].trait) + '</div>';
    }
    modal.innerHTML =
      '<div class="cx-wrap panel">' +
      '<div class="cx-head">' +
      '<div class="cx-title">동료 · 도감</div>' +
      '<div class="cx-counts"><span class="pill seal"><i class="ico ico-seal"></i>인장 <b>' + state.seals.length + '/4</b></span><span class="pill dex"><i class="ico ico-book"></i>도감 <b>' + state.roster.length + '/32</b></span></div>' +
      '<button class="cx-close" data-cx="close">닫기</button>' +
      '</div>' +
      '<div class="cx-body">' +
      '<div class="cx-left">' +
      '<div class="party-row">' + partyHtml + '</div>' +
      '<div class="synergy-line' + (syn ? ' on' : '') + '">' + synHtml + '</div>' +
      '<div class="cx-grid">' + grid + '</div>' +
      '</div>' +
      '<div class="cx-detail panel">' + detail + '</div>' +
      '</div></div>';
  }
  function onCodexClick(ev) {
    const t = ev.target;
    const closeBtn = t.closest('[data-cx="close"]'); if (closeBtn) { SFX.tap(); closeCodex(); return; }
    const cell = t.closest('[data-cell]'); if (cell) { codex.selId = cell.dataset.cell; SFX.tap(); renderCodex(); return; }
    const slot = t.closest('[data-pslot]'); if (slot) { const id = state.party[+slot.dataset.pslot]; if (id) { codex.selId = id; renderCodex(); } return; }
    const act = t.closest('[data-act]'); if (act) {
      const a = act.dataset.act, id = codex.selId;
      if (a === 'leader') assignParty(id, 0);
      else if (a === 'bench') { const free = state.party[1] ? (state.party[2] ? 1 : 2) : 1; assignParty(id, free); }
      else if (a === 'out') unassignParty(id);
      renderCodex(); save(); return;
    }
  }

  /* ─────────────────────────── 저장 모달 ─────────────────────────── */
  function openSaveModal() {
    save(); SFX.tap();
    const code = encodeSave(state);
    $('saveModal').innerHTML =
      '<div class="sv-card panel">' +
      '<div class="sv-title">저장 완료 · 백업 코드</div>' +
      '<div class="sv-desc">진행 상황은 이 기기에 자동 저장된다. 아래 코드를 복사해 두면 다른 기기에서도 이어할 수 있다.</div>' +
      '<textarea class="sv-code" id="svCode" readonly>' + esc(code) + '</textarea>' +
      '<div class="sv-btns">' +
      '<button class="dt-btn gold" id="svCopy">코드 복사</button>' +
      '<button class="dt-btn" id="svRestore">코드로 복원</button>' +
      '<button class="dt-btn" id="svClose">닫기</button>' +
      '</div></div>';
    $('saveModal').classList.remove('hidden');
    $('svCopy').addEventListener('click', () => {
      const ta = $('svCode'); ta.focus(); ta.select();
      let ok = false;
      try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(ta.value); ok = true; } } catch (e) { /* fallback */ }
      try { if (document.execCommand('copy')) ok = true; } catch (e) { /* ignore */ }
      showToast(ok ? '백업 코드를 복사했다' : '코드를 길게 눌러 직접 복사해 주세요');
    });
    $('svRestore').addEventListener('click', () => {
      const ta = $('svCode'); if (ta.readOnly) { ta.readOnly = false; ta.focus(); ta.select(); showToast('코드를 붙여 넣고 다시 눌러 주세요'); return; }
      const o = decodeSave(ta.value);
      if (!o) { SFX.error(); showToast('복원할 수 없는 코드다'); return; }
      applyLoadedState(o);
      $('saveModal').classList.add('hidden');
      state.screen = 'field';
      if (!state.flags.prologueDone) { $('titleScreen').classList.remove('hidden'); showTitle(state); return; }
      if (!MAPS[state.scene]) state.scene = 'village';
      syncFieldUI(); resetTrail(); clampHero(); updateUI();
      showToast('백업 코드로 복원했다 — ' + MAPS[state.scene].name);
    });
    $('svClose').addEventListener('click', () => { $('saveModal').classList.add('hidden'); SFX.tap(); });
  }

  /* ─────────────────────────── HUD · 핫바 갱신 ─────────────────────────── */
  function hotbarItems() {
    const h = DATA.HERO[state.hero.form];
    return [
      { act: 'skill1', label: h.skills[0].name },
      { act: 'skill2', label: h.skills[1].name },
      { act: 'inherit', label: state.inheritSkill ? INH[state.inheritSkill].name.replace('전생 · ', '전생 ') : '전생', gold: !!state.inheritSkill },
      { act: 'item', label: '약초', badge: state.herbs },
      { act: 'party', label: '동료' },
      { act: 'codex', label: '도감' },
      { act: 'save', label: '저장' }
    ];
  }
  function updateUI() {
    const h = DATA.HERO[state.hero.form];
    $('hudPortrait').src = assetURL(h.portrait);
    setText('hudLv', '레벨 ' + state.hero.lv);
    setText('hudName', h.name);
    setText('hudCoins', state.coins);
    setText('hudSeal', state.seals.length + '/4');
    setText('hudDex', state.roster.length + '/32');
    setText('locChip', MAPS[state.scene].name);
    // bars
    const mh = heroMaxHp(), mm = heroMaxMp();
    state.hero.hp = clamp(state.hero.hp, 0, mh); state.hero.mp = clamp(state.hero.mp, 0, mm);
    $('hpFill').style.width = clamp(state.hero.hp / mh * 100, 0, 100) + '%';
    $('mpFill').style.width = clamp(state.hero.mp / mm * 100, 0, 100) + '%';
    setText('hpText', '체력 ' + state.hero.hp + '/' + mh);
    setText('mpText', '기력 ' + state.hero.mp + '/' + mm);
    // hotbar
    const hot = $('hotbar');
    const items = hotbarItems();
    const sig = JSON.stringify(items);
    if (hot.__sig !== sig) {
      hot.__sig = sig;
      hot.innerHTML = items.map((it) =>
        '<button class="hbtn' + (it.gold ? ' gold' : '') + '" data-hot="' + it.act + '">' + esc(it.label) +
        (it.badge != null ? '<span class="badge">' + it.badge + '</span>' : '') + '</button>').join('');
      Array.prototype.forEach.call(hot.querySelectorAll('button'), (b) => b.addEventListener('click', () => onHotbar(b.dataset.hot)));
    }
    // sound btn
    const sb = $('btnSound'); sb.classList.toggle('off', !state.sound);
  }
  function onHotbar(act) {
    if (state.screen !== 'field' || state.modal || dialog.active) return;
    if (act === 'skill1' || act === 'skill2') {
      heroAtkT = 0.34; heroAtkKind = act; SFX.slash();
      const h = DATA.HERO[state.hero.form];
      if (act === 'skill2') {
        const cost = h.skills[1].mp;
        if (state.hero.mp >= cost) { state.hero.mp -= cost; updateUI(); }
        else { showToast('기력이 부족하다'); SFX.error(); }
      }
      return;
    }
    if (act === 'inherit') {
      if (!state.inheritSkill) { showToast('아직 전생 스킬이 없다 — 환생의 계승을 기다리자'); SFX.error(); return; }
      const sk = INH[state.inheritSkill];
      showToast(sk.name + ' — ' + sk.detail, 'gold'); SFX.card();
      heroAtkT = 0.34; heroAtkKind = 'inherit'; return;
    }
    if (act === 'item') {
      if (state.herbs <= 0) { showToast('약초가 없다'); SFX.error(); return; }
      const mh = heroMaxHp();
      if (state.hero.hp >= mh) { showToast('체력이 가득하다'); return; }
      state.herbs--; const heal = Math.round(mh * 0.3); state.hero.hp = Math.min(mh, state.hero.hp + heal);
      SFX.heal(); showToast('약초를 사용했다 — 체력 +' + heal); updateUI(); save(); return;
    }
    if (act === 'party') return openCodex(state.roster[0] || 'yeonhwa');
    if (act === 'codex') return openCodex(codex.selId || state.roster[0] || 'yeonhwa');
    if (act === 'save') return openSaveModal();
  }

  /* ─────────────────────────── 입력 (터치 100%) ─────────────────────────── */
  const joy = { active: false, id: null, cx: 0, cy: 0, r: 40 };
  function bindJoystick() {
    const el = $('joystick'), knob = $('joyKnob');
    const start = (e) => {
      if (state.screen !== 'field' || dialog.active || state.modal) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      joy.active = true; joy.id = e.pointerId;
      joy.cx = rect.left + rect.width / 2; joy.cy = rect.top + rect.height / 2;
      joy.r = (rect.width / 124) * 40;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      move(e);
    };
    const move = (e) => {
      if (!joy.active || e.pointerId !== joy.id) return;
      let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
      const d = Math.hypot(dx, dy);
      if (d > joy.r) { dx = dx / d * joy.r; dy = dy / d * joy.r; }
      input.jx = dx / joy.r; input.jy = dy / joy.r;
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    };
    const end = (e) => {
      if (e.pointerId !== joy.id) return;
      joy.active = false; joy.id = null; input.jx = 0; input.jy = 0; knob.style.transform = '';
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }
  function bindUI() {
    $('btnOk').addEventListener('click', (e) => { e.preventDefault(); onOkPressed(); });
    $('btnSense').addEventListener('click', (e) => { e.preventDefault(); onSensePressed(); });
    $('dialog').addEventListener('click', () => advanceDialog());
    $('codexModal').addEventListener('click', (e) => { if (e.target === $('codexModal')) { closeCodex(); return; } onCodexClick(e); });
    $('saveModal').addEventListener('click', (e) => { if (e.target === $('saveModal')) $('saveModal').classList.add('hidden'); });
    $('btnSound').addEventListener('click', () => { state.sound = !state.sound; if (state.sound) SFX.tap(); updateUI(); save(); });
    $('rotBtn').addEventListener('click', async () => {
      try {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
      } catch (e) { /* 미지원 브라우저 */ }
    });
    // 개발용 키 바인딩 (화면에 표시하지 않음 — 터치가 기본)
    const keys = {};
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      keys[e.code] = true;
      if (e.code === 'Enter' || e.code === 'Space') {
        if (state.screen === 'field') { e.preventDefault(); onOkPressed(); }
        else if (state.screen === 'battle' && battle.phase === 'player') { /* noop */ }
      } else if (e.code === 'KeyE') onSensePressed();
      else if (e.code === 'KeyC' && state.screen === 'field') openCodex(state.roster[0] || 'yeonhwa');
      else if (e.code === 'KeyB' && state.screen === 'field') openCodex(codex.selId);
      else if (e.code === 'KeyS' && state.screen === 'field') openSaveModal();
      else if (e.code === 'KeyQ' && state.screen === 'field') onHotbar('inherit');
      else if (e.code === 'Digit1' && state.screen === 'field') onHotbar('skill1');
      else if (e.code === 'Digit2' && state.screen === 'field') onHotbar('skill2');
      else if (e.code === 'Digit3' && state.screen === 'field') onHotbar('item');
      else if (e.code === 'Escape') { if (codex.open) closeCodex(); else if (!$('saveModal').classList.contains('hidden')) $('saveModal').classList.add('hidden'); }
      syncKeys(keys);
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; syncKeys(keys); });
    function syncKeys(k) {
      let x = 0, y = 0;
      if (k.KeyA || k.ArrowLeft) x -= 1; if (k.KeyD || k.ArrowRight) x += 1;
      if (k.KeyW || k.ArrowUp) y -= 1; if (k.KeyS || k.ArrowDown) y += 1;
      input.kx = x; input.ky = y;
    }
    // 컨텍스트 메뉴 · 핀치줌 방지
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    // 세이브 자동 저장
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autosave(); });
    window.addEventListener('pagehide', autosave);
  }

  /* ─────────────────────────── 리사이즈 · 회전 안내 ─────────────────────────── */
  function onResize() {
    const portrait = window.innerHeight > window.innerWidth;
    document.body.classList.toggle('portrait', portrait);
    state.paused = portrait;
    fitStage();
  }

  /* ─────────────────────────── 메인 루프 ─────────────────────────── */
  let lastNow = 0;
  function loop(now) {
    if (!lastNow) lastNow = now;
    let dt = (now - lastNow) / 1000; lastNow = now;
    dt = Math.min(0.05, Math.max(0, dt));
    if (!state.paused) {
      tSec += dt;
      if (state.screen === 'field') updateField(dt, tSec);
      else if (state.screen === 'battle') updateBattle(dt, tSec);
      else if (state.screen === 'reincarnation') updateReinc(tSec);
      else { for (let i = senseFx.length - 1; i >= 0; i--) { senseFx[i].t += dt; if (senseFx[i].t > 1.5) senseFx.splice(i, 1); } }
    }
    render(tSec, dt);
    requestAnimationFrame(loop);
  }
  function render(t, dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    if (state.screen === 'title') return; // 타이틀은 CSS 배경
    if (state.screen === 'prologue') {
      const bg = IMG['assets/bg/battle_prologue.png'];
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      return;
    }
    if (state.screen === 'battle' || state.screen === 'nameask') { drawBattle(t); return; }
    if (state.screen === 'reincarnation') { drawReinc(t); return; }
    drawField(t, dt);
  }

  /* ─────────────────────────── 부팅 ─────────────────────────── */
  async function boot() {
    resizeCanvas(); fitStage(); onResize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 120));
    await loadAll();
    buildSilPortraitGuard();
    bindUI(); bindJoystick();
    const saved = loadSave();
    showTitle(saved);
    $('loading').classList.add('hidden');
    requestAnimationFrame(loop);
  }
  function buildSilPortraitGuard() {
    // 잠긴 동료 초상이 없으면 종족 실루엣으로 대체
    DATA.COMPANIONS.forEach((c) => {
      if (!c.portrait || !IMG[c.portrait]) {
        const alt = 'assets/portraits/sil_' + DATA.RACES[c.race].key + '.png';
        if (IMG[alt]) c.portrait = alt;
      }
    });
  }

  function reflectionProbe() {
    const items = [];
    const fi = followerInfo();
    if (fi) items.push({ who: 'follower', id: fi.id, x: Math.round(follower.x), y: Math.round(follower.y) });
    items.push({ who: 'hero', x: Math.round(state.x), y: Math.round(state.y) });
    return items.map((it) => Object.assign(it, { mirrorY: mirrorYFor(it.x, it.y), reflects: mirrorYFor(it.x, it.y) >= 0 }));
  }

  /* ─────────────────────────── 검증용 API ─────────────────────────── */
  window.NL = {
    get state() { return state; },
    get battle() { return battle; },
    get codex() { return codex; },
    get reinc() { return reinc; },
    snap() {
      return {
        screen: state.screen, scene: state.scene, form: state.hero.form, lv: state.hero.lv,
        hp: state.hero.hp, maxHp: heroMaxHp(), mp: state.hero.mp, maxMp: heroMaxMp(), atk: heroAtk(),
        coins: state.coins, seals: state.seals.slice(), roster: state.roster.slice(), party: state.party.slice(),
        guide: state.guide, branch: state.branch, inherit: state.inheritSkill, x: Math.round(state.x), y: Math.round(state.y),
        camY: Math.round(state.camY), dir: state.dir, herbs: state.herbs, battlesWon: state.battlesWon,
        killLedger: state.killLedger.slice(), bondLedger: state.bondLedger.slice(),
        dialog: dialog.active, dialogSpeaker: dialog.speaker, dialogText: dialog.full,
        modal: codex.open ? 'codex' : (!$('saveModal').classList.contains('hidden') ? 'save' : null),
        reincStage: reinc.active ? reinc.stage : 0, reincT: reinc.active ? +(tSec - reinc.t0).toFixed(2) : 0,
        battle: battle.active ? { kind: battle.kind, phase: battle.phase, enemy: battle.enemy.name, ehp: battle.ehp, emax: battle.emax, hp: battle.hp, mp: battle.mp, maxHp: battle.maxHp, broken: battle.broken } : null,
        nearestEntity: lastNearestEntity ? (lastNearestEntity.e ? lastNearestEntity.e.id : lastNearestEntity.type) : null,
        nearestSense: lastNearestSense ? lastNearestSense.id : null,
        reflection: reflectionProbe(), paused: state.paused
      };
    },
    go(x, y, dir) { state.x = x; state.y = y; if (dir) state.dir = dir; state.camY = camTargetFor(y); resetTrail(); follower.x = x; follower.y = y + 8; },
    scene(name, x, y) { state.scene = name; state.x = x; state.y = y; state.camY = camTargetFor(y); resetTrail(); syncFieldUI(); },
    newGame() { startNewGame(); },
    prologueBattle() { startPrologueBattle(); },
    wildBattle(force) { startWildBattle(force !== false); },
    chooseInherit(id) { reincChoose(id); },
    recruit(id) { return recruit(id, { leader: !state.party[0] }); },
    recruitAll() { ['yeonhwa', 'soli', 'noeul', 'doyun', 'cheongpa', 'myo'].forEach((id) => { if (!state.roster.includes(id)) recruit(id, { leader: !state.party[0] }); }); },
    party(ids) { state.party = [null, null, null]; (ids || []).forEach((id, i) => { if (i < 3 && state.roster.includes(id)) state.party[i] = id; }); clampHero(); updateUI(); },
    openCodex(id) { openCodex(id); }, closeCodex() { closeCodex(); },
    openSave() { openSaveModal(); },
    forceFinishReinc() { if (reinc.active) { if (!reinc.chosen) { reinc.chosen = DATA.INHERIT[0].id; state.inheritSkill = reinc.chosen; } reinc.finishAt = 0; finishReincarnation(); } },
    sense() { onSensePressed(); },
    ok() { onOkPressed(); },
    async waitDialogDone(maxMs) {
      const t0 = performance.now();
      while (dialog.active || transitionLock) {
        if (performance.now() - t0 > (maxMs || 8000)) break;
        if (dialog.active) advanceDialog();
        await sleep(90);
      }
      await sleep(120);
      return true;
    },
    reflectionProbe() { return reflectionProbe(); },
    helpers: { heroMaxHp, heroAtk, getSynergy, mirrorYFor, isWater, blockedAt, followerInfo },
    version: '0.1.0'
  };

  boot();
})();
