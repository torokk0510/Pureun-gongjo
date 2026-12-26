/* 《다음 생에는 나를 죽여라》 V0.2 — 16비트 도트 어드벤처 RPG (모바일 가로 844×390 · 100% 터치) */
(function () {
  'use strict';
  const DATA = window.NL_DATA, MAPS = window.MAPS, SM = window.SPRITE_META;
  const W = 844, H = 390, WW = 844, WH = 474, CAM_MAX = WH - H;
  const SAVE_KEY = 'kml_v02_save', VER = '0.2';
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

  /* 캔버스 UI 팔레트 — 금색 없음 (슬레이트 · 은백 · 창백 민트 · 뮤트 레드/블루) */
  const PAL = {
    text: '#e6ebf2', muted: '#a7b3c2', line: '#9aa6b5', lineHi: '#dce2ea', mint: '#b4e8d6', mintDk: '#7fc9a4',
    blush: '#e2a3a3', red: '#c9564e', ice: '#a8cbe8', slate: '#131920', slate2: '#1c242e', mp: '#6da2d8'
  };

  /* ─────────────────────────── 이미지 로드 (타임아웃 · 점진 부팅) ─────────────────────────── */
  const IMG = {}, MASKDATA = {}, MASKIMG = {}, SPARK = {};
  let restPromise = null, assetsReady = false;
  function collectAssets() {
    const set = new Set();
    Object.keys(MAPS).forEach((k) => { set.add(MAPS[k].bg); set.add(MAPS[k].mask); });
    ['assets/bg/title.png', 'assets/bg/battle_prologue.png', 'assets/bg/battle_field.png'].forEach((p) => set.add(p));
    Object.keys(SM).forEach((k) => { set.add(SM[k].idle); if (SM[k].atk) set.add(SM[k].atk); if (SM[k].portrait) set.add(SM[k].portrait); });
    Object.keys(DATA.RACES).forEach((r) => set.add('assets/portraits/sil_' + DATA.RACES[r].key + '.png'));
    DATA.COMPANIONS.forEach((c) => set.add(c.portrait));
    ['general', 'woodboy'].forEach((h) => set.add(DATA.HERO[h].portrait));
    set.add('assets/portraits/npc-elder.png');
    return Array.from(set);
  }
  function loadImage(src, timeoutMs) {
    return new Promise((res) => {
      let done = false;
      const im = new Image();
      const finish = (v) => { if (!done) { done = true; res(v); } };
      const t = setTimeout(() => finish(null), timeoutMs || 5000);
      im.onload = () => { clearTimeout(t); finish(im); };
      im.onerror = () => { clearTimeout(t); finish(null); };
      im.src = assetURL(src);
    });
  }
  function buildMask(scene) {
    const img = IMG[MAPS[scene].mask];
    const c = document.createElement('canvas'); c.width = WW; c.height = WH;
    const x = c.getContext('2d');
    if (img) x.drawImage(img, 0, 0, WW, WH);
    let d; try { d = x.getImageData(0, 0, WW, WH).data; } catch (e) { d = new Uint8ClampedArray(WW * WH * 4); }
    const m = new Uint8Array(WW * WH);
    for (let y = 0; y < WH; y++) {
      for (let xx = 0; xx < WW; xx++) { const i = y * WW + xx; m[i] = d[i * 4] > 128 ? 1 : 0; }
    }
    MASKDATA[scene] = m;
    const mc = document.createElement('canvas'); mc.width = WW; mc.height = WH;
    const mx = mc.getContext('2d');
    const id = mx.createImageData(WW, WH);
    for (let i = 0; i < m.length; i++) { id.data[i * 4] = 255; id.data[i * 4 + 1] = 255; id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = m[i] ? 255 : 0; }
    mx.putImageData(id, 0, 0);
    MASKIMG[scene] = mc;
    // 물 반짝임 포인트
    const pts = []; let seed = 2027 + scene.length * 131;
    const nr = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    let guard = 0;
    while (pts.length < 64 && guard++ < 9000) {
      const px = Math.floor(nr() * WW), py = Math.floor(nr() * WH);
      if (m[py * WW + px]) pts.push({ x: px + 0.5, y: py + 0.5, ph: nr() * 6.283, sp: 0.7 + nr() * 1.6, big: nr() < 0.22 });
    }
    SPARK[scene] = pts;
  }
  function buildMasks() { Object.keys(MAPS).forEach(buildMask); }
  function loadRest() {
    if (restPromise) return restPromise;
    const rest = collectAssets().filter((p) => p !== 'assets/bg/title.png');
    restPromise = Promise.all(rest.map(async (p) => { if (!IMG[p]) IMG[p] = await loadImage(p, 6000); }))
      .then(() => { buildMasks(); buildSilPortraitGuard(); assetsReady = true; window.NL.assetsLoaded = true; });
    return restPromise;
  }
  async function ensureRest() { if (!assetsReady) await loadRest(); }

  /* ─────────────────────────── 상태 · 저장 ─────────────────────────── */
  function defaultState() {
    return {
      ver: VER, screen: 'title', scene: 'village', paused: false,
      hero: { form: 'general', lv: 28, hp: 120, maxHp: 120, mp: 30, maxMp: 30, atk: 24, def: 10 },
      x: 336, y: 302, dir: 'down', camY: 30,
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
      if (o && o.ver === VER && o.hero && o.flags && o.flags.prologueDone) return o;
    } catch (e) { /* ignore */ }
    return null;
  }
  function encodeSave(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function decodeSave(str) {
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(String(str).replace(/\s+/g, '')))));
      if (o && o.ver === VER && o.hero && Array.isArray(o.roster)) return o;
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

  /* ─────────────────────────── 효과음 (합성) ─────────────────────────── */
  const SFX = (function () {
    let ac = null;
    function ctx() {
      if (!state.sound) return null;
      if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      return ac;
    }
    function tone(freq, dur, type, vol, slide, delay) {
      const c = ctx(); if (!c) return;
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    return {
      tap: () => tone(520, 0.06, 'square', 0.03, 120),
      card: () => tone(330, 0.12, 'triangle', 0.05, 90),
      slash: () => { tone(760, 0.1, 'sawtooth', 0.045, -520); tone(1200, 0.06, 'square', 0.025, -700, 0.02); },
      hit: () => { tone(140, 0.16, 'square', 0.06, -80); tone(90, 0.2, 'triangle', 0.05, -40, 0.02); },
      heal: () => { tone(520, 0.12, 'sine', 0.05, 160); tone(780, 0.2, 'sine', 0.045, 220, 0.09); },
      error: () => tone(160, 0.14, 'square', 0.045, -50),
      sense: () => { tone(440, 0.5, 'sine', 0.045, 220); tone(660, 0.7, 'sine', 0.03, 180, 0.12); },
      seal: () => { tone(660, 0.18, 'triangle', 0.05, 180); tone(990, 0.28, 'triangle', 0.04, 220, 0.12); },
      recruit: () => { tone(523, 0.12, 'square', 0.04, 0); tone(659, 0.12, 'square', 0.04, 0, 0.1); tone(784, 0.22, 'square', 0.04, 0, 0.2); },
      reinc: () => { tone(110, 0.9, 'sine', 0.055, 180); tone(220, 0.7, 'sine', 0.04, 220, 0.2); },
      flee: () => tone(300, 0.15, 'triangle', 0.045, -120)
    };
  })();

  /* ─────────────────────────── 캔버스 · 스테이지 ─────────────────────────── */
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
    const portrait = ah > aw;
    document.body.classList.toggle('portrait', portrait);
    const st = $('stage');
    const s = Math.max(0.2, Math.min(portrait ? ah / W : aw / W, portrait ? aw / H : ah / H));
    st.style.transform = portrait
      ? 'translate(-50%, -50%) rotate(90deg) scale(' + s + ')'
      : 'translate(-50%, -50%) scale(' + s + ')';
    window.__stageScale = s; window.__stageRot = portrait;
    return portrait;
  }
  let rotHintTimer = null;
  function showRotateHint() {
    const el = $('rotateHint'); if (!el) return;
    el.classList.remove('hidden'); requestAnimationFrame(() => el.classList.add('show'));
    if (rotHintTimer) clearTimeout(rotHintTimer);
    rotHintTimer = setTimeout(() => { el.classList.remove('show'); }, 4200);
  }
  function hideRotateHint() { const el = $('rotateHint'); if (el) { el.classList.remove('show'); el.classList.add('hidden'); } if (rotHintTimer) clearTimeout(rotHintTimer); }
  function onResize() {
    // 세로에서도 절대 멈추거나 막지 않는다 — 스테이지를 90° 돌려 화면 가득 플레이
    state.paused = false;
    const portrait = fitStage();
    if (portrait) showRotateHint(); else hideRotateHint();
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
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 2900);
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
    const f = $('flash'); f.style.background = color || PAL.mint; f.classList.remove('go');
    void f.offsetWidth; f.classList.add('go');
  }
  function fadeOut(cb) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { cb(); setTimeout(() => f.classList.remove('on'), 60); }, 330); }

  /* ─────────────────────────── BGM 장면 연동 ─────────────────────────── */
  function syncBGM(screen, scene) {
    if (!window.BGM) return;
    let tr = 'title';
    if (screen === 'prologue') tr = 'prologue';
    else if (screen === 'battle') tr = (battle.kind === 'prologue') ? 'prologue' : 'battle';
    else if (screen === 'reincarnation') tr = 'village';
    else if (screen === 'field') tr = (scene === 'field') ? 'battle' : 'village';
    try { BGM.play(tr); } catch (e) { /* ignore */ }
  }
  function setSound(on, silent) {
    state.sound = !!on;
    if (window.BGM) { BGM.setEnabled(state.sound); if (state.sound) BGM.unlock(); }
    const sb = $('btnSound'); if (sb) sb.classList.toggle('off', !state.sound);
    if (!silent) showToast(state.sound ? '소리 켜짐' : '소리 꺼짐');
  }

  /* ─────────────────────────── 스탯 · 시너지 ─────────────────────────── */
  const DIRV = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  function getSynergy() {
    const c = {}; for (let i = 0; i < 3; i++) { const id = state.party[i]; if (!id || !state.roster.includes(id)) continue; const r = COMP[id].race; c[r] = (c[r] || 0) + 1; }
    for (const r in c) if (c[r] >= 2) return { race: r, n: c[r], name: DATA.SYNERGY[r].name, desc: DATA.SYNERGY[r].desc };
    return null;
  }
  function heroMaxHp() { const s = getSynergy(); return (s && s.race === '목령') ? Math.round(state.hero.maxHp * 1.12) : state.hero.maxHp; }
  function heroAtk() { const s = getSynergy(); return (s && s.race === '목령') ? Math.round(state.hero.atk * 1.10) : state.hero.atk; }
  function heroMaxMp() { return state.hero.maxMp; }
  function heroDef() { return state.hero.def; }
  function clampHero() {
    const mh = heroMaxHp(), mm = heroMaxMp();
    state.hero.hp = clamp(state.hero.hp, 0, mh); state.hero.mp = clamp(state.hero.mp, 0, mm);
  }

  /* ─────────────────────────── 필드 (탐험) ─────────────────────────── */
  const hist = [];
  const follower = { x: 336, y: 266, dir: 'down' };
  const input = { jx: 0, jy: 0, kx: 0, ky: 0 };
  let tSec = 0;
  let senseFx = [], worldFx = [], grassDist = 0, transitionLock = false;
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
    if (!m) return false;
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
  function camTargetFor(y) { return clamp(y - 268, 0, CAM_MAX); }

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
      for (const ex of M.exits) {
        if (inRect(ex, state.x, state.y) && !transitionLock) { doExit(ex); return; }
      }
    }
    updateFollower(dt);
    const target = camTargetFor(state.y);
    state.camY += (target - state.camY) * Math.min(1, dt * 6);
    for (let i = senseFx.length - 1; i >= 0; i--) { senseFx[i].t += dt; if (senseFx[i].t > 1.5) senseFx.splice(i, 1); }
    lastNearestEntity = nearestEntity();
    lastNearestSense = nearestSense();
    const okReady = !!lastNearestEntity || dialog.active;
    $('btnOk').classList.toggle('ready', okReady);
    const sb = $('btnSense');
    const senseSmall = sb.querySelector('small');
    if (lastNearestSense) {
      sb.classList.add('ready');
      const used = lastNearestSense.seal && state.seals.includes(lastNearestSense.seal);
      sb.classList.toggle('used', !!used);
      if (senseSmall) { const tx = lastNearestSense.short || lastNearestSense.name; if (senseSmall.textContent !== tx) senseSmall.textContent = tx; }
    } else {
      sb.classList.remove('ready'); sb.classList.remove('used');
      if (senseSmall && senseSmall.textContent !== '기억') senseSmall.textContent = '기억';
    }
    const okSmall = $('btnOk').querySelector('small');
    if (okSmall) {
      const txt = dialog.active ? '다음' : (lastNearestEntity ? (lastNearestEntity.type === 'den' ? '조사' : '대화') : '대화');
      if (okSmall.textContent !== txt) okSmall.textContent = txt;
    }
  }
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
      syncBGM(state.screen, state.scene);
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
          recruit('yeonhwa', { leader: true });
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
        onDone: () => { recruit(e.id, { leader: !state.party[0] }); }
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
      SFX.recruit(); flashScreen(PAL.mint);
      showToast('도감 등록 — ' + c.name + ' (' + state.roster.length + '/32)', 'hl');
      if (c.bond) setTimeout(() => showToast('[전생 인연] ' + c.name + ' — 전생에 만난 이름', 'hl'), 350);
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
      senseFx.push({ x: state.x, y: state.y, t: 0, color: PAL.mint, r0: 6, r1: 34, thin: true });
      showToast('주변에서 기억이 느껴지지 않는다 — 고목·석문·물가·모닥불 곁에서 눌러 보자');
      return;
    }
    doSense(s);
  }
  function doSense(s) {
    const mem = DATA.MEMORIES[s.id]; if (!mem) return;
    SFX.sense();
    senseFx.push({ x: s.x, y: s.y, t: 0, color: mem.color, r0: 14, r1: 118 });
    senseFx.push({ x: s.x, y: s.y, t: -0.22, color: PAL.mint, r0: 8, r1: 88 });
    senseFx.push({ x: s.x, y: s.y, t: -0.44, color: mem.color, r0: 4, r1: 56 });
    const isNew = !!(s.seal && !state.seals.includes(s.seal));
    const lines = isNew ? mem.lines.slice() : mem.lines.slice(0, -1).concat(['기억이 잔잔히 되살아난다.']);
    startDialog({
      speaker: mem.title + ' · ' + mem.sub, tag: '감각', portrait: null, lines,
      onDone: () => {
        if (isNew) {
          state.seals.push(s.seal); SFX.seal(); flashScreen(mem.color);
          showToast('인장 획득 — 「' + s.seal + '」 (' + state.seals.length + '/4)', 'hl');
          if (state.seals.length >= SEAL_TOTAL) setTimeout(() => showToast('인장을 모두 모았다 — 장로에게 가 보자', 'hl'), 400);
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
    ctx.save(); ctx.globalAlpha = 0.26; ctx.fillStyle = '#06100c';
    ctx.beginPath(); ctx.ellipse(x, y - 1, r || 13, (r || 13) * 0.36, 0, 0, 6.283); ctx.fill(); ctx.restore();
  }
  function ellipseFill(x, y, rx, ry, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, 6.283); ctx.fill();
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.lineTo(x + w, y + r); ctx.lineTo(x + w, y + h - r);
    ctx.lineTo(x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.lineTo(x, y + h - r); ctx.lineTo(x, y + r); ctx.closePath();
  }
  function drawWaterSparkles(t, camY) {
    const pts = SPARK[state.scene] || [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const a = 0.16 + 0.42 * (0.5 + 0.5 * Math.sin(t * p.sp * 2.1 + p.ph));
      ctx.fillStyle = 'rgba(226,246,252,' + a.toFixed(3) + ')';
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
      rctx.globalAlpha = 0.70;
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
    rctx.fillStyle = 'rgba(92, 176, 206, 0.20)';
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
        const bh = 68 * (1 - p * 0.5);
        const g = ctx.createLinearGradient(0, f.y - camY - bh, 0, f.y - camY + 6);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.45, f.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = (1 - p) * 0.38; ctx.fillStyle = g;
        ctx.fillRect(f.x - 13 * (1 - p * 0.4), f.y - camY - bh, 26 * (1 - p * 0.4), bh + 6);
        for (let k = 0; k < 7; k++) {
          const ang = k * 0.9 + f.t * 1.6;
          const rr = r * 0.75;
          const px = f.x + Math.cos(ang) * rr, py = f.y - camY - 12 - Math.sin(ang * 1.3) * rr * 0.45 - p * 26;
          ctx.globalAlpha = (1 - p) * 0.9; ctx.fillStyle = k % 2 ? '#f2f7f4' : f.color;
          ctx.fillRect(Math.round(px), Math.round(py), 3, 3);
        }
      }
      ctx.restore();
    }
  }
  function bubble(x, y, text, color, hl) {
    ctx.save();
    ctx.font = '700 10px Galmuri11, sans-serif';
    const tw = Math.max(20, ctx.measureText(text).width + 12);
    const bx = Math.round(x - tw / 2), by = Math.round(y - 22 + Math.sin(tSec * 3 + x) * 1.5);
    ctx.fillStyle = 'rgba(14, 19, 25, 0.92)'; ctx.strokeStyle = hl ? PAL.lineHi : (color || PAL.line); ctx.lineWidth = 1.5;
    rrect(bx, by - 15, tw, 18, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 4, by + 3); ctx.lineTo(x, by + 7); ctx.lineTo(x + 4, by + 3); ctx.closePath(); ctx.fillStyle = 'rgba(14, 19, 25, 0.92)'; ctx.fill();
    ctx.fillStyle = hl ? '#ffffff' : (color || PAL.text); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by - 5);
    ctx.restore();
  }
  function drawWorldFx(t, camY) {
    // 횃불·등불·연못·샘물 반짝임 (금색 아님 — 부드러운 크림·민트·아이스)
    const spots = state.scene === 'village'
      ? [[257, 366, '#e8dfc8', 8], [536, 142, '#e8dfc8', 5], [392, 188, '#d8e6ee', 4], [470, 214, '#c8ecf4', 6], [560, 392, '#c8ecf4', 6], [640, 410, '#c8ecf4', 4], [300, 150, '#b4e8d6', 6], [620, 150, '#b4e8d6', 4], [120, 232, '#e8dfc8', 3]]
      : [[300, 160, '#c8ecf4', 7], [700, 320, '#c8ecf4', 5], [420, 200, '#b4e8d6', 5], [230, 400, '#e8dfc8', 5], [560, 160, '#b4e8d6', 4], [650, 420, '#c8ecf4', 4]];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < spots.length; s++) {
      const [sx, sy, col, n] = spots[s];
      for (let i = 0; i < n; i++) {
        const ph = s * 1.7 + i * 2.1;
        const rise = ((t * (0.18 + (i % 3) * 0.05) + i * 0.37 + s * 0.2) % 1);
        const px = sx + Math.sin(t * 0.9 + ph) * (8 + (i % 4) * 5) + (i - n / 2) * 4;
        const py = sy - rise * (state.scene === 'village' ? 40 : 24) + Math.cos(t * 1.3 + ph) * 3;
        ctx.globalAlpha = (1 - rise) * 0.7;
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
      const bob = Math.round(Math.sin(t * 2.6 + d.x * 0.07) * 0.8);
      drawShadow(d.x, d.y - camY, d.kind === 'hero' ? 12 : 11);
      if (d.kind === 'hero' && state.dir === 'left') {
        spriteAt(d.key, 'idle', Math.round(d.x), Math.round(d.y - camY), 1, bob, true);
      } else {
        spriteAt(d.key, 'idle', Math.round(d.x), Math.round(d.y - camY), 1, bob, false);
      }
    }
    for (const d of list) {
      if (d.kind === 'hero') continue;
      if (d.kind === 'follower') {
        if (state.guide === 'yeonhwa' && !state.roster.includes('yeonhwa') && !state.party[0]) {
          const topYf = d.y - camY - (SM[d.key] ? (SM[d.key].ay - 4) : 44);
          bubble(d.x, topYf, '어머니', PAL.mint, !!(lastNearestEntity && lastNearestEntity.e && lastNearestEntity.e.id === 'mother'));
        }
        continue;
      }
      const e = d.e;
      const topY = d.y - camY - (SM[d.key] ? (SM[d.key].ay - 4) : 44);
      if (e.id === 'mother') bubble(d.x, topY, '어머니', PAL.mint, lastNearestEntity && lastNearestEntity.e === e);
      else if (e.id === 'elder') bubble(d.x, topY, state.seals.length >= SEAL_TOTAL ? '장로 !' : '장로', PAL.lineHi, lastNearestEntity && lastNearestEntity.e === e);
      else if (!state.roster.includes(e.id)) bubble(d.x, topY, e.name + ' !', PAL.mint, lastNearestEntity && lastNearestEntity.e === e);
    }
    if (lastNearestSense && !dialog.active) {
      const s = lastNearestSense;
      const pulse = 0.55 + 0.45 * Math.sin(t * 4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(180,232,214,' + (0.35 + pulse * 0.45) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(s.x, s.y - camY, 16 + pulse * 5, 8 + pulse * 3, 0, 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    drawWorldFx(t, camY);
    // 은은한 가장자리 비네트 (밝은 모험감 유지)
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.02);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,10,14,0.34)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  /* ─────────────────────────── 전투 (포켓몬식 턴제) ─────────────────────────── */
  const battle = {
    active: false, kind: 'wild', phase: 'idle', enemy: null,
    ehp: 0, emax: 0, ehpShown: 0, hp: 0, mp: 0, maxHp: 0, maxMp: 0, hpShown: 0, mpShown: 0,
    turn: 1, broken: false, asked: false, heroAtkT: 0, enemyAtkT: 0, compAtkT: 0,
    shake: 0, hurtE: 0, hurtA: 0, flash: 0, lunge: 0, fxColor: '#b4e8d6',
    floaters: [], log: '', token: 0, allyBuff: 0, enemyStun: 0, inheritRevive: false, guard: 0, bg: null,
    over: false, menu: 'main', startedAt: 0
  };
  const BL = {
    eFoot: { x: 622, y: 190 }, ePlat: { x: 622, y: 188, rx: 104, ry: 27 },
    aFoot: { x: 214, y: 301 }, aPlat: { x: 214, y: 300, rx: 122, ry: 31 },
    cFoot: { x: 326, y: 292 }
  };
  function battleCompInfo() {
    if (battle.kind === 'prologue') return null;
    return followerInfo();
  }
  function heroSkillName(i) { return DATA.HERO[state.hero.form].skills[i].name; }
  function askAvailable() { return battle.active && battle.ehp > 0 && battle.ehp <= Math.floor(battle.emax * 0.3); }
  function enemyScale(m) {
    const target = battle.kind === 'prologue' ? 140 : (battle.enemy.sprite === 'enemy-wisp' ? 86 : 118);
    return target / Math.max(1, m.h);
  }
  function heroScale(m) { return 150 / Math.max(1, m.h); }
  function compScale(m) { return 108 / Math.max(1, m.h); }

  function setMsg(txt) { battle.log = txt; const el = $('battleMsg'); if (el && el.__t !== txt) { el.__t = txt; el.textContent = txt; } }
  function resetBattleTransient() {
    battle.heroAtkT = battle.enemyAtkT = battle.compAtkT = battle.shake = battle.hurtE = battle.hurtA = battle.flash = 0;
    battle.floaters = []; battle.allyBuff = 0; battle.enemyStun = 0; battle.guard = 0; battle.over = false;
    battle.menu = 'main';
  }
  function enterBattleUI() {
    $('battleUI').classList.remove('hidden');
    $('hud').classList.add('hidden'); $('topright').classList.add('hidden');
    $('exploreBottom').classList.add('hidden'); $('joystick').classList.add('hidden'); $('actions').classList.add('hidden');
    $('dialog').classList.add('hidden'); $('toastWrap').innerHTML = '';
    $('nameAsk').classList.add('hidden');
  }
  function startPrologueBattle() {
    hideBanner();
    $('prologueCard').classList.add('hidden');
    state.screen = 'battle';
    battle.active = true; battle.kind = 'prologue';
    const e = DATA.ENEMIES.yeonhwa;
    battle.enemy = e; battle.ehp = e.hp; battle.emax = e.hp; battle.ehpShown = e.hp;
    const g = DATA.HERO.general;
    battle.hp = g.hp; battle.maxHp = g.hp; battle.mp = g.mp; battle.maxMp = g.mp; battle.hpShown = g.hp; battle.mpShown = g.mp;
    battle.turn = 1; battle.broken = false; battle.asked = false; battle.token++;
    resetBattleTransient();
    battle.bg = 'assets/bg/battle_prologue.png'; battle.phase = 'player'; battle.fxColor = PAL.mint;
    battle.startedAt = tSec;
    enterBattleUI();
    setMsg('목령 전사 연화가 길을 막아섰다!');
    updateBattleBars(); setEnemyUI(); renderBattleCmds(); SFX.card();
    syncBGM('battle', state.scene);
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
    battle.enemy = Object.assign({}, base, { hp: Math.round(base.hp * scale), atk: Math.round(base.atk * (1 + Math.min(0.4, state.battlesWon * 0.04))), lv: (base.lv || 5) + Math.floor(state.battlesWon / 2) });
    battle.ehp = battle.enemy.hp; battle.emax = battle.enemy.hp; battle.ehpShown = battle.ehp;
    battle.maxHp = heroMaxHp(); battle.maxMp = heroMaxMp();
    battle.hp = clamp(state.hero.hp, 1, battle.maxHp); battle.mp = state.hero.mp; battle.hpShown = battle.hp; battle.mpShown = battle.mp;
    battle.turn = 1; battle.broken = false; battle.asked = false; battle.token++;
    resetBattleTransient();
    battle.inheritRevive = false;
    battle.bg = 'assets/bg/battle_field.png'; battle.phase = 'player'; battle.fxColor = PAL.mint;
    battle.startedAt = tSec;
    enterBattleUI();
    setMsg(josa(battle.enemy.name, '이', '가') + ' 튀어나왔다!');
    updateBattleBars(); setEnemyUI(); renderBattleCmds();
    syncBGM('battle', state.scene);
  }
  function setEnemyUI() {
    if (!battle.enemy) return;
    const e = battle.enemy;
    setText('enemyName', e.name); setText('enemyTitle', e.title || ''); setText('enemyLv', '레벨 ' + (e.lv || 5));
    setText('enemyHpText', '체력 ' + Math.max(0, battle.ehp) + ' / ' + battle.emax);
    let st = '';
    if (battle.kind === 'prologue') st = battle.broken ? '숨이 가빠졌다 — 이름을 묻자' : '';
    else st = askAvailable() ? '이름을 물을 수 있다' : (e.race === '야생' ? '야생' : '');
    const stEl = $('enemyState'); if (stEl && stEl.__t !== st) { stEl.__t = st; stEl.textContent = st; }
  }
  function updateBattleBars() {
    if (!battle.enemy) return;
    const ew = clamp(battle.ehpShown / Math.max(1, battle.emax) * 100, 0, 100);
    const ef = $('enemyHpFill'); if (ef && ef.__w !== ew.toFixed(1)) { ef.__w = ew.toFixed(1); ef.style.width = ef.__w + '%'; }
    const hw = clamp(battle.hpShown / Math.max(1, battle.maxHp) * 100, 0, 100);
    const hf = $('bHpFill'); if (hf && hf.__w !== hw.toFixed(1)) { hf.__w = hw.toFixed(1); hf.style.width = hf.__w + '%'; }
    const mw = clamp(battle.mpShown / Math.max(1, battle.maxMp) * 100, 0, 100);
    const mf = $('bMpFill'); if (mf && mf.__w !== mw.toFixed(1)) { mf.__w = mw.toFixed(1); mf.style.width = mf.__w + '%'; }
    setText('enemyHpText', '체력 ' + Math.max(0, Math.round(battle.ehpShown)) + ' / ' + battle.emax);
    setText('bHpText', Math.max(0, Math.round(battle.hpShown)) + '/' + battle.maxHp);
    setText('bMpText', Math.max(0, Math.round(battle.mpShown)) + '/' + battle.maxMp);
    const heroName = battle.kind === 'prologue' ? '인간 대장군' : DATA.HERO.woodboy.name;
    setText('bAllyName', heroName);
    setText('bAllyLv', '레벨 ' + (battle.kind === 'prologue' ? 28 : state.hero.lv));
    const ci = battleCompInfo();
    setText('bCompName', ci ? ('동행 · ' + COMP[ci.id].name + (ci.kind === 'guide' ? ' (안내)' : '')) : (battle.kind === 'wild' ? '혼자 싸운다' : '홀로 맞선다'));
  }
  function partyIdsInOrder() {
    const out = [];
    for (let i = 0; i < 3; i++) { const id = state.party[i]; if (id && state.roster.includes(id) && COMP[id] && COMP[id].sprite) out.push(id); }
    return out;
  }
  function battleSkills() {
    if (battle.kind === 'prologue') {
      const locked = battle.broken;
      return [
        { id: 'basic', label: '대검 베기', hint: '기력 0', locked: locked, why: '이름을 먼저 물어야 한다' },
        { id: 'heavy', label: '강타', hint: '기력 6', locked: locked || battle.mp < 6, why: locked ? '이름을 먼저 물어야 한다' : '기력이 부족하다' },
        { id: 'charge', label: '기합', hint: '기력 +9', locked: locked, why: '이름을 먼저 물어야 한다' },
        { id: 'back', label: '뒤로', hint: '명령으로', locked: false }
      ];
    }
    const inh = state.inheritSkill ? INH[state.inheritSkill] : null;
    const list = [
      { id: 'basic', label: heroSkillName(0), hint: '기력 0', locked: false },
      { id: 'skill2', label: heroSkillName(1), hint: '기력 4', locked: battle.mp < 4, why: '기력이 부족하다' }
    ];
    if (inh) list.push({ id: 'inherit', label: inh.name.replace('전생 · ', '전생 '), hint: inh.mp ? '기력 ' + inh.mp : '기력 0', locked: battle.mp < inh.mp, why: '기력이 부족하다' });
    else list.push({ id: 'charge', label: '기합', hint: '기력 +9', locked: false });
    list.push({ id: 'back', label: '뒤로', hint: '명령으로', locked: false });
    return list;
  }
  function renderBattleCmds() {
    const el = $('battleCmds');
    let html = '';
    const b = (act, label, hint, cls, extra) => '<button class="bbtn' + (cls ? ' ' + cls : '') + '" data-bact="' + act + '"><span>' + esc(label) + '</span><small' + (extra || '') + '>' + esc(hint || '') + '</small></button>';
    if (battle.menu === 'skill') {
      battleSkills().forEach((sk, i) => { html += b(sk.id === 'back' ? 'back' : ('use:' + i), sk.label, sk.hint, sk.locked ? 'locked' : ''); });
    } else if (battle.menu === 'party') {
      const ids = partyIdsInOrder();
      let n = 0;
      for (let i = 0; i < 3; i++) {
        if (ids[i]) {
          const c = COMP[ids[i]];
          const cur = (battleCompInfo() && battleCompInfo().id === ids[i]);
          html += b('swap:' + ids[i], c.name, cur ? '선발' : (i === 0 ? '선발' : '대기'), cur ? 'picked' : '');
          n++;
        } else {
          html += b('none', i === 0 ? '빈 자리' : '—', '', 'locked');
          n++;
        }
      }
      html += b('back', '뒤로', '명령으로', '');
    } else {
      const askReady = askAvailable();
      const proLocked = battle.kind === 'prologue';
      html += b('skill', '기술', '싸운다', '');
      html += b('party', '동료', partyIdsInOrder().length > 1 ? '교대' : '돕는다', '');
      if (askReady) html += b('ask', '이름 묻기', '지금 묻는다', 'ask');
      else html += b('item', '도구', '약초 ' + state.herbs, state.herbs <= 0 ? 'locked' : '');
      html += b('flee', '도주', proLocked ? '물러설 수 없다' : '숲길로', proLocked ? 'locked' : '');
    }
    el.innerHTML = html;
    Array.prototype.forEach.call(el.querySelectorAll('button'), (btn) => {
      btn.addEventListener('click', () => onBattleCmd(btn.dataset.bact));
    });
  }
  function floater(text, x, y, color, big) { battle.floaters.push({ text, x, y, t: 0, color: color || PAL.text, big: !!big }); }

  function onBattleCmd(act) {
    if (!battle.active || battle.phase !== 'player') return;
    if (act === 'back') { SFX.tap(); battle.menu = 'main'; renderBattleCmds(); setMsg('무엇을 할까?'); return; }
    if (act === 'none') { SFX.error(); return; }
    if (act === 'skill') { SFX.tap(); battle.menu = 'skill'; renderBattleCmds(); setMsg('어떤 기술을 쓸까?'); return; }
    if (act === 'party') { SFX.tap(); battle.menu = 'party'; renderBattleCmds(); setMsg('누구와 교대할까?'); return; }
    if (act === 'ask') {
      if (!askAvailable()) { SFX.error(); showToast('적의 체력이 30% 이하일 때 이름을 물을 수 있다'); return; }
      openNameAsk(); return;
    }
    if (act === 'item') {
      if (state.herbs <= 0) { SFX.error(); showToast('약초가 없다'); return; }
      SFX.tap(); battle.menu = 'main'; runPlayerTurn({ type: 'item' }); return;
    }
    if (act === 'flee') {
      if (battle.kind === 'prologue') { SFX.error(); showToast('길을 막고 있다 — 물러설 수 없다'); return; }
      SFX.tap(); battle.menu = 'main'; runPlayerTurn({ type: 'flee' }); return;
    }
    if (act.indexOf('swap:') === 0) {
      const id = act.slice(5);
      const ci = battleCompInfo();
      if (ci && ci.id === id) { SFX.error(); showToast('이미 앞에 서 있다'); return; }
      SFX.tap(); battle.menu = 'main'; runPlayerTurn({ type: 'swap', id }); return;
    }
    if (act.indexOf('use:') === 0) {
      const idx = +act.slice(4);
      const sk = battleSkills()[idx]; if (!sk) return;
      if (sk.locked) { SFX.error(); showToast(sk.why || '지금은 쓸 수 없다'); return; }
      SFX.tap(); battle.menu = 'main'; runPlayerTurn({ type: 'skill', id: sk.id });
    }
  }

  async function runPlayerTurn(cmd) {
    battle.phase = 'anim';
    const tk = ++battle.token;
    const atk = battle.kind === 'prologue' ? DATA.HERO.general.atk : heroAtk();
    if (cmd.type === 'swap') {
      const id = cmd.id, c = COMP[id];
      const prev = state.party[0];
      const slot = state.party.indexOf(id);
      if (slot >= 0) { state.party[slot] = prev; state.party[0] = id; }
      battle.lunge = 1; battle.hurtA = 0.36; battle.fxColor = PAL.ice;
      setMsg(c.name + ', 앞에 서라!'); SFX.card();
      await sleep(420); if (tk !== battle.token) return;
      battle.lunge = 0;
      const askB0 = askAvailable();
      await companionAction(tk); if (tk !== battle.token) return;
      if (battle.ehp <= 0) return winBattle(tk);
      if (!askB0 && askAvailable()) return pauseForAsk();
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    if (cmd.type === 'item') {
      state.herbs--; const heal = Math.round(battle.maxHp * 0.3);
      battle.hp = Math.min(battle.maxHp, battle.hp + heal);
      setMsg('약초를 사용했다 — 체력 +' + heal); floater('+' + heal, BL.aFoot.x, 218, PAL.mintDk, true); SFX.heal();
      updateBattleBars(); renderBattleCmds();
      await sleep(600); if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    if (cmd.type === 'flee') {
      setMsg('재빨리 몸을 돌렸다…'); SFX.flee();
      await sleep(480); if (tk !== battle.token) return;
      if (Math.random() < 0.8) { showToast('무사히 빠져나왔다'); endBattle(false); return; }
      setMsg('도망치지 못했다!'); await sleep(380); if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    // 기술
    const id = cmd.id;
    let mult = 1, color = PAL.mint, flat = 0, label = '';
    if (id === 'basic') { label = battle.kind === 'prologue' ? '대검 베기' : heroSkillName(0); }
    else if (id === 'heavy') { battle.mp -= 6; label = '강타'; mult = 1.45; color = PAL.blush; updateBattleBars(); }
    else if (id === 'skill2') { battle.mp -= 4; label = heroSkillName(1); mult = 1.25; color = PAL.mint; updateBattleBars(); }
    else if (id === 'charge') {
      const gain = 9; battle.mp = Math.min(battle.maxMp, battle.mp + gain); battle.guard = 5;
      setMsg('기합 — 숨을 고르고 기력을 +' + gain + ' (다음 피해 -5)'); floater('기력 +' + gain, BL.aFoot.x, 222, PAL.ice, false); SFX.card();
      updateBattleBars(); renderBattleCmds();
      await sleep(540); if (tk !== battle.token) return;
      await enemyTurn(tk); if (tk !== battle.token) return;
      finishTurn(); return;
    }
    else if (id === 'inherit') {
      const inh = INH[state.inheritSkill];
      battle.mp -= inh.mp; updateBattleBars(); renderBattleCmds();
      if (state.inheritSkill === 'issum') { label = '전생 · 일섬'; mult = 1.56; color = PAL.ice; }
      else if (state.inheritSkill === 'name') {
        label = '전생 · 이름읽기'; mult = 0.75; color = PAL.ice;
        battle.enemyStun = 1; battle.allyBuff = 1;
        setMsg('이름과 약점을 읽었다 — 적이 움츠러든다 (다음 공격 130%)');
        await sleep(380); if (tk !== battle.token) return;
      } else if (state.inheritSkill === 'giback') {
        const heal = Math.round(battle.maxHp * 0.4); battle.hp = Math.min(battle.maxHp, battle.hp + heal);
        setMsg('불굴의 기백 — 체력 +' + heal); floater('+' + heal, BL.aFoot.x, 218, PAL.mintDk, true); SFX.heal(); updateBattleBars();
        await sleep(640); if (tk !== battle.token) return;
        const askB = askAvailable();
        await companionAction(tk); if (tk !== battle.token) return;
        if (battle.ehp <= 0) return winBattle(tk);
        if (!askB && askAvailable()) return pauseForAsk();
        await enemyTurn(tk); if (tk !== battle.token) return;
        finishTurn(); return;
      }
    }
    let dmg = Math.max(2, Math.round(ri(atk * 0.86 * mult, atk * 1.14 * mult) + flat));
    const syn = getSynergy();
    const firstTurn = battle.turn === 1;
    let crit = Math.random() < (firstTurn && syn && syn.race === '무영' ? 0.32 : 0.09);
    if (crit) dmg = Math.round(dmg * 1.6);
    if (battle.allyBuff > 0 && id !== 'name') { dmg = Math.round(dmg * 1.3); battle.allyBuff--; }
    if (state.inheritSkill === 'issum' && id === 'inherit' && Math.random() < 0.3) dmg = Math.round(dmg * 1.25);
    // 연출: 뒷모습 돌진 → 적 피격 깜빡임/셰이크 → HP 감소
    const askBefore = askAvailable();
    battle.heroAtkT = 0.42; battle.fxColor = color; SFX.slash();
    setMsg(label + '!');
    await sleep(220); if (tk !== battle.token) return;
    battle.heroAtkT = 0;
    if (battle.kind === 'prologue') {
      battle.ehp = Math.max(1, battle.ehp - dmg);
      if (battle.ehp <= Math.floor(battle.emax * 0.3)) battle.broken = true;
    } else {
      let nd = battle.ehp - dmg;
      if (nd <= 0 && !askBefore) nd = 1;   // 30% 이하로 처음 떨어지는 일격은 이름을 물을 틈을 남긴다
      battle.ehp = Math.max(0, nd);
    }
    battle.hurtE = 0.5; battle.shake = 1; battle.flash = 0.7; SFX.hit();
    floater((crit ? '치명 ' : '') + dmg, BL.eFoot.x, 128, crit ? '#f2d6d6' : PAL.blush, crit || mult > 1.1);
    updateBattleBars(); setEnemyUI(); renderBattleCmds();
    await sleep(460); if (tk !== battle.token) return;
    if (battle.kind === 'prologue' && battle.broken && battle.ehp > 0) {
      setMsg('숨이 가빠졌다 — 이름을 묻자.'); setEnemyUI(); renderBattleCmds(); SFX.card();
      battle.phase = 'player'; battle.menu = 'main';
      return;
    }
    if (battle.kind !== 'prologue' && !askBefore && askAvailable() && battle.ehp > 0) return pauseForAsk();
    if (battle.ehp <= 0) { if (battle.kind === 'prologue') { battle.ehp = 1; battle.broken = true; setMsg('…쓰러뜨리기 전에, 이름을 묻자.'); renderBattleCmds(); battle.phase = 'player'; return; } return winBattle(tk); }
    await companionAction(tk); if (tk !== battle.token) return;
    if (battle.ehp <= 0) return winBattle(tk);
    if (!askBefore && askAvailable()) return pauseForAsk();
    await enemyTurn(tk); if (tk !== battle.token) return;
    finishTurn();
  }
  function pauseForAsk() {
    setMsg('숨이 가빠졌다 — 이름을 묻거나, 마저 베어도 좋다.');
    setEnemyUI(); renderBattleCmds(); SFX.card();
    battle.phase = 'player'; battle.menu = 'main';
  }
  async function companionAction(tk) {
    const ci = battleCompInfo();
    if (!ci) return;
    const c = COMP[ci.id];
    if (!c || !c.sprite) return;
    battle.compAtkT = 0.42; battle.fxColor = PAL.mint; setMsg(c.name + '의 일격!'); SFX.slash();
    await sleep(200); if (tk !== battle.token) return;
    battle.compAtkT = 0;
    let dmg = Math.max(2, Math.round(c.atk * rnd(0.85, 1.12)));
    const askWas = askAvailable();
    if (battle.kind === 'prologue') {
      battle.ehp = Math.max(1, battle.ehp - dmg);
      if (battle.ehp <= Math.floor(battle.emax * 0.3)) battle.broken = true;
    } else {
      let nd = battle.ehp - dmg;
      if (nd <= 0 && !askWas) nd = 1;   // 동료의 일격도 이름을 물을 틈을 남긴다
      battle.ehp = Math.max(0, nd);
    }
    battle.hurtE = 0.42; battle.shake = 0.7; SFX.hit();
    floater(String(dmg), BL.eFoot.x - 24, 150, PAL.mint, false);
    updateBattleBars(); setEnemyUI();
    await sleep(400); if (tk !== battle.token) return;
    if (battle.kind === 'prologue' && battle.broken && battle.ehp > 0 && battle.phase !== 'player') { /* 표시만 */ }
  }
  async function enemyTurn(tk) {
    battle.phase = 'anim';
    if (battle.enemyStun > 0) {
      battle.enemyStun--; setMsg(battle.enemy.name + ' — 움츠러들어 움직이지 못한다!');
      await sleep(560); return;
    }
    battle.enemyAtkT = 0.42; battle.fxColor = PAL.red;
    setMsg(battle.enemy.name + '의 ' + battle.enemy.moves[ri(0, battle.enemy.moves.length - 1)] + '!'); SFX.slash();
    await sleep(210); if (tk !== battle.token) return;
    battle.enemyAtkT = 0;
    let dmg = Math.max(2, ri(battle.enemy.atk * 0.8, battle.enemy.atk * 1.25) - Math.floor((battle.kind === 'prologue' ? DATA.HERO.general.def : heroDef()) * 0.35) - (battle.guard || 0));
    battle.guard = 0;
    battle.hp = Math.max(0, battle.hp - dmg);
    battle.hurtA = 0.5; battle.shake = 1; battle.flash = 0.8; SFX.hit();
    floater('-' + dmg, BL.aFoot.x, 206, PAL.blush, true);
    updateBattleBars();
    await sleep(460); if (tk !== battle.token) return;
    if (battle.hp <= 0) {
      if (battle.kind === 'wild' && state.inheritSkill === 'giback' && !battle.inheritRevive) {
        battle.inheritRevive = true;
        battle.hp = Math.round(battle.maxHp * 0.4);
        setMsg('불굴의 기백 — 쓰러지려는 순간 다시 일어섰다!'); floater('불굴!', BL.aFoot.x, 196, PAL.mint, true);
        SFX.heal(); updateBattleBars();
        await sleep(700); if (tk !== battle.token) return;
        return;
      }
      return loseBattle(tk);
    }
  }
  function finishTurn() {
    battle.turn++;
    battle.phase = 'player'; battle.menu = 'main';
    if (battle.kind === 'prologue' && battle.broken) setMsg('숨이 가빠졌다 — 이름을 묻자.');
    else setMsg('무엇을 할까?');
    setEnemyUI(); updateBattleBars(); renderBattleCmds();
  }
  async function winBattle(tk) {
    if (battle.phase === 'over') return;
    battle.phase = 'over'; battle.over = true;
    const syn = getSynergy();
    let coins = battle.enemy.coins || 5;
    if (syn && syn.race === '인간') coins = Math.round(coins * 1.3);
    setMsg(josa(battle.enemy.name, '을', '를') + ' 물리쳤다! 엽전 +' + coins);
    battle.ehp = 0; updateBattleBars(); SFX.recruit(); flashScreen(PAL.mint);
    await sleep(780); if (tk !== battle.token) return;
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
    setMsg('쓰러졌다… 그러나 환생은 계속된다.');
    await sleep(950); if (tk !== battle.token) return;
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
    battle.active = false; battle.phase = 'idle'; battle.menu = 'main';
    $('battleUI').classList.add('hidden'); $('nameAsk').classList.add('hidden');
    state.screen = 'field';
    syncFieldUI();
    syncBGM('field', state.scene);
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
    battle.flash = Math.max(0, battle.flash - dt * 4.2);
    battle.hurtE = Math.max(0, battle.hurtE - dt);
    battle.hurtA = Math.max(0, battle.hurtA - dt);
    if (battle.heroAtkT > 0) battle.heroAtkT = Math.max(0, battle.heroAtkT - dt);
    if (battle.enemyAtkT > 0) battle.enemyAtkT = Math.max(0, battle.enemyAtkT - dt);
    if (battle.compAtkT > 0) battle.compAtkT = Math.max(0, battle.compAtkT - dt);
    if (battle.lunge > 0) battle.lunge = Math.max(0, battle.lunge - dt * 2.6);
    for (let i = battle.floaters.length - 1; i >= 0; i--) { battle.floaters[i].t += dt; if (battle.floaters[i].t > 1.15) battle.floaters.splice(i, 1); }
    for (let i = senseFx.length - 1; i >= 0; i--) { senseFx[i].t += dt; if (senseFx[i].t > 1.5) senseFx.splice(i, 1); }
    // HP 바 부드러운 감소
    const k = Math.min(1, dt * 4.6);
    battle.ehpShown += (battle.ehp - battle.ehpShown) * k; if (Math.abs(battle.ehp - battle.ehpShown) < 0.05) battle.ehpShown = battle.ehp;
    battle.hpShown += (battle.hp - battle.hpShown) * k; if (Math.abs(battle.hp - battle.hpShown) < 0.05) battle.hpShown = battle.hp;
    battle.mpShown += (battle.mp - battle.mpShown) * k; if (Math.abs(battle.mp - battle.mpShown) < 0.05) battle.mpShown = battle.mp;
    if (battle.active) updateBattleBars();
  }
  function kOf(timer, dur) { return Math.sin(clamp(1 - timer / dur, 0, 1) * Math.PI); }
  function drawPlatform(cx, cy, rx, ry) {
    ctx.save();
    ellipseFill(cx, cy + 4, rx + 5, ry + 4, 'rgba(8,16,12,0.28)');
    ellipseFill(cx, cy, rx, ry, '#465c44');
    ellipseFill(cx, cy - 1, rx - 5, ry - 3, '#5f7854');
    ellipseFill(cx, cy - 1, rx - 14, ry - 6, '#787c5e');
    ellipseFill(cx - 4, cy - 3, rx - 24, ry - 9, '#8f9470');
    ctx.strokeStyle = 'rgba(220,235,210,0.30)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.restore();
  }
  function drawBattle(t) {
    const bg = IMG[battle.bg];
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    else { ctx.fillStyle = '#1b2530'; ctx.fillRect(0, 0, W, H); }
    if (!battle.enemy) return;
    ctx.imageSmoothingEnabled = false;
    // 발판 2개 (좌하단 아군 · 우상단 적)
    drawPlatform(BL.ePlat.x, BL.ePlat.y, BL.ePlat.rx, BL.ePlat.ry);
    drawPlatform(BL.aPlat.x, BL.aPlat.y, BL.aPlat.rx, BL.aPlat.ry);

    const sh = battle.shake;
    const ox = sh > 0 ? Math.round((Math.random() - 0.5) * 8 * sh) : 0;
    const oy = sh > 0 ? Math.round((Math.random() - 0.5) * 5 * sh) : 0;
    ctx.save(); ctx.translate(ox, oy);

    // ── 적 정면 스프라이트 (우상단) ──
    const e = battle.enemy;
    const em = SM[e.sprite];
    let ex = BL.eFoot.x, ey = BL.eFoot.y + Math.sin(t * 2.1) * 1.2;
    if (battle.enemyAtkT > 0) { const k = kOf(battle.enemyAtkT, 0.42); ex -= k * 62; ey += k * 30; }
    if (em) {
      drawShadow(ex, ey - 1, 40);
      const blink = battle.hurtE > 0 && Math.floor(battle.hurtE * 30) % 2 === 0;
      if (!(blink || (battle.over && battle.ehp <= 0 && Math.floor(t * 12) % 2 === 0))) {
        spriteAt(e.sprite, battle.enemyAtkT > 0 && em.atk ? 'atk' : 'idle', Math.round(ex), Math.round(ey), enemyScale(em), 0);
      }
      // 적 공격 궤적
      if (battle.enemyAtkT > 0) {
        const a = clamp(battle.enemyAtkT / 0.42, 0, 1);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = PAL.red; ctx.globalAlpha = a * 0.85; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(BL.aFoot.x + 18, BL.aFoot.y - 84, 46 + (1 - a) * 18, -1.0, 1.0); ctx.stroke();
        ctx.restore();
      }
    }

    // ── 동행 뒷모습 (아군 뒤쪽) ──
    const ci = battleCompInfo();
    if (ci) {
      const cm = SM[ci.sprite + '-back'] || SM[ci.sprite];
      if (cm) {
        let cx = BL.cFoot.x, cy = BL.cFoot.y + Math.sin(t * 2.3 + 1.4) * 1.1;
        if (battle.compAtkT > 0) { const k = kOf(battle.compAtkT, 0.42); cx += k * 54; cy -= k * 26; }
        drawShadow(cx, cy, 26);
        spriteAt(ci.sprite + '-back', 'idle', Math.round(cx), Math.round(cy), compScale(cm), 0);
      }
    }

    // ── 내 뒷모습 (좌하단) ──
    const heroKey = DATA.HERO[state.hero.form].sprite + '-back';
    const hm = SM[heroKey];
    if (hm) {
      let hx = BL.aFoot.x, hy = BL.aFoot.y + Math.sin(t * 2.4) * 1.1;
      if (battle.heroAtkT > 0) { const k = kOf(battle.heroAtkT, 0.42); hx += k * 76; hy -= k * 42; }
      if (battle.lunge > 0) { const k = Math.sin((1 - battle.lunge) * Math.PI); hx += k * 20; hy -= k * 10; }
      drawShadow(hx, hy, 40);
      const blink = battle.hurtA > 0 && Math.floor(battle.hurtA * 30) % 2 === 0;
      if (!blink) spriteAt(heroKey, 'idle', Math.round(hx), Math.round(hy), heroScale(hm), 0);
    }

    // ── 내 공격 크레센트 궤적 (적 위치) ──
    if (battle.heroAtkT > 0 || battle.compAtkT > 0) {
      const a = battle.heroAtkT > 0 ? clamp(battle.heroAtkT / 0.42, 0, 1) : clamp(battle.compAtkT / 0.42, 0, 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = battle.fxColor || PAL.mint; ctx.globalAlpha = a * 0.9; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(BL.eFoot.x - 8, BL.eFoot.y - 54, 44 + (1 - a) * 20, -1.15, 1.05); ctx.stroke();
      ctx.globalAlpha = a * 0.45; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(BL.eFoot.x - 8, BL.eFoot.y - 54, 32 + (1 - a) * 20, -1.0, 0.95); ctx.stroke();
      ctx.restore();
    }

    // ── 피해 숫자 ──
    for (const f of battle.floaters) {
      const p = clamp(f.t / 1.15, 0, 1);
      const fy = f.y - 32 * (1 - Math.pow(1 - p, 2)) - p * 10;
      const alpha = p < 0.75 ? 1 : (1 - (p - 0.75) / 0.25);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = (f.big ? '700 22px' : '700 16px') + ' Galmuri14, Galmuri11, sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,12,16,0.95)';
      ctx.strokeText(f.text, f.x, fy); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, fy);
      ctx.restore();
    }
    ctx.restore();

    // 피격 플래시 (뮤트)
    if (battle.flash > 0) {
      ctx.save(); ctx.globalAlpha = battle.flash * 0.16; ctx.fillStyle = PAL.blush; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
  }

  /* ── 이름 묻기 ── */
  function openNameAsk() {
    battle.phase = 'ask'; battle.menu = 'main'; SFX.card();
    const e = battle.enemy;
    const pct = Math.round(battle.ehp / battle.emax * 100);
    $('nameAsk').innerHTML =
      '<div class="ask-card panel">' +
      '<div class="ask-head"><span class="ask-kicker">이름을 묻다</span><span class="ask-race">' + esc(e.title) + ' · 체력 ' + battle.ehp + ' / ' + battle.emax + ' (' + pct + '%)</span></div>' +
      '<div class="ask-nameline"><span class="ask-name">' + esc(e.name) + '</span><span class="ask-sub">' + esc(e.race) + ' · 네 검이 닿기 직전의 적</span></div>' +
      '<div class="ask-rule"></div>' +
      '<div class="ask-story">' + esc(e.story || '') + '</div>' +
      '<div class="ask-quote">' + esc(e.quote || '') + '</div>' +
      '<div class="ask-note">이름을 새기면 베게 되고, 이름을 기억하면 인연이 된다.<br>다음 생은 — 그 이름 위에 시작된다.</div>' +
      '<div class="ask-btns">' +
      '<button class="abtn kill" id="askKill">베어버리기<small>전생 기록에 이름을 새긴다</small></button>' +
      '<button class="abtn spare" id="askSpare">살려보내기<small>인연으로 이름을 기억한다</small></button>' +
      '</div></div>';
    $('nameAsk').classList.remove('hidden');
    $('askKill').addEventListener('click', () => chooseNameAsk('kill'));
    $('askSpare').addEventListener('click', () => chooseNameAsk('spare'));
  }
  async function chooseNameAsk(kind) {
    if (battle.phase !== 'ask') return;
    battle.phase = 'anim'; battle.asked = true; const tk = ++battle.token;
    $('nameAsk').classList.add('hidden');
    hideBanner();
    const e = battle.enemy;
    if (battle.kind === 'prologue') {
      battle.active = false;
      $('battleUI').classList.add('hidden');
      if (kind === 'kill') {
        state.branch = 'kill';
        state.killLedger.push({ id: 'yeonhwa', name: '연화', race: '목령', place: '황혼의 목령 마을', role: '목령 전사' });
        SFX.hit(); flashScreen(PAL.red);
        startDialog({
          speaker: '전장', tag: '베어버리기', lines: ['대장군의 검이 내려졌다. 붉은 낙엽이 흩날렸다.', '「…아이들아.」 — 목령 · 연화, 마지막 숨이 멎었다.', '이름을 새기며, 인간 대장군의 전생이 막을 내린다.'], onDone: () => startReincarnation('kill')
        });
      } else {
        state.branch = 'spare';
        state.bondLedger.push({ id: 'yeonhwa', name: '연화', race: '목령', place: '황혼의 목령 마을', role: '목령 전사' });
        SFX.heal(); flashScreen(PAL.mint);
        startDialog({
          speaker: '연화', portrait: 'assets/portraits/comp-yeonhwa.png', tag: '살려보내기', lines: ['…왜 검을 거두었나. 나는 너의 적인데.', '대장군은 아무 말 없이 검을 내렸다. 그 이름을, 처음으로 기억하며.', '그 순간 — 천 년 만에 멈춘 환생의 길이, 대장군의 운명을 삼켰다.'], onDone: () => startReincarnation('spare')
        });
      }
      return;
    }
    // 야생 몬스터 — 이름을 새기거나 인연으로 남기거나
    if (kind === 'kill') {
      state.killLedger.push({ id: e.id, name: e.name, race: '야생', place: MAPS[state.scene].name, role: e.title });
      ehpZeroForce();
      const syn = getSynergy();
      let coins = e.coins || 5; if (syn && syn.race === '인간') coins = Math.round(coins * 1.3);
      setMsg('이름을 새기고 — ' + josa(e.name, '을', '를') + ' 베어냈다. 엽전 +' + coins);
      SFX.hit(); battle.shake = 0.8; flashScreen(PAL.red);
      await sleep(680); if (tk !== battle.token) return;
      state.coins += coins; state.battlesWon++; state.hero.hp = Math.max(1, battle.hp); state.hero.mp = battle.mp;
      state.exp += 35; const lvUp = checkLevelUp(); save();
      endBattle(true);
      showToast('이름을 새겼다 — ' + e.name + ' · 엽전 +' + coins + (lvUp ? ' · 레벨 ' + state.hero.lv : ''));
    } else {
      state.bondLedger.push({ id: e.id, name: e.name, race: '야생', place: MAPS[state.scene].name, role: e.title });
      setMsg(e.name + ' — 이름을 기억한 채, 조용히 숲으로 돌아갔다.');
      SFX.heal(); flashScreen(PAL.mint);
      await sleep(720); if (tk !== battle.token) return;
      state.hero.hp = Math.max(1, battle.hp); state.hero.mp = battle.mp; state.exp += 20; save();
      endBattle(false);
      showToast('인연으로 이름을 기억했다 — ' + e.name);
    }
  }
  function ehpZeroForce() { battle.ehp = 0; updateBattleBars(); }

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
    for (let i = 0; i < 70; i++) reDots.push({ x: Math.random() * W, y: Math.random() * H, sp: 0.15 + Math.random() * 0.5, r: 1 + Math.random() * 2.2, ph: Math.random() * 6.28, ice: Math.random() < 0.4 });
    reinc.active = true; reinc.t0 = tSec; reinc.stage = 0; reinc.chosen = null; reinc.chosenAt = 0; reinc.auto = false; reinc.finishAt = 0;
    SFX.reinc();
    syncBGM('reincarnation', state.scene);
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
        '<div class="re-wake-sub" style="color:var(--mint)">전생 스킬 «' + esc(sk ? sk.name : '') + '»이(가) 손끝에 남았다</div>' +
        '</div>';
    }
  }
  function reincChoose(id) {
    if (!reinc.active || reinc.stage !== 3 || reinc.chosen) return;
    if (!INH[id]) return;
    reinc.chosen = id; reinc.chosenAt = tSec - reinc.t0;
    SFX.recruit(); flashScreen(PAL.mint);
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
    const g = reCtx.createRadialGradient(W / 2, H * 0.46, 20, W / 2, H * 0.5, W * 0.62);
    if (reinc.stage >= 4) { g.addColorStop(0, '#2c423c'); g.addColorStop(0.5, '#16211f'); g.addColorStop(1, '#07090c'); }
    else { g.addColorStop(0, '#1c2838'); g.addColorStop(0.45, '#101722'); g.addColorStop(1, '#07090c'); }
    reCtx.fillStyle = g; reCtx.fillRect(0, 0, W, H);
    for (const d of reDots) {
      const y = (d.y - el * 26 * d.sp) % H; const yy = y < 0 ? y + H : y;
      const a = 0.32 + 0.48 * Math.sin(t * 1.7 + d.ph);
      reCtx.fillStyle = d.ice ? 'rgba(168,203,232,' + (a * 0.7).toFixed(3) + ')' : 'rgba(180,232,214,' + (a * 0.75).toFixed(3) + ')';
      reCtx.fillRect(Math.round(d.x + Math.sin(t * 0.6 + d.ph) * 12), Math.round(yy), d.r, d.r);
    }
    const rg = reCtx.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, 300);
    rg.addColorStop(0, reinc.stage >= 4 ? 'rgba(180,232,214,0.20)' : 'rgba(168,203,232,0.14)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    reCtx.fillStyle = rg; reCtx.fillRect(0, 0, W, H);
  }
  function finishReincarnation() {
    reinc.active = false;
    $('reincarnation').classList.add('hidden');
    const wb = DATA.HERO.woodboy;
    state.hero = { form: 'woodboy', lv: 1, hp: wb.hp, maxHp: wb.maxHp, mp: wb.mp, maxMp: wb.maxMp, atk: wb.atk, def: wb.def };
    state.scene = 'village'; state.x = MAPS.village.heroSpawn[0]; state.y = MAPS.village.heroSpawn[1]; state.dir = 'down';
    state.guide = 'yeonhwa'; state.flags.prologueDone = true;
    state.camY = camTargetFor(state.y); resetTrail(); senseFx = [];
    state.screen = 'field';
    syncFieldUI();
    syncBGM('field', state.scene);
    clampHero(); updateUI(); save();
    fadeFlashIn();
    setTimeout(() => { showBanner('황혼의 목령 마을 — 어머니가 뒤따라온다. 「확인」으로 말을 걸자', 'pulse', 3600); }, 400);
  }
  function fadeFlashIn() { const f = $('fade'); f.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on'))); }

  /* ─────────────────────────── 타이틀 · 프롤로그 ─────────────────────────── */
  function showTitle(saved) {
    state.screen = 'title';
    $('hud').classList.add('hidden'); $('topright').classList.add('hidden'); $('exploreBottom').classList.add('hidden');
    $('joystick').classList.add('hidden'); $('actions').classList.add('hidden'); $('battleUI').classList.add('hidden');
    $('dialog').classList.add('hidden'); $('codexModal').classList.add('hidden'); $('saveModal').classList.add('hidden');
    $('prologueCard').classList.add('hidden');
    hideBanner();
    const ts = $('titleScreen');
    const bg = IMG['assets/bg/title.png'];
    ts.style.backgroundImage = bg ? 'url(' + assetURL('assets/bg/title.png') + ')' : 'linear-gradient(180deg,#26384a,#0e1319)';
    ts.innerHTML =
      '<div class="shade"></div>' +
      '<div class="t-ver">V0.2</div>' +
      '<div class="tw">' +
      '<div class="t-kicker">판타지 RPG 도트 모험</div>' +
      '<h1 class="t-main"><span>다음 생에는</span><span>나를 죽여라</span></h1>' +
      '<div class="t-rule"><i></i><b></b></div>' +
      '<div class="t-sub">황혼의 목령 마을 — V0.2</div>' +
      '<div class="t-btns">' +
      '<button class="tbtn primary" id="btnNew">새로 시작</button>' +
      '<button class="tbtn" id="btnContinue"' + (saved ? '' : ' disabled') + '>이어하기</button>' +
      '</div>' +
      '<div class="t-quote">“이 세계에서 죽음은 끝이 아니다 — 자신이 죽인 자의 종족으로 다시 태어난다.”</div>' +
      '</div>' +
      '<div class="t-foot">가로 권장 · 터치 조작</div>';
    ts.classList.remove('hidden');
    $('btnNew').addEventListener('click', () => { SFX.tap(); startNewGame(); });
    $('btnContinue').addEventListener('click', () => { if (!loadSave()) return; SFX.tap(); continueGame(); });
    syncBGM('title', state.scene);
  }
  async function continueGame() {
    await ensureRest();
    const saved = loadSave(); if (!saved) return;
    applyLoadedState(saved);
    fadeOut(() => {
      $('titleScreen').classList.add('hidden');
      state.screen = 'field';
      state.scene = MAPS[state.scene] ? state.scene : 'village';
      syncFieldUI(); resetTrail(); clampHero(); updateUI();
      syncBGM('field', state.scene);
      showToast('저장된 기억을 이어서 — ' + MAPS[state.scene].name);
    });
  }
  async function startNewGame() {
    await ensureRest();
    state = defaultState();
    state.hero = { form: 'general', lv: 28, hp: 120, maxHp: 120, mp: 30, maxMp: 30, atk: 24, def: 10 };
    state.screen = 'prologue';
    $('titleScreen').classList.add('hidden');
    $('codexModal').classList.add('hidden'); $('saveModal').classList.add('hidden');
    hideBanner();
    updateUI();
    syncBGM('prologue', state.scene);
    renderPrologueCard();
  }
  function renderPrologueCard() {
    const c = $('prologueCard');
    c.innerHTML =
      '<div class="pro-wrap panel">' +
      '<div class="pro-kicker">프롤로그 — 노을 진 목령의 경계</div>' +
      '<div class="pro-lines">' +
      DATA.PROLOGUE.map((l, i) => '<div class="pro-line" style="opacity:0;animation:reFade .8s ease ' + (0.2 + i * 0.75) + 's both">' + esc(l) + '</div>').join('') +
      '</div>' +
      '<div class="pro-actions"><button class="abtn-primary" id="btnPrologueStart">전투 시작</button></div>' +
      '</div>';
    c.classList.remove('hidden');
    $('btnPrologueStart').addEventListener('click', () => { SFX.tap(); startPrologueBattle(); });
  }

  /* ─────────────────────────── 동료 · 도감 모달 ─────────────────────────── */
  const codex = { open: false, selId: 'yeonhwa', returnScreen: 'field' };
  function openCodex(selId) {
    if (state.screen !== 'field' || dialog.active) return;
    codex.open = true; state.modal = 'codex'; codex.selId = selId || state.roster[0] || 'yeonhwa';
    $('codexModal').classList.remove('hidden');
    renderCodex(); SFX.tap();
  }
  function closeCodex() {
    codex.open = false; state.modal = null; $('codexModal').classList.add('hidden');
    updateUI(); save();
  }
  function renderCodex() {
    const modal = $('codexModal');
    const sel = COMP[codex.selId] || DATA.COMPANIONS[0];
    const owned = state.roster.includes(sel.id);
    const syn = getSynergy();
    let partyHtml = '';
    for (let i = 0; i < 3; i++) {
      const id = state.party[i]; const c = id ? COMP[id] : null;
      const tag = i === 0 ? '선발' : (i === 1 ? '대기 1' : '대기 2');
      partyHtml += '<div class="pslot' + (i === 0 ? ' leader' : '') + '" data-pslot="' + i + '">' +
        (c ? '<div class="pimg"><img src="' + assetURL(c.portrait) + '" alt=""></div>' : '<div class="pimg empty">＋</div>') +
        '<div class="pinfo"><span class="ptag">' + tag + '</span><span class="pname">' + (c ? esc(c.name) : '빈 자리') + '</span><span class="prace">' + (c ? esc(c.race + ' · ' + c.role) : '동료 없음') + '</span></div>' +
        '</div>';
    }
    let synHtml;
    if (syn) synHtml = '<span class="syn-chip">종족 시너지</span><b style="color:var(--line-hi)">' + esc(syn.race) + ' ×' + syn.n + ' — ' + esc(syn.name) + '</b><span>· ' + esc(syn.desc) + '</span>';
    else synHtml = '<span class="syn-chip">종족 시너지</span><span>같은 종족 2명을 편성하면 발동한다 (예: 목령 ×2 — 조상의 울림)</span>';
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
        '<button class="dt-btn primary" data-act="leader" ' + (slot === 0 ? 'disabled' : '') + '>선발 편성</button>' +
        '<button class="dt-btn" data-act="bench" ' + (slot === 1 ? 'disabled' : '') + '>대기 편성</button>' +
        '<button class="dt-btn" data-act="out" ' + (slot < 0 ? 'disabled' : '') + '>편성 해제</button>' +
        '</div>';
    } else {
      detail =
        '<div class="dt-top">' +
        '<div class="dt-port" style="filter:saturate(.25) brightness(.85)"><img src="' + assetURL('assets/portraits/sil_' + DATA.RACES[sel.race].key + '.png') + '" alt=""></div>' +
        '<div class="dt-head">' +
        '<div class="dt-name" style="color:var(--muted)">???</div>' +
        '<div class="dt-tags"><span class="tagchip">' + esc(sel.race) + '</span><span class="tagchip">' + esc(sel.grade) + '</span><span class="tagchip">미발견</span></div>' +
        '<div class="dt-title">아직 만나지 못한 동료 — ' + sel.no + '번째 자리</div>' +
        '</div></div>' +
        '<div class="dt-stats">' +
        '<div class="stat"><i>체력</i><b>?</b></div><div class="stat"><i>공격</i><b>?</b></div><div class="stat"><i>방어</i><b>?</b></div><div class="stat"><i>속도</i><b>?</b></div></div>' +
        '<div class="dt-skills">' +
        '<div class="dt-skill" style="border-left-color:var(--line-dim)"><b style="color:var(--muted)">고유 스킬 1</b><span style="color:var(--dim)">아직 봉인되어 있다.</span></div>' +
        '<div class="dt-skill" style="border-left-color:var(--line-dim)"><b style="color:var(--muted)">고유 스킬 2</b><span style="color:var(--dim)">아직 봉인되어 있다.</span></div>' +
        '</div>' +
        '<div class="dt-lockmsg">실루엣으로만 남아 있는 동료 — ' + esc(DATA.RACES[sel.race].trait) + '</div>';
    }
    modal.innerHTML =
      '<div class="cx-wrap">' +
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
      '<div class="cx-detail">' + detail + '</div>' +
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
    save(); SFX.tap(); state.modal = 'save';
    const code = encodeSave(state);
    $('saveModal').innerHTML =
      '<div class="sv-card panel">' +
      '<div class="sv-title">저장 완료 · 백업 코드</div>' +
      '<div class="sv-desc">진행 상황은 이 기기에 자동 저장된다. 아래 코드를 복사해 두면 다른 기기에서도 이어할 수 있다.</div>' +
      '<textarea class="sv-code" id="svCode" readonly>' + esc(code) + '</textarea>' +
      '<div class="sv-btns">' +
      '<button class="dt-btn primary" id="svCopy">코드 복사</button>' +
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
      $('saveModal').classList.add('hidden'); state.modal = null;
      if (!state.flags.prologueDone) { showTitle(state); return; }
      state.screen = 'field';
      if (!MAPS[state.scene]) state.scene = 'village';
      syncFieldUI(); resetTrail(); clampHero(); updateUI();
      syncBGM('field', state.scene);
      showToast('백업 코드로 복원했다 — ' + MAPS[state.scene].name);
    });
    $('svClose').addEventListener('click', () => { $('saveModal').classList.add('hidden'); state.modal = null; SFX.tap(); });
  }

  /* ─────────────────────────── HUD · 최소 핫바 갱신 ─────────────────────────── */
  function hotbarItems() {
    return [
      { act: 'party', label: '동료' },
      { act: 'codex', label: '도감' },
      { act: 'save', label: '저장' }
    ];
  }
  function updateUI() {
    const h = DATA.HERO[state.hero.form];
    const hpImg = $('hudPortrait'); if (hpImg) hpImg.src = assetURL(h.portrait);
    setText('hudLv', '레벨 ' + state.hero.lv);
    setText('hudName', h.name);
    setText('hudCoins', state.coins);
    setText('hudSeal', state.seals.length + '/4');
    setText('hudDex', state.roster.length + '/32');
    if (MAPS[state.scene]) setText('locChip', MAPS[state.scene].name);
    const mh = heroMaxHp(), mm = heroMaxMp();
    state.hero.hp = clamp(state.hero.hp, 0, mh); state.hero.mp = clamp(state.hero.mp, 0, mm);
    $('hpFill').style.width = clamp(state.hero.hp / mh * 100, 0, 100) + '%';
    $('mpFill').style.width = clamp(state.hero.mp / mm * 100, 0, 100) + '%';
    setText('hpText', state.hero.hp + '/' + mh);
    setText('mpText', state.hero.mp + '/' + mm);
    const hot = $('hotbar');
    const items = hotbarItems();
    const sig = JSON.stringify(items);
    if (hot.__sig !== sig) {
      hot.__sig = sig;
      hot.innerHTML = items.map((it) => '<button class="hbtn" data-hot="' + it.act + '">' + esc(it.label) + '</button>').join('');
      Array.prototype.forEach.call(hot.querySelectorAll('button'), (b) => b.addEventListener('click', () => onHotbar(b.dataset.hot)));
    }
    const sb = $('btnSound'); if (sb) sb.classList.toggle('off', !state.sound);
  }
  function onHotbar(act) {
    if (state.screen !== 'field' || state.modal || dialog.active) return;
    if (act === 'party') return openCodex(state.roster[0] || 'yeonhwa');
    if (act === 'codex') return openCodex(codex.selId || state.roster[0] || 'yeonhwa');
    if (act === 'save') return openSaveModal();
  }

  /* ─────────────────────────── 입력 (터치 100%) ─────────────────────────── */
  const joy = { active: false, id: null, cx: 0, cy: 0, R: 40 };
  function bindJoystick() {
    const el = $('joystick'), base = $('joyBase'), knob = $('joyKnob');
    const setKnob = (dx, dy) => { knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
    const start = (e) => {
      if (joy.active) return;
      e.preventDefault();
      joy.active = true; joy.id = e.pointerId;
      const r = base.getBoundingClientRect();
      joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; joy.R = Math.max(12, r.width * (40 / 104));
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      move(e);
    };
    const move = (e) => {
      if (!joy.active || e.pointerId !== joy.id) return;
      e.preventDefault();
      let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
      if (window.__stageRot) { const t = dx; dx = dy; dy = -t; }
      const len = Math.hypot(dx, dy);
      const lim = joy.R;
      if (len > lim) { dx = dx / len * lim; dy = dy / len * lim; }
      input.jx = dx / lim; input.jy = dy / lim;
      setKnob(dx, dy);
    };
    const end = (e) => {
      if (e.pointerId !== joy.id) return;
      joy.active = false; joy.id = null; input.jx = 0; input.jy = 0; setKnob(0, 0);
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
    $('saveModal').addEventListener('click', (e) => { if (e.target === $('saveModal')) { $('saveModal').classList.add('hidden'); state.modal = null; } });
    $('btnSound').addEventListener('click', () => { setSound(!state.sound); save(); });
    // 첫 사용자 터치에서 BGM 자동 시작
    const unlock = () => { if (window.BGM) { BGM.unlock(); BGM.setEnabled(state.sound); } };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
    window.addEventListener('keydown', unlock, true);
    // 개발용 키 바인딩 (화면에 표시하지 않음 — 터치가 기본)
    const keys = {};
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      keys[e.code] = true;
      if (e.code === 'Enter' || e.code === 'Space') {
        if (state.screen === 'field') { e.preventDefault(); onOkPressed(); }
      } else if (e.code === 'KeyE') onSensePressed();
      else if (e.code === 'KeyC' && state.screen === 'field') openCodex(state.roster[0] || 'yeonhwa');
      else if (e.code === 'KeyS' && state.screen === 'field') openSaveModal();
      else if (e.code === 'Escape') { if (codex.open) closeCodex(); else if (!$('saveModal').classList.contains('hidden')) { $('saveModal').classList.add('hidden'); state.modal = null; } }
      syncKeys(keys);
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; syncKeys(keys); });
    function syncKeys(k) {
      let x = 0, y = 0;
      if (k.KeyA || k.ArrowLeft) x -= 1; if (k.KeyD || k.ArrowRight) x += 1;
      if (k.KeyW || k.ArrowUp) y -= 1; if (k.KeyS || k.ArrowDown) y += 1;
      input.kx = x; input.ky = y;
    }
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autosave(); });
    window.addEventListener('pagehide', autosave);
  }

  /* ─────────────────────────── 메인 루프 ─────────────────────────── */
  let lastNow = 0;
  function loop(now) {
    if (!lastNow) lastNow = now;
    let dt = (now - lastNow) / 1000; lastNow = now;
    dt = Math.min(0.05, Math.max(0, dt));
    tSec += dt;
    if (state.screen === 'field') updateField(dt, tSec);
    else if (state.screen === 'battle') updateBattle(dt);
    else if (state.screen === 'reincarnation') updateReinc(tSec);
    else { for (let i = senseFx.length - 1; i >= 0; i--) { senseFx[i].t += dt; if (senseFx[i].t > 1.5) senseFx.splice(i, 1); } }
    render(tSec, dt);
    requestAnimationFrame(loop);
  }
  function render(t, dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    if (state.screen === 'title') return;
    if (state.screen === 'prologue') {
      const bg = IMG['assets/bg/battle_prologue.png'];
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      else { ctx.fillStyle = '#1b2530'; ctx.fillRect(0, 0, W, H); }
      return;
    }
    if (state.screen === 'battle' || state.screen === 'nameask') { drawBattle(t); return; }
    if (state.screen === 'reincarnation') { drawReinc(t); return; }
    drawField(t, dt);
  }

  /* ─────────────────────────── 부팅 (점진 로드 · 절대 막히지 않음) ─────────────────────────── */
  function buildSilPortraitGuard() {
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
  async function boot() {
    resizeCanvas(); onResize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 120));
    bindUI(); bindJoystick();
    // 1) 타이틀 배경만 먼저 기다린다 (최대 3.5초) → 첫 화면 즉시 표시
    IMG['assets/bg/title.png'] = await loadImage('assets/bg/title.png', 3500);
    resetTrail();
    showTitle(loadSave());
    $('loading').classList.add('hidden');
    window.NL.ready = true;
    requestAnimationFrame(loop);
    // 2) 나머지 자산은 백그라운드로 (이미지당 6초 타임아웃 · 전체를 막지 않음)
    loadRest().then(() => {
      if (state.screen === 'title') showTitle(loadSave());
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
    }).catch(() => {});
  }

  /* ─────────────────────────── 검증용 API ─────────────────────────── */
  window.NL = {
    get state() { return state; },
    get battle() { return battle; },
    get codex() { return codex; },
    get reinc() { return reinc; },
    ready: false, assetsLoaded: false,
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
        battle: battle.active ? {
          kind: battle.kind, phase: battle.phase, enemy: battle.enemy.name, ehp: battle.ehp, emax: battle.emax,
          ehpShown: +battle.ehpShown.toFixed(2), hp: battle.hp, mp: battle.mp, maxHp: battle.maxHp, maxMp: battle.maxMp,
          broken: battle.broken, menu: battle.menu, ask: askAvailable(), log: battle.log
        } : null,
        nearestEntity: lastNearestEntity ? (lastNearestEntity.e ? lastNearestEntity.e.id : lastNearestEntity.type) : null,
        nearestSense: lastNearestSense ? lastNearestSense.id : null,
        reflection: reflectionProbe(), paused: state.paused, portrait: document.body.classList.contains('portrait')
      };
    },
    go(x, y, dir) { state.x = x; state.y = y; if (dir) state.dir = dir; state.camY = camTargetFor(y); resetTrail(); follower.x = x; follower.y = y + 8; },
    scene(name, x, y) { state.scene = name; state.x = x; state.y = y; state.camY = camTargetFor(y); resetTrail(); syncFieldUI(); syncBGM('field', name); },
    newGame() { return startNewGame(); },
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
    bgm() { return window.BGM ? BGM.getState() : null; },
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
    layout() {
      const r = (id) => { const el = $(id); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
      return {
        enemyBox: r('enemyBox'), allyBox: r('allyBox'), battleMsg: r('battleMsg'), battleCmds: r('battleCmds'),
        exploreBottom: r('exploreBottom'), hotbar: r('hotbar'), actions: r('actions'), joystick: r('joystick'),
        enemyFoot: BL.eFoot, allyFoot: BL.aFoot, compFoot: BL.cFoot, stageScale: window.__stageScale, stageRot: !!window.__stageRot,
        viewport: [window.innerWidth, window.innerHeight], dpr: window.devicePixelRatio, cv: [cv.width, cv.height]
      };
    },
    helpers: { heroMaxHp, heroAtk, getSynergy, mirrorYFor, isWater, blockedAt, followerInfo },
    version: '0.2.0'
  };

  boot().catch((e) => {
    // 어떤 이유로 부팅이 실패해도 화면이 영구히 막히지 않게
    try { console.warn('boot fallback', e); $('loading').classList.add('hidden'); if (!window.NL.ready) { resetTrail(); showTitle(loadSave()); window.NL.ready = true; requestAnimationFrame(loop); } } catch (err) {}
  });
})();
