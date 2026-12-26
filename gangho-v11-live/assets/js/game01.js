
/* ======================================================================
   환생했더니 무림에 떨어졌다 V4.0 — 강호의 길 (전면 개편 레이어)
   보물상자 룰렛 · 연격 피버 · 경공 대시(i-frame) · 보스 경보/장판 ·
   장비 세트효과/분해 · 전투력(CP) · 강호 임무 · 실사 월드맵 · 타이틀 키아트
   ====================================================================== */
(function(){
'use strict';
const qs=(s,r)=>(r||document).querySelector(s);
const qsa=(s,r)=>Array.from((r||document).querySelectorAll(s));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const CSS=`
/* ---------- V4.0 타이틀 키아트 ---------- */
.screen:has(#step0:not(.hidden)){
  background:
    radial-gradient(ellipse 62% 80% at 78% 50%, rgba(4,7,11,.82), rgba(4,7,11,.18) 62%, transparent 80%),
    linear-gradient(90deg, rgba(3,5,9,.15) 0%, rgba(3,5,9,.35) 46%, rgba(3,5,9,.86) 72%, rgba(3,5,9,.96) 100%),
    linear-gradient(180deg, rgba(3,5,9,.35), rgba(3,5,9,.08) 30%, rgba(3,5,9,.72) 100%),
    url("assets/title-battle.webp") 62% 38% / cover no-repeat #04060a!important;
}
#step0 .hero-strip{ display:none!important; }
#step0 .title h1, #step0 h1{ letter-spacing:.02em; text-shadow:0 4px 18px #000,0 0 42px rgba(255,214,130,.28)!important; }
#v3titleBadge{ color:#ffe6ae!important; letter-spacing:.24em!important; text-shadow:0 2px 8px #000!important; }
#gamestartbtn{ box-shadow:0 10px 38px rgba(0,0,0,.7),0 0 0 1px rgba(255,226,170,.35),0 0 34px rgba(220,60,50,.35)!important; }

/* ---------- V4.0 대기실 헤더 ---------- */
#v35viewToggle{ display:none!important; }
.v4cp{ display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px;
  border:1px solid rgba(255,190,110,.5); background:linear-gradient(180deg,rgba(58,38,18,.92),rgba(24,16,10,.92));
  color:#ffd9a0; font:800 11px/1 "Noto Sans KR",sans-serif; white-space:nowrap; box-shadow:0 0 12px rgba(255,170,80,.18) inset; }
.v4cp b{ color:#fff3d0; font-weight:900; }
.v4cp i{ font-style:normal; color:#ff8a5c; font-size:10px; }
#v4questBtn{ display:inline-flex; align-items:center; gap:4px; height:30px; padding:0 9px; cursor:pointer;
  border-radius:7px; border:1px solid rgba(200,164,93,.45); background:rgba(22,16,14,.86); color:#ffe4bb;
  font:800 11px/1 "Noto Sans KR",sans-serif; position:relative; }
#v4questBtn:hover{ border-color:#ffe2aa; color:#fff; }
#v4questBtn .dot{ position:absolute; top:-3px; right:-3px; width:9px; height:9px; border-radius:50%; background:#ff5a4a; box-shadow:0 0 8px #ff5a4a; display:none; }
#v4questBtn.ready .dot{ display:block; }
@media (max-height:520px){
  .v4cp{ padding:2px 6px; font-size:9px; }
  #v4questBtn{ height:26px; padding:0 6px; font-size:9.5px; }
  .v35brand{ display:none!important; }
}

/* ---------- V4.0 실사 월드맵 ---------- */
#v35mapPane #v34world{ background:linear-gradient(125deg,#14252444,#070e1699), #0a0c0e!important; }
#v35mapPane #v34terrain{ display:none!important; }
#v35mapPane #v34world::after{ content:""; position:absolute; inset:0; pointer-events:none; z-index:2;
  background:
    radial-gradient(ellipse 78% 70% at 50% 52%, transparent 46%, rgba(3,6,9,.78) 100%),
    linear-gradient(180deg, rgba(4,7,10,.62) 0%, rgba(4,7,10,.12) 14%, transparent 30%, transparent 74%, rgba(4,7,10,.66) 100%); }
#v4mapOverlay{ position:absolute; inset:0; width:2200px; height:1100px; pointer-events:none; z-index:1; }
#v34nodes{ z-index:3!important; }
#v35mapHost .v34node{ background:radial-gradient(circle at 34% 28%, #4a3620, #16100a 72%)!important; border:2px solid #c8a45d!important;
  color:#ffe9b0!important; box-shadow:0 3px 10px rgba(0,0,0,.85), 0 0 0 2px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,235,180,.25)!important;
  text-shadow:0 1px 2px #000!important; }
#v35mapHost .v34node.cleared{ background:radial-gradient(circle at 34% 28%, #1f5a49, #081b16 72%)!important; border-color:#5eead4!important; color:#e6fff7!important; box-shadow:0 3px 10px rgba(0,0,0,.8), 0 0 14px rgba(94,234,212,.45)!important; }
#v35mapHost .v34node.frontier{ border-color:#ffe9b0!important; box-shadow:0 0 0 3px rgba(255,225,150,.32), 0 0 24px rgba(255,200,90,.9)!important; animation:v4front 1.5s ease-in-out infinite!important; }
#v35mapHost .v34node.sel{ outline:2px solid #fff7dc; outline-offset:2px; }
#v35mapHost .v34node.locked{ filter:grayscale(.85) brightness(.48)!important; box-shadow:0 2px 6px #0009!important; }
@keyframes v4front{ 50%{ box-shadow:0 0 0 5px rgba(255,225,150,.12), 0 0 30px rgba(255,210,110,1); } }
#v35mapHost .v34node.boss::after{ content:""; position:absolute; inset:-6px; border-radius:50%; border:1px solid rgba(255,120,90,.6); pointer-events:none; }
#v34pills button{ backdrop-filter:blur(3px); background:rgba(12,10,9,.72)!important; }
#v34pills button.on{ background:linear-gradient(180deg,#9af0d8,#2fb89a)!important; color:#062018!important; border-color:#e6fff8!important; box-shadow:0 0 16px rgba(94,234,212,.55)!important; } #v34pills button.on i{ color:#062018!important; }
#v34legend{ text-shadow:0 1px 3px #000,0 0 8px #000; }
#v34selchip{ text-shadow:0 1px 3px #000; }
/* 대기실 협객 쇼케이스 — 금빛 무대 프레임 */
#v35heroStage{ box-shadow:inset 0 0 0 1px rgba(231,200,126,.38), inset 0 0 70px rgba(0,0,0,.72), 0 12px 38px rgba(0,0,0,.6); }
#v35heroStage::before{ background:radial-gradient(ellipse 62% 46% at 50% 30%, rgba(255,214,140,.26), transparent 72%)!important; }
#v35heroStage .v35stageCyc{ background:rgba(12,9,8,.72); backdrop-filter:blur(2px); }
@media (max-height:520px){
  #v35mapHost .v34node{ border-width:1.5px!important; }
  #v34pills button{ backdrop-filter:none; }
}

/* ---------- V4.0 전투 HUD: 연격 피버 · 경공 버튼 ---------- */
#v4fever{ position:absolute; right:16px; top:calc(32% + 92px); width:132px; pointer-events:none; z-index:30; opacity:0; transition:opacity .2s; text-align:right; }
#v4fever.on{ opacity:1; }
#v4fever .lb{ font:900 10px/1 "Noto Sans KR",sans-serif; letter-spacing:.16em; color:#ffe3a6; text-shadow:0 1px 3px #000; margin-bottom:3px; }
#v4fever .bar{ height:7px; border-radius:4px; background:rgba(10,8,8,.72); border:1px solid rgba(255,200,110,.45); overflow:hidden; box-shadow:0 1px 5px #000; }
#v4fever .bar i{ display:block; height:100%; width:0%; background:linear-gradient(90deg,#ff8a3c,#ffd166,#fff2c0); box-shadow:0 0 10px #ffb040; transition:width .12s linear; }
#v4fever.max .lb{ color:#fff; text-shadow:0 0 10px #ffb040,0 1px 3px #000; }
#v4fever.max .bar i{ background:linear-gradient(90deg,#ffd166,#fff7d6,#ffd166); animation:v4feverGlow .5s ease-in-out infinite alternate; }
@keyframes v4feverGlow{ from{ filter:brightness(1); } to{ filter:brightness(1.35); } }
#v4feverVig{ position:absolute; inset:0; pointer-events:none; z-index:12; opacity:0; transition:opacity .25s;
  background:radial-gradient(ellipse 75% 70% at 50% 50%, transparent 58%, rgba(255,176,64,.34) 100%); mix-blend-mode:screen; }
#v4feverVig.on{ opacity:1; }
#v4dash{ position:absolute; right:22px; bottom:22px; width:64px; height:64px; z-index:40; display:none; cursor:pointer;
  border-radius:50%; border:2px solid rgba(231,200,126,.75); background:radial-gradient(circle at 40% 32%, rgba(42,32,22,.92), rgba(10,8,8,.94));
  color:#ffe9b0; font:900 12px/1 "Noto Sans KR",sans-serif; letter-spacing:.03em; box-shadow:0 4px 16px #000c; touch-action:none; user-select:none; -webkit-user-select:none; }
#v4dash::before{ content:""; position:absolute; inset:-4px; border-radius:50%;
  background:conic-gradient(#ffd166 calc(var(--p,1)*360deg), rgba(255,255,255,.1) 0); -webkit-mask:radial-gradient(circle, transparent 58%, #000 60%); mask:radial-gradient(circle, transparent 58%, #000 60%); opacity:.95; }
#v4dash:active{ transform:scale(.94); }
#v4dash.ready{ box-shadow:0 0 18px rgba(255,200,100,.55), 0 4px 16px #000c; }
@media (pointer:coarse), (max-width:960px){ body.v4playing #v4dash{ display:flex; align-items:center; justify-content:center; } }
@media (max-height:520px){ #v4fever{ right:8px; top:calc(26% + 68px); width:98px; } #v4dash{ width:52px; height:52px; right:12px; bottom:12px; font-size:10px; } }

/* ---------- V4.0 보스 경보 배너 ---------- */
#v4bossWarn{ position:fixed; left:50%; top:12%; transform:translate(-50%,-24px) scale(.94); z-index:90; pointer-events:none; opacity:0;
  padding:10px 34px 11px; border-radius:4px; text-align:center; transition:opacity .22s, transform .28s cubic-bezier(.2,.9,.3,1.3);
  background:linear-gradient(90deg, transparent, rgba(70,8,10,.94) 14%, rgba(110,12,14,.96) 50%, rgba(70,8,10,.94) 86%, transparent);
  border-top:1px solid rgba(255,150,120,.7); border-bottom:1px solid rgba(255,150,120,.7); }
#v4bossWarn.on{ opacity:1; transform:translate(-50%,0) scale(1); }
#v4bossWarn b{ display:block; font:900 20px/1.1 "Noto Serif KR",serif; color:#ffe6d6; letter-spacing:.12em; text-shadow:0 0 18px rgba(255,80,60,.9),0 2px 4px #000; }
#v4bossWarn small{ display:block; margin-top:3px; font:700 11px/1 "Noto Sans KR",sans-serif; color:#ffb4a4; letter-spacing:.14em; }
@media (max-height:520px){ #v4bossWarn{ top:8%; padding:6px 22px 7px; } #v4bossWarn b{ font-size:15px; } #v4bossWarn small{ font-size:9px; } }

/* ---------- V4.0 보물상자 팝업 ---------- */
#v4chest{ position:fixed; inset:0; z-index:120; display:flex; align-items:center; justify-content:center; background:rgba(3,3,6,.62); backdrop-filter:blur(2px); }
#v4chest.hidden{ display:none; }
#v4chest .box{ position:relative; width:min(92vw,470px); padding:20px 22px 16px; border-radius:14px; text-align:center; overflow:hidden;
  background:radial-gradient(ellipse 90% 70% at 50% 0%, rgba(255,196,90,.24), transparent 62%), linear-gradient(180deg,#1b140d,#0b0807 82%);
  border:1px solid rgba(255,214,140,.65); box-shadow:0 0 0 1px #000, 0 22px 70px #000e, 0 0 60px rgba(255,170,60,.28);
  animation:v4cIn .28s cubic-bezier(.2,1.1,.3,1.15) both; }
@keyframes v4cIn{ from{ transform:scale(.82) translateY(14px); opacity:0; } }
#v4chest .rays{ position:absolute; left:50%; top:-40%; width:180%; aspect-ratio:1; translate:-50% 0; pointer-events:none; opacity:.55;
  background:repeating-conic-gradient(from 0deg, rgba(255,214,130,.5) 0 6deg, transparent 6deg 20deg); -webkit-mask:radial-gradient(circle, #000 0 34%, transparent 68%); mask:radial-gradient(circle, #000 0 34%, transparent 68%); animation:v4spin 18s linear infinite; }
@keyframes v4spin{ to{ rotate:360deg; } }
#v4chest .tag{ position:relative; display:inline-block; font:900 10px/1 "Noto Serif KR",serif; letter-spacing:.34em; color:#1a1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); padding:4px 12px 4px 15px; border-radius:999px; }
#v4chest h3{ position:relative; margin:8px 0 2px; font:900 clamp(20px,3.4vw,28px)/1.15 "Noto Serif KR",serif; color:#fff2d4; text-shadow:0 0 22px rgba(255,170,60,.65),0 2px 6px #000; }
#v4chest .sub{ position:relative; font-size:11px; color:#d8bf96; letter-spacing:.06em; margin-bottom:11px; }
#v4cList{ position:relative; display:flex; flex-direction:column; gap:7px; margin:6px 0 12px; }
.v4crow{ display:flex; align-items:center; gap:10px; padding:8px 11px; border-radius:9px; text-align:left;
  background:linear-gradient(90deg, rgba(50,34,16,.82), rgba(18,12,8,.82)); border:1px solid rgba(255,210,130,.35);
  animation:v4cRow .34s cubic-bezier(.2,.9,.3,1.2) both; }
@keyframes v4cRow{ from{ opacity:0; transform:translateX(-16px) scale(.96); } }
.v4crow i{ width:38px; height:38px; flex:none; display:grid; place-items:center; border-radius:9px; font-style:normal;
  background:radial-gradient(circle at 35% 30%, #ffe9b0, #9a6a24 70%); color:#1a1005; font:900 15px/1 "Noto Serif KR",serif; box-shadow:0 0 14px rgba(255,190,90,.55); }
.v4crow.r2 i{ background:radial-gradient(circle at 35% 30%, #ffd6f4, #a2348e 70%); box-shadow:0 0 14px rgba(255,120,220,.6); }
.v4crow.r3 i{ background:radial-gradient(circle at 35% 30%, #c8f0ff, #2b6c9e 70%); box-shadow:0 0 14px rgba(110,200,255,.6); }
.v4crow b{ display:block; font:900 14px/1.2 "Noto Serif KR",serif; color:#fff2d8; }
.v4crow small{ display:block; font-size:10.5px; color:#d3b98f; margin-top:1px; }
#v4cOk{ position:relative; width:100%; min-height:40px; border:0; cursor:pointer; border-radius:8px; color:#1a1204;
  background:linear-gradient(180deg,#ffe9b0,#d4a94d); font:900 15px/1 "Noto Sans KR",sans-serif; letter-spacing:.1em; box-shadow:0 4px 18px rgba(0,0,0,.6),0 0 20px rgba(255,200,110,.4); }
#v4cOk:active{ transform:scale(.98); }
@media (max-height:520px){
  #v4chest .box{ padding:12px 16px 10px; width:min(88vw,420px); }
  #v4chest h3{ font-size:18px; margin:4px 0 0; } #v4chest .sub{ display:none; }
  #v4cList{ margin:4px 0 8px; gap:4px; } .v4crow{ padding:5px 8px; } .v4crow i{ width:28px; height:28px; font-size:12px; }
  .v4crow b{ font-size:12px; } .v4crow small{ font-size:9px; } #v4cOk{ min-height:32px; font-size:13px; }
}

/* ---------- V4.0 병기점: 세트효과 · 분해 ---------- */
#v4shopExtra{ margin:10px 0 0; display:grid; gap:10px; grid-template-columns:1fr 1fr; }
#v4shopExtra .v4sbox{ border:1px solid rgba(200,164,93,.35); border-radius:10px; background:linear-gradient(180deg,rgba(20,15,11,.9),rgba(9,8,8,.92)); padding:9px 11px; min-width:0; }
#v4shopExtra h4{ margin:0 0 6px; font:900 13px/1.2 "Noto Serif KR",serif; color:#ffe6b8; display:flex; align-items:center; gap:6px; }
#v4shopExtra h4 small{ font:700 9.5px/1 "Noto Sans KR",sans-serif; color:#c9b08a; letter-spacing:.04em; }
.v4setRow{ display:flex; align-items:center; gap:7px; padding:4px 0; border-top:1px dashed rgba(200,164,93,.16); font-size:11px; color:#e3cfae; }
.v4setRow:first-of-type{ border-top:0; }
.v4setRow .cnt{ min-width:42px; font-weight:900; color:#ffd98c; }
.v4setRow .st{ flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.v4setRow .on{ color:#7df0d0; font-weight:800; }
.v4disRow{ display:flex; align-items:center; gap:6px; padding:4px 0; border-top:1px dashed rgba(200,164,93,.16); font-size:11px; }
.v4disRow:first-of-type{ border-top:0; }
.v4disRow .nm{ flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#f0dfc2; }
.v4disRow .nm em{ font-style:normal; font-weight:900; margin-right:4px; }
.v4disRow button{ flex:none; border:1px solid rgba(255,170,120,.5); background:rgba(52,22,16,.8); color:#ffd9c2; font:800 10px/1 "Noto Sans KR",sans-serif; padding:4px 8px; border-radius:6px; cursor:pointer; }
.v4disRow button:hover{ border-color:#ffcfaa; color:#fff; }
.v4shopEmpty{ font-size:10.5px; color:#9c8c78; padding:4px 0; }
@media (max-width:760px), (max-height:520px){ #v4shopExtra{ grid-template-columns:1fr; } }

/* ---------- V4.0 강호 임무 패널 ---------- */
#v4quest{ position:fixed; inset:0; z-index:110; display:flex; align-items:center; justify-content:center; background:rgba(3,3,6,.66); backdrop-filter:blur(2px); }
#v4quest.hidden{ display:none; }
#v4quest .box{ width:min(94vw,520px); max-height:88dvh; overflow:auto; border-radius:14px; padding:14px 16px 14px;
  background:radial-gradient(ellipse 90% 60% at 50% 0%, rgba(255,200,110,.14), transparent 60%), linear-gradient(180deg,#17120e,#0a0808 85%);
  border:1px solid rgba(231,200,126,.5); box-shadow:0 22px 70px #000e; }
#v4quest h3{ margin:0 0 2px; font:900 20px/1.2 "Noto Serif KR",serif; color:#fff0d0; }
#v4quest .qsub{ font-size:10.5px; color:#c9b08a; margin-bottom:9px; }
.v4qrow{ display:flex; align-items:center; gap:10px; padding:8px 9px; border-radius:9px; background:rgba(28,21,14,.72); border:1px solid rgba(200,164,93,.24); margin-bottom:6px; }
.v4qrow .qinfo{ flex:1; min-width:0; }
.v4qrow .qinfo b{ display:block; font:900 13px/1.25 "Noto Serif KR",serif; color:#fbe9c9; }
.v4qrow .qinfo small{ display:block; font-size:10px; color:#c8b28c; margin-top:1px; }
.v4qrow .qbar{ height:4px; border-radius:2px; background:rgba(255,255,255,.09); margin-top:4px; overflow:hidden; }
.v4qrow .qbar i{ display:block; height:100%; background:linear-gradient(90deg,#c8a45d,#ffe9b0); }
.v4qrow .qrew{ flex:none; font-size:10px; color:#ffd98c; text-align:right; white-space:nowrap; }
.v4qrow button{ flex:none; border:0; border-radius:7px; padding:7px 10px; cursor:pointer; font:900 11px/1 "Noto Sans KR",sans-serif; color:#1a1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); box-shadow:0 0 14px rgba(255,200,110,.35); }
.v4qrow button:disabled{ background:#2a2620; color:#7c7468; box-shadow:none; cursor:default; }
.v4qrow.done{ opacity:.72; }
#v4qClose{ width:100%; margin-top:4px; min-height:36px; border-radius:8px; border:1px solid rgba(200,164,93,.45); background:rgba(24,18,14,.9); color:#ffe4bb; font:800 12px/1 "Noto Sans KR",sans-serif; cursor:pointer; }
@media (max-height:520px){ #v4quest .box{ padding:10px 12px; } .v4qrow{ padding:5px 7px; margin-bottom:4px; } #v4quest h3{ font-size:16px; } }
`;

try{ document.head.insertAdjacentHTML('beforeend','<style id="v4style">'+CSS+'</style>'); }catch(e){}

/* ---------- V4 상태 ---------- */
const META_KEY='gangho-v4-meta-v1';
function loadMeta(){
  try{ const m=JSON.parse(localStorage.getItem(META_KEY)||'{}');
    return { kills:+m.kills||0, chests:+m.chests||0, salvages:+m.salvages||0, claimed:(m.claimed&&typeof m.claimed==='object')?m.claimed:{}, chestsOpenedAt:0 };
  }catch(e){ return { kills:0, chests:0, salvages:0, claimed:{} }; }
}
let meta=loadMeta();
function saveMeta(){ try{ localStorage.setItem(META_KEY, JSON.stringify(meta)); }catch(e){} }

const V4={ runG:null, feverT:0, feverMax:0, lastCombo:0, tele:[], teleT:0, after:[], lastNow:0, chestHoldT:0, bossSeen:null, warnUntil:0, feverShown:false };

/* ---------- 유틸 ---------- */
function v4Hero(){ try{ return HEROES[selectedHero]; }catch(e){ return null; } }
function v4GearScore(g){ return g ? (g.rarity+1)*45 + (g.lvl||0)*14 + (g.stage||1)*2 : 0; }
function v4SetState(){
  const out={counts:[0,0,0,0], best:0, bestR:0};
  try{ v2Loadout().forEach(g=>{ if(g){ const r=clamp(g.rarity|0,0,3); out.counts[r]++; if(out.counts[r]>out.best){ out.best=out.counts[r]; out.bestR=r; } } }); }catch(e){}
  return out;
}
function v4CP(){
  const h=v4Hero(); if(!h) return 0;
  let cp=Math.round(h.hp*0.9 + h.dmg*260 + h.speed*0.7 + h.crit*420);
  try{
    const st=(typeof v35HeroState==='function')?v35HeroState(h.id):null;
    if(st) cp+= (st.rank||0)*85 + (st.train||0)*4;
    v2Loadout().forEach(g=>{ if(!g) return; cp+=v4GearScore(g)*6; });
    const ss=v4SetState();
    if(ss.best>=2) cp+=110; if(ss.best>=4) cp+=260; if(ss.best>=6) cp+=520;
  }catch(e){}
  return Math.round(cp);
}
function v4RecCP(st){ return Math.round(360 + (st||1)*62 + Math.floor((st||1)/10)*90); }

/* ---------- 전투력 · 임무 버튼 마운트 ---------- */
function v4MountHeader(){
  const left=qs('#v35headLeft'); if(left&&!qs('#v4cp')){
    const el=document.createElement('span'); el.id='v4cp'; el.className='v4cp'; el.title='현재 협객의 전투력';
    el.innerHTML='전투력 <b>0</b>'; left.appendChild(el);
  }
  const right=qs('#v35headRight');
  if(right&&!qs('#v4questBtn')){
    const b=document.createElement('button'); b.id='v4questBtn'; b.type='button';
    b.innerHTML='<span>江 湖 任 務</span><span class="dot"></span>';
    b.addEventListener('click',()=>{ openQuests(); });
    const first=right.firstChild; right.insertBefore(b, first);
  }
  v4UpdateCP();
}
function v4UpdateCP(){
  const el=qs('#v4cp b'); if(el) el.textContent=v4CP().toLocaleString();
  const b=qs('#v4questBtn'); if(b) b.classList.toggle('ready', v4QuestList().some(q=>q.can));
  const dash=qs('#v4dash'); const cp=qs('#v4cp');
  if(dash) dash.style.display='';
}
function v4QuestList(){
  let clears=0; try{ clears=clearedStages.size; }catch(e){}
  const d=[
    {id:'kills1', name:'첫 토벌 — 100명 처치', desc:'적 100명을 토벌하라', cur:meta.kills, need:100, rs:320, rt:0},
    {id:'kills2', name:'강호의 이름 — 500명 처벌', desc:'적 500명을 토벌하라', cur:meta.kills, need:500, rs:800, rt:1},
    {id:'chest1', name:'보물 사냥꾼 — 상자 3회', desc:'보물상자를 3번 개방하라', cur:meta.chests, need:3, rs:450, rt:1},
    {id:'dis1', name:'병기 대장장이 — 분해 3회', desc:'장비를 3번 분해하라', cur:meta.salvages, need:3, rs:0, rt:2},
    {id:'clear1', name:'강호 정복 — 스테이지 3개', desc:'서로 다른 스테이지를 3개 클리어하라', cur:clears, need:3, rs:600, rt:2},
  ];
  return d.map(q=>({...q, claimed:!!meta.claimed[q.id], can:!meta.claimed[q.id]&&q.cur>=q.need}));
}
function openQuests(){
  let el=qs('#v4quest');
  if(!el){ el=document.createElement('div'); el.id='v4quest'; document.body.appendChild(el); }
  const rows=v4QuestList().map(q=>{
    const pct=Math.min(100,Math.round(q.cur/q.need*100));
    const rw=[q.rs?('은전 '+q.rs.toLocaleString()):'', q.rt?('영석 '+q.rt):''].filter(Boolean).join(' · ');
    const btn=q.claimed?'완료':q.can?'수령':'진행 중';
    return '<div class="v4qrow'+(q.claimed?' done':'')+'"><div class="qinfo"><b>'+q.name+'</b><small>'+q.desc+' · '+Math.min(q.cur,q.need).toLocaleString()+' / '+q.need.toLocaleString()+'</small><div class="qbar"><i style="width:'+pct+'%"></i></div></div><span class="qrew">'+rw+'</span><button type="button" data-v4q="'+q.id+'" '+(q.can?'':'disabled')+'>'+btn+'</button></div>';
  }).join('');
  el.innerHTML='<div class="box" role="dialog" aria-label="강호 임무"><h3>江 湖 任 務</h3><div class="qsub">무공과 장비를 갈고닦으면 보상이 기다린다</div>'+rows+'<button type="button" id="v4qClose">닫기</button></div>';
  el.classList.remove('hidden');
  el.onclick=e=>{
    if(e.target===el||e.target.id==='v4qClose'){ el.classList.add('hidden'); return; }
    const b=e.target.closest('button[data-v4q]'); if(!b||b.disabled) return;
    const q=v4QuestList().find(x=>x.id===b.dataset.v4q); if(!q||!q.can) return;
    try{ if(q.rs) v2.silver=(v2.silver||0)+q.rs; if(q.rt) v2.stones=(v2.stones||0)+q.rt; v2Save(); if(window.v22Wallet) window.v22Wallet(); }catch(err){}
    meta.claimed[q.id]=true; saveMeta();
    try{ AudioSys.tone(1046,0.14,'triangle',0.07,1568,true); }catch(err){}
    openQuests();
  };
  v4UpdateCP();
}

/* ---------- 장비 세트효과 · 분해 ---------- */
w4WrapShop();
function w4WrapShop(){
  if(typeof window.v3RenderShop!=='function') return;
  const prev=window.v3RenderShop;
  window.v3RenderShop=function(){
    const r=prev.apply(this,arguments);
    try{ v4DecorateShop(); }catch(e){}
    return r;
  };
}
function v4DecorateShop(){
  const body=qs('#v2body'); if(!body||!qs('#v2camp')) return;
  let ex=qs('#v4shopExtra'); if(ex) ex.remove();
  const ss=v4SetState(); const load=[]; try{ v2Loadout().forEach(g=>load.push(g)); }catch(e){}
  const setNames=['일반','희귀','전설','신화'];
  let rows='';
  for(let r=3;r>=0;r--){
    const c=ss.counts[r];
    rows+='<div class="v4setRow"><span class="cnt">'+setNames[r]+' '+c+'/6</span><span class="st">'+(c>=2?'<span class="on">2세트 공격+6%</span>':'2세트 공격+6%')+' · '+(c>=4?'<span class="on">4세트 체력+12%</span>':'4세트 체력+12%')+' · '+(c>=6?'<span class="on">6세트 공속+10%</span>':'6세트 공속+10%')+'</span></div>';
  }
  const owned=(v2.gear||[]).filter(g=>{
    try{ if(v2.slots&&v2.slots.includes(g.id)) return false; if(window.v35GearOwner&&window.v35GearOwner(g.id)) return false; }catch(e){}
    return true;
  }).sort((a,b)=>b.rarity-a.rarity||b.lvl-a.lvl);
  let dis='';
  if(!owned.length) dis='<div class="v4shopEmpty">분해할 여분 장비가 없다. 전투에서 장비를 획득하라.</div>';
  else owned.slice(0,8).forEach(g=>{
    const nm=(typeof v2GearName==='function')?v2GearName(g):('장비 '+g.id);
    const sv=v4SalvageValue(g);
    dis+='<div class="v4disRow"><span class="nm"><em style="color:'+((typeof V2COLORS!=='undefined'&&V2COLORS[g.rarity])||'#c8a45d')+'">'+(typeof V2GRADE!=='undefined'?V2GRADE[g.rarity]:setNames[g.rarity])+'</em>'+nm+' +'+(g.lvl||0)+'</span><span style="color:#ffd98c;flex:none">은전 '+sv.silver.toLocaleString()+(sv.stones?' · 영석 '+sv.stones:'')+'</span><button type="button" data-v4dis="'+g.id+'">분해</button></div>';
  });
  if(owned.length>8) dis+='<div class="v4shopEmpty">외 '+(owned.length-8)+'개 더</div>';
  const html='<div id="v4shopExtra"><div class="v4sbox"><h4>세트 효과 <small>같은 등급 2 · 4 · 6</small></h4>'+rows+'</div><div class="v4sbox"><h4>여분 장비 분해 <small>은전 · 영석 환원</small></h4>'+dis+'</div></div>';
  const wrap=qs('.v3shopWrap',body)||body;
  wrap.insertAdjacentHTML('afterend', html);
}
function v4SalvageValue(g){
  if(!g) return {silver:0,stones:0};
  const silver=Math.round((26 + (g.rarity+1)*36 + (g.lvl||0)*12) * (1 + Math.min(1.5,(g.stage||1)*0.045)));
  const stones=g.rarity>=2 ? (g.rarity>=3?2:1) : 0;
  return {silver, stones};
}
try{
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('button[data-v4dis]'); if(!b) return;
    const id=Number(b.dataset.v4dis); const g=(v2.gear||[]).find(x=>x.id===id); if(!g) return;
    try{ if(v2.slots&&v2.slots.includes(g.id)) return; }catch(err){}
    const sv=v4SalvageValue(g);
    v2.gear=v2.gear.filter(x=>x.id!==id);
    v2.silver=(v2.silver||0)+sv.silver; if(sv.stones) v2.stones=(v2.stones||0)+sv.stones;
    meta.salvages++; saveMeta(); try{ v2Save(); }catch(err){}
    try{ AudioSys.tone(660,0.12,'square',0.05,330,true); }catch(err){}
    try{ if(window.v22Wallet) window.v22Wallet(); }catch(err){}
    if(window.v3RenderShop) window.v3RenderShop();
    v4UpdateCP();
  });
}catch(e){}

/* ---------- calcStats 보정: 피버 + 세트효과 ---------- */
try{
  if(typeof window.calcStats==='function'){
    const prevCalc=window.calcStats;
    window.calcStats=function(full){
      const r=prevCalc.apply(this,arguments);
      try{
        if(typeof G!=='undefined'&&G&&G.stats){
          if(V4.feverT>0){ G.stats.haste*=1.25; G.stats.speed*=1.15; }
          const ss=v4SetState(); const b=ss.best;
          if(b>=2){ G.stats.dmgMul*=1.06; }
          if(b>=4){ G.stats.maxHp*=1.12; G.stats.dmgMul*=1.06; }
          if(b>=6){ G.stats.haste*=1.10; G.stats.dmgMul*=1.08; }
          if(b>=4) G.player.hp=Math.min(G.player.hp,G.stats.maxHp);
        }
      }catch(e){}
      return r;
    };
  }
}catch(e){}

/* ---------- 경공 대시 (i-frame + 먹그림자) ---------- */
window.tryDash=function(){
  if(typeof screen==='undefined'||screen!=='playing'||!G) return;
  const pl=G.player; if(!pl) return;
  if(pl.dashCd>0||pl.dashT>0) return;
  let vx=0,vy=0;
  try{ const v=inputVec(); vx=v.x; vy=v.y; }catch(e){}
  if(vx||vy){ const l=Math.hypot(vx,vy); pl.dashDx=vx/l; pl.dashDy=vy/l; }
  else { pl.dashDx=pl.face||1; pl.dashDy=0; }
  pl.dashT=0.24; pl.dashCd=G.stats.dashCdMax; G.dashCount=(G.dashCount||0)+1; pl.dashHit=new Set();
  try{ AudioSys.dash(); }catch(e){}
  try{
    if(G.hero.id==='hwaryeong'){ const z=addZone('formation',pl.x,pl.y,86*G.stats.area,2.3,10+G.level*1.6); z.plum=true; burst(pl.x,pl.y-8,'#f9a8d4',18,190,0.6,4); addText(pl.x,pl.y-62,'매화잔향','#f9a8d4',14); }
    if(G.hero.id==='abong'){ pl.speedBurstT=Math.max(pl.speedBurstT,0.95); addText(pl.x,pl.y-62,'취보','#bef264',14); }
    burst(pl.x,pl.y+8,G.hero.accent,10,120,0.35,3);
    G.rings.push({x:pl.x,y:pl.y+10,r:6,maxR:52,t:0,life:0.3,color:G.hero.accent,width:12});
  }catch(e){}
  V4.after.push({x:pl.x,y:pl.y,dx:pl.dashDx,dy:pl.dashDy,t:0,life:0.34});
};
try{
  const dbtn=qs('#v4dash');
  if(!dbtn){ const b=document.createElement('button'); b.id='v4dash'; b.type='button'; b.setAttribute('aria-label','경공 대시 (Space)'); b.innerHTML='경공'; document.body.appendChild(b);
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); window.tryDash(); },{passive:false}); }
  else dbtn.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); window.tryDash(); },{passive:false});
}catch(e){}
try{
  const vig=document.createElement('div'); vig.id='v4feverVig'; vig.setAttribute('aria-hidden','true');
  const hud=qs('#hud')||document.body; hud.appendChild(vig);
  const fv=document.createElement('div'); fv.id='v4fever'; fv.innerHTML='<div class="lb">연 격 · 無 雙 發 火</div><div class="bar"><i></i></div>';
  hud.appendChild(fv);
  const bw=document.createElement('div'); bw.id='v4bossWarn'; bw.innerHTML='<b>⚠ 강적 출현</b><small></small>'; document.body.appendChild(bw);
  const ch=document.createElement('div'); ch.id='v4chest'; ch.className='hidden'; ch.innerHTML='<div class="box"><div class="rays"></div><span class="tag">寶 物 箱</span><h3>보물상자 개방!</h3><div class="sub">금빛 행운이 쏟아진다</div><div id="v4cList"></div><button type="button" id="v4cOk">수 령</button></div>'; document.body.appendChild(ch);
  ch.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); if(e.target.id==='v4cOk'||e.target===ch||e.target.closest('.box')) closeChest(); });
}catch(e){}

/* ---------- 보물상자 룰렛 팝업 ---------- */
function rollChestRewards(){
  const out=[]; const st=(G&&G.cfg)?G.cfg.stage:selectedStage;
  const n=1+(Math.random()<0.46?1:0)+(Math.random()<0.14?1:0);
  for(let k=0;k<n;k++){
    let r=Math.random();
    if(r<0.30){ const amt=60+Math.round(st*7)+Math.floor(Math.random()*60); out.push({kind:'silver',amt,title:'은전 +'+amt.toLocaleString(),sub:'전리품 꾸러미에서 쏟아진 은전',ico:'銀',tone:0}); }
    else if(r<0.44){ out.push({kind:'stone',amt:1,title:'영석 +1',sub:'희귀한 영력을 담은 보석',ico:'靈',tone:2}); }
    else if(r<0.76){ const cands=[];
      try{ for(const id in G.weapons) if(G.weapons[id]<5&&!G.evolved[id]) cands.push(['weapon',id]); for(const id in G.passives) if(G.passives[id]<5) cands.push(['passive',id]); }catch(e){}
      if(cands.length){ const [kind,id]=cands[Math.floor(Math.random()*cands.length)];
        if(kind==='weapon'){ G.weapons[id]++; out.push({kind:'weapon',id,title:WEAPONS[id].name+' Lv.'+G.weapons[id],sub:'무공 강화 — 연격이 더욱 화려해진다',ico:'武',tone:1}); }
        else { G.passives[id]++; out.push({kind:'passive',id,title:PASSIVES[id].name+' Lv.'+G.passives[id],sub:'심법 강화 — 내력이 깊어진다',ico:'心',tone:1}); }
        try{ calcStats(false); refreshSkillChips(); checkSynergies(); }catch(e){}
        try{ const ready=availableEvolutions(); if(ready.length){ G.pendingEvolve=ready[0]; G.pendingEvolveT=0.65; } }catch(e){}
      } else { out.push({kind:'silver',amt:120,title:'은전 +120',sub:'더할 나위 없는 보너스',ico:'銀',tone:0}); }
    } else if(r<0.88){ const hp=Math.round(G.stats.maxHp*0.35); G.player.hp=Math.min(G.stats.maxHp,G.player.hp+hp); out.push({kind:'heal',amt:hp,title:'체력 +'+hp,sub:'대영약 — 상처가 아물었다',ico:'藥',tone:1}); }
    else { const gs=20+Math.round(st*2.5); try{ for(let i=0;i<10;i++) G.gems.push({x:G.player.x+rand(-90,90),y:G.player.y+rand(-80,80),v:Math.max(3,Math.round(gs/5)),vx:rand(-40,40),vy:rand(-40,40),t:0,fly:true}); }catch(e){} out.push({kind:'gems',amt:gs,title:'내공 구슬 폭발!',sub:'구슬이 쏟아져 경지가 오른다',ico:'氣',tone:2}); }
  }
  return out;
}
function showChest(list){
  const box=qs('#v4cList'); if(!box) return;
  box.innerHTML=list.map((r,i)=>'<div class="v4crow r'+(r.tone||0)+'" style="animation-delay:'+(i*0.08)+'s"><i>'+r.ico+'</i><div><b>'+r.title+'</b><small>'+r.sub+'</small></div></div>').join('');
  const el=qs('#v4chest'); el.classList.remove('hidden'); el.dataset.t0=String(performance.now());
  V4.chestHoldT=1.6;
  try{ AudioSys.chest(); AudioSys.tone(1318,0.12,'triangle',0.06,1760,true); }catch(e){}
  clearTimeout(showChest._t); showChest._t=setTimeout(closeChest, 4200);
}
function closeChest(){ const el=qs('#v4chest'); if(el){ el.classList.add('hidden'); } clearTimeout(showChest._t); }

/* ---------- applyPickup 래핑: 상자 팝업 ---------- */
try{
  if(typeof window.applyPickup==='function'){
    const prevPick=window.applyPickup;
    window.applyPickup=function(kind){
      const r=prevPick.apply(this,arguments);
      if(kind==='chest'&&G){
        try{
          const list=rollChestRewards();
          for(const it of list){ if(it.kind==='silver'){ v2.silver=(v2.silver||0)+it.amt; } else if(it.kind==='stone'){ v2.stones=(v2.stones||0)+it.amt; } }
          if(list.some(it=>it.kind==='silver'||it.kind==='stone')){ try{ v2Save(); if(window.v22Wallet) window.v22Wallet(); }catch(e){} }
          meta.chests++; saveMeta(); showChest(list);
        }catch(e){}
      }
      return r;
    };
  }
}catch(e){}

/* ---------- killEnemy 래핑: 임무 카운트 ---------- */
try{
  if(typeof window.killEnemy==='function'){
    const prevKill=window.killEnemy;
    window.killEnemy=function(e,c){
      const r=prevKill.apply(this,arguments);
      try{ if(!e||e.hp<=0||e.dead){ meta.kills++; if(meta.kills%10===0){ saveMeta(); v4UpdateCP(); } } }catch(err){}
      return r;
    };
  }
}catch(e){}

/* ---------- hurtPlayer 래핑: 팝업 중 무적 ---------- */
try{
  if(typeof window.hurtPlayer==='function'){
    const prevHurt=window.hurtPlayer;
    window.hurtPlayer=function(dmg,sx,sy){
      if(V4.chestHoldT>0) return;
      try{ if(G&&G.player&&G.player.dashT>0) return; }catch(e){}
      return prevHurt.apply(this,arguments);
    };
  }
}catch(e){}

/* ---------- v22DrawStage 래핑: 전투력/권장 전투력 · 월드맵 실사 오버레이 ---------- */
function v4MountMapOverlay(){
  const world=qs('#v34world'); if(!world) return;
  let svg=qs('#v4mapOverlay');
  if(!svg){
    if(typeof REGIONS==='undefined') return;
    const MAP_CX=[230,660,1090,1520,1950];
    const nodePos=(st)=>{ const r=Math.floor((st-1)/10), i=(st-1)%10, row=(i/2)|0, pair=i%2, down=(r%2===1); const y=down?(480+row*120):(960-row*120); const leftFirst=(row%2===0); const side=((pair===0)===leftFirst)?-1:1; return {x:MAP_CX[r]+side*100,y}; };
    const NS='http://www.w3.org/2000/svg';
    svg=document.createElementNS(NS,'svg'); svg.id='v4mapOverlay'; svg.setAttribute('viewBox','0 0 2200 1100'); svg.setAttribute('width','2200'); svg.setAttribute('height','1100'); svg.setAttribute('aria-hidden','true');
    const pts=[]; for(let st=1;st<=50;st++) pts.push(nodePos(st));
    let d='M '+pts[0].x+' '+pts[0].y;
    for(let i=1;i<pts.length;i++){
      const p0=pts[i-1], p1=pts[i];
      if(Math.abs(p0.y-p1.y)<2) d+=' L '+p1.x+' '+p1.y;
      else { const r2=Math.floor(i/10), cx2=MAP_CX[Math.min(4,r2)]; const bulge=((p0.x+p1.x)/2<cx2)?-34:34;
        d+=' Q '+((p0.x+p1.x)/2+bulge).toFixed(0)+' '+((p0.y+p1.y)/2).toFixed(0)+' '+p1.x+' '+p1.y; }
    }
    let inner='<defs><filter id="v4glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>'
      +'<radialGradient id="v4lblbg" cx=".5" cy=".5" r=".6"><stop offset=".55" stop-color="#070a0e" stop-opacity=".78"/><stop offset="1" stop-color="#070a0e" stop-opacity="0"/></radialGradient></defs>';
    inner+='<path d="'+d+'" fill="none" stroke="#ffcf6a" stroke-opacity=".42" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" filter="url(#v4glow)"/>';
    inner+='<path d="'+d+'" fill="none" stroke="#ffe9b0" stroke-opacity=".9" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 12"/>';
    inner+='<path d="'+d+'" fill="none" stroke="#fff6d8" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="18 26"/>';
    if(typeof REGIONS!=='undefined'){
      REGIONS.forEach((rg,i)=>{
        const cx=MAP_CX[i];
        inner+='<ellipse cx="'+cx+'" cy="132" rx="210" ry="54" fill="url(#v4lblbg)"/>';
        inner+='<text x="'+cx+'" y="130" text-anchor="middle" font-family="\'Noto Serif KR\',serif" font-weight="900" font-size="40" fill="#fff3d0" stroke="#0a0705" stroke-width="8" paint-order="stroke" letter-spacing="5">'+rg.name+'</text>';
        inner+='<text x="'+cx+'" y="158" text-anchor="middle" font-family="\'Noto Serif KR\',serif" font-weight="700" font-size="17" fill="'+rg.accent+'" stroke="#0a0705" stroke-width="4" paint-order="stroke" letter-spacing="8">'+rg.hanja+'</text>';
      });
    }
    svg.innerHTML=inner;
    const nodes=qs('#v34nodes'); if(nodes) world.insertBefore(svg,nodes); else world.appendChild(svg);
  }
}
try{
  if(typeof window.v22DrawStage==='function'){
    const prevDraw=window.v22DrawStage;
    window.v22DrawStage=function(){
      const r=prevDraw.apply(this,arguments);
      try{
        v4MountMapOverlay();
        const mode=qs('#v22mode'); if(mode){
          const st=selectedStage, mine=v4CP(), rec=v4RecCP(st);
          let cp=qs('#v4stagecp',mode);
          if(!cp){ cp=document.createElement('div'); cp.id='v4stagecp'; mode.appendChild(cp); }
          const ok=mine>=rec;
          cp.innerHTML='<span class="mine">내 전투력 <b>'+mine.toLocaleString()+'</b></span><span class="vs">vs</span><span class="rec">권장 전투력 '+rec.toLocaleString()+'</span><em class="'+(ok?'ok':'up')+'">'+(ok?'도전 가능':'성장 권장')+'</em>';
        }
        v4UpdateCP();
      }catch(e){}
      return r;
    };
  }
}catch(e){}
try{
  const st=document.createElement('style');
  st.textContent='#v4stagecp{display:flex;align-items:center;gap:6px;margin-top:5px;padding:4px 7px;border-radius:7px;background:rgba(10,8,8,.72);border:1px solid rgba(200,164,93,.3);font:700 10px/1 "Noto Sans KR",sans-serif;color:#e8d3ae;flex-wrap:wrap}#v4stagecp b{color:#fff0c8;font-weight:900}#v4stagecp .vs{color:#8d7a60;font-size:9px}#v4stagecp em{font-style:normal;font-weight:900;padding:2px 5px;border-radius:4px;font-size:9px;margin-left:auto}#v4stagecp em.ok{color:#0e1c15;background:linear-gradient(180deg,#9df3cf,#4fd1a5)}#v4stagecp em.up{color:#2a1206;background:linear-gradient(180deg,#ffcf8a,#e89a4c)}@media (max-height:520px){#v4stagecp{font-size:8px;padding:2px 5px;margin-top:3px}#v4stagecp em{font-size:7.5px}}';
  document.head.appendChild(st);
}catch(e){}

/* ---------- 렌더 래핑: 피버 · 보스 경보 · 장판 · 대시 잔상 ---------- */
try{
  if(typeof window.render==='function'){
    const prevRender=window.render;
    window.render=function(){
      prevRender.apply(this,arguments);
      try{ v4Tick(); }catch(e){}
    };
  }
}catch(e){}

function v4ResetRun(){
  V4.feverT=0; V4.feverMax=0; V4.tele=[]; V4.teleT=3.0; V4.after=[]; V4.bossSeen=null; V4.chestHoldT=0;
  const fv=qs('#v4fever'); if(fv) fv.classList.remove('on','max');
  const vig=qs('#v4feverVig'); if(vig) vig.classList.remove('on');
  const bw=qs('#v4bossWarn'); if(bw) bw.classList.remove('on');
  closeChest();
}
function v4Tick(){
  if(typeof screen==='undefined') return;
  if(typeof G==='undefined'||!G||!G.player){ V4.runG=null; try{ document.body.classList.remove('v4playing'); }catch(e){} return; }
  if(screen!=='playing'&&screen!=='paused'){ const fv=qs('#v4fever'); if(fv) fv.classList.remove('on'); const db=qs('#v4dash'); if(db&&(screen==='title'||screen==='levelup')&&getComputedStyle(db).display!=='none'){ /* keep */ } return; }
  if(V4.runG!==G){ V4.runG=G; v4ResetRun(); }
  const now=performance.now(); const dt=clamp((now-(V4.lastNow||now))/1000,0,0.06); V4.lastNow=now;
  try{ document.body.classList.toggle('v4playing', screen==='playing'); }catch(e){}
  const pl=G.player;
  if(V4.chestHoldT>0) V4.chestHoldT=Math.max(0,V4.chestHoldT-dt);
  if(screen!=='playing') return;

  /* 연격 피버 */
  const combo=G.combo||0;
  if(V4.feverT>0){
    V4.feverT-=dt; V4.feverMax=Math.max(V4.feverMax,0);
    if(V4.feverT<=0){ try{ calcStats(false); }catch(e){} }
  } else if(combo>=22 && (G.feverCd||0)<=0 && !(V4._feverLock&&now-V4._feverLock<1500)){
    V4.feverT=8; G.feverCd=12; V4._feverLock=now;
    try{ calcStats(false); }catch(e){}
    try{ addText(pl.x,pl.y-78,'無 雙 發 火 !!','#ffe9b0',26); burst(pl.x,pl.y-12,'#ffd166',40,320,0.8,4.6); addPillar(pl.x,pl.y,'#ffd166'); G.rings.push({x:pl.x,y:pl.y,r:12,maxR:170,t:0,life:0.6,color:'#ffd166',width:22}); AudioSys.roarSfx(); G.cam.shake=Math.max(G.cam.shake,6); }catch(e){}
  }
  if(G.feverCd>0) G.feverCd=Math.max(0,G.feverCd-dt);
  const fv=qs('#v4fever'); if(fv){
    const active=V4.feverT>0;
    fv.classList.toggle('on', active||combo>=3);
    fv.classList.toggle('max', active);
    const bar=qs('i',fv); if(bar) bar.style.width=(active?Math.max(0,V4.feverT/8*100):Math.min(100,combo/22*100))+'%';
    const lb=qs('.lb',fv); if(lb) lb.textContent=active?('無雙發火 '+V4.feverT.toFixed(1)+'s'):('연격 '+combo+' · 피버 '+Math.min(22,combo)+'/22');
  }
  const vig=qs('#v4feverVig'); if(vig) vig.classList.toggle('on',V4.feverT>0);

  /* 경공 쿨타임 링 */
  const db=qs('#v4dash'); if(db){ const ratio=G.stats&&G.stats.dashCdMax?1-clamp(pl.dashCd/G.stats.dashCdMax,0,1):1; db.style.setProperty('--p',ratio.toFixed(3)); db.classList.toggle('ready',ratio>=0.999); }

  /* 대시 잔상 */
  for(let i=V4.after.length-1;i>=0;i--){ const a=V4.after[i]; a.t+=dt; if(a.t>a.life) V4.after.splice(i,1); }

  /* 보스 경보 + 장판 */
  const boss=G.boss&&G.boss.hp>0?G.boss:null;
  if(boss&&V4.bossSeen!==boss){
    V4.bossSeen=boss;
    const bw=qs('#v4bossWarn'); if(bw){ const sm=qs('small',bw); if(sm) sm.textContent=(boss.bossName||'강적')+' — 적색 장판을 피하라!'; bw.classList.add('on'); V4.warnUntil=now+2600; }
    try{ AudioSys.warn(); }catch(e){}
    V4.teleT=2.2;
  }
  if(!boss) V4.bossSeen=null;
  const bw=qs('#v4bossWarn'); if(bw&&bw.classList.contains('on')&&now>V4.warnUntil){ bw.classList.remove('on'); }

  /* 장판 갱신 */
  for(let i=V4.tele.length-1;i>=0;i--){
    const t=V4.tele[i]; t.t+=dt;
    if(!t.done&&t.t>=t.life){
      t.done=true;
      let hit=false;
      if(t.type==='circle') hit=Math.hypot(pl.x-t.x,pl.y-t.y)<t.r;
      else { const dx=pl.x-t.x, dy=pl.y-t.y; const along=dx*Math.cos(t.ang)+dy*Math.sin(t.ang); const perp=Math.abs(-dx*Math.sin(t.ang)+dy*Math.cos(t.ang)); hit=along>0&&along<t.len&&perp<t.w*0.5; }
      if(hit&&pl.dashT<=0){ try{ hurtPlayer(t.dmg,t.x,t.y); }catch(e){} }
      try{ if(typeof addZone==='function') addZone('slam',t.type==='circle'?t.x:t.x+Math.cos(t.ang)*t.len*0.5,t.type==='circle'?t.y:t.y+Math.sin(t.ang)*t.len*0.5,t.type==='circle'?t.r:t.w/2,0.35,0); }catch(e){}
      try{ G.cam.shake=Math.max(G.cam.shake,4); }catch(e){}
    }
    if(t.t>=t.life+0.28) V4.tele.splice(i,1);
  }
  if(boss&&screen==='playing'){
    V4.teleT-=dt;
    if(V4.teleT<=0&&V4.tele.filter(t=>!t.done).length<2){
      V4.teleT=3.6+Math.random()*1.9;
      const plx=pl.x, ply=pl.y, dmg=Math.round((boss.dmg||20)*1.15);
      if(Math.random()<0.58){
        V4.tele.push({type:'circle',x:plx,y:ply,r:112,t:0,life:1.15,dmg,done:false});
      } else {
        const ang=Math.atan2(ply-boss.y,plx-boss.x);
        V4.tele.push({type:'line',x:boss.x,y:boss.y,ang,len:560,w:74,t:0,life:1.05,dmg,done:false});
      }
      try{ AudioSys.warn(); }catch(e){}
    }
  }

  /* 캔버스 오버레이 */
  if(typeof ctx!=='undefined'&&ctx&&typeof SX==='function'){
    const c=ctx;
    try{
      // 피버 전투 오라는 V52Ink에서 선으로 처리.
      /* 보스 장판 예고 — V12.1 수묵·핏빛 가장자리 그라데이션 + 얇은 룬 테두리 + 차징 진행 스윕 */
      { const _vt=(typeof G!=='undefined'&&G&&G.time)?G.time:0;
      for(const t of V4.tele){
        const k=clamp(t.t/t.life,0,1), after=t.done?(t.t-t.life)/0.28:0;
        const fade=t.done?Math.max(0,1-after):1;
        const pulse=0.86+0.14*Math.sin(_vt*13+t.x*0.05);
        c.save();
        if(t.type==='circle'){
          const px=SX(t.x), py=SY(t.y), rr=SZ(t.r);
          /* ① 핏빛 수묵 워시 — 중심은 옅고 가장자리로 갈수록 진해지는 번짐 */
          const g=c.createRadialGradient(px,py,rr*0.12,px,py,rr);
          g.addColorStop(0,'rgba(255,72,50,'+((0.05+0.07*k)*fade).toFixed(3)+')');
          g.addColorStop(0.62,'rgba(196,30,32,'+((0.10+0.14*k)*fade).toFixed(3)+')');
          g.addColorStop(0.88,'rgba(150,14,24,'+((0.30+0.26*k)*fade).toFixed(3)+')');
          g.addColorStop(1,'rgba(96,8,16,'+((0.52+0.30*k)*fade).toFixed(3)+')');
          c.fillStyle=g; c.beginPath(); c.ellipse(px,py,rr,rr*0.92,0,0,6.283); c.fill();
          /* ② 거친 먹 테두리 + 핏빛 림 + ③ 얇은 룬 테두리(세그먼트 눈금) */
          c.lineWidth=3.4; c.strokeStyle='rgba(70,6,12,'+(0.72*fade).toFixed(3)+')'; c.beginPath(); c.ellipse(px,py,rr,rr*0.92,0,0,6.283); c.stroke();
          c.lineWidth=1.6; c.strokeStyle='rgba(238,96,72,'+((0.55+0.35*k)*fade*pulse).toFixed(3)+')'; c.beginPath(); c.ellipse(px,py,rr,rr*0.92,0,0,6.283); c.stroke();
          c.lineWidth=1.4; c.strokeStyle='rgba(246,214,160,'+((0.30+0.34*k)*fade).toFixed(3)+')';
          const seg=28, tt=_vt*0.5;
          for(let i=0;i<seg;i++){ if(i%2) continue; const a0=tt+i/seg*6.283, a1=a0+6.283/seg*0.62;
            c.beginPath(); c.ellipse(px,py,rr*0.93,rr*0.93*0.92,0,a0,a1); c.stroke(); }
          /* ④ 차징 진행 스윕 — 안쪽 원이 차오르며 선단이 밝다 */
          const rk=Math.max(1,rr*k);
          const cg=c.createRadialGradient(px,py,0,px,py,rk);
          cg.addColorStop(0,'rgba(255,120,80,'+(0.10*k*fade).toFixed(3)+')'); cg.addColorStop(0.82,'rgba(255,80,52,'+(0.26*k*fade).toFixed(3)+')'); cg.addColorStop(1,'rgba(255,196,140,'+(0.55*k*fade).toFixed(3)+')');
          c.fillStyle=cg; c.beginPath(); c.ellipse(px,py,rr*k,rr*k*0.92,0,0,6.283); c.fill();
          c.lineWidth=2.2; c.strokeStyle='rgba(255,206,150,'+(0.80*k*fade*pulse).toFixed(3)+')'; c.beginPath(); c.ellipse(px,py,rr*k,rr*k*0.92,0,0,6.283); c.stroke();
          /* ⑤ 중심 룬 危 */
          c.globalAlpha=(0.42+0.5*k)*fade; c.fillStyle='rgba(255,214,160,1)';
          c.font='900 15px "Noto Serif KR",serif'; c.textAlign='center'; c.textBaseline='middle';
          c.fillText('危',Math.round(px),Math.round(py));
          if(t.done){ c.globalAlpha=1; c.fillStyle='rgba(255,150,90,'+(0.36*fade).toFixed(3)+')'; c.beginPath(); c.ellipse(px,py,rr*(1+after*0.35),rr*(1+after*0.35)*0.92,0,0,6.283); c.fill(); }
        } else {
          const bx=SX(t.x), by=SY(t.y), L=SZ(t.len), wd=SZ(t.w);
          c.translate(bx,by); c.rotate(t.ang);
          /* ① 핏빛 수묵 워시 — 가장자리로 갈수록 진해지는 번짐(평면 단색 → 가장자리 그라데이션) */
          const gv=c.createLinearGradient(0,-wd*0.5,0,wd*0.5);
          gv.addColorStop(0,'rgba(92,8,16,'+((0.58+0.30*k)*fade).toFixed(3)+')');
          gv.addColorStop(0.12,'rgba(190,28,34,'+((0.24+0.18*k)*fade).toFixed(3)+')');
          gv.addColorStop(0.5,'rgba(255,84,58,'+((0.05+0.09*k)*fade).toFixed(3)+')');
          gv.addColorStop(0.88,'rgba(190,28,34,'+((0.24+0.18*k)*fade).toFixed(3)+')');
          gv.addColorStop(1,'rgba(92,8,16,'+((0.58+0.30*k)*fade).toFixed(3)+')');
          c.fillStyle=gv; c.beginPath(); c.moveTo(0,-wd*0.30); c.lineTo(L,-wd*0.5); c.lineTo(L,wd*0.5); c.lineTo(0,wd*0.30); c.closePath(); c.fill();
          /* ② 수묵 가장자리 + 핏빛 림 + 얇은 룬 테두리(금빛 점선 눈금) */
          c.lineJoin='round';
          c.strokeStyle='rgba(54,4,10,'+(0.78*fade).toFixed(3)+')'; c.lineWidth=3.2; c.stroke();
          c.strokeStyle='rgba(238,96,72,'+((0.55+0.35*k)*fade*pulse).toFixed(3)+')'; c.lineWidth=1.5; c.stroke();
          c.strokeStyle='rgba(246,214,160,'+((0.26+0.30*k)*fade).toFixed(3)+')'; c.lineWidth=1.1;
          c.setLineDash([7,9]); c.lineDashOffset=-(_vt*34+k*40);
          c.beginPath(); c.moveTo(0,-wd*0.23); c.lineTo(L,-wd*0.41); c.lineTo(L,wd*0.41); c.lineTo(0,wd*0.23); c.closePath(); c.stroke();
          c.setLineDash([]);
          for(let i=1;i<=6;i++){ const u=i/7, x=L*u, ww=wd*(0.30+0.20*u)*0.92, hh=9; c.strokeStyle='rgba(246,214,160,'+((0.16+0.24*k)*fade).toFixed(3)+')'; c.lineWidth=1.2;
            c.beginPath(); c.moveTo(x,-ww); c.lineTo(x+hh*0.6,-ww+hh); c.moveTo(x,ww); c.lineTo(x+hh*0.6,ww-hh); c.stroke(); }
          /* ③ 차징 진행 스윕 — 시작점 → 끝으로 차오르는 밝은 띠 + 선단 횃불선 */
          const Lk=L*k;
          const gs=c.createLinearGradient(0,0,Math.max(1,Lk),0);
          gs.addColorStop(0,'rgba(255,120,84,'+(0.16*k*fade).toFixed(3)+')'); gs.addColorStop(0.82,'rgba(255,150,96,'+(0.26*k*fade).toFixed(3)+')'); gs.addColorStop(1,'rgba(255,226,170,'+(0.62*k*fade).toFixed(3)+')');
          c.fillStyle=gs; c.beginPath(); c.moveTo(0,-wd*0.30); c.lineTo(Lk,-wd*0.5*k); c.lineTo(Lk,wd*0.5*k); c.lineTo(0,wd*0.30); c.closePath(); c.fill();
          if(k>0.02&&k<0.998){ c.strokeStyle='rgba(255,228,176,'+(0.85*fade*pulse).toFixed(3)+')'; c.lineWidth=2.4;
            c.beginPath(); c.moveTo(Lk,-wd*0.50*k); c.lineTo(Lk,wd*0.50*k); c.stroke(); }
        }
        c.restore();
      } }

      /* 대시 먹그림자 */
      for(const a of V4.after){
        const k=a.t/a.life, px=SX(a.x), py=SY(a.y), al=(1-k)*0.5;
        c.save(); c.globalAlpha=al; c.fillStyle='#07090c';
        c.beginPath(); c.ellipse(px-a.dx*10,py-2,SZ(15),SZ(24),0,0,6.283); c.fill();
        c.strokeStyle=G.hero.accent; c.globalAlpha=al*0.9; c.lineWidth=3; c.beginPath(); c.moveTo(px-a.dx*4-(a.dy||0)*SZ(14),py-6-(a.dx||0)*SZ(14)); c.lineTo(px-a.dx*46+(a.dy||0)*SZ(14),py-6+(a.dx||0)*SZ(14)); c.stroke();
        c.restore();
      }
      /* 대시 i-frame 잔광 */
      if(pl.dashT>0){
        const px=SX(pl.x), py=SY(pl.y-6);
        c.save(); c.globalCompositeOperation='lighter'; c.globalAlpha=0.5; c.fillStyle=G.hero.accent; c.beginPath(); c.ellipse(px,py,SZ(22),SZ(30),0,0,6.283); c.fill(); c.restore();
      }
    }catch(e){}
  }
}

/* ---------- 버전 라벨 V4.0 ---------- */
function v4Labels(){
  try{
    document.title='환생했더니 무림에 떨어졌다 V14.3';
    const md=document.querySelector('meta[name="description"]'); if(md) md.content='환생했더니 무림에 떨어졌다 V6.0 — 장비 연성·세트 효과 배지·무공 기여도 전투 리포트·신기록 배지·도감 수집률 달성 보상·킬 마일스톤 칭호까지 담은 가로형 무협 성장 액션 로그라이트 (고유 절기 컷인 · 보스 인장 · 보옥 스킨 상점)';
    const sm=document.querySelector('.v35brand small'); if(sm) sm.textContent='V6.0';
    const bd=qs('#v3titleBadge'); if(bd) bd.textContent='江 湖 特 攻 隊 · V6.0  강호의 길';
    const strong=qs('#v2campbar strong'); if(strong) strong.textContent='강호의 길 · V6.0';
    qsa('.v22head small').forEach(el=>{ if(/V3\.|V4\./.test(el.textContent)) el.textContent='V6.0'; });
    v4MountHeader();
  }catch(e){}
}

/* ---------- 마운트 & 주기 동기화 ---------- */
try{
  const app=qs('#v22lobby')||qs('#v22home')||document.body;
  let pending=false, lastObs=0;
  new MutationObserver(()=>{ const n=performance.now(); if(pending||n-lastObs<350) return; lastObs=n; pending=true; requestAnimationFrame(()=>{ pending=false; try{ v4MountHeader(); v4MountMapOverlay(); v4UpdateCP(); }catch(e){} }); }).observe(app,{childList:true,subtree:true});
}catch(e){}
v4Labels();
setTimeout(v4Labels,300); setTimeout(v4Labels,1200); setTimeout(v4Labels,2500);
setInterval(()=>{ try{ v4Labels(); }catch(e){} }, 1200);

/* 테스트 훅 */
window.__V4={
  cp:v4CP, rec:v4RecCP, sets:v4SetState, meta:()=>meta, saveMeta,
  openQuests, closeQuests:()=>{ const el=qs('#v4quest'); if(el) el.classList.add('hidden'); },
  openChest:()=>{ try{ showChest(rollChestRewards()); }catch(e){} }, closeChest,
  fever:()=>V4.feverT, tele:()=>V4.tele, addTele:(t)=>{ V4.tele.push(Object.assign({type:'circle',x:0,y:0,r:100,t:0,life:1.0,dmg:10,done:false},t)); },
  resource:{ get silver(){ return v2.silver; }, get stones(){ return v2.stones; }, get gear(){ return v2.gear.length; } },
  forceDash:()=>window.tryDash()
};
})();

