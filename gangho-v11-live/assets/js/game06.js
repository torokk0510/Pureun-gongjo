
/* ======================================================================
   강호특공대 V4.5 — 실유저 전방위 디벨롭 (콘텐츠 · 레이아웃 · 디자인)
   · 1. 전투 손맛: 절기 100% 황금 맥동/발광 + 발동 시 수묵 붓글씨 절기명 컷인(0.9s)
   · 2. 보스: 인장형 보스 경고 배너(보스바와 겹침 0) + 처치 시 금빛 전리품 폭발·피버 강화
   · 3. 레벨업 카드: 시너지/강화 힌트 배지 (NEW · LV UP · 시너지 · 합성)
   · 4. 디자인/레이아웃: 금박·수묵 톤앵 통일(활성 탭·모달·타이틀 시작 버튼),
        모바일 대기실 협객 카드 줄바꿈/버튼 잘림 수정, 스킨 상점 프리뷰명 2줄,
        도움말의 제거된 '경공' 문구 정리, 버전 V4.5
   ====================================================================== */
(function(){
'use strict';
const qs = function(s, r){ return (r || document).querySelector(s); };
const qsa = function(s, r){ return Array.from((r || document).querySelectorAll(s)); };
const V45 = { version:'4.5', ultCut:0, bossSeal:0, bossKills:0, levelBadges:0, lootVig:0 };
let v45CutT = null, v45SealT = null, v45LootT = null;

/* ======================================================================
   1. V4.5 CSS
   ====================================================================== */
const V45_CSS = `
/* ========== A. 절기(궁극기) 100% 황금 맥동 + 수묵 붓글씨 컷인 ========== */
@keyframes v45UltPulse{
  0%,100%{ box-shadow:0 0 0 4px rgba(10,8,10,.85), 0 0 0 6px rgba(255,217,140,.86), 0 0 22px rgba(255,178,80,.72), 0 8px 22px #000d; filter:brightness(1); }
  50%{ box-shadow:0 0 0 4px rgba(10,8,10,.85), 0 0 0 7px #fff3c9, 0 0 44px 9px rgba(255,192,92,.96), 0 8px 22px #000d; filter:brightness(1.2); }
}
@keyframes v45UltCore{
  0%,100%{ opacity:.24; transform:scale(.9); }
  50%{ opacity:.62; transform:scale(1.03); }
}
#v3wheel #v2ult.ready{
  border-color:#ffe9b0!important;
  background:radial-gradient(circle at 36% 28%, #b8862e, #4a2a12 70%)!important;
  animation:v45UltPulse 1.02s ease-in-out infinite!important;
  color:#fff6dc!important;
}
#v3wheel #v2ult.ready::after{
  content:""; position:absolute; inset:0; border-radius:50%; z-index:0; pointer-events:none;
  background:radial-gradient(circle at 50% 46%, rgba(255,240,195,.72), rgba(255,205,110,.22) 46%, transparent 68%);
  animation:v45UltCore 1.02s ease-in-out infinite;
}
#v3wheel #v2ult.ready #v3ultIcon{ color:#fff8e4!important; text-shadow:0 0 18px rgba(255,206,100,.98), 0 2px 4px #000!important; }
#v3wheel #v2ult.ready b{ color:#fff9e6!important; text-shadow:0 0 10px rgba(255,206,100,.95), 0 1px 3px #000!important; }
#v3wheel #v2ult.ready small{ color:#fff1c8!important; text-shadow:0 0 8px rgba(255,200,90,.9), 0 1px 3px #000!important; }

#v45ultCut{
  position:absolute; left:50%; top:29%; transform:translate(-50%,-50%);
  width:min(680px,90vw); z-index:8; pointer-events:none; opacity:0;
  display:flex; align-items:center; justify-content:center; will-change:transform,opacity,filter;
}
#v45ultCut.on{ animation:v45ucLife .9s cubic-bezier(.2,.8,.25,1) both; }
@keyframes v45ucLife{
  0%{ opacity:0; transform:translate(-50%,-50%) scale(1.16) rotate(-1.6deg); filter:blur(6px); }
  13%{ opacity:1; transform:translate(-50%,-50%) scale(.985) rotate(-1.1deg); filter:blur(0); }
  20%{ transform:translate(-50%,-50%) scale(1) rotate(-1deg); }
  68%{ opacity:1; transform:translate(-50%,-50%) scale(1.012) rotate(-1deg); filter:blur(0); }
  100%{ opacity:0; transform:translate(-50%,-50%) scale(.99) rotate(-1deg); filter:blur(2px); }
}
#v45ultCut .v45ucInk{ position:relative; width:100%; display:flex; align-items:center; justify-content:center; gap:min(16px,2.2vw); padding:16px 30px 17px; }
#v45ultCut .v45ucInk::before{
  content:""; position:absolute; inset:-12px -5% -14px -5%; z-index:-1;
  background:
    radial-gradient(ellipse 32% 82% at 2% 58%, rgba(4,4,6,.9), transparent 70%),
    radial-gradient(ellipse 30% 90% at 98% 46%, rgba(4,4,6,.88), transparent 72%),
    radial-gradient(ellipse 60% 34% at 50% 100%, rgba(4,4,6,.55), transparent 76%),
    linear-gradient(90deg, rgba(5,5,7,0) 0%, rgba(7,6,8,.92) 10%, rgba(9,8,10,.96) 50%, rgba(7,6,8,.92) 90%, rgba(5,5,7,0) 100%);
  clip-path:polygon(0 46%,2% 34%,6% 26%,10% 13%,24% 8%,40% 13%,54% 5%,70% 10%,86% 12%,93% 22%,98% 36%,100% 56%,97% 72%,92% 84%,84% 91%,68% 95%,50% 89%,32% 96%,16% 92%,7% 84%,3% 70%,1% 58%);
  filter:blur(.6px) drop-shadow(0 6px 12px rgba(0,0,0,.65));
}
#v45ultCut .v45ucInk::after{
  content:""; position:absolute; left:11%; right:11%; bottom:2px; height:1.5px;
  background:linear-gradient(90deg, transparent, #d9b56a 22%, #ffe9b0 50%, #d9b56a 78%, transparent);
  box-shadow:0 0 12px rgba(240,200,120,.75); opacity:.92;
}
#v45ultCut .v45ucSeal{
  flex:none; width:clamp(34px,4.4vw,46px); height:clamp(34px,4.4vw,46px); display:grid; place-items:center;
  border:2px solid #ef6a52; border-radius:6px; color:#ffe3d2;
  background:linear-gradient(140deg,#b02a20,#6c1414);
  box-shadow:0 0 16px rgba(235,80,56,.6), inset 0 0 0 1px rgba(255,210,180,.35);
  font:900 clamp(11px,1.35vw,14px)/1 "Noto Serif KR",serif; letter-spacing:0;
  transform:rotate(-5deg); text-shadow:0 1px 2px #000;
}
#v45ultCut .v45ucBody{ display:flex; flex-direction:column; align-items:center; gap:2px; min-width:0; }
#v45ultCut .v45ucName{
  font-family:"Noto Serif KR",serif; font-weight:900; font-size:clamp(30px,4.5vw,50px); line-height:1.05;
  letter-spacing:.16em; text-indent:.16em; white-space:nowrap;
  color:#fff0cf; background:linear-gradient(180deg,#fffdf4 0%,#ffe8b0 46%,#e2b25f 100%);
  -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
  filter:drop-shadow(0 2px 0 #1a0b05) drop-shadow(0 0 18px rgba(240,190,90,.6)) drop-shadow(0 4px 9px rgba(0,0,0,.85));
}
#v45ultCut .v45ucSub{
  font:900 clamp(9px,1.15vw,12px)/1 "Noto Sans KR",sans-serif; color:#f0d7a6;
  letter-spacing:.22em; text-indent:.22em; text-shadow:0 1px 3px #000; white-space:nowrap;
}
@media (max-height:520px){
  #v45ultCut{ top:27%; width:min(560px,90vw); }
  #v45ultCut .v45ucInk{ padding:9px 18px 10px; gap:8px; }
  #v45ultCut .v45ucName{ font-size:clamp(24px,4.8vw,34px); letter-spacing:.12em; text-indent:.12em; }
  #v45ultCut .v45ucSub{ font-size:8.5px; letter-spacing:.16em; text-indent:.16em; }
  #v45ultCut .v45ucSeal{ width:29px; height:29px; font-size:9px; border-width:1.5px; }
  #v3wheel #v2ult.ready::after{ background:radial-gradient(circle at 50% 46%, rgba(255,240,195,.66), rgba(255,205,110,.18) 46%, transparent 68%); }
}

/* ========== B. 보스 인장 경고 + 금빛 전리품 폭발 ========== */
#v4bossWarn{ display:none!important; }
@keyframes v45SealIn{
  0%{ opacity:0; transform:translate(-50%,-12px) scale(1.42) rotate(-3deg); filter:blur(5px); }
  9%{ opacity:1; transform:translate(-50%,0) scale(.95) rotate(1deg); filter:blur(0); }
  15%{ transform:translate(-50%,0) scale(1) rotate(0); }
  83%{ opacity:1; transform:translate(-50%,0) scale(1); }
  100%{ opacity:0; transform:translate(-50%,-6px) scale(1.02); }
}
#v45bossSeal{
  position:fixed; left:50%; top:110px; transform:translate(-50%,0); z-index:95; pointer-events:none; opacity:0;
  display:flex; align-items:center; gap:10px; padding:7px 18px 7px 9px; border-radius:9px;
  background:linear-gradient(90deg, rgba(34,7,8,.95), rgba(12,6,8,.95) 50%, rgba(34,7,8,.95));
  border-top:1px solid rgba(255,124,98,.7); border-bottom:1px solid rgba(255,124,98,.7);
  box-shadow:0 10px 30px rgba(0,0,0,.72), 0 0 28px rgba(222,54,42,.4);
  font-family:"Noto Sans KR",sans-serif; max-width:min(680px,94vw);
}
#v45bossSeal.on{ animation:v45SealIn 2.6s cubic-bezier(.2,.9,.2,1) both; }
#v45bossSeal .v45bsSeal{
  flex:none; width:46px; height:46px; display:grid; place-items:center;
  border:2.5px solid #ff7158; border-radius:7px; background:linear-gradient(140deg,#c92d21,#7a1414);
  color:#fff0dc; font:900 17px/1 "Noto Serif KR",serif; letter-spacing:-.04em;
  transform:rotate(-6deg); box-shadow:0 0 16px rgba(255,84,62,.66), inset 0 0 0 1px rgba(255,210,180,.35);
  text-shadow:0 1px 2px #000;
}
#v45bossSeal .v45bsText{ display:flex; flex-direction:column; align-items:flex-start; gap:1px; min-width:0; }
#v45bossSeal .v45bsText b{
  font:900 15.5px/1.15 "Noto Serif KR",serif; color:#fff1dc; letter-spacing:.08em;
  text-shadow:0 0 12px rgba(255,100,70,.62), 0 1px 3px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;
}
#v45bossSeal .v45bsText small{
  font:800 10px/1.2 "Noto Sans KR",sans-serif; color:#ffc7b0; letter-spacing:.05em; white-space:nowrap;
}
@media (max-height:520px){
  #v45bossSeal{ padding:4px 12px 4px 6px; gap:7px; border-radius:7px; }
  #v45bossSeal .v45bsSeal{ width:33px; height:33px; font-size:12px; border-width:2px; border-radius:5px; }
  #v45bossSeal .v45bsText b{ font-size:11.5px; letter-spacing:.05em; }
  #v45bossSeal .v45bsText small{ font-size:8px; }
}
#v45lootVig{
  position:absolute; inset:0; pointer-events:none; z-index:11; opacity:0;
  background:radial-gradient(ellipse at 50% 56%, rgba(255,214,120,0) 34%, rgba(255,201,92,.26) 76%, rgba(255,176,56,.5) 100%);
}
#v45lootVig.on{ animation:v45lootVig .95s ease-out both; }
@keyframes v45lootVig{ 0%{ opacity:0; } 12%{ opacity:1; } 100%{ opacity:0; } }

/* ========== C. 레벨업 카드 시너지/강화 힌트 배지 ========== */
#levelup .choice{ position:relative; }
#levelup .choice .newbadge{ display:none!important; }
#levelup .choice .v45badgeRow{
  position:absolute; top:6px; right:6px; z-index:3; display:flex; flex-direction:column; align-items:flex-end; gap:3px;
  pointer-events:none;
}
#levelup .choice .v45badge{
  display:inline-flex; align-items:center; gap:3px; padding:2px 7px; border-radius:999px;
  font:900 8.5px/1 "Noto Sans KR",sans-serif; letter-spacing:.07em; white-space:nowrap;
  box-shadow:0 2px 7px rgba(0,0,0,.62); text-shadow:none;
}
#levelup .choice .v45badge em{ font-style:normal; font-weight:800; opacity:.86; letter-spacing:0; }
#levelup .choice .v45badge.new{ color:#052220; background:linear-gradient(180deg,#c2fff3,#3fd9c0); border:1px solid #e9fff9; }
#levelup .choice .v45badge.up{ color:#1d1203; background:linear-gradient(180deg,#fff0c4,#d9a94f); border:1px solid #fff6d8; box-shadow:0 0 10px rgba(240,195,100,.45), 0 2px 7px rgba(0,0,0,.62); }
#levelup .choice .v45badge.syn{ color:#f8f0ff; background:linear-gradient(180deg,#9250e0,#5a20a8); border:1px solid #d0b0ff; box-shadow:0 0 12px rgba(160,90,255,.6), 0 2px 7px rgba(0,0,0,.62); }
#levelup .choice .v45badge.evo{ color:#2a1404; background:linear-gradient(180deg,#ffeab4,#e0a04a); border:1px solid #fff3cd; }
#levelup .choice.v45syn{ border-color:rgba(170,110,255,.62)!important; box-shadow:0 0 0 1px rgba(170,110,255,.35), 0 0 22px rgba(140,70,240,.28), inset 0 0 24px rgba(90,32,168,.14)!important; }
@media (max-height:520px){
  #levelup .choice .v45badgeRow{ top:4px; right:4px; gap:2px; }
  #levelup .choice .v45badge{ font-size:7px; padding:1.5px 5px; letter-spacing:.04em; }
  #levelup .choice .v45badge em{ display:none; }
}

/* ========== D. 디자인·레이아웃 통일 (금박 · 수묵) ========== */
/* 1) 활성 탭/주요 버튼: 붉은 강조 → 금박 강조로 통일 */
#v2camp .v2tabs button.active,
.v22codextabs button.v2btn.primary,
.v2btn.primary{
  background:linear-gradient(180deg,#f4deaa,#d4a94d)!important;
  border-color:#ffe9b0!important; color:#1c1305!important;
  box-shadow:0 0 14px rgba(231,200,126,.38), inset 0 1px 0 rgba(255,255,255,.55)!important;
  text-shadow:0 1px 0 rgba(255,255,255,.32)!important;
}
.v2btn.primary:disabled{ opacity:.42!important; filter:saturate(.5); box-shadow:none!important; }
.v22codextabs button.v2btn.primary svg{ filter:brightness(.14) saturate(.8); }
.v22codextabs button.v2btn.primary span{ color:#1c1305!important; }
.v2tabs button{ color:#c9b99f; border-color:#4a4136; }
.v2tabs button:hover:not(.active){ border-color:#c8a45d; color:#f4e3bf; }

/* 2) 타이틀 시작 버튼: 붉은 버튼 → 금박 버튼 (금박 톤 통일) */
#selectscreen.v23splash:not(.v22active) #gamestartbtn{
  background:linear-gradient(180deg,#fbe7b3 0%,#e3bd6c 46%,#c08f3e 100%)!important;
  color:#1c1305!important; border:1px solid #fff0c4!important; text-shadow:0 1px 0 rgba(255,255,255,.4)!important;
  box-shadow:0 6px 0 #5a3f17, 0 14px 34px rgba(0,0,0,.62), inset 0 1px 0 rgba(255,255,255,.6), 0 0 26px rgba(240,205,124,.42)!important;
  animation:v45StartPulse 2.6s ease-in-out infinite;
}
#selectscreen.v23splash:not(.v22active) #gamestartbtn:hover{ filter:brightness(1.06); }
@keyframes v45StartPulse{
  0%,100%{ box-shadow:0 6px 0 #5a3f17, 0 14px 34px rgba(0,0,0,.62), inset 0 1px 0 rgba(255,255,255,.6), 0 0 24px rgba(240,205,124,.38); }
  50%{ box-shadow:0 6px 0 #5a3f17, 0 14px 34px rgba(0,0,0,.62), inset 0 1px 0 rgba(255,255,255,.6), 0 0 42px rgba(255,224,150,.72); }
}

/* 3) 수련소·도감 모달: 수묵+금박 질감, 데스크톱 폭 확장 */
#v2camp .v2panel{ border-radius:12px; }
#v2camp:not([data-group="shop"]):not(.v41dollOn) .v2panel{
  background:
    radial-gradient(ellipse 80% 42% at 50% -8%, rgba(231,200,126,.13), transparent 62%),
    radial-gradient(ellipse 60% 46% at 100% 100%, rgba(120,86,40,.16), transparent 70%),
    linear-gradient(180deg, #15131a 0%, #0e0d12 56%, #09080c 100%)!important;
  border-color:rgba(231,200,126,.42)!important;
  box-shadow:0 24px 84px rgba(0,0,0,.78), inset 0 0 0 1px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,235,190,.1)!important;
}
#v2camp:not([data-group="shop"]):not(.v41dollOn) .v2header{ border-bottom:1px solid rgba(231,200,126,.18); }
#v2camp .v2header h2{ font-family:"Noto Serif KR",serif; letter-spacing:.01em; color:#f7e6c4!important; text-shadow:0 1px 10px rgba(231,200,126,.25); }
#v2camp .v2header p{ color:#cbb38e!important; }
@media (min-width:901px) and (min-height:561px){
  #v2camp:not([data-group="shop"]):not(.v41dollOn) .v2panel{ width:min(780px,94vw)!important; }
  #v2camp:not([data-group="shop"]):not(.v41dollOn) .v2tabs button{ min-height:40px; }
}
.v22codexrow{
  border-color:rgba(231,200,126,.2)!important;
  background:linear-gradient(180deg, rgba(30,26,25,.92), rgba(15,13,15,.95))!important;
  transition:border-color .16s ease, box-shadow .16s ease;
}
.v22codexrow[open]{ border-color:rgba(231,200,126,.5)!important; box-shadow:0 0 18px rgba(200,164,93,.16); }
.v22codexrow summary:after{ color:#e7c87e!important; font-weight:900; }
.v22codexrow summary b{ color:#fbeed9!important; }

/* 4) 성장 모달 내부 간격·대비 다듬기 */
#v2camp[data-group="progress"] .v2header{ padding:15px 16px 12px!important; }
#v2camp[data-group="progress"] .v2tabs{ padding:0 16px 10px!important; gap:6px!important; }
#v2camp[data-group="progress"] #v2body{ padding:14px 16px 16px!important; }
#v2camp #v2body{ scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
#v2camp #v2body::-webkit-scrollbar{ width:8px; }
#v2camp #v2body::-webkit-scrollbar-thumb{ background:linear-gradient(180deg,#f0d79a,#9a7436); border-radius:4px; }

/* 5) 모바일 844×390: 대기실 쇼케이스 협객 카드 — 이름 줄바꿈/버튼 잘림 수정 */
@media (max-height:520px){
  .v35card .v35cName{ gap:3px!important; }
  .v35card .v35cName b{ white-space:nowrap!important; flex:none; }
  .v35card .v35cName .v41gb{ display:none!important; }
  .v35card .v35cName small{ display:block; min-width:0; overflow:hidden; text-overflow:ellipsis; }
  .v35card .v35cFoot{ min-height:0!important; height:auto!important; }
  .v35card .v35cFoot button{
    min-height:0!important; height:16px!important; line-height:15px!important;
    padding:0 7px!important; font-size:8px!important; flex:none;
  }
  .v35card .v35cSpec span{ min-width:0; }
}

/* 6) 모바일 스킨 상점 프리뷰 이름: 한 줄 잘림 → 두 줄 허용 */
@media (max-height:520px){
  .v43pvName{
    font-size:9.5px!important; white-space:normal!important; line-height:1.16!important;
    display:-webkit-box!important; -webkit-line-clamp:2; -webkit-box-orient:vertical;
    overflow:hidden!important; overflow-wrap:anywhere; max-height:2.4em;
  }
}

/* 7) 협객 상세 스킨 정보 행 여백 미세 조정 */
@media (max-height:520px){
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo{ gap:4px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo small{ word-spacing:.1em; }
}

/* 8) V4.4 장비(페이퍼돌) '보유 스킨' 패널 — 목록 내부 스크롤로 링크/카드 겹침 제거 + 모바일 가로 스트립 */
#v2camp.v41dollOn .v44skList{
  overflow-y:auto!important; overflow-x:hidden!important; padding-right:2px;
  scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5);
}
#v2camp.v41dollOn .v44skList::-webkit-scrollbar{ width:5px; }
#v2camp.v41dollOn .v44skList::-webkit-scrollbar-thumb{ background:linear-gradient(180deg,#f0d79a,#9a7436); border-radius:3px; }
#v2camp.v41dollOn .v44skCard{ padding:3px 5px!important; }
#v2camp.v41dollOn .v44skThumb{ width:26px!important; height:34px!important; }
#v2camp.v41dollOn .v44skShopLink{ position:relative; z-index:2; }
@media (max-height:520px){
  #v2camp.v41dollOn .v44skins{
    flex-direction:row!important; align-items:center!important; gap:4px!important;
    padding:2px 4px!important; overflow:hidden!important;
  }
  #v2camp.v41dollOn .v44skHead{ display:none!important; }
  #v2camp.v41dollOn .v44skList{
    flex:1 1 auto!important; flex-direction:row!important; align-items:center!important;
    gap:4px!important; overflow-x:auto!important; overflow-y:hidden!important;
    min-width:0!important; height:100%!important; padding:0!important;
    scrollbar-width:none;
  }
  #v2camp.v41dollOn .v44skList::-webkit-scrollbar{ display:none; }
  #v2camp.v41dollOn .v44skCard{ flex:0 0 auto!important; padding:1px 4px!important; gap:3px!important; }
  #v2camp.v41dollOn .v44skThumb{ width:15px!important; height:20px!important; }
  #v2camp.v41dollOn .v44skTx b{ font-size:7.5px!important; }
  #v2camp.v41dollOn .v44skOn{ font-size:6px!important; padding:1.5px 3px!important; }
  #v2camp.v41dollOn .v44skBtn{ min-height:14px!important; font-size:6.5px!important; padding:2px 3px!important; }
  #v2camp.v41dollOn .v44skShopLink{
    flex:none!important; align-self:center!important; min-height:20px!important;
    padding:3px 5px!important; font-size:0!important; border-radius:4px!important;
  }
  #v2camp.v41dollOn .v44skShopLink::after{ content:"스킨 상점 ›"; font-size:7px; font-weight:800; letter-spacing:0; }
}

@media (prefers-reduced-motion:reduce){
  #v3wheel #v2ult.ready, #v3wheel #v2ult.ready::after, #v45ultCut.on, #v45bossSeal.on, #v45lootVig.on,
  #selectscreen.v23splash:not(.v22active) #gamestartbtn{ animation:none!important; }
  #v45ultCut.on{ opacity:1; }
  #v45bossSeal.on{ opacity:1; }
}
`;
try{ const st = document.createElement('style'); st.id = 'v45css'; st.textContent = V45_CSS; document.head.appendChild(st); }catch(e){}

/* ======================================================================
   2. DOM 마운트
   ====================================================================== */
const wrapEl = qs('#wrap') || document.body;
if(!qs('#v45ultCut') && wrapEl){
  const cut = document.createElement('div');
  cut.id = 'v45ultCut'; cut.setAttribute('aria-hidden', 'true');
  cut.innerHTML = '<div class="v45ucInk"><span class="v45ucSeal">絶技</span>'
    + '<div class="v45ucBody"><b class="v45ucName"></b><small class="v45ucSub"></small></div></div>';
  wrapEl.appendChild(cut);
}
if(!qs('#v45lootVig') && wrapEl){
  const vig = document.createElement('div');
  vig.id = 'v45lootVig'; vig.setAttribute('aria-hidden', 'true');
  wrapEl.appendChild(vig);
}
if(!qs('#v45bossSeal')){
  const seal = document.createElement('div');
  seal.id = 'v45bossSeal'; seal.setAttribute('role', 'status'); seal.setAttribute('aria-live', 'polite');
  seal.innerHTML = '<span class="v45bsSeal">強敵</span>'
    + '<div class="v45bsText"><b></b><small></small></div>';
  document.body.appendChild(seal);
}

/* ======================================================================
   3. 절기 컷인 — 수묵 붓글씨 절기명 (0.9s 페이드, 플레이 방해 없는 위치)
   ====================================================================== */
function v45ShowUltCut(hero, name, sub){
  try{
    const el = qs('#v45ultCut'); if(!el) return;
    el.querySelector('.v45ucName').textContent = name || '절기';
    el.querySelector('.v45ucSub').textContent = sub || '';
    el.classList.remove('on'); void el.offsetWidth;
    el.classList.add('on');
    V45.ultCut++;
    clearTimeout(v45CutT);
    v45CutT = setTimeout(function(){ el.classList.remove('on'); }, 940);
  }catch(e){}
}

/* banner() 래핑: 절기 발동 배너는 수묵 컷인으로 대체 (다른 배너는 그대로) */
try{
  const prevBanner = window.banner;
  if(typeof prevBanner === 'function'){
    window.banner = function(title, sub, ms){
      try{
        const s = (typeof sub === 'string') ? sub : '';
        if(s.indexOf('경공으로') >= 0){ sub = s.replace(/경공으로\s*/g, '재빨리 ').replace(/\s+/g, ' ').trim(); }
        if(typeof screen !== 'undefined' && screen === 'playing' && typeof G !== 'undefined' && G && G.hero && typeof V2ULTS !== 'undefined'){
          const u = V2ULTS[G.hero.id];
          if(u && title === u[0] && typeof sub === 'string' && sub.indexOf('절기') >= 0){
            v45ShowUltCut(G.hero, title, sub);
            return;
          }
        }
        if(sub !== s) return prevBanner.call(this, title, sub, arguments[2]);
      }catch(e){}
      return prevBanner.apply(this, arguments);
    };
  }
}catch(e){}

/* ======================================================================
   4. 보스 인장 경고 배너 (보스바 바로 아래에 동적 배치 — 겹침 0)
   ====================================================================== */
function v45ShowBossSeal(name, sub){
  try{
    const el = qs('#v45bossSeal'); if(!el) return;
    const place = function(){
      try{
        const bb = qs('#bossbar');
        let top = 96;
        if(bb && !bb.classList.contains('hidden')){
          const r = bb.getBoundingClientRect();
          top = Math.max(8, Math.round(r.bottom + 8));
        } else {
          top = Math.round(window.innerHeight * 0.12);
        }
        el.style.top = top + 'px';
      }catch(e){}
    };
    place(); setTimeout(place, 60); setTimeout(place, 220);
    el.querySelector('.v45bsText b').textContent = name || '강적 출현';
    el.querySelector('.v45bsText small').textContent = '강적 출현 · ' + ((sub && sub.indexOf('시그니처') >= 0) ? '적색 장판을 피하라!' : (sub || '적색 장판을 피하라!'));
    el.classList.remove('on'); void el.offsetWidth;
    el.classList.add('on');
    V45.bossSeal++;
    clearTimeout(v45SealT);
    v45SealT = setTimeout(function(){ el.classList.remove('on'); }, 2650);
  }catch(e){}
}
try{
  const prevBossIntro = window.bossIntro;
  if(typeof prevBossIntro === 'function'){
    window.bossIntro = function(hanja, name, sub){
      const r = prevBossIntro.apply(this, arguments);
      try{ v45ShowBossSeal(name, sub); }catch(e){}
      return r;
    };
  }
}catch(e){}

/* ======================================================================
   5. 보스 처치 — 금빛 전리품 폭발 + 피버 연출 강화
   ====================================================================== */
function v45BossKillFx(e){
  try{
    if(typeof G === 'undefined' || !G || !e) return;
    V45.bossKills++;
    const golds = ['#ffe9b0', '#ffcf6a', '#fff6d8', '#ffb545'];
    if(typeof burst === 'function'){
      for(let i = 0; i < 4; i++){
        burst(e.x, e.y - 10, golds[i], i === 0 ? 72 : 44, 440 - i * 42, 0.95, 5.6 - i * 0.4);
        burst(e.x, e.y - 10, golds[(i + 1) % 4], 26, 330, 1.05, 4.2);
      }
    }
    if(G.rings){
      for(let i = 0; i < 3; i++){
        G.rings.push({ x:e.x, y:e.y, r:10 + i * 8, maxR:290 + i * 76, t:-i * 0.08, life:0.62 + i * 0.12, color: i === 1 ? '#fff6d8' : '#ffd166', width:24 - i * 5 });
      }
    }
    if(typeof addPillar === 'function'){
      addPillar(e.x, e.y, '#ffe9b0');
      addPillar(e.x - 48, e.y + 18, '#ffd166');
      addPillar(e.x + 48, e.y + 16, '#ffd166');
      addPillar(e.x, e.y - 26, '#fff6d8');
    }
    /* 금빛 전리품(내공 구슬)이 사방으로 폭발 */
    if(G.gems && G.gems.length < 360){
      for(let i = 0; i < 14; i++){
        const a = i / 14 * Math.PI * 2 + 0.2;
        const sp = 180 + (i % 3) * 70;
        G.gems.push({ x:e.x + Math.cos(a) * 16, y:e.y + Math.sin(a) * 16, v: i % 2 ? 5 : 10,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.86, t:0 });
      }
    }
    if(typeof addText === 'function'){
      addText(e.x, e.y - 66, '금빛 전리품 폭발!', '#ffe9b0', 26);
      addText(e.x, e.y - 102, '無 雙 發 火', '#fff3c4', 20);
    }
    if(typeof screenFlash === 'function') screenFlash('#ffd88a', 0.24);
    if(G.cam) G.cam.shake = Math.max(G.cam.shake || 0, 20);
    /* 연격 피버 발동: 콤보 22 · 쿨다운 0 → 다음 프레임에 v4 피버 연출 재생 */
    G.combo = Math.max(G.combo || 0, 22);
    G.feverCd = 0;
    /* 금빛 비네트 */
    const vig = qs('#v45lootVig');
    if(vig){
      vig.classList.remove('on'); void vig.offsetWidth; vig.classList.add('on');
      V45.lootVig++;
      clearTimeout(v45LootT);
      v45LootT = setTimeout(function(){ vig.classList.remove('on'); }, 1000);
    }
  }catch(err){}
}
try{
  const prevKill = window.killEnemy;
  if(typeof prevKill === 'function'){
    window.killEnemy = function(e, wasCrit){
      const r = prevKill.apply(this, arguments);
      try{ if(e && e.boss) v45BossKillFx(e); }catch(err){}
      return r;
    };
  }
}catch(e){}

/* ======================================================================
   6. 레벨업 선택 카드 — 시너지 / 강화 힌트 배지 (NEW · LV UP · 시너지 · 합성)
   ====================================================================== */
function v45DecorateLevelUp(){
  try{
    const cards = qsa('#choices .choice');
    cards.forEach(function(card){
      if(card.querySelector('.v45badgeRow')) return;
      if(card.classList.contains('evo')) return;
      const nameEl = card.querySelector('.cname'); const name = nameEl ? nameEl.textContent.trim() : '';
      const clvl = (card.querySelector('.clvl') || {}).textContent || '';
      if(clvl.indexOf('즉시 사용') >= 0) return;
      let kind = null, id = null, cur = 0;
      if(typeof WEAPONS !== 'undefined'){ for(const k in WEAPONS){ if(WEAPONS[k].name === name){ kind = 'weapon'; id = k; cur = (G && G.weapons && G.weapons[k]) || 0; break; } } }
      if(!kind && typeof PASSIVES !== 'undefined'){ for(const k in PASSIVES){ if(PASSIVES[k].name === name){ kind = 'passive'; id = k; cur = (G && G.passives && G.passives[k]) || 0; break; } } }
      const badges = [];
      if(cur === 0) badges.push(['new', 'NEW', '']);
      else badges.push(['up', 'LV UP', 'Lv.' + cur + '→' + (cur + 1)]);
      let syn = null;
      if(kind === 'weapon' && typeof SYNERGIES !== 'undefined'){
        syn = SYNERGIES.find(function(s){
          return (s.a === id && ((G.weapons[s.b] || 0) >= 2)) || (s.b === id && ((G.weapons[s.a] || 0) >= 2));
        });
        if(syn) badges.push(['syn', '시너지', syn.name]);
      } else if(kind === 'passive' && typeof EVOLUTIONS !== 'undefined'){
        const evoW = Object.keys(EVOLUTIONS).find(function(w){
          return EVOLUTIONS[w].passive === id && ((G.weapons[w] || 0) >= 3) && !(G.evolved && G.evolved[w]);
        });
        if(evoW) badges.push(['evo', '합성', EVOLUTIONS[evoW].name]);
      }
      if(!badges.length) return;
      const row = document.createElement('span');
      row.className = 'v45badgeRow';
      row.innerHTML = badges.map(function(b){
        return '<span class="v45badge ' + b[0] + '">' + b[1] + (b[2] ? ' <em>' + b[2] + '</em>' : '') + '</span>';
      }).join('');
      card.appendChild(row);
      if(syn) card.classList.add('v45syn');
      V45.levelBadges++;
    });
  }catch(e){}
}
try{
  const prevOpenLevel = window.openLevelUp;
  if(typeof prevOpenLevel === 'function'){
    window.openLevelUp = function(){
      const r = prevOpenLevel.apply(this, arguments);
      try{ v45DecorateLevelUp(); }catch(e){}
      setTimeout(function(){ try{ v45DecorateLevelUp(); }catch(e){} }, 30);
      return r;
    };
  }
}catch(e){}

/* ======================================================================
   7. 문구·콘텐츠 정리 (제거된 '경공' 안내 → 고유 절기)
   ====================================================================== */
function v45ContentFix(){
  try{
    qsa('.mini-how').forEach(function(el){
      if(el.textContent.indexOf('경공') >= 0) el.textContent = '이동 · 자동 공격 · 고유 절기';
    });
    qsa('.howto > div').forEach(function(d){
      if(d.querySelector && d.querySelector('b') && d.querySelector('b').textContent.indexOf('경공') >= 0){
        d.innerHTML = '<b>고유 절기</b>오른쪽 원형 절기 버튼 · Q<br>기력을 100% 채워 발동하면 보스를 크게 부수고 파쇄 게이지가 오릅니다';
      }
    });
  }catch(e){}
}
v45ContentFix();
setTimeout(v45ContentFix, 600);

/* ======================================================================
   8. 버전 라벨 보강 (V4.5)
   ====================================================================== */
function v45Labels(){
  try{
    if(document.title !== '강호특공대 V13.2 — 궁극기 단독·선택 무공·번개/화영 교정') document.title = '강호특공대 V13.2 — 궁극기 단독·선택 무공·번개/화영 교정';
    const sm = qs('.v35brand small'); if(sm && sm.textContent !== 'V6.0') sm.textContent = 'V6.0';
  }catch(e){}
}
setTimeout(v45Labels, 2800); setTimeout(v45Labels, 3400);

/* ======================================================================
   9. 검증용 API
   ====================================================================== */
window.__V45 = {
  version: '4.5',
  state: function(){ return { ultCut:V45.ultCut, bossSeal:V45.bossSeal, bossKills:V45.bossKills, levelBadges:V45.levelBadges, lootVig:V45.lootVig }; },
  cutin: function(){
    const el = qs('#v45ultCut'); if(!el) return null;
    const r = el.getBoundingClientRect();
    return { on: el.classList.contains('on'), rect:[Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      name: (el.querySelector('.v45ucName') || {}).textContent || '', sub: (el.querySelector('.v45ucSub') || {}).textContent || '',
      opacity: Number(getComputedStyle(el).opacity) };
  },
  seal: function(){
    const el = qs('#v45bossSeal'); if(!el) return null;
    const r = el.getBoundingClientRect(); const bb = qs('#bossbar');
    const br = bb ? bb.getBoundingClientRect() : null;
    return { on: el.classList.contains('on'), rect:[Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      bossbarBottom: br ? Math.round(br.bottom) : null,
      overlap: br ? !(r.top >= br.bottom || r.bottom <= br.top) : false,
      text: el.textContent.replace(/\s+/g, ' ').trim() };
  },
  levelBadges: function(){
    return qsa('#choices .choice').map(function(c){
      return { name: ((c.querySelector('.cname') || {}).textContent || '').trim(),
        badges: qsa('.v45badge', c).map(function(b){ return b.textContent.replace(/\s+/g, ' ').trim(); }),
        syn: c.classList.contains('v45syn') };
    });
  },
  ultReadyStyle: function(){
    const b = qs('#v2ult'); if(!b) return null;
    const cs = getComputedStyle(b);
    return { ready: b.classList.contains('ready'), animation: cs.animationName, afterContent: getComputedStyle(b, '::after').content,
      boxShadow: cs.boxShadow, borderColor: cs.borderColor };
  },
  fireCut: function(){ try{ const h = G.hero, u = V2ULTS[h.id]; v45ShowUltCut(h, u[0], h.name + ' · ' + V2RANKS[G.v2.rank] + ' 절기'); return true; }catch(e){ return false; } }
};
})();
