
/* ======================================================================
   환생했더니 무림에 떨어졌다 V4.3 — 강호의 길 (스킨 상점 · 캐쉬샵 · 인게임 도트 스킨 연동)
   · 1. 캐쉬(보옥) 재화 + 스킨 상점 탭 (수영복 · 바니걸 · 세미오피스 6종)
   · 2. 스킨 장착 즉시 로비·협객·페이퍼돌·전투 HUD 초상화 전체 연동
   · 3. 전투 72×84 도트 협객 스킨 스프라이트 (팔레트·바니이어·해변 셔월·플리츠 스커트·넥타이)
   ====================================================================== */
(function(){
'use strict';
const qs = function(s, r){ return (r || document).querySelector(s); };
const qsa = function(s, r){ return Array.from((r || document).querySelectorAll(s)); };
const clampN = function(v, a, b){ return Math.max(a, Math.min(b, v)); };

/* ======================================================================
   1. 스킨 카탈로그 (6종: 수영복 2 · 바니걸 2 · 세미오피스 2)
   ====================================================================== */
const V43_SKINS = [
  { id:'mukya_swim', heroId:'mukya', heroName:'묵야', name:'월하청옥 수영복', short:'월하청옥 수영복',
    theme:'swim', themeLabel:'수영복', hanja:'水', price:120,
    img:'assets/portraits/mukya.webp', thumb:'assets/thumbs/portraits/mukya.webp',
    tagline:'달빛 호수의 청옥 비단망토 — 한여름 해변 무예 수영복',
    lore:'파천창의 먹빛은 그대로 두고, 청옥빛 아쿠아 원피스 수영복과 진주빛 하늘빛 비단 셔월을 드리웠다. 연꽃이 뜬 월하 호수의 물결이 발밑에서 빛난다.',
    bonus:{ hp:0.02, charm:12 }, bonusText:'최대 체력 +2% · 매력 +12',
    pal:{ robe:'#16cfc4', robeSh:'#0b8ba3', deep:'#0a4d84', deepDk:'#052e52', accent:'#ffd77a', accentLt:'#dcfffb' },
    cfg:{ sleeves:'short', slit:true, coat:false, scarf:false, scarfDark:false, offShoulder:true, pad:null, fur:null, tatter:false, kasaya:false, beads:false, thighHigh:false, trim:'', headband:'', onePiece:false },
    fx:'#4fe0d6' },
  { id:'seolhwa_swim', heroId:'seolhwa', heroName:'설화', name:'설호 빙수 수영복', short:'설호 빙수 수영복',
    theme:'swim', themeLabel:'수영복', hanja:'氷', price:120,
    img:'assets/portraits/seolhwa.webp', thumb:'assets/thumbs/portraits/seolhwa.webp',
    tagline:'얼음 호수의 백의 은사 셔월 — 서리꽃 수영복',
    lore:'백화검의 서늘한 검광을 품은 백·청 원피스 수영복. 은발이 흩날리는 얼음 호수 위로 눈처럼 흰 비단 셔월이 물결친다.',
    bonus:{ hp:0.02, charm:12 }, bonusText:'최대 체력 +2% · 매력 +12',
    pal:{ robe:'#3f6ff2', robeSh:'#2443b2', deep:'#162b82', deepDk:'#0a1550', accent:'#ffd77a', accentLt:'#e6f0ff' },
    cfg:{ sleeves:'short', slit:true, coat:false, scarf:false, offShoulder:true, pad:null, fur:null, tatter:false, kasaya:false, beads:false, thighHigh:false, trim:'', headband:'', onePiece:true },
    fx:'#7fb4ff' },
  { id:'hongryeon_bunny', heroId:'hongryeon', heroName:'홍련', name:'홍등가 벨벳 바니걸', short:'홍등가 바니걸',
    theme:'bunny', themeLabel:'바니걸', hanja:'夜', price:150,
    img:'assets/portraits/hongryeon.webp', thumb:'assets/thumbs/portraits/hongryeon.webp',
    tagline:'홍등가 밤거리의 진홍 벨벳 — 테일코트 바니걸',
    lore:'표창이 은빛으로 흩날리는 홍등가의 밤. 진홍 벨벳 코르셋 수트와 화이트 칼라 보타이, 길게 늘어진 테일코트 자락이 그림자처럼 흐른다.',
    bonus:{ crit:0.02, charm:15 }, bonusText:'치명타 확률 +2%p · 매력 +15',
    pal:{ robe:'#ff2f5e', robeSh:'#b80f38', deep:'#8f1030', deepDk:'#3c0616', accent:'#ffd6e0', accentLt:'#fff2f6' },
    cfg:{ sleeves:'long', slit:true, coat:false, scarf:false, offShoulder:true, pad:null, fur:null, tatter:false, kasaya:false, beads:false, thighHigh:false, trim:'', headband:'' },
    fx:'#ff6f9c' },
  { id:'cheonma_bunny', heroId:'cheonma', heroName:'천마', name:'혈월 벨벳 바니걸', short:'혈월 바니걸',
    theme:'bunny', themeLabel:'바니걸', hanja:'魔', price:150,
    img:'assets/portraits/cheonma.webp', thumb:'assets/thumbs/portraits/cheonma.webp',
    tagline:'핏빛 보름달 아래 흑보라 벨벳 — 마교의 밤 여왕',
    lore:'금빛 헤어밴드와 선명한 보랏빛 벨벳 코르셋, 보랏빛 안감의 테일코트가 붉은 달 아래 펄럭인다. 천마검의 마기가 여전히 검신을 감싸 안는다.',
    bonus:{ crit:0.02, charm:15 }, bonusText:'치명타 확률 +2%p · 매력 +15',
    pal:{ robe:'#b44dff', robeSh:'#6e1cb8', deep:'#5a1796', deepDk:'#260a44', accent:'#ffd0f4', accentLt:'#f6e8ff' },
    cfg:{ sleeves:'long', slit:true, coat:false, scarf:false, offShoulder:true, pad:null, fur:null, tatter:false, kasaya:false, beads:false, thighHigh:false, trim:'', headband:'' },
    fx:'#d17bff' },
  { id:'cheongun_shirt', heroId:'cheongun', heroName:'청운', name:'청운학당 세미오피스', short:'청운학당 세미오피스',
    theme:'shirt', themeLabel:'세미오피스', hanja:'學', price:130,
    img:'assets/portraits/cheongun.webp', thumb:'assets/thumbs/portraits/cheongun.webp',
    tagline:'달빛 학당의 흰 셔츠와 플리츠 미니스커트 — 느슨한 초록 넥타이',
    lore:'달빛 내린 학당 테라스. 깃을 살짝 풀어 헤친 흰 셔츠에 느슨하게 맨 짙은 초록 넥타이, 금사 허리 체인의 검은 플리츠 미니스커트가 부적으로 감싸인다.',
    bonus:{ speed:0.02, charm:13 }, bonusText:'이동 속도 +2% · 매력 +13',
    pal:{ robe:'#ffffff', robeSh:'#c6d6ec', deep:'#161d2c', deepDk:'#0a0e18', accent:'#18e3a6', accentLt:'#b9ffe9' },
    tie:'#00c98a',
    cfg:{ sleeves:'long', slit:false, coat:false, scarf:false, offShoulder:false, pad:null, fur:null, tatter:false, kasaya:false, beads:false, thighHigh:false, trim:'', headband:'' },
    fx:'#4dffd0' },
  { id:'hwaryeong_shirt', heroId:'hwaryeong', heroName:'화영', name:'매화학당 세미오피스', short:'매화학당 세미오피스',
    theme:'shirt', themeLabel:'세미오피스', hanja:'梅', price:130,
    img:'assets/portraits/hwaryeong.webp', thumb:'assets/thumbs/portraits/hwaryeong.webp',
    tagline:'매화 흩날리는 학당의 흰 셔츠와 플리츠 미니스커트 — 진홍 골드 넥타이',
    lore:'매화 가지가 달빛을 가르는 학당 마당. 진홍빛 넥타이를 느슨하게 맨 흰 셔츠와 매화 리본 벨트의 검은 플리츠 스커트, 흰 케이프가 꽃잎과 함께 흩날린다.',
    bonus:{ speed:0.02, charm:13 }, bonusText:'이동 속도 +2% · 매력 +13',
    pal:{ robe:'#ffffff', robeSh:'#ecd8e2', deep:'#1c1218', deepDk:'#0c070c', accent:'#ff3f6c', accentLt:'#ffd3df' },
    tie:'#ff1f52',
    cfg:{ sleeves:'long', slit:false, coat:false, scarf:false, offShoulder:false, pad:null, fur:null, tatter:false, kasaya:false, beads:false, thighHigh:false, trim:'', headband:'' },
    fx:'#ff6f9a' }
].filter(sk=>HEROES.some(h=>h.id===sk.heroId));
const V43_PKGS = [
  { id:'p1', name:'소원 패키지', jade:60, bonus:0 },
  { id:'p2', name:'행운 패키지', jade:300, bonus:30 },
  { id:'p3', name:'강호 패키지', jade:980, bonus:120 },
  { id:'p4', name:'천하 패키지', jade:1980, bonus:300 }
];
const V43_THEME_COLOR = { swim:'#5eead4', bunny:'#ff8fc7', shirt:'#ffd479' };
const V43_THEME_ICON = {
  swim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 15c2.2 0 2.2-1.6 4.4-1.6S8.6 15 10.8 15s2.2-1.6 4.4-1.6S17.4 15 19.6 15 22 13.4 22 13.4"/><path d="M4 12 8 6h8l4 6"/><circle cx="17" cy="5" r="2"/></svg>',
  bunny:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 13c-2-1.5-3-5.5-2-8 2 .5 4 3 4.6 5.4"/><path d="M17 13c2-1.5 3-5.5 2-8-2 .5-4 3-4.6 5.4"/><circle cx="12" cy="16" r="4.4"/><path d="M10.2 15.6h.01M13.8 15.6h.01"/><path d="M12 17.4v1.2"/></svg>',
  shirt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 12 6.6 16 3l3.4 2.4-1.6 4L16 8.6V21H8V8.6L6.2 9.4 4.6 5.4Z"/><path d="M12 6.6V21"/><path d="M10.4 9.4h3.2"/></svg>'
};
function v43Gem(sz){
  sz = sz || 16;
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-2px"><path d="M6.2 3h11.6L22 9 12 21.2 2 9Z" fill="#0f3b34" stroke="#8ff5dd" stroke-width="1.7" stroke-linejoin="round"/><path d="M2 9h20M8 3 6 9l6 12.2L18 9l-2-6" stroke="#c8fff2" stroke-width="1.05" opacity=".85" stroke-linejoin="round"/><path d="M6 9h12l-6 12Z" fill="#2dd4bf" opacity=".28"/></svg>';
}
function v43HeroById(id){ for(const h of HEROES){ if(h.id === id) return h; } return null; }
function v43SkinById(id){ for(const sk of V43_SKINS){ if(sk.id === id) return sk; } return null; }
function v43Today(){
  const d = new Date();
  const p = function(n){ return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

/* ======================================================================
   2. 저장 상태 (보옥·보유 스킨·출석) + heroStates.skinId 영속화
   ====================================================================== */
const V43KEY = 'gangho-v43-skins-v1';
try{const raw=localStorage.getItem(V43KEY);if(raw&&!localStorage.getItem(V43KEY+'-before-v70'))localStorage.setItem(V43KEY+'-before-v70',raw)}catch(e){}
const V43 = { jade:0, owned:[], dailyDate:'', starter:false, equipped:{},
  mode:'skins', sel:'mukya_swim', filter:'all', preview:'skin', msg:'' };
function v43ValidEquipped(heroId, sid){
  if(typeof sid !== 'string' || !sid) return null;
  const sk = v43SkinById(sid);
  return (sk && sk.heroId === heroId) ? sid : null;
}
function v43LoadState(){
  try{
    const raw = localStorage.getItem(V43KEY);
    if(!raw) return;
    const o = JSON.parse(raw);
    if(o && typeof o === 'object'){
      V43.jade = Math.max(0, Math.floor(Number(o.jade) || 0));
      V43.owned = Array.isArray(o.owned) ? Array.from(new Set(o.owned.filter(function(id){ return !!v43SkinById(id); }))) : [];
      V43.dailyDate = (typeof o.dailyDate === 'string') ? o.dailyDate : '';
      V43.starter = !!o.starter;
      /* V4.3 대비책: equipped { heroId: skinId } 맵 복원 */
      if(o.equipped && typeof o.equipped === 'object'){
        for(const hid in o.equipped){
          const sid = v43ValidEquipped(hid, o.equipped[hid]);
          if(sid){ V43.equipped[hid] = sid; if(V43.owned.indexOf(sid) < 0) V43.owned.push(sid); }
        }
      }
    }
  }catch(e){}
}
function v43Persist(){
  try{
    const eq = {};
    try{
      for(const h of HEROES){
        const st = v2.heroStates && v2.heroStates[h.id];
        const sid = v43ValidEquipped(h.id, st && st.skinId) || v43ValidEquipped(h.id, V43.equipped[h.id]) || null;
        if(sid) eq[h.id] = sid;
      }
    }catch(e){}
    V43.equipped = eq;
    localStorage.setItem(V43KEY, JSON.stringify({ jade:V43.jade, owned:V43.owned, dailyDate:V43.dailyDate, starter:V43.starter, equipped:eq }));
  }catch(e){}
}
/* 스킨 장착/해제 시 모든 스프라이트 캐시를 비운다 (협객 선택 치비·전투 도트) */
function v43ClearSpriteCaches(){
  try{ if(typeof v43SprCache !== 'undefined') v43SprCache.clear(); }catch(e){}
  try{ for(const k in chibiUrlCache) delete chibiUrlCache[k]; }catch(e){}
}
/* heroStates.skinId ↔ V43.equipped 양방향 복구 */
function v43ReconcileEquipped(save){
  try{
    let changed = false;
    for(const h of HEROES){
      const st = (v2.heroStates && v2.heroStates[h.id]) ? v2.heroStates[h.id] : (typeof v2Hero === 'function' ? v2Hero(h.id) : null);
      const fromState = v43ValidEquipped(h.id, st && st.skinId);
      const fromMap = v43ValidEquipped(h.id, V43.equipped[h.id]);
      const sid = fromState || fromMap;
      if(sid){
        if(st && st.skinId !== sid){ st.skinId = sid; changed = true; }
        if(V43.equipped[h.id] !== sid){ V43.equipped[h.id] = sid; changed = true; }
      } else if(V43.equipped[h.id]){ delete V43.equipped[h.id]; changed = true; }
    }
    if(changed && save){ try{ v2Save(); }catch(e){} v43Persist(); }
    return changed;
  }catch(e){ return false; }
}
v43LoadState();
var v43BootReconciled = v43ReconcileEquipped(false);
v43Persist();
if(v43BootReconciled){ try{ v2Save(); }catch(e){} }

/* v2Sanitize 래핑: heroStates[heroId].skinId 보존 (+ V43.equipped 대체 복원) */
try{
  const prevSan = window.v2Sanitize;
  if(typeof prevSan === 'function'){
    window.v2Sanitize = function(obj){
      const rawHS = (obj && typeof obj === 'object' && obj.heroStates && typeof obj.heroStates === 'object') ? obj.heroStates : null;
      const a = prevSan.apply(this, arguments);
      try{
        if(a && a.heroStates){
          for(const h of HEROES){
            const src = rawHS && rawHS[h.id];
            const sid = v43ValidEquipped(h.id, src && src.skinId) || v43ValidEquipped(h.id, V43.equipped[h.id]);
            if(sid) a.heroStates[h.id].skinId = sid;
          }
        }
      }catch(e){}
      return a;
    };
  }
}catch(e){}

function v43EquippedSkinId(heroId){
  try{
    const st = v2.heroStates && v2.heroStates[heroId];
    let sid = v43ValidEquipped(heroId, st && st.skinId);
    if(!sid){
      sid = v43ValidEquipped(heroId, V43.equipped[heroId]);
      if(sid && st && st.skinId !== sid){ st.skinId = sid; }
    }
    return sid || null;
  }catch(e){ return null; }
}
function v43EquippedSkin(heroId){
  if(!window.__V51_SKIN_READY) return null;
  const id = v43EquippedSkinId(heroId);
  return id ? v43SkinById(id) : null;
}
function v43HeroImg(h){
  const sk = h ? v43EquippedSkin(h.id) : null;
  return sk ? sk.img : (h ? h.img : '');
}
function v43HeroThumb(h){
  const sk = h ? v43EquippedSkin(h.id) : null;
  return sk ? sk.thumb : (h ? h.img.replace('assets/', 'assets/thumbs/') : '');
}
/* 스킨을 장착한 협객(sk.heroId)을 현재 대표 출전 협객으로 자동 전환한다.
   로비(#v35…)·피처드 카드·협객 목록·페이퍼돌·전투 진입까지 즉시 동기화하며,
   해제(v43ResetSkin) 시에는 호출하지 않아 기존 선택 협객을 유지한다. */
function v43SelectHeroById(heroId){
  try{
    let idx = -1;
    for(let i = 0; i < HEROES.length; i++){ if(HEROES[i].id === heroId){ idx = i; break; } }
    if(idx < 0) return false;
    selectedHero = idx;
    try{ if(typeof v2 !== 'undefined' && v2) v2.selectedHero = idx; }catch(e){}
    try{ v2Save(); }catch(e){}
    try{ if(typeof buildHeroCards === 'function') buildHeroCards(); }catch(e){}
    try{ if(typeof buildDetail === 'function') buildDetail(); }catch(e){}
    try{ if(typeof buildStageUI === 'function') buildStageUI(); }catch(e){}
    /* 대기실(#v35heroImg·#v35heroCard·#v35badgeImg) 재렌더 후 스킨 초상화 재적용 */
    try{ if(typeof window.v22Home === 'function') window.v22Home(); }catch(e){}
    try{ if(typeof window.v41DecorateDetail === 'function') window.v41DecorateDetail(); }catch(e){}
    try{ if(typeof window.v41SyncHeroLobby === 'function') window.v41SyncHeroLobby(); }catch(e){}
    try{ if(typeof window.v41SyncCP === 'function') window.v41SyncCP(); }catch(e){}
    try{ newGame(idx, selectedStage); }catch(e){}
    try{ v43ApplyPortraits(); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function v43SetSkin(sk){
  if(!sk) return false;
  try{
    const st = v2Hero(sk.heroId);
    st.skinId = sk.id;
    V43.equipped[sk.heroId] = sk.id;
    v2Save();
    v43Persist();
    v43ClearSpriteCaches();
    v43SelectHeroById(sk.heroId);
    return true;
  }catch(e){ return false; }
}
function v43ResetSkin(heroId){
  try{
    const st = v2Hero(heroId);
    if(st.skinId){ st.skinId = null; }
    if(V43.equipped[heroId]) delete V43.equipped[heroId];
    v2Save();
    v43Persist();
    v43ClearSpriteCaches();
    return true;
  }catch(e){ return false; }
}

/* ======================================================================
   3. V4.3 CSS — 스킨 상점 · 캐쉬 · 로비 스킨 칩
   ====================================================================== */
const V43_CSS = `
/* ---------- V4.3 스킨 상점 · 캐쉬 ---------- */
.v41modeBar .v41mTab.v43mTab{ border-color:rgba(126,240,216,.4); }
.v41modeBar .v41mTab.v43mTab svg{ width:15px; height:15px; vertical-align:-2px; }
.v41modeBar .v41coins .jd{ color:#8ff5dd; }
.v43skin{ display:flex; flex-direction:column; flex:1; min-height:0; min-width:0; }
.v43body{ flex:1; min-height:0; display:grid; grid-template-columns:290px minmax(0,1fr) 262px; gap:9px; padding:8px 12px 9px; }
.v43prevCol{ display:flex; flex-direction:column; gap:6px; min-width:0; min-height:0; }
.v43preview{ position:relative; flex:1 1 auto; min-height:0; border-radius:14px; overflow:hidden; border:2px solid transparent;
  background:linear-gradient(180deg,#1c1512,#0a0808) padding-box, linear-gradient(135deg,#fff7dd 0%,#edcd84 16%,#8f6a2c 40%,#f8e6b4 58%,#edcd84 80%,#b88c43 100%) border-box;
  box-shadow:0 0 0 1px rgba(0,0,0,.85), 0 14px 32px rgba(0,0,0,.66), 0 0 36px rgba(231,200,126,.26), inset 0 0 0 1px rgba(255,244,214,.2); }
.v43preview::after{ content:""; position:absolute; inset:5px; z-index:2; border-radius:9px; border:1px solid rgba(255,238,196,.38); box-shadow:inset 0 0 0 1px rgba(0,0,0,.5); pointer-events:none; }
.v43preview img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:50% 8%; z-index:1; transition:opacity .28s ease, transform .35s ease; }
.v43preview.base img{ object-position:50% 8%; }
.v43pvTop{ position:absolute; left:0; right:0; top:0; z-index:4; display:flex; align-items:center; gap:6px; padding:11px 10px 20px; pointer-events:none;
  background:linear-gradient(180deg, rgba(8,6,6,.9) 0%, rgba(8,6,6,.5) 55%, transparent 100%); }
.v43pvName{ flex:1; min-width:0; font:900 16.5px/1.1 "Noto Serif KR",serif; color:#fdf1dd; text-shadow:0 2px 5px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.v43pvBot{ position:absolute; left:0; right:0; bottom:0; z-index:4; display:flex; flex-direction:column; gap:3px; padding:26px 10px 9px; pointer-events:none;
  background:linear-gradient(0deg, rgba(6,5,5,.96) 0%, rgba(6,5,5,.72) 55%, transparent 100%); }
.v43pvHero{ font:900 10.5px/1.1 "Noto Serif KR",serif; color:#ffe6b8; letter-spacing:.02em; }
.v43pvTag{ font:700 9.5px/1.35 "Noto Sans KR",sans-serif; color:#d8c9ae; }
.v43pvBonus{ font:900 10px/1.2 "Noto Sans KR",sans-serif; color:#a9f7e6; }
.v43theme{ display:inline-flex; align-items:center; gap:3px; padding:2px 7px; border-radius:999px; font:900 9px/1 "Noto Sans KR",sans-serif;
  color:var(--tc,#7ef0d8); border:1px solid currentColor; background:rgba(8,6,9,.82); white-space:nowrap; }
.v43theme svg{ width:11px; height:11px; }
.v43theme.swim{ color:#5eead4; } .v43theme.bunny{ color:#ff8fc7; } .v43theme.shirt{ color:#ffd479; }
.v43prevBtns{ flex:none; display:flex; gap:5px; }
.v43btn{ flex:1; min-height:33px; padding:6px 6px; border-radius:8px; border:1px solid rgba(231,200,126,.42);
  background:linear-gradient(180deg, rgba(48,34,20,.95), rgba(20,14,11,.95)); color:#ffe6b8; font:900 11px/1.15 "Noto Sans KR",sans-serif;
  cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; transition:border-color .15s, box-shadow .15s, transform .1s; }
.v43btn:hover:not(:disabled){ border-color:#fff0c8; box-shadow:0 0 12px rgba(255,210,130,.35); }
.v43btn:active:not(:disabled){ transform:scale(.97); }
.v43btn.primary{ color:#1c1204; border:0; background:linear-gradient(180deg,#ffe9b0,#d4a94d); box-shadow:0 0 14px rgba(255,200,110,.42); }
.v43btn.jade{ color:#04201b; border:0; background:linear-gradient(180deg,#a7f8e4,#3fbfa0); box-shadow:0 0 14px rgba(94,234,212,.42); }
.v43btn:disabled{ opacity:.42; cursor:not-allowed; box-shadow:none; }
.v43btn.sm{ flex:1; min-height:26px; padding:4px 5px; font-size:9.5px; }
.v43btn svg{ vertical-align:-2px; }
.v43gal{ display:flex; flex-direction:column; min-width:0; min-height:0; gap:5px; }
.v43galHead{ flex:none; display:flex; align-items:center; gap:6px; flex-wrap:wrap; min-height:22px; }
.v43galHead .v43cap{ font:900 8.5px/1 "Noto Serif KR",serif; letter-spacing:.2em; color:#d9bd8a; white-space:nowrap; }
.v43filters{ display:flex; gap:2px; margin-left:auto; }
.v43filters button{ padding:2px 8px; min-height:22px; border-radius:999px; border:1px solid transparent; background:transparent; color:#b8a893; font:800 10px/1 "Noto Sans KR",sans-serif; cursor:pointer; white-space:nowrap; }
.v43filters button.on{ color:#1c1204; background:linear-gradient(180deg,#f4dfa8,#c8a45d); border-color:#ffe9b0; box-shadow:0 0 10px rgba(240,207,134,.3); }
.v43filters button:hover:not(.on){ color:#f0dcb4; }
.v43grid{ flex:1; min-height:0; overflow:auto; display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); grid-auto-rows:minmax(0,1fr); gap:7px; align-content:stretch;
  padding:1px 3px 3px 1px; scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v43grid::-webkit-scrollbar{ width:6px; } .v43grid::-webkit-scrollbar-thumb{ background:#b8924c; border-radius:3px; }
.v43card{ position:relative; display:flex; flex-direction:column; min-height:0; padding:0; border-radius:11px; overflow:hidden; cursor:pointer; text-align:left; font-family:inherit; color:#f4e6cc;
  border:1.5px solid color-mix(in srgb, var(--tc,#c8a45d) 42%, #3a2f26);
  background:radial-gradient(ellipse 90% 60% at 50% 12%, color-mix(in srgb, var(--tc,#c8a45d) 20%, transparent), transparent 70%), linear-gradient(180deg,#1e1713,#0c0909);
  transition:border-color .15s, box-shadow .15s, transform .12s; }
.v43card:hover{ border-color:var(--tc,#ffe9b0); box-shadow:0 0 14px color-mix(in srgb, var(--tc,#c8a45d) 35%, transparent); }
.v43card.on{ border-color:#ffe9b0; box-shadow:0 0 0 1.5px #ffe9b0, 0 0 20px color-mix(in srgb, var(--tc,#c8a45d) 55%, transparent); }
.v43card .art{ position:relative; flex:1 1 auto; min-height:0; overflow:hidden; display:block; }
.v43card .art img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:50% 12%; display:block; transition:transform .3s ease; }
.v43card:hover .art img{ transform:scale(1.045); }
.v43card .art::after{ content:""; position:absolute; inset:58% 0 0 0; background:linear-gradient(0deg, rgba(7,6,6,.94), transparent); pointer-events:none; }
.v43card .tbadge{ position:absolute; top:5px; left:5px; z-index:2; }
.v43card .obadge{ position:absolute; top:5px; right:5px; z-index:2; width:18px; height:18px; border-radius:50%; display:grid; place-items:center; background:linear-gradient(180deg,#b8f5d8,#3fbfa0); color:#06241c; font:900 11px/1 sans-serif; box-shadow:0 0 8px rgba(94,234,212,.6); }
.v43card .eqbadge{ position:absolute; bottom:5px; right:5px; z-index:2; font:900 8px/1 "Noto Sans KR",sans-serif; padding:2px 5px; border-radius:4px; color:#1b1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); box-shadow:0 0 8px rgba(255,210,130,.5); }
.v43card .info{ flex:none; display:flex; flex-direction:column; gap:1px; padding:4px 6px 5px; background:linear-gradient(180deg, rgba(18,13,11,.8), rgba(9,7,7,.96)); }
.v43card .nm{ font:900 12px/1.15 "Noto Serif KR",serif; color:#fdf0d8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.v43card .sub{ font:800 8.5px/1.2 "Noto Sans KR",sans-serif; color:#c9b08a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.v43card .pr{ display:inline-flex; align-items:center; gap:3px; font:900 10px/1.2 "Noto Sans KR",sans-serif; color:#8ff5dd; white-space:nowrap; }
.v43card .pr.owned{ color:#9be8c9; } .v43card .pr.eq{ color:#ffe1a0; }
.v43cash{ display:flex; flex-direction:column; min-height:0; min-width:0; gap:5px; overflow:auto; padding-right:2px; scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v43wallet{ flex:none; border-radius:11px; border:1px solid rgba(126,240,216,.36); padding:7px 9px; display:flex; align-items:center; gap:7px;
  background:radial-gradient(ellipse 90% 120% at 20% 0%, rgba(94,234,212,.18), transparent 65%), linear-gradient(180deg,#10201e,#0a0d0d); box-shadow:inset 0 0 22px rgba(0,0,0,.4); }
.v43wallet .gem{ width:30px; height:30px; flex:none; display:grid; place-items:center; filter:drop-shadow(0 0 8px rgba(126,240,216,.6)); }
.v43wallet .wInfo{ min-width:0; }
.v43wallet small{ display:block; font:800 8.5px/1 "Noto Sans KR",sans-serif; color:#9fc4bb; letter-spacing:.06em; }
.v43wallet b{ font:900 20px/1.05 "Noto Serif KR",serif; color:#d8fff6; }
.v43wallet .wSub{ margin-left:auto; text-align:right; font:800 8.5px/1.35 "Noto Sans KR",sans-serif; color:#c9b08a; white-space:nowrap; }
.v43wallet .wSub b{ font:900 11px/1.1 "Noto Sans KR",sans-serif; color:#ffe6b8; }
.v43notice{ padding:4px 8px; border:1px solid rgba(240,207,134,.35); background:rgba(40,32,20,.8); border-radius:6px; color:#f6e3b6; font-size:10px; line-height:1.35; }
.v43cashSec{ flex:none; border-radius:11px; border:1px solid rgba(200,164,93,.24); padding:6px 8px 7px; background:rgba(16,12,11,.85); display:flex; flex-direction:column; gap:4px; }
.v43cashSec h5{ margin:0; font:900 11px/1.2 "Noto Serif KR",serif; color:#ffe6b8; display:flex; align-items:center; gap:5px; }
.v43cashSec h5 small{ margin-left:auto; font:700 8px/1 "Noto Sans KR",sans-serif; color:#b8a688; }
.v43claimRow{ display:flex; gap:4px; }
.v43pkgGrid{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4px; }
.v43pkg{ display:flex; flex-direction:column; align-items:center; gap:1px; padding:5px 3px; border-radius:8px; cursor:pointer; font-family:inherit;
  border:1px solid rgba(126,240,216,.28); background:linear-gradient(180deg, rgba(18,44,40,.75), rgba(9,14,14,.9)); color:#e3fff8; transition:border-color .15s, box-shadow .15s; }
.v43pkg:hover{ border-color:#8ff5dd; box-shadow:0 0 12px rgba(94,234,212,.28); }
.v43pkg b{ font:900 10.5px/1.1 "Noto Serif KR",serif; color:#d8fff6; display:inline-flex; align-items:center; gap:3px; }
.v43pkg small{ font:800 8px/1.15 "Noto Sans KR",sans-serif; color:#8ff5dd; }
.v43pkg .tag{ font:800 7.5px/1 "Noto Sans KR",sans-serif; color:#ffd98c; }
.v43pkg .pname{ font:700 7.5px/1 "Noto Sans KR",sans-serif; color:#b9c9c3; }
.v43note{ font:700 8px/1.45 "Noto Sans KR",sans-serif; color:#9a8b76; }
.v43empty{ grid-column:1/-1; display:grid; place-items:center; font-size:11px; color:#9c8c78; padding:22px 8px; text-align:center; }

/* 협객 로스터 카드 스킨 미니 배지 · 페이퍼돌 스킨 태그 */
.v43miniSkin{ position:absolute!important; left:3px; top:3px; z-index:5; pointer-events:none; display:block!important; transform:scale(.86); transform-origin:top left; }
.v43miniSkin .v43theme{ font-size:7px!important; padding:1px 4px!important; background:rgba(8,6,9,.88)!important; box-shadow:0 1px 4px #000a; }
.v43miniSkin .v43theme svg{ width:8px!important; height:8px!important; }
.v43dollSkin{ position:absolute!important; right:9px; top:30px; z-index:6; display:flex; flex-direction:column; align-items:flex-end; gap:2px; pointer-events:none; max-width:62%; }
.v43dollSkin b{ font:900 8.5px/1.15 "Noto Serif KR",serif; color:#ffe9c4; text-shadow:0 1px 3px #000, 0 0 8px rgba(0,0,0,.8); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
.v43dollSkin .v43theme{ font-size:7px; padding:1px 4px; }

/* 로비 쇼케이스 스킨 칩 */
.v43lobbyChip{ position:absolute; top:7px; left:7px; z-index:7; display:flex; align-items:center; gap:4px; max-width:calc(50% - 10px); padding:2px 7px 2px 3px; border-radius:999px;
  border:1px solid rgba(200,164,93,.5); background:rgba(10,8,10,.78); backdrop-filter:blur(6px); box-shadow:0 3px 10px #000a; pointer-events:none; }
.v43lobbyChip b{ font:900 9.5px/1.2 "Noto Serif KR",serif; color:#ffe9c4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-shadow:0 1px 2px #000; }

@media (max-height:520px), (max-width:920px){
  .v43body{ grid-template-columns:124px minmax(0,1fr) 176px; gap:4px; padding:4px 6px 5px; }
  .v43prevCol{ gap:3px; }
  .v43preview{ border-radius:9px; border-width:1.5px; }
  .v43preview::after{ inset:3px; border-radius:6px; }
  .v43pvTop{ padding:5px 5px 10px; gap:3px; }
  .v43pvName{ font-size:10px; }
  .v43pvBot{ padding:12px 5px 4px; gap:1px; }
  .v43pvHero{ font-size:7px; } .v43pvTag{ font-size:6.5px; line-height:1.2; } .v43pvBonus{ font-size:6.5px; }
  .v43theme{ font-size:6.5px; padding:1px 4px; gap:2px; } .v43theme svg{ width:8px; height:8px; }
  .v43prevBtns{ gap:3px; flex-direction:column; }
  .v43dollSkin{ display:none!important; }
  .v43miniSkin{ transform:scale(.7); left:2px; top:2px; }
  .v43btn{ min-height:24px; padding:3px 4px; font-size:8.5px; border-radius:6px; }
  .v43btn.sm{ min-height:20px; padding:2px 3px; font-size:7.5px; }
  .v43galHead{ min-height:18px; gap:3px; }
  .v43galHead .v43cap{ display:none; }
  .v43filters button{ padding:1px 5px; min-height:17px; font-size:7.5px; }
  .v43grid{ grid-template-columns:repeat(3,minmax(0,1fr)); gap:3px; }
  .v43card{ border-radius:7px; border-width:1px; }
  .v43card .tbadge{ top:2px; left:2px; }
  .v43card .obadge{ top:2px; right:2px; width:12px; height:12px; font-size:8px; }
  .v43card .eqbadge{ font-size:5.5px; padding:1px 2px; bottom:2px; right:2px; }
  .v43card .info{ padding:2px 3px 3px; gap:0; }
  .v43card .nm{ font-size:8px; } .v43card .sub{ font-size:6px; } .v43card .pr{ font-size:6.5px; gap:1px; }
  .v43card .pr svg{ width:8px!important; height:8px!important; }
  .v43cash{ gap:3px; }
  .v43wallet{ padding:4px 6px; gap:4px; border-radius:8px; }
  .v43wallet .gem{ width:18px; height:18px; } .v43wallet .gem svg{ width:18px; height:18px; }
  .v43wallet small{ font-size:6px; } .v43wallet b{ font-size:13px; } .v43wallet .wSub{ font-size:6px; } .v43wallet .wSub b{ font-size:7.5px; }
  .v43notice{ font-size:7.5px; padding:2px 5px; }
  .v43cashSec{ padding:3px 5px 4px; gap:2px; border-radius:8px; }
  .v43cashSec h5{ font-size:8px; } .v43cashSec h5 small{ font-size:5.5px; }
  .v43pkgGrid{ gap:2px; } .v43pkg{ padding:2px 2px; border-radius:5px; gap:0; } .v43pkg b{ font-size:7px; } .v43pkg small{ font-size:6px; } .v43pkg .tag{ font-size:5.5px; } .v43pkg .pname{ font-size:5.5px; }
  .v43note{ font-size:5.5px; line-height:1.3; }
  .v43lobbyChip{ display:none!important; }
}
`;
try{
  if(!qs('#v43css')){ const st = document.createElement('style'); st.id = 'v43css'; st.textContent = V43_CSS; document.head.appendChild(st); }
}catch(e){}

/* ======================================================================
   4. 초상화 전수 동기화 (로비 · 협객 카드/피처드 · 페이퍼돌 · 전투 HUD · 결과)
   ====================================================================== */
function v43SetImgEl(el, src){
  if(!el || !src) return;
  if(el.getAttribute('src') !== src) el.setAttribute('src', src);
}
function v43SetImg(sel, src){
  const el = qs(sel); if(el) v43SetImgEl(el, src);
}
function v43ApplyPortraits(){
  try{
    const sel = HEROES[selectedHero]; if(!sel) return;
    const sk = v43EquippedSkin(sel.id);
    const full = sk ? sk.img : sel.img;
    window.V60SelectedArt={id:sel.id,src:sk?full:('assets/showcase/'+sel.id+'.webp')};
    /* 1) 로비 우측 쇼케이스 + 헤더 배지 + 스킨 칩 */
    const hi = qs('#v35heroImg');
    if(hi){ v43SetImgEl(hi, sk?full:((window.__V53_CARD_MAP||{})[sel.id]||('assets/fullbody/'+sel.id+'.webp'))); hi.alt = sel.name + (sk ? ' — ' + sk.name + ' 스킨' : ' 전신 일러스트'); }
    v43SetImg('#v35badgeImg', full);
    try{
      const stage = qs('#v35heroStage');
      if(stage){
        let chip = stage.querySelector('.v43lobbyChip');
        if(sk){
          if(!chip){ chip = document.createElement('div'); chip.className = 'v43lobbyChip'; chip.setAttribute('aria-hidden','true'); stage.appendChild(chip); }
          const html = '<span class="v43theme ' + sk.theme + '">' + sk.themeLabel + '</span><b>' + sel.name + ' · ' + sk.name + '</b>';
          if(chip.dataset.k !== sk.id){ chip.dataset.k = sk.id; chip.innerHTML = html; }
        } else if(chip){ chip.remove(); }
      }
    }catch(e){}
    /* 2) 협객 탭 피처드 카드 */
    const dimg = qs('#detail .v23detailimg');
    if(dimg){ v43SetImgEl(dimg, sk?full:('assets/showcase/'+sel.id+'.webp')); dimg.alt = sel.name + (sk ? ' — ' + sk.name + ' 스킨 전신 일러스트' : ' 전신 일러스트'); }
    /* 3) 협객 탭 21협객 로스터 카드 썸네일 */
    qsa('#herocards .herocard').forEach(function(card){
      const i = Number(card.dataset.hero);
      const h = HEROES[i]; if(!h) return;
      const im = card.querySelector('.v23portraitimg');
      if(im) v43SetImgEl(im, v43HeroThumb(h));
      const csk = v43EquippedSkin(h.id);
      card.classList.toggle('v43skinned', !!csk);
      const por = card.querySelector('.v23portrait');
      if(por){
        let b = por.querySelector('.v43miniSkin');
        if(csk){
          if(!b){ b = document.createElement('span'); b.className = 'v43miniSkin'; b.setAttribute('aria-hidden','true'); por.appendChild(b); }
          if(b.dataset.k !== csk.id){ b.dataset.k = csk.id; b.innerHTML = '<span class="v43theme ' + csk.theme + '">' + csk.themeLabel + '</span>'; }
        } else if(b){ b.remove(); }
      }
    });
    /* 4) 페이퍼돌 장비창 카드 & 블러 배경 */
    const doll = qs('#v41dollChar');
    if(doll){
      const di = doll.querySelector('img');
      if(di) v43SetImgEl(di, full);
      const want = "url('" + full + "')";
      if(doll.style.getPropertyValue('--heroimg') !== want) doll.style.setProperty('--heroimg', want);
      let dtag = doll.querySelector('.v43dollSkin');
      if(sk){
        if(!dtag){ dtag = document.createElement('span'); dtag.className = 'v43dollSkin'; dtag.setAttribute('aria-hidden','true'); doll.appendChild(dtag); }
        if(dtag.dataset.k !== sk.id){ dtag.dataset.k = sk.id; dtag.innerHTML = '<span class="v43theme ' + sk.theme + '">' + sk.themeLabel + ' 스킨</span><b>' + sk.name + '</b>'; }
      } else if(dtag){ dtag.remove(); }
    }
    /* 5) 출전 준비/결과/성장 프로필 */
    qsa('#herosummary img.full, #hud #portrait, #resultimg').forEach(function(el){ v43SetImgEl(el, full); });
    qsa('.v23growProfile img, .v2profile img').forEach(function(el){ v43SetImgEl(el, full); });
    /* 6) 뽑기 결과/현황 썸네일 (협객 순서) */
    const rows = qsa('.v41heroRow');
    if(rows.length === HEROES.length) rows.forEach(function(row, i){ const im = row.querySelector('img'); if(im) v43SetImgEl(im, v43HeroThumb(HEROES[i])); });
    const resCards = qsa('.v41resCard');
    if(resCards.length){
      resCards.forEach(function(c){ const im = c.querySelector('img'); if(!im) return; const nm = (c.querySelector('.nm') || {}).textContent || ''; const h = HEROES.find(function(x){ return nm.indexOf(x.name) === 0; }); if(h && c.dataset.v43 !== v43EquippedSkinId(h.id)){ c.dataset.v43 = v43EquippedSkinId(h.id) || ''; v43SetImgEl(im, v43HeroThumb(h)); } });
    }
  }catch(e){}
}
function v43RefreshAll(){
  try{ v43ApplyPortraits(); }catch(e){}
  try{ if(typeof window.v41SyncHeroLobby === 'function') window.v41SyncHeroLobby(); }catch(e){}
}

/* ======================================================================
   5. 스킨 상점 렌더 · 액션
   ====================================================================== */
function v43ModeBarHTML(){
  const tab = function(mode, label, ico){
    return '<button type="button" class="v41mTab' + (mode === 'skins' ? ' v43mTab' : '') + (V43.mode === mode ? ' on' : '') + '" data-v3shop="mode" data-mode="' + mode + '">' + ico + label + '</button>';
  };
  const icoGear = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9 5 4h14l2 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>';
  const icoCard = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="11" height="15" rx="2"/><path d="M15 9h4a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-4"/><path d="M8 10h3M8 13h3"/><path d="M18 4l1 1.6L20.6 7 19 8.4 18 10l-1-1.6L15.4 7 17 5.6Z" fill="currentColor" stroke="none"/></svg>';
  return '<div class="v41modeBar">'
    + tab('items', '병기점 · 만물상', icoGear)
    + tab('gacha', '협객 카드 뽑기', icoCard)
    + tab('skins', '스킨 상점', v43Gem(15))
    + '<div class="v41coins"><span>' + v33Icon('silver', '#f0cf86') + v2.silver.toLocaleString() + '</span>'
    + '<span class="st">' + v33Icon('stone', '#8fd8ff') + v2.stones.toLocaleString() + '</span>'
    + '<span class="jd" aria-label="보옥">' + v43Gem(15) + V43.jade.toLocaleString() + '</span></div>'
    + '</div>';
}
function v43ShopHTML(cur){
  let selSkin = v43SkinById(V43.sel) || V43_SKINS[0];
  V43.sel = selSkin.id;
  const selHero = v43HeroById(selSkin.heroId) || cur;
  const selIdx = HEROES.indexOf(selHero);
  const ownedSel = V43.owned.indexOf(selSkin.id) >= 0;
  const equippedSel = v43EquippedSkinId(selSkin.heroId) === selSkin.id;
  const curEquipped = v43EquippedSkin(selSkin.heroId);
  const tc = V43_THEME_COLOR[selSkin.theme] || '#c8a45d';
  const canBuy = V43.jade >= selSkin.price;
  const showBase = (V43.preview === 'base');
  const pvSrc = showBase ? selHero.img : selSkin.img;
  const pvAlt = selHero.name + ' ' + (showBase ? '기본 외형' : selSkin.name + ' 스킨') + ' 일러스트';

  /* 좌측: 대형 프리뷰 */
  const pv = '<section class="v43prevCol" aria-label="선택 스킨 프리뷰">'
    + '<div class="v43preview' + (showBase ? ' base' : '') + '" id="v43preview" style="--tc:' + tc + '">'
    + '  <img id="v43previewImg" src="' + pvSrc + '" alt="' + pvAlt + '" decoding="async">'
    + '  <div class="v43pvTop"><span class="v43theme ' + selSkin.theme + '">' + V43_THEME_ICON[selSkin.theme] + selSkin.themeLabel + '</span><span class="v43pvName">' + selHero.name + ' · ' + selSkin.name + '</span></div>'
    + '  <div class="v43pvBot"><span class="v43pvHero">' + (showBase ? '기본 외형' : selSkin.themeLabel + ' 스킨') + ' · ' + selHero.sect + '</span>'
    + '    <span class="v43pvTag">' + selSkin.tagline + '</span>'
    + '    <span class="v43pvBonus">✦ ' + selSkin.bonusText + '</span></div>'
    + '</div>'
    + '<div class="v43prevBtns">'
    + (equippedSel
        ? '<span class="v43btn primary" style="pointer-events:none;display:grid;place-items:center">✦ 장착 중</span><button type="button" class="v43btn" data-v43act="reset" data-skin="' + selSkin.id + '">기본 외형 복귀</button>'
        : (ownedSel
            ? '<button type="button" class="v43btn primary" data-v43act="equip" data-skin="' + selSkin.id + '">' + selHero.name + '에게 장착</button><button type="button" class="v43btn" data-v43act="pv">' + (showBase ? '스킨 보기' : '기본 외형') + '</button>'
            : '<button type="button" class="v43btn jade" data-v43act="buy" data-skin="' + selSkin.id + '" ' + (canBuy ? '' : 'disabled') + '>구매 · ' + v43Gem(12) + ' ' + selSkin.price + '</button><button type="button" class="v43btn" data-v43act="pv">' + (showBase ? '스킨 보기' : '기본 외형') + '</button>'))
    + '</div>'
    + (ownedSel && !equippedSel && curEquipped && curEquipped.id !== selSkin.id ? '<div class="v43note" style="text-align:center">※ 장착하면 ' + selHero.name + '의 기존 스킨(' + curEquipped.name + ')이 기본 외형으로 돌아갑니다.</div>' : '')
    + '</section>';

  /* 중앙: 스킨 컬렉션 그리드 */
  const flt = V43.filter;
  const list = V43_SKINS.filter(function(sk){ return flt === 'all' || sk.theme === flt; });
  const cards = list.map(function(sk){
    const h = v43HeroById(sk.heroId) || cur;
    const owned = V43.owned.indexOf(sk.id) >= 0;
    const eq = v43EquippedSkinId(sk.heroId) === sk.id;
    const tcol = V43_THEME_COLOR[sk.theme] || '#c8a45d';
    const on = sk.id === selSkin.id;
    const price = eq ? '✦ 현재 장착 중' : owned ? '보유 중 · 장착 가능' : (v43Gem(12) + ' ' + sk.price);
    return '<button type="button" class="v43card' + (on ? ' on' : '') + '" data-v43act="select" data-skin="' + sk.id + '" style="--tc:' + tcol + '" aria-pressed="' + on + '" aria-label="' + h.name + ' ' + sk.name + ' — ' + sk.themeLabel + ' · ' + sk.bonusText + '">'
      + '<span class="art"><img src="' + sk.thumb + '" alt="' + h.name + ' ' + sk.name + ' ' + sk.themeLabel + ' 스킨" loading="lazy" decoding="async">'
      + '<span class="tbadge v43theme ' + sk.theme + '">' + V43_THEME_ICON[sk.theme] + sk.themeLabel + '</span>'
      + (owned ? '<span class="obadge" title="보유 중" aria-hidden="true">✓</span>' : '')
      + (eq ? '<span class="eqbadge">장착 중</span>' : '')
      + '</span>'
      + '<span class="info"><span class="nm">' + h.name + ' · ' + sk.name + '</span>'
      + '<span class="sub">' + sk.bonusText + '</span>'
      + '<span class="pr' + (owned ? ' owned' : '') + (eq ? ' eq' : '') + '">' + price + '</span></span></button>';
  }).join('');
  const filterBtns = [['all','전체'],['swim','수영복'],['bunny','바니걸'],['shirt','세미오피스']].map(function(f){
    return '<button type="button" class="' + (flt === f[0] ? 'on' : '') + '" data-v43act="filter" data-filter="' + f[0] + '" aria-pressed="' + (flt === f[0]) + '">' + f[1] + '</button>';
  }).join('');
  const gal = '<section class="v43gal" aria-label="스킨 컬렉션">'
    + '<div class="v43galHead"><span class="v43cap">俠 客 衣 裝 · SKIN COLLECTION</span><div class="v43filters">' + filterBtns + '</div></div>'
    + '<div class="v43grid" role="listbox" aria-label="스킨 상품 목록">' + (cards || '<div class="v43empty">해당 테마의 스킨이 없습니다.</div>') + '</div>'
    + '</section>';

  /* 우측: 보옥 지갑 · 혜택 · 충전 */
  const dailyDone = (V43.dailyDate === v43Today());
  const starterDone = V43.starter;
  const pkgHTML = V43_PKGS.map(function(p){
    return '<button type="button" class="v43pkg" data-v43act="topup" data-pkg="' + p.id + '" aria-label="' + p.name + ' 보옥 ' + (p.jade + p.bonus) + ' 충전">'
      + '<span class="pname">' + p.name + '</span>'
      + '<b>' + v43Gem(11) + (p.jade + p.bonus).toLocaleString() + '</b>'
      + '<small>' + (p.bonus ? '기본 ' + p.jade + ' + 보너스 ' + p.bonus : '보옥 ' + p.jade) + '</small>'
      + '</button>';
  }).join('');
  const cash = '<aside class="v43cash" aria-label="보옥 · 캐쉬">'
    + '<div class="v43wallet"><span class="gem">' + v43Gem(30) + '</span><div class="wInfo"><small>보옥 · JADE</small><b id="v43jade">' + V43.jade.toLocaleString() + '</b></div>'
    + '<div class="wSub">보유 스킨<br><b>' + V43.owned.length + ' / ' + V43_SKINS.length + '</b></div></div>'
    + (V43.msg ? '<div class="v43notice" role="status">' + V43.msg + '</div>' : '')
    + '<div class="v43cashSec"><h5>출석 · 스타터 혜택<small>1일 1회 · 1회 한정</small></h5><div class="v43claimRow">'
    + '  <button type="button" class="v43btn jade sm" data-v43act="daily" ' + (dailyDone ? 'disabled' : '') + '>' + (dailyDone ? '오늘 출석 완료' : '오늘의 보옥 +50') + '</button>'
    + '  <button type="button" class="v43btn sm" data-v43act="starter" ' + (starterDone ? 'disabled' : '') + '>' + (starterDone ? '스타터 수령 완료' : '스타터 팩 +500') + '</button>'
    + '</div></div>'
    + '<div class="v43cashSec"><h5>영석 → 보옥 교환<small>영석 ' + v2.stones.toLocaleString() + ' 보유</small></h5><div class="v43claimRow">'
    + '  <button type="button" class="v43btn sm" data-v43act="exchange" data-stones="5" ' + (v2.stones >= 5 ? '' : 'disabled') + '>영석 5 → ' + v43Gem(11) + ' 25</button>'
    + '  <button type="button" class="v43btn sm" data-v43act="exchange" data-stones="20" ' + (v2.stones >= 20 ? '' : 'disabled') + '>영석 20 → ' + v43Gem(11) + ' 100</button>'
    + '</div></div>'
    + '<div class="v43cashSec"><h5>보옥 충전 <small>이벤트 체험</small></h5><div class="v43pkgGrid">' + pkgHTML + '</div>'
    + '<div class="v43note">※ 체험·이벤트용 가상 보충이며 실제 결제가 이루어지지 않습니다.</div></div>'
    + '</aside>';

  return '<div class="v43skin">' + v43ModeBarHTML() + '<div class="v43body">' + pv + gal + cash + '</div></div>';
}

function v43RenderSkinShop(){
  try{
    const camp = qs('#v2camp'); if(!camp) return;
    camp.classList.remove('v41dollOn');
    try{ if(typeof v22CampGroup !== 'undefined') v22CampGroup = 'shop'; }catch(e){}
    camp.dataset.group = 'shop';
    const cur = HEROES[selectedHero];
    const h2 = camp.querySelector('.v2header h2');
    if(h2) h2.innerHTML = '<span class="v33-title-ico">' + v33Icon('shop', '#f0cf86') + '</span>스킨 상점 · 캐쉬상점';
    const w = qs('#v2campwallet');
    if(w) w.textContent = '은전 ' + v2.silver.toLocaleString() + ' · 영석 ' + v2.stones.toLocaleString() + ' · 보옥 ' + V43.jade.toLocaleString() + (v2StorageOk ? '' : ' · 저장 불가');
    const body = qs('#v2body'); if(!body) return;
    body.innerHTML = v43ShopHTML(cur);
  }catch(e){}
}

function v43DecorateModeBar(){
  try{
    const bar = qs('#v2body .v41modeBar'); if(!bar) return;
    let btn = bar.querySelector('.v41mTab[data-mode="skins"]');
    if(!btn){
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'v41mTab v43mTab'; btn.dataset.v3shop = 'mode'; btn.dataset.mode = 'skins';
      btn.innerHTML = v43Gem(15) + '스킨 상점';
      const gacha = bar.querySelector('.v41mTab[data-mode="gacha"]');
      if(gacha && gacha.nextSibling && gacha.nextSibling.nodeType === 1) bar.insertBefore(btn, gacha.nextSibling);
      else if(gacha && gacha.nextSibling) bar.insertBefore(btn, gacha.nextSibling);
      else { const coins = bar.querySelector('.v41coins'); if(coins) bar.insertBefore(btn, coins); else bar.appendChild(btn); }
    }
    qsa('.v41mTab', bar).forEach(function(b){
      const m = b.dataset.mode;
      if(m === 'skins') b.classList.toggle('on', V43.mode === 'skins');
      else if(V43.mode === 'skins') b.classList.remove('on');
    });
    const coins = bar.querySelector('.v41coins');
    if(coins){
      let jd = coins.querySelector('.jd');
      if(!jd){ jd = document.createElement('span'); jd.className = 'jd'; jd.setAttribute('aria-label', '보옥'); coins.appendChild(jd); }
      jd.innerHTML = v43Gem(15) + V43.jade.toLocaleString();
    }
  }catch(e){}
}

function v43Action(btn){
  const act = btn && btn.dataset ? btn.dataset.v43act : '';
  if(!act) return;
  if((act==="buy"||act==="equip") && !(window.__V51_SKIN_READY||false)){
    V43.msg="이전 버전 스킨 원화가 누락되어 있습니다. 기본 외형 리뉴얼판을 먼저 사용해 주세요. 구매·장착은 복구 후 가능합니다.";
    v43RenderSkinShop();return;
  }
  try{ AudioSys.init(); }catch(e){}
  if(act === 'select'){
    const sk = v43SkinById(btn.dataset.skin); if(!sk) return;
    V43.sel = sk.id; V43.preview = 'skin'; V43.msg = '';
    v43RenderSkinShop(); return;
  }
  if(act === 'filter'){ V43.filter = btn.dataset.filter || 'all'; v43RenderSkinShop(); return; }
  if(act === 'pv'){ V43.preview = (V43.preview === 'base') ? 'skin' : 'base'; v43RenderSkinShop(); return; }
  if(act === 'daily'){
    if(V43.dailyDate !== v43Today()){
      V43.dailyDate = v43Today(); V43.jade += 50;
      V43.msg = '오늘의 출석 보옥 +50 지급! (매일 자정에 다시 받을 수 있습니다)';
      v43Persist();
      try{ AudioSys.tone(880, 0.16, 'triangle', 0.06, 1175, true); }catch(e){}
    }
    v43RenderSkinShop(); return;
  }
  if(act === 'starter'){
    if(!V43.starter){
      V43.starter = true; V43.jade += 500;
      V43.msg = '초보 협객 스타터 팩 — 보옥 +500 지급!';
      v43Persist();
      try{ AudioSys.chest(); AudioSys.gong(); }catch(e){}
    }
    v43RenderSkinShop(); return;
  }
  if(act === 'exchange'){
    const n = Number(btn.dataset.stones) || 5;
    if(v2.stones >= n){
      v2.stones -= n; const gain = n * 5; V43.jade += gain;
      V43.msg = '영석 ' + n + '개 → 보옥 +' + gain + ' 교환 완료';
      try{ v2Save(); if(window.v22Wallet) window.v22Wallet(); }catch(e){}
      v43Persist();
      try{ AudioSys.tone(660, 0.14, 'triangle', 0.06, 880, true); }catch(e){}
    } else { V43.msg = '영석이 부족합니다 (필요 ' + n + '개 · 보유 ' + v2.stones + '개)'; }
    v43RenderSkinShop(); return;
  }
  if(act === 'topup'){
    const pk = V43_PKGS.find(function(p){ return p.id === btn.dataset.pkg; }); if(!pk) return;
    const total = pk.jade + pk.bonus;
    V43.jade += total;
    V43.msg = '이벤트 체험 충전 — ' + pk.name + ' · 보옥 +' + total.toLocaleString() + ' (실제 결제 없음)';
    v43Persist();
    try{ AudioSys.chest(); AudioSys.gong(); }catch(e){}
    v43RenderSkinShop(); return;
  }
  if(act === 'buy'){
    const sk = v43SkinById(btn.dataset.skin || V43.sel); if(!sk) return;
    V43.sel = sk.id;
    if(V43.owned.indexOf(sk.id) >= 0){ V43.msg = '이미 보유 중인 스킨입니다 — [장착]을 눌러 입혀보세요.'; }
    else if(V43.jade < sk.price){
      V43.msg = '보옥이 부족합니다 (필요 ' + sk.price + ' · 보유 ' + V43.jade + '). 출석 보상·스타터 팩·체험 충전을 이용하세요.';
    } else {
      V43.jade -= sk.price;
      V43.owned.push(sk.id);
      v43SetSkin(sk);
      V43.msg = '[' + sk.heroName + ' · ' + sk.name + '] 구매 · 장착 완료! ' + sk.heroName + '이(가) 대표 협객으로 설정됨 — 보옥 −' + sk.price + '. 로비·협객·장비창·전투 HUD와 인게임 도트 스프라이트가 즉시 바뀝니다.';
      try{ AudioSys.chest(); AudioSys.gong(); }catch(e){}
      v43RefreshAll();
    }
    v43Persist(); v43RenderSkinShop(); return;
  }
  if(act === 'equip'){
    const sk = v43SkinById(btn.dataset.skin || V43.sel); if(!sk) return;
    V43.sel = sk.id;
    if(V43.owned.indexOf(sk.id) < 0){ V43.msg = '먼저 스킨을 구매하세요.'; }
    else if(v43SetSkin(sk)){
      V43.msg = '[' + sk.heroName + ' · ' + sk.name + '] 장착 완료 · 대표 협객으로 설정됨 — 모든 화면 초상화와 도트 스프라이트에 즉시 적용됩니다.';
      try{ AudioSys.tone(660, 0.15, 'triangle', 0.07, 990, true); }catch(e){}
      v43RefreshAll();
    }
    v43RenderSkinShop(); return;
  }
  if(act === 'reset'){
    const sk = v43SkinById(btn.dataset.skin || V43.sel); if(!sk) return;
    V43.sel = sk.id;
    if(v43EquippedSkinId(sk.heroId)){
      v43ResetSkin(sk.heroId);
      V43.msg = sk.heroName + ' — 기본 외형으로 복귀했습니다.';
      try{ AudioSys.tone(440, 0.12, 'triangle', 0.05, 330, true); }catch(e){}
      v43RefreshAll();
    }
    v43RenderSkinShop(); return;
  }
}

/* ---- 상점 래핑: 모드 바에 스킨 상점 탭 추가 + skins 모드 라우팅 ---- */
try{
  const prevRenderShop43 = window.v3RenderShop;
  const prevShopAction43 = window.v3ShopAction;
  window.v3RenderShop = function(){
    if(V43.mode === 'skins'){ v43RenderSkinShop(); return; }
    const r = (typeof prevRenderShop43 === 'function') ? prevRenderShop43.apply(this, arguments) : undefined;
    try{ v43DecorateModeBar(); }catch(e){}
    return r;
  };
  window.v3ShopAction = function(btn){
    const act = btn && btn.dataset ? btn.dataset.v3shop : '';
    if(act === 'mode'){
      const m = btn.dataset.mode;
      if(m === 'skins'){ V43.mode = 'skins'; V43.msg = ''; v43RenderSkinShop(); return; }
      V43.mode = (m === 'gacha') ? 'gacha' : 'items'; V43.msg = '';
      if(typeof prevShopAction43 === 'function') prevShopAction43.apply(this, arguments);
      try{ v43DecorateModeBar(); }catch(e){}
      return;
    }
    if(act && act.indexOf('v43') === 0){ v43Action(btn); return; }
    return (typeof prevShopAction43 === 'function') ? prevShopAction43.apply(this, arguments) : undefined;
  };
}catch(e){}
/* 상점 클릭 위임 (v43act 버튼은 v2camp의 v3ShopAction 리스너와 별개로 처리) */
try{
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest ? e.target.closest('[data-v43act]') : null;
    if(!b || b.disabled) return;
    e.preventDefault();
    v43Action(b);
  });
}catch(e){}
/* v2body 변해 감지: 모드 바 장식 + 초상화 동기화 */
try{
  const bodyEl = qs('#v2body');
  if(bodyEl && window.MutationObserver){
    let pend = false;
    const mo = new MutationObserver(function(){
      if(pend) return; pend = true;
      requestAnimationFrame(function(){
        pend = false;
        try{ v43DecorateModeBar(); }catch(e){}
        try{ v43ApplyPortraits(); }catch(e){}
      });
    });
    mo.observe(bodyEl, { childList:true });
  }
}catch(e){}

/* ---- 게임 훅 래핑 (초상화 즉시 동기화) ---- */
function v43After(fnName, delay){
  try{
    const prev = window[fnName];
    if(typeof prev !== 'function') return;
    window[fnName] = function(){
      const r = prev.apply(this, arguments);
      try{ v43ReconcileEquipped(false); }catch(e){}
      try{ v43ApplyPortraits(); }catch(e){}
      if(delay !== 0) setTimeout(function(){ try{ v43ApplyPortraits(); }catch(e){} }, delay || 40);
      return r;
    };
  }catch(e){}
}
['buildHeroCards', 'buildDetail', 'v35CycleHero', 'buildStageUI', 'newGame', 'startGame', 'endGame'].forEach(function(fn){ v43After(fn, 30); });
try{
  const prevCamp43 = window.v2RenderCamp;
  if(typeof prevCamp43 === 'function'){
    window.v2RenderCamp = function(){
      const r = prevCamp43.apply(this, arguments);
      try{
        if(V43.mode === 'skins' && qs('#v2camp') && !qs('#v2camp').classList.contains('hidden') && qs('#v2body .v43skin') === null && qs('#v2body .v41doll') === null && qs('#v2body .v41shop') === null){
          /* 모드가 skins인데 다른 렌더가 불린 경우(드묾) — v3RenderShop 경유 보장 */
        }
        v43ApplyPortraits();
        v43DecorateModeBar();
      }catch(e){}
      return r;
    };
  }
}catch(e){}
try{
  const prevPage43 = window.v22Page;
  if(typeof prevPage43 === 'function'){
    window.v22Page = function(page){
      const r = prevPage43.apply(this, arguments);
      setTimeout(function(){ try{ v43ApplyPortraits(); v43DecorateModeBar(); }catch(e){} }, 30);
      return r;
    };
  }
}catch(e){}

/* ======================================================================
   6. 전투 스탯 보너스 (스킨 소폭 효과: 체력/치명/이동)
   ====================================================================== */
try{
  const prevCalc43 = window.calcStats;
  if(typeof prevCalc43 === 'function'){
    window.calcStats = function(full){
      const r = prevCalc43.apply(this, arguments);
      try{
        if(typeof G !== 'undefined' && G && G.stats && G.hero){
          const sk = v43EquippedSkin(G.hero.id);
          if(sk && sk.bonus){
            if(sk.bonus.hp){
              const old = G.stats.maxHp;
              G.stats.maxHp = old * (1 + sk.bonus.hp);
              if(full) G.player.hp = G.stats.maxHp;
              else G.player.hp += (G.stats.maxHp - old);
              G.player.hp = Math.min(G.player.hp, G.stats.maxHp);
            }
            if(sk.bonus.crit){ G.stats.crit += sk.bonus.crit; }
            if(sk.bonus.speed){ G.stats.speed *= (1 + sk.bonus.speed); }
          }
        }
      }catch(e){}
      return r;
    };
  }
}catch(e){}

/* ======================================================================
   7. 인게임 72×84 도트 스킨 스프라이트 (64×76 + 4px 여백 = 72×84)
   ====================================================================== */
const v43SprCache = new Map();
/* V34_SPR_CFG는 v34 블록 스코프이므로 스킨 대상 6협객의 원본 설정을 이식 */
const V43_SPR_BASE = {
  mukya:{hair:'longTorn',hairLen:24,weapon:'spear',pad:'scale',sleeves:'long',coat:true,slit:true,scarfDark:true},
  seolhwa:{hair:'highTail',ribbon:'#3b6fe0',weapon:'sword',sleeves:'long',coat:true,slit:true,swordCol:'#eaf4ff',edge:'#8fd0ff',trim:'#2f6bff'},
  hongryeon:{hair:'twinTails',weapon:'shuriken',sleeves:'short',scarf:true,slit:true,thighHigh:true},
  cheongun:{hair:'bunLong',hairLen:20,weapon:'fan',sleeves:'wide',coat:true,talisman:true},
  cheonma:{hair:'hornLong',hairLen:24,weapon:'greatsword',offShoulder:true,sleeves:'long',slit:true,coat:true,swordCol:'#3b1a4a',edge:'#e879f9',trim:'#d946ef'},
  hwaryeong:{hair:'highTail',ribbon:'#f472b6',flower:true,weapon:'sword',sleeves:'long',slit:true,coat:true,swordCol:'#fff0f6',edge:'#f9a8d4',trim:'#be3455',petal:true}
};
function v43DrawFighter(p, hero, sk, frame, blink, mood, look){
  const basePal = HERO_PAL[hero.id] || HERO_PAL.mukya;
  const P = Object.assign({}, basePal, sk.pal || {});
  const id = hero.id;
  const C = Object.assign({}, V43_SPR_BASE[id] || {}, sk.cfg || {});
  const theme = sk.theme;
  /* V4.4: 스킨 도트는 일러스트와 같은 밝고 따뜻한 피부 톤 — 맨살(어깨·팔·배·다리)이 어두운 전장에서도 또렷하게 */
  const SKIN = (theme === 'shirt') ? (hero.skin || '#ffe0cc') : '#ffd7bd';
  const SKIN_SH = (theme === 'shirt') ? shade(SKIN, -44) : '#f0aa84';
  const SKIN_DK = (theme === 'shirt') ? shade(SKIN, -78) : '#d98a66';
  const SKIN_HI = (theme === 'shirt') ? shade(SKIN, 16) : '#ffe7d2';
  const GOLD = '#f5d27a', GOLD_DK = '#a97d3c', GOLD_HI = '#fff3c4', STEEL = '#eef5fc', STEEL_SH = '#93a9c4';
  const DARK = '#15111a';
  /* 설화 수영복 = 일러스트와 같은 딥 로열/사파이어 네이비 원피스 하이레그 수영복 */
  const onePiece = (theme === 'swim') && (!!C.onePiece || sk.id === 'seolhwa_swim');
  const f = frame & 3;
  const stride = [3.6, 1.7, -3.6, -1.7][f];
  const bob = [0, -1, 0, -1][f];
  const sway = [-1.8, 0, 1.8, 0][f];
  const asw = [2.6, 0.4, -2.6, -0.4][f];
  const HX = 32;
  /* 바니걸은 머리를 살짝 낮춰 머리 위로 긴 토끼귀가 솟을 공간을 확보한다 */
  const HY = (theme === 'bunny' ? 14 : 11) + bob;
  const SY2 = HY + 11, WY = HY + 26, HIP = HY + 32;
  const SHW = C.sturdy ? 8.6 : 7.8;

  /* ---- 1. 뒷머리 & (스킨) 뒤자락 ---- */
  const hStyle = C.hair || 'long';
  if (C.coat) {
    p.poly([[HX - 5, SY2 + 3], [HX - 8, SY2 + 5], [HX - 13 + sway, HIP + 13], [HX - 4, SY2 + 12], [HX - 2, HIP + 2]], P.robeSh);
    p.line(HX - 7, SY2 + 7, HX - 12 + sway, HIP + 11, 0.8, P.deep);
    p.line(HX - 6 + sway * 0.5, HIP + 7, HX - 8 + sway, HIP + 13, 0.6, P.accent);
  }
  if (hStyle === 'highTail') {
    p.curve([[HX - 2, HY - 7], [HX - 11, HY - 12], [HX - 15 + sway, HY + 2]], 3.0, 2.2, P.hair);
    p.curve([[HX - 15 + sway, HY + 2], [HX - 17 + sway, HY + 13], [HX - 12 + sway, HY + 26]], 2.8, 1.2, P.hair);
    p.curve([[HX - 13 + sway, HY + 12], [HX - 14 + sway, HY + 22], [HX - 8 + sway, HY + 31]], 1.1, 0.5, P.hairHi);
    p.curve([[HX - 15 + sway, HY + 22], [HX - 13 + sway, HY + 29], [HX - 6 + sway, HY + 36]], 1.6, 0.6, P.hairSh);
  } else if (hStyle === 'twinTails') {
    for (const s of [-1, 1]) {
      const bx = HX + s * 5, tx = HX + s * 11, ty = HY + 16;
      p.curve([[bx, HY - 5], [tx + s * 4, HY + 3], [tx + s * 2, ty + 10]], 2.8, 1.2, P.hair);
      p.curve([[bx + s, HY - 2], [tx + s * 1.5, HY + 8], [tx, ty + 4]], 1.0, 0.5, P.hairHi);
      p.curve([[bx + s * 2, HY + 2], [tx + s * 3.5, HY + 12], [tx + s * 1.5, ty + 8]], 1.5, 0.6, P.hairSh);
    }
  } else if (hStyle === 'wildTail') {
    p.curve([[HX + 2, HY - 7], [HX + 13, HY - 11], [HX + 19 + sway, HY + 3]], 3.4, 1.4, P.hair);
    p.curve([[HX + 18 + sway, HY + 2], [HX + 20 + sway, HY + 12], [HX + 14 + sway, HY + 21]], 2.2, 0.9, P.hair);
    p.curve([[HX + 8, HY - 6], [HX + 15, HY - 8], [HX + 18 + sway, HY]], 1.1, 0.7, P.hairHi);
  } else if (hStyle === 'messyBun' || hStyle === 'bun' || hStyle === 'updo' || hStyle === 'bunLong') {
    p.ellipse(HX, HY - 8, 5.2, 4.2, P.hair);
    p.ellipse(HX - 1.6, HY - 9.4, 2.4, 1.5, P.hairHi);
  }
  if (hStyle === 'long' || hStyle === 'longTorn' || hStyle === 'hornLong' || hStyle === 'bunLong') {
    const L = C.hairLen || 22;
    p.curve([[HX - 4, HY - 1], [HX - 12 + sway, HY + 8], [HX - 10 + sway, HY + L]], 4.0, 1.6, P.hair);
    p.curve([[HX - 2, HY + 2], [HX - 9 + sway, HY + 12], [HX - 7 + sway, HY + L - 2]], 1.5, 0.6, P.hairSh);
    p.curve([[HX - 6, HY], [HX - 11 + sway, HY + 9], [HX - 8.6 + sway, HY + L - 6]], 0.8, 0.5, P.hairHi);
    if (hStyle === 'longTorn') {
      p.poly([[HX - 12 + sway, HY + L - 2], [HX - 9 + sway, HY + L + 5], [HX - 6 + sway, HY + L - 2]], P.hair);
      p.line(HX - 11 + sway, HY + 8, HX - 11.4 + sway, HY + L - 3, 0.6, P.accent);
    }
    if (hStyle === 'hornLong') {
      p.curve([[HX - 5, HY], [HX - 11 + sway, HY + 10], [HX - 9 + sway, HY + L - 4]], 0.8, 0.5, P.accent);
    }
  } else if (hStyle !== 'highTail' && hStyle !== 'twinTails' && hStyle !== 'wildTail') {
    p.curve([[HX - 4, HY], [HX - 10 + sway, HY + 6], [HX - 8 + sway, HY + 13]], 3.0, 1.2, P.hair);
  }

  /* ---- 1.5 스킨 테마 뒤자락: 몸·팔·다리를 가리는 큰 천(셔월·테일코트·케이프)은 모두 제거 ---- */
  if (theme === 'swim') {
    /* 등 뒤로 아주 가늘게 흩날리는 물빛 리본 2줄만 — 팔·허벅지를 가리지 않는다 */
    p.curve([[HX - 6, SY2 + 4], [HX - 11.4 - sway * 0.4, SY2 + 9], [HX - 13.6 + sway, HIP + 10]], 1.0, 0.45, P.accent);
    p.curve([[HX + 6, SY2 + 4], [HX + 11.4 + sway * 0.4, SY2 + 9], [HX + 13.6 + sway, HIP + 10]], 1.0, 0.45, P.accent);
    p.line(HX - 11.2 - sway * 0.3, SY2 + 10, HX - 13.0 + sway, HIP + 8, 0.4, P.accentLt);
    p.line(HX + 11.2 + sway * 0.3, SY2 + 10, HX + 13.0 + sway, HIP + 8, 0.4, P.accentLt);
    p.set(HX - 13.8 + sway, HIP + 12, P.accentLt); p.set(HX + 13.8 + sway, HIP + 12, P.accentLt);
  } else if (theme === 'bunny') {
    /* 테일코트 자락 제거 — 뒤 허리에 작은 벨벳 보우 + 복실한 화이트 토끼 꼬리만 남긴다 */
    p.poly([[HX - 2, HIP - 5], [HX - 8 + sway * 0.4, HIP - 8], [HX - 6 + sway * 0.4, HIP - 2]], P.deep);
    p.poly([[HX + 2, HIP - 5], [HX + 8 + sway * 0.4, HIP - 8], [HX + 6 + sway * 0.4, HIP - 2]], P.deep);
    p.ellipse(HX, HIP - 5, 1.7, 1.6, GOLD);
    /* 흰 꼬리: 왼쪽 힙 뒤에 크고 또렷하게 (다리·코트자락에 가려지지 않게) */
    p.ellipse(HX - 9.4 + sway * 0.25, HIP + 1.4, 4.4, 4.2, '#ffffff');
    p.ellipse(HX - 10.2 + sway * 0.25, HIP + 0.4, 2.4, 2.1, P.accentLt);
    p.ellipse(HX - 8.0 + sway * 0.25, HIP + 3.0, 2.2, 1.8, '#ffd6e6');
    p.set(HX - 11.2 + sway * 0.25, HIP - 0.4, '#ffffff');
  } else {
    /* shirt: 긴 케이프·긴 리본 꼬리 제거 — 뒤 허리 작은 리본 매듭만 */
    p.poly([[HX - 2, HIP - 4], [HX - 8.4 + sway * 0.4, HIP - 7], [HX - 6.4 + sway * 0.4, HIP - 1.4]], P.accent);
    p.poly([[HX + 2, HIP - 4], [HX + 8.4 + sway * 0.4, HIP - 7], [HX + 6.4 + sway * 0.4, HIP - 1.4]], P.accent);
    p.line(HX - 2, HIP - 4, HX - 7.6 + sway * 0.4, HIP - 6, 0.5, P.accentLt);
    p.line(HX + 2, HIP - 4, HX + 7.6 + sway * 0.4, HIP - 6, 0.5, P.accentLt);
    p.ellipse(HX, HIP - 4, 1.7, 1.6, GOLD); p.set(HX, HIP - 4.4, GOLD_HI);
  }

  /* ---- 2. 뒷팔 (수영복·바니걸은 맨팔 피부, 셔츠는 흰 소매) ---- */
  const raEx = HX - 9 - asw * 0.4, raEy = SY2 + 9, raHx = HX - 10 - asw, raHy = SY2 + 14;
  if (theme === 'shirt') {
    p.line(HX - 7, SY2 + 2, raEx, raEy, 2.4, P.robe);
    p.line(raEx, raEy, raHx, raHy, 2.0, P.robeSh);
    p.line(raEx - 0.4, raEy + 0.6, raHx - 0.4, raHy - 1.2, 0.5, P.deepDk);
    p.line(raEx - 0.2, raEy + 2.2, raHx, raHy - 0.4, 0.7, P.accent); /* 커프스 라인 */
  } else {
    /* 맨 어깨에서 이어지는 맨팔 — 밝은 피부 + 음영 라인 */
    p.line(HX - 7, SY2 + 2, raEx, raEy, 2.6, SKIN);
    p.line(raEx, raEy, raHx, raHy, 2.3, SKIN);
    p.line(raEx + 0.2, raEy + 0.4, raHx - 0.2, raHy - 0.8, 0.5, SKIN_SH);
    if (theme === 'bunny') {
      p.line(raEx + 0.6, raEy + 1.8, raHx + 0.6, raHy - 1.2, 0.85, GOLD); /* 골드 암릿 */
      p.ellipse(raHx - 0.2, raHy + 0.2, 2.1, 1.3, '#ffffff'); /* 흰 커프스 */
      p.set(raHx - 0.8, raHy + 0.2, GOLD);
    } else {
      p.line(raHx - 1.4, raHy - 0.6, raHx + 1.0, raHy - 0.8, 0.75, GOLD); /* 금팔찌 */
      p.set(raHx - 0.2, raHy - 0.7, GOLD_HI);
      p.set(raHx + 0.4, raHy - 0.4, '#ffffff');
    }
  }
  p.ellipse(raHx, raHy + 1.4, 1.8, 1.8, SKIN_SH);

  /* ---- 3. 다리 (수영복=맨다리+가는 샌들 / 바니걸=시어 타이츠+발목 힐 / 셔츠=맨허벅지 갭+니하이) ---- */
  const bKneeX = HX - 4 - stride * 0.8, bFootX = HX - 6 - stride, fKneeX = HX + 4 + stride * 0.8, fFootX = HX + 6 + stride;
  const bAxisX = function(y){ return HX - 4 + (bKneeX - (HX - 4)) * ((y - HIP) / (56 - HIP)); };
  const fAxisX = function(y){ return HX + 4 + (fKneeX - (HX + 4)) * ((y - HIP) / (56 - HIP)); };
  if (theme === 'bunny') {
    /* sheer 다크 타이츠로 허벅지~발목 라인 + 발목까지만 오는 벨벳 힐 (무릎 부츠 금지) */
    const t1 = '#5a3e58', t2 = '#3a2739', t3 = '#9a749a';
    p.line(HX - 4, HIP, bKneeX, 56 + bob * 0.3, 2.4, t2);
    p.line(bKneeX, 56 + bob * 0.3, bFootX + 0.4, 68.6, 2.1, shade(t2, -8));
    p.line(HX + 4, HIP, fKneeX, 56 + bob * 0.3, 2.6, t1);
    p.line(fKneeX, 56 + bob * 0.3, fFootX - 0.4, 68.6, 2.2, t2);
    p.line(fAxisX(HIP + 3), HIP + 3, fKneeX, 55, 0.75, t3); /* 타이츠 광택 */
    p.line(fKneeX + 0.5, 58, fFootX - 0.8, 66, 0.5, t3);
    /* 뒷발: 발목 벨벳 힐 */
    p.line(bFootX + 0.4, 68.4, bFootX, 70.8, 2.3, P.robeSh);
    p.ellipse(bFootX + 1.0, 72.6, 3.0, 1.8, P.robeSh); p.rect(bFootX - 1.4, 73.3, 6.2, 1.2, P.deepDk);
    p.line(bFootX - 1.6, 69.6, bFootX + 1.4, 69.6, 0.7, GOLD_DK);
    p.set(bFootX + 1.4, 72.4, GOLD_HI);
    /* 앞발: 발목 벨벳 힐 + 골드 트림 */
    p.line(fFootX - 0.4, 68.4, fFootX, 70.8, 2.4, P.robe);
    p.ellipse(fFootX + 1.0, 72.6, 3.3, 1.9, P.robe);
    p.rect(fFootX - 1.6, 73.3, 6.8, 1.3, P.robeSh);
    p.line(fFootX - 1.6, 69.5, fFootX + 1.8, 69.4, 0.9, GOLD);
    p.set(fFootX - 0.8, 69.5, GOLD_HI); p.set(fFootX + 2.2, 72.2, GOLD);
    /* 허벅지 가터 밴드 (타이츠 위 골드 링) */
    p.line(fAxisX(HIP + 9.5) - 2.4, HIP + 9.5, fAxisX(HIP + 9.5) + 2.4, HIP + 9.5, 0.85, P.accent);
    p.line(bAxisX(HIP + 10) - 2.1, HIP + 10, bAxisX(HIP + 10) + 2.1, HIP + 10, 0.65, P.accent);
    p.set(fAxisX(HIP + 9.5), HIP + 9.5, GOLD_HI);
  } else if (theme === 'shirt') {
    /* 맨허벅지 갭(밝은 피부) → 무릎 위 다크 니하이 스타킹 */
    const st = '#232c42', stHi = '#5a6f9e';
    const STK = 55.0; /* 스타킹 시작선 (무릎 바로 위까지 — 맨허벅지 갭 확보) */
    p.line(HX - 4, HIP, bAxisX(STK), STK, 2.4, SKIN_SH);
    p.line(bAxisX(STK) - 0.2, STK, bKneeX, 56 + bob * 0.3, 2.3, shade(st, -8));
    p.line(bKneeX, 56 + bob * 0.3, bFootX + 0.4, 65, 1.9, shade(st, -14));
    p.line(bFootX + 0.4, 64, bFootX, 70.5, 2.0, P.deepDk); p.ellipse(bFootX + 1, 72.6, 3.2, 1.9, P.deepDk);
    p.line(HX + 4, HIP, fAxisX(STK), STK, 2.5, SKIN);
    p.line(fAxisX(STK), STK, fKneeX, 56 + bob * 0.3, 2.4, st);
    p.line(fKneeX, 56 + bob * 0.3, fFootX - 0.4, 65, 2.0, st);
    p.line(fAxisX(STK + 1.8), STK + 1.8, fFootX - 1.2, 62, 0.55, stHi);
    p.line(fAxisX(HIP + 3), HIP + 3, fAxisX(STK - 1), STK - 1, 0.7, SKIN_HI); /* 허벅지 하이라이트 */
    p.line(fFootX - 0.4, 63.6, fFootX, 70.5, 2.1, P.deep); p.line(fFootX - 0.8, 63.8, fFootX + 2.2, 63.8, 0.6, GOLD);
    p.ellipse(fFootX + 1, 72.6, 3.4, 2.0, P.deep); p.rect(fFootX - 1.5, 71.4, 5, 1.5, P.deepDk);
    p.set(fFootX + 2.4, 72.2, GOLD); p.set(bFootX + 1.6, 72.2, GOLD_HI);
    /* 니하이 스타킹 입구 밴드 (스킨 컬러) */
    p.line(fAxisX(STK) - 2.7, STK, fAxisX(STK) + 2.7, STK, 0.95, P.accent);
    p.line(bAxisX(STK + 0.4) - 2.3, STK + 0.4, bAxisX(STK + 0.4) + 2.3, STK + 0.4, 0.75, shade(P.accent, -22));
    p.set(fAxisX(STK) - 1.2, STK, P.accentLt);
  } else { /* swim: 맨다리 전체 + 맨발 + 가는 발목 스트랩 샌들 (긴 장화 금지) */
    /* 뒷다리 */
    p.line(HX - 4, HIP, bKneeX, 56 + bob * 0.3, 2.5, SKIN_SH);
    p.line(bKneeX, 56 + bob * 0.3, bFootX + 0.4, 69.4, 2.2, SKIN_SH);
    /* 앞다리 */
    p.line(HX + 4, HIP, fKneeX, 56 + bob * 0.3, 2.7, SKIN);
    p.line(fKneeX, 56 + bob * 0.3, fFootX - 0.4, 69.4, 2.4, SKIN);
    p.line(fAxisX(HIP + 3), HIP + 3, fAxisX(54.5), 54.5, 0.7, SKIN_HI); /* 허벅지 하이라이트 */
    p.line(fKneeX + 0.6, 58.5, fFootX - 0.8, 67, 0.5, SKIN_SH); /* 종아리 음영 */
    /* 뒷발: 맨발 + 가는 샌들 스트랩 */
    p.ellipse(bFootX + 1.0, 72.3, 3.0, 1.8, SKIN_SH);
    p.rect(bFootX - 2.0, 73.4, 6.6, 1.2, P.deepDk); /* 밑창 */
    p.line(bFootX - 1.6, 71.8, bFootX + 1.8, 71.4, 0.8, P.deep); /* 발등 스트랩 */
    p.line(bFootX - 2.0, 69.8, bFootX + 1.0, 69.6, 0.85, P.deep); /* 발목 스트랩 */
    /* 앞발: 맨발 + 딥블루 스트랩 샌들 + 골드 버클 */
    p.ellipse(fFootX + 1.0, 72.3, 3.3, 1.9, SKIN);
    p.rect(fFootX - 2.0, 73.4, 7.2, 1.3, P.deepDk); /* 밑창 */
    p.line(fFootX - 1.8, 71.6, fFootX + 2.2, 71.1, 0.85, P.deep); /* 발등 스트랩 */
    p.line(fFootX - 2.2, 69.7, fFootX + 1.4, 69.5, 0.9, P.deep); /* 발목 스트랩 */
    p.set(fFootX - 1.4, 69.6, GOLD_HI); p.set(fFootX + 2.4, 71.8, GOLD);
  }

  /* ---- 4. 스킨 하의: 딥블루 하이레그 수영복 / 벨벳 코르셋 바디슈트 / 블랙 플리츠 미니스커트 ---- */
  if (theme === 'swim') {
    if (onePiece) {
      /* 설화: 딥 로열/사파이어 네이비 원피스 하이레그 — 옆 힙을 살린 하이컷 */
      p.poly([[HX - 6.2, HIP - 3], [HX + 6.2, HIP - 3], [HX + 4.8, HIP + 1.0], [HX + 1.8, HIP + 5.8], [HX - 1.8, HIP + 5.8], [HX - 4.8, HIP + 1.0]], P.deep);
      p.poly([[HX - 5.2, HIP - 3], [HX - 1.4, HIP - 3], [HX - 1.8, HIP + 5.2], [HX - 3.8, HIP + 0.8]], P.robe); /* 로열 블루 하이라이트 */
      p.poly([[HX + 3.0, HIP - 3], [HX + 5.8, HIP - 3], [HX + 4.4, HIP + 0.6], [HX + 2.6, HIP + 2.0]], P.robeSh); /* 음영 */
      /* 하이컷 골드 트림 + 은빛 밑단 */
      p.line(HX - 4.8, HIP - 2.6, HX - 1.8, HIP + 5.4, 0.8, GOLD);
      p.line(HX + 4.8, HIP - 2.6, HX + 1.8, HIP + 5.4, 0.8, GOLD);
      p.line(HX - 1.8, HIP + 5.5, HX + 1.8, HIP + 5.5, 0.7, P.accentLt);
      /* 옆 허리 골드 링 장식 */
      p.ellipse(HX - 5.0, HIP - 2.4, 1.4, 1.4, GOLD); p.set(HX - 5.0, HIP - 2.6, GOLD_HI);
      p.ellipse(HX + 5.0, HIP - 2.4, 1.4, 1.4, GOLD); p.set(HX + 5.0, HIP - 2.6, GOLD_HI);
    } else {
      /* 묵야: 선명한 딥 아쿠아/코발트 비키니 하이레그 — 옆 힙 스트링 */
      p.poly([[HX - 6.0, HIP - 3.2], [HX + 6.0, HIP - 3.2], [HX + 4.4, HIP + 1.0], [HX + 1.6, HIP + 5.6], [HX - 1.6, HIP + 5.6], [HX - 4.4, HIP + 1.0]], P.robe);
      p.poly([[HX - 5.6, HIP - 3.2], [HX - 3.2, HIP - 3.2], [HX - 3.2, HIP + 3.6], [HX - 4.6, HIP + 0.8]], P.deep); /* 코발트 음영 */
      p.poly([[HX + 1.8, HIP - 1.2], [HX + 4.4, HIP - 1.2], [HX + 2.6, HIP + 4.6], [HX + 1.6, HIP + 5.2]], P.accentLt); /* 하이라이트 */
      /* 하이컷 골드 트림 */
      p.line(HX - 4.4, HIP - 2.8, HX - 1.6, HIP + 5.2, 0.8, GOLD);
      p.line(HX + 4.4, HIP - 2.8, HX + 1.6, HIP + 5.2, 0.8, GOLD);
      /* 옆 힙 스트링 매듭 + 골드 링 */
      p.line(HX - 6.0, HIP - 3.2, HX - 8.0, HIP - 4.8, 0.9, P.deep);
      p.line(HX + 6.0, HIP - 3.2, HX + 8.0, HIP - 4.8, 0.9, P.deep);
      p.ellipse(HX - 6.2, HIP - 3.4, 1.4, 1.4, GOLD); p.set(HX - 6.2, HIP - 3.6, GOLD_HI);
      p.ellipse(HX + 6.2, HIP - 3.4, 1.4, 1.4, GOLD); p.set(HX + 6.2, HIP - 3.6, GOLD_HI);
    }
  } else if (theme === 'bunny') {
    /* 벨벳 코르셋 바디슈트의 하이컷 하단 + 골드 트림 */
    p.poly([[HX - 6.4, HIP - 2.6], [HX + 6.4, HIP - 2.6], [HX + 5.0, HIP + 1.2], [HX + 1.9, HIP + 5.8], [HX - 1.9, HIP + 5.8], [HX - 5.0, HIP + 1.2]], P.robe);
    p.poly([[HX - 6.4, HIP - 2.6], [HX - 3.2, HIP - 2.6], [HX - 3.4, HIP + 4.4], [HX - 5.0, HIP + 1.2]], P.robeSh);
    p.poly([[HX + 2.0, HIP - 1.6], [HX + 4.8, HIP - 1.6], [HX + 3.0, HIP + 4.2], [HX + 1.8, HIP + 5.0]], shade(P.robe, 26)); /* 벨벳 광택 */
    p.line(HX - 5.0, HIP - 2.2, HX - 1.9, HIP + 5.4, 0.85, GOLD);
    p.line(HX + 5.0, HIP - 2.2, HX + 1.9, HIP + 5.4, 0.85, GOLD);
    p.line(HX - 1.9, HIP + 5.6, HX + 1.9, HIP + 5.6, 0.7, P.accentLt);
  } else {
    /* 날렵한 블랙 플리츠 미니스커트 (밝은 플리츠 라인 + 컬러 헴 라인) */
    p.poly([[HX - 6.4, HIP - 3.0], [HX + 6.4, HIP - 3.0], [HX + 8.8, HIP + 5.8], [HX - 8.8, HIP + 5.8]], P.deep);
    p.poly([[HX - 6.4, HIP - 3.0], [HX - 2.4, HIP - 3.0], [HX - 3.4, HIP + 5.8], [HX - 8.8, HIP + 5.8]], P.deepDk);
    for (const px of [-3.6, 0, 3.6]) p.line(HX + px * 0.72, HIP - 1.4, HX + px * 1.0, HIP + 5.4, 0.7, '#5b6d94');
    p.line(HX - 8.6, HIP + 5.6, HX + 8.6, HIP + 5.6, 0.9, P.accent); /* 컬러 헴 라인 */
    p.line(HX - 8.0, HIP + 4.7, HX + 8.0, HIP + 4.7, 0.5, '#ffffff');
    p.line(HX - 6.2, HIP - 2.6, HX + 6.2, HIP - 2.6, 0.9, GOLD); /* 골드 허리 밴드 */
    p.set(HX - 4.2, HIP - 1.0, GOLD_HI); p.set(HX - 0.6, HIP - 1.0, GOLD_HI); p.set(HX + 3.0, HIP - 1.0, GOLD_HI);
  }

  /* ---- 5. 몸통 (맨살 위에 고대비 수영복·코르셋·셔츠) ---- */
  if (theme === 'swim' || theme === 'bunny') {
    p.poly([[HX - SHW, SY2 + 1], [HX + SHW, SY2 + 1], [HX + 6.4, HIP], [HX - 6.4, HIP]], SKIN); /* 맨 몸통 피부 베이스 */
    p.poly([[HX - SHW, SY2 + 1], [HX - SHW + 3.0, SY2 + 1], [HX - 4.2, WY + 1], [HX - 6.4, HIP]], SKIN_SH); /* 왼쪽 몸통 음영 */
  }
  if (theme === 'swim') {
    if (onePiece) {
      /* 설화: 목 아래부터 힙까지 이어지는 딥 로열/사파이어 네이비 원피스 수영복 */
      p.poly([[HX - SHW + 1.2, SY2 + 4.2], [HX + SHW - 1.2, SY2 + 4.2], [HX + 5.6, WY + 0.6], [HX + 6.2, HIP], [HX - 6.2, HIP], [HX - 5.6, WY + 0.6]], P.deep);
      /* 밝은 로열 블루 하이라이트 (오른쪽 가슴~허리) + 왼쪽 음영 */
      p.poly([[HX + 1.0, SY2 + 4.8], [HX + SHW - 1.6, SY2 + 4.8], [HX + 5.2, WY + 0.4], [HX + 1.4, WY + 0.4]], P.robe);
      p.poly([[HX - SHW + 1.4, SY2 + 4.4], [HX - 4.2, SY2 + 4.4], [HX - 4.8, WY + 0.6], [HX - 5.8, WY + 0.6]], P.robeSh);
      /* 가슴 화이트 V 패널 + 골드/실버 트림 */
      p.poly([[HX - 4.2, SY2 + 4.6], [HX + 4.2, SY2 + 4.6], [HX + 3.2, SY2 + 9.2], [HX, SY2 + 11.4], [HX - 3.2, SY2 + 9.2]], P.accentLt);
      p.line(HX - 4.4, SY2 + 4.6, HX, SY2 + 11.6, 0.85, GOLD);
      p.line(HX + 4.4, SY2 + 4.6, HX, SY2 + 11.6, 0.85, GOLD);
      p.line(HX, SY2 + 5.4, HX, SY2 + 10.4, 0.5, shade(P.accentLt, -55));
      /* 가슴 상단 골드 파이핑 + 넥 홀터 스트랩(어깨는 드러남) */
      p.line(HX - SHW + 1.4, SY2 + 4.4, HX - 4.6, SY2 + 4.4, 0.85, GOLD);
      p.line(HX + SHW - 1.4, SY2 + 4.4, HX + 4.6, SY2 + 4.4, 0.85, GOLD);
      p.line(HX - 4.2, SY2 + 4.2, HX - 2.0, SY2 - 1.4, 1.05, P.deep);
      p.line(HX + 4.2, SY2 + 4.2, HX + 2.0, SY2 - 1.4, 1.05, P.deep);
      p.line(HX - 1.8, SY2 - 1.5, HX + 1.8, SY2 - 1.5, 1.0, P.deep); /* 칼라 밴드 */
      p.ellipse(HX, SY2 - 0.2, 1.3, 1.3, GOLD); p.set(HX, SY2 - 0.4, GOLD_HI);
      /* 허리 은빛 물결 문양 */
      p.curve([[HX - 4.4, WY - 2.2], [HX - 2.6, WY - 3.2], [HX - 1.2, WY - 1.8]], 0.55, 0.45, P.accentLt);
      p.curve([[HX + 4.4, WY - 2.2], [HX + 2.6, WY - 3.2], [HX + 1.2, WY - 1.8]], 0.55, 0.45, P.accentLt);
    } else {
      /* 묵야: 맨 미드리프(배·허리 노출) + 선명한 딥 아쿠아/코발트 비키니 톱 */
      p.line(HX + 0.4, SY2 + 11.4, HX + 0.4, HIP - 4.8, 0.5, SKIN_SH); /* 복근 라인 */
      p.line(HX - 2.2, SY2 + 13.0, HX + 2.8, SY2 + 13.0, 0.45, SKIN_SH);
      p.set(HX + 0.4, HIP - 5.4, SKIN_DK); /* 배꼽 */
      /* 비키니 톱: 비비드 아쿠아 트라이앵글 + 코발트 밴드 */
      p.poly([[HX - SHW - 0.4, SY2 + 3.0], [HX + SHW + 0.4, SY2 + 3.0], [HX + 5.2, SY2 + 9.8], [HX, SY2 + 8.2], [HX - 5.2, SY2 + 9.8]], P.robe);
      p.poly([[HX - SHW - 0.4, SY2 + 3.0], [HX - 1.0, SY2 + 3.0], [HX - 1.0, SY2 + 8.8], [HX - 5.2, SY2 + 9.8]], P.robeSh);
      p.poly([[HX + SHW - 2.0, SY2 + 3.8], [HX + SHW - 0.2, SY2 + 3.8], [HX + 4.6, SY2 + 8.6]], P.accentLt);
      p.line(HX - 5.2, SY2 + 9.8, HX, SY2 + 8.2, 0.95, P.deep); /* 코발트 하단 밴드 */
      p.line(HX, SY2 + 8.2, HX + 5.2, SY2 + 9.8, 0.95, P.deep);
      p.line(HX - SHW, SY2 + 3.2, HX + SHW, SY2 + 3.2, 0.95, GOLD); /* 골드 상단 밴드 */
      p.ellipse(HX, SY2 + 8.2, 1.4, 1.4, GOLD); p.set(HX, SY2 + 8.0, GOLD_HI); /* 청옥/골드 링 */
      p.set(HX - 4.2, SY2 + 5.2, P.accentLt); p.set(HX + 4.0, SY2 + 5.0, P.accentLt); p.set(HX - 2.2, SY2 + 6.8, P.accentLt);
      /* 홀터 스트랩 (어깨는 드러남) */
      p.line(HX - 3.8, SY2 + 3.0, HX - 1.8, SY2 - 1.4, 1.0, P.deep);
      p.line(HX + 3.8, SY2 + 3.0, HX + 1.8, SY2 - 1.4, 1.0, P.deep);
      p.line(HX - 1.7, SY2 - 1.5, HX + 1.7, SY2 - 1.5, 0.95, P.deep);
    }
  } else if (theme === 'bunny') {
    /* 벨벳 코르셋 바디슈트: 가슴~힙까지 이어지는 선명한 진홍/보라 원피스형 */
    p.poly([[HX - SHW, SY2 + 2.6], [HX + SHW, SY2 + 2.6], [HX + 5.4, WY + 1.0], [HX + 6.2, HIP], [HX - 6.2, HIP], [HX - 5.4, WY + 1.0]], P.robe);
    /* 스위트하트 넥라인: 가슴 위 데콜테 피부 */
    p.poly([[HX - 4.9, SY2 + 2.2], [HX + 4.9, SY2 + 2.2], [HX + 2.2, SY2 + 5.6], [HX, SY2 + 6.8], [HX - 2.2, SY2 + 5.6]], SKIN);
    p.line(HX - 5.0, SY2 + 2.6, HX, SY2 + 7.0, 0.95, GOLD); /* 골드 스위트하트 트림 */
    p.line(HX + 5.0, SY2 + 2.6, HX, SY2 + 7.0, 0.95, GOLD);
    /* 왼쪽 음영 + 오른쪽 벨벳 하이라이트 */
    p.poly([[HX - SHW, SY2 + 2.8], [HX - SHW + 3.2, SY2 + 2.8], [HX - 3.4, WY + 1.0], [HX - 5.4, WY + 1.0]], P.robeSh);
    p.poly([[HX + SHW - 2.4, SY2 + 8.6], [HX + SHW - 0.6, SY2 + 8.6], [HX + 4.8, WY], [HX + 3.4, WY]], shade(P.robe, 24));
    /* 코르셋 골드 레이싱 */
    p.line(HX + 0.8, SY2 + 7.4, HX + 0.8, WY - 1.6, 0.7, GOLD);
    for (const yy of [SY2 + 8.6, SY2 + 10.6, SY2 + 12.6]) {
      p.line(HX - 1.6, yy, HX + 3.2, yy, 0.5, GOLD_DK);
      p.set(HX - 1.6, yy, GOLD_HI); p.set(HX + 3.2, yy, GOLD_HI);
    }
  } else {
    /* 크리스프 퓨어 화이트 셔츠 */
    p.poly([[HX - SHW, SY2], [HX + SHW, SY2], [HX + 5.4, WY + 2.4], [HX - 5.4, WY + 2.4]], P.robe);
    p.poly([[HX - SHW, SY2], [HX - SHW + 4.2, SY2], [HX - 3.4, WY + 2.4], [HX - 5.4, WY + 2.4]], P.robeSh);
    p.line(HX - SHW + 1.2, SY2 + 2, HX - 4.2, WY - 1, 0.5, P.robeSh);
    p.line(HX + SHW - 1.2, SY2 + 2, HX + 4.4, WY - 1, 0.5, P.robeSh);
    p.line(HX - 5.2, SY2 + 1, HX + 5.2, SY2 + 1, 0.7, '#ffffff');
  }
  /* 목선 */
  if (theme === 'shirt') {
    p.poly([[HX - 2.8, SY2 - 1], [HX + 3.6, SY2 - 1], [HX + 0.8, SY2 + 4.2]], SKIN); /* 깃 열린 V넥 피부 */
    p.poly([[HX - 3.4, SY2 - 1.6], [HX + 0.2, SY2 + 3.8], [HX - 2.8, SY2 + 1.6]], '#ffffff');
    p.poly([[HX + 4.2, SY2 - 1.6], [HX + 0.6, SY2 + 3.8], [HX + 3.4, SY2 + 1.6]], '#ffffff');
    p.line(HX - 3.4, SY2 - 1.6, HX + 0.2, SY2 + 3.8, 0.6, P.robeSh);
    p.line(HX + 4.2, SY2 - 1.6, HX + 0.6, SY2 + 3.8, 0.6, P.robeSh);
    p.line(HX - 0.6, SY2 + 1.8, HX + 0.6, SY2 + 1.8, 0.5, SKIN_SH);
  } else if (theme === 'bunny') {
    /* 화이트 칼라 + 볼타이 */
    p.poly([[HX - 2.8, SY2 - 1], [HX + 3.6, SY2 - 1], [HX + 0.8, SY2 + 3.2]], SKIN);
    p.poly([[HX - 3.6, SY2 - 1.8], [HX + 0.2, SY2 + 2.2], [HX - 2.6, SY2 + 0.8]], '#ffffff');
    p.poly([[HX + 4.4, SY2 - 1.8], [HX + 0.6, SY2 + 2.2], [HX + 3.6, SY2 + 0.8]], '#ffffff');
    p.line(HX - 3.6, SY2 - 1.8, HX + 0.2, SY2 + 2.2, 0.55, GOLD);
    p.line(HX + 4.4, SY2 - 1.8, HX + 0.6, SY2 + 2.2, 0.55, GOLD);
    p.poly([[HX - 2.6, SY2 + 3.0], [HX + 0.8, SY2 + 2.4], [HX - 1.6, SY2 + 5.2], [HX + 0.8, SY2 + 4.2]], P.robeSh);
    p.poly([[HX + 4.4, SY2 + 3.0], [HX + 1.0, SY2 + 2.4], [HX + 3.4, SY2 + 5.2], [HX + 1.0, SY2 + 4.2]], P.robeSh);
    p.poly([[HX - 3.0, SY2 + 3.0], [HX - 1.6, SY2 + 5.2], [HX - 3.4, SY2 + 4.6]], P.accent);
    p.poly([[HX + 4.8, SY2 + 3.0], [HX + 3.8, SY2 + 5.2], [HX + 5.2, SY2 + 4.6]], P.accent);
    p.poly([[HX + 0.8, SY2 + 2.6], [HX + 2.8, SY2 + 3.4], [HX + 2.2, SY2 + 4.8], [HX + 0.4, SY2 + 3.8]], P.accentLt);
    p.ellipse(HX + 1.4, SY2 + 3.4, 1.5, 1.3, GOLD); p.set(HX + 1.4, SY2 + 3.4, GOLD_HI);
  }
  /* 어깨 노출 (수영복·바니걸) — 맨 어깨를 또렷한 살색 타원으로 */
  if (theme === 'swim' || theme === 'bunny') {
    p.ellipse(HX - SHW - 0.6, SY2 + 1.6, 3.2, 3.2, SKIN);
    p.ellipse(HX + SHW + 0.4, SY2 + 1.6, 3.0, 3.0, SKIN);
    p.set(HX - SHW - 1.8, SY2 + 0.4, SKIN_HI);
    p.set(HX + SHW + 1.4, SY2 + 0.4, SKIN_HI);
    p.set(HX - SHW - 1.6, SY2 + 3.6, SKIN_SH); p.set(HX + SHW + 1.6, SY2 + 3.6, SKIN_SH);
    if (theme === 'swim') {
      /* 얇은 금장 암링 (어깨 아래 팔 위) */
      p.ellipse(HX + SHW + 0.4, SY2 + 6.4, 1.5, 1.5, GOLD); p.set(HX + SHW + 0.4, SY2 + 6.0, GOLD_HI);
      p.ellipse(HX - SHW - 0.6, SY2 + 6.4, 1.4, 1.4, GOLD); p.set(HX - SHW - 0.8, SY2 + 6.0, GOLD_HI);
    } else {
      p.ellipse(HX - SHW - 0.6, SY2 + 5.6, 1.6, 1.6, GOLD); p.ellipse(HX + SHW + 0.4, SY2 + 5.6, 1.6, 1.6, GOLD);
      p.set(HX - SHW - 0.8, SY2 + 5.2, GOLD_HI); p.set(HX + SHW + 0.2, SY2 + 5.2, GOLD_HI);
    }
  }
  /* 허리띠 */
  if (theme === 'swim') {
    if (onePiece) {
      /* 얇은 골드 체인 필리그리 — 원피스 라인을 끊지 않게 가늘게 */
      p.line(HX - 5.0, WY - 0.2, HX + 5.0, WY - 0.2, 0.7, GOLD);
      p.set(HX - 3.4, WY - 0.2, GOLD_HI); p.set(HX - 0.6, WY - 0.2, GOLD_HI); p.set(HX + 2.4, WY - 0.2, GOLD_HI);
      p.ellipse(HX + 4.6, WY + 0.6, 1.5, 1.5, P.accentLt); p.set(HX + 4.6, WY + 0.4, '#ffffff'); /* 은빛 보석 */
    } else {
      /* 배 위의 가는 골드 체인 벨리 체인 */
      p.line(HX - 4.6, WY + 1.2, HX + 4.6, WY + 1.2, 0.6, GOLD);
      p.set(HX - 2.4, WY + 1.2, GOLD_HI); p.set(HX + 1.6, WY + 1.2, GOLD_HI);
      p.ellipse(HX + 4.8, WY + 2.0, 1.4, 1.4, P.accentLt); p.set(HX + 4.8, WY + 1.8, '#ffffff');
    }
  } else if (theme === 'bunny') {
    p.line(HX - 5.6, WY - 1.2, HX + 5.6, WY - 1.2, 0.9, GOLD);
    p.line(HX - 5.4, WY + 1.4, HX + 5.4, WY + 1.4, 0.7, GOLD_DK);
    p.line(HX - 5.2, WY + 0.1, HX + 5.2, WY + 0.1, 0.55, P.accentLt);
  } else {
    p.rect(HX - 6.2, WY - 0.4, 12.4, 3.2, P.deepDk);
    p.line(HX - 6.0, WY + 0.2, HX + 6.0, WY + 0.2, 0.8, GOLD);
    p.ellipse(HX + 1.6, WY + 1.0, 2.0, 1.6, GOLD); p.set(HX + 1.6, WY + 0.8, GOLD_HI);
    p.set(HX - 4.4, WY + 0.8, GOLD_HI); p.set(HX - 2.6, WY + 2.0, P.accentLt); /* 허리 체인 */
  }

  /* ---- 5.5 스킨 상의 디테일 ---- */
  if (theme === 'swim') {
    if (onePiece) {
      /* 가슴 화이트 패널의 골드 문양 + 허리 골드 포인트 */
      p.set(HX - 1.6, SY2 + 6.2, GOLD); p.set(HX + 1.6, SY2 + 6.2, GOLD); p.set(HX, SY2 + 7.8, GOLD_HI);
      p.curve([[HX - 3.2, SY2 + 10.2], [HX - 2.4, SY2 + 9.4], [HX - 1.6, SY2 + 10.2]], 0.45, 0.4, P.robe);
      p.curve([[HX + 3.2, SY2 + 10.2], [HX + 2.4, SY2 + 9.4], [HX + 1.6, SY2 + 10.2]], 0.45, 0.4, P.robe);
      p.set(HX - 4.4, WY - 3.0, GOLD); p.set(HX + 4.4, WY - 3.0, GOLD);
    } else {
      /* 비키니 톱 물결 스케일 + 청옥 장식 */
      p.set(HX - 4.4, SY2 + 6.6, P.accentLt); p.set(HX - 2.8, SY2 + 7.4, P.accentLt); p.set(HX + 3.4, SY2 + 6.6, P.accentLt);
      p.line(HX - 3.6, SY2 + 4.4, HX - 1.0, SY2 + 4.4, 0.5, P.accentLt);
    }
  } else if (theme === 'bunny') {
    /* 코르셋 골드 레이싱 포인트 (상단) */
    for (const yy of [SY2 + 9.6, SY2 + 11.6]) { p.set(HX - 1.6, yy, GOLD_HI); p.set(HX + 3.2, yy, GOLD_HI); }
    p.ellipse(HX + 0.8, WY - 0.2, 1.4, 1.4, P.accentLt); p.set(HX + 0.8, WY - 0.2, GOLD_HI);
  } else {
    /* 흰 셔츠 단추 라인 + 비비드한 풀린 넥타이(에메랄드/진홍) */
    for (const yy of [SY2 + 7.2, SY2 + 9.8, SY2 + 12.4]) { p.ellipse(HX + 0.8, yy, 0.9, 0.9, '#ffffff'); p.set(HX + 0.8, yy, P.robeSh); }
    const tc = sk.tie || P.accent;
    const tsw = Math.round(sway * 0.5);
    p.poly([[HX - 1.0, SY2 + 2.2], [HX + 2.6, SY2 + 1.2], [HX + 3.0, SY2 + 3.8], [HX - 0.6, SY2 + 4.4]], tc);
    p.set(HX + 0.8, SY2 + 2.4, P.accentLt);
    p.poly([[HX + 0.2, SY2 + 4.0], [HX + 2.8, SY2 + 4.0], [HX + 3.6 + tsw, SY2 + 13.6], [HX + 1.8 + tsw, SY2 + 15.8], [HX - 0.2 + tsw, SY2 + 13.0]], tc);
    p.line(HX + 1.4, SY2 + 4.6, HX + 2.2 + tsw * 0.8, SY2 + 13.4, 0.55, P.accentLt);
    p.ellipse(HX + 1.8 + tsw, SY2 + 13.4, 1.3, 1.3, GOLD); p.set(HX + 1.8 + tsw, SY2 + 13.2, GOLD_HI); /* 골드 넥타이 클립 */
    p.line(HX - 4.6, SY2 + 8.2, HX - 1.8, SY2 + 8.2, 0.6, P.accent); /* 주머니 포인트 */
  }

  /* ---- 6. 앞팔 ---- */
  const faSx = HX + SHW - 0.4, faSy = SY2 + 3, faEx = HX + 12 + asw * 0.25, faEy = SY2 + 10, faHx = HX + 14, faHy = SY2 + 13.4;
  if (theme === 'shirt') {
    p.line(faSx, faSy, faEx, faEy, 2.5, P.robe); /* 흰 긴소매 */
    p.line(faEx, faEy, faHx, faHy, 2.1, P.robe);
    p.line(faSx + 0.4, faSy + 1.2, faEx - 0.4, faEy - 0.8, 0.6, P.robeSh);
    p.line(faEx, faEy, faHx, faHy, 0.5, P.robeSh);
    if (C.sleeves === 'wide') {
      p.poly([[faEx - 2, faEy - 1], [faEx + 3, faEy - 1], [faHx + 2, faHy + 3], [faHx - 2, faHy + 3]], P.robe);
      p.line(faHx - 2, faHy + 2.6, faHx + 2, faHy + 2.6, 0.6, P.robeSh);
    }
    p.ellipse(faHx - 1.0, faHy - 0.2, 1.8, 1.5, P.accent); p.set(faHx - 1.2, faHy - 0.4, P.accentLt); /* 커프스 악센트 */
    p.rect(faHx - 0.8, faHy - 0.6, 3.6, 2.0, P.robeSh);
  } else {
    /* 맨 어깨에서 이어지는 맨팔 — 밝은 피부 + 하이라이트 */
    p.line(faSx, faSy, faEx, faEy, 2.6, SKIN);
    p.line(faEx, faEy, faHx, faHy, 2.3, SKIN);
    p.line(faEx + 0.2, faEy - 0.2, faHx - 0.2, faHy - 0.6, 0.6, SKIN_HI);
    p.line(faEx + 0.2, faEy + 1.4, faHx - 0.2, faHy + 0.8, 0.5, SKIN_SH);
    if (theme === 'bunny') {
      p.line(faEx + 0.2, faEy + 1.0, faHx - 0.2, faHy - 0.6, 0.85, GOLD); /* 골드 암릿 */
      p.ellipse(faHx - 0.6, faHy + 0.2, 2.2, 1.5, '#ffffff'); p.set(faHx - 1.0, faHy + 0.2, GOLD); /* 흰 커프스 */
      p.rect(faHx - 0.8, faHy - 0.6, 3.6, 2.0, '#ffffff');
    } else {
      p.line(faHx - 1.6, faHy - 0.2, faHx + 0.8, faHy - 0.6, 0.85, GOLD); /* 금팔찌 */
      p.set(faHx - 0.6, faHy - 0.4, GOLD_HI);
      p.rect(faHx - 0.8, faHy - 0.4, 3.4, 1.8, GOLD);
      p.set(faHx + 0.8, faHy + 0.6, '#ffffff');
    }
  }
  p.ellipse(faHx + 2.4, faHy + 1.8, 2.0, 1.9, SKIN);
  p.set(faHx + 2.4, faHy + 1.4, SKIN_SH);

  /* ---- 7. 목 · 머리 ---- */
  p.rect(HX - 2, HY + 5, 4, 4, SKIN_SH);
  p.ellipse(HX, HY, 5.4, 6.1, SKIN);
  p.ellipse(HX - 4.6, HY + 0.8, 1.4, 1.7, SKIN); p.set(HX - 4.6, HY + 1.1, SKIN_SH);
  p.curve([[HX - 3, HY + 3.8], [HX, HY + 5.8], [HX + 3.2, HY + 4]], 0.65, 0.65, SKIN_SH);
  /* 앞머리 */
  p.ellipse(HX, HY - 3.6, 5.9, 4.1, P.hair);
  for (const bx of [HX - 3.6, HX - 0.6, HX + 2.8]) p.poly([[bx - 1.6, HY - 4], [bx + 1.6, HY - 4], [bx + 0.4, HY + 0.6]], P.hair);
  p.curve([[HX - 5.4, HY - 2], [HX - 6.5, HY + 3], [HX - 5.4, HY + 9]], 1.8, 1.0, P.hair);
  p.curve([[HX - 4.4, HY - 0.4], [HX - 5, HY + 3.4], [HX - 4.4, HY + 7]], 0.7, 0.5, P.hairHi);
  p.curve([[HX + 5.2, HY - 2], [HX + 6.3, HY + 2], [HX + 5.3, HY + 7]], 1.4, 0.8, P.hairSh);
  p.curve([[HX - 4, HY - 6], [HX, HY - 7.4], [HX + 4.4, HY - 6.2]], 1.1, 1.1, P.hairHi);
  /* 머리 장식 */
  if (C.ribbon) {
    p.poly([[HX - 4.2, HY - 7], [HX - 8.4, HY - 9.6], [HX - 7.4, HY - 5.6]], C.ribbon);
    p.poly([[HX - 4.2, HY - 6.6], [HX - 8.2, HY - 4.2], [HX - 4.8, HY - 4.6]], P.accentLt);
    p.ellipse(HX - 4.2, HY - 6.4, 1.5, 1.5, GOLD); p.set(HX - 4.2, HY - 6.4, GOLD_HI);
  }
  if (hStyle === 'twinTails') {
    for (const s of [-1, 1]) { p.ellipse(HX + s * 5, HY - 5.4, 1.5, 1.5, C.fur ? '#f8fafc' : GOLD); p.set(HX + s * 5, HY - 5.4, s < 0 ? GOLD_HI : '#ffffff'); }
  }
  if (C.crownRed) { p.poly([[HX - 4, HY - 8.4], [HX - 2.6, HY - 11.4], [HX - 0.4, HY - 9], [HX + 1.8, HY - 11.6], [HX + 4, HY - 8.4]], GOLD); p.set(HX - 0.4, HY - 9, P.accent); p.set(HX + 2, HY - 9.4, GOLD_HI); }
  if (C.crown) { p.poly([[HX - 4, HY - 8.2], [HX - 2.8, HY - 11], [HX - 0.6, HY - 8.8], [HX + 1.6, HY - 11.2], [HX + 4, HY - 8.2]], GOLD); p.set(HX + 0.6, HY - 8.8, P.accent); }
  if (hStyle === 'hornLong' && theme !== 'bunny') {
    for (const s of [-1, 1]) {
      p.curve([[HX + s * 3.6, HY - 6], [HX + s * 7.6, HY - 9.6], [HX + s * 8.6, HY - 14]], 1.6, 0.7, '#140d1a');
      p.line(HX + s * 5.4, HY - 8, HX + s * 6.4, HY - 7.4, 0.6, GOLD);
    }
  }
  if (C.headband) { p.line(HX - 5.2, HY - 4.6, HX + 5.2, HY - 4.6, 0.9, C.headband); p.line(HX - 5, HY - 3.4, HX + 5, HY - 3.4, 0.5, P.accentLt); }
  if (C.hairpin) {
    const hc = C.hairpin === 'plum' ? P.accentLt : C.hairpin === 'jade' ? P.accent : C.hairpin === 'orchid' ? P.accentLt : '#34d399';
    p.line(HX + 3, HY - 8, HX + 7.4, HY - 6.2, 0.7, GOLD);
    p.ellipse(HX + 7.6, HY - 6, hairpinR(C.hairpin), 1.5, hc);
    p.set(HX + 7.6, HY - 6.2, '#ffffff');
  }
  if (C.flower) { p.ellipse(HX - 5.6, HY - 6.6, 2.1, 1.5, P.accentLt); p.set(HX - 5.6, HY - 6.6, GOLD); p.set(HX - 6.8, HY - 6, P.accent); }
  if (C.petal) { p.ellipse(HX + 7, HY + 2, 1.7, 1.0, P.accentLt); p.set(HX + 7, HY + 2, P.accent); }

  /* ---- 7.5 바니 이어 (머리 위로 길게 솟은 벨벳 귀 + 핑크 내피 + 골드 림) ---- */
  if (theme === 'bunny') {
    const earIn = '#ffd0e2', earInHi = '#fff0f6';
    /* 왼쪽 귀: 밑동 HY-4.2 → 끝 HY-14.0 (넓고 선명한 벨벳 귀) */
    p.poly([[HX - 6.6, HY - 4.2], [HX - 8.0, HY - 7.6], [HX - 7.4, HY - 12.6], [HX - 4.8, HY - 14.0], [HX - 2.4, HY - 12.0], [HX - 1.8, HY - 4.4]], P.robe);
    p.poly([[HX - 5.2, HY - 4.8], [HX - 6.0, HY - 7.8], [HX - 5.6, HY - 11.6], [HX - 4.8, HY - 12.6], [HX - 3.9, HY - 11.0], [HX - 3.5, HY - 5.0]], earIn);
    p.line(HX - 4.8, HY - 8.4, HX - 4.6, HY - 11.8, 0.4, earInHi);
    p.line(HX - 7.8, HY - 7.6, HX - 7.2, HY - 12.4, 0.4, GOLD);
    p.line(HX - 2.6, HY - 5.2, HX - 3.0, HY - 11.4, 0.35, GOLD_DK);
    p.set(HX - 4.8, HY - 13.1, '#fff7d6');
    /* 오른쪽 귀 */
    p.poly([[HX + 1.8, HY - 4.4], [HX + 2.4, HY - 12.0], [HX + 4.8, HY - 14.0], [HX + 7.4, HY - 12.6], [HX + 8.0, HY - 7.6], [HX + 6.6, HY - 4.2]], P.robe);
    p.poly([[HX + 3.5, HY - 5.0], [HX + 3.9, HY - 11.0], [HX + 4.8, HY - 12.6], [HX + 5.6, HY - 11.6], [HX + 6.0, HY - 7.8], [HX + 5.2, HY - 4.8]], earIn);
    p.line(HX + 4.6, HY - 8.4, HX + 4.8, HY - 11.8, 0.4, earInHi);
    p.line(HX + 7.8, HY - 7.6, HX + 7.2, HY - 12.4, 0.4, GOLD);
    p.line(HX + 2.6, HY - 5.2, HX + 3.0, HY - 11.4, 0.35, GOLD_DK);
    p.set(HX + 4.8, HY - 13.1, '#fff7d6');
    /* 화이트/골드 헤어밴드 + 리본 보우 */
    p.line(HX - 5.8, HY - 5.6, HX + 5.8, HY - 5.8, 1.3, '#ffffff');
    p.line(HX - 5.6, HY - 4.8, HX + 5.6, HY - 5.0, 0.7, GOLD);
    p.poly([[HX - 5.4, HY - 5.8], [HX - 9.4, HY - 8.4], [HX - 8.2, HY - 4.2]], P.accent);
    p.poly([[HX - 5.2, HY - 5.4], [HX - 8.6, HY - 3.0], [HX - 5.8, HY - 3.6]], P.accentLt);
    p.ellipse(HX - 5.2, HY - 5.6, 1.7, 1.7, GOLD); p.set(HX - 5.2, HY - 5.8, GOLD_HI);
  }

  /* ---- 8. 얼굴 ---- */
  const eY = HY + 0.4, eL = HX - 2.4, eR = HX + 2.6, lx = (look || 0) * 0.7;
  if (blink || mood === 'hurt') {
    for (const ex of [eL, eR]) { p.ellipse(ex, eY, 1.7, 1.8, SKIN); p.line(ex - 1.4, eY + 0.3, ex + 1.4, eY + 0.3, 0.55, DARK); }
  } else {
    const eyes = [[eL, 1.3, 2.0], [eR, 1.5, 2.15]];
    for (const [ex, rx, ry] of eyes) {
      p.ellipse(ex, eY, rx + 0.45, ry + 0.35, '#f8f4ee');
      p.ellipse(ex + lx, eY + 0.1, rx, ry, P.eye);
      p.ellipse(ex + lx, eY + 0.4, 0.8, ry * 0.6, '#0a0b10');
      p.set(ex + lx - 0.5, eY - 0.9, '#ffffff');
      p.line(ex - 1.7, eY - 1.7, ex + 1.7, eY - 1.9, 0.5, DARK);
      p.line(ex + (ex === eR ? 1.2 : -1.2), eY - 1.9, ex + (ex === eR ? 2.6 : -2.6), eY - 2.6, 0.4, DARK);
    }
  }
  p.line(eL - 1.8, eY - 3.2, eL + 1.6, eY - 3.8, 0.55, P.hairSh);
  p.line(eR + 2.0, eY - 3.4, eR - 1.6, eY - 4.0, 0.55, P.hairSh);
  p.set(eR + 1.5, eY + 1.6, SKIN_SH);
  if (mood === 'hurt') { p.ellipse(eR - 0.4, HY + 3.7, 1.5, 1.3, '#8a2a3a'); p.rect(eR - 1.4, HY + 3, 2.0, 0.8, '#ffffff'); }
  else if (mood === 'happy') { p.line(HX - 0.4, HY + 3.6, HX + 2.4, HY + 3.1, 0.55, '#7d4f47'); }
  else { p.line(HX - 0.2, HY + 3.6, HX + 2.2, HY + 3.5, 0.5, '#7d4f47'); }
  if (C.scar) { p.line(eR + 1.4, eY + 1.4, eR + 3.4, eY + 3.6, 0.6, '#c98a6a'); }
  if (C.glasses) {
    for (const ex of [eL, eR]) { p.ellipse(ex, eY, 3.0, 3.3, 'rgba(200,240,235,0.20)'); p.curve([[ex - 2.4, eY - 2.2], [ex, eY - 3.1], [ex + 2.4, eY - 2.2]], 0.45, 0.45, GOLD); p.curve([[ex - 2.4, eY + 2.2], [ex, eY + 3.0], [ex + 2.4, eY + 2.2]], 0.45, 0.45, GOLD); }
    p.line(eL + 2.6, eY - 0.6, eR - 2.4, eY - 0.6, 0.5, GOLD);
  }
  if (id === 'mukya') {
    p.curve([[HX - 4.6, HY - 5], [HX - 5.6, HY + 1], [HX - 3.2, HY + 6.6]], 1.7, 0.8, P.hair);
    p.curve([[HX - 5.2, HY - 2], [HX - 5.6, HY + 2], [HX - 4.2, HY + 5.4]], 0.5, 0.4, P.accent);
    p.line(eR + 1.2, eY + 1.6, eR + 3.6, eY + 4.2, 0.55, '#c98a6a');
    p.line(eR + 2.2, eY + 1.5, eR + 4.0, eY + 3.6, 0.4, '#e8b494');
    p.line(HX - 0.8, HY + 3.6, HX + 2.4, HY + 3.6, 0.6, '#7a4a42');
  }
  if (id === 'cheonma' || id === 'hyeolma') { p.poly([[HX, HY - 2.6], [HX + 1.2, HY - 0.8], [HX, HY + 0.8], [HX - 1.2, HY - 0.8]], P.accent); p.set(HX, HY - 0.8, '#ffffff'); }
  if (id === 'hwaryeong') { p.set(eL - 2.6, eY + 2.4, P.accent); p.set(eL - 3.4, eY + 2.0, GOLD); }

  /* ---- 9. 시그니처 무기 (원본 그대로) ---- */
  const wCol = C.swordCol || STEEL, wEdge = C.edge || STEEL_SH;
  const drawBlade = function(x1, y1, x2, y2, w, col, edge){ p.line(x1, y1, x2, y2, w + 0.9, P.deepDk); p.line(x1, y1, x2, y2, w, col); p.line(x1 + (x2 - x1) * 0.2 + 0.5, y1 + (y2 - y1) * 0.2, x2, y2, Math.max(0.4, w * 0.32), edge); };
  const w = C.weapon;
  if (w === 'spear') {
    p.line(29, 70, 52, 9, 1.2, '#0b0f14');
    p.line(30, 69, 52.4, 10, 0.6, P.accent);
    p.poly([[51.4, 10], [56.6, 1], [53.4, 12.6], [50.4, 11.6]], '#e6fff8');
    p.poly([[52, 10.4], [55, 3.4], [52.4, 11.4]], P.accent);
    p.line(48.6, 15.4, 45, 22, 0.9, '#c62f3b'); p.line(49.8, 14.6, 46.6, 20.4, 0.6, '#7f1d2d');
    p.ellipse(29.6, 70, 1.5, 1.5, '#141c24'); p.set(29.6, 70, P.accent);
  } else if (w === 'shuriken') {
    const cx2 = 53, cy2 = 27, pts = [];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; pts.push([cx2 + Math.cos(a) * 5.6, cy2 + Math.sin(a) * 5.6]); const a2 = a + Math.PI / 4; pts.push([cx2 + Math.cos(a2) * 2.3, cy2 + Math.sin(a2) * 2.3]); }
    p.poly(pts, STEEL); p.line(cx2 - 3, cy2 - 3, cx2 + 3, cy2 + 3, 0.5, STEEL_SH); p.ellipse(cx2, cy2, 1.8, 1.8, P.accent); p.set(cx2, cy2, '#ffffff');
    p.poly([[45, 38], [50, 42], [46, 47], [42, 42]], P.accent); p.line(44, 39.4, 47, 43, 0.5, '#ffd0d6');
    p.line(45.4, 42, 48.6, 45, 1.0, '#2a2333');
  } else if (w === 'fan') {
    const fx = 11, fy = 41; const sector = function(r, a0, a1, col){ const pts = [[fx, fy]]; for (let i = 0; i <= 12; i++) { const a = Math.PI * (a0 + (a1 - a0) * i / 12); pts.push([fx + Math.cos(a) * r, fy + Math.sin(a) * r]); } p.poly(pts, col); };
    sector(12.4, 0.86, 1.76, P.deep); sector(11.2, 0.88, 1.74, P.accentLt); sector(8.4, 0.92, 1.7, '#eafff6');
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.95 + 0.74 * i / 5); p.line(fx, fy, fx + Math.cos(a) * 11.4, fy + Math.sin(a) * 11.4, 0.45, P.deep); }
    p.ellipse(fx, fy, 2.0, 2.0, GOLD_DK); p.set(fx, fy, GOLD);
    const tx = 55, ty = 7 + sway;
    p.rect(tx, ty, 4.8, 9.4, '#ffec8f'); p.rect(tx, ty, 4.8, 1.4, '#f0c33e');
    p.set(tx + 1.2, ty + 2.6, '#26332b'); p.set(tx + 2.6, ty + 2.6, '#26332b'); p.set(tx + 1.8, ty + 4.4, '#26332b'); p.set(tx + 2, ty + 6.4, '#c62f3b');
  } else if (w === 'gauntlet') {
    p.ellipse(48.6, 35.6, 4.2, 4.2, GOLD); p.ellipse(47.6, 34.2, 2.2, 1.8, GOLD_HI); p.line(45.2, 37.6, 52, 37.6, 0.8, GOLD_DK); p.set(48.6, 35.6, P.deep);
    for (let i = 0; i < 3; i++) p.set(46.4 + i * 1.8, 31.2, GOLD_DK);
    p.ellipse(15.4, 38.6, 3.4, 3.4, GOLD); p.set(15.4, 38.6, P.deep);
  } else if (w === 'ring') {
    for (let i = 0; i < 3; i++) { const rx = 48 + Math.cos(i * 2.1) * 6.4, ry = 29 + Math.sin(i * 2.1) * 6.4; p.line(rx, ry, rx + Math.cos(i * 2.1 + 1.2) * 4.4, ry + Math.sin(i * 2.1 + 1.2) * 4.4, 1.1, P.accent); p.set(rx + Math.cos(i * 2.1 + 1.2) * 4.6, ry + Math.sin(i * 2.1 + 1.2) * 4.6, '#ffffff'); }
    p.ellipse(48, 29, 2.0, 2.0, P.accent); p.set(48, 29, '#ffffff');
  } else if (w === 'staff') {
    p.line(33, 70, 55, 10, 1.3, '#7c4a2d'); p.line(33.8, 69, 55.4, 11, 0.5, '#c9a86a');
    for (const fy of [52, 42, 31, 20]) { p.line(34.6 + (69 - fy) * 0.36 - 0.8, fy, 34.6 + (69 - fy) * 0.36 + 1.0, fy, 0.6, P.deep); }
    p.ellipse(55.6, 9, 2.0, 2.0, '#5f3a16'); p.set(55.6, 8.4, P.accentLt);
  } else if (w === 'khakkhara') {
    p.line(57, 73, 57, 10, 1.2, '#8a5a2b'); p.line(57.5, 72, 57.5, 11, 0.5, '#c9a86a');
    p.ellipse(57, 7, 3.0, 3.2, GOLD); p.ellipse(57, 7, 1.5, 1.7, P.deep); p.set(54.6, 4.6, GOLD); p.set(59.4, 4.6, GOLD); p.set(57, 2.6, GOLD_HI);
    p.line(52, 38, 55, 37, 0.6, P.deep); p.ellipse(15.4, 38.6, 3.3, 3.3, GOLD); p.set(15.4, 38.6, P.deep);
  } else if (w === 'needles') {
    for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.42; p.line(47, 36, 47 + Math.cos(a) * 10.6, 36 + Math.sin(a) * 10.6, 0.7, STEEL); p.set(47 + Math.cos(a) * 11.4, 36 + Math.sin(a) * 11.4, P.accent); }
    p.ellipse(47, 36, 2.0, 2.0, P.deep); p.set(47, 36, P.accentLt);
    p.ellipse(14.6, 39, 1.8, 2.4, '#34d399'); p.set(14.6, 37.6, '#ffffff');
  } else if (w === 'greatsword' || w === 'dao') {
    if (w === 'dao') {
      p.curve([[38, 47], [51, 34], [57, 10]], 3.0, '#2f3440'); p.curve([[39, 45.6], [50.6, 33], [56.4, 11]], 1.5, '#c8d2e0'); p.curve([[40.6, 43.6], [50.6, 31.6], [55.8, 13]], 0.6, '#ffffff');
      p.line(36, 49, 40.6, 44.4, 1.6, GOLD_DK); p.line(37, 47.6, 32.6, 53, 1.8, '#2a1a0e'); p.curve([[32.6, 53], [30.4, 55], [31.2, 57]], 0.9, 0.6, P.accent);
    } else {
      p.line(39, 47, 56, 8, 3.2, wCol); p.line(40, 45.6, 56.4, 9.4, 1.3, wEdge); p.line(41, 43.6, 55.6, 11.4, 0.6, '#ffffff');
      p.line(36, 50, 41.4, 44.6, 1.6, GOLD); p.line(38.6, 47.4, 33.6, 53, 1.8, '#241631'); p.ellipse(33, 53.8, 1.7, 1.7, P.accent); p.set(33, 53.8, '#ffffff');
      p.set(54.8, 8.6, P.accentLt); p.set(56.8, 12, P.accent); p.set(52, 7, P.accent);
    }
  } else {
    drawBlade(47, 39, 57, 8, 1.9, wCol, wEdge);
    p.line(44.4, 41.6, 50.4, 37.4, 1.5, GOLD); p.line(46.6, 39.6, 43, 44.4, 1.7, P.deepDk); p.ellipse(42.6, 45, 1.8, 1.6, GOLD); p.set(42.6, 45, P.accent);
    p.curve([[42.4, 46], [40.4, 48.6], [41.4, 51.4]], 0.8, 0.6, C.edge || P.accent);
    if (id === 'seolhwa' || id === 'hwaryeong' || id === 'maeseon') { p.set(54, 14, P.accent); p.set(51, 22, GOLD_HI); }
    if (id === 'seollin') { p.set(55, 12, '#ffffff'); p.set(52, 20, '#bae6fd'); }
    if (id === 'cheongheo' && C.orb) { p.ellipse(12, 30, 3.0, 3.0, '#ffffff'); p.ellipse(12, 30, 1.5, 1.5, P.deep); p.set(12, 28.6, P.deep); p.set(12, 31.4, '#ffffff'); }
  }

  /* ---- 10. 표정/마무리 ---- */
  if (mood === 'hurt') {
    for (const ex of [eL, eR]) { p.line(ex - 1.2, eY - 1.2, ex + 1.2, eY + 1.2, 0.6, DARK); p.line(ex - 1.2, eY + 1.2, ex + 1.2, eY - 1.2, 0.6, DARK); }
  }
  p.outline();
}

/* v36 스타일 먹빛 외곽선 + 백금/고유색 림라이트 (72×84 = 64×76 + 4px 패드) */
function v43OutlineRim(base, accentHex){
  const BW = base.width, BH = base.height, PAD = 4, W2 = BW + PAD * 2, H2 = BH + PAD * 2;
  const c = document.createElement('canvas'); c.width = W2; c.height = H2;
  const cx = c.getContext('2d'); cx.imageSmoothingEnabled = false;
  cx.drawImage(base, PAD, PAD);
  try{
    const img = cx.getImageData(0, 0, W2, H2), d = img.data;
    const A = function(x, y){ return (x < 0 || y < 0 || x >= W2 || y >= H2) ? 0 : d[(y * W2 + x) * 4 + 3]; };
    const accL = /^#[0-9a-fA-F]{6}$/.test(accentHex || '') ? accentHex : '#f0cf86';
    const an = parseInt(accL.slice(1), 16), acc = [(an >> 16) & 255, (an >> 8) & 255, an & 255];
    const out = [];
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      const i = (y * W2 + x) * 4;
      if (d[i + 3] > 0) {
        const topEdge = (A(x, y - 1) === 0) || (A(x - 1, y - 1) === 0);
        const leftEdge = (A(x - 1, y) === 0);
        const rightEdge = (A(x + 1, y) === 0) || (A(x + 1, y - 1) === 0);
        const botEdge = (A(x, y + 1) === 0);
        if (topEdge) { d[i] = Math.round(d[i] * 0.60 + 255 * 0.40); d[i + 1] = Math.round(d[i + 1] * 0.60 + 244 * 0.40); d[i + 2] = Math.round(d[i + 2] * 0.60 + 208 * 0.40); }
        else if (leftEdge) { d[i] = Math.round(d[i] * 0.72 + 255 * 0.28); d[i + 1] = Math.round(d[i + 1] * 0.72 + 238 * 0.28); d[i + 2] = Math.round(d[i + 2] * 0.72 + 190 * 0.28); }
        else if (rightEdge) { d[i] = Math.round(d[i] * 0.76 + acc[0] * 0.24); d[i + 1] = Math.round(d[i + 1] * 0.76 + acc[1] * 0.24); d[i + 2] = Math.round(d[i + 2] * 0.76 + acc[2] * 0.24); }
        else if (botEdge) { d[i] = Math.round(d[i] * 0.64); d[i + 1] = Math.round(d[i + 1] * 0.64); d[i + 2] = Math.round(d[i + 2] * 0.64); }
      } else {
        if (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1)) out.push([x, y, i]);
      }
    }
    for (const o of out) { d[o[2]] = 10; d[o[2] + 1] = 7; d[o[2] + 2] = 17; d[o[2] + 3] = 255; }
    for (const o of out) {
      for (const dd of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = o[0] + dd[0], ny = o[1] + dd[1]; if (nx < 0 || ny < 0 || nx >= W2 || ny >= H2) continue;
        const j = (ny * W2 + nx) * 4; if (d[j + 3] !== 0) continue;
        d[j] = 255; d[j + 1] = 228; d[j + 2] = 170; d[j + 3] = 78;
      }
    }
    cx.putImageData(img, 0, 0);
  }catch(e){}
  return c;
}

function v43SkinSprite(hero, sk, frame, blink, mood, look){
  look = look || 0;
  const key = sk.id + '|' + hero.id + '|' + (frame & 3) + (blink ? 'b' : '') + (mood || '') + '|' + look;
  const hit = v43SprCache.get(key); if (hit) return hit;
  let base = null;
  try{ base = pixelSprite('v43px_' + key, 64, 76, function(p){ v43DrawFighter(p, hero, sk, frame, blink, mood, look); }); }catch(e){ return null; }
  if(!base) return null;
  const out = v43OutlineRim(base, sk.fx || hero.accent);
  v43SprCache.set(key, out);
  if(v43SprCache.size > 560){ try{ v43SprCache.delete(v43SprCache.keys().next().value); }catch(e){} }
  return out;
}

/* window.v34HeroSprite 래핑: 스킨 장착 시 전용 스프라이트 */
try{
  const prevHeroSprite43 = window.v34HeroSprite;
  window.v34HeroSprite = function(hero, frame, blink, mood, look){
    try{
      const sk = hero ? v43EquippedSkin(hero.id) : null;
      if(sk){
        const spr = v43SkinSprite(hero, sk, frame || 0, !!blink, mood, look);
        if(spr) return spr;
      }
    }catch(e){}
    return prevHeroSprite43.apply(this, arguments);
  };
}catch(e){}

/* drawPlayer 래핑: 스킨 장착 시 기존 망토/후광을 끄고, 발밑에만 은은한 스킨 오라를 깐다 */
function v43DrawSkinFront(hero, sk){
  if(typeof G === 'undefined' || !G || !G.player) return;
  const TAU = Math.PI * 2; /* v41의 TAU는 IIFE 스코프 — 로컬 정의 */
  try{
    const pl = G.player, t = G.time || 0;
    const SH = Math.max(20, Math.round(98 * ZOOM));
    const x = Math.round(SX(pl.x)), y = Math.round(SY(pl.y));
    const feetY = y + Math.round(26 * ZOOM);
    const z = ZOOM;
    const pal = sk.pal || {};
    const col = sk.fx || pal.accent || '#f0cf86';
    const lt = pal.accentLt || '#ffffff';
    const theme = sk.theme;
    ctx.save();
    /* ---- 발밑에만 깔리는 은은한 스킨 오라: 캐릭터 몸·맨살·수영복 색을 덮지 않는다 ---- */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
    ctx.globalAlpha = 0.13 + 0.05 * pulse;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, feetY + SH * 0.03, SH * 0.38, SH * 0.12, 0, 0, TAU); ctx.fill();
    ctx.restore();
    if (theme === 'swim') {
      /* 발밑 물결 파문 2겹 + 발밑에서만 아주 조금 떠오르는 작은 물방울 2개 */
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const k = ((t * 0.45 + i / 2) % 1);
        const rx = SH * (0.26 + 0.24 * k), ry = SH * (0.085 + 0.075 * k);
        ctx.globalAlpha = (1 - k) * 0.30;
        ctx.strokeStyle = i === 1 ? lt : col;
        ctx.lineWidth = Math.max(1.1, 1.9 * z);
        ctx.beginPath(); ctx.ellipse(x, feetY + SH * 0.03, rx, ry, 0, 0, TAU); ctx.stroke();
      }
      for (let i = 0; i < 2; i++) {
        const ph = (t * 0.5 + i * 0.5) % 1;
        const bx = x + Math.sin(t * 1.7 + i * 2.1) * SH * 0.28;
        const by = feetY + SH * 0.02 - ph * SH * 0.10;
        ctx.globalAlpha = (1 - ph) * 0.34;
        ctx.fillStyle = i ? lt : col;
        ctx.beginPath(); ctx.arc(bx, by, Math.max(1, SH * 0.02 * (1 - ph * 0.4)), 0, TAU); ctx.fill();
      }
      ctx.restore();
    } else if (theme === 'bunny') {
      /* 발밑 은은한 링 + 발밑 좌우 반짝임 2개 (머리·몸을 덮는 후광 없음) */
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.1, 1.9 * z);
      const rr = SH * (0.32 + 0.03 * Math.sin(t * 5));
      ctx.globalAlpha = 0.28;
      ctx.beginPath(); ctx.ellipse(x, feetY + SH * 0.03, rr, rr * 0.28, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = lt; ctx.globalAlpha = 0.18;
      ctx.beginPath(); ctx.ellipse(x, feetY + SH * 0.03, rr * 0.70, rr * 0.19, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < 2; i++) {
        const a = -t * 0.8 + i * Math.PI;
        const sx2 = x + Math.cos(a) * SH * 0.32;
        const sy2 = feetY + SH * 0.01 + Math.sin(a) * SH * 0.07;
        const sz = Math.max(1.5, SH * 0.04 * (0.7 + 0.3 * Math.sin(t * 6 + i)));
        ctx.globalAlpha = 0.38; ctx.fillStyle = i % 2 ? lt : col;
        ctx.beginPath();
        ctx.moveTo(sx2, sy2 - sz); ctx.lineTo(sx2 + sz * 0.3, sy2); ctx.lineTo(sx2, sy2 + sz); ctx.lineTo(sx2 - sz * 0.3, sy2); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx2 - sz, sy2); ctx.lineTo(sx2, sy2 - sz * 0.3); ctx.lineTo(sx2 + sz, sy2); ctx.lineTo(sx2, sy2 + sz * 0.3); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    } else {
      /* shirt: 발밑에만 흐르는 얇은 리본 아크 2줄 + 발밑 별 2개 */
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        const dir = i ? 1 : -1;
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = i ? col : lt;
        ctx.lineWidth = Math.max(1.1, 1.8 * z);
        const rx = SH * 0.38, ry = SH * 0.13;
        const a0 = t * 0.9 * dir + i * Math.PI;
        ctx.beginPath(); ctx.ellipse(x, feetY + SH * 0.03, rx, ry, 0, a0, a0 + 1.2); ctx.stroke();
      }
      for (let i = 0; i < 2; i++) {
        const a = t * 0.7 + i * Math.PI;
        const px = x + Math.cos(a) * SH * 0.34, py = feetY + SH * 0.0 + Math.sin(a) * SH * 0.07;
        const sz = Math.max(1.4, SH * 0.035);
        ctx.globalAlpha = 0.36; ctx.fillStyle = i % 2 ? lt : col;
        ctx.beginPath(); ctx.moveTo(px, py - sz); ctx.lineTo(px + sz * 0.3, py); ctx.lineTo(px, py + sz); ctx.lineTo(px - sz * 0.3, py); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(px - sz, py); ctx.lineTo(px, py - sz * 0.3); ctx.lineTo(px + sz, py); ctx.lineTo(px, py + sz * 0.3); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }catch(e){ try{ ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; }catch(e2){} }
}
try{
  const prevDraw43 = window.drawPlayer;
  if(typeof prevDraw43 === 'function'){
    window.drawPlayer = function(){
      let hero = null, sk = null;
      try{ hero = (typeof G !== 'undefined' && G) ? G.hero : null; sk = hero ? v43EquippedSkin(hero.id) : null; }catch(e){}
      if(sk && hero && HERO_PAL && HERO_PAL[hero.id]){
        const orig = HERO_PAL[hero.id];
        const origAccent = hero.accent;
        const prevNoCape = window.__V43_NO_CAPE, prevAuraK = window.__V43_AURA_K;
        try{
          const sp = sk.pal || {};
          HERO_PAL[hero.id] = Object.assign({}, orig, sp, {
            accent: sk.fx || sp.accent || orig.accent,
            accentLt: sp.accentLt || orig.accentLt
          });
          /* 무기 글로우가 스킨 테마색으로 빛나도록 */
          if(sk.fx) hero.accent = sk.fx;
          /* V4.4: 스킨 착용 시 기존 망토(v36)와 몸통 후광·링(v34)을 끄거나 대폭 줄여 수영복·맨살이 묻히지 않게 */
          window.__V43_NO_CAPE = true;
          window.__V43_AURA_K = 0.26;
          prevDraw43.apply(this, arguments);
        } finally { HERO_PAL[hero.id] = orig; hero.accent = origAccent; window.__V43_NO_CAPE = prevNoCape; window.__V43_AURA_K = prevAuraK; }
        v43DrawSkinFront(hero, sk);
        return;
      }
      return prevDraw43.apply(this, arguments);
    };
  }
}catch(e){}

/* ======================================================================
   8. 보조 UI: 로비 스킨 칩 CSS 는 V43_CSS 에 포함 · 주기 동기화
   ====================================================================== */
setInterval(function(){ try{ v43ApplyPortraits(); }catch(e){} }, 420);
setInterval(function(){ try{ const camp = qs('#v2camp'); if(camp && !camp.classList.contains('hidden')) v43DecorateModeBar(); }catch(e){} }, 700);
setTimeout(function(){ try{ v43ApplyPortraits(); if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v43DecorateModeBar(); }catch(e){} }, 250);

/* ======================================================================
   9. 테스트 훅
   ====================================================================== */
window.__V43 = {
  skins: V43_SKINS,
  pkgs: V43_PKGS,
  state: V43,
  open: function(){
    V43.mode = 'skins';
    try{ window.v22Page('shop'); }catch(e){}
    try{ if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v43RenderSkinShop(); }catch(e){}
  },
  render: v43RenderSkinShop,
  mode: function(m){
    V43.mode = (m === 'skins') ? 'skins' : (m === 'gacha' ? 'gacha' : 'items');
    try{ if(window.v3RenderShop) window.v3RenderShop(); }catch(e){}
  },
  select: function(id){ if(v43SkinById(id)){ V43.sel = id; V43.preview = 'skin'; v43RenderSkinShop(); } },
  buy: function(id){ const sk = v43SkinById(id); if(!sk) return false; V43.sel = sk.id; v43Action({ dataset:{ v43act:'buy', skin:sk.id } }); return V43.owned.indexOf(sk.id) >= 0; },
  equip: function(id){ const sk = v43SkinById(id); if(!sk) return false; V43.sel = sk.id; v43Action({ dataset:{ v43act:'equip', skin:sk.id } }); return v43EquippedSkinId(sk.heroId) === sk.id; },
  reset: function(skinId){ const sk = v43SkinById(skinId); if(!sk) return false; V43.sel = sk.id; v43Action({ dataset:{ v43act:'reset', skin:sk.id } }); return !v43EquippedSkinId(sk.heroId); },
  giveJade: function(n){ V43.jade = Math.max(0, (V43.jade || 0) + (Number(n) || 0)); v43Persist(); if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')){ if(V43.mode === 'skins') v43RenderSkinShop(); else v43DecorateModeBar(); } return V43.jade; },
  giveStones: function(n){ v2.stones = (v2.stones || 0) + (Number(n) || 0); try{ v2Save(); }catch(e){} if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v43RenderSkinShop(); return v2.stones; },
  claimDaily: function(){ v43Action({ dataset:{ v43act:'daily' } }); return V43.dailyDate; },
  claimStarter: function(){ v43Action({ dataset:{ v43act:'starter' } }); return V43.starter; },
  exchange: function(stones){ v43Action({ dataset:{ v43act:'exchange', stones:String(stones || 5) } }); return V43.jade; },
  topup: function(pkgId){ v43Action({ dataset:{ v43act:'topup', pkg:pkgId || 'p1' } }); return V43.jade; },
  togglePreview: function(){ v43Action({ dataset:{ v43act:'pv' } }); return V43.preview; },
  skinOf: function(heroId){ return v43EquippedSkinId(heroId); },
  equippedMap: function(){ return Object.assign({}, V43.equipped); },
  chibiCacheSize: function(){ try{ return Object.keys(chibiUrlCache).length; }catch(e){ return -1; } },
  heroImg: function(heroId){ const h = v43HeroById(heroId); return h ? v43HeroImg(h) : null; },
  heroThumb: function(heroId){ const h = v43HeroById(heroId); return h ? v43HeroThumb(h) : null; },
  /* V4.4: 장비(페이퍼돌) 탭 등에서 스킨 상점 렌더 없이 즉시 장착/해제하기 위한 원시 API */
  skinById: v43SkinById,
  equippedSkinObj: function(heroId){ return v43EquippedSkin(heroId); },
  skinsFor: function(heroId){ return V43_SKINS.filter(function(s){ return s.heroId === heroId; }); },
  themeColor: V43_THEME_COLOR,
  themeIcon: V43_THEME_ICON,
  equipRaw: function(id){ const sk = v43SkinById(id); if(!sk) return false; if(V43.owned.indexOf(sk.id) < 0) return false; V43.sel = sk.id; const ok = v43SetSkin(sk); if(ok){ try{ v43RefreshAll(); }catch(e){} } return ok; },
  resetRaw: function(heroId){ if(!heroId) return false; const ok = v43ResetSkin(heroId); if(ok){ try{ v43RefreshAll(); }catch(e){} } return ok; },
  openShopFor: function(skinId){
    const sk = skinId ? v43SkinById(skinId) : null;
    if(sk){ V43.sel = sk.id; V43.preview = 'skin'; }
    V43.mode = 'skins'; V43.msg = '';
    try{ window.v22Page('shop'); }catch(e){}
    try{ if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v43RenderSkinShop(); }catch(e){}
  },
  apply: v43ApplyPortraits,
  refresh: v43RefreshAll,
  persist: v43Persist,
  spriteDataUrl: function(heroId, frame, mood){
    const h = v43HeroById(heroId); const sk = v43EquippedSkin(heroId);
    if(!h) return null;
    try{
      const spr = sk ? v43SkinSprite(h, sk, frame || 0, false, mood || null, 0) : window.v34HeroSprite(h, frame || 0, false, mood || null, 0);
      return spr ? spr.toDataURL() : null;
    }catch(e){ return null; }
  },
  portraitSnapshot: function(){
    const sel = HEROES[selectedHero];
    const srcOf = function(s){ const e = qs(s); return e ? (e.getAttribute('src') || '') : null; };
    return {
      selectedHero: sel.id,
      heroIndex: selectedHero,
      v2SelectedHero: (typeof v2 !== 'undefined' && v2) ? HEROES[v2.selectedHero] && HEROES[v2.selectedHero].id : null,
      equipped: v43EquippedSkinId(sel.id),
      lobby: srcOf('#v35heroImg'), badge: srcOf('#v35badgeImg'), detail: srcOf('#detail .v23detailimg'),
      doll: srcOf('#v41dollChar img'), dollBg: (function(){ const d = qs('#v41dollChar'); return d ? d.style.getPropertyValue('--heroimg') : null; })(),
      hud: srcOf('#portrait'), result: srcOf('#resultimg'),
      cards: qsa('#herocards .herocard').map(function(c){ const im = c.querySelector('.v23portraitimg'); return { hero:Number(c.dataset.hero), src:im ? (im.getAttribute('src') || '') : null, skinned:c.classList.contains('v43skinned') }; }),
      lobbyChip: (function(){ const c = qs('.v43lobbyChip'); return c ? c.textContent : null; })()
    };
  },
  shopSnapshot: function(){
    const cards = qsa('.v43card').map(function(c){ return { skin:c.dataset.skin, on:c.classList.contains('on') }; });
    return { mode:V43.mode, jade:V43.jade, owned:V43.owned.slice(), sel:V43.sel, filter:V43.filter,
      cards:cards, tabs:qsa('.v41mTab').map(function(b){ return { mode:b.dataset.mode, on:b.classList.contains('on'), text:b.textContent.trim() }; }),
      jadeText: (function(){ const j = qs('#v43jade'); return j ? j.textContent : null; })(),
      previewImg: (function(){ const i = qs('#v43previewImg'); return i ? (i.getAttribute('src') || '') : null; })(),
      notice: (function(){ const n = qs('.v43notice'); return n ? n.textContent : null; })(),
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  }
};
})();
