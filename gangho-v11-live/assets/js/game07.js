
/* ======================================================================
   강호특공대 V6.0 — 장비 연성 · 전투 리포트 · 도감 달성 보상 · 킬 마일스톤
   · 1. 장비 연성: 같은 부위·등급 여분 장비 3개 → 다음 등급 1개 (장착 장비 보호)
   · 2. 페이퍼돌 세트 효과 배지: 같은 등급 2/4/6세트 활성 상태 한눈에 (데스크톱+모바일)
   · 3. 전투 리포트: 무공별 레벨/피해 기여 바 · 최대 연격/처치 · 전리품(은전/영석/장비/보옥) · NEW RECORD
   · 4. 도감 수집률 진행 바 + 구간별 달성 보상(은전/영석/보옥 수령)
   · 5. 인게임 킬 마일스톤(50/150/300/500) 수묵 칭호 토스트 + 은전/경험치 보너스
   · 기존 V4.1~V4.5 기능·데이터 100% 보존 (가산 래핑 레이어)
   ====================================================================== */
(function(){
'use strict';
const qs = function(s, r){ return (r || document).querySelector(s); };
const qsa = function(s, r){ return Array.from((r || document).querySelectorAll(s)); };
const V46 = { version:'4.6', milestones:0, fusions:0, codexClaims:0, reportShown:0, lastMilestone:null, lastReport:null, lastFusion:null };
const V46_KEY = 'gangho-v46-state-v1';
const V46_LABEL = ['기본', '레어', '전설', '신화'];
const V46_HANJA = ['凡', '靈', '聖', '神'];
const V46_TIER_COL = ['#bfc8c6', '#85d99d', '#83bcff', '#d2a5ff'];
const V46_DESC = '강호특공대 V6.0 — 장비 연성·세트 효과 배지·무공 기여도 전투 리포트·신기록 배지·도감 수집률 달성 보상·킬 마일스톤 칭호까지 담은 가로형 무협 성장 액션 로그라이트 (고유 절기 컷인 · 보스 인장 · 보옥 스킨 상점)';
const V46S = { codexClaimed:{}, gearSeen:{}, records:{ score:0, combo:0, kills:0, level:0 }, fusions:0 };

/* ---------------------------------------------------------------------
   0. 상태 저장
   --------------------------------------------------------------------- */
function v46Load(){
  try{
    const raw = localStorage.getItem(V46_KEY);
    if(!raw) return;
    const d = JSON.parse(raw);
    if(!d || typeof d !== 'object') return;
    if(d.codexClaimed && typeof d.codexClaimed === 'object') V46S.codexClaimed = d.codexClaimed;
    if(d.gearSeen && typeof d.gearSeen === 'object') V46S.gearSeen = d.gearSeen;
    if(d.records && typeof d.records === 'object'){
      for(const k of ['score','combo','kills','level']) if(typeof d.records[k] === 'number' && isFinite(d.records[k])) V46S.records[k] = d.records[k];
    }
    if(typeof d.fusions === 'number') V46S.fusions = d.fusions;
  }catch(e){}
}
function v46Save(){
  try{ localStorage.setItem(V46_KEY, JSON.stringify(V46S)); }catch(e){}
}
v46Load();

/* 장비 도감 키: slot(0..5) × 12 + 등급(0..3) × 3 + 변형(0..2) = 0..71 */
function v46GearVi(g){
  let vi = 0;
  try{
    const r = Math.max(0, Math.min(3, g.rarity | 0));
    if(typeof g.variant === 'number' && g.variant >= 0){
      const ti = Math.floor(g.variant / 3);
      if(ti === r) vi = (g.variant % 3) | 0;
    }
  }catch(e){}
  return (vi < 0 || vi > 2) ? 0 : vi;
}
function v46GearKey(g){
  try{
    if(!g) return null;
    const r = Math.max(0, Math.min(3, g.rarity | 0));
    return g.slot * 12 + r * 3 + v46GearVi(g);
  }catch(e){ return null; }
}
function v46NoteGear(){
  try{
    if(typeof v2 === 'undefined' || !v2 || !Array.isArray(v2.gear)) return;
    let changed = false;
    for(const g of v2.gear){
      const k = v46GearKey(g);
      if(k != null && !V46S.gearSeen[k]){ V46S.gearSeen[k] = 1; changed = true; }
    }
    if(changed) v46Save();
  }catch(e){}
}
v46NoteGear();

/* ---------------------------------------------------------------------
   1. CSS
   --------------------------------------------------------------------- */
const V46_CSS = `
/* ========== A. 전투 리포트 (#v46report) — 수묵 · 금박 카드 ========== */
#v46report{
  grid-column:2; grid-row:4; margin:0; padding:8px 10px 9px 12px; border-radius:8px; position:relative; overflow:hidden;
  border:1px solid rgba(231,200,126,.34);
  background:
    radial-gradient(ellipse 70% 80% at 0% 0%, rgba(231,200,126,.12), transparent 60%),
    linear-gradient(180deg, rgba(22,19,24,.96), rgba(11,10,14,.96));
  box-shadow: inset 0 1px 0 rgba(255,235,190,.08), 0 6px 18px rgba(0,0,0,.35);
  font-family:"Noto Sans KR",sans-serif; color:#efe6d6;
}
#v46report::before{ content:""; position:absolute; left:0; top:0; bottom:0; width:3px; background:linear-gradient(180deg,#ffe9b0,#b8862e); opacity:.9; }
#v46report::after{ content:""; position:absolute; right:8px; top:6px; width:34px; height:34px; border-radius:50%;
  border:1px dashed rgba(231,200,126,.18); pointer-events:none; }
.v46repHead{ display:flex; align-items:center; gap:5px; margin-bottom:5px; flex-wrap:wrap; min-height:15px; }
.v46repTitle{ font:900 11.5px/1 "Noto Serif KR",serif; color:#ffe6b8; letter-spacing:.14em; text-indent:.02em;
  text-shadow:0 1px 8px rgba(231,200,126,.32); white-space:nowrap; }
.v46recRow{ display:flex; gap:3px; margin-left:auto; flex-wrap:wrap; justify-content:flex-end; align-items:center; }
.v46recPill{ display:inline-flex; align-items:center; padding:2px 7px; border-radius:999px; white-space:nowrap;
  font:900 8px/1 "Noto Sans KR",sans-serif; letter-spacing:.07em; color:#2a1404;
  background:linear-gradient(180deg,#fff3c9,#e2ab4e); border:1px solid #fff6d8;
  box-shadow:0 0 12px rgba(255,200,100,.6), 0 2px 5px rgba(0,0,0,.4);
  animation:v46RecGlow 1.8s ease-in-out infinite; }
.v46recPill.muted{ color:#a99c86; background:rgba(255,240,200,.05); border-color:rgba(231,200,126,.22); box-shadow:none; animation:none; font-weight:700; letter-spacing:.02em; }
.v46recName{ display:inline-flex; align-items:center; padding:2px 6px; border-radius:999px; white-space:nowrap;
  font:900 8px/1 "Noto Sans KR",sans-serif; color:#ffe9b8; border:1px solid rgba(255,220,150,.45); background:rgba(120,86,40,.4); }
@keyframes v46RecGlow{ 0%,100%{ box-shadow:0 0 8px rgba(255,200,100,.35), 0 2px 5px rgba(0,0,0,.4); } 50%{ box-shadow:0 0 18px rgba(255,214,130,.75), 0 2px 5px rgba(0,0,0,.4); } }
.v46repBody{ display:grid; grid-template-columns:minmax(0,1fr) 162px; gap:8px; align-items:stretch; }
.v46dmg{ min-width:0; display:flex; flex-direction:column; gap:3px; }
.v46boxTitle{ font:900 8.8px/1 "Noto Sans KR",sans-serif; color:#d9c39a; letter-spacing:.07em; display:flex; align-items:center; gap:4px; margin-bottom:1px; white-space:nowrap; }
.v46boxTitle small{ font-weight:700; color:#8f8371; letter-spacing:0; font-size:7.8px; }
.v46bar{ display:grid; grid-template-columns:94px minmax(0,1fr) 32px; align-items:center; gap:5px; min-height:13px; }
.v46bar .nm{ display:flex; align-items:center; gap:3px; min-width:0; font:800 9.5px/1.15 "Noto Sans KR",sans-serif; white-space:nowrap; }
.v46bar .nm b{ font-weight:900; }
.v46bar .nm em{ font-style:normal; font-weight:800; font-size:7.6px; color:#ffe6b8; opacity:.92; }
.v46track{ height:6px; border-radius:4px; background:rgba(255,255,255,.08); overflow:hidden; box-shadow:inset 0 1px 2px rgba(0,0,0,.55); }
.v46track i{ display:block; height:100%; border-radius:4px; box-shadow:0 0 8px rgba(255,210,120,.35); }
.v46bar .pct{ font:900 8.8px/1 "Noto Sans KR",sans-serif; color:#ffe6b8; text-align:right; white-space:nowrap; }
.v46dmgEmpty{ font:700 8.5px/1.3 "Noto Sans KR",sans-serif; color:#9c8f7a; padding:6px 0; }
.v46lootBox{ border:1px solid rgba(231,200,126,.22); border-radius:7px; padding:5px 6px 5px; background:rgba(8,7,10,.55);
  display:flex; flex-direction:column; gap:3px; min-width:0; }
.v46lootGrid{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:3px; }
.v46lt{ display:flex; align-items:center; justify-content:space-between; gap:3px; padding:2px 5px; border-radius:5px;
  background:rgba(255,240,200,.05); border:1px solid rgba(231,200,126,.14); white-space:nowrap; }
.v46lt small{ font:700 7.6px/1 "Noto Sans KR",sans-serif; color:#b9a888; }
.v46lt b{ font:900 9.6px/1.1 "Noto Sans KR",sans-serif; color:#ffe9b0; }
.v46lt.jade{ border-color:rgba(143,230,210,.32); background:rgba(60,140,120,.14); }
.v46lt.jade b{ color:#8fe6d2; }
.v46extra{ display:flex; gap:3px 7px; align-items:center; font:800 8px/1.2 "Noto Sans KR",sans-serif; color:#c9b99f; white-space:nowrap; flex-wrap:wrap; }
.v46extra b{ color:#ffe6b8; font-weight:900; }

/* ========== B. 장비 연성 버튼 + 모달 ========== */
.v46fbtn{ display:inline-flex; align-items:center; gap:4px; margin-left:6px; padding:4px 9px; border-radius:999px; cursor:pointer; flex:none;
  border:1px solid rgba(231,200,126,.42); background:rgba(34,26,18,.9); color:#e8d2a6; font:900 9.5px/1 "Noto Sans KR",sans-serif; white-space:nowrap; }
.v46fbtn .ico{ font-size:10px; line-height:1; }
.v46fbtn .cnt{ display:inline-grid; place-items:center; min-width:14px; height:14px; padding:0 3px; border-radius:999px;
  background:rgba(255,240,200,.12); color:#c9b99f; font:900 8px/1 "Noto Sans KR",sans-serif; }
.v46fbtn.ready{ color:#1c1305; background:linear-gradient(180deg,#fbe7b3,#d9ae57); border-color:#fff0c4;
  box-shadow:0 0 14px rgba(255,205,110,.5); animation:v46FbtnPulse 1.9s ease-in-out infinite; }
.v46fbtn.ready .cnt{ background:#5a3f17; color:#ffe9b0; }
@keyframes v46FbtnPulse{ 0%,100%{ box-shadow:0 0 8px rgba(255,205,110,.3); } 50%{ box-shadow:0 0 18px rgba(255,220,140,.75); } }
.v46fm{ position:fixed; inset:0; z-index:230; display:flex; align-items:center; justify-content:center; padding:8px;
  background:radial-gradient(ellipse at 50% 40%, rgba(10,8,10,.72), rgba(4,3,5,.88)); }
.v46fm.hidden{ display:none!important; }
.v46fmPanel{ width:min(780px,95vw); max-height:calc(100dvh - 12px); display:flex; flex-direction:column; gap:3px;
  padding:10px 12px 7px; border-radius:12px; border:1px solid rgba(231,200,126,.44);
  background:
    radial-gradient(ellipse 80% 42% at 50% -8%, rgba(231,200,126,.14), transparent 62%),
    linear-gradient(180deg,#16141a,#0c0b0f);
  box-shadow:0 24px 70px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,235,190,.1); color:#efe6d6; font-family:"Noto Sans KR",sans-serif; }
.v46fmHead{ display:flex; align-items:center; gap:8px; }
.v46fmTitle{ display:flex; align-items:baseline; gap:7px; flex-wrap:wrap; }
.v46fmTitle b{ font:900 17px/1.1 "Noto Serif KR",serif; color:#f7e6c4; letter-spacing:.02em; text-shadow:0 1px 10px rgba(231,200,126,.25); }
.v46fmTitle small{ font:800 9.5px/1.2 "Noto Sans KR",sans-serif; color:#c9b08a; }
.v46fmClose{ margin-left:auto; padding:5px 10px; border-radius:7px; cursor:pointer; border:1px solid rgba(231,200,126,.36);
  background:rgba(24,18,16,.8); color:#ffe1a8; font:800 10px/1 "Noto Sans KR",sans-serif; white-space:nowrap; }
.v46fmRule{ margin:1px 0 4px; font:700 8.8px/1.42 "Noto Sans KR",sans-serif; color:#bca987; }
.v46fmRule b{ color:#ffe6b8; }
.v46fmBody{ flex:1 1 auto; min-height:0; overflow-y:auto; padding-right:3px; scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v46fmSecTitle{ margin:4px 0 3px; font:900 10px/1.2 "Noto Serif KR",serif; color:#ffe6b8; display:flex; align-items:center; gap:5px; }
.v46fmSecTitle b{ color:#fff3cf; }
.v46fmSecTitle small{ font:700 8px/1 "Noto Sans KR",sans-serif; color:#a99a80; }
.v46fmGrid{ display:grid; grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); gap:5px 7px; }
.v46fmCard{ display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto; align-items:center; gap:5px;
  padding:5px 6px; border-radius:8px; border:1px solid rgba(231,200,126,.2);
  background:linear-gradient(180deg, rgba(30,26,25,.92), rgba(15,13,15,.95)); }
.v46fmCard.near{ opacity:.75; }
.v46fmSide{ display:flex; align-items:center; gap:4px; min-width:0; }
.v46fmBadge{ flex:none; width:22px; height:22px; display:grid; place-items:center; border-radius:6px; border:1.5px solid;
  background:rgba(10,8,10,.6); font:900 10px/1 "Noto Serif KR",serif; }
.v46fmSide .tx{ display:flex; flex-direction:column; gap:1px; min-width:0; }
.v46fmSide .tx b{ font:800 9.5px/1.15 "Noto Sans KR",sans-serif; color:#f6e8cd; white-space:nowrap; }
.v46fmSide .tx small{ font:700 7.5px/1.15 "Noto Sans KR",sans-serif; color:#a99a80; white-space:nowrap; }
.v46fmArrow{ font-size:11px; color:#c8a45d; }
.v46fmBtn{ padding:5px 9px; border:0; border-radius:6px; cursor:pointer; font:900 9.5px/1 "Noto Sans KR",sans-serif; white-space:nowrap;
  color:#1c1305; background:linear-gradient(180deg,#fbe7b3,#d9ae57); box-shadow:0 0 12px rgba(255,205,110,.4); }
.v46fmBtn:disabled{ background:#2a2620; color:#80776a; box-shadow:none; cursor:default; }
.v46fmEmpty{ padding:16px 8px; text-align:center; font:700 10px/1.65 "Noto Sans KR",sans-serif; color:#bca987; }
.v46fmEmpty b{ color:#ffe6b8; }
.v46fmFoot{ flex:0 0 auto; min-height:13px; }
#v46fmMsg{ display:block; font:800 9px/1.3 "Noto Sans KR",sans-serif; color:#ffe6b8; text-align:center; }
#v46fmMsg:empty{ display:none; }

/* ========== C. 페이퍼돌 세트 효과 배지 (2/4/6세트) ========== */
#v41doll .v41dollStats .sets{ display:none!important; }
.v46setDesk{ margin-top:5px; padding-top:4px; border-top:1px solid rgba(231,200,126,.16); }
.v46sdHead{ display:flex; align-items:center; gap:5px; flex-wrap:wrap; margin-bottom:3px; }
.v46sdHead b{ font:900 9.5px/1 "Noto Serif KR",serif; color:#ffe6b8; letter-spacing:.02em; white-space:nowrap; }
.v46sdActive{ font:800 8.4px/1.2 "Noto Sans KR",sans-serif; color:#a99a80; white-space:nowrap; }
.v46sdActive.on{ color:#1c1305; background:linear-gradient(180deg,#fbe7b3,#d9ae57); border:1px solid #fff0c4; border-radius:999px;
  padding:2px 7px; font-weight:900; box-shadow:0 0 10px rgba(255,205,110,.4); }
.v46sdActive em{ font-style:normal; font-weight:800; margin-left:4px; opacity:.86; font-size:7.4px; }
.v46sdActive:not(.on) em{ display:none; }
.v46sdRows{ display:flex; flex-direction:column; gap:1px; }
.v46sdRow{ display:flex; align-items:center; gap:2px; }
.v46sdRow .nm{ flex:1 1 auto; font:800 8px/1.15 "Noto Sans KR",sans-serif; color:#b9a888; white-space:nowrap; }
.v46sdRow .nm b{ color:var(--c,#ffe6b8); font-weight:900; }
.v46sdRow.on .nm{ color:#e8d5b0; }
.v46sdRow .th{ flex:none; font-style:normal; font:800 6.9px/1 "Noto Sans KR",sans-serif; color:#8a7f6d;
  border:1px solid rgba(231,200,126,.16); border-radius:999px; padding:1.4px 4px; white-space:nowrap; background:rgba(255,240,200,.03); }
.v46sdRow .th.on{ color:#1c1305; background:linear-gradient(180deg,#ffe9b0,#d4a94d); border-color:#fff3cf; font-weight:900;
  box-shadow:0 0 8px rgba(255,205,110,.45); }
.v46sdEmpty{ font:700 8.2px/1.3 "Noto Sans KR",sans-serif; color:#9c8f7a; }
.v46sdLine{ display:none; font:800 8px/1.25 "Noto Sans KR",sans-serif; color:#e8d5b0; white-space:normal; }
.v46sdLine b{ color:#ffe6b8; font-weight:900; margin-right:3px; }
@media (max-height:520px){
  .v46sdHead{ display:none!important; }
  .v46sdRows{ display:none!important; }
  .v46sdLine{ display:block; font-size:7.4px; line-height:1.2; }
  .v46setDesk{ margin-top:2px; padding-top:2px; }
  .v46fbtn{ margin-left:auto; padding:2px 6px; font-size:8px; gap:3px; }
  .v46fbtn .ico{ font-size:8px; }
  .v46fbtn .cnt{ min-width:12px; height:12px; font-size:7px; }
  #v2camp.v41dollOn .v41dollInvHead .hint{ display:none!important; }
  .v46fmPanel{ padding:6px 8px 5px; border-radius:9px; }
  .v46fmTitle b{ font-size:13px; } .v46fmTitle small{ font-size:8px; }
  .v46fmClose{ padding:3px 7px; font-size:8.5px; }
  .v46fmRule{ font-size:7.4px; line-height:1.4; margin:0 0 2px; }
  .v46fmSecTitle{ font-size:8.5px; margin:2px 0 2px; } .v46fmSecTitle small{ font-size:7px; }
  .v46fmGrid{ grid-template-columns:repeat(auto-fill,minmax(326px,1fr)); gap:3px 5px; }
  .v46fmCard{ padding:3px 4px; gap:3px; border-radius:6px; }
  .v46fmBadge{ width:18px; height:18px; font-size:8.5px; }
  .v46fmSide .tx b{ font-size:8.4px; } .v46fmSide .tx small{ font-size:6.8px; }
  .v46fmArrow{ font-size:9px; }
  .v46fmBtn{ padding:4px 7px; font-size:8.2px; }
  .v46fmEmpty{ font-size:8.5px; padding:10px 6px; }
  #v46fmMsg{ font-size:8px; }
}

/* ========== D. 전투 리포트 반응형 (모바일 844×390) ========== */
@media (max-height:520px){
  #v46report{ padding:5px 6px 5px 8px!important; border-radius:6px; }
  .v46repHead{ margin-bottom:3px; gap:3px; min-height:12px; }
  .v46repTitle{ font-size:9.2px; letter-spacing:.08em; }
  .v46recPill{ font-size:6.8px; padding:1.5px 5px; }
  .v46recName{ font-size:6.8px; padding:1.5px 4px; }
  .v46repBody{ grid-template-columns:minmax(0,1fr) 142px; gap:5px; }
  .v46dmg{ gap:2px; }
  .v46boxTitle{ font-size:7.2px; margin-bottom:0; }
  .v46boxTitle small{ font-size:6.4px; }
  .v46bar{ grid-template-columns:72px minmax(0,1fr) 25px; gap:3px; min-height:10px; }
  .v46bar .nm{ font-size:7.6px; gap:2px; }
  .v46bar .nm em{ font-size:6.2px; }
  .v46track{ height:4.6px; border-radius:3px; }
  .v46bar .pct{ font-size:7px; }
  .v46dmgEmpty{ font-size:7px; padding:2px 0; }
  .v46lootBox{ padding:3px 4px 3px; gap:2px; border-radius:5px; }
  .v46lootGrid{ gap:2px; }
  .v46lt{ padding:1px 3px; border-radius:4px; }
  .v46lt small{ font-size:6.4px; } .v46lt b{ font-size:8px; }
  .v46extra{ font-size:6.6px; gap:2px 5px; }
  .v46bonusline{ font-size:7px!important; }
}
.v46bonusline{ margin-top:2px; font:800 8.5px/1.3 "Noto Sans KR",sans-serif; color:#ffe1a8; }

/* ========== E. 도감 수집률 & 달성 보상 (#v46codexBar) ========== */
#v46codexBar{
  margin:0 0 8px; padding:8px 10px 8px; border-radius:9px; position:relative;
  border:1px solid rgba(231,200,126,.36);
  background:
    radial-gradient(ellipse 70% 80% at 0% 0%, rgba(231,200,126,.14), transparent 60%),
    linear-gradient(180deg, rgba(24,20,20,.96), rgba(12,10,13,.96));
  box-shadow: inset 0 1px 0 rgba(255,235,190,.08), 0 4px 14px rgba(0,0,0,.32);
  font-family:"Noto Sans KR",sans-serif;
}
.v46cbTop{ display:flex; align-items:center; gap:4px 9px; flex-wrap:wrap; margin-bottom:5px; }
.v46cbTitle{ display:flex; align-items:baseline; gap:5px; white-space:nowrap; }
.v46cbTitle b{ font:900 11px/1 "Noto Serif KR",serif; color:#ffe6b8; letter-spacing:.02em; }
.v46cbTitle strong{ font:900 16px/1 "Noto Serif KR",serif; color:#fff3cf; text-shadow:0 0 14px rgba(255,200,100,.55); }
.v46cbTitle small{ font:800 8.6px/1 "Noto Sans KR",sans-serif; color:#c9b08a; }
.v46cbCats{ display:flex; gap:3px 7px; flex-wrap:wrap; font:700 8.6px/1.15 "Noto Sans KR",sans-serif; color:#b9a888; }
.v46cbCats span{ white-space:nowrap; }
.v46cbCats b{ color:#ffe1a8; font-weight:900; }
.v46cbWallet{ margin-left:auto; font:800 8.6px/1 "Noto Sans KR",sans-serif; color:#d9c39a; white-space:nowrap; }
.v46cbBar{ position:relative; height:8px; border-radius:5px; background:rgba(255,255,255,.08); overflow:hidden; margin:0 0 6px; box-shadow: inset 0 1px 2px rgba(0,0,0,.5); }
.v46cbBar i{ display:block; height:100%; border-radius:5px; background:linear-gradient(90deg,#9a7436,#e7c87e 55%,#fff7dd); box-shadow:0 0 10px rgba(240,205,124,.55); transition:width .35s ease; }
.v46cbBar em{ position:absolute; top:0; bottom:0; width:1.5px; background:rgba(10,8,10,.7); transform:translateX(-50%); }
.v46cbBar em.on{ background:#fff8e0; }
.v46cbTiers{ display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:4px; }
.v46ct{ display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:4px 2px 3px; border-radius:7px; cursor:pointer;
  border:1px solid rgba(231,200,126,.2); background:rgba(255,240,200,.045); color:#c9b99f; font-family:"Noto Sans KR",sans-serif; }
.v46ct .top{ display:flex; align-items:center; gap:3px; white-space:nowrap; }
.v46ct .top b{ font:900 10px/1 "Noto Sans KR",sans-serif; color:#e8d5b0; }
.v46ct .top i{ font-style:normal; font:800 7.2px/1 "Noto Sans KR",sans-serif; color:#9c8f7a; }
.v46ct .rw{ display:flex; align-items:center; justify-content:center; gap:2px 3px; flex-wrap:wrap; font:800 7.2px/1.1 "Noto Sans KR",sans-serif; white-space:nowrap; }
.v46ct .rw .sil{ color:#ffe1a8; } .v46ct .rw .sto{ color:#9fdcff; } .v46ct .rw .jad{ color:#8fe6d2; }
.v46ct.locked{ opacity:.55; cursor:default; }
.v46ct.can{ border-color:#ffe9b0; background:linear-gradient(180deg,rgba(231,200,126,.24),rgba(120,86,40,.2)); box-shadow:0 0 14px rgba(255,205,110,.35); animation:v46CanPulse 1.6s ease-in-out infinite; }
.v46ct.can .top b{ color:#fff3cf; }
.v46ct.can .top i{ color:#1c1305; background:linear-gradient(180deg,#fff1c2,#e0a84a); padding:2px 5px; border-radius:999px; font-weight:900; }
.v46ct.claimed{ border-color:rgba(143,230,200,.32); background:rgba(60,120,100,.14); opacity:.82; cursor:default; }
.v46ct.claimed .top i{ color:#8fe6c0; font-weight:900; }
@keyframes v46CanPulse{ 0%,100%{ box-shadow:0 0 8px rgba(255,205,110,.25); } 50%{ box-shadow:0 0 18px rgba(255,215,130,.6); } }
#v46cbMsg{ font:800 8.5px/1.2 "Noto Sans KR",sans-serif; color:#ffe6b8; margin-top:4px; }
#v46cbMsg:empty{ display:none; }
@media (max-height:520px){
  #v46codexBar{ margin:0 0 5px; padding:5px 7px 5px; border-radius:7px; }
  .v46cbTop{ margin-bottom:3px; gap:2px 6px; }
  .v46cbTitle b{ font-size:9px; } .v46cbTitle strong{ font-size:13px; } .v46cbTitle small{ font-size:7.2px; }
  .v46cbCats{ font-size:7.2px; gap:2px 5px; }
  .v46cbWallet{ font-size:7.2px; }
  .v46cbBar{ height:6px; margin-bottom:4px; }
  .v46cbTiers{ gap:3px; }
  .v46ct{ padding:2.5px 1px 2px; border-radius:5px; gap:1px; }
  .v46ct .top b{ font-size:8.2px; } .v46ct .top i{ font-size:6.2px; }
  .v46ct .rw{ font-size:6.3px; gap:1px 2px; }
  #v46cbMsg{ font-size:7.4px; margin-top:2px; }
}

/* ========== F. 인게임 킬 마일스톤 토스트 ========== */
#v46milestone{ position:fixed; left:50%; top:31%; transform:translate(-50%,-50%); z-index:90; pointer-events:none; opacity:0; width:min(540px,86vw); }
#v46milestone.on{ animation:v46msLife 2.3s cubic-bezier(.2,.9,.2,1) both; }
@keyframes v46msLife{
  0%{ opacity:0; transform:translate(-50%,-50%) scale(1.24); filter:blur(5px); }
  10%{ opacity:1; transform:translate(-50%,-50%) scale(.97); filter:blur(0); }
  17%{ transform:translate(-50%,-50%) scale(1); }
  78%{ opacity:1; transform:translate(-50%,-50%) scale(1); }
  100%{ opacity:0; transform:translate(-50%,-52%) scale(1.02); filter:blur(1px); }
}
#v46milestone .v46msInk{ position:relative; display:flex; flex-direction:column; align-items:center; gap:1px; padding:10px 26px 11px; }
#v46milestone .v46msInk::before{ content:""; position:absolute; inset:-4px -4% -6px -4%; z-index:-1;
  background:linear-gradient(90deg, rgba(6,5,7,0), rgba(8,7,9,.92) 12%, rgba(10,9,11,.96) 50%, rgba(8,7,9,.92) 88%, rgba(6,5,7,0));
  clip-path:polygon(0 48%,3% 30%,9% 16%,22% 9%,40% 14%,56% 5%,72% 11%,86% 10%,94% 24%,100% 46%,97% 68%,90% 84%,76% 92%,58% 88%,40% 95%,22% 90%,9% 82%,3% 68%);
  filter:blur(.4px) drop-shadow(0 6px 14px rgba(0,0,0,.6)); }
#v46milestone .v46msInk::after{ content:""; position:absolute; left:14%; right:14%; bottom:1px; height:1.5px;
  background:linear-gradient(90deg, transparent, #d9b56a 22%, #ffe9b0 50%, #d9b56a 78%, transparent); box-shadow:0 0 10px rgba(240,200,120,.7); opacity:.9; }
#v46milestone .v46msKills{ font:900 8.5px/1 "Noto Sans KR",sans-serif; color:#e7c87e; letter-spacing:.3em; text-indent:.3em; text-shadow:0 1px 3px #000; }
#v46milestone .v46msTitle{ font-family:"Noto Serif KR",serif; font-weight:900; font-size:clamp(26px,4vw,40px); line-height:1.08; letter-spacing:.08em; text-indent:.08em;
  color:#fff0cf; background:linear-gradient(180deg,#fffdf4 0%,#ffe8b0 46%,#e2b25f 100%); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
  filter:drop-shadow(0 2px 0 #1a0b05) drop-shadow(0 0 16px rgba(240,190,90,.55)); white-space:nowrap; }
#v46milestone .v46msSub{ font:800 9.5px/1.2 "Noto Sans KR",sans-serif; color:#f0d7a6; letter-spacing:.05em; text-shadow:0 1px 3px #000; white-space:nowrap; }
@media (max-height:520px){
  #v46milestone{ top:30%; width:min(430px,80vw); }
  #v46milestone .v46msInk{ padding:6px 16px 7px; }
  #v46milestone .v46msKills{ font-size:7px; }
  #v46milestone .v46msTitle{ font-size:clamp(20px,3.8vw,30px); }
  #v46milestone .v46msSub{ font-size:7.6px; }
}

/* ========== G. 결과 화면 그리드 재배치 (데스크톱 · 모바일) ========== */
#resultscreen .panel{
  width:min(980px,96vw)!important; max-height:calc(100dvh - 20px);
  grid-template-columns:134px minmax(0,1fr) 284px!important;
  grid-template-rows:auto auto auto auto auto auto;
  gap:6px 14px!important; padding:13px 18px 12px!important; align-items:start; overflow:auto;
}
#resultscreen #resultimg{ grid-column:1; grid-row:1 / span 4; width:134px!important; height:182px!important; object-fit:cover; object-position:center 12%; margin:0!important; border-radius:8px; }
#resultscreen #resulttitle{ grid-column:2; grid-row:1; font-size:25px!important; margin:0; text-align:left; line-height:1.1; }
#resultscreen #resultgrade{ grid-column:3; grid-row:1; justify-self:end; margin:0; text-align:right; }
#resultscreen #resultgrade b{ font-size:50px; }
#resultscreen #resultgrade span{ font-size:9.5px; letter-spacing:.18em; text-align:right; }
#resultscreen #resultsub{ grid-column:2; grid-row:2; margin:0; font-size:12px; text-align:left; line-height:1.3; }
#resultscreen #resultstats{ grid-column:2; grid-row:3; margin:0; grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px; max-width:none; }
#resultscreen #resultstats div{ padding:5px 4px; border-radius:5px; }
#resultscreen #resultstats b{ font-size:16px; }
#resultscreen #resultstats span{ font-size:9px; letter-spacing:.01em; }
#resultscreen #v46report{ grid-column:2; grid-row:4; }
#resultscreen #resultbuild{ grid-column:2; grid-row:5; margin:0; padding:6px 9px; font-size:11px; text-align:left; line-height:1.42; max-height:none; overflow:visible; }
#resultscreen #v2result{ grid-column:3; grid-row:2 / span 4; margin:0; padding:8px 10px; font-size:10.5px; line-height:1.45; max-height:none; overflow:visible; align-self:start; }
#resultscreen #v2result h3{ font-size:12.5px; margin:0 0 3px; }
#resultscreen .menucol{ grid-column:2 / span 2; grid-row:6; flex-direction:row; flex-wrap:wrap; justify-content:center; align-items:stretch; gap:8px; margin:2px 0 0; }
#resultscreen .menubtn{ width:auto!important; flex:1 1 140px; min-height:38px; padding:8px 14px!important; font-size:13px!important; letter-spacing:.04em!important; text-indent:0!important; border-radius:6px!important; }
#resultscreen .menubtn#nextbtn{ flex:1.25 1 180px; }
@media (max-height:520px){
  #resultscreen{ padding:4px!important; align-items:center; overflow:hidden; }
  #resultscreen .panel{
    width:min(836px,98vw)!important; max-height:calc(100dvh - 8px)!important;
    grid-template-columns:78px minmax(0,1fr) 210px!important;
    grid-template-rows:auto auto auto auto auto auto;
    gap:3px 8px!important; padding:6px 9px!important; overflow:auto!important; border-radius:7px;
  }
  #resultscreen #resultimg{ grid-column:1; grid-row:1 / span 5; width:78px!important; height:110px!important; margin:0!important; border-radius:5px; }
  #resultscreen #resulttitle{ grid-column:2; grid-row:1; font-size:17.5px!important; line-height:1.1; }
  #resultscreen #resultgrade{ grid-column:3; grid-row:1; justify-self:end; }
  #resultscreen #resultgrade b{ font-size:33px!important; }
  #resultscreen #resultgrade span{ font-size:7px!important; letter-spacing:.1em; }
  #resultscreen #resultsub{ grid-column:2; grid-row:2; font-size:8.6px!important; line-height:1.25; }
  #resultscreen #resultstats{ grid-column:2; grid-row:3; gap:3px!important; }
  #resultscreen #resultstats div{ padding:2px 2px!important; border-radius:4px!important; }
  #resultscreen #resultstats b{ font-size:10.5px!important; line-height:1.1; }
  #resultscreen #resultstats span{ font-size:6.8px!important; line-height:1.15; letter-spacing:0!important; }
  #resultscreen #resultbuild{ grid-column:2; grid-row:5; padding:2px 5px!important; font-size:7.8px!important; line-height:1.26!important; max-height:none; overflow:visible; }
  #resultscreen #v2result{ grid-column:3; grid-row:2 / span 4; padding:4px 6px!important; font-size:7.8px!important; line-height:1.3!important; max-height:none!important; overflow:visible!important; }
  #resultscreen #v2result h3{ font-size:9.5px!important; margin:0 0 1px!important; }
  #resultscreen #v2result .v2loot{ font-size:7.6px!important; margin-top:0!important; }
  #resultscreen #v2result .v22resultmode{ font-size:7.8px!important; margin-bottom:1px!important; }
  #resultscreen #v2result .v2muted{ font-size:7.2px; }
  #resultscreen #v2result .v21bonus{ font-size:7.4px; }
  #resultscreen .menucol{ grid-column:2 / span 2; grid-row:6; gap:4px!important; margin-top:1px!important; }
  #resultscreen .menubtn{ min-height:24px!important; padding:3px 7px!important; font-size:9px!important; flex:1 1 90px; letter-spacing:.02em!important; }
  #resultscreen .menubtn#nextbtn{ flex:1.2 1 130px; }
}

@media (max-width:700px) and (orientation:portrait){
  #resultscreen .panel{ grid-template-columns:minmax(0,1fr)!important; }
  #resultscreen #resultimg{ grid-column:1!important; grid-row:auto!important; width:100px!important; height:130px!important; justify-self:center; }
  #resultscreen #resulttitle, #resultscreen #resultsub, #resultscreen #resultstats, #resultscreen #resultbuild, #resultscreen #v2result, #resultscreen #v46report, #resultscreen #resultgrade, #resultscreen .menucol{ grid-column:1!important; grid-row:auto!important; }
  #resultscreen #resultgrade{ justify-self:end; }
}
@media (prefers-reduced-motion:reduce){
  #v46milestone.on, .v46fbtn.ready, .v46ct.can, .v46recPill{ animation:none!important; }
  #v46milestone.on{ opacity:1; }
}
`;
try{ if(!qs('#v46css')){ const st = document.createElement('style'); st.id = 'v46css'; st.textContent = V46_CSS; document.head.appendChild(st); } }catch(e){}

/* ---------------------------------------------------------------------
   2. DOM 마운트 (마일스톤 토스트 · 연성 모달)
   --------------------------------------------------------------------- */
const wrapEl = qs('#wrap') || document.body;
if(!qs('#v46milestone') && wrapEl){
  const ms = document.createElement('div');
  ms.id = 'v46milestone'; ms.setAttribute('role', 'status'); ms.setAttribute('aria-live', 'polite');
  ms.innerHTML = '<div class="v46msInk"><span class="v46msKills"></span><b class="v46msTitle"></b><span class="v46msSub"></span></div>';
  wrapEl.appendChild(ms);
}
if(!qs('#v46fusion')){
  const fm = document.createElement('div');
  fm.id = 'v46fusion'; fm.className = 'v46fm hidden'; fm.setAttribute('role', 'dialog'); fm.setAttribute('aria-modal', 'true'); fm.setAttribute('aria-label', '장비 연성');
  fm.innerHTML = '<div class="v46fmPanel">'
    + '<header class="v46fmHead"><div class="v46fmTitle"><b>장비 연성</b><small>같은 등급 여분 장비 3개 → 다음 등급 1개</small></div>'
    + '<button type="button" class="v46fmClose" data-v46fusion="close" aria-label="장비 연성 닫기">닫기 ✕</button></header>'
    + '<p class="v46fmRule">· 같은 <b>부위 · 등급</b>의 여분 장비 3개를 합쳐 한 등급 위 장비를 얻습니다.<br>· <b>장착 중인 장비는 재료로 쓰이지 않습니다.</b> 결과는 새 장비(+0)로 생성되며, 최고 등급(신화)은 연성할 수 없습니다.</p>'
    + '<div class="v46fmBody" id="v46fmBody"></div>'
    + '<div class="v46fmFoot"><span id="v46fmMsg" role="status"></span></div></div>';
  document.body.appendChild(fm);
}

/* ---------------------------------------------------------------------
   3. 전투 런 추적: 무공별 피해 기여도 · 기록 스냅샷 · 보옥 · 리포트
   --------------------------------------------------------------------- */
V46.run = {
  dmg:{}, other:0, total:0, sig:'', cmap:null, milestones:{}, bonusSilver:0, bonusXp:0, jade:0,
  prev:{ score:0, combo:0, kills:0, level:0 }, clearedBefore:false, closed:true, startStage:1
};

function v46StartRun(g){
  const run = V46.run;
  run.dmg = {}; run.other = 0; run.total = 0; run.sig = ''; run.cmap = null;
  run.milestones = {}; run.bonusSilver = 0; run.bonusXp = 0; run.jade = 0;
  run.closed = false;
  let b = null; try{ b = best; }catch(e){}
  run.prev = {
    score: V46S.records.score || 0,
    combo: V46S.records.combo || 0,
    kills: Math.max(V46S.records.kills || 0, (b && b.kills) || 0),
    level: Math.max(V46S.records.level || 0, (b && b.level) || 0)
  };
  let cb = false, stage = 1;
  try{
    stage = (g && g.cfg && g.cfg.stage) || 1;
    const m = (g && g.v2 && typeof g.v2.mode === 'number') ? g.v2.mode : 0;
    if(v2 && v2.diffClears && Array.isArray(v2.diffClears[m])) cb = v2.diffClears[m].indexOf(stage) >= 0;
  }catch(e){}
  run.clearedBefore = cb;
  run.startStage = stage;
}
try{
  const prevNew = window.newGame;
  if(typeof prevNew === 'function'){
    window.newGame = function(heroIdx, stage){
      const g = prevNew.apply(this, arguments);
      try{ v46StartRun(g); }catch(e){}
      return g;
    };
  }
}catch(e){}

/* ---- 무공별 피해 기여도 (damageEnemy 래핑: srcColor → 보유 무공 색 매칭 + 투사체 kind 보정) ---- */
const V46_KIND_WID = { sword:'sword', shuriken:'shuriken', boomerang:'boomerang', fan:'fan', needle:'needle', demonsword:'demonsword', butterfly:'butterfly', moonblade:'moonblade', talisman:'talisman', spear:'spear', ink:'inksword' };
const V46_AMBIG_COL = { '#ff7a8a':1, '#ffd166':1 };
function v46ProjSourceFor(e){
  try{
    const projs = (typeof G !== 'undefined' && G) ? G.projs : null;
    if(!projs || !projs.length || !e || e.id == null) return null;
    let bestWid = null, bestD = 1e9;
    for(let i = 0; i < projs.length; i++){
      const p = projs[i];
      if(!p || !p.kind || !p.hit || typeof p.hit.has !== 'function') continue;
      if(!p.hit.has(e.id)) continue;
      const dx = Math.abs((p.x || 0) - e.x), dy = Math.abs((p.y || 0) - e.y);
      const lim = (p.r || 16) + (e.r || 14) + 110;
      if(dx > lim || dy > lim) continue;
      const wid = (p.kind === 'elderblade') ? (p.wid || null) : (V46_KIND_WID[p.kind] || null);
      if(!wid) continue;
      const dd = dx + dy;
      if(dd < bestD){ bestD = dd; bestWid = wid; }
    }
    return bestWid;
  }catch(err){}
  return null;
}
function v46AttrDmg(srcColor, dealt, e){
  const run = V46.run;
  let sig = '';
  try{ for(const id in G.weapons) sig += id + (G.weapons[id] | 0) + (G.evolved && G.evolved[id] ? '✦' : '') + ','; }catch(e){}
  if(run.sig !== sig){
    run.sig = sig;
    const cmap = {};
    try{
      for(const id in G.weapons){
        const cols = [];
        if(typeof WEAPONS !== 'undefined' && WEAPONS[id] && WEAPONS[id].color) cols.push(String(WEAPONS[id].color).toLowerCase());
        if(G.evolved && G.evolved[id] && typeof EVOLUTIONS !== 'undefined' && EVOLUTIONS[id] && EVOLUTIONS[id].color){
          const ec = String(EVOLUTIONS[id].color).toLowerCase();
          if(cols.indexOf(ec) < 0) cols.push(ec);
        }
        for(const c of cols){ (cmap[c] = cmap[c] || []).push(id); }
      }
    }catch(e){}
    run.cmap = cmap;
  }
  const key = srcColor ? String(srcColor).toLowerCase() : '';
  const hit = run.cmap ? run.cmap[key] : null;
  if(e && (V46_AMBIG_COL[key] || !hit || hit.length > 1)){
    const src = v46ProjSourceFor(e);
    if(src && G.weapons && G.weapons[src] != null){
      run.dmg[src] = (run.dmg[src] || 0) + dealt;
      run.total += dealt;
      return;
    }
  }
  if(hit && hit.length === 1){
    run.dmg[hit[0]] = (run.dmg[hit[0]] || 0) + dealt;
  } else if(hit && hit.length > 1){
    const share = dealt / hit.length;
    for(const id of hit) run.dmg[id] = (run.dmg[id] || 0) + share;
  } else {
    run.other += dealt;
  }
  run.total += dealt;
}
try{
  const prevDmg = window.damageEnemy;
  if(typeof prevDmg === 'function'){
    window.damageEnemy = function(e, rawDmg, kbAngle, kbPower, srcColor, opts){
      let before = 0; try{ before = e ? e.hp : 0; }catch(err){}
      const ret = prevDmg.apply(this, arguments);
      try{
        if(e && before > 0 && !(V46.run && V46.run.closed)){
          const dealt = before - Math.max(0, e.hp);
          if(dealt > 0) v46AttrDmg(srcColor, dealt, e);
        }
      }catch(err){}
      return ret;
    };
  }
}catch(e){}

/* ---- 인게임 킬 마일스톤 ---- */
const V46_MILESTONES = [
  { kills:50,  title:'초출강호!', sub:'50킬 돌파',  silver:30,  xp:20 },
  { kills:150, title:'백인참!',   sub:'150킬 돌파', silver:80,  xp:45 },
  { kills:300, title:'무림고수!', sub:'300킬 돌파', silver:150, xp:80 },
  { kills:500, title:'천하제일!', sub:'500킬 돌파', silver:300, xp:150 }
];
let v46MsT = null;
function v46ShowMilestone(m, atKills){
  try{
    const el = qs('#v46milestone'); if(!el) return;
    const ke = el.querySelector('.v46msKills'), te = el.querySelector('.v46msTitle'), se = el.querySelector('.v46msSub');
    if(ke) ke.textContent = m.kills + ' KILL';
    if(te) te.textContent = m.title;
    if(se) se.textContent = m.sub + ' · 은전 +' + m.silver + ' · 경험치 +' + m.xp;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    V46.lastMilestone = { kills:m.kills, atKills:atKills, title:m.title, sub:m.sub, silver:m.silver, xp:m.xp, on:true };
    clearTimeout(v46MsT);
    v46MsT = setTimeout(function(){ try{ el.classList.remove('on'); if(V46.lastMilestone) V46.lastMilestone.on = false; }catch(e){} }, 2350);
  }catch(e){}
}
function v46CheckMilestones(){
  try{
    if(typeof G === 'undefined' || !G || typeof screen === 'undefined' || screen !== 'playing') return;
    const k = G.kills | 0;
    const run = V46.run; if(!run || run.closed) return;
    for(const m of V46_MILESTONES){
      if(k >= m.kills && !run.milestones[m.kills]){
        run.milestones[m.kills] = 1;
        run.bonusSilver += m.silver; run.bonusXp += m.xp;
        try{ v2.silver = (v2.silver || 0) + m.silver; v2Save(); }catch(e){}
        try{ if(typeof gainXp === 'function') gainXp(m.xp); G.score = (G.score || 0) + 40; }catch(e){}
        try{ AudioSys.comboSfx(m.kills); }catch(e){}
        v46ShowMilestone(m, k);
        V46.milestones++;
      }
    }
  }catch(e){}
}
try{
  const prevKill = window.killEnemy;
  if(typeof prevKill === 'function'){
    window.killEnemy = function(e, wasCrit){
      const r = prevKill.apply(this, arguments);
      try{ v46CheckMilestones(); }catch(err){}
      return r;
    };
  }
}catch(e){}

/* ---- 결과 화면: 전리품 파싱 · 기록 갱신 · 리포트 렌더 ---- */
function v46ParseLoot(){
  const out = { silver:0, stones:0, xp:0, gear:0, gearNames:[] };
  try{
    const el = qs('#v2result'); if(!el) return out;
    const txt = el.textContent || '';
    let m = txt.match(/은전\s*\+([\d,]+)/); if(m) out.silver = parseInt(m[1].replace(/,/g, ''), 10) || 0;
    m = txt.match(/영석\s*\+(\d+)/); if(m) out.stones = parseInt(m[1], 10) || 0;
    m = txt.match(/수련\s*\+(\d+)/); if(m) out.xp = parseInt(m[1], 10) || 0;
    m = txt.match(/장비\s*(\d+)개/); if(m) out.gear = parseInt(m[1], 10) || 0;
    out.gearNames = qsa('#v2result .v2loot').map(function(x){ return (x.textContent || '').replace(/\s+/g, ' ').trim(); });
  }catch(e){}
  return out;
}
function v46ReportInner(rep){
  const recs = (rep.records && rep.records.length)
    ? ('<span class="v46recPill">NEW RECORD</span>' + rep.records.map(function(r){ return '<span class="v46recName">' + r + '</span>'; }).join(''))
    : '<span class="v46recPill muted">NEW RECORD 없음</span>';
  const bars = (rep.weapons && rep.weapons.length) ? rep.weapons.map(function(w){
    const pct = Math.max(0, Math.min(100, w.pct));
    const lv = w.other ? '' : ('<em>Lv.' + w.lvl + (w.evolved ? ' ✦' : '') + '</em>');
    const pctTxt = pct >= 10 ? (Math.round(pct) + '%') : (pct.toFixed(1) + '%');
    return '<div class="v46bar" data-wid="' + w.id + '">'
      + '<span class="nm" style="color:' + w.color + '"><b>' + w.name + '</b>' + lv + '</span>'
      + '<span class="v46track"><i style="width:' + Math.max(3, pct).toFixed(1) + '%;background:linear-gradient(90deg,' + w.color + ',#fff3c9)"></i></span>'
      + '<span class="pct">' + pctTxt + '</span></div>';
  }).join('') : '<div class="v46dmgEmpty">이번 전투의 피해 기록이 없습니다</div>';
  const loot = rep.loot || {};
  const tiles = '<div class="v46lt"><small>은전</small><b>+' + Number(loot.silver || 0).toLocaleString() + '</b></div>'
    + '<div class="v46lt"><small>영석</small><b>+' + Number(loot.stones || 0) + '</b></div>'
    + '<div class="v46lt"><small>장비</small><b>' + Number(loot.gear || 0) + '개</b></div>'
    + '<div class="v46lt jade"><small>보옥</small><b>+' + Number(loot.jade || 0) + '</b></div>';
  return '<div class="v46repHead"><span class="v46repTitle">전투 리포트</span><span class="v46recRow">' + recs + '</span></div>'
    + '<div class="v46repBody">'
    + '<div class="v46dmg"><div class="v46boxTitle">무공 기여도 <small>가한 피해 비중 · 주력 순</small></div>' + bars + '</div>'
    + '<div class="v46lootBox"><div class="v46boxTitle">획득 전리품</div><div class="v46lootGrid">' + tiles + '</div>'
    + '<div class="v46extra"><span>최대 연격 <b>' + Number(rep.combo || 0) + '</b></span><span>처치 <b>' + Number(rep.kills || 0) + '</b></span></div></div>'
    + '</div>';
}
function v46RenderReport(rep){
  try{
    const panel = qs('#resultscreen .panel'); if(!panel) return;
    let el = qs('#v46report');
    if(!el){
      el = document.createElement('section'); el.id = 'v46report'; el.className = 'v46report';
      el.setAttribute('aria-label', '전투 리포트 — 무공 기여도 · 전리품 · 기록');
      const build = qs('#resultbuild');
      if(build && build.parentNode === panel) panel.insertBefore(el, build); else panel.appendChild(el);
    }
    el.innerHTML = v46ReportInner(rep);
    if(rep){ rep.shown = true; V46.reportShown++; }
  }catch(e){}
}
function v46FinishRun(won){
  const run = V46.run;
  if(!run || run.closed) return null;
  run.closed = true;
  let G_ = null; try{ G_ = (typeof G !== 'undefined') ? G : null; }catch(e){}
  if(!G_ || !G_.cfg || !G_.hero){ return null; }
  /* 1) 승리 보옥 보상 (첫 클리어 보너스 포함) */
  let jadeGain = 0;
  try{
    if(won){
      const stage = G_.cfg.stage || 1;
      jadeGain = 1 + Math.floor(stage / 15) + (run.clearedBefore ? 0 : 1);
      if(jadeGain > 0){
        run.jade = jadeGain;
        if(window.__V43 && typeof window.__V43.giveJade === 'function') window.__V43.giveJade(jadeGain);
      }
    }
  }catch(e){}
  /* 2) 신기록 갱신 판정 (이전 기록이 있고 그것을 넘었을 때만 NEW RECORD) */
  const cur = { score: Math.round(G_.score || 0), combo: G_.maxCombo || 0, kills: G_.kills || 0, level: G_.level || 1 };
  const prev = run.prev || { score:0, combo:0, kills:0, level:0 };
  const recs = [];
  if(cur.score > 0 && prev.score > 0 && cur.score > prev.score) recs.push('최고 점수');
  if(cur.combo > 0 && prev.combo > 0 && cur.combo > prev.combo) recs.push('최대 연격');
  if(cur.kills > 0 && prev.kills > 0 && cur.kills > prev.kills) recs.push('최다 처치');
  if(cur.level > 1 && prev.level > 0 && cur.level > prev.level) recs.push('최고 레벨');
  let recChanged = false;
  for(const k of ['score','combo','kills','level']) if(cur[k] > (V46S.records[k] || 0)){ V46S.records[k] = cur[k]; recChanged = true; }
  if(recChanged) v46Save();
  /* 3) 전리품 */
  const loot = v46ParseLoot();
  loot.silver += run.bonusSilver || 0;
  loot.jade = jadeGain;
  /* 4) 무공 기여도 */
  const weapons = [];
  let total = 0;
  try{
    for(const id in G_.weapons){
      const d = run.dmg[id] || 0;
      total += d;
      if(d > 0) weapons.push({ id:id, dmg:d, lvl:G_.weapons[id] | 0, evolved: !!(G_.evolved && G_.evolved[id]) });
    }
  }catch(e){}
  total += run.other || 0;
  weapons.sort(function(a, b){ return b.dmg - a.dmg; });
  const rows = [];
  const top = weapons.slice(0, 4);
  let restDmg = run.other || 0;
  for(let i = 4; i < weapons.length; i++) restDmg += weapons[i].dmg;
  const pctOf = function(d){ return total > 0 ? (d / total * 100) : 0; };
  for(const w of top){
    let name = w.id, color = '#e7c87e';
    try{
      if(w.evolved && typeof EVOLUTIONS !== 'undefined' && EVOLUTIONS[w.id]){ name = EVOLUTIONS[w.id].name; color = EVOLUTIONS[w.id].color || color; }
      else if(typeof WEAPONS !== 'undefined' && WEAPONS[w.id]){ name = WEAPONS[w.id].name; color = WEAPONS[w.id].color || color; }
    }catch(e){}
    rows.push({ id:w.id, name:name, lvl:w.lvl, evolved:w.evolved, dmg:Math.round(w.dmg), pct:Math.round(pctOf(w.dmg) * 10) / 10, color:color });
  }
  if(restDmg > 0 && (total <= 0 || restDmg / total >= 0.005)){
    rows.push({ id:'__other', name:'기타', lvl:0, evolved:false, dmg:Math.round(restDmg), pct:Math.round(pctOf(restDmg) * 10) / 10, color:'#b9a888', other:true });
  }
  const rep = { shown:false, won:!!won, stage:(G_.cfg.stage || 1), weapons:rows, totalDmg:Math.round(total),
    combo:G_.maxCombo || 0, kills:G_.kills || 0, loot:loot, records:recs,
    bonusSilver:run.bonusSilver || 0, bonusXp:run.bonusXp || 0, jade:jadeGain, score:cur.score, level:cur.level };
  V46.lastReport = rep;
  /* 5) 돌파 보상이 있으면 전리품 상세에도 한 줄 추가 */
  try{
    if((run.bonusSilver || 0) + (run.bonusXp || 0) > 0){
      const v2r = qs('#v2result');
      if(v2r) v2r.insertAdjacentHTML('beforeend', '<div class="v46bonusline">돌파 보상 — 은전 +' + (run.bonusSilver || 0) + ' · 경험치 +' + (run.bonusXp || 0) + '</div>');
    }
  }catch(e){}
  /* 6) 렌더 */
  v46RenderReport(rep);
  try{ if(won) AudioSys.fanfare(); }catch(e){}
  return rep;
}
try{
  const prevEnd = window.endGame;
  if(typeof prevEnd === 'function'){
    window.endGame = function(won){
      let already = false;
      try{ already = (typeof screen !== 'undefined' && screen === 'result'); }catch(e){}
      const r = prevEnd.apply(this, arguments);
      if(!already){ try{ v46FinishRun(won); }catch(e){} }
      return r;
    };
  }
}catch(e){}

/* ---------------------------------------------------------------------
   4. 장비 연성 (같은 부위·등급 여분 3 → 다음 등급 1)
   --------------------------------------------------------------------- */
function v46GearProtected(id){
  try{
    if(v2 && Array.isArray(v2.slots) && v2.slots.indexOf(id) >= 0) return true;
    if(typeof window.v35GearOwner === 'function'){ const o = window.v35GearOwner(id); if(o) return true; }
  }catch(e){}
  return false;
}
function v46Recipes(){
  const out = [];
  try{
    const groups = {};
    for(const g of (v2.gear || [])){
      if(v46GearProtected(g.id)) continue;
      const r = Math.max(0, Math.min(3, g.rarity | 0));
      if(r >= 3) continue;
      const key = g.slot + ':' + r;
      (groups[key] = groups[key] || []).push(g);
    }
    for(const k in groups){
      const arr = groups[k].slice().sort(function(a, b){ return ((a.lvl || 0) - (b.lvl || 0)) || (a.id - b.id); });
      const parts = k.split(':');
      out.push({ slot:Number(parts[0]), rarity:Number(parts[1]), items:arr, count:arr.length, ready:arr.length >= 3 });
    }
  }catch(e){}
  out.sort(function(a, b){ return (b.ready - a.ready) || (b.rarity - a.rarity) || (a.slot - b.slot); });
  return out;
}
function v46PickVi(vis){
  const cnt = [0, 0, 0];
  for(const v of vis) if(v >= 0 && v < 3) cnt[v]++;
  let vi = 0, best = -1;
  for(let i = 0; i < 3; i++){ if(cnt[i] > best){ best = cnt[i]; vi = i; } }
  return vi;
}
function v46NextInfo(slot, rarity, vi){
  const nr = Math.max(0, Math.min(3, rarity + 1));
  const variant = nr * 3 + vi;
  let name = V46_LABEL[nr] + ' 장비';
  try{ if(typeof v2GearName === 'function') name = v2GearName({ id:0, slot:slot, rarity:nr, variant:variant, lvl:0 }); }catch(e){}
  return { name:name, label:V46_LABEL[nr], hanja:V46_HANJA[nr], color:V46_TIER_COL[nr], rarity:nr, variant:variant };
}
function v46FusionCard(r){
  const mats = r.items.slice(0, 3);
  const vi = v46PickVi(mats.map(v46GearVi));
  const nr = v46NextInfo(r.slot, r.rarity, vi);
  const m0 = mats[0];
  let mname = '장비';
  try{ mname = (typeof v2GearName === 'function') ? v2GearName(m0) : '장비'; }catch(e){}
  let same = true;
  try{ for(const g of mats) if((v2GearName(g) || '') !== (mname || '')) same = false; }catch(e){}
  const col = V46_TIER_COL[r.rarity] || '#bfc8c6';
  const cntTxt = Math.min(3, r.count);
  return '<div class="v46fmCard' + (r.ready ? '' : ' near') + '" data-slot="' + r.slot + '" data-rarity="' + r.rarity + '">'
    + '<div class="v46fmSide"><span class="v46fmBadge" style="color:' + col + ';border-color:' + col + '">' + V46_HANJA[r.rarity] + '</span>'
    + '<div class="tx"><b>' + (same ? mname : '여분 장비') + ' ×' + cntTxt + '</b><small>' + V2SLOTS[r.slot] + ' · ' + V46_LABEL[r.rarity] + ' · 여분 ' + r.count + '개 보유</small></div></div>'
    + '<span class="v46fmArrow" aria-hidden="true">→</span>'
    + '<div class="v46fmSide res"><span class="v46fmBadge" style="color:' + nr.color + ';border-color:' + nr.color + '">' + nr.hanja + '</span>'
    + '<div class="tx"><b>' + nr.name + '</b><small>' + V2SLOTS[r.slot] + ' · ' + nr.label + ' · 새 장비 +0</small></div></div>'
    + '<button type="button" class="v46fmBtn" data-v46fuse="' + r.slot + ':' + r.rarity + '" ' + (r.ready ? '' : 'disabled') + ' aria-label="' + V2SLOTS[r.slot] + ' ' + V46_LABEL[r.rarity] + ' 여분 3개를 ' + nr.name + '(으)로 연성">' + (r.ready ? '연성' : cntTxt + '/3') + '</button>'
    + '</div>';
}
function v46FusionInner(){
  const recs = v46Recipes();
  const ready = recs.filter(function(r){ return r.ready; });
  const near = recs.filter(function(r){ return !r.ready && r.count === 2; }).slice(0, 6);
  if(!ready.length && !near.length){
    return '<div class="v46fmEmpty">연성 가능한 여분 장비가 없습니다.<br><b>같은 부위 · 같은 등급</b>의 여분 장비 <b>3개</b>를 모으면 다음 등급 장비로 연성할 수 있습니다.</div>';
  }
  let html = '';
  if(ready.length){
    html += '<div class="v46fmSecTitle">연성 가능 <b>' + ready.length + '</b>종</div><div class="v46fmGrid">';
    for(const r of ready) html += v46FusionCard(r);
    html += '</div>';
  }
  if(near.length){
    html += '<div class="v46fmSecTitle">재료 수집 중 <small>2/3 — 한 개 더 모으면 연성 가능</small></div><div class="v46fmGrid">';
    for(const r of near) html += v46FusionCard(r);
    html += '</div>';
  }
  return html;
}
function v46ShowFusionMsg(msg){
  V46.fusionMsg = msg || '';
  try{ const m = qs('#v46fmMsg'); if(m) m.textContent = V46.fusionMsg; }catch(e){}
  try{ if(msg){ const d = qs('#v41dollMsg'); if(d) d.textContent = msg; } }catch(e){}
}
function v46RenderFusion(){
  try{
    const body = qs('#v46fmBody'); if(!body) return;
    body.innerHTML = v46FusionInner();
    const msg = qs('#v46fmMsg');
    if(msg) msg.textContent = V46.fusionMsg || '연성할 조합의 연성 버튼을 누르면 즉시 승급합니다';
  }catch(e){}
}
function v46OpenFusion(){
  try{
    const fm = qs('#v46fusion'); if(!fm) return;
    V46.fusionMsg = '';
    v46RenderFusion();
    fm.classList.remove('hidden');
    try{ AudioSys.tone(660, 0.1, 'triangle', 0.05, null, true); }catch(e){}
  }catch(e){}
}
function v46CloseFusion(){
  try{ const fm = qs('#v46fusion'); if(fm) fm.classList.add('hidden'); }catch(e){}
}
function v46Fuse(slot, rarity){
  try{
    slot = slot | 0; rarity = rarity | 0;
    if(rarity < 0 || rarity > 2) return null;
    const rec = v46Recipes().filter(function(r){ return r.slot === slot && r.rarity === rarity; })[0];
    if(!rec || rec.items.length < 3) return null;
    const take = rec.items.slice(0, 3);
    for(const g of take){ if(v46GearProtected(g.id)) return null; }
    const vi = v46PickVi(take.map(v46GearVi));
    const nr = rarity + 1;
    const variant = nr * 3 + vi;
    const ng = { id: v2.nextId++, slot:slot, rarity:nr, variant:variant, lvl:0, stage:(typeof selectedStage === 'number' ? selectedStage : 1) };
    const ids = {}; for(const g of take) ids[g.id] = 1;
    v2.gear = v2.gear.filter(function(g){ return !ids[g.id]; });
    v2.gear.push(ng);
    V46.fusions++; V46S.fusions = (V46S.fusions || 0) + 1;
    v46NoteGear(); v46Save();
    try{ v2Save(); }catch(e){}
    let matName = '여분 장비';
    try{
      const m0 = (typeof v2GearName === 'function') ? v2GearName(take[0]) : '장비';
      let same = true;
      for(const g of take) if((v2GearName(g) || '') !== (m0 || '')) same = false;
      matName = same ? m0 : '여분 장비';
    }catch(e){}
    let newName = '장비'; try{ newName = v2GearName(ng); }catch(e){}
    V46.lastFusion = { slot:slot, rarity:rarity, toRarity:nr, consumed:take.map(function(g){ return g.id; }), resultId:ng.id, resultName:newName, resultVariant:variant };
    try{ AudioSys.tone(784, 0.18, 'triangle', 0.07, 1174, true); AudioSys.tone(1174, 0.22, 'triangle', 0.06, 1568, true); }catch(e){}
    v46ShowFusionMsg('연성 성공! ' + matName + ' ×3 → ' + newName);
    v46RenderFusion();
    /* 페이퍼돌 · 전투력 · 협객 상세 즉시 갱신 */
    try{
      if(typeof screen !== 'undefined' && (screen === 'select' || screen === 'result') && typeof v23OpenProgress === 'function') v23OpenProgress('gear');
      else if(window.__V41 && window.__V41.openDoll) window.__V41.openDoll();
    }catch(e){}
    try{ if(typeof v2RenderCamp === 'function') v2RenderCamp(); }catch(e){}
    try{ if(typeof buildDetail === 'function') buildDetail(); }catch(e){}
    return ng;
  }catch(e){ return null; }
}

/* ---- 페이퍼돌 확장 마운트: 연성 버튼 + 세트 효과 배지 ---- */
function v46SetSummary(){
  const counts = [0, 0, 0, 0];
  try{
    if(typeof v2Loadout === 'function'){
      v2Loadout().forEach(function(g){ if(g) counts[Math.max(0, Math.min(3, g.rarity | 0))]++; });
    }
  }catch(e){}
  let bestR = 0, bestC = 0;
  for(let r = 0; r < 4; r++){ if(counts[r] > bestC){ bestC = counts[r]; bestR = r; } }
  const stage = bestC >= 6 ? 6 : bestC >= 4 ? 4 : bestC >= 2 ? 2 : 0;
  const eff = stage === 6 ? '공+6% · 체+12% · 공속+10%' : stage === 4 ? '공+6% · 체+12%' : stage === 2 ? '공+6%' : '';
  return { names:V46_LABEL, colors:V46_TIER_COL, counts:counts, bestR:bestR, bestC:bestC, stage:stage, eff:eff };
}
function v46SetLineText(){
  const s = v46SetSummary();
  const parts = [];
  for(let r = 3; r >= 0; r--){
    const c = s.counts[r]; if(!c) continue;
    if(c >= 2){
      const st = c >= 6 ? 6 : c >= 4 ? 4 : 2;
      parts.push(s.names[r] + ' ' + c + '/6 ✓' + st + '세트');
    } else parts.push(s.names[r] + ' ' + c + '/6');
  }
  return parts.length ? parts.join(' · ') : '같은 등급 장비 2개부터 2세트 효과가 켜집니다';
}
function v46SetDeskHTML(){
  const s = v46SetSummary();
  const head = '<div class="v46sdHead"><b>세트 효과</b>'
    + (s.stage
        ? '<span class="v46sdActive on">' + s.names[s.bestR] + ' ' + s.stage + '세트 활성<em>' + s.eff + '</em></span>'
        : '<span class="v46sdActive">같은 등급 2개부터 활성</span>')
    + '</div>';
  let rows = '';
  for(let r = 3; r >= 0; r--){
    const c = s.counts[r]; if(!c) continue;
    rows += '<div class="v46sdRow' + (c >= 2 ? ' on' : '') + '" style="--c:' + s.colors[r] + '">'
      + '<span class="nm">' + s.names[r] + ' <b>' + c + '</b>/6</span>'
      + '<i class="th' + (c >= 2 ? ' on' : '') + '" title="2세트 — 공격 +6%">2세트</i>'
      + '<i class="th' + (c >= 4 ? ' on' : '') + '" title="4세트 — 체력 +12%">4세트</i>'
      + '<i class="th' + (c >= 6 ? ' on' : '') + '" title="6세트 — 공격속도 +10%">6세트</i>'
      + '</div>';
  }
  if(!rows) rows = '<div class="v46sdEmpty">장착한 장비가 없습니다 — 같은 등급 2개부터 세트 효과</div>';
  return head + '<div class="v46sdLine"><b>세트</b>' + v46SetLineText() + '</div><div class="v46sdRows">' + rows + '</div>';
}
function v46MountDollExtras(){
  try{
    const doll = qs('#v41doll'); if(!doll) return;
    /* 1) 연성 버튼 */
    const head = doll.querySelector('.v41dollInvHead');
    if(head){
      let btn = head.querySelector('#v46fusionBtn');
      if(!btn){
        btn = document.createElement('button');
        btn.type = 'button'; btn.id = 'v46fusionBtn'; btn.className = 'v46fbtn';
        btn.setAttribute('data-v46fusion', 'open');
        btn.innerHTML = '<span class="ico" aria-hidden="true">⚒</span><span class="tx">장비 연성</span><span class="cnt" id="v46fbtnCnt">0</span>';
        head.appendChild(btn);
      }
      const n = v46Recipes().filter(function(r){ return r.ready; }).length;
      btn.classList.toggle('ready', n > 0);
      const cnt = btn.querySelector('.cnt'); if(cnt && cnt.textContent !== String(n)) cnt.textContent = String(n);
      btn.setAttribute('aria-label', '장비 연성 — 지금 연성 가능한 조합 ' + n + '개');
    }
    /* 2) 세트 효과 배지 (데스크톱: 2/4/6 칩 행 · 모바일: 한 줄 요약) */
    const stats = doll.querySelector('.v41dollStats');
    if(stats){
      let el = stats.querySelector('#v46setDesk');
      if(!el){
        el = document.createElement('div'); el.id = 'v46setDesk'; el.className = 'v46setDesk';
        const grid = stats.querySelector('.ssGrid');
        if(grid && grid.nextSibling) stats.insertBefore(el, grid.nextSibling); else stats.appendChild(el);
      }
      const html = v46SetDeskHTML();
      if(el.getAttribute('data-sig') !== html){ el.innerHTML = html; el.setAttribute('data-sig', html); }
    }
  }catch(e){}
}

/* ---------------------------------------------------------------------
   5. 도감 수집률 · 구간별 달성 보상
   --------------------------------------------------------------------- */
const V46_CODEX_TIERS = [
  { pct:10,  silver:300,   stones:0,  jade:0 },
  { pct:25,  silver:800,   stones:2,  jade:0 },
  { pct:45,  silver:1500,  stones:4,  jade:20 },
  { pct:65,  silver:3000,  stones:8,  jade:50 },
  { pct:85,  silver:6000,  stones:15, jade:100 },
  { pct:100, silver:12000, stones:25, jade:200 }
];
function v46CodexStats(){
  const wIds = (typeof WEAPONS !== 'undefined') ? Object.keys(WEAPONS) : [];
  const eIds = (typeof EVOLUTIONS !== 'undefined') ? Object.keys(EVOLUTIONS) : [];
  const syns = (typeof SYNERGIES !== 'undefined') ? SYNERGIES : [];
  const heroes = (typeof HEROES !== 'undefined') ? HEROES : [];
  let wGot = 0, eGot = 0, sGot = 0, hGot = 0;
  try{
    for(const id of wIds){ if(v2.mastery && (v2.mastery[id] || 0) > 0) wGot++; }
    eGot = (v2.foundEvos || []).filter(function(id){ return eIds.indexOf(id) >= 0; }).length;
    sGot = (v2.foundSyns || []).length; if(sGot > syns.length) sGot = syns.length;
    for(const h of heroes){
      const st = v2.heroStates && v2.heroStates[h.id];
      if(st && ((st.runs || 0) > 0 || (st.xp || 0) > 0 || (st.rank || 0) > 0 || (st.cards || 0) > 0 || (st.grade || 0) > 0)) hGot++;
    }
  }catch(e){}
  v46NoteGear();
  let gGot = 0;
  try{ for(const k in V46S.gearSeen){ const n = Number(k); if(V46S.gearSeen[k] && n >= 0 && n < 72) gGot++; } }catch(e){}
  if(gGot > 72) gGot = 72;
  const total = wIds.length + eIds.length + syns.length + 72 + heroes.length;
  const got = wGot + eGot + sGot + gGot + hGot;
  const pct = total > 0 ? Math.round(got / total * 1000) / 10 : 0;
  return { pct:pct, got:got, total:total, wGot:wGot, wTotal:wIds.length, eGot:eGot, eTotal:eIds.length,
    sGot:sGot, sTotal:syns.length, gGot:gGot, gTotal:72, hGot:hGot, hTotal:heroes.length };
}
function v46CodexBarHTML(){
  const st = v46CodexStats();
  const pct = st.pct;
  const tiers = V46_CODEX_TIERS.map(function(t){
    const claimed = !!V46S.codexClaimed[t.pct];
    const can = !claimed && pct >= t.pct;
    const cls = claimed ? 'claimed' : can ? 'can' : 'locked';
    const rw = [];
    if(t.silver) rw.push('<span class="sil">銀 ' + t.silver.toLocaleString() + '</span>');
    if(t.stones) rw.push('<span class="sto">靈 ' + t.stones + '</span>');
    if(t.jade) rw.push('<span class="jad">玉 ' + t.jade + '</span>');
    return '<button type="button" class="v46ct ' + cls + '" data-v46claim="' + t.pct + '" ' + (can ? '' : 'disabled') + ' aria-label="수집률 ' + t.pct + '% 달성 보상 — ' + (claimed ? '수령 완료' : can ? '수령 가능' : '미달성') + '">'
      + '<span class="top"><b>' + t.pct + '%</b>' + (claimed ? '<i>✓ 수령</i>' : can ? '<i>수령</i>' : '<i>미달성</i>') + '</span>'
      + '<span class="rw">' + rw.join('') + '</span></button>';
  }).join('');
  const jade = (window.__V43 && window.__V43.state) ? (window.__V43.state.jade || 0) : 0;
  const marks = V46_CODEX_TIERS.map(function(t){ return '<em class="' + (pct >= t.pct ? 'on' : '') + '" style="left:' + t.pct + '%"></em>'; }).join('');
  return '<div id="v46codexBar" class="v46cbar">'
    + '<div class="v46cbTop">'
    + '<div class="v46cbTitle"><b>도감 수집률</b><strong>' + pct.toFixed(1) + '%</strong><small>' + st.got.toLocaleString() + ' / ' + st.total + '</small></div>'
    + '<div class="v46cbCats"><span>무공 <b>' + st.wGot + '</b>/' + st.wTotal + '</span><span>합성 <b>' + st.eGot + '</b>/' + st.eTotal + '</span>'
    + '<span>시너지 <b>' + st.sGot + '</b>/' + st.sTotal + '</span><span>장비 <b>' + st.gGot + '</b>/' + st.gTotal + '</span><span>협객 <b>' + st.hGot + '</b>/' + st.hTotal + '</span></div>'
    + '<div class="v46cbWallet">은전 ' + (v2.silver || 0).toLocaleString() + ' · 영석 ' + (v2.stones || 0) + ' · 보옥 ' + jade.toLocaleString() + '</div>'
    + '</div>'
    + '<div class="v46cbBar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i>' + marks + '</div>'
    + '<div class="v46cbTiers">' + tiers + '</div>'
    + '<div id="v46cbMsg" role="status"></div>'
    + '</div>';
}
function v46RenderCodexBar(msg){
  try{
    const body = qs('#v2body'); if(!body) return;
    const old = body.querySelector('#v46codexBar');
    const wrap = document.createElement('div'); wrap.innerHTML = v46CodexBarHTML();
    const bar = wrap.firstChild;
    if(!bar) return;
    if(old && old.parentNode) old.parentNode.replaceChild(bar, old);
    else body.insertBefore(bar, body.firstChild);
    const m = bar.querySelector('#v46cbMsg');
    if(m && msg) m.textContent = msg;
  }catch(e){}
}
function v46ClaimCodex(pctStr){
  try{
    const pctNum = Number(pctStr);
    const tier = V46_CODEX_TIERS.filter(function(t){ return t.pct === pctNum; })[0];
    if(!tier) return false;
    if(V46S.codexClaimed[tier.pct]) return false;
    const st = v46CodexStats();
    if(st.pct < tier.pct) return false;
    if(tier.silver){ v2.silver = (v2.silver || 0) + tier.silver; }
    if(tier.stones){ v2.stones = (v2.stones || 0) + tier.stones; }
    try{ if(typeof v2Save === 'function') v2Save(); }catch(e){}
    if(tier.jade && window.__V43 && window.__V43.state){
      try{
        const v43st = window.__V43.state;
        v43st.jade = (v43st.jade || 0) + tier.jade;
        if(typeof window.__V43.persist === 'function') window.__V43.persist();
      }catch(e){}
    }
    V46S.codexClaimed[tier.pct] = 1; v46Save();
    V46.codexClaims++;
    const rw = [];
    if(tier.silver) rw.push('은전 +' + tier.silver.toLocaleString());
    if(tier.stones) rw.push('영석 +' + tier.stones);
    if(tier.jade) rw.push('보옥 +' + tier.jade);
    const msg = '수령 완료! 수집률 ' + tier.pct + '% 보상 — ' + rw.join(' · ');
    v46RenderCodexBar(msg);
    try{ AudioSys.tone(880, 0.18, 'triangle', 0.07, 1320, true); }catch(e){}
    return true;
  }catch(e){ return false; }
}
try{
  const prevCodex = window.v22Codex;
  if(typeof prevCodex === 'function'){
    window.v22Codex = function(){
      const r = prevCodex.apply(this, arguments);
      try{ v46RenderCodexBar(); }catch(e){}
      return r;
    };
  }
}catch(e){}

/* ---------------------------------------------------------------------
   6. 이벤트 위임 (연성 모달 · 연성 실행 · 도감 보상 수령)
   --------------------------------------------------------------------- */
try{
  document.addEventListener('click', function(e){
    const t = e.target && e.target.closest ? e.target : null;
    if(!t) return;
    const fmBtn = t.closest('[data-v46fuse]');
    if(fmBtn){
      if(fmBtn.disabled) return;
      e.preventDefault();
      const parts = String(fmBtn.dataset.v46fuse || '').split(':');
      v46Fuse(Number(parts[0]), Number(parts[1]));
      return;
    }
    const fbtn = t.closest('[data-v46fusion]');
    if(fbtn){
      e.preventDefault();
      if(fbtn.dataset.v46fusion === 'close') v46CloseFusion(); else v46OpenFusion();
      return;
    }
    const cl = t.closest('[data-v46claim]');
    if(cl){
      if(cl.disabled) return;
      e.preventDefault();
      v46ClaimCodex(cl.dataset.v46claim);
      return;
    }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){
      const fm = qs('#v46fusion');
      if(fm && !fm.classList.contains('hidden')){ v46CloseFusion(); }
    }
  });
}catch(e){}

/* ---------------------------------------------------------------------
   7. 주기 동기화 & 옵저버
   --------------------------------------------------------------------- */
try{
  const body46 = qs('#v2body');
  if(body46 && window.MutationObserver){
    let pend46 = false;
    new MutationObserver(function(){
      if(pend46) return; pend46 = true;
      requestAnimationFrame(function(){ pend46 = false; try{ v46MountDollExtras(); }catch(e){} });
    }).observe(body46, { childList:true });
  }
}catch(e){}
setInterval(function(){
  try{
    const camp = qs('#v2camp');
    if(camp && !camp.classList.contains('hidden') && qs('#v41doll')) v46MountDollExtras();
  }catch(e){}
}, 700);

/* v2Save 래핑: 저장 시마다 장비 도감 등록 갱신 */
try{
  const prevSave46 = window.v2Save;
  if(typeof prevSave46 === 'function'){
    window.v2Save = function(){
      const r = prevSave46.apply(this, arguments);
      try{ v46NoteGear(); }catch(e){}
      return r;
    };
  }
}catch(e){}

/* ---------------------------------------------------------------------
   8. 버전 라벨 V6.0
   --------------------------------------------------------------------- */
function v46Labels(){
  try{
    if(document.title !== '강호특공대 V13.2 — 궁극기 단독·선택 무공·번개/화영 교정') document.title = '강호특공대 V13.2 — 궁극기 단독·선택 무공·번개/화영 교정';
    const md = qs('meta[name="description"]');
    if(md && md.content !== V46_DESC) md.content = V46_DESC;
    const sm = qs('.v35brand small'); if(sm && sm.textContent !== 'V6.0') sm.textContent = 'V6.0';
    const bd = qs('#v3titleBadge'); if(bd && bd.textContent.indexOf('V6.0') < 0) bd.textContent = '江 湖 特 攻 隊 · V6.0  강호의 길';
    const strong = qs('#v2campbar strong'); if(strong && strong.textContent.indexOf('V6.0') < 0) strong.textContent = '강호의 길 · V6.0';
    qsa('.v22head small').forEach(function(el){ if(/V\d\.\d/.test(el.textContent) && el.textContent !== 'V6.0') el.textContent = 'V6.0'; });
  }catch(e){}
}
v46Labels();
setTimeout(v46Labels, 400); setTimeout(v46Labels, 1500); setTimeout(v46Labels, 2600); setTimeout(v46Labels, 3700);

/* ---------------------------------------------------------------------
   9. 검증용 API
   --------------------------------------------------------------------- */
window.__V46 = {
  version: '5.1',
  state: function(){ return { milestones:V46.milestones, fusions:V46.fusions, codexClaims:V46.codexClaims, reportShown:V46.reportShown, lastMilestone:V46.lastMilestone, lastFusion:V46.lastFusion }; },
  storage: function(){ return JSON.parse(JSON.stringify(V46S)); },
  gearKey: v46GearKey,
  recipes: function(){
    return v46Recipes().map(function(r){
      const mats = r.items.slice(0, 3);
      let names = []; try{ names = mats.map(function(g){ return v2GearName(g); }); }catch(e){}
      const vi = v46PickVi(mats.map(v46GearVi));
      const nx = v46NextInfo(r.slot, r.rarity, vi);
      return { slot:r.slot, rarity:r.rarity, count:r.count, ready:r.ready, ids:r.items.map(function(g){ return g.id; }), names:names, nextName:nx.name, nextRarity:nx.rarity, vi:vi };
    });
  },
  fuse: function(slot, rarity){ return v46Fuse(slot, rarity); },
  openFusion: function(){ v46OpenFusion(); return v46FusionOpen(); },
  closeFusion: function(){ v46CloseFusion(); return !v46FusionOpen(); },
  fusionOpen: function(){ return v46FusionOpen(); },
  fusionInfo: function(){
    const fm = qs('#v46fusion');
    return { open: v46FusionOpen(), cards: qsa('#v46fusion .v46fmCard').length, readyBtns: qsa('#v46fusion .v46fmBtn:not([disabled])').length,
      msg: (qs('#v46fmMsg') || {}).textContent || '', scrollX: fm ? fm.querySelector('.v46fmPanel').scrollWidth > fm.querySelector('.v46fmPanel').clientWidth + 1 : false };
  },
  btnInfo: function(){ const b = qs('#v46fusionBtn'); return b ? { exists:true, ready:b.classList.contains('ready'), count:Number((b.querySelector('.cnt') || {}).textContent || 0), rect:(function(){ const r = b.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })() } : { exists:false }; },
  setSummary: v46SetSummary,
  setText: function(){ const d = qs('#v46setDesk'); return { desk: d ? d.textContent.replace(/\s+/g, ' ').trim() : '', line: (d && d.querySelector('.v46sdLine')) ? d.querySelector('.v46sdLine').textContent.replace(/\s+/g, ' ').trim() : '', rows: qsa('#v46setDesk .v46sdRow').length, deskVisible: !!(d && d.offsetParent !== null) }; },
  codexInfo: v46CodexStats,
  codexTiers: function(){
    const st = v46CodexStats();
    return V46_CODEX_TIERS.map(function(t){ return { pct:t.pct, silver:t.silver, stones:t.stones, jade:t.jade, claimed:!!V46S.codexClaimed[t.pct], can: !V46S.codexClaimed[t.pct] && st.pct >= t.pct }; });
  },
  claim: function(pct){ return v46ClaimCodex(pct); },
  codexBar: function(){ const b = qs('#v46codexBar'); return b ? { present:true, text: b.textContent.replace(/\s+/g, ' ').trim(), msg: (qs('#v46cbMsg') || {}).textContent || '' } : { present:false }; },
  report: function(){ return V46.lastReport; },
  dmg: function(){ return { dmg: JSON.parse(JSON.stringify(V46.run.dmg || {})), other: V46.run.other || 0, total: V46.run.total || 0 }; },
  reportEl: function(){ const el = qs('#v46report'); if(!el) return null; const r = el.getBoundingClientRect(); return { present:true, visible: el.offsetParent !== null, text: el.textContent.replace(/\s+/g, ' ').trim(), rect:[Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], bars: qsa('.v46bar', el).map(function(b){ return { wid:b.dataset.wid, name:(b.querySelector('.nm') || {}).textContent || '', pct:(b.querySelector('.pct') || {}).textContent || '', w:(b.querySelector('.v46track i') || {}).style ? b.querySelector('.v46track i').style.width : '' }; }), recPills: qsa('.v46recPill:not(.muted)', el).length, recNames: qsa('.v46recName', el).map(function(x){ return x.textContent; }), loot: qsa('.v46lt', el).map(function(x){ return x.textContent.replace(/\s+/g, ' ').trim(); }) }; },
  milestone: function(){ const el = qs('#v46milestone'); const r = el ? el.getBoundingClientRect() : null; return { on: !!(el && el.classList.contains('on')), title: el ? (el.querySelector('.v46msTitle') || {}).textContent : '', sub: el ? (el.querySelector('.v46msSub') || {}).textContent : '', killsTxt: el ? (el.querySelector('.v46msKills') || {}).textContent : '', rect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, last: V46.lastMilestone }; },
  resetStorage: function(){ try{ localStorage.removeItem('gangho-v46-state-v1'); }catch(e){} V46S.codexClaimed = {}; V46S.gearSeen = {}; V46S.records = { score:0, combo:0, kills:0, level:0 }; V46S.fusions = 0; return true; }
};
function v46FusionOpen(){ const fm = qs('#v46fusion'); return !!(fm && !fm.classList.contains('hidden')); }
})();
