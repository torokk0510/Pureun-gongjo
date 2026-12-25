
/* ======================================================================
   환생했더니 무림에 떨어졌다 V4.1 — 강호의 길 (V4.1 완성형 업그레이드 레이어)
   · 협객 선택 스크롤/클리핑 완전 수정
   · 월드맵 옥·금 원형 메달리온 노드 + 클리어 등급/별 + 잠금 자물쇠
   · 경공(대시) 버튼 완전 제거 — 고유 절기 버튼 하나만
   · 소환수 18종 전투 연출 한 단계 더 고급화
   · 21협객 완전 독립 성장(레벨·경지·장비·심법) + 협객 카드 등급(일반→신화)
   · 21협객 고유 절기 완전 차별화(메커니즘·연출·사운드)
   · 무공 다양화(연쇄 도탄·지열 균열·관통 광선·추적 부적·나선 검기·낙성폭)
   · 로비 월드맵 줌 인/아웃(휠·핀치·+/-/초기화)
   · 병기점 6부위 12종씩 총 72종 무협 장비 + 전용 아이콘 + 협객 카드 뽑기
   · 웅장하고 경쾌한 무협 영웅 BGM(132~139 BPM)
   ====================================================================== */
(function(){
'use strict';
const qs = function(s, r){ return (r || document).querySelector(s); };
const qsa = function(s, r){ return Array.from((r || document).querySelectorAll(s)); };
const clampN = function(v, a, b){ return Math.max(a, Math.min(b, v)); };
const TAU = Math.PI * 2;

/* ======================================================================
   1. V4.1 CSS
   ====================================================================== */
const V41_CSS = `
/* ---------- 1. 협객 선택: 스크롤·클리핑 완전 수정 ---------- */
.v22active #step1{ min-height:0!important; position:relative; }
.v22active #step1 #herocards{
  overflow-y:auto!important; overflow-x:hidden!important; min-height:0!important;
  overscroll-behavior:contain; -webkit-overflow-scrolling:touch; touch-action:pan-y;
  scrollbar-width:thin; scrollbar-color:#d9b46a rgba(20,16,14,.55);
  padding:4px 8px 16px 4px!important; scroll-behavior:smooth;
  mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 14px),rgba(0,0,0,.35) 100%);
  -webkit-mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 14px),rgba(0,0,0,.35) 100%);
}
.v22active #step1 #herocards::-webkit-scrollbar{ width:8px; }
.v22active #step1 #herocards::-webkit-scrollbar-track{ background:rgba(16,12,10,.6); border-radius:4px; }
.v22active #step1 #herocards::-webkit-scrollbar-thumb{ background:linear-gradient(180deg,#f0d79a,#9a7436); border-radius:4px; border:1px solid rgba(0,0,0,.55); }
#v41scrollCue{ position:absolute; right:14px; bottom:54px; z-index:6; pointer-events:none; display:none; align-items:center; gap:4px;
  font:800 9.5px/1 "Noto Sans KR",sans-serif; color:#ffe9b0; background:rgba(10,8,8,.82); border:1px solid rgba(231,200,126,.45);
  padding:4px 9px; border-radius:999px; box-shadow:0 2px 8px #000a; white-space:nowrap; animation:v41cue 1.6s ease-in-out infinite; }
#v41scrollCue.on{ display:inline-flex; }
@media (max-height:520px){ #v41scrollCue{ bottom:34px; right:10px; font-size:8.5px; padding:3px 7px; } }
@keyframes v41cue{ 50%{ transform:translateY(2px); opacity:.72; } }
.v22active #step1 .v41grade-tag{ display:inline-flex; align-items:center; gap:3px; margin-left:6px; vertical-align:middle; }

/* 데스크톱: 협객 상세 정보를 좌우 2열로 압축해 협객 카드 영역을 넓힌다 */
@media (min-width:901px) and (min-height:561px){
  .v22active #step1 .v23detailInfo{ display:grid!important; grid-template-columns:auto minmax(0,1fr) 236px; grid-template-rows:auto auto auto auto; column-gap:14px; row-gap:2px; align-items:center; padding:0 2px; }
  .v22active #step1 .v23detailInfo > .v23sect{ grid-column:1; grid-row:1; align-self:end; }
  .v22active #step1 .v23detailInfo > h2{ grid-column:1; grid-row:2; margin:0!important; line-height:1.02; }
  .v22active #step1 .v23detailInfo > .v41detailGradeRow{ grid-column:1; grid-row:3; margin-top:2px; }
  .v22active #step1 .v23detailInfo > .v23detailStats{ grid-column:2; grid-row:1 / 4; width:auto!important; margin:0!important; height:auto!important; }
  .v22active #step1 .v23detailInfo > .v23detailStats > div{ min-height:46px; }
  .v22active #step1 .v23detailInfo > .v23detailSkill:nth-child(5){ grid-column:3; grid-row:1 / 2; margin:0!important; }
  .v22active #step1 .v23detailInfo > .v23detailSkill:nth-child(6){ grid-column:3; grid-row:2 / 3; margin:0!important; }
  .v22active #step1 .v23detailInfo > .v23details{ grid-column:1 / 4; grid-row:4; margin-top:2px!important; }
}

/* 협객 등급 배지 (일반·레어·영웅·전설·신화) */
.v41gb{ display:inline-flex; align-items:center; gap:2px; font:900 9.5px/1 "Noto Sans KR",sans-serif; letter-spacing:.02em;
  padding:2px 6px 2px 5px; border-radius:999px; border:1px solid currentColor; background:rgba(8,6,9,.86);
  text-shadow:0 1px 2px #000; white-space:nowrap; }
.v41gb b{ font-family:"Noto Serif KR",serif; font-size:9px; font-weight:900; }
.v41gb.g0{ color:#cfd8d4; } .v41gb.g1{ color:#7cc4ff; } .v41gb.g2{ color:#c79bff; }
.v41gb.g3{ color:#f8cf78; box-shadow:0 0 8px rgba(248,207,120,.3); }
.v41gb.g4{ color:#ff7ad9; box-shadow:0 0 10px rgba(255,122,217,.45); }
.v22active #step1 .herocard .v41gb{ position:absolute; top:4px; left:4px; z-index:4; font-size:8px; padding:1px 5px 1px 4px; pointer-events:none; }
.v22active #step1 .herocard .v41gb b{ font-size:8px; }
.v41detailGradeRow{ display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:2px; }
.v41detailGradeRow small{ font-size:10px; color:#d3bf9e; }

/* ---------- 2. 월드맵: 옥·금 메달리온 노드 + 등급/자물쇠 ---------- */
#v35mapHost #v34world{ transform-origin:0 0; }
#v35mapHost .v34node{
  width:46px!important; height:46px!important; margin:-23px 0 0 -23px!important;
  border:0!important; border-radius:50%!important; color:#2a1a06!important;
  background:
    radial-gradient(circle at 32% 26%, #fff6d8 0%, #f1d491 16%, #c79a4c 40%, #7c5722 66%, #2a1a0b 88%, #140c05 100%)!important;
  box-shadow:0 0 0 1.5px #2e1f0d, 0 0 0 3px #d9b46a, 0 0 0 4.5px rgba(12,8,4,.92), 0 6px 14px rgba(0,0,0,.85), 0 0 18px rgba(255,198,96,.34), inset 0 2px 3px rgba(255,246,214,.55), inset 0 -4px 7px rgba(40,22,6,.55)!important;
  transition:transform .18s ease, box-shadow .18s ease, filter .18s ease;
  overflow:visible!important;
}
#v35mapHost .v34node .v41ring{ position:absolute; inset:-1px; width:calc(100% + 2px); height:calc(100% + 2px); color:rgba(255,233,176,.8); pointer-events:none; filter:drop-shadow(0 1px 1px rgba(0,0,0,.8)); }
#v35mapHost .v34node .node-num{ position:relative; z-index:2; font-family:"Noto Serif KR",serif!important; font-weight:900!important; font-size:16px!important; line-height:1; letter-spacing:0; color:#2a1705; text-shadow:0 1px 0 rgba(255,246,214,.65), 0 -1px 0 rgba(60,32,6,.4); }
#v35mapHost .v34node small{ bottom:-17px!important; font-size:9px!important; font-weight:800!important; color:#f6e6c8!important; text-shadow:0 1px 2px #000,0 0 6px #000,0 0 2px #000!important; letter-spacing:.01em; }
#v35mapHost .v34node::before{ content:""; position:absolute; inset:5px; border-radius:50%; border:1px solid rgba(72,42,12,.55); box-shadow:inset 0 0 6px rgba(60,32,6,.45); pointer-events:none; z-index:1; }
#v35mapHost .v34node::after{ display:none!important; }
#v35mapHost .v34node.boss{ width:55px!important; height:55px!important; margin:-27.5px 0 0 -27.5px!important; }
#v35mapHost .v34node.boss .node-num{ font-size:20px!important; }
#v35mapHost .v34node.boss::before{ border-color:rgba(110,20,18,.6); }
#v35mapHost .v34node .crown{ top:-19px!important; font-size:15px!important; z-index:3; filter:drop-shadow(0 1px 2px #000); }
/* 클리어: 옥빛 메달리온 + 금테 */
#v35mapHost .v34node.cleared{
  color:#062018!important;
  background:radial-gradient(circle at 32% 26%, #ecfff7 0%, #9af0d8 18%, #37b896 46%, #0f5c47 74%, #051f18 100%)!important;
  box-shadow:0 0 0 1.5px #06231b, 0 0 0 3px #ffe0a0, 0 0 0 4.5px rgba(6,24,18,.92), 0 6px 14px rgba(0,0,0,.85), 0 0 18px rgba(94,234,212,.48), inset 0 2px 3px rgba(236,255,247,.65), inset 0 -4px 7px rgba(4,40,30,.6)!important;
}
#v35mapHost .v34node.cleared .v41ring{ color:rgba(255,233,176,.9); }
#v35mapHost .v34node.cleared .node-num{ color:#05231b; text-shadow:0 1px 0 rgba(236,255,247,.6); }
/* 전선(도전 가능): 황금 메달리온 + 회전 광휘 */
#v35mapHost .v34node.frontier{
  box-shadow:0 0 0 1.5px #2e1f0d, 0 0 0 3.5px #fff3cf, 0 0 0 5px rgba(255,222,150,.6), 0 0 0 7px rgba(60,32,6,.6), 0 8px 18px rgba(0,0,0,.85), 0 0 30px rgba(255,208,110,1), inset 0 2px 4px rgba(255,250,230,.8)!important;
  animation:v41frontGlow 1.4s ease-in-out infinite!important;
}
@keyframes v41frontGlow{ 50%{ box-shadow:0 0 0 1.5px #2e1f0d, 0 0 0 4px #fff7df, 0 0 0 7px rgba(255,222,150,.3), 0 0 0 10px rgba(60,32,6,.35), 0 8px 18px rgba(0,0,0,.85), 0 0 40px rgba(255,220,130,1), inset 0 2px 4px rgba(255,250,230,.9)!important; } }
/* 선택 */
#v35mapHost .v34node.sel{ transform:scale(1.16); z-index:4; outline:0!important;
  box-shadow:0 0 0 2px #1b1206, 0 0 0 4px #fff7dc, 0 0 0 5.5px rgba(255,226,150,.55), 0 8px 20px rgba(0,0,0,.9), 0 0 26px rgba(255,226,150,.85), inset 0 2px 4px rgba(255,250,230,.8)!important; }
/* 보스 */
#v35mapHost .v34node.boss{ background:radial-gradient(circle at 32% 26%, #ffe9d2 0%, #e8b58a 16%, #9c4630 42%, #4a1414 72%, #1a0505 100%)!important; }
#v35mapHost .v34node.boss .node-num{ color:#2a0606; text-shadow:0 1px 0 rgba(255,230,196,.55); }
/* 잠금: 강철 메달리온 + 또렷한 자물쇠 */
#v35mapHost .v34node.locked{
  filter:none!important; color:#9aa0ad!important; cursor:not-allowed;
  background:radial-gradient(circle at 32% 26%, #6c707c 0%, #43464f 26%, #23252c 58%, #0d0e12 100%)!important;
  box-shadow:0 0 0 1.5px #06070a, 0 0 0 2.5px #6d7280, 0 0 0 4px rgba(8,9,12,.92), 0 4px 10px rgba(0,0,0,.8), inset 0 1px 2px rgba(200,206,220,.25)!important;
}
#v35mapHost .v34node.locked::before{ border-color:rgba(10,12,16,.65); box-shadow:inset 0 0 8px rgba(0,0,0,.65); }
#v35mapHost .v34node.locked .v41ring{ color:rgba(150,158,176,.55); }
#v35mapHost .v34node.locked .node-num{ display:none!important; }
#v35mapHost .v34node.locked small{ color:#9c9aa4!important; opacity:.8; }
#v35mapHost .v34node .v41lock{ display:none; position:absolute; inset:0; z-index:3; place-items:center; pointer-events:none; }
#v35mapHost .v34node .v41lock svg{ width:57%; height:57%; filter:drop-shadow(0 1px 2px rgba(0,0,0,.9)); }
#v35mapHost .v34node.locked .v41lock{ display:grid; }
#v35mapHost .v34node .v41grade{ display:none; position:absolute; top:-15px; right:-20px; z-index:4; pointer-events:none; align-items:center; gap:2px;
  padding:1px 4px 1px 3px; border-radius:999px; background:linear-gradient(180deg, rgba(24,16,8,.96), rgba(10,8,6,.96));
  border:1px solid rgba(255,222,150,.75); box-shadow:0 2px 6px #000c, 0 0 10px rgba(255,200,96,.35); }
#v35mapHost .v34node.cleared .v41grade{ display:inline-flex; }
#v35mapHost .v34node .v41grade b{ font:900 11px/1 "Noto Serif KR",serif; color:#ffe9b0; text-shadow:0 0 6px rgba(255,200,96,.8); }
#v35mapHost .v34node .v41grade i{ font-style:normal; font-size:8px; line-height:1; letter-spacing:-.06em; color:#ffd166; text-shadow:0 0 5px rgba(255,180,60,.8); }
#v35mapHost .v34node:not(.locked):not(.cleared) .v41grade{ display:none; }
@media (max-height:520px){
  #v35mapHost .v34node{ width:38px!important; height:38px!important; margin:-19px 0 0 -19px!important; }
  #v35mapHost .v34node .node-num{ font-size:13px!important; }
  #v35mapHost .v34node.boss{ width:46px!important; height:46px!important; margin:-23px 0 0 -23px!important; }
  #v35mapHost .v34node.boss .node-num{ font-size:16px!important; }
  #v35mapHost .v34node small{ font-size:7.5px!important; bottom:-13px!important; }
  #v35mapHost .v34node .v41grade{ top:-12px; right:-15px; padding:0 3px 0 2px; }
  #v35mapHost .v34node .v41grade b{ font-size:9px; }
  #v35mapHost .v34node .v41grade i{ font-size:6.5px; }
}

/* 월드맵 줌 컨트롤 */
#v41zoom{ position:absolute; left:8px; top:34px; z-index:7; display:flex; align-items:center; gap:3px; padding:3px;
  border-radius:10px; background:rgba(9,8,9,.84); border:1px solid rgba(231,200,126,.45); box-shadow:0 4px 14px #000b; backdrop-filter:blur(3px); }
#v41zoom button{ width:28px; height:28px; min-height:0; border-radius:7px; border:1px solid rgba(231,200,126,.35); background:rgba(42,31,20,.85);
  color:#ffe9b0; font:900 15px/1 "Noto Sans KR",sans-serif; display:grid; place-items:center; padding:0; cursor:pointer; touch-action:manipulation; }
#v41zoom button:hover{ border-color:#ffe9b0; color:#fff; background:rgba(70,50,30,.9); }
#v41zoom button:active{ transform:scale(.93); }
#v41zoom .pct{ min-width:38px; text-align:center; font:800 10.5px/1 "Noto Sans KR",sans-serif; color:#ffe3b0; letter-spacing:.01em; }
#v41zoom .rst{ width:auto; padding:0 7px; font-size:10px; letter-spacing:.02em; }
#v34legend span::after{ content:" · 휠/핀치 확대"; opacity:.75; }
@media (max-height:520px){
  #v41zoom{ left:6px; top:28px; padding:2px; gap:2px; }
  #v41zoom button{ width:24px; height:24px; font-size:13px; border-radius:6px; }
  #v41zoom .pct{ min-width:32px; font-size:9px; }
  #v41zoom .rst{ font-size:9px; padding:0 5px; }
}

/* ---------- 4. 경공 제거 · 고유 절기 버튼만 ---------- */
#dashbtn, #v4dash{ display:none!important; visibility:hidden!important; pointer-events:none!important; }
#v2camp .v41gradePanel{ margin-top:10px; padding:10px 12px; border-radius:10px; border:1px solid rgba(200,164,93,.4);
  background:radial-gradient(ellipse 80% 120% at 10% 0%, rgba(255,206,120,.12), transparent 60%), linear-gradient(180deg,rgba(26,19,13,.94),rgba(10,8,8,.94)); }
.v41gradeHead{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.v41gradeHead strong{ font:900 14px/1.2 "Noto Serif KR",serif; color:#ffe9c2; }
.v41gradeHead small{ font-size:10.5px; color:#c9b08a; }
.v41gradeBar{ height:6px; border-radius:3px; background:rgba(255,255,255,.09); overflow:hidden; margin:7px 0 4px; }
.v41gradeBar i{ display:block; height:100%; border-radius:3px; background:linear-gradient(90deg,#c8a45d,#ffe9b0,#fff7dd); transition:width .35s ease; }
.v41gradeMeta{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:10.5px; color:#e5d2b0; }
.v41gradeMeta b{ color:#fff0c8; }
.v41gradeUpBtn{ margin-left:auto; border:0; border-radius:7px; padding:6px 11px; cursor:pointer; font:900 11px/1 "Noto Sans KR",sans-serif;
  color:#1d1305; background:linear-gradient(180deg,#ffe9b0,#d4a94d); box-shadow:0 0 14px rgba(255,200,110,.45); }
.v41gradeUpBtn:disabled{ background:#2a2620; color:#7c7468; box-shadow:none; cursor:default; }
.v41chips{ display:flex; gap:5px; flex-wrap:wrap; margin-top:6px; }
.v41chip{ font-size:9.5px; font-weight:800; padding:2px 7px; border-radius:999px; border:1px solid rgba(200,164,93,.35); color:#d8c4a0; background:rgba(30,22,14,.8); }
.v41chip.on{ color:#0b1a14; background:linear-gradient(180deg,#9df3cf,#4fd1a5); border-color:#d9fff4; }

/* ---------- 11·12. 병기점 · 만물상 (V4.1 전면 리뉴얼) ---------- */
#v2camp[data-group="shop"]{ padding:6px; }
#v2camp[data-group="shop"] .v2panel{ width:min(1260px,98vw); height:calc(100dvh - 12px); max-height:calc(100dvh - 12px); }
#v2camp[data-group="shop"] .v2header{ padding:7px 14px 6px!important; }
#v2camp[data-group="shop"] .v2header h2{ font-size:20px; }
#v2camp[data-group="shop"] #v2body{ padding:0!important; overflow:hidden!important; display:flex; flex-direction:column; min-height:0; flex:1; }
.v41shop{ display:flex; flex-direction:column; flex:1; min-height:0; min-width:0; }
.v41modeBar{ display:flex; align-items:center; gap:6px; padding:6px 10px 5px; border-bottom:1px solid rgba(240,207,134,.18); flex-wrap:wrap; }
.v41modeBar .v41mTab{ display:inline-flex; align-items:center; gap:5px; padding:6px 13px; border-radius:8px 8px 0 0; border:1px solid rgba(200,164,93,.3);
  background:rgba(24,18,14,.8); color:#c8b292; font:900 12px/1 "Noto Serif KR",serif; letter-spacing:.02em; cursor:pointer; min-height:30px; }
.v41modeBar .v41mTab.on{ color:#241805; background:linear-gradient(180deg,#f6e0aa,#c9a45d); border-color:#ffe9b0; box-shadow:0 0 14px rgba(240,207,134,.35); }
.v41modeBar .v41mTab svg{ width:16px; height:16px; }
.v41modeBar .v41coins{ margin-left:auto; display:flex; gap:8px; align-items:center; font:900 12px/1 "Noto Sans KR",sans-serif; color:#ffe9b0; }
.v41modeBar .v41coins span{ display:inline-flex; align-items:center; gap:3px; }
.v41modeBar .v41coins svg{ width:15px; height:15px; }
.v41modeBar .v41coins .st{ color:#9fe0ff; }
.v41shopBody{ flex:1; min-height:0; display:grid; grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr); }
.v41shopLeft{ display:flex; flex-direction:column; min-width:0; min-height:0; padding:5px 8px 4px 10px; gap:4px; border-right:1px solid rgba(240,207,134,.16); }
.v41cats{ display:flex; gap:3px; flex-wrap:wrap; }
.v41cats button{ padding:3px 9px; border:1px solid transparent; background:transparent; color:#b8a893; border-radius:5px; font-size:11.5px; font-weight:800; cursor:pointer; min-height:24px; }
.v41cats button.on{ color:#241805; background:linear-gradient(180deg,#f4dfa8,#c8a45d); border-color:#ffe9b0; box-shadow:0 0 10px rgba(240,207,134,.3); }
.v41cats button small{ margin-left:3px; opacity:.7; font-size:9px; }
.v41cats button:hover:not(.on){ color:#f0dcb4; }
.v41tierRow{ display:flex; align-items:center; gap:6px; font-size:9.5px; font-weight:800; flex-wrap:wrap; }
.v41tierRow span.tp{ color:var(--tc); }
.v41tierRow .own-note{ margin-left:auto; color:#b9a78f; font-weight:700; }
.v41shopNotice{ padding:3px 8px; border:1px solid rgba(240,207,134,.3); background:rgba(40,32,20,.7); border-radius:5px; color:#f3dfb0; font-size:10.5px; line-height:1.3; }
.v41grid{ flex:1; min-height:0; overflow:auto; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:6px; align-content:start; padding:2px 3px 4px 0;
  scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v41grid::-webkit-scrollbar{ width:6px; } .v41grid::-webkit-scrollbar-thumb{ background:#b8924c; border-radius:3px; }
.v41tile{ position:relative; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:3px; padding:5px 3px 5px; min-height:78px;
  border-radius:8px; cursor:pointer; color:#f0e0c4; overflow:hidden;
  border:1px solid color-mix(in srgb, var(--rarity,#c8a45d) 42%, #3a2f26);
  background:radial-gradient(ellipse 85% 70% at 50% 22%, color-mix(in srgb, var(--rarity,#c8a45d) 26%, transparent), transparent 72%), linear-gradient(180deg, rgba(30,23,18,.94), rgba(11,9,9,.95)); }
.v41tile:hover{ border-color:var(--rarity,#c8a45d); box-shadow:0 0 12px color-mix(in srgb, var(--rarity,#c8a45d) 35%, transparent); }
.v41tile.sel{ border-color:#ffe9b0; box-shadow:0 0 0 1.5px #ffe9b0, 0 0 16px color-mix(in srgb, var(--rarity,#c8a45d) 55%, transparent); }
.v41tile .ic{ width:42px; height:42px; display:grid; place-items:center; filter:drop-shadow(0 3px 4px rgba(0,0,0,.7)); }
.v41tile .ic svg{ width:100%; height:100%; display:block; }
.v41tile .nm{ font-size:9.5px; font-weight:800; color:#f6e7cb; text-align:center; line-height:1.12; letter-spacing:-.01em; text-shadow:0 1px 2px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
.v41tile .hn{ position:absolute; top:3px; left:5px; font:900 9px/1 "Noto Serif KR",serif; color:var(--rarity,#c8a45d); opacity:.9; }
.v41tile .own{ position:absolute; top:3px; right:4px; width:8px; height:8px; border-radius:50%; background:#7df0d0; box-shadow:0 0 6px #7df0d0; }
.v41tile .eqd{ position:absolute; bottom:2px; right:3px; font-size:7.5px; font-weight:900; color:#101a12; background:linear-gradient(180deg,#b8f5d8,#4fd1a5); padding:1px 3px; border-radius:3px; }
.v41tile .tp{ position:absolute; top:3px; right:4px; font-size:7.5px; font-weight:800; color:#e6d5b2; opacity:.85; }
.v41foot{ display:flex; align-items:center; gap:4px; padding-top:4px; border-top:1px solid rgba(240,207,134,.16); }
.v41eqStrip{ display:flex; gap:4px; flex:1; min-width:0; }
.v41eqSlot{ position:relative; width:36px; height:36px; border-radius:7px; border:1px solid color-mix(in srgb, var(--rarity,#6f6254) 55%, #2a221c); background:rgba(20,15,12,.9); display:grid; place-items:center; padding:0; cursor:pointer; overflow:hidden; }
.v41eqSlot svg{ width:26px; height:26px; }
.v41eqSlot.empty{ opacity:.5; cursor:default; }
.v41eqSlot.on{ border-color:#ffe9b0; box-shadow:0 0 10px rgba(255,220,140,.4); }
.v41eqSlot .lv{ position:absolute; right:2px; bottom:1px; font-size:8px; font-weight:900; color:#ffe9b0; text-shadow:0 1px 1px #000; }
.v41bestBtn{ flex:none; padding:6px 9px!important; font-size:10.5px!important; min-height:30px!important; }
.v41shopRight{ min-width:0; min-height:0; overflow:auto; padding:7px 12px 8px 10px; display:flex; flex-direction:column; gap:4px;
  scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v41dTop{ display:flex; gap:9px; align-items:center; }
.v41dIcon{ width:64px; height:64px; flex:none; border-radius:10px; display:grid; place-items:center; padding:6px;
  border:1px solid color-mix(in srgb, var(--rarity,#c8a45d) 60%, #3a2f26);
  background:radial-gradient(ellipse 80% 70% at 50% 26%, color-mix(in srgb, var(--rarity,#c8a45d) 34%, transparent), transparent 72%), linear-gradient(180deg,#1e1712,#0b0908); }
.v41dIcon svg{ width:100%; height:100%; filter:drop-shadow(0 3px 5px rgba(0,0,0,.75)); }
.v41dName b{ font:900 17px/1.15 "Noto Serif KR",serif; color:#fbe8c6; }
.v41dName .tags{ display:flex; gap:4px; flex-wrap:wrap; margin-top:3px; }
.v41tag{ font-size:9px; font-weight:800; padding:1px 6px; border-radius:999px; border:1px solid color-mix(in srgb, var(--tc,#c8a45d) 60%, transparent); color:var(--tc,#c8a45d); background:rgba(12,9,8,.7); }
.v41dLore{ margin:2px 0 0; font-size:10.5px; line-height:1.45; color:#cdb894; border-left:2px solid rgba(200,164,93,.45); padding-left:7px; }
.v41dSect{ font-size:9px; font-weight:900; letter-spacing:.14em; color:#b89866; margin-top:5px; }
.v41dStats{ display:flex; gap:4px; flex-wrap:wrap; }
.v41pill{ display:inline-flex; align-items:center; gap:4px; padding:3px 7px; border-radius:6px; background:rgba(34,26,18,.9); border:1px solid rgba(200,164,93,.28); font-size:10px; color:#e6d3b0; }
.v41pill i{ font-style:normal; font-size:9px; color:#ffcf80; font-weight:900; }
.v41pill b{ color:#fff0c8; }
.v41pill.extra{ border-color:rgba(120,200,230,.35); } .v41pill.extra i{ color:#8fd8ff; }
.v41dCompare{ font-size:10px; font-weight:800; padding:4px 8px; border-radius:6px; background:rgba(24,19,14,.85); border:1px solid rgba(200,164,93,.22); color:#d9c7a6; }
.v41dCompare.up{ color:#93f0c4; border-color:rgba(120,230,180,.4); } .v41dCompare.down{ color:#ffb0a0; border-color:rgba(255,140,120,.35); }
.v41dCompare.same{ color:#ffe9b0; }
.v41dPrice{ display:flex; align-items:center; gap:6px; font-size:12px; font-weight:900; color:#ffe6b8; min-height:20px; }
.v41dPrice .p{ display:inline-flex; align-items:center; gap:3px; } .v41dPrice svg{ width:15px; height:15px; } .v41dPrice .st{ color:#9fe0ff; }
.v41dPrice .owned{ color:#7df0d0; font-size:10.5px; }
.v41dPrice .otherOwn{ color:#ffd9a0; font-size:9.5px; margin-left:auto; }
.v41dActions{ display:flex; gap:5px; }
.v41dActions .v2btn{ flex:1; min-height:34px; font-size:12px; padding:6px 8px; }
.v41dTotals{ font-size:9.5px; color:#c8b28c; line-height:1.5; margin-top:2px; }
.v41dTotals b{ color:#ffe3b0; }
.v41extra{ margin-top:6px; border-top:1px dashed rgba(200,164,93,.22); padding-top:5px; display:grid; gap:4px; }
.v41extra h4{ margin:0 0 2px; font:900 11px/1.2 "Noto Serif KR",serif; color:#ffe6b8; display:flex; gap:5px; align-items:center; }
.v41extra h4 small{ font:700 8.5px/1 "Noto Sans KR",sans-serif; color:#c9b08a; }
.v41setRow{ display:flex; gap:5px; align-items:center; font-size:9px; color:#d9c5a4; padding:1px 0; }
.v41setRow .cnt{ min-width:34px; font-weight:900; color:#ffd98c; }
.v41setRow .on{ color:#7df0d0; font-weight:800; }
.v41disRow{ display:flex; gap:5px; align-items:center; font-size:9.5px; color:#ecd9ba; }
.v41disRow .nm{ flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.v41disRow button{ flex:none; border:1px solid rgba(255,170,120,.5); background:rgba(52,22,16,.8); color:#ffd9c2; font:800 9px/1 "Noto Sans KR",sans-serif; padding:3px 6px; border-radius:5px; cursor:pointer; }
.v41empty{ font-size:9.5px; color:#9c8c78; }

/* 협객 카드 뽑기 */
.v41gacha{ flex:1; min-height:0; display:grid; grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr); }
.v41gL{ min-width:0; min-height:0; overflow:auto; padding:8px 10px; display:flex; flex-direction:column; gap:7px; border-right:1px solid rgba(240,207,134,.16); scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v41gL > *{ flex:0 0 auto; }
.v41gBanner{ position:relative; overflow:hidden; border-radius:12px; padding:11px 14px 10px; border:1px solid rgba(231,200,126,.5);
  background:radial-gradient(ellipse 70% 130% at 12% 0%, rgba(255,206,120,.3), transparent 62%), radial-gradient(ellipse 60% 120% at 92% 100%, rgba(160,90,255,.22), transparent 60%), linear-gradient(120deg,#231612,#0e0a0b 70%);
  box-shadow:inset 0 0 40px rgba(0,0,0,.55); }
.v41gBanner::after{ content:""; position:absolute; right:-30px; top:-40px; width:170px; height:170px; border-radius:50%; pointer-events:none;
  background:repeating-conic-gradient(from 0deg, rgba(255,220,150,.22) 0 5deg, transparent 5deg 18deg); -webkit-mask:radial-gradient(circle, transparent 0 40%, #000 41% 62%, transparent 63%); mask:radial-gradient(circle, transparent 0 40%, #000 41% 62%, transparent 63%); animation:v41spin 22s linear infinite; }
@keyframes v41spin{ to{ transform:rotate(360deg); } }
.v41gBanner .tag{ display:inline-block; font:900 8.5px/1 "Noto Serif KR",serif; letter-spacing:.28em; color:#1a1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); padding:3px 9px 3px 11px; border-radius:999px; }
.v41gBanner h3{ margin:6px 0 2px; font:900 23px/1.1 "Noto Serif KR",serif; color:#fff1d4; letter-spacing:.03em; text-shadow:0 2px 10px #000,0 0 24px rgba(255,206,120,.35); }
.v41gBanner p{ margin:0; font-size:10.5px; color:#d8c3a0; }
.v41gRates{ display:flex; gap:5px; flex-wrap:wrap; margin-top:6px; }
.v41gBtns{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
.v41pullBtn{ position:relative; display:flex; flex-direction:column; align-items:center; gap:2px; padding:8px 6px 7px; border-radius:10px; cursor:pointer;
  border:1px solid rgba(231,200,126,.45); background:linear-gradient(180deg,#2a1f15,#120d0b); color:#ffe9be; }
.v41pullBtn b{ font:900 13px/1 "Noto Serif KR",serif; letter-spacing:.03em; }
.v41pullBtn small{ display:inline-flex; align-items:center; gap:3px; font:800 10px/1 "Noto Sans KR",sans-serif; color:#ffd98c; }
.v41pullBtn small svg{ width:13px; height:13px; }
.v41pullBtn.ten{ border-color:#f8cf78; background:radial-gradient(ellipse 80% 100% at 50% 0%, rgba(255,206,120,.28), transparent 70%), linear-gradient(180deg,#3a2716,#160e0b);
  box-shadow:0 0 16px rgba(255,200,110,.25); }
.v41pullBtn.stone b{ color:#c9ecff; } .v41pullBtn.stone{ border-color:rgba(120,196,255,.45); } .v41pullBtn.stone small{ color:#9fe0ff; }
.v41pullBtn:disabled{ opacity:.45; cursor:not-allowed; box-shadow:none; }
.v41pullBtn:not(:disabled):hover{ border-color:#fff3cf; box-shadow:0 0 18px rgba(255,210,130,.45); }
.v41pullBtn:not(:disabled):active{ transform:scale(.97); }
.v41autoRow{ display:flex; align-items:center; gap:6px; font-size:10px; color:#d9c5a4; }
.v41autoRow input{ accent-color:#e7c77e; }
.v41resultBox{ min-height:82px; border-radius:10px; border:1px solid rgba(200,164,93,.25); background:rgba(14,11,10,.7); padding:7px; }
.v41resultBox .empty{ font-size:10.5px; color:#9c8c78; padding:20px 6px; text-align:center; }
.v41resGrid{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:5px; }
.v41resCard{ position:relative; border-radius:8px; overflow:hidden; border:1px solid color-mix(in srgb, var(--gcol,#cbd5d1) 60%, #2a221c);
  background:linear-gradient(180deg,#1c1512,#0b0908); animation:v41cardIn .42s cubic-bezier(.2,1.3,.35,1) both; }
@keyframes v41cardIn{ from{ transform:translateY(14px) scale(.8) rotate(-4deg); opacity:0; } }
.v41resCard img{ width:100%; aspect-ratio:1/1; object-fit:cover; object-position:50% 16%; display:block; }
.v41resCard .nm{ display:block; text-align:center; font:900 10px/1.3 "Noto Serif KR",serif; color:#f8e8cc; padding:2px 2px 0; }
.v41resCard .sub{ display:block; text-align:center; font-size:8.5px; font-weight:800; color:#9fe6c6; padding:0 2px 3px; }
.v41resCard.up{ box-shadow:0 0 0 1.5px #ffe9b0, 0 0 16px rgba(255,210,120,.55); }
.v41resCard.up .sub{ color:#ffe08a; }
.v41gR{ min-width:0; min-height:0; overflow:auto; padding:8px 10px; scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v41gR h4{ margin:0 0 5px; font:900 13px/1.2 "Noto Serif KR",serif; color:#ffe6b8; display:flex; align-items:center; gap:6px; }
.v41gR h4 small{ font:700 9px/1 "Noto Sans KR",sans-serif; color:#c9b08a; margin-left:auto; }
.v41heroRow{ display:grid; grid-template-columns:30px minmax(0,1fr) auto; align-items:center; gap:7px; padding:4px 6px; border-radius:8px; margin-bottom:3px;
  border:1px solid rgba(200,164,93,.14); background:rgba(20,15,12,.62); }
.v41heroRow.cur{ border-color:rgba(231,200,126,.55); background:rgba(40,29,18,.75); }
.v41heroRow img{ width:30px; height:30px; border-radius:6px; object-fit:cover; object-position:50% 14%; border:1px solid var(--gcol,#c8a45d); }
.v41heroRow .hrInfo{ min-width:0; }
.v41heroRow .hrName{ display:flex; align-items:center; gap:5px; font:800 11.5px/1.15 "Noto Serif KR",serif; color:#f6e6c8; }
.v41heroRow .hrName span{ font:700 9px/1 "Noto Sans KR",sans-serif; color:#b8a688; }
.v41heroRow .hrBar{ height:4px; border-radius:2px; background:rgba(255,255,255,.09); overflow:hidden; margin-top:3px; }
.v41heroRow .hrBar i{ display:block; height:100%; background:linear-gradient(90deg,#b48c4e,#ffe9b0); }
.v41heroRow .hrProg{ font-size:8.5px; font-weight:800; color:#d3bf9c; margin-top:1px; }
.v41heroRow .hrBtn{ min-height:0; padding:4px 7px; border-radius:6px; border:1px solid rgba(200,164,93,.35); background:rgba(34,25,16,.9); color:#ffe9b0; font:800 9.5px/1 "Noto Sans KR",sans-serif; cursor:pointer; white-space:nowrap; }
.v41heroRow .hrBtn.ready{ border:0; background:linear-gradient(180deg,#ffe9b0,#d4a94d); color:#1d1305; box-shadow:0 0 12px rgba(255,200,110,.5); }
.v41heroRow .hrBtn:disabled{ opacity:.5; cursor:default; }

/* 모바일 가로(낮은 높이) 상점 최적화 */
@media (max-height:520px), (max-width:900px){
  #v2camp[data-group="shop"] .v2panel{ height:calc(100dvh - 8px); max-height:calc(100dvh - 8px); }
  #v2camp[data-group="shop"] .v2header{ padding:4px 10px 3px!important; }
  #v2camp[data-group="shop"] .v2header h2{ font-size:15px; }
  #v2camp[data-group="shop"] .v2header p{ font-size:9.5px; }
  #v2camp[data-group="shop"] #v2close{ min-height:26px; padding:4px 8px; font-size:11px; }
  .v41modeBar{ padding:3px 6px 3px; gap:4px; }
  .v41modeBar .v41mTab{ padding:3px 8px; font-size:10px; min-height:24px; }
  .v41modeBar .v41coins{ font-size:9.5px; } .v41modeBar .v41coins svg{ width:12px; height:12px; }
  .v41shopLeft{ padding:3px 5px 3px 6px; gap:3px; }
  .v41cats button{ padding:1px 6px; font-size:9.5px; min-height:20px; }
  .v41tierRow{ font-size:8px; }
  .v41shopNotice{ font-size:8.5px; padding:2px 5px; }
  .v41grid{ grid-template-columns:repeat(8,minmax(0,1fr)); gap:3px; }
  .v41tile{ min-height:58px; padding:3px 1px 3px; border-radius:6px; }
  .v41tile .ic{ width:30px; height:30px; }
  .v41tile .nm{ font-size:8px; }
  .v41tile .hn{ font-size:7px; top:2px; left:3px; }
  .v41tile .eqd{ font-size:6.5px; }
  .v41eqSlot{ width:26px; height:26px; border-radius:5px; } .v41eqSlot svg{ width:19px; height:19px; }
  .v41bestBtn{ padding:4px 6px!important; font-size:9px!important; min-height:24px!important; }
  .v41shopRight{ padding:4px 6px 5px 6px; gap:2px; }
  .v41dIcon{ width:42px; height:42px; border-radius:7px; padding:4px; }
  .v41dName b{ font-size:12.5px; } .v41tag{ font-size:7.5px; padding:0 4px; }
  .v41dLore{ font-size:8.5px; line-height:1.35; } .v41dSect{ font-size:7.5px; margin-top:2px; }
  .v41pill{ font-size:8px; padding:1px 4px; } .v41dCompare{ font-size:8px; padding:2px 5px; }
  .v41dPrice{ font-size:9.5px; } .v41dPrice svg{ width:12px; height:12px; }
  .v41dActions .v2btn{ min-height:26px; font-size:10px; padding:3px 5px; }
  .v41dTotals{ font-size:7.5px; } .v41extra h4{ font-size:9.5px; } .v41setRow{ font-size:7.5px; } .v41disRow{ font-size:8px; }
  .v41gL{ padding:4px 6px; gap:4px; } .v41gR{ padding:4px 6px; }
  .v41gBanner{ padding:6px 9px 6px; border-radius:9px; } .v41gBanner h3{ font-size:16px; margin:3px 0 1px; } .v41gBanner p{ font-size:8.5px; }
  .v41gRates{ margin-top:2px; } .v41pullBtn{ padding:4px 4px; } .v41pullBtn b{ font-size:10px; } .v41pullBtn small{ font-size:8px; }
  .v41resGrid{ grid-template-columns:repeat(5,minmax(0,1fr)); gap:3px; } .v41resCard .nm{ font-size:8px; } .v41resCard .sub{ font-size:7px; }
  .v41gR h4{ font-size:10px; margin-bottom:3px; } .v41heroRow{ grid-template-columns:22px minmax(0,1fr) auto; gap:4px; padding:2px 4px; margin-bottom:2px; }
  .v41heroRow img{ width:22px; height:16px; } .v41heroRow .hrName{ font-size:9.5px; } .v41heroRow .hrProg{ font-size:7px; }
  .v41heroRow .hrBtn{ font-size:8px; padding:2px 4px; }
  .v41gb{ font-size:8px; padding:1px 4px; } .v41gb b{ font-size:7.5px; }
  #v2camp .v41gradePanel{ padding:6px 8px; margin-top:6px; } .v41gradeHead strong{ font-size:11px; }
}
`;

try{ document.head.insertAdjacentHTML('beforeend', '<style id="v41style">' + V41_CSS + '</style>'); }catch(e){}

/* ======================================================================
   2. V4.1 상태 · 협객 등급(일반→신화) · 개별 성장
   ====================================================================== */
const GRADES = [
  { name:'일반', hanja:'凡', color:'#cfd8d4', need:3,  mult:1.00 },
  { name:'레어', hanja:'靈', color:'#7cc4ff', need:5,  mult:1.10 },
  { name:'영웅', hanja:'英', color:'#c79bff', need:8,  mult:1.22 },
  { name:'전설', hanja:'傳', color:'#f8cf78', need:12, mult:1.38 },
  { name:'신화', hanja:'神', color:'#ff7ad9', need:0,  mult:1.60 }
];
const V41_KEY = 'gangho-v41-state-v1';
const V41 = { grades:{}, snd:{}, autoGrade:true, shopMode:'items', shopSlot:-1, shopSel:{slot:0,ti:0,vi:0},
  gachaLast:[], lastPullAt:0, pulls:0, lastUlt:null, ultCount:0, fx:[], projs:[], beams:[], fissures:[],
  promptT:0, zoomHintShown:false };

function v41Load(){
  try{
    const d = JSON.parse(localStorage.getItem(V41_KEY) || '{}');
    if(d && typeof d === 'object'){
      if(d.grades && typeof d.grades === 'object') V41.grades = d.grades;
      if(typeof d.autoGrade === 'boolean') V41.autoGrade = d.autoGrade;
      if(typeof d.pulls === 'number') V41.pulls = d.pulls;
      if(d.snd && typeof d.snd === 'object') V41.snd = d.snd;
    }
  }catch(e){}
}
function v41Save(){
  try{
    const g = {};
    for(const st in v2.heroStates){
      const hs = v2.heroStates[st];
      if(hs && typeof hs.grade === 'number') g[st] = { grade:hs.grade, cards:hs.cards||0, talents:hs.talents||[0,0,0] };
    }
    localStorage.setItem(V41_KEY, JSON.stringify({ grades:V41.grades, autoGrade:V41.autoGrade, pulls:V41.pulls, snd:V41.snd, heroes:g }));
  }catch(e){}
}
function v41HydrateFromRaw(){
  try{
    const raw = JSON.parse(localStorage.getItem(V2KEY) || 'null');
    if(!raw) return;
    const hs = raw.heroStates || {};
    for(const h of HEROES){
      const st = v2Hero(h.id); const src = hs[h.id];
      if(!st) continue;
      if(typeof st.grade !== 'number') st.grade = clampN(Math.floor(Number(src && src.grade) || 0), 0, 4);
      if(typeof st.cards !== 'number') st.cards = Math.max(0, Math.floor(Number(src && src.cards) || 0));
      if(!Array.isArray(st.talents)) st.talents = [0,1,2].map(function(i){ return clampN(Math.floor(Number(src && src.talents && src.talents[i]) || 0), 0, 15); });
    }
  }catch(e){}
  // 등급 저장소(별도 키)도 병합
  try{
    const d = JSON.parse(localStorage.getItem(V41_KEY) || 'null');
    if(d && d.heroes){
      for(const id in d.heroes){
        const st = v2Hero(id); const s = d.heroes[id];
        if(!st || !s) continue;
        if(typeof s.grade === 'number' && s.grade > (st.grade||0)) st.grade = clampN(s.grade, 0, 4);
        if(typeof s.cards === 'number') st.cards = Math.max(st.cards||0, s.cards|0);
        if(Array.isArray(s.talents)) st.talents = s.talents.map(function(x){ return clampN(Math.floor(Number(x)||0), 0, 15); });
      }
    }
  }catch(e){}
  // 진행 등급 병합 (스테이지)
  try{
    const d = JSON.parse(localStorage.getItem(V41_KEY) || 'null');
    if(d && d.grades) V41.grades = d.grades;
  }catch(e){}
}

/* 협객 상태 접근 (v2Hero 는 V3.5 heroStates 를 돌려준다) */
function v41State(id){
  const st = v2Hero(id);
  if(!st) return { rank:0, exp:0, runs:0, equipped:{}, grade:0, cards:0, talents:[0,0,0] };
  if(typeof st.grade !== 'number' || st.grade !== st.grade) st.grade = 0;
  st.grade = clampN(st.grade|0, 0, 4);
  if(typeof st.cards !== 'number' || st.cards !== st.cards) st.cards = 0;
  st.cards = Math.max(0, st.cards|0);
  if(!Array.isArray(st.talents)) st.talents = [0,0,0];
  while(st.talents.length < 3) st.talents.push(0);
  return st;
}
function v41GradeOf(idOrIdx){
  const id = (typeof idOrIdx === 'number') ? HEROES[idOrIdx].id : idOrIdx;
  const st = v41State(id);
  return clampN(st.grade|0, 0, 4);
}
function v41GradeMult(idOrIdx){ return GRADES[v41GradeOf(idOrIdx)].mult; }
function v41GradeBadge(idOrIdx, cls){
  const g = v41GradeOf(idOrIdx), G0 = GRADES[g];
  return '<span class="v41gb g'+g+(cls ? ' '+cls : '')+'"><b>'+G0.hanja+'</b>'+G0.name+'</span>';
}

/* ---- v2.talents → 협객 개인 심법(개별 수련) ---- */
function v41InstallTalentProp(obj){
  if(!obj) return;
  const d = Object.getOwnPropertyDescriptor(obj, 'talents');
  if(d && d.get) return;
  Object.defineProperty(obj, 'talents', {
    configurable:true, enumerable:false,
    get: function(){
      try{ const st = v41State(HEROES[selectedHero].id); return st.talents; }catch(e){ return [0,0,0]; }
    },
    set: function(v){
      try{ if(Array.isArray(v)){ const st = v41State(HEROES[selectedHero].id); st.talents = [0,1,2].map(function(i){ return clampN(Math.floor(Number(v[i])||0), 0, 15); }); } }catch(e){}
    }
  });
}

/* ---- v2Sanitize 래핑: grade/cards/talents 보존 ---- */
try{
  const prevSan = window.v2Sanitize;
  window.v2Sanitize = function(obj){
    const a = prevSan.apply(this, arguments);
    try{
      const rawHS = (obj && obj.heroStates && typeof obj.heroStates === 'object') ? obj.heroStates : null;
      for(const h of HEROES){
        const st = a.heroStates && a.heroStates[h.id];
        if(!st) continue;
        const src = rawHS ? rawHS[h.id] : null;
        st.grade = clampN(Math.floor(Number(src && src.grade) || 0), 0, 4);
        st.cards = Math.max(0, Math.floor(Number(src && src.cards) || 0));
        st.talents = [0,1,2].map(function(i){ return clampN(Math.floor(Number(src && src.talents && src.talents[i]) || 0), 0, 15); });
      }
      v41InstallTalentProp(a);
    }catch(e){}
    return a;
  };
}catch(e){}

/* ---- v2Loadout 보강: 현재 선택 협객 전용 (V3.5 가 이미 협객별 equipped를 사용) ---- */
/* ---- calcStats: 협객 등급 배수 반영 ---- */
try{
  const prevCalc = window.calcStats;
  window.calcStats = function(full){
    const r = prevCalc.apply(this, arguments);
    try{
      if(typeof G !== 'undefined' && G && G.stats && G.hero){
        const mult = v41GradeMult(G.hero.id);
        if(mult > 1.0001){
          G.stats.dmgMul *= mult;
          G.stats.maxHp *= 1 + (mult - 1) * 0.70;
          G.player.hp = Math.min(G.player.hp, G.stats.maxHp);
          if(full) G.player.hp = G.stats.maxHp;
        }
      }
    }catch(e){}
    return r;
  };
}catch(e){}

/* ---- 전투력: 등급 배수 반영 ---- */
function v41CP(){
  let cp = 0;
  try{ cp = (window.__V4 && typeof window.__V4.cp === 'function') ? window.__V4.cp() : 0; }catch(e){}
  try{
    const st = v41State(HEROES[selectedHero].id);
    cp = Math.round(cp * v41GradeMult(HEROES[selectedHero].id) + (st.cards||0)*3);
  }catch(e){}
  return cp;
}
function v41SyncCP(){
  try{
    const el = qs('#v4cp b'); if(el) el.textContent = v41CP().toLocaleString();
    const stMine = qs('#v4stagecp .mine b'); if(stMine) stMine.textContent = v41CP().toLocaleString();
    const em = qs('#v4stagecp em');
    if(em){
      let rec = 0; try{ rec = (window.__V4 && window.__V4.rec) ? window.__V4.rec(selectedStage) : 0; }catch(e){}
      const ok = v41CP() >= rec; em.className = ok ? 'ok' : 'up'; em.textContent = ok ? '도전 가능' : '성장 권장';
    }
  }catch(e){}
}

/* ======================================================================
   3. 협객 선택: 스크롤 안내 · 등급 배지 · 상세 정보 보강
   ====================================================================== */
function v41DecorateHeroCards(){
  try{
    const box = qs('#herocards'); if(!box) return;
    for(const card of qsa('.herocard', box)){
      const idx = Number(card.dataset.hero);
      const h = HEROES[idx]; if(!h) continue;
      const st = v41State(h.id);
      let gb = card.querySelector('.v41gb');
      if(!gb){
        gb = document.createElement('span');
        gb.className = 'v41gb g0';
        gb.setAttribute('aria-hidden', 'true');
        card.appendChild(gb);
      }
      gb.className = 'v41gb g' + st.grade;
      gb.innerHTML = '<b>' + GRADES[st.grade].hanja + '</b>' + GRADES[st.grade].name;
      card.setAttribute('aria-label', h.name + ' · ' + h.sect + ' · ' + V2RANKS[st.rank|0] + ' · 협객 등급 ' + GRADES[st.grade].name + ' · HP ' + h.hp);
    }
    let cue = qs('#v41scrollCue');
    const step1 = qs('#step1');
    if(!cue && step1){ cue = document.createElement('div'); cue.id = 'v41scrollCue'; cue.setAttribute('aria-hidden','true'); cue.innerHTML = '▼ 협객 스크롤'; step1.appendChild(cue); }
    if(cue){
      const canScroll = box.scrollHeight > box.clientHeight + 4;
      const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 6;
      cue.classList.toggle('on', canScroll && !atEnd);
    }
  }catch(e){}
}
try{
  const prevBuildCards = buildHeroCards;
  buildHeroCards = function(){
    const r = prevBuildCards.apply(this, arguments);
    try{ v41DecorateHeroCards(); }catch(e){}
    return r;
  };
}catch(e){}

try{
  const prevBuildDetail = buildDetail;
  buildDetail = function(){
    const r = prevBuildDetail.apply(this, arguments);
    try{ v41DecorateDetail(); }catch(e){}
    return r;
  };
}catch(e){}
function v41DecorateDetail(){
  try{
    const info = qs('#detail .v23detailInfo'); if(!info) return;
    const h = HEROES[selectedHero]; const st = v41State(h.id); const G0 = GRADES[st.grade];
    let row = info.querySelector('.v41detailGradeRow');
    if(!row){
      row = document.createElement('div'); row.className = 'v41detailGradeRow';
      const sect = info.querySelector('.v23sect');
      if(sect && sect.parentNode) sect.parentNode.insertBefore(row, sect.nextSibling); else info.insertBefore(row, info.firstChild);
    }
    const nextNeed = G0.need;
    const prog = st.grade >= 4 ? '최고 등급' : ('카드 ' + st.cards + ' / ' + nextNeed);
    const canUp = st.grade < 4 && st.cards >= nextNeed;
    row.innerHTML = '<span class="v41gb g' + st.grade + '"><b>' + G0.hanja + '</b>협객 등급 ' + G0.name + '</span>'
      + '<small>' + prog + ' · 공격 ×' + G0.mult.toFixed(2) + '</small>'
      + (canUp ? '<button type="button" class="v41gradeUpBtn" data-v41gradeup="' + selectedHero + '">등급 승급</button>' : '');
  }catch(e){}
}

/* 스크롤 안내 pill 주입 + 스크롤 이벤트 */
setTimeout(function(){
  try{
    const step1 = qs('#step1');
    if(step1 && !qs('#v41scrollCue')){
      const cue = document.createElement('div'); cue.id = 'v41scrollCue'; cue.setAttribute('aria-hidden','true');
      cue.innerHTML = '▼ 협객 스크롤';
      step1.appendChild(cue);
    }
    const box = qs('#herocards');
    if(box && !box.__v41scroll){ box.__v41scroll = true; box.addEventListener('scroll', v41DecorateHeroCards, {passive:true}); }
  }catch(e){}
}, 600);

/* ======================================================================
   4. 월드맵: 메달리온 노드 · 클리어 등급 · 잠금 자물쇠 · 줌 컨트롤
   ====================================================================== */
const GRADE_ORDER = ['C','B','A','S','SS','SSS'];
const GRADE_STARS = { 'C':1, 'B':2, 'A':3, 'S':3, 'SS':3, 'SSS':3 };
const GRADE_COLOR = { 'SSS':'#ffd166', 'SS':'#ffe9b0', 'S':'#5eead4', 'A':'#93c5fd', 'B':'#c9dcd6', 'C':'#fca5a5' };
const V41_LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="11" rx="2.4" fill="#c9c3b6" stroke="#121016" stroke-width="1.3"/><path d="M8 10V7.4a4 4 0 0 1 8 0V10" fill="none" stroke="#c9c3b6" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15" r="1.9" fill="#15131a"/><path d="M12 16.4v2.8" stroke="#15131a" stroke-width="2" stroke-linecap="round"/></svg>';
const V41_RING_SVG = '<svg class="v41ring" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="32" cy="32" r="30.5" stroke-width="1.7"/><circle cx="32" cy="32" r="27" stroke-width="1" stroke-dasharray="1.6 3.4"/><circle cx="32" cy="32" r="22.5" stroke-width="1.1" opacity=".8"/><path d="M32 1.5v5M32 57.5v5M1.5 32h5M57.5 32h5" stroke-width="2.2"/><circle cx="32" cy="5" r="1.9" fill="currentColor" stroke="none"/><circle cx="32" cy="59" r="1.9" fill="currentColor" stroke="none"/><circle cx="5" cy="32" r="1.9" fill="currentColor" stroke="none"/><circle cx="59" cy="32" r="1.9" fill="currentColor" stroke="none"/></svg>';

function v41GradeForStage(st){
  const g = V41.grades[st];
  if(g && GRADE_ORDER.indexOf(g) >= 0) return g;
  try{
    if(v2.diffClears[3] && v2.diffClears[3].includes(st)) return 'SS';
    if(v2.diffClears[2] && v2.diffClears[2].includes(st)) return 'S';
    if(v2.diffClears[1] && v2.diffClears[1].includes(st)) return 'A';
    if(v2.diffClears[0] && v2.diffClears[0].includes(st)) return 'B';
  }catch(e){}
  return 'B';
}
function v41RecordGrade(st, letter){
  if(!letter) return;
  const prev = V41.grades[st];
  if(!prev || GRADE_ORDER.indexOf(letter) > GRADE_ORDER.indexOf(prev)){ V41.grades[st] = letter; v41Save(); }
}

function v41DecorateMapNodes(){
  try{
    const nodes = qs('#v34nodes'); if(!nodes) return;
    for(const b of qsa('.v34node', nodes)){
      const st = Number(b.dataset.stage); if(!st) continue;
      if(!b.querySelector('.v41ring')){
        b.insertAdjacentHTML('afterbegin', V41_RING_SVG + '<span class="v41lock" aria-hidden="true">' + V41_LOCK_SVG + '</span>');
      }
      if(!b.querySelector('.v41grade')){
        const g = document.createElement('span'); g.className = 'v41grade'; g.setAttribute('aria-hidden','true');
        b.appendChild(g);
      }
      const locked = b.classList.contains('locked');
      const cleared = b.classList.contains('cleared');
      const gd = b.querySelector('.v41grade');
      if(locked){
        gd.innerHTML = '';
        b.setAttribute('aria-label', '스테이지 ' + st + ' 잠김 — 이전 스테이지를 먼저 클리어하세요');
      } else if(cleared){
        const letter = v41GradeForStage(st);
        const stars = GRADE_STARS[letter] || 1;
        gd.innerHTML = '<b style="color:' + (GRADE_COLOR[letter]||'#ffe9b0') + '">' + letter + '</b><i>' + '★'.repeat(stars) + '</i>';
        const r2 = Math.floor((st-1)/10);
        const feat = (typeof MAP_FEATURES !== 'undefined' && MAP_FEATURES[r2]) ? MAP_FEATURES[r2][(st-1)%10] : '';
        b.setAttribute('aria-label', '스테이지 ' + st + (feat ? ' ' + feat : '') + ' 클리어 완료 · 등급 ' + letter + ' ' + stars + '별 — 다시 도전할 수 있습니다');
      } else {
        gd.innerHTML = '';
      }
    }
  }catch(e){}
}

/* 줌 컨트롤 버튼 마운트 */
function v41MountZoom(){
  try{
    const vp = qs('#v34viewport'); if(!vp) return;
    let box = qs('#v41zoom', vp);
    if(!box){
      box = document.createElement('div'); box.id = 'v41zoom'; box.setAttribute('role','group'); box.setAttribute('aria-label','월드맵 확대·축소');
      box.innerHTML = '<button type="button" class="zo" data-z="out" aria-label="축소">−</button>'
        + '<span class="pct" aria-live="polite">100%</span>'
        + '<button type="button" class="zi" data-z="in" aria-label="확대">＋</button>'
        + '<button type="button" class="rst" data-z="reset" aria-label="확대 초기화">초기화</button>';
      vp.appendChild(box);
      const stop = function(e){ e.stopPropagation(); };
      box.addEventListener('pointerdown', stop);
      box.addEventListener('mousedown', stop);
      box.addEventListener('wheel', stop, {passive:true});
      box.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        const b = e.target.closest('button[data-z]'); if(!b) return;
        const api = window.v34Zoom; if(!api) return;
        try{ AudioSys.init(); AudioSys.tone(660,0.07,'triangle',0.04,null,true); }catch(err){}
        if(b.dataset.z === 'in') api.by(1.22);
        else if(b.dataset.z === 'out') api.by(1/1.22);
        else api.reset();
      });
    }
    v41ZoomUI();
  }catch(e){}
}
window.v41ZoomUI = function(){
  try{
    const pct = qs('#v41zoom .pct');
    const api = window.v34Zoom;
    if(pct && api) pct.textContent = Math.round(api.get() * 100) + '%';
    const hint = qs('#v34hint');
    if(hint && !window.__v41zoomHint){
      window.__v41zoomHint = true;
      hint.textContent = '드래그 이동 · 휠/핀치 확대 · 지역 칩으로 바로 이동';
    }
  }catch(e){}
};

/* ======================================================================
   5. 렌더/업데이트 래핑 (V4.1: 맵 노드 재장식, FX, 스킬, 소환수)
   ====================================================================== */
try{
  const prevDraw = window.v22DrawStage;
  if(typeof prevDraw === 'function'){
    const prevStyle = prevDraw;
    window.v22DrawStage = function(){
      const r = prevStyle.apply(this, arguments);
      try{
        v41DecorateMapNodes();
        v41MountZoom();
        v41SyncCP();
        v41DecorateDetail();
      }catch(e){}
      return r;
    };
  }
}catch(e){}

/* 결과 화면: 최고 등급 저장 */
try{
  const prevEnd = window.endGame;
  if(typeof prevEnd === 'function'){
    window.endGame = function(won){
      const r = prevEnd.apply(this, arguments);
      try{
        if(won && typeof G !== 'undefined' && G && G.cfg){
          const gl = qs('#gradeletter');
          const letter = gl ? (gl.textContent || '').trim() : '';
          if(letter) v41RecordGrade(G.cfg.stage, letter);
          v41Save();
        }
      }catch(e){}
      return r;
    };
  }
}catch(e){}

/* 초기 부팅 */
v41Load();
v41InstallTalentProp(v2);
v41HydrateFromRaw();
/* 저장할 때마다 V4.1 등급·카드·전용 심법 스냅샷도 함께 보관 */
try{
  const prevSave41 = window.v2Save;
  window.v2Save = function(){
    const r = prevSave41.apply(this, arguments);
    try{ v41Save(); }catch(e){}
    return r;
  };
}catch(e){}

/* ======================================================================
   6. BGM — 경쾌하고 웅장한 무협 영웅 사운드트랙 (132~139 BPM)
   · 로비: 132 BPM 영웅 서사시 (북대 + 쟁가 + 죽적)
   · 전투: 139 BPM 질주하는 타악 + 비파 16분음 아르페지오 + 죽적 선율
   ====================================================================== */
(function v41Music(){
  /* D 단조 펜타토닉 + 영웅적 반음(Bb, E) 컬러 */
  const S = [146.83,164.81,174.61,196.00,220.00,233.08,261.63,293.66,329.63,349.23,392.00,440.00,466.16,523.25,587.33,659.25,698.46,783.99,880.00,987.77,1046.50];
  const M = (typeof V33Music !== 'undefined') ? V33Music : window.V33Music; if(!M) return;
  M._v41scale = S;

  M._v41out = function(){
    const ctx = AudioSys.ctx; if(!ctx) return null;
    const o = this.out(); return o;
  };
  /* 밝고 또렷한 쟁가/비파 현 */
  M.v41Pluck = function(freq, time, vol, pan, bright){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v41out(); if(!out) return;
    const src = ctx.createBufferSource(); src.buffer = this.pluckBuf(ctx, freq, !!bright);
    const g = ctx.createGain(); g.gain.value = vol || 0.05;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = bright ? 3900 : 2500; lp.Q.value = 0.8;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 150; hp.Q.value = 0.4;
    src.connect(lp); lp.connect(hp); hp.connect(g);
    let tail = g;
    if(pan !== undefined && ctx.createStereoPanner){ const p = ctx.createStereoPanner(); p.pan.value = clampN(pan, -0.8, 0.8); g.connect(p); tail = p; }
    tail.connect(out);
    if(AudioSys.echo){ const e = ctx.createGain(); e.gain.value = bright ? 0.14 : 0.1; tail.connect(e); e.connect(AudioSys.echo); }
    src.start(time);
  };
  /* 웅장한 태고/북 */
  M.taiko = function(time, vol, low, hi){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v41out(); if(!out) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(low ? 98 : (hi ? 176 : 138), time);
    o.frequency.exponentialRampToValueAtTime(low ? 40 : (hi ? 92 : 64), time + 0.16);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol * 0.95, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
    o.connect(g); g.connect(out); o.start(time); o.stop(time + 0.27);
    /* 북 테두리 클릭 */
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = low ? 300 : 880; nf.Q.value = 0.9;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vol * 0.4, time); ng.gain.exponentialRampToValueAtTime(0.0002, time + 0.07);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(time); ns.stop(time + 0.08);
  };
  /* 맑은 목탁/북테 (KA) */
  M.rim = function(time, vol, pitch){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v41out(); if(!out) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(pitch || 1250, time);
    g.gain.setValueAtTime(vol, time); g.gain.exponentialRampToValueAtTime(0.0002, time + 0.045);
    o.connect(g); g.connect(out); o.start(time); o.stop(time + 0.05);
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 2800;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vol * 0.5, time); ng.gain.exponentialRampToValueAtTime(0.0002, time + 0.035);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(time); ns.stop(time + 0.04);
  };
  /* 영웅적 금관/호른 스타브 */
  M.brass = function(freq, time, dur, vol){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v41out(); if(!out) return;
    for(const [type, det] of [['sawtooth', 0], ['square', 4]]){
      const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = type; o.frequency.setValueAtTime(freq, time); o.detune.value = det;
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(720, time); lp.frequency.linearRampToValueAtTime(1500, time + 0.12); lp.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + 0.035);
      g.gain.setValueAtTime(vol * 0.8, time + Math.max(0.1, dur - 0.1)); g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o.connect(lp); lp.connect(g); g.connect(out); o.start(time); o.stop(time + dur + 0.05);
    }
  };
  /* 죽적 독주 (청량하게 비상하는 용의 소리) */
  M.v41Dizi = function(freq, time, dur, vol){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v41out(); if(!out) return;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.setValueAtTime(freq * 0.955, time); o.frequency.exponentialRampToValueAtTime(freq, time + 0.055);
    o2.frequency.setValueAtTime(freq * 2 * 0.955, time); o2.frequency.exponentialRampToValueAtTime(freq * 2, time + 0.055);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.6; lg.gain.value = freq * 0.0075;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 4200; lp.Q.value = 0.7;
    g2.gain.value = 0.22;
    const d = Math.max(0.12, dur);
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + 0.045);
    g.gain.setValueAtTime(vol * 0.9, time + Math.max(0.06, d - 0.09)); g.gain.exponentialRampToValueAtTime(0.0001, time + d);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(out);
    if(AudioSys.echo){ const e = ctx.createGain(); e.gain.value = 0.3; lp.connect(e); e.connect(AudioSys.echo); }
    /* 숨결 노이즈 */
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 3200; nf.Q.value = 0.9;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(vol * 0.14, time); ng.gain.exponentialRampToValueAtTime(0.0003, time + d);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(time); ns.stop(time + d + 0.03);
    o.start(time); o2.start(time); lfo.start(time);
    const end = time + d + 0.05; o.stop(end); o2.stop(end); lfo.stop(end);
  };
  /* 추진력 있는 베이스 펄스 */
  M.v41Bass = function(freq, time, dur, vol){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v41out(); if(!out) return;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(freq, time); o2.frequency.setValueAtTime(freq, time);
    lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(vol, time + 0.02);
    g.gain.exponentialRampToValueAtTime(vol * 0.55, time + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out); o.start(time); o2.start(time);
    o.stop(time + dur + 0.03); o2.stop(time + dur + 0.03);
  };

  /* ---- 화음/선율 데이터 (32스텝 = 2마디) ---- */
  /* 전투: 139 BPM — Dm · Bb · C · Dm */
  const B_CH = [
    { bass: 0,  arp: [0,4,7,9,11,9,7,4,   0,4,7,11,13,11,9,7] },
    { bass: 5,  arp: [5,9,12,14,16,14,12,9,   5,9,12,16,17,16,14,12] },
    { bass: 6,  arp: [6,9,11,13,14,13,11,9,   6,9,11,14,16,14,13,11] },
    { bass: 0,  arp: [0,4,7,11,14,11,9,7,   12,11,9,7,4,7,9,11] }
  ];
  const B_MEL = [
    [0,11,3],[3,13,1],[4,14,4],[8,13,2],[10,11,2],[12,14,2],[14,16,4],
    [18,17,2],[20,16,2],[22,14,2],[24,13,4],[28,14,2],[30,11,2],
    [32,13,3],[35,14,1],[36,16,4],[40,17,2],[42,18,2],[44,17,2],[46,16,2],
    [48,14,4],[52,16,2],[54,17,2],[56,19,4],[60,17,2],[62,14,2]
  ];
  /* 로비: 132 BPM — D · C · Bb · G 영웅 행진곡 */
  const L_CH = [
    { bass: 0,  arp: [7,9,11,13,14,16,14,11,   13,11,9,11,14,16,17,14] },
    { bass: 6,  arp: [6,9,11,13,14,13,11,9,   11,13,14,16,18,16,14,13] },
    { bass: 5,  arp: [5,9,12,14,16,14,12,9,   12,14,16,17,16,14,12,9] },
    { bass: 3,  arp: [3,7,10,11,14,15,14,11,   10,11,14,15,17,15,14,11] }
  ];
  const L_MEL = [
    [0,14,3],[3,16,1],[4,17,3],[7,16,1],[8,14,2],[10,13,2],[12,11,4],
    [16,13,3],[19,14,1],[20,16,4],[24,17,2],[26,16,2],[28,14,4],
    [32,16,3],[35,17,1],[36,18,4],[40,17,2],[42,16,2],[44,14,2],[46,13,2],
    [48,14,4],[52,13,2],[54,11,2],[56,9,4],[60,11,2],[62,14,2]
  ];

  M.schedule = function(mode, step, time, stepDur){
    if(AudioSys.muted || !AudioSys.ctx) return;
    const m = step % 64, bar = Math.floor(step / 64);
    const isBoss = (typeof G !== 'undefined' && G && G.boss);
    if(mode === 'battle'){
      const chIdx = Math.floor(m / 16) % 4, ch = B_CH[chIdx];
      const a = m % 16;
      /* 드럼: 질주하는 타악 */
      if(a === 0 || a === 8) this.taiko(time, 0.20, true);
      if(a === 4 || a === 12) this.taiko(time, 0.13, false, false);
      if(a === 6 || a === 14) this.taiko(time, 0.10, false, true);
      if(a === 2 || a === 10) this.taiko(time, 0.075, false, false);
      if(a % 2 === 1) this.rim(time, 0.035 + (a % 4 === 3 ? 0.02 : 0), 1150 + (a % 4) * 90);
      if(a === 15 && (bar % 2 === 1)){ /* 마디 넘김 필인 */
        this.taiko(time + stepDur * 0.33, 0.08, false, true);
        this.rim(time + stepDur * 0.66, 0.05, 1500);
      }
      if(isBoss && (a === 3 || a === 11)) this.taiko(time, 0.11, false, true);
      /* 베이스: 8분음 펄스 */
      if(a % 2 === 0){
        const oct = (a === 14) ? 2 : 1;
        this.v41Bass((S[ch.bass] / 2) * oct, time, stepDur * 1.85, 0.085);
      }
      /* 금관 스타브 (16스텝마다) */
      if(a === 0){
        this.brass(S[ch.arp[0] + 7 < 20 ? ch.arp[0] + 5 : 12], time, stepDur * 5.5, 0.022);
        this.bell(S[ch.arp[4]], time, 0.012);
      }
      /* 쟁가/비파 16분음 아르페지오 */
      const note = ch.arp[a];
      const accent = (a % 4 === 0);
      this.v41Pluck(S[note], time, 0.030 + (accent ? 0.020 : 0), Math.sin(step * 0.45 + chIdx) * 0.42, true);
      if(a % 4 === 2) this.v41Pluck(S[Math.min(20, note + 4)], time + stepDur * 0.5, 0.018, -Math.sin(step * 0.5) * 0.36, true);
      if(a === 7 || a === 15) this.v41Pluck(S[Math.min(20, note + 7)], time + stepDur * 0.5, 0.02, 0.3, true);
      /* 죽적 영웅 선율 */
      for(let i = 0; i < B_MEL.length; i++){
        const ev = B_MEL[i]; if(ev[0] !== m) continue;
        const dur = Math.max(0.11, ev[2] * stepDur * 0.94);
        this.v41Dizi(S[ev[1]], time, dur, 0.075);
        if(isBoss) this.v41Dizi(S[Math.min(20, ev[1] + 5)], time + stepDur * 0.5, dur * 0.5, 0.02);
      }
      /* 에코 플럭: 반박자 뒤풀이 */
      if(a === 0 || a === 8) this.v41Pluck(S[ch.arp[(a + 5) % 16] + 1 < 21 ? ch.arp[(a + 5) % 16] + 1 : 14], time + stepDur * 3, 0.02, -0.35, false);
      /* 바람 한 점 */
      if(Math.random() < 0.05) this.v41Dizi(S[18], time + stepDur * 0.5, stepDur * 2.2, 0.018);
    } else {
      const chIdx = Math.floor(m / 16) % 4, ch = L_CH[chIdx];
      const a = m % 16;
      /* 경쾌한 행진 북 */
      if(a === 0 || a === 8) this.taiko(time, 0.13, true);
      if(a === 4 || a === 12) this.taiko(time, 0.075, false, false);
      if(a === 6 || a === 14) this.rim(time, 0.032, 1250);
      if(a % 2 === 1) this.rim(time, 0.016, 1600);
      /* 가벼운 베이스 */
      if(a % 4 === 0) this.v41Bass(S[ch.bass] / 2, time, stepDur * 3.4, 0.062);
      if(a === 6 || a === 14) this.v41Bass(S[ch.bass] / 2 * 1.5, time, stepDur * 1.2, 0.035);
      /* 쟁가 아르페지오: 맑고 화려 */
      const note = ch.arp[a];
      this.v41Pluck(S[note], time, 0.030 + (a % 4 === 0 ? 0.016 : 0), Math.sin(step * 0.38 + chIdx) * 0.4, true);
      if(a % 8 === 2) this.v41Pluck(S[Math.min(20, note + 4)], time + stepDur * 0.5, 0.02, -0.3, true);
      if(a % 16 === 0){
        this.brass(S[Math.min(20, ch.arp[0] + 5)], time, stepDur * 5, 0.018);
        this.bell(S[ch.arp[4]], time, 0.014);
      }
      if(a === 15 && bar % 2 === 0) this.v41Pluck(S[Math.min(20, ch.arp[7] + 5)], time + stepDur * 0.5, 0.022, 0.3, true);
      /* 죽적 로비 테마 */
      for(let i = 0; i < L_MEL.length; i++){
        const ev = L_MEL[i]; if(ev[0] !== m) continue;
        const dur = Math.max(0.12, ev[2] * stepDur * 0.95);
        this.v41Dizi(S[ev[1]], time, dur, 0.082);
        this.v41Pluck(S[Math.max(0, ev[1] - 12)], time, 0.028, 0.15, false);
      }
      /* 바람 / 새소리 포인트 */
      if(m === 0 && bar % 2 === 1) this.v41Dizi(S[19], time + stepDur * 4, stepDur * 1.6, 0.016);
    }
  };

  Music24.sync = function(gesture){
    if(gesture) this.unlocked = true;
    try{ for(const k in this.tracks){ const a = this.tracks[k]; if(a && !a.paused && typeof a.pause === 'function') a.pause(); } }catch(e){}
    if(!AudioSys.ctx){ if(!gesture) return; AudioSys.init(); }
    const ctx = AudioSys.ctx; if(!ctx) return;
    if(ctx.state === 'suspended'){ try{ const r = ctx.resume(); if(r && r.catch) r.catch(function(){}); }catch(e){} }
    if(V33Music._gain) V33Music._gain.gain.value = AudioSys.muted ? 0 : 0.85;
    if(AudioSys.muted || !this.unlocked || document.hidden){ this._v41next = 0; return; }
    const now = ctx.currentTime;
    const battle = ['playing', 'levelup', 'paused'].indexOf(screen) >= 0;
    const mode = battle ? 'battle' : 'lobby';
    if(this._v41mode !== mode || !this._v41next || this._v41next < now - 0.3){ this._v41mode = mode; this._v41step = 0; this._v41next = now + 0.09; }
    const stepDur = mode === 'battle' ? 0.1087 : 0.1136; /* 139 BPM / 132 BPM */
    this._v41bpm = mode === 'battle' ? 138 : 132;
    let guard = 0;
    while(this._v41next < now + 0.36 && guard++ < 14){
      try{ V33Music.schedule(mode, this._v41step, this._v41next, stepDur); }catch(e){}
      this._v41step++; this._v41next += stepDur;
    }
  };
})();

/* ======================================================================
   7. 고유 절기 — 21협객 완전 차별화 (메커니즘 · 연출 · 느낌)
   ====================================================================== */
V41.fx = []; V41.pending = []; V41.orbitals = []; V41.projs = []; V41._ultCenter = null;

function uList(x, y, r){
  const out = [];
  for(const e of G.enemies){ if(e.hp > 0 && e.spawnT <= 0 && dist2(x, y, e.x, e.y) <= (r + e.r) * (r + e.r)) out.push(e); }
  return out;
}
function uHit(e, dmg, ang, kb, color, brk, opts){
  if(!e || e.hp <= 0) return;
  if(e.boss && brk) addBreak(e, brk);
  damageEnemy(e, dmg, ang === undefined ? 0 : ang, kb || 240, color, opts);
}
function uRing(x, y, maxR, color, life, width, delay){
  G.rings.push({ x:x, y:y, r:6, maxR:maxR, t:-(delay || 0), life:life || 0.5, color:color, width:width || 16 });
}
function uSlash(x, y, ang, color, r, life, delay){
  G.slashes.push({ x:x, y:y, angle:ang, t:-(delay || 0), life:life || 0.3, color:color, r:r });
}
function uFx(o){ o.t = 0; o.life = o.life || 0.6; V41.fx.push(o); if(V41.fx.length > 64) V41.fx.shift(); }
function uLater(delay, fn){ V41.pending.push({ t:delay, fn:fn }); }
function uZone(kind,x,y,r,dur,dps){ return addZone(kind,x,y,r,dur,dps); }
function uBlast(x, y, r, color, color2){
  uRing(x, y, r, color, 0.5, 18);
  uFx({ type:'burst', x:x, y:y, r:r, color:color, color2:color2 || '#fff3d0', life:0.5 });
  try{ burst(x, y, color, 18, 260, 0.5, 4.2); }catch(e){}
}
function uCluster(maxR){
  /* 가장 빽빽한 적 무리 중심 */
  const pl = G.player;
  let best = null, bestScore = -1;
  const cands = G.enemies.filter(function(e){ return e.hp > 0 && e.spawnT <= 0 && dist2(pl.x, pl.y, e.x, e.y) < maxR * maxR; });
  const sample = cands.length > 16 ? cands.slice().sort(function(){ return Math.random() - 0.5; }).slice(0, 16) : cands;
  for(const c of sample){
    let s = 0;
    for(const o of cands){ if(dist2(c.x, c.y, o.x, o.y) < 170 * 170) s++; }
    if(s > bestScore){ bestScore = s; best = c; }
  }
  return best ? { x:best.x, y:best.y } : { x:pl.x, y:pl.y };
}

const ULT_FN = {
  cheonsu:function(p,st,d,area,power,ang,aimE,c){
    const R=area*1.13;
    p.shield=Math.max(p.shield,st.maxHp*.35);p.slowT=0;p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.12);
    try{clearEnemyBullets(c);}catch(e){}
    uFx({type:"halo",x:p.x,y:p.y,r:R,color:"#fbbf24",color2:"#fff3bd",life:1.45});
    uFx({type:"lotus",x:p.x,y:p.y,r:R*.7,color:"#ffe9a3",color2:"#ffffff",life:1.3});
    for(let i=0;i<3;i++){uLater(i*.22,()=>{uRing(p.x,p.y,R*(.65+i*.18),c,.55,18);
      for(const e of uList(p.x,p.y,R*(.65+i*.18))){e.slowT=Math.max(e.slowT||0,1.4);uHit(e,power*.55,Math.atan2(e.y-p.y,e.x-p.x),310,c,9);}});}
    uZone("formation",p.x,p.y,R*.68,3.8,power*.25);
  },
  yeohowa:function(p,st,d,area,power,ang,aimE,c){
    p.shield=Math.max(p.shield,st.maxHp*.22);
    const len=area*2.15,w=area*.40;
    uFx({type:"spear",x:p.x,y:p.y-8,ang:ang,len:len,w:w,color:"#f6d777",color2:"#fffbe5",life:1.05});
    const targets=uList(p.x,p.y,len).filter(e=>{let dx=e.x-p.x,dy=e.y-p.y;return dx*Math.cos(ang)+dy*Math.sin(ang)>-35&&Math.abs(-dx*Math.sin(ang)+dy*Math.cos(ang))<w+e.r;});
    for(const e of targets){uHit(e,power*1.6,ang,470,c,32);addPillar(e.x,e.y,c);}
    for(let i=0;i<5;i++){let xx=p.x+Math.cos(ang)*len*(i+.5)/5,yy=p.y+Math.sin(ang)*len*(i+.5)/5;uLater(i*.08,()=>{uRing(xx,yy,area*.34,c,.4,13);for(const e of uList(xx,yy,area*.3))uHit(e,power*.35,ang,130,c,5);});}
  },
  /* 1. 묵야 — 흑룡강림: 전방으로 흑룡이 솟는 관통 창격 */
  mukya: function(p, st, d, area, power, ang, aimE, c){
    const len = area * 2.35, w = 120 * st.area;
    const victims = G.enemies.filter(function(e){
      if(e.hp <= 0 || e.spawnT > 0) return false;
      const dx = e.x - p.x, dy = e.y - p.y, dist = Math.hypot(dx, dy);
      if(dist > len + e.r) return false;
      let diff = Math.atan2(dy, dx) - ang; while(diff > Math.PI) diff -= TAU; while(diff < -Math.PI) diff += TAU;
      return Math.abs(diff) < 0.42 || dist < 96 * st.area;
    });
    for(const e of victims){
      e.slowT = Math.max(e.slowT || 0, 1.8);
      uHit(e, power * 1.55, ang, 520, '#2dd4bf', 36);
    }
    const ex = p.x + Math.cos(ang) * len * 0.86, ey = p.y + Math.sin(ang) * len * 0.86;
    for(const e of uList(ex, ey, area * 0.6)) uHit(e, power * 0.78, ang, 420, '#f0cf86', 12);
    uFx({ type:'spear', x:p.x, y:p.y - 8, ang:ang, len:len, w:w, color:'#2dd4bf', color2:'#ffe9b0', life:0.9 });
    uFx({ type:'burst', x:ex, y:ey, r:area * 0.6, color:'#2dd4bf', color2:'#ffe9b0', life:0.55, delay:0.14 });
    uLater(0.14, function(){ uRing(ex, ey, area * 0.75, '#f0cf86', 0.5, 18); });
    G.cam.shake = Math.max(G.cam.shake, 16);
  },

  /* 2. 설화 — 백화천검: 백화가 피어나는 연속 검륜 + 30% 검막 */
  seolhwa: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.15;
    uFx({ type:'lotus', x:p.x, y:p.y, r:R, color:'#e6f4ff', color2:'#7cc4ff', life:1.0 });
    uRing(p.x, p.y, R, '#cfe9ff', 0.7, 22);
    uRing(p.x, p.y, R * 0.68, '#ffffff', 0.55, 12, 0.08);
    for(const e of uList(p.x, p.y, R)){
      e.slowT = Math.max(e.slowT || 0, 2.2);
      if(!e.boss) e.freezeT = Math.max(e.freezeT || 0, 0.8);
      uHit(e, power * 1.0, Math.atan2(e.y - p.y, e.x - p.x), 300, '#cfe9ff', 20);
    }
    uLater(0.22, function(){
      for(const e of uList(p.x, p.y, R * 0.92)) uHit(e, power * 0.5, Math.atan2(e.y - p.y, e.x - p.x), 200, '#eaf6ff', 8);
      uRing(p.x, p.y, R * 0.86, '#bfe0ff', 0.45, 14);
    });
    uLater(0.42, function(){ uRing(p.x, p.y, R * 1.05, '#ffffff', 0.5, 10); });
    p.shield = Math.max(p.shield, st.maxHp * 0.30);
  },

  /* 3. 홍련 — 만천홍련: 24매 폭발 연화 표창이 적을 추적 */
  hongryeon: function(p, st, d, area, power, ang, aimE, c){
    uFx({ type:'bloom', x:p.x, y:p.y, r:area * 0.9, color:'#ff6b7a', color2:'#ffd166', life:0.8 });
    uRing(p.x, p.y, area * 0.9, '#ff6b7a', 0.55, 18);
    for(let i = 0; i < 24; i++){
      const a = i / 24 * TAU + Math.random() * 0.4, sp = 460 + Math.random() * 260;
      V41.projs.push({ kind:'blossom', x:p.x, y:p.y - 8, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, dmg:power * 0.58,
        life:2.3, t:0, r:40 * st.area, hit:new Set(), color:'#ff6b7a', explode:true, spin:Math.random() * 6 });
    }
    const near = uList(p.x, p.y, area * 0.7);
    for(const e of near){ e.slowT = Math.max(e.slowT || 0, 1.2); uHit(e, power * 0.55, Math.atan2(e.y - p.y, e.x - p.x), 240, '#ff6b7a', 12); }
  },

  /* 4. 청운 — 천뢰신벌: 연속 낙뢰 심판 · 14명 추격 기절 */
  cheongun: function(p, st, d, area, power, ang, aimE, c){
    const list = uList(p.x, p.y, area * 2.2).sort(function(a, b){
      const pa = (a.boss ? 0 : a.elite ? 1 : 2), pb = (b.boss ? 0 : b.elite ? 1 : 2);
      return pa - pb || dist2(p.x, p.y, a.x, a.y) - dist2(p.x, p.y, b.x, b.y);
    }).slice(0, 14);
    const targets = list.length ? list : (aimE ? [aimE] : []);
    V41._ultCenter = targets.length ? { x:targets[0].x, y:targets[0].y } : { x:p.x, y:p.y };
    targets.forEach(function(e, i){
      uFx({ type:'bolt', x:e.x, y:e.y, r:area * 0.36, color:'#c9f26d', color2:'#fff8d8', life:0.52, delay:i * 0.06 });
      uLater(i * 0.06, function(){
        if(!e || e.hp <= 0) return;
        e.stunT = Math.max(e.stunT || 0, e.boss ? 0.55 : 0.95);
        uHit(e, power * 1.08, 0, 0, '#c9f26d', 14);
        for(const o of uList(e.x, e.y, area * 0.34)){ if(o !== e) uHit(o, power * 0.45, Math.atan2(o.y - e.y, o.x - e.x), 120, '#e2f7a0', 4); }
        try{ G.bolts.push({ x:e.x, y:e.y - 240, x2:e.x, y2:e.y, chain:true, t:0, life:0.2, seed:Math.random() * 100 }); }catch(err){}
      });
    });
    uFx({ type:'seal', x:p.x, y:p.y, r:area * 0.75, color:'#c9f26d', color2:'#f0cf86', life:1.1 });
  },

  /* 5. 천마 — 멸천마역: 마기가 소용돌며 끌어모아 짓누른다 */
  cheonma: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.2;
    uFx({ type:'vortex', x:p.x, y:p.y, r:R, color:'#d946ef', color2:'#3b0764', life:1.8 });
    uZone('formation', p.x, p.y, R * 0.72, 3.2, power * 0.16);
    for(const e of uList(p.x, p.y, R)){
      e.slowT = Math.max(e.slowT || 0, 2.2);
      if(!e.boss){ e.kbx += (p.x - e.x) * 1.6; e.kby += (p.y - e.y) * 1.6; }
      uHit(e, power * 1.0, Math.atan2(e.y - p.y, e.x - p.x), 0, '#d946ef', 30);
    }
    for(let i = 1; i <= 3; i++){
      uLater(i * 0.36, function(){
        uRing(p.x, p.y, R * (0.8 + i * 0.08), '#e879f9', 0.45, 14);
        for(const e of uList(p.x, p.y, R)){
          if(!e.boss){ e.kbx += (p.x - e.x) * 1.1; e.kby += (p.y - e.y) * 1.1; }
          e.slowT = Math.max(e.slowT || 0, 1.6);
          uHit(e, power * 0.52, Math.atan2(e.y - p.y, e.x - p.x), 0, '#e879f9', 8);
        }
      });
    }
    G.cam.shake = Math.max(G.cam.shake, 15);
  },

  /* 6. 화영 — 매화만개: 다섯 송이 매화 검진이 피어오른다 */
  hwaryeong: function(p, st, d, area, power, ang, aimE, c){
    const baseAng = Math.random() * TAU;
    for(let i = 0; i < 5; i++){
      const a = baseAng + i / 5 * TAU, bx = p.x + Math.cos(a) * area * 0.72, by = p.y + Math.sin(a) * area * 0.72;
      const z = uZone('formation', bx, by, area * 0.44, 4.2, power * 0.28);
      if(z) z.plum = true;
      uFx({ type:'lotus', x:bx, y:by, r:area * 0.46, color:'#f9a8d4', color2:'#ffe4f0', life:0.9, delay:i * 0.05 });
      uRing(bx, by, area * 0.48, '#f9a8d4', 0.5, 12, i * 0.05);
    }
    for(const e of uList(p.x, p.y, area * 1.1)){
      e.slowT = Math.max(e.slowT || 0, 1.6);
      uHit(e, power * 0.92, Math.atan2(e.y - p.y, e.x - p.x), 280, '#f9a8d4', 16);
    }
    p.speedBurstT = Math.max(p.speedBurstT, 2.8);
    uFx({ type:'bloom', x:p.x, y:p.y, r:area * 0.8, color:'#f472b6', color2:'#ffe9f4', life:0.7 });
  },

  /* 7. 혜원 — 금강천벽: 금빛 종막이 퍼지며 모두를 밀쳐 기절시킨다 */
  hyewon: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.28;
    uFx({ type:'bell', x:p.x, y:p.y, r:R, color:'#fbbf24', color2:'#fff7d6', life:1.0 });
    uRing(p.x, p.y, R, '#fbbf24', 0.6, 26);
    uRing(p.x, p.y, R * 0.72, '#ffe9b0', 0.5, 14, 0.08);
    for(const e of uList(p.x, p.y, R)){
      e.stunT = Math.max(e.stunT || 0, e.boss ? 0.5 : 1.3);
      uHit(e, power * 1.15, Math.atan2(e.y - p.y, e.x - p.x), 640, '#fbbf24', 26);
    }
    p.shield = Math.max(p.shield, st.maxHp * 0.42);
    p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.12);
    uZone('formation', p.x, p.y, R * 0.55, 3.2, power * 0.22);
    G.cam.shake = Math.max(G.cam.shake, 15);
    try{ AudioSys.gong(); }catch(e){}
  },

  /* 8. 자운 — 자하검무: 자하빛 검륜 6기가 5.5초간 회전 · 체력 25% 회복 */
  jawoon: function(p, st, d, area, power, ang, aimE, c){
    p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.25);
    p.slowT = 0;
    for(let i = 0; i < 6; i++){
      V41.orbitals.push({ ang:i / 6 * TAU, r:118 * st.area, life:5.5, t:0, dmg:power * 0.42, color:'#c4b5fd', tick:0, rot:2.4 });
    }
    uFx({ type:'halo', x:p.x, y:p.y, r:area * 0.8, color:'#c4b5fd', color2:'#ede9fe', life:1.1 });
    uRing(p.x, p.y, area * 0.95, '#a78bfa', 0.55, 18);
    for(const e of uList(p.x, p.y, area * 1.0)){
      e.slowT = Math.max(e.slowT || 0, 1.4);
      uHit(e, power * 1.0, Math.atan2(e.y - p.y, e.x - p.x), 320, '#c4b5fd', 18);
    }
  },

  /* 9. 설린 — 빙천설역: 거대한 빙련이 피어오르며 전부를 얼리고 부순다 */
  seollin: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.32;
    uFx({ type:'lotus', x:p.x, y:p.y, r:R, color:'#bfeaff', color2:'#f0fbff', life:1.25, big:true });
    uRing(p.x, p.y, R, '#8be9fd', 0.75, 26);
    uRing(p.x, p.y, R * 0.66, '#e0f2fe', 0.6, 16, 0.1);
    const frozen = [];
    for(const e of uList(p.x, p.y, R)){
      const chilled = (e.freezeT > 0) || (e.slowT > 0);
      e.freezeT = Math.max(e.freezeT || 0, e.boss ? 0.9 : 3.0);
      e.slowT = Math.max(e.slowT || 0, 2.4);
      uHit(e, power * (chilled ? 1.65 : 1.12), Math.atan2(e.y - p.y, e.x - p.x), 200, '#8be9fd', 22);
      if(e.hp > 0){ frozen.push(e); }
    }
    uLater(0.55, function(){
      for(const e of frozen){
        if(e.hp <= 0 || !(e.freezeT > 0)) continue;
        uHit(e, power * 0.55, 0, 0, '#e0f2fe', 8);
        uFx({ type:'burst', x:e.x, y:e.y, r:60 * st.area, color:'#aee6ff', color2:'#ffffff', life:0.4 });
      }
      uZone('formation', p.x, p.y, R * 0.6, 4.2, power * 0.22);
    });
    p.shield = Math.max(p.shield, st.maxHp * 0.12);
  },

  /* 10. 아봉 — 취선연타: 취권의 잔상이 10방향으로 연달아 터진다 */
  abong: function(p, st, d, area, power, ang, aimE, c){
    const list = uList(p.x, p.y, area * 1.7).sort(function(a, b){ return dist2(p.x, p.y, a.x, a.y) - dist2(p.x, p.y, b.x, b.y); }).slice(0, 10);
    const dirs = [];
    if(list.length){
      list.forEach(function(e, i){
        const a = Math.atan2(e.y - p.y, e.x - p.x);
        uSlash(e.x, e.y, a, i % 2 ? '#bef264' : '#fb923c', 62 * st.area, 0.3, i * 0.05);
        uFx({ type:'burst', x:e.x, y:e.y, r:54 * st.area, color:'#bef264', color2:'#fff3d0', life:0.36, delay:i * 0.05 });
        uLater(i * 0.05, function(){
          if(!e || e.hp <= 0) return;
          e.stunT = Math.max(e.stunT || 0, 0.3);
          uHit(e, power * 0.92, a, 300, '#bef264', 10);
        });
      });
    }
    for(let i = 0; i < 8; i++){
      const a = ang + i / 8 * TAU + 0.15;
      uSlash(p.x + Math.cos(a) * 90, p.y + Math.sin(a) * 70, a, i % 2 ? '#fb923c' : '#bef264', 72 * st.area, 0.32, i * 0.035);
      dirs.push(a);
    }
    for(const e of uList(p.x, p.y, area * 0.95)){ uHit(e, power * 0.55, Math.atan2(e.y - p.y, e.x - p.x), 260, '#bef264', 8); }
    p.speedBurstT = Math.max(p.speedBurstT, 2.8);
    uRing(p.x, p.y, area * 0.95, '#bef264', 0.5, 16);
  },

  /* 11. 남궁린 — 제왕검우: 황금 검우가 세 차례 쏟아진다 */
  namgung: function(p, st, d, area, power, ang, aimE, c){
    const pool = uList(p.x, p.y, area * 2.4);
    V41._ultCenter = aimE ? { x:aimE.x, y:aimE.y } : { x:p.x, y:p.y };
    for(let w = 0; w < 3; w++){
      const picks = (pool.length ? pool.slice().sort(function(){ return Math.random() - 0.5; }) : [null]).slice(0, 9);
      picks.forEach(function(e, i){
        const tx = e ? e.x + rand(-24, 24) : p.x + rand(-area, area);
        const ty = e ? e.y + rand(-24, 24) : p.y + rand(-area, area);
        const dl = w * 0.26 + i * 0.035;
        uFx({ type:'rain', x:tx, y:ty, r:64 * st.area, color:'#ffe9a6', color2:'#fde68a', life:0.5, delay:dl });
        uLater(dl + 0.16, function(){
          for(const o of uList(tx, ty, 66 * st.area)) uHit(o, power * 0.74, 0, 140, '#ffe9a6', 8);
          uRing(tx, ty, 70 * st.area, '#fde68a', 0.34, 10);
        });
      });
    }
    for(const e of uList(p.x, p.y, area * 0.9)) uHit(e, power * 0.7, Math.atan2(e.y - p.y, e.x - p.x), 280, '#ffe9a6', 14);
    uFx({ type:'seal', x:p.x, y:p.y, r:area * 0.7, color:'#fde68a', color2:'#fff7d6', life:1.0 });
  },

  /* 12. 혈마 — 혈해개벽: 피의 바다가 적의 기혈을 빨아들여 회복한다 */
  hyeolma: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.42;
    uFx({ type:'tide', x:p.x, y:p.y, r:R, color:'#ff2d55', color2:'#7f1d1d', life:1.6 });
    uRing(p.x, p.y, R, '#ff385c', 0.75, 26);
    uZone('formation', p.x, p.y, R * 0.62, 3.4, power * 0.2);
    const list = uList(p.x, p.y, R).slice(0, 12);
    for(const e of list){
      e.slowT = Math.max(e.slowT || 0, 1.8);
      uHit(e, power * 0.9, Math.atan2(e.y - p.y, e.x - p.x), 160, '#ff385c', 18);
    }
    let healed = 0;
    for(let t = 0; t < 3; t++){
      uLater(0.14 + t * 0.32, function(){
        let n = 0;
        for(const e of list){ if(e.hp > 0){ n++; uHit(e, power * 0.44, 0, 0, '#ff6b81', 4); } }
        if(n){ healed += n * 0.012; p.hp = Math.min(st.maxHp, p.hp + st.maxHp * Math.min(0.1, n * 0.012)); }
        uRing(p.x, p.y, R * (0.6 + t * 0.12), '#ff385c', 0.4, 12);
      });
    }
    p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.08);
    G.cam.shake = Math.max(G.cam.shake, 14);
  },

  /* 13. 패린 — 패왕붕천: 대지를 갈라버리는 패왕의 일격 */
  paerin: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.36;
    uFx({ type:'quake', x:p.x, y:p.y, r:R, color:'#f59e0b', color2:'#fde68a', life:0.9, arms:9 });
    uRing(p.x, p.y, R, '#fbbf24', 0.7, 28);
    uRing(p.x, p.y, R * 0.74, '#fde68a', 0.55, 16, 0.08);
    uRing(p.x, p.y, R * 1.08, '#fff1cf', 0.5, 8, 0.16);
    for(const e of uList(p.x, p.y, R)){
      e.stunT = Math.max(e.stunT || 0, e.boss ? 0.45 : 0.9);
      uHit(e, power * 1.75, Math.atan2(e.y - p.y, e.x - p.x), 860, '#fbbf24', 40);
    }
    G.cam.shake = Math.max(G.cam.shake, 21);
    G.hitStop = Math.max(G.hitStop, 0.16);
    try{ AudioSys.slam(); }catch(e){}
  },

  /* 14. 매선 — 만리매향: 만 리에 퍼지는 매화 향기 폭풍 */
  maeseon: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.5;
    uFx({ type:'bloom', x:p.x, y:p.y, r:R, color:'#fbcfe8', color2:'#f9a8d4', life:1.1 });
    uFx({ type:'lotus', x:p.x, y:p.y, r:R * 0.7, color:'#f9a8d4', color2:'#ffffff', life:1.3 });
    uRing(p.x, p.y, R, '#f9a8d4', 0.8, 24);
    for(let i = 0; i < 3; i++) uZone('formation', p.x + Math.cos(i * 2.1) * R * 0.3, p.y + Math.sin(i * 2.1) * R * 0.3, R * 0.52, 4.2, power * 0.28);
    for(const e of uList(p.x, p.y, R)){
      e.slowT = Math.max(e.slowT || 0, 2.6);
      uHit(e, power * 1.0, Math.atan2(e.y - p.y, e.x - p.x), 240, '#f9a8d4', 22);
    }
    uLater(0.4, function(){ for(const e of uList(p.x, p.y, R)) uHit(e, power * 0.4, 0, 0, '#fbcfe8', 6); uRing(p.x, p.y, R * 0.9, '#ffffff', 0.5, 12); });
    uLater(0.8, function(){ for(const e of uList(p.x, p.y, R)) uHit(e, power * 0.4, 0, 0, '#fbcfe8', 6); });
  },

  /* 15. 청허 — 태허무극: 태극 소용돌이가 적을 중심으로 끌어모은 뒤 터뜨린다 */
  cheongheo: function(p, st, d, area, power, ang, aimE, c){
    const ctr = uCluster(area * 1.8);
    V41._ultCenter = { x:ctr.x, y:ctr.y };
    const R = area * 1.2;
    uFx({ type:'vortex', x:ctr.x, y:ctr.y, r:R, color:'#2dd4bf', color2:'#f8fafc', life:2.3, taiji:true });
    uRing(ctr.x, ctr.y, R, '#5eead4', 0.7, 24);
    for(const e of uList(ctr.x, ctr.y, R)){
      if(!e.boss){ e.kbx += (ctr.x - e.x) * 2.2; e.kby += (ctr.y - e.y) * 2.2; }
      e.slowT = Math.max(e.slowT || 0, 2.4);
      uHit(e, power * 0.7, Math.atan2(e.y - ctr.y, e.x - ctr.x), 0, '#5eead4', 16);
    }
    for(let i = 1; i <= 4; i++){
      uLater(i * 0.36, function(){
        uRing(ctr.x, ctr.y, R * (1 - i * 0.12), i % 2 ? '#5eead4' : '#f8fafc', 0.4, 12);
        for(const e of uList(ctr.x, ctr.y, R)){
          if(!e.boss){ e.kbx += (ctr.x - e.x) * 1.4; e.kby += (ctr.y - e.y) * 1.4; }
          uHit(e, power * 0.3, 0, 0, '#99f6e4', 6);
        }
      });
    }
    uLater(1.62, function(){
      uRing(ctr.x, ctr.y, R * 1.12, '#2dd4bf', 0.6, 26);
      uFx({ type:'burst', x:ctr.x, y:ctr.y, r:R, color:'#5eead4', color2:'#ffffff', life:0.55 });
      for(const e of uList(ctr.x, ctr.y, R * 1.12)) uHit(e, power * 1.55, Math.atan2(e.y - ctr.y, e.x - ctr.x), 380, '#5eead4', 30);
      G.cam.shake = Math.max(G.cam.shake, 14);
    });
  },

  /* 16. 원각 — 불멸금신: 금강불괴의 종막 폭발 + 45% 불멸 금신 */
  wongak: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.22;
    uFx({ type:'bell', x:p.x, y:p.y, r:R, color:'#fcd34d', color2:'#fff3c4', life:1.15, vajra:true });
    uFx({ type:'lotus', x:p.x, y:p.y, r:R * 0.62, color:'#fde68a', color2:'#fff7d6', life:1.0 });
    uRing(p.x, p.y, R, '#fbbf24', 0.65, 28);
    uRing(p.x, p.y, R * 0.7, '#fff7d6', 0.5, 14, 0.08);
    for(const e of uList(p.x, p.y, R)){
      e.stunT = Math.max(e.stunT || 0, e.boss ? 0.5 : 1.0);
      uHit(e, power * 1.3, Math.atan2(e.y - p.y, e.x - p.x), 560, '#fbbf24', 28);
    }
    p.shield = Math.max(p.shield, st.maxHp * 0.45);
    p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.10);
    uZone('formation', p.x, p.y, R * 0.6, 3.4, power * 0.25);
    G.cam.shake = Math.max(G.cam.shake, 16);
    try{ AudioSys.gong(); }catch(e){}
  },

  /* 17. 당화 — 천독비화: 독연못이 끓어오르며 모든 것을 녹인다 */
  danghwa: function(p, st, d, area, power, ang, aimE, c){
    const ctr = uCluster(area * 1.7);
    V41._ultCenter = { x:ctr.x, y:ctr.y };
    const R = area * 1.08;
    uFx({ type:'swamp', x:ctr.x, y:ctr.y, r:R, color:'#34d399', color2:'#a3e635', life:1.5 });
    uZone('poison', ctr.x, ctr.y, R, 5.2, power * 0.36);
    uRing(ctr.x, ctr.y, R * 1.1, '#a3e635', 0.7, 24);
    for(const e of uList(ctr.x, ctr.y, R * 1.25)){
      e.slowT = Math.max(e.slowT || 0, 2.6);
      uHit(e, power * 1.0, Math.atan2(e.y - ctr.y, e.x - ctr.x), 180, '#34d399', 14);
    }
    uLater(0.5, function(){ for(const e of uList(ctr.x, ctr.y, R * 1.1)) uHit(e, power * 0.42, 0, 0, '#a3e635', 4, {dot:true}); uRing(ctr.x, ctr.y, R * 0.8, '#a3e635', 0.45, 12); });
    uLater(1.0, function(){ for(const e of uList(ctr.x, ctr.y, R * 1.1)) uHit(e, power * 0.42, 0, 0, '#a3e635', 4, {dot:true}); });
    uLater(1.5, function(){ uFx({ type:'burst', x:ctr.x, y:ctr.y, r:R, color:'#34d399', color2:'#d9f99d', life:0.5 }); for(const e of uList(ctr.x, ctr.y, R * 1.1)) uHit(e, power * 0.7, 0, 0, '#6ee7b7', 8); });
  },

  /* 18. 정혜 — 천수자비: 자비의 광채가 상처를 씻고 연꽃 성역을 세운다 */
  jeonghye: function(p, st, d, area, power, ang, aimE, c){
    const R = area * 1.08;
    p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.35);
    p.slowT = 0;
    try{ clearEnemyBullets('#e9e2ff'); }catch(e){}
    uFx({ type:'halo', x:p.x, y:p.y, r:R, color:'#e9e2ff', color2:'#c4b5fd', life:1.5 });
    uFx({ type:'lotus', x:p.x, y:p.y, r:R * 0.65, color:'#c4b5fd', color2:'#ffffff', life:1.2 });
    uRing(p.x, p.y, R, '#c4b5fd', 0.75, 22);
    uZone('formation', p.x, p.y, R * 0.86, 4.4, power * 0.28);
    for(const e of uList(p.x, p.y, R)){
      e.stunT = Math.max(e.stunT || 0, e.boss ? 0.4 : 0.7);
      e.slowT = Math.max(e.slowT || 0, 1.6);
      uHit(e, power * 0.85, Math.atan2(e.y - p.y, e.x - p.x), 200, '#c4b5fd', 14);
    }
    p.shield = Math.max(p.shield, st.maxHp * 0.20);
    try{ AudioSys.heal(); }catch(e){}
  },

  /* 19. 취선 — 취천무영: 취한 그림자가 열두 번 번쩍이며 베어 지나간다 */
  chwiseon: function(p, st, d, area, power, ang, aimE, c){
    const list = uList(p.x, p.y, area * 1.9).sort(function(a, b){ return dist2(p.x, p.y, a.x, a.y) - dist2(p.x, p.y, b.x, b.y); }).slice(0, 12);
    const targets = list.length ? list : [];
    targets.forEach(function(e, i){
      const a = Math.atan2(e.y - p.y, e.x - p.x) + rand(-0.5, 0.5);
      const dl = i * 0.045;
      uFx({ type:'slashfan', x:e.x, y:e.y, ang:a, r:70 * st.area, color:i % 2 ? '#fed7aa' : '#fb923c', color2:'#bef264', life:0.4, delay:dl });
      uLater(dl, function(){
        if(!e || e.hp <= 0) return;
        e.slowT = Math.max(e.slowT || 0, 1.3);
        uHit(e, power * 0.8, a, 320, i % 2 ? '#fed7aa' : '#bef264', 8);
      });
    });
    for(let i = 0; i < 3; i++){
      const a = ang + i * 2.1;
      const z = uZone('formation', p.x + Math.cos(a) * area * 0.5, p.y + Math.sin(a) * area * 0.5, area * 0.4, 3.0, power * 0.22);
      uFx({ type:'burst', x:p.x + Math.cos(a) * area * 0.5, y:p.y + Math.sin(a) * area * 0.5, r:area * 0.42, color:'#fb923c', color2:'#bef264', life:0.45, delay:i * 0.06 });
    }
    uRing(p.x, p.y, area * 1.0, '#fed7aa', 0.55, 18);
    p.speedBurstT = Math.max(p.speedBurstT, 2.8);
  }
};

/* V3.3 고유 절기 VFX 테이블 (21협객 전용 연출) */
function v41UltVfxList(heroId, x, y, area){
  const T = {
    cheonsu: [['lotus_palm',{x,y,r:area*.92,color:'#fbbf24',life:1.4}],['lotus',{x,y,r:area*.80,color:'#ffe9a3',life:1.35,big:true}],['diamond',{x,y,r:area*.67,color:'#fff3c4',life:1.15}]],
    yeohowa: [['sword_rain',{x,y,r:area*.88,color:'#fff3bd',life:1.35}],['blades',{x,y,r:area*.80,color:'#f6d777',life:1.1}],['runeburst',{x,y,r:area*.62,color:'#fffbe5',life:.92}]],
    mukya: [['dragon_vortex', { x:x, y:y, r:area * 0.95, color:'#2dd4bf', color2:'#f0cf86', life:1.65 }], ['slashwave', { x:x, y:y, angle:rand(-0.2, 0.2), r:area * 0.85, color:'#2dd4bf', life:0.75, sub:'demon', t:0.05 }]],
    seolhwa: [['sword_rain', { x:x, y:y, r:area * 0.95, color:'#cfe9ff', life:1.5 }], ['lotus', { x:x, y:y, r:area * 0.62, color:'#e8f4ff', life:1.1, t:0.1 }], ['frostnova', { x:x, y:y, r:area * 0.7, color:'#9fd4ff', life:0.9, t:0.16, petals:8 }]],
    hongryeon: [['plum_rain', { x:x, y:y, r:area * 0.95, color:'#ff6b7a', life:1.5 }], ['blades', { x:x, y:y, r:area * 0.78, color:'#ffd166', life:1.1 }], ['embervortex', { x:x, y:y, r:area * 0.72, color:'#ff4d6a', life:1.0, phoenix:true }]],
    cheongun: [['thunderstorm', { x:x, y:y, r:area * 0.98, color:'#c9f26d', life:1.65 }], ['runeburst', { x:x, y:y, r:area * 0.8, color:'#f0cf86', life:1.0, t:0.1 }], ['shock', { x:x, y:y, r:area * 0.75, color:'#a3e635', life:0.7, flat:0.52 }]],
    cheonma: [['demon_domain', { x:x, y:y, r:area * 0.95, color:'#d946ef', color2:'#ff385c', life:1.7 }], ['slashwave', { x:x, y:y, angle:-0.4, r:area * 0.88, color:'#ff385c', life:0.8, sub:'demon', t:0.1 }], ['slashwave', { x:x, y:y, angle:0.5, r:area * 0.78, color:'#e879f9', life:0.75, sub:'demon', t:0.2 }]],
    hwaryeong: [['plum_rain', { x:x, y:y, r:area * 0.97, color:'#f9a8d4', life:1.55 }], ['lotus', { x:x, y:y, r:area * 0.58, color:'#ffd6e8', life:1.1, t:0.1 }], ['sword_rain', { x:x, y:y, r:area * 0.8, color:'#ffeef6', life:1.3, t:0.08 }]],
    hyewon: [['lotus_palm', { x:x, y:y, r:area * 0.92, color:'#fbbf24', life:1.4 }], ['shock', { x:x, y:y, r:area * 0.85, color:'#ffe9b0', life:0.8, flat:0.52 }], ['diamond', { x:x, y:y, r:area * 0.55, color:'#f6d25e', life:1.1, t:0.15 }]],
    jawoon: [['blades', { x:x, y:y, r:area * 0.84, color:'#c4b5fd', life:1.25 }], ['lotus', { x:x, y:y, r:area * 0.62, color:'#a78bfa', life:1.1 }], ['petals', { x:x, y:y, r:area * 0.85, color:'#ede9fe', life:1.3 }]],
    seollin: [['frostnova', { x:x, y:y, r:area * 1.02, color:'#8be9fd', life:1.35, petals:12, big:true }], ['lotus', { x:x, y:y, r:area * 0.6, color:'#e0f2fe', life:1.0, t:0.1 }], ['shock', { x:x, y:y, r:area * 0.88, color:'#bae6fd', life:0.8, flat:0.52 }]],
    abong: [['wind_vortex', { x:x, y:y, r:area * 0.92, color:'#bef264', life:1.45 }], ['palmwave', { x:x, y:y, angle:rand(0, 6), r:area * 0.8, color:'#ccfbf1', life:0.85, heavy:true }], ['staff_arc', { x:x, y:y, r:area * 0.8, color:'#fb923c', life:1.0 }]],
    namgung: [['sword_rain', { x:x, y:y, r:area * 1.02, color:'#ffe9a6', life:1.65 }], ['runeburst', { x:x, y:y, r:area * 0.82, color:'#fde68a', life:1.1, t:0.1 }], ['blades', { x:x, y:y, r:area * 0.72, color:'#fff3cf', life:1.2, t:0.1 }]],
    hyeolma: [['blood_ocean', { x:x, y:y, r:area * 0.98, color:'#ff2d55', life:1.55 }], ['slashwave', { x:x, y:y, angle:0.25, r:area * 0.88, color:'#ff385c', life:0.8, sub:'blood', t:0.08 }], ['embervortex', { x:x, y:y, r:area * 0.68, color:'#be123c', life:1.0, dark:true }]],
    paerin: [['slashwave', { x:x, y:y, angle:rand(-0.3, 0.3), r:area * 0.98, color:'#f59e0b', life:0.9, sub:'gold' }], ['shock', { x:x, y:y, r:area * 0.98, color:'#fbbf24', life:0.95, flat:0.52 }], ['blades', { x:x, y:y, r:area * 0.82, color:'#fde68a', life:1.1, t:0.1 }]],
    maeseon: [['plum_rain', { x:x, y:y, r:area * 1.02, color:'#fbcfe8', life:1.7 }], ['lotus', { x:x, y:y, r:area * 0.58, color:'#f9a8d4', life:1.15, t:0.1 }], ['petals', { x:x, y:y, r:area * 0.9, color:'#ffffff', life:1.4 }]],
    cheongheo: [['taiji_vortex', { x:x, y:y, r:area * 0.96, color:'#2dd4bf', color2:'#f8fafc', life:1.65 }], ['lotus', { x:x, y:y, r:area * 0.55, color:'#99f6e4', life:1.1, t:0.1 }], ['shock', { x:x, y:y, r:area * 0.86, color:'#5eead4', life:0.85, flat:0.52 }]],
    wongak: [['lotus_palm', { x:x, y:y, r:area * 0.94, color:'#fcd34d', life:1.45 }], ['diamond', { x:x, y:y, r:area * 0.62, color:'#fff3c4', life:1.25 }], ['shock', { x:x, y:y, r:area * 0.84, color:'#fbbf24', life:0.85, flat:0.52 }]],
    danghwa: [['poison_bloom', { x:x, y:y, r:area * 0.98, color:'#34d399', life:1.55 }], ['poisoncloud', { x:x, y:y, r:area * 0.7, color:'#a3e635', life:1.2, t:0.05 }], ['runeburst', { x:x, y:y, r:area * 0.72, color:'#6ee7b7', life:1.0, t:0.1 }]],
    jeonghye: [['mercy_petals', { x:x, y:y, r:area * 0.96, color:'#e9e2ff', life:1.55 }], ['lotus', { x:x, y:y, r:area * 0.65, color:'#c4b5fd', life:1.2 }], ['shock', { x:x, y:y, r:area * 0.8, color:'#ffffff', life:0.85, flat:0.52 }]],
    chwiseon: [['wind_vortex', { x:x, y:y, r:area * 0.95, color:'#fed7aa', life:1.5 }], ['staff_arc', { x:x, y:y, r:area * 0.86, color:'#fb923c', life:1.05 }], ['palmwave', { x:x, y:y, angle:rand(0, 6), r:area * 0.8, color:'#bef264', life:0.85, heavy:true }]]
  };
  return T[heroId] || [['lotus', { x:x, y:y, r:area * 0.7, color:'#f0cf86', life:1.2 }], ['shock', { x:x, y:y, r:area * 0.85, color:'#f0cf86', life:0.8, flat:0.52 }]];
}
function v41PushUltVfx(heroId, center, area, kind){
  try{
    if(!G) return;
    if(!G.v33fx) G.v33fx = { fx:[], ground:[], lastFire:{}, lastHit:0 };
    const fx = G.v33fx.fx, ground = G.v33fx.ground, p = G.player, hero = G.hero, c = hero.accent || '#f0cf86';
    const pushF = function(o){ if(fx.length > 150) fx.shift(); o.t = o.t || 0; o.life = o.life || 0.5; fx.push(o); };
    const pushG = function(o){ if(ground.length > 28) ground.shift(); o.t = o.t || 0; o.rot = o.rot || rand(0, 6); ground.push(o); };
    pushG({ kind:'bagua', x:center.x, y:center.y, r:area * 0.92, color:c, life:1.85, rotSpeed:0.85, rune:true, strong:true });
    
    pushF({ type:'ult_ring', x:center.x, y:center.y, r:area * 1.08, color:c, life:1.1, seal:true });
    
    const list = v41UltVfxList(heroId, center.x, center.y, area);
    for(const pair of list){
      const tt = pair[0], oo = pair[1];
      const o = Object.assign({ type:tt }, oo);
      pushF(o);
    }
    try{ burst(p.x, p.y - 14, c, 20, 280, 0.8, 4.2); burst(center.x, center.y - 10, '#f0cf86', 14, 240, 0.8, 3.8); }catch(e){}
  }catch(e){}
}

function v41Cast(){
  if(screen !== 'playing' || !G || !G.v2 || G.v2.charge < 100 || G.winT > 0) return;
  const d = G.v2, p = G.player, st = G.stats, hero = G.hero, id = hero.id;
  const cfg = V2ULTS[id]; if(!cfg) return;
  const kind = cfg[1];
  const area = cfg[2] * st.area * (1 + (d.rank >= 7 ? 0.16 : 0));
  const power = (32 + G.level * 6) * cfg[3] * (1 + d.rank * 0.055 + d.master * 0.02);
  const aimE = nearestEnemy(p.x, p.y, area * 1.8);
  const ang = aimE ? Math.atan2(aimE.y - p.y, aimE.x - p.x) : (Number.isFinite(p.aim) ? p.aim : 0);
  const c = hero.accent || '#f0cf86';
  d.charge = 0; d.castT = 1.7;
  p.hurtCd = Math.max(p.hurtCd, 0.9); p.castT = 0.6;
  G.ultUsed = (G.ultUsed || 0) + 1; V41.ultCount++;
  banner(cfg[0], hero.name + ' · ' + V2RANKS[d.rank] + ' 절기', 1550);
  try{ AudioSys.roarSfx(); AudioSys.boom(); if(AudioSys.gong) AudioSys.gong(); }catch(e){}
  G.cam.shake = Math.max(G.cam.shake, 8); G.hitStop = Math.max(G.hitStop, 0.12);
  if(d.rank >= 3){ try{ clearEnemyBullets(c); p.shield = Math.max(p.shield, st.maxHp * 0.08); }catch(e){} }
  V41._ultCenter = null;
  try{
    (ULT_FN[id] || ULT_FN.mukya)(p, st, d, area, power, ang, aimE, c);
  }catch(e){}
  const center = V41._ultCenter || { x:p.x, y:p.y };
  v41PushUltVfx(id, center, area, kind);
  if(d.rank >= 8){ p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.12); d.charge = Math.max(12, d.charge); }
  V41.lastUlt = id;
  try{ addText(p.x, p.y - 84, cfg[0], '#ffe9b0', 24); }catch(e){}
  G.rings.push({ x:p.x, y:p.y, r:8, maxR:area * 0.9, t:0, life:0.6, color:c, width:20 });
  try{ burst(p.x, p.y - 10, c, 44, 300, 0.8, 4.6); }catch(e){}
  V41._ultCenter = null;
}
/* v2Cast 단일 진입점 교체 (V3.3 연출/V3.5 ultUsed 카운트 통합) */
window.v2Cast = v41Cast;

/* 고유 절기 설명 갱신 */
const ULT_DESC_41 = {
  mukya:'전방으로 흑룡이 솟는 관통 창격 — 큰 피해 · 파쇄 +36 · 둔화',
  seolhwa:'백화검륜 3중 파동 · 빙결 · 검막 30%',
  hongryeon:'24매 폭발 연화표창 추적 폭격 · 다중 폭발',
  cheongun:'천뢰 심판 — 최대 14명 연속 낙뢰 · 기절 · 파쇄',
  cheonma:'멸천마역 — 마기 소용돌이가 끌어모아 3연타 · 파쇄',
  hwaryeong:'매화 검진 5송이 개화 · 지속 피해 · 이동 가속',
  hyewon:'금강천벽 — 전방위 밀쳐내기 · 기절 · 금강 검막 42%',
  jawoon:'자하검륜 6기 5.5초 회전 · 체력 25% 회복 · 정화',
  seollin:'빙천설역 — 광역 빙결 3초 · 얼어붙은 적 파쇄 추가 피해',
  abong:'취권 10연타 — 최대 10명 연속 강타 · 기절 · 가속',
  namgung:'제왕검우 3파도 — 황금 검우 27자루 폭격',
  hyeolma:'혈해개벽 — 12명 기혈 흡수 3연타 · 대량 회복',
  paerin:'패왕붕천 — 대지 균열 충격파 · 강제 넉백 · 파쇄 +40',
  maeseon:'만리매향 — 광대역 매화 폭풍 · 3중 검진 · 둔화',
  cheongheo:'태허무극 — 거대 태극 소용돌이 흡인 후 폭발',
  wongak:'불멸금신 — 금강 종막 폭발 · 기절 · 불멸 금신 45%',
  danghwa:'천독비화 — 독연못 5초 · 독 폭발 연쇄 · 둔화',
  jeonghye:'천수자비 — 체력 35% 회복 · 정화 · 연꽃 성역',
  chwiseon:'취천무영 — 열두 그림자 연격 · 검진 · 가속'
};
try{ for(const id in ULT_DESC_41){ if(V2ULTS[id]) V2ULTS[id][4] = ULT_DESC_41[id]; } }catch(e){}

/* ======================================================================
   8. V4.1 신규 무공 6종 (연쇄 도탄 · 지열 균열 · 관통 광선 · 추적 부적 · 나선 검기 · 낙성폭)
   ====================================================================== */
function v41HexA(hex, a){
  try{
    let h = (hex || '#ffffff').replace('#', '');
    if(h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), bl = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + bl + ',' + a + ')';
  }catch(e){ return 'rgba(255,255,255,' + a + ')'; }
}
const V41_NEW_W = {
  ricochet: { name:'연환표도', hanja:'連環', color:'#5eead4', kind:'weapon',
    desc:function(l){ return '적 사이를 최대 ' + (2 + l) + '번 튕겨 다니는 표도 ' + (1 + Math.floor(l / 2)) + '기를 던진다. 피해 ' + (16 + l * 7) + ' · 연쇄 도탄'; } },
  fissure: { name:'열지참', hanja:'裂地', color:'#d6a05a', kind:'weapon',
    desc:function(l){ return '대지를 가르는 균열이 전방으로 뻗어 솟구친다. 폭 ' + (150 + l * 20) + ' · 길이 ' + (320 + l * 30) + ' · 피해 ' + (26 + l * 10) + ' · 넉백'; } },
  beam: { name:'천광일섬', hanja:'天光', color:'#fef08a', kind:'weapon',
    desc:function(l){ return '전방을 가로지르는 관통 광선을 쏜다. 굵기 ' + (28 + l * 5) + ' · 사거리 ' + (520 + l * 40) + ' · 피해 ' + (30 + l * 12) + ' · 관통'; } },
  htal: { name:'추령부', hanja:'追靈', color:'#fbbf24', kind:'weapon',
    desc:function(l){ return '적을 추적하는 영부 ' + (2 + Math.floor(l / 2)) + '장을 뿌려 터뜨린다. 피해 ' + (15 + l * 6) + ' · 유도 · 폭발'; } },
  spiral: { name:'나선검기', hanja:'螺旋', color:'#a5b4fc', kind:'weapon',
    desc:function(l){ return '나선을 그리며 휘어가는 검기 ' + (1 + Math.floor(l / 2)) + '줄기. 피해 ' + (15 + l * 6) + ' · 다중 적중 · 관통'; } },
  meteor: { name:'낙성추', hanja:'落星', color:'#fb7185', kind:'weapon',
    desc:function(l){ return '하늘에서 불덩이 운석 ' + (1 + Math.floor(l / 2)) + '개가 떨어진다. 반경 ' + (80 + l * 8) + ' · 피해 ' + (34 + l * 13) + ' · 폭발'; } }
};
try{
  for(const id in V41_NEW_W){
    if(!WEAPONS[id]) WEAPONS[id] = V41_NEW_W[id];
    if(typeof WEAPON_ROLE === 'object') WEAPON_ROLE[id] = ['연쇄 · 도탄','근접 · 균열','관통 · 광선','유도 · 폭발','곡선 · 관통','광역 · 폭발'][['ricochet','fissure','beam','htal','spiral','meteor'].indexOf(id)] || '공격 무공';
  }
  if(typeof V33_FAMILY === 'object'){ V33_FAMILY.ricochet = 'throwing'; V33_FAMILY.fissure = 'earth'; V33_FAMILY.beam = 'sword'; V33_FAMILY.htal = 'lightning'; V33_FAMILY.spiral = 'sword'; V33_FAMILY.meteor = 'fire'; }
}catch(e){}
/* 신무공 전용 아이콘 */
try{
  if(typeof V33_ICONS === 'object'){
    V33_ICONS.ricochet = '<path d="M6 38 15 21l9 9 8-18 10 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 8l6 5-7 5" fill="none" stroke="#fff3d8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(-20 15 21)"><path d="M15 12 18 19 25 21 18 24 15 31 12 24 5 21 12 19Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.4"/></g><circle cx="33" cy="30" r="3" fill="currentColor" stroke="#fff3d8" stroke-width="1.3"/>';
    V33_ICONS.fissure = '<path d="M4 40h40" stroke="#fff0d4" stroke-width="2.4" stroke-linecap="round"/><path d="M8 40 15 24l5 8 6-19 6 16 5-10 6 21" fill="currentColor" stroke="#fff3d8" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 13l-2 12 5 4-3 11" fill="none" stroke="#2a1608" stroke-width="1.6" stroke-linecap="round"/><path d="M14 40l3-8M34 40l-2-7" stroke="#ffe3c0" stroke-width="1.6" stroke-linecap="round"/>';
    V33_ICONS.beam = '<path d="M4 24h40" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M6 24h34" stroke="#fffbe8" stroke-width="1.4" stroke-linecap="round"/><circle cx="24" cy="24" r="7" fill="currentColor" stroke="#fff8d8" stroke-width="1.6"/><path d="M24 6v8M24 34v8M10 12l5 5M38 12l-5 5M10 36l5-5M38 36l-5-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M39 24l6-4v8Z" fill="#fffbe8"/>';
    V33_ICONS.htal = '<rect x="15" y="5" width="18" height="30" rx="2" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/><path d="M19 11h10M19 16h10M24 9v14M20 21h8" stroke="#b91c1c" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="29" r="2.2" fill="#b91c1c"/><path d="M24 35c-5 4-10 3-13 7M24 35c5 4 10 3 13 7M24 35v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M8 12c2-4 6-5 8-2M40 12c-2-4-6-5-8-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
    V33_ICONS.spiral = '<path d="M24 24c0-4 6-4 6 1s-9 6-12 0 4-15 13-11 12 19 2 25S8 36 10 21 24 4 37 13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M33 12l6 2-3 6" fill="none" stroke="#fff3d8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="24" r="2.6" fill="#fff3d8"/>';
    V33_ICONS.meteor = '<path d="M30 4c4 2 8 6 10 11 5 4 7 11 4 17-3 7-10 11-17 10-8-1-13-8-12-15 1-7 6-11 10-15 1-4 3-6 5-8Z" fill="currentColor" stroke="#fff0d4" stroke-width="1.8"/><path d="M22 24c3-4 8-4 10 1 1 4-2 8-6 8-4 0-6-4-4-9Z" fill="#ffe9a6"/><path d="M8 14l9 6M5 24l8 3M11 36l7-3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>';
    const map = window.V33_WEAPON_ICON_MAP || (typeof V33_WEAPON_ICON_MAP !== 'undefined' ? V33_WEAPON_ICON_MAP : null);
  }
}catch(e){}
try{
  if(typeof V33_WEAPON_ICON_MAP === 'object'){
    V33_WEAPON_ICON_MAP.ricochet = 'ricochet'; V33_WEAPON_ICON_MAP.fissure = 'fissure'; V33_WEAPON_ICON_MAP.beam = 'beam';
    V33_WEAPON_ICON_MAP.htal = 'htal'; V33_WEAPON_ICON_MAP.spiral = 'spiral'; V33_WEAPON_ICON_MAP.meteor = 'meteor';
  }
}catch(e){}

V41.shots = { ricochet:[], fissure:[], beam:[], htal:[], spiral:[], meteor:[] };
V41.projs = [];
V41.orbitals = [];

function v41FireNew(dt){
  if(!G || screen !== 'playing') return;
  const pl = G.player, st = G.stats, area = st.area || 1, haste = st.haste || 1;
  const tgt = function(){ return nearestEnemy(pl.x, pl.y, 760); };
  /* ---- 연환표도 (ricochet) ---- */
  if(G.weapons.ricochet && (G.timers.ricochet || 0) <= 0){
    const lvl = G.weapons.ricochet, ev = !!G.evolved.ricochet;
    G.timers.ricochet = 1.05 / haste;
    pl.castT = 0.16;
    const count = 1 + Math.floor(lvl / 2) + (ev ? 2 : 0);
    const e0 = tgt();
    const baseA = e0 ? Math.atan2(e0.y - pl.y, e0.x - pl.x) : (pl.face > 0 ? 0 : Math.PI);
    for(let i = 0; i < count; i++){
      const a = baseA + (i - (count - 1) / 2) * 0.3;
      V41.shots.ricochet.push({ x:pl.x, y:pl.y - 6, vx:Math.cos(a) * 620, vy:Math.sin(a) * 620, dmg:(16 + lvl * 7) * (ev ? 1.3 : 1),
        r:16 * area, life:2.8, t:0, bounces:2 + lvl + (ev ? 3 : 0), hit:new Set(), spin:Math.random() * 6 });
    }
    try{ AudioSys.whir(); }catch(e){}
  }
  /* ---- 열지참 (fissure) ---- */
  if(G.weapons.fissure && (G.timers.fissure || 0) <= 0){
    const lvl = G.weapons.fissure, ev = !!G.evolved.fissure;
    G.timers.fissure = 1.85 / haste;
    pl.castT = 0.2;
    const e0 = tgt();
    const a = e0 ? Math.atan2(e0.y - pl.y, e0.x - pl.x) : (pl.face > 0 ? 0 : Math.PI);
    pl.aim = a;
    V41.shots.fissure.push({ x:pl.x, y:pl.y, ang:a, len:(320 + lvl * 30) * area * (ev ? 1.15 : 1), w:(150 + lvl * 20) * area,
      dmg:(26 + lvl * 10) * (ev ? 2.0 : 1), t:0, life:0.95, done:false, spikes:7 });
    try{ AudioSys.slam(); G.cam.shake = Math.max(G.cam.shake, 3.5); }catch(e){}
  }
  /* ---- 천광일섬 (beam) ---- */
  if(G.weapons.beam && (G.timers.beam || 0) <= 0){
    const lvl = G.weapons.beam, ev = !!G.evolved.beam;
    G.timers.beam = 1.65 / haste;
    pl.castT = 0.2;
    const e0 = tgt();
    const a = e0 ? Math.atan2(e0.y - pl.y, e0.x - pl.x) : (pl.face > 0 ? 0 : Math.PI);
    pl.aim = a;
    const len = (520 + lvl * 40) * area * (ev ? 1.2 : 1), w = (28 + lvl * 5) * area * (ev ? 1.5 : 1);
    V41.shots.beam.push({ x:pl.x, y:pl.y - 8, ang:a, len:len, w:w, t:0, life:0.55, dmg:(30 + lvl * 12) * (ev ? 1.45 : 1), hit:new Set() });
    const parts = ev ? 2 : 1;
    for(let k = 0; k < parts; k++){
      const aa = a + (k === 0 ? 0 : (Math.random() < 0.5 ? 0.16 : -0.16));
      for(const e of G.enemies){
        if(e.hp <= 0 || e.spawnT > 0) continue;
        const dx = e.x - pl.x, dy = e.y - pl.y;
        const along = dx * Math.cos(aa) + dy * Math.sin(aa);
        const perp = Math.abs(-dx * Math.sin(aa) + dy * Math.cos(aa));
        if(along < -10 || along > len || perp > w * 0.5 + e.r) continue;
        if(k === 0) V41.shots.beam[V41.shots.beam.length - 1].hit.add(e.id);
        damageEnemy(e, (30 + lvl * 12) * (ev ? 1.45 : 1) * (k === 0 ? 1 : 0.45), aa, 120, '#fef08a');
      }
    }
    try{ AudioSys.shoot(); AudioSys.whir(); G.cam.shake = Math.max(G.cam.shake, 2.4); }catch(e){}
  }
  /* ---- 추령부 (htal) ---- */
  if(G.weapons.htal && (G.timers.htal || 0) <= 0){
    const lvl = G.weapons.htal, ev = !!G.evolved.htal;
    G.timers.htal = 1.25 / haste;
    pl.castT = 0.16;
    const count = 2 + Math.floor(lvl / 2) + (ev ? 2 : 0);
    for(let i = 0; i < count; i++){
      const a = i / count * TAU + Math.random() * 0.4;
      V41.projs.push({ kind:'htal', x:pl.x, y:pl.y - 8, vx:Math.cos(a) * 300, vy:Math.sin(a) * 300, dmg:(15 + lvl * 6) * (ev ? 1.3 : 1),
        r:16 * area, life:2.4, t:0, spin:Math.random() * 6, explode:(64 + lvl * 5) * area, color:'#fbbf24' });
    }
    try{ AudioSys.talismanSfx(); }catch(e){}
  }
  /* ---- 나선검기 (spiral) ---- */
  if(G.weapons.spiral && (G.timers.spiral || 0) <= 0){
    const lvl = G.weapons.spiral, ev = !!G.evolved.spiral;
    G.timers.spiral = 1.35 / haste;
    pl.castT = 0.16;
    const e0 = tgt();
    const baseA = e0 ? Math.atan2(e0.y - pl.y, e0.x - pl.x) : (pl.face > 0 ? 0 : Math.PI);
    const count = 1 + Math.floor(lvl / 2) + (ev ? 2 : 0);
    for(let i = 0; i < count; i++){
      const sgn = (i % 2 ? 1 : -1);
      const a = baseA + (count > 1 ? (i - (count - 1) / 2) * 0.4 : 0);
      V41.projs.push({ kind:'spiral', x:pl.x, y:pl.y - 6, vx:Math.cos(a) * 500, vy:Math.sin(a) * 500, dmg:(15 + lvl * 6) * (ev ? 1.35 : 1),
        r:15 * area, life:1.7, t:0, curve:sgn * 2.5, hit:new Set(), pierce:2 + Math.floor(lvl / 2), hitT:0, color:'#a5b4fc' });
    }
    try{ AudioSys.whir(); }catch(e){}
  }
  /* ---- 낙성추 (meteor) ---- */
  if(G.weapons.meteor && (G.timers.meteor || 0) <= 0){
    const lvl = G.weapons.meteor, ev = !!G.evolved.meteor;
    G.timers.meteor = 2.35 / haste;
    pl.castT = 0.2;
    const pool = G.enemies.filter(function(e){ return e.hp > 0 && e.spawnT <= 0 && dist2(pl.x, pl.y, e.x, e.y) < 620 * 620; });
    const count = 1 + Math.floor(lvl / 2) + (ev ? 2 : 0);
    for(let i = 0; i < count; i++){
      const e = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      const tx = e ? e.x + rand(-30, 30) : pl.x + rand(-260, 260), ty = e ? e.y + rand(-30, 30) : pl.y + rand(-220, 220);
      V41.shots.meteor.push({ x:tx, y:ty, r:(80 + lvl * 8) * area * (ev ? 1.15 : 1), dmg:(34 + lvl * 13) * (ev ? 1.4 : 1),
        t:0, delay:i * 0.14, fall:0.62, done:false, seed:Math.random() * 6 });
    }
    try{ AudioSys.boom(); }catch(e){}
  }
}

function v41Sim(dt){
  if(!G || typeof screen === 'undefined') return;
  /* 예약 타격 */
  for(let i = V41.pending.length - 1; i >= 0; i--){
    const o = V41.pending[i]; o.t -= dt;
    if(o.t <= 0){ V41.pending.splice(i, 1); try{ o.fn(); }catch(e){} }
  }
  /* 커스텀 FX */
  for(let i = V41.fx.length - 1; i >= 0; i--){
    const f = V41.fx[i]; f.t += dt;
    if(f.t >= f.life + (f.delay || 0)) V41.fx.splice(i, 1);
  }
  if(screen !== 'playing') return;
  const pl = G.player, st = G.stats, area = st.area || 1;
  /* 자운 자하검륜 (궤도 검) */
  for(let i = V41.orbitals.length - 1; i >= 0; i--){
    const o = V41.orbitals[i]; o.t += dt; o.ang += o.rot * dt; o.tick -= dt;
    if(o.t >= o.life){ V41.orbitals.splice(i, 1); continue; }
    if(o.tick <= 0){
      o.tick = 0.24;
      const bx = pl.x + Math.cos(o.ang) * o.r, by = pl.y + Math.sin(o.ang) * o.r * 0.82;
      let hitAny = false;
      for(const e of G.enemies){
        if(e.hp <= 0 || e.spawnT > 0) continue;
        if(dist2(bx, by, e.x, e.y) <= (46 * area + e.r) * (46 * area + e.r)){
          damageEnemy(e, o.dmg, Math.atan2(e.y - by, e.x - bx), 140, o.color); hitAny = true;
        }
      }
      if(hitAny) burst(bx, by, o.color, 4, 120, 0.25, 2.6);
    }
  }
  /* 고유/신규 투사체 (꽃표창·추령부·나선검기) */
  for(let i = V41.projs.length - 1; i >= 0; i--){
    const p = V41.projs[i]; p.t += dt; p.life -= dt;
    if(p.life <= 0){ V41.projs.splice(i, 1); continue; }
    const speed = Math.hypot(p.vx, p.vy) || 1;
    if(p.kind === 'blossom' || p.kind === 'htal'){
      /* 유도 */
      let tgt = null, bd = 520 * 520;
      if(p.kind === 'blossom' && p.hit && p.hit.size){ /* 이미 맞힌 적은 피함 */ }
      for(const e of G.enemies){
        if(e.hp <= 0 || e.spawnT > 0) continue;
        if(p.kind === 'blossom' && p.hit && p.hit.has(e.id)) continue;
        const d = dist2(p.x, p.y, e.x, e.y);
        if(d < bd){ bd = d; tgt = e; }
      }
      if(tgt){
        const a = Math.atan2(tgt.y - p.y, tgt.x - p.x);
        const turn = (p.kind === 'htal' ? 7.2 : 5.4) * dt;
        const cur = Math.atan2(p.vy, p.vx);
        let diff = a - cur; while(diff > Math.PI) diff -= TAU; while(diff < -Math.PI) diff += TAU;
        const na = cur + clampN(diff, -turn, turn);
        const sp = Math.min(760, speed + 520 * dt);
        p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp;
      }
    } else if(p.kind === 'spiral'){
      const cur = Math.atan2(p.vy, p.vx);
      const na = cur + p.curve * dt;
      p.vx = Math.cos(na) * speed; p.vy = Math.sin(na) * speed;
      p.hitT -= dt;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    /* 충돌 */
    for(const e of G.enemies){
      if(e.hp <= 0 || e.spawnT > 0) continue;
      if(dist2(p.x, p.y, e.x, e.y) > (p.r + e.r) * (p.r + e.r)) continue;
      if(p.kind === 'blossom'){
        if(p.hit.has(e.id)) continue;
        p.hit.add(e.id);
        damageEnemy(e, p.dmg, Math.atan2(e.y - p.y, e.x - p.x), 200, p.color);
        burst(e.x, e.y, p.color, 8, 190, 0.35, 3.4);
        /* 폭발: 주변 적에게 절반 피해 */
        for(const o of G.enemies){
          if(o !== e && o.hp > 0 && o.spawnT <= 0 && dist2(e.x, e.y, o.x, o.y) < 70 * 70) damageEnemy(o, p.dmg * 0.5, 0, 80, '#ffd166');
        }
        G.rings.push({ x:e.x, y:e.y, r:4, maxR:64 * area, t:0, life:0.28, color:'#ff8a9a', width:9 });
        p.life = 0; break;
      } else if(p.kind === 'htal'){
        const R = p.explode || 60, dm = p.dmg;
        for(const o of G.enemies){
          if(o.hp <= 0 || o.spawnT > 0) continue;
          if(dist2(p.x, p.y, o.x, o.y) <= (R + o.r) * (R + o.r)) damageEnemy(o, dm, Math.atan2(o.y - p.y, o.x - p.x), 160, '#fbbf24');
        }
        G.rings.push({ x:p.x, y:p.y, r:5, maxR:R, t:0, life:0.3, color:'#fbbf24', width:10 });
        burst(p.x, p.y, '#fde68a', 10, 200, 0.35, 3.4);
        p.life = 0; break;
      } else if(p.kind === 'spiral'){
        if(p.hit.has(e.id)) continue;
        p.hit.add(e.id); p.pierce--;
        damageEnemy(e, p.dmg, Math.atan2(p.vy, p.vx), 120, p.color);
        burst(e.x, e.y, p.color, 6, 170, 0.3, 3);
        if(p.pierce <= 0){ p.life = 0; break; }
      }
    }
    if(p.x < -800 || p.x > 800 || p.y < -800 || p.y > 800) p.life = 0;
  }
  /* 연환표도 (ricochet) */
  for(let i = V41.shots.ricochet.length - 1; i >= 0; i--){
    const r = V41.shots.ricochet[i]; r.t += dt; r.life -= dt;
    if(r.life <= 0){ V41.shots.ricochet.splice(i, 1); continue; }
    let hitE = null;
    for(const e of G.enemies){
      if(e.hp <= 0 || e.spawnT > 0 || r.hit.has(e.id)) continue;
      if(dist2(r.x, r.y, e.x, e.y) <= (r.r + e.r) * (r.r + e.r)){ hitE = e; break; }
    }
    if(hitE){
      r.hit.add(hitE.id);
      damageEnemy(hitE, r.dmg, Math.atan2(r.vy, r.vx), 150, '#5eead4');
      burst(hitE.x, hitE.y, '#5eead4', 8, 180, 0.3, 3);
      G.rings.push({ x:hitE.x, y:hitE.y, r:4, maxR:34, t:0, life:0.22, color:'#5eead4', width:7 });
      r.bounces--;
      if(r.bounces <= 0){ V41.shots.ricochet.splice(i, 1); continue; }
      /* 다음 적에게 튕김 */
      let best = null, bd = 460 * 460;
      for(const e of G.enemies){
        if(e.hp <= 0 || e.spawnT > 0 || r.hit.has(e.id)) continue;
        const d = dist2(r.x, r.y, e.x, e.y);
        if(d < bd){ bd = d; best = e; }
      }
      if(best){
        const a = Math.atan2(best.y - r.y, best.x - r.x);
        r.vx = Math.cos(a) * 640; r.vy = Math.sin(a) * 640;
      } else { r.vx *= -1; r.vy *= -1; }
      r.t = 0.02;
      continue;
    }
    r.x += r.vx * dt; r.y += r.vy * dt;
    if(r.x < -700 || r.x > 700 || r.y < -700 || r.y > 700) V41.shots.ricochet.splice(i, 1);
  }
  /* 열지참 */
  for(let i = V41.shots.fissure.length - 1; i >= 0; i--){
    const f = V41.shots.fissure[i]; f.t += dt;
    if(!f.done && f.t >= 0.16){
      f.done = true;
      const dx = Math.cos(f.ang), dy = Math.sin(f.ang);
      for(const e of G.enemies){
        if(e.hp <= 0 || e.spawnT > 0) continue;
        const ex = e.x - f.x, ey = e.y - f.y;
        const along = ex * dx + ey * dy, perp = Math.abs(-ex * dy + ey * dx);
        if(along < -20 || along > f.len || perp > f.w * 0.5 + e.r) continue;
        damageEnemy(e, f.dmg, f.ang, 520, '#d6a05a');
        e.stunT = Math.max(e.stunT || 0, e.boss ? 0.25 : 0.6);
      }
      G.cam.shake = Math.max(G.cam.shake, 5);
      G.hitStop = Math.max(G.hitStop, 0.035);
    }
    if(f.t >= f.life) V41.shots.fissure.splice(i, 1);
  }
  /* 관통 광선 */
  for(let i = V41.shots.beam.length - 1; i >= 0; i--){
    const b = V41.shots.beam[i]; b.t += dt;
    if(b.t >= b.life) V41.shots.beam.splice(i, 1);
  }
  /* 낙성추 */
  for(let i = V41.shots.meteor.length - 1; i >= 0; i--){
    const m = V41.shots.meteor[i]; m.t += dt;
    m.delay -= dt;
    if(!m.done && m.delay <= 0 && m.t >= m.fall){
      m.done = true;
      for(const e of G.enemies){
        if(e.hp <= 0 || e.spawnT > 0) continue;
        if(dist2(m.x, m.y, e.x, e.y) <= (m.r + e.r) * (m.r + e.r)) damageEnemy(e, m.dmg, Math.atan2(e.y - m.y, e.x - m.x), 420, '#fb7185');
      }
      G.rings.push({ x:m.x, y:m.y, r:8, maxR:m.r * 1.15, t:0, life:0.4, color:'#fb7185', width:20 });
      burst(m.x, m.y, '#fb7185', 22, 280, 0.55, 4.6);
      burst(m.x, m.y, '#ffe9a6', 12, 180, 0.45, 3.4);
      G.cam.shake = Math.max(G.cam.shake, 7);
      try{ AudioSys.boom(); }catch(e){}
      m.doneAt = m.t;
    }
    if(m.done && m.t > m.fall + 0.55) V41.shots.meteor.splice(i, 1);
  }
}

/* ---- 업데이트 래핑 ---- */
try{
  const prevFireW = window.fireWeapons;
  window.fireWeapons = function(dt){
    const r = prevFireW.apply(this, arguments);
    try{ v41FireNew(dt); }catch(e){}
    return r;
  };
}catch(e){}
try{
  const prevUpdate = window.update;
  window.update = function(dt){
    const r = prevUpdate.apply(this, arguments);
    try{ v41Sim(dt); }catch(e){}
    return r;
  };
}catch(e){}

/* ======================================================================
   9. V4.1 전투 렌더 — 신규 무공/절기 FX · 궤도 검 · 투사체
   ====================================================================== */
function v41DrawWorld(){
  if(typeof screen === 'undefined' || screen === 'select' || screen === 'result') return;
  if(!G || typeof ctx === 'undefined' || !ctx) return;
  const c = ctx, t = (G.time || 0);
  try{
    /* ---- V41.fx 커스텀 절기 연출 ---- */
    for(const f of V41.fx){
      const tt = f.t - (f.delay || 0); if(tt < 0) continue;
      const k = clampN(tt / f.life, 0, 1), fade = 1 - k;
      if(f.type === 'spear'){
        const px = SX(f.x), py = SY(f.y), L = SZ(f.len), W = SZ(f.w || 90);
        c.save(); c.translate(px, py); c.rotate(f.ang); c.globalCompositeOperation = 'lighter';
        const tip = L * (0.22 + 0.78 * Math.min(1, k * 2.6));
        const gr = c.createLinearGradient(0, 0, tip, 0);
        gr.addColorStop(0, v41HexA(f.color, 0)); gr.addColorStop(0.22, v41HexA(f.color, 0.55 * fade));
        gr.addColorStop(0.8, v41HexA(f.color2 || '#fff6d8', 0.9 * fade)); gr.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gr; c.beginPath(); c.moveTo(0, -W * 0.08); c.quadraticCurveTo(tip * 0.55, -W * 0.5, tip, 0);
        c.quadraticCurveTo(tip * 0.55, W * 0.5, 0, W * 0.08); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,251,235,' + (0.92 * fade) + ')';
        c.beginPath(); c.moveTo(0, -W * 0.03); c.lineTo(tip * 0.97, 0); c.lineTo(0, W * 0.03); c.closePath(); c.fill();
        /* 흑룡 머리 장식 */
        c.strokeStyle = v41HexA(f.color2 || '#ffe9b0', 0.9 * fade); c.lineWidth = Math.max(2, W * 0.045); c.lineCap = 'round';
        c.beginPath(); c.moveTo(tip * 0.78, -W * 0.1); c.quadraticCurveTo(tip * 0.9, -W * 0.32, tip * 1.02, -W * 0.16); c.stroke();
        c.beginPath(); c.moveTo(tip * 0.78, W * 0.1); c.quadraticCurveTo(tip * 0.9, W * 0.32, tip * 1.02, W * 0.16); c.stroke();
        c.fillStyle = 'rgba(255,255,255,' + (0.95 * fade) + ')';
        c.beginPath(); c.arc(tip * 0.88, -W * 0.04, Math.max(2, W * 0.03), 0, TAU); c.fill();
        c.restore();
      } else if(f.type === 'burst'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.45 + 0.55 * k);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade;
        const g = c.createRadialGradient(px, py, 2, px, py, R);
        g.addColorStop(0, 'rgba(255,255,255,' + (0.85 * fade) + ')'); g.addColorStop(0.4, v41HexA(f.color, 0.55 * fade)); g.addColorStop(1, v41HexA(f.color, 0));
        c.fillStyle = g; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill();
        c.strokeStyle = v41HexA(f.color2 || '#fff7d6', 0.85 * fade); c.lineWidth = 2.6;
        c.beginPath(); c.arc(px, py, R * 0.92, 0, TAU); c.stroke();
        for(let i = 0; i < 10; i++){ const a = i / 10 * TAU + f.delay; c.beginPath(); c.moveTo(px + Math.cos(a) * R * 0.5, py + Math.sin(a) * R * 0.5); c.lineTo(px + Math.cos(a) * R * 1.05, py + Math.sin(a) * R * 1.05); c.stroke(); }
        c.restore();
      } else if(f.type === 'bell'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.35 + 0.65 * Math.min(1, k * 1.7));
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        const g = c.createRadialGradient(px, py - R * 0.3, R * 0.1, px, py - R * 0.2, R);
        g.addColorStop(0, v41HexA(f.color2 || '#fff7d6', 0.55 * fade)); g.addColorStop(0.6, v41HexA(f.color, 0.28 * fade)); g.addColorStop(1, v41HexA(f.color, 0.02));
        c.fillStyle = g; c.beginPath(); c.arc(px, py, R, Math.PI, 0); c.quadraticCurveTo(px + R * 1.1, py + R * 0.25, px + R * 0.9, py + R * 0.3);
        c.lineTo(px - R * 0.9, py + R * 0.3); c.quadraticCurveTo(px - R * 1.1, py + R * 0.25, px - R, py); c.closePath(); c.fill();
        c.strokeStyle = v41HexA(f.color, 0.95 * fade); c.lineWidth = 3;
        c.beginPath(); c.arc(px, py, R, Math.PI, 0); c.stroke();
        c.beginPath(); c.ellipse(px, py + R * 0.3, R * 0.9, R * 0.16, 0, 0, TAU); c.stroke();
        for(let i = 0; i < (f.vajra ? 8 : 5); i++){
          const a = i / (f.vajra ? 8 : 5) * TAU + k * 1.6;
          c.beginPath(); c.moveTo(px + Math.cos(a) * R * 0.8, py + Math.sin(a) * R * 0.45 - R * 0.15); c.lineTo(px + Math.cos(a) * R * 1.08, py + Math.sin(a) * R * 0.6 - R * 0.15); c.stroke();
        }
        c.restore();
      } else if(f.type === 'lotus'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.35 + 0.65 * Math.min(1, k * 1.5));
        c.save(); c.translate(px, py); c.scale(1, 0.62); c.rotate(k * 0.7 + (f.delay || 0));
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.88;
        const petals = f.big ? 12 : 9;
        for(let ring = 0; ring < 2; ring++){
          const rr = R * (ring === 0 ? 0.55 : 0.95) * (0.4 + 0.6 * Math.min(1, k * 1.6));
          c.strokeStyle = v41HexA(ring === 0 ? (f.color2 || '#fff') : f.color, 0.8 * fade); c.lineWidth = ring === 0 ? 2.4 : 2;
          for(let i = 0; i < petals; i++){
            c.save(); c.rotate(i / petals * TAU + ring * 0.3);
            c.beginPath(); c.moveTo(rr * 0.35, 0); c.quadraticCurveTo(rr * 0.7, -rr * 0.34, rr, 0); c.quadraticCurveTo(rr * 0.7, rr * 0.34, rr * 0.35, 0); c.stroke();
            c.restore();
          }
        }
        c.restore();
      } else if(f.type === 'vortex'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.5 + 0.5 * Math.min(1, k * 2.2));
        c.save(); c.translate(px, py); c.scale(1, 0.6); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        c.rotate(t * (f.taiji ? 2.4 : 3.2));
        for(let i = 0; i < 5; i++){
          const rr = R * (0.3 + i * 0.16);
          c.strokeStyle = v41HexA(i % 2 ? (f.color2 || '#fff') : f.color, (0.7 - i * 0.09) * fade);
          c.lineWidth = 6 - i * 0.6;
          c.beginPath(); c.arc(0, 0, rr, i * 0.9, i * 0.9 + 2.3); c.stroke();
        }
        const g = c.createRadialGradient(0, 0, 2, 0, 0, R * 0.6);
        g.addColorStop(0, f.taiji ? 'rgba(255,255,255,' + 0.35 * fade + ')' : v41HexA(f.color2 || '#000', 0.55 * fade)); g.addColorStop(1, v41HexA(f.color, 0));
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 0.6, 0, TAU); c.fill();
        c.restore();
      } else if(f.type === 'quake'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.3 + 0.7 * Math.min(1, k * 1.9));
        c.save(); c.translate(px, py); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.95;
        c.strokeStyle = f.color; c.lineWidth = 3.4; c.lineCap = 'round';
        const arms = f.arms || 8;
        for(let i = 0; i < arms; i++){
          const a = i / arms * TAU + 0.3;
          c.beginPath(); c.moveTo(0, 0);
          let rr = R * 0.2, first = true;
          while(rr < R * (0.7 + 0.35 * ((i * 7) % 3) / 3)){
            const wob = (first ? 0 : Math.sin(rr * 0.13 + i * 2.1) * R * 0.07);
            c.lineTo(Math.cos(a + wob / Math.max(1, rr)) * rr, Math.sin(a + wob / Math.max(1, rr)) * rr * 0.9);
            rr += R * 0.14; first = false;
          }
          c.stroke();
        }
        c.strokeStyle = v41HexA(f.color2 || '#fff3d0', 0.8 * fade); c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, R * 0.96, 0, TAU); c.stroke();
        c.restore();
      } else if(f.type === 'tide'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.3 + 0.7 * Math.min(1, k * 1.8));
        c.save(); c.translate(px, py); c.scale(1, 0.58); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        for(let i = 0; i < 4; i++){
          const rr = R * (0.35 + i * 0.2) * (0.9 + 0.1 * Math.sin(t * 8 + i));
          c.strokeStyle = v41HexA(i % 2 ? f.color : (f.color2 || '#ff6b81'), (0.75 - i * 0.13) * fade);
          c.lineWidth = 14 - i * 2.4;
          c.beginPath(); c.arc(0, 0, rr, i * 0.8, i * 0.8 + 4.2); c.stroke();
        }
        c.restore();
      } else if(f.type === 'halo'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.5 + 0.5 * Math.min(1, k * 1.4));
        c.save(); c.translate(px, py); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        for(let i = 0; i < 3; i++){
          c.strokeStyle = v41HexA(i % 2 ? (f.color2 || '#fff') : f.color, (0.7 - i * 0.16) * fade); c.lineWidth = 3 - i * 0.6;
          c.beginPath(); c.arc(0, -SZ(18), R * (0.55 + i * 0.22), 0, TAU); c.stroke();
        }
        for(let i = 0; i < 10; i++){
          const a = i * 1.7 + t * 1.6, rr = R * (0.4 + 0.5 * ((i * 0.37 + k) % 1));
          c.fillStyle = v41HexA(f.color2 || '#fff', 0.75 * fade);
          c.beginPath(); c.ellipse(Math.cos(a) * rr, -SZ(12) + Math.sin(a) * rr * 0.5 + k * SZ(26), SZ(5), SZ(2.4), a, 0, TAU); c.fill();
        }
        c.restore();
      } else if(f.type === 'swamp'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.6 + 0.4 * Math.min(1, k * 3));
        c.save(); c.translate(px, py); c.scale(1, 0.6); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        const g = c.createRadialGradient(0, 0, 4, 0, 0, R);
        g.addColorStop(0, v41HexA(f.color2 || '#a3e635', 0.5 * fade)); g.addColorStop(0.7, v41HexA(f.color, 0.34 * fade)); g.addColorStop(1, v41HexA(f.color, 0));
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
        c.strokeStyle = v41HexA(f.color, 0.8 * fade); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R * 0.94, 0, TAU); c.stroke();
        for(let i = 0; i < 9; i++){
          const a = i * 2.4 + t, rr = R * (0.25 + 0.55 * ((i * 0.29) % 1));
          const br = SZ(4 + ((i * 3) % 4)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 5 + i)));
          c.fillStyle = v41HexA('#d9f99d', 0.7 * fade); c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, br, 0, TAU); c.fill();
        }
        c.restore();
      } else if(f.type === 'slashfan'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.7 + 0.5 * k);
        c.save(); c.translate(px, py); c.rotate(f.ang); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.95;
        for(let i = 0; i < 3; i++){
          c.strokeStyle = i === 1 ? '#ffffff' : (i === 0 ? f.color : (f.color2 || f.color)); c.lineWidth = 8 - i * 2.2; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-R * 0.9, -R * (0.5 - i * 0.14)); c.quadraticCurveTo(R * 0.2, -R * (0.9 - i * 0.2), R * 1.0, R * (0.4 - i * 0.2)); c.stroke();
        }
        c.restore();
      } else if(f.type === 'bolt'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.6 + 0.4 * Math.min(1, k * 2.4));
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.95;
        const top = py - H * 0.7;
        c.strokeStyle = f.color; c.lineWidth = 6; c.lineJoin = 'round'; c.shadowColor = f.color; c.shadowBlur = 16;
        c.beginPath(); c.moveTo(px + rand(-16, 16), top);
        const seg = 7; for(let i = 1; i <= seg; i++){ const yy = top + (py - top) * i / seg; c.lineTo(px + rand(-22, 22) * (1 - i / seg * 0.6), yy); }
        c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.stroke();
        const g = c.createRadialGradient(px, py, 2, px, py, R);
        g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * fade + ')'); g.addColorStop(0.4, v41HexA(f.color, 0.6 * fade)); g.addColorStop(1, v41HexA(f.color, 0));
        c.fillStyle = g; c.beginPath(); c.ellipse(px, py, R, R * 0.5, 0, 0, TAU); c.fill();
        c.strokeStyle = v41HexA(f.color2 || '#fff8d8', 0.9 * fade); c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(px, py, R * 1.05, R * 0.5, 0, 0, TAU); c.stroke();
        c.restore();
      } else if(f.type === 'seal'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.5 + 0.5 * k);
        c.save(); c.translate(px, py); c.scale(1, 0.56); c.rotate(k * 1.8 + t * 0.5); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        c.strokeStyle = f.color; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
        c.setLineDash([8, 6]); c.strokeStyle = f.color2 || '#f0cf86'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, R * 0.8, 0, TAU); c.stroke(); c.setLineDash([]);
        c.beginPath();
        for(let i = 0; i < 8; i++){ const a = i / 8 * TAU; const x2 = Math.cos(a) * R * 0.55, y2 = Math.sin(a) * R * 0.55; if(i === 0) c.moveTo(x2, y2); else c.lineTo(x2, y2); }
        c.closePath(); c.stroke();
        c.fillStyle = v41HexA(f.color, 0.18 * fade); c.beginPath(); c.arc(0, 0, R * 0.5, 0, TAU); c.fill();
        c.restore();
      } else if(f.type === 'rain'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 3) * fade * 0.95;
        c.strokeStyle = f.color; c.lineWidth = 3.2; c.lineCap = 'round';
        for(let i = 0; i < 3; i++){
          const ox = px + (i - 1) * R * 0.42 + Math.sin(i + t * 30) * 4;
          const yy = py - H * 0.5 * (1 - k);
          c.beginPath(); c.moveTo(ox, yy - R * 1.6); c.lineTo(ox + R * 0.06, Math.min(py + R * 0.2, yy)); c.stroke();
        }
        c.strokeStyle = v41HexA(f.color2 || '#fff7d6', 0.9 * fade); c.lineWidth = 2;
        c.beginPath(); c.ellipse(px, py + R * 0.2, R * 0.9, R * 0.4, 0, 0, TAU); c.stroke();
        c.restore();
      } else if(f.type === 'bloom'){
        const px = SX(f.x), py = SY(f.y), R = SZ(f.r) * (0.25 + 0.75 * Math.min(1, k * 1.5));
        c.save(); c.translate(px, py); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * 0.9;
        for(let i = 0; i < 14; i++){
          const a = i / 14 * TAU + i * 0.4, rr = R * (0.4 + 0.6 * ((i % 5) / 4));
          c.fillStyle = i % 2 ? v41HexA(f.color, 0.75 * fade) : v41HexA(f.color2 || '#fff', 0.75 * fade);
          c.save(); c.translate(Math.cos(a) * rr, Math.sin(a) * rr * 0.75); c.rotate(a + k * 2);
          c.beginPath(); c.ellipse(0, 0, SZ(9) * (1 - k * 0.3), SZ(4) * (1 - k * 0.3), 0, 0, TAU); c.fill();
          c.restore();
        }
        c.restore();
      }
    }
    /* ---- 신규 무공: 열지참 ---- */
    for(const f of V41.shots.fissure){
      const k = clampN(f.t / f.life, 0, 1), fade = 1 - k;
      const px = SX(f.x), py = SY(f.y), L = SZ(f.len), W = SZ(f.w);
      c.save(); c.translate(px, py); c.rotate(f.ang); c.globalCompositeOperation = 'lighter';
      const grow = Math.min(1, f.t / 0.16);
      const g = c.createLinearGradient(0, -W * 0.5, 0, W * 0.5);
      g.addColorStop(0, 'rgba(214,160,90,0)'); g.addColorStop(0.5, v41HexA('#ffb765', 0.42 * fade)); g.addColorStop(1, 'rgba(214,160,90,0)');
      c.fillStyle = g; c.fillRect(0, -W * 0.5, L * grow, W);
      c.strokeStyle = v41HexA('#ffe1b0', 0.9 * fade); c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0);
      const n = 12; for(let i = 1; i <= n; i++){ const xx = L * grow * i / n; c.lineTo(xx, Math.sin(i * 2.3 + f.seed) * W * 0.14); }
      c.stroke();
      /* 솟구치는 암석 가시 */
      for(let i = 0; i < f.spikes; i++){
        const xx = L * grow * (i + 0.6) / f.spikes;
        const hgt = W * (0.3 + 0.22 * Math.sin(i * 2.1 + f.seed)) * (0.4 + 0.6 * Math.min(1, Math.max(0, (k - i * 0.04) * 4)));
        const yy = (i % 2 ? 1 : -1) * W * 0.1;
        c.fillStyle = v41HexA('#d6a05a', 0.85 * fade);
        c.beginPath(); c.moveTo(xx - W * 0.06, yy); c.lineTo(xx + W * 0.02, yy - hgt); c.lineTo(xx + W * 0.07, yy); c.closePath(); c.fill();
        c.strokeStyle = v41HexA('#ffe9c4', 0.6 * fade); c.lineWidth = 1.4; c.stroke();
      }
      c.restore();
    }
    /* ---- 신규 무공: 관통 광선 ---- */
    for(const b of V41.shots.beam){
      const k = clampN(b.t / b.life, 0, 1), fade = 1 - k;
      const px = SX(b.x), py = SY(b.y), L = SZ(b.len), W = SZ(b.w) * (1 - k * 0.6);
      c.save(); c.translate(px, py); c.rotate(b.ang); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, v41HexA('#fef08a', 0.95 * fade)); g.addColorStop(0.25, v41HexA('#fff9c4', 0.9 * fade));
      g.addColorStop(0.85, v41HexA('#fef08a', 0.55 * fade)); g.addColorStop(1, 'rgba(254,240,138,0)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0, -W * 0.5); c.lineTo(L, -W * 0.22); c.lineTo(L, W * 0.22); c.lineTo(0, W * 0.5); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,' + (0.95 * fade) + ')';
      c.beginPath(); c.moveTo(0, -W * 0.16); c.lineTo(L * 0.96, 0); c.lineTo(0, W * 0.16); c.closePath(); c.fill();
      /* 발사점 별섬 */
      c.strokeStyle = 'rgba(255,251,235,' + (0.9 * fade) + ')'; c.lineWidth = 2.4;
      for(let i = 0; i < 4; i++){ const a = i * Math.PI / 4 + k; const rr = W * (1.1 + k * 0.9); c.beginPath(); c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); c.lineTo(-Math.cos(a) * rr, -Math.sin(a) * rr); c.stroke(); }
      c.restore();
    }
    /* ---- 신규 무공: 낙성추 ---- */
    for(const m of V41.shots.meteor){
      const px = SX(m.x), py = SY(m.y), R = SZ(m.r);
      c.save(); c.globalCompositeOperation = 'lighter';
      if(!m.done && m.delay <= 0){
        const k = clampN(m.t / m.fall, 0, 1);
        /* 예고 원 */
        c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 14);
        c.strokeStyle = '#fb7185'; c.lineWidth = 2.4; c.setLineDash([6, 6]);
        c.beginPath(); c.ellipse(px, py, R, R * 0.55, 0, 0, TAU); c.stroke(); c.setLineDash([]);
        c.fillStyle = 'rgba(251,113,133,' + (0.12 + 0.14 * k) + ')'; c.beginPath(); c.ellipse(px, py, R * k, R * 0.55 * k, 0, 0, TAU); c.fill();
        /* 떨어지는 운석 */
        const fallY = py - SZ(420) * (1 - k), offX = Math.cos(m.seed) * R * 0.6;
        const gx = px + offX + (px - (px + offX)) * k, gy = fallY;
        const gr = c.createRadialGradient(gx, gy, 2, gx, gy, SZ(34));
        gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,190,120,0.85)'); gr.addColorStop(1, 'rgba(251,113,133,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, SZ(34), 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,200,140,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(gx + offX * 0.3, gy - SZ(60)); c.lineTo(gx, gy); c.stroke();
      } else if(m.done){
        const k = clampN((m.t - m.fall) / 0.55, 0, 1), fade = 1 - k;
        const gr = c.createRadialGradient(px, py, 2, px, py, R * (0.6 + 0.5 * k));
        gr.addColorStop(0, 'rgba(255,255,255,' + 0.8 * fade + ')'); gr.addColorStop(0.4, v41HexA('#fb7185', 0.6 * fade)); gr.addColorStop(1, v41HexA('#fb7185', 0));
        c.fillStyle = gr; c.beginPath(); c.ellipse(px, py, R * (0.6 + 0.5 * k), R * 0.55 * (0.6 + 0.5 * k), 0, 0, TAU); c.fill();
      }
      c.restore();
    }
    /* ---- 궤도 자하검 (자운 절기) ---- */
    if(V41.orbitals.length){
      const pl = G.player;
      for(const o of V41.orbitals){
        const bx = pl.x + Math.cos(o.ang) * o.r, by = pl.y + Math.sin(o.ang) * o.r * 0.82;
        const sx = SX(bx), sy = SY(by);
        c.save(); c.translate(sx, sy); c.rotate(o.ang + Math.PI / 2);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, (o.life - o.t) * 1.4) * 0.92;
        const g = c.createLinearGradient(0, -SZ(26), 0, SZ(26));
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, v41HexA('#c4b5fd', 0.8)); g.addColorStop(1, 'rgba(196,181,253,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(0, -SZ(30)); c.lineTo(SZ(7), 0); c.lineTo(0, SZ(24)); c.lineTo(-SZ(7), 0); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(237,233,254,0.8)'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(0, SZ(6), SZ(12), SZ(5), 0, 0, TAU); c.stroke();
        c.restore();
      }
    }
    /* ---- V41.projs (연화꽃표창·추령부·나선검기) ---- */
    for(const p of V41.projs){
      const sx = SX(p.x), sy = SY(p.y);
      if(sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
      c.save(); c.translate(sx, sy); c.globalCompositeOperation = 'lighter';
      if(p.kind === 'blossom'){
        c.rotate(t * 7 + p.spin);
        drawGlow(0, 0, 30, '#ff6b7a', 0.5);
        for(let i = 0; i < 5; i++){
          c.rotate(TAU / 5);
          c.fillStyle = i % 2 ? 'rgba(255,120,140,0.95)' : 'rgba(255,180,190,0.9)';
          c.beginPath(); c.ellipse(SZ(8), 0, SZ(9), SZ(4.6), 0, 0, TAU); c.fill();
        }
        c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(0, 0, SZ(3.4), 0, TAU); c.fill();
      } else if(p.kind === 'spiral'){
        const a = Math.atan2(p.vy, p.vx);
        c.rotate(a);
        const g = c.createLinearGradient(-SZ(36), 0, SZ(14), 0);
        g.addColorStop(0, 'rgba(165,180,252,0)'); g.addColorStop(0.6, v41HexA('#a5b4fc', 0.85)); g.addColorStop(1, '#ffffff');
        c.strokeStyle = g; c.lineWidth = SZ(5.4); c.lineCap = 'round';
        c.beginPath(); c.moveTo(-SZ(36), SZ(Math.sin(t * 26) * 5)); c.quadraticCurveTo(-SZ(8), -SZ(9), SZ(14), 0); c.stroke();
        drawGlow(SZ(14), 0, 24, '#c7d2fe', 0.6);
      } else if(p.kind === 'htal'){
        c.rotate(Math.sin(t * 9 + p.spin) * 0.4);
        drawGlow(0, 0, 30, '#fbbf24', 0.55);
        c.fillStyle = '#fde68a'; c.fillRect(-SZ(5.4), -SZ(11), SZ(10.8), SZ(22));
        c.strokeStyle = '#b45309'; c.lineWidth = 1.5; c.strokeRect(-SZ(5.4), -SZ(11), SZ(10.8), SZ(22));
        c.strokeStyle = '#dc2626'; c.lineWidth = 1.7;
        c.beginPath(); c.moveTo(-SZ(2.6), -SZ(6)); c.lineTo(SZ(2.6), -SZ(6)); c.moveTo(0, -SZ(8)); c.lineTo(0, SZ(3)); c.stroke();
        for(let i = 0; i < 3; i++){
          c.fillStyle = 'rgba(255,220,140,' + (0.5 - i * 0.14) + ')';
          c.beginPath(); c.arc(-p.vx * 0.03 * (i + 1), -p.vy * 0.03 * (i + 1) + SZ(10), SZ(2.4), 0, TAU); c.fill();
        }
      }
      c.restore();
    }
    /* ---- 연환표도 ---- */
    for(const r of V41.shots.ricochet){
      const sx = SX(r.x), sy = SY(r.y);
      c.save(); c.translate(sx, sy); c.rotate(t * 18 + r.spin); c.globalCompositeOperation = 'lighter';
      drawGlow(0, 0, 28, '#5eead4', 0.55);
      c.fillStyle = '#d9fff6'; c.strokeStyle = '#5eead4'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -SZ(13)); c.lineTo(SZ(5), -SZ(3)); c.lineTo(SZ(13), 0); c.lineTo(SZ(4), SZ(4)); c.lineTo(0, SZ(13)); c.lineTo(-SZ(4), SZ(4)); c.lineTo(-SZ(13), 0); c.lineTo(-SZ(5), -SZ(3)); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }catch(e){}
}

try{
  const prevRender = window.render;
  window.render = function(){
    const r = prevRender.apply(this, arguments);
    // V6.0: dedicated ink renderer handles all V41 skill state.
    return r;
  };
}catch(e){}

/* ======================================================================
   10. 소환수 18종 전투 연출 업그레이드 (V4.1)
   ====================================================================== */
function v41SummonBack(x, y, p, t){
  if(!p) return;
  const w = (typeof WEAPONS !== 'undefined') ? WEAPONS[p.wid] : null;
  const col = (w && w.color) ? w.color : '#ffd166';
  const evo = !!p.evo;
  const sz = Math.max(50, Math.round((evo ? 128 : 108) * (ZOOM / 0.8)));
  const ph = p.spin || 0;
  const gy = y + sz * 0.36;
  const rr = sz * (evo ? 0.62 : 0.54);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, gy, 2, x, gy, rr);
  g.addColorStop(0, v41HexA(col, 0.5)); g.addColorStop(0.55, v41HexA(col, 0.2)); g.addColorStop(1, v41HexA(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, gy, rr, rr * 0.4, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 4 + ph);
  ctx.strokeStyle = 'rgba(255,240,200,.75)'; ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 5]); ctx.lineDashOffset = -(t * 26) % 22;
  ctx.beginPath(); ctx.ellipse(x, gy, rr * 0.82, rr * 0.32, 0, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  /* 궤도 영기 입자 */
  const n = evo ? 9 : 6;
  for(let i = 0; i < n; i++){
    const a = t * (1.7 + (i % 3) * 0.2) + i / n * TAU + ph;
    const rad = rr * (0.95 + 0.12 * Math.sin(t * 3 + i));
    const mx = x + Math.cos(a) * rad, my = gy - sz * 0.18 + Math.sin(a) * rad * 0.46;
    drawGlow(mx, my, evo ? 26 : 20, col, 0.55);
    ctx.globalAlpha = 0.85; ctx.fillStyle = i % 2 ? '#fff7e0' : col;
    ctx.beginPath(); ctx.arc(mx, my, evo ? 2.4 : 1.9, 0, TAU); ctx.fill();
  }
  ctx.restore();
  /* 선명한 실루엣을 위한 접지 그림자 */
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = 'rgba(4,4,8,.55)';
  ctx.beginPath(); ctx.ellipse(x, gy, sz * 0.26, sz * 0.08, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function v41SummonFront(x, y, p, t){
  if(!p) return;
  const w = (typeof WEAPONS !== 'undefined') ? WEAPONS[p.wid] : null;
  const col = (w && w.color) ? w.color : '#ffd166';
  const evo = !!p.evo;
  const sz = Math.max(50, Math.round((evo ? 128 : 108) * (ZOOM / 0.8)));
  const ph = p.spin || 0;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  /* 림라이트 광휘 */
  const halo = ctx.createRadialGradient(x, y - sz * 0.06, sz * 0.08, x, y - sz * 0.06, sz * 0.62);
  halo.addColorStop(0, v41HexA(col, 0)); halo.addColorStop(0.62, v41HexA(col, evo ? 0.26 : 0.16)); halo.addColorStop(1, v41HexA(col, 0));
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y - sz * 0.06, sz * 0.62, 0, TAU); ctx.fill();
  /* 눈·핵 반짝임 */
  const tw = 0.55 + 0.45 * Math.sin(t * 6.5 + ph * 2.3);
  const sx = x + Math.cos((p.angle || 0)) * sz * 0.1, sy = y - sz * 0.1;
  drawGlow(sx, sy, Math.round(sz * 0.3 * (0.75 + 0.3 * tw)), evo ? '#fff4c8' : '#ffffff', 0.4 * tw);
  ctx.globalAlpha = 0.85 * tw; ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 1.3;
  const sp = sz * 0.16 * (0.75 + 0.35 * tw);
  ctx.beginPath(); ctx.moveTo(sx - sp, sy); ctx.lineTo(sx + sp, sy); ctx.moveTo(sx, sy - sp); ctx.lineTo(sx, sy + sp); ctx.stroke();
  /* 떠오르는 영기 불티 */
  for(let i = 0; i < (evo ? 7 : 4); i++){
    const u = ((t * 0.55 + i * 0.23 + ph * 0.1) % 1);
    const px = x + Math.sin(i * 2.3 + t * 1.4 + ph) * sz * 0.34;
    const py = y + sz * 0.2 - u * sz * 0.72;
    ctx.globalAlpha = (1 - u) * 0.8; ctx.fillStyle = i % 2 ? col : '#fff3d0';
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 2) * 0.8, 0, TAU); ctx.fill();
  }
  if(evo){
    ctx.globalAlpha = 0.5 + 0.18 * Math.sin(t * 5 + ph);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.shadowColor = col; ctx.shadowBlur = 8;
    for(const sgn of [-1, 1]){
      ctx.beginPath(); ctx.arc(x, y - sz * 0.04, sz * 0.46, -0.6 + (sgn < 0 ? Math.PI - 0.3 : 0), 0.6 + (sgn < 0 ? Math.PI : 0)); ctx.stroke();
    }
  }
  ctx.restore();
}
try{
  const prevSummon = window.v34DrawSummon;
  window.v34DrawSummon = function(x, y, p, t){
    try{ v41SummonBack(x, y, p, t); }catch(e){}
    if(typeof prevSummon === 'function') prevSummon.apply(this, arguments);
    try{ v41SummonFront(x, y, p, t); }catch(e){}
  };
}catch(e){}

/* ======================================================================
   11. 병기점 · 만물상 — 6부위 × 12종 = 72종 무협 장비 + 전용 일러스트 아이콘
   ====================================================================== */
const V41_MOTIFS = {
  /* ---- 창·검·활 ---- */
  spear: '<path d="M7 42 36 13" stroke="#8a5a24" stroke-width="4.4" stroke-linecap="round"/><path d="M7 42 36 13" stroke="#f6da9a" stroke-width="1.5" stroke-linecap="round"/><path d="M36 3c5 1 9 4 10 8-4 1-8 2-10 6-3-3-3-8 0-14Z" fill="currentColor" stroke="#fff6da" stroke-width="1.5"/><path d="M38 6 44 8" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M13 30c-4 3-6 6-4 10 4 0 7-2 8-6" fill="none" stroke="#d6453d" stroke-width="2.2" stroke-linecap="round"/><path d="M20 26 24 30M26 20 30 24" stroke="#ffe9b0" stroke-width="1.3" stroke-linecap="round"/>',
  sword: '<path d="M24 3 28 10 28 31 24 35 20 31 20 10Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.5"/><path d="M24 5v28" stroke="#fff" stroke-width="1.2" opacity=".7"/><path d="M13 34h22l-2 4H15Z" fill="#f0cf86" stroke="#6d4b16" stroke-width="1.3"/><path d="M22 38h4v6h-4Z" fill="#7a2c25" stroke="#f0cf86" stroke-width="1"/><circle cx="24" cy="45" r="2" fill="#f0cf86"/><path d="M24 16 26 19 24 22 22 19Z" fill="#fff" opacity=".8"/>',
  bow: '<path d="M14 5c11 6 11 32 0 38" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/><path d="M14 5c11 6 11 32 0 38" fill="none" stroke="#fff3d8" stroke-width="1.2" opacity=".7"/><path d="M14 6 14 42" stroke="#e8dcc4" stroke-width="1.4"/><path d="M8 24 38 24" stroke="#b88540" stroke-width="3" stroke-linecap="round"/><path d="M35 24l8 0-4-4M35 24l8 0-4 4" fill="none" stroke="#fff3d8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 20l4 4-4 4" fill="none" stroke="#d6453d" stroke-width="1.8" stroke-linecap="round"/>',
  dragonSpear: '<path d="M6 43 31 18" stroke="#5e3a12" stroke-width="4.6" stroke-linecap="round"/><path d="M6 43 31 18" stroke="#ffd98c" stroke-width="1.5" stroke-linecap="round"/><path d="M29 3c7 0 12 4 14 9-5 0-9 2-12 7-4-4-5-10-2-16Z" fill="currentColor" stroke="#fff6da" stroke-width="1.6"/><path d="M31 7c4-2 8-2 11 2M30 12c4-1 7 0 10 3" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><circle cx="37" cy="8.5" r="1.5" fill="#fff"/><path d="M22 26c-5 0-9-3-12-2 3 3 5 6 4 10 3-2 7-3 10-3" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round"/><path d="M13 35l-5 8" stroke="#d6453d" stroke-width="2.4" stroke-linecap="round"/>',
  dragonBow: '<path d="M11 4c14 7 14 33 0 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M11 4c14 7 14 33 0 40" fill="none" stroke="#fff3d8" stroke-width="1.3" opacity=".75"/><path d="M11 5 11 43" stroke="#f0cf86" stroke-width="1.5"/><path d="M7 24h34" stroke="#b88540" stroke-width="3" stroke-linecap="round"/><path d="M38 24l7-4v8Z" fill="#ffd166" stroke="#fff3d8" stroke-width="1.4"/><path d="M11 8c5-3 8 0 9 3M11 40c5 3 8 0 9-3" fill="none" stroke="#ffd166" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="24" r="2.4" fill="#d6453d" stroke="#ffe9b0" stroke-width="1"/>',
  staff: '<path d="M10 41 38 7" stroke="#8a5a24" stroke-width="4.2" stroke-linecap="round"/><path d="M10 41 38 7" stroke="#f6da9a" stroke-width="1.4" stroke-linecap="round"/><circle cx="39" cy="6" r="5" fill="currentColor" stroke="#fff3d8" stroke-width="1.5"/><circle cx="39" cy="6" r="2" fill="#fff" opacity=".7"/><path d="M11 36c3 2 3 5 1 7M16 31c3 1 3 4 2 6" fill="none" stroke="#f0cf86" stroke-width="1.8" stroke-linecap="round"/><path d="M17 33l4 2-2 4" fill="none" stroke="#d6453d" stroke-width="2" stroke-linecap="round"/>',
  goldStaff: '<path d="M9 42 37 9" stroke="#6b4514" stroke-width="4.6" stroke-linecap="round"/><path d="M9 42 37 9" stroke="#ffe9a6" stroke-width="1.6" stroke-linecap="round"/><path d="M35 4c4-2 8-1 10 2-3 1-5 3-6 6-2-1-5-3-4-8Z" fill="#f8cf78" stroke="#fff6da" stroke-width="1.5"/><circle cx="36" cy="9" r="4" fill="currentColor" stroke="#fff3d8" stroke-width="1.5"/><circle cx="27" cy="20" r="2.6" fill="#f8cf78" stroke="#fff3d8" stroke-width="1.2"/><path d="M12 36l5 3M16 31l5 3" stroke="#f8cf78" stroke-width="1.8" stroke-linecap="round"/><path d="M14 40c-3 1-5 1-7-1" fill="none" stroke="#d6453d" stroke-width="2" stroke-linecap="round"/>',
  sabre: '<path d="M13 6c9 4 18 13 22 24 2 5 1 9-2 12-4-2-7-6-10-11C18 21 14 14 13 6Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.6"/><path d="M17 10c6 5 11 12 14 19" fill="none" stroke="#fff" stroke-width="1.5" opacity=".65" stroke-linecap="round"/><path d="M12 36l12 6-4 2-11-5Z" fill="#f0cf86" stroke="#6d4b16" stroke-width="1.3"/><path d="M7 40l4 2-3 3Z" fill="#7a2c25" stroke="#f0cf86" stroke-width="1"/><circle cx="11" cy="44" r="2.2" fill="none" stroke="#f0cf86" stroke-width="1.6"/>',
  greatSabre: '<path d="M8 4c11 5 22 16 27 29 2 5 1 9-2 12-5-3-9-8-12-14C15 20 10 12 8 4Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.8"/><path d="M12 8c8 6 16 16 20 26" fill="none" stroke="#fff" stroke-width="1.6" opacity=".65" stroke-linecap="round"/><path d="M17 14c2 2 3 4 4 6" stroke="#d6453d" stroke-width="2" stroke-linecap="round"/><path d="M10 38l15 6-5 3-13-6Z" fill="#f8cf78" stroke="#6d4b16" stroke-width="1.4"/><circle cx="8" cy="42" r="2.6" fill="none" stroke="#f8cf78" stroke-width="1.8"/><path d="M33 5l6-2-3 6" fill="none" stroke="#ffd166" stroke-width="2" stroke-linecap="round"/>',
  twin: '<path d="M9 8 33 38" stroke="#c8d4dc" stroke-width="4" stroke-linecap="round"/><path d="M9 8 33 38" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/><path d="M38 6 14 36" stroke="#c8d4dc" stroke-width="4" stroke-linecap="round"/><path d="M38 6 14 36" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/><path d="M34 32l6 8-2 1-7-7ZM12 32l-6 8 2 1 7-7Z" fill="#f0cf86" stroke="#6d4b16" stroke-width="1.2"/><path d="M21 44l3 2 3-2M21 18l3 2 3-2" fill="none" stroke="#d6453d" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="24" r="3" fill="currentColor" stroke="#fff3d8" stroke-width="1.2"/>',
  fan: '<path d="M24 40 6 18c5-9 31-9 36 0Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.7"/><path d="M24 40 12 15M24 40 18 12M24 40 24 10M24 40 30 12M24 40 36 15" stroke="#ffe9b0" stroke-width="1.5" opacity=".8"/><path d="M6 18c5-9 31-9 36 0" fill="none" stroke="#f0cf86" stroke-width="2.4"/><circle cx="24" cy="40" r="3.4" fill="#f0cf86" stroke="#6d4b16" stroke-width="1.2"/><path d="M24 43c-2 3-1 4 2 5" fill="none" stroke="#d6453d" stroke-width="2" stroke-linecap="round"/><path d="M19 26l5 6 5-6" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>',
  dart: '<g transform="rotate(-30 24 24)"><path d="M24 3 29 20 24 28 19 20Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.5"/><path d="M24 28v14" stroke="#f0cf86" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="44" r="2.4" fill="#d6453d" stroke="#ffe9b0" stroke-width="1"/></g><g transform="rotate(30 24 24)"><path d="M24 3 29 20 24 28 19 20Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.5" opacity=".9"/><path d="M24 28v14" stroke="#f0cf86" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="44" r="2.4" fill="#d6453d" stroke="#ffe9b0" stroke-width="1"/></g><path d="M24 6 27 18 24 23 21 18Z" fill="#fff3d8"/><circle cx="24" cy="36" r="2" fill="#fff"/>',
  /* ---- 방어구 ---- */
  robe: '<path d="M15 6 24 11 33 6 41 14 37 22 34 20 36 42 12 42 14 20 11 22 7 14Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M19 7 24 19 29 7M24 19v23" fill="none" stroke="#fff2cf" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><path d="M14 30h20" stroke="#f0cf86" stroke-width="3.4"/><circle cx="24" cy="30" r="2.6" fill="#d6453d" stroke="#ffe9b0" stroke-width="1"/>',
  darkRobe: '<path d="M15 6 24 11 33 6 41 14 37 22 34 20 36 42 12 42 14 20 11 22 7 14Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.7"/><path d="M19 7 24 19 29 7M24 19v23" fill="none" stroke="#ffe9b0" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><path d="M13 26c4 3 8 3 11 0M24 26c3 3 8 3 11 0M14 35c4 3 7 3 10 0M24 35c3 3 6 3 10 0" fill="none" stroke="#f0cf86" stroke-width="1.5" opacity=".8"/><path d="M14 30h20" stroke="#8fd8ff" stroke-width="2.4"/><circle cx="24" cy="30" r="2.4" fill="#5eead4" stroke="#fff3d8" stroke-width="1"/>',
  silkRobe: '<path d="M14 5 24 11 34 5 42 13 38 22 35 20 37 43 11 43 13 20 10 22 6 13Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M18 6 24 20 30 6M24 20v23" fill="none" stroke="#fff2cf" stroke-width="1.6" stroke-linecap="round"/><path d="M12 37c4-3 8-3 12 0s8 3 12 0M12 41c4-3 8-3 12 0s8 3 12 0" fill="none" stroke="#f0cf86" stroke-width="1.8" opacity=".9"/><path d="M24 24l3 4-3 4-3-4Z" fill="#7cc4ff" stroke="#fff" stroke-width="1"/>',
  monkRobe: '<path d="M24 4 36 8 42 20 35 26 34 42 14 42 13 26 6 20 12 8Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M8 20 40 32M40 20 8 32" stroke="#f0cf86" stroke-width="2.2" opacity=".9"/><path d="M24 4v38" stroke="#d6453d" stroke-width="2.4"/><circle cx="24" cy="24" r="5" fill="none" stroke="#f0cf86" stroke-width="2"/><circle cx="24" cy="24" r="2" fill="#f0cf86"/>',
  lightArmor: '<path d="M24 5 38 10 39 22 34 24 33 40 24 44 15 40 14 24 9 22 10 10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M18 8 24 17 30 8M24 17v24M14 24h20M16 32h16" fill="none" stroke="#fff2cf" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><path d="M20 36h8" stroke="#f0cf86" stroke-width="2.6"/><circle cx="24" cy="22" r="2.4" fill="#f0cf86"/>',
  scaleArmor: '<path d="M24 4 39 10 40 24 34 26 32 41 24 45 16 41 14 26 8 24 9 10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M14 16c3 2 7 2 10 0s7-2 10 0M13 24c4 2 7 2 11 0s7-2 11 0M15 32c3 2 6 2 9 0s6-2 9 0M18 39c2 1 4 1 6 0s4-1 6 0" fill="none" stroke="#fff2cf" stroke-width="1.5" opacity=".8"/><path d="M24 8v34" stroke="#f0cf86" stroke-width="1.6" opacity=".7"/>',
  goldChain: '<path d="M24 4 39 10 40 24 34 26 32 41 24 45 16 41 14 26 8 24 9 10Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.8"/><path d="M15 14 24 19 33 14M15 22 24 27 33 22M15 30 24 35 33 30M17 38 24 42 31 38" fill="none" stroke="#fff3c4" stroke-width="2" opacity=".8"/><circle cx="24" cy="24" r="4" fill="#d6453d" stroke="#ffe9b0" stroke-width="1.4"/><circle cx="23" cy="23" r="1.2" fill="#fff" opacity=".8"/>',
  goldPlate: '<path d="M24 4 40 10 41 25 35 27 33 42 24 46 15 42 13 27 7 25 8 10Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.9"/><path d="M24 8 34 13 34 24 29 29 24 32 19 29 14 24 14 13Z" fill="none" stroke="#fff7d9" stroke-width="1.8"/><path d="M24 12 28 20 24 28 20 20Z" fill="#fff3c4" stroke="#fff" stroke-width="1.2"/><path d="M20 37h8M22 41h4" stroke="#fff3c4" stroke-width="2" stroke-linecap="round"/>',
  flameRobe: '<path d="M15 6 24 11 33 6 41 14 37 22 34 20 36 42 12 42 14 20 11 22 7 14Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M19 7 24 19 29 7M24 19v20" fill="none" stroke="#ffe9b0" stroke-width="1.6" stroke-linecap="round"/><path d="M12 42c3-5 6-3 8-7 2 4 3 4 4 1 1 4 3 4 5 0 2 4 5 2 7 6Z" fill="#ff6b35" opacity=".85"/><path d="M15 34c2-3 4-2 5-5 2 3 3 3 4 0 2 3 3 3 5 0 2 3 3 2 5 4" fill="none" stroke="#ffd166" stroke-width="1.8" stroke-linecap="round"/>',
  turtleArmor: '<path d="M24 5c10 0 16 6 16 15 0 10-6 21-16 24-10-3-16-14-16-24C8 11 14 5 24 5Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M24 7v34M10 18h28M9 28h30M16 12l8 6 8-6M15 38l9-10 9 10" fill="none" stroke="#fff2cf" stroke-width="1.5" opacity=".8"/><path d="M24 14 31 24 24 34 17 24Z" fill="none" stroke="#f0cf86" stroke-width="2"/><circle cx="24" cy="24" r="2.6" fill="#2dd4bf" stroke="#fff" stroke-width="1"/>',
  vajraArmor: '<path d="M24 4 40 10 41 25 35 27 33 42 24 46 15 42 13 27 7 25 8 10Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.9"/><path d="M24 9v32M12 20h24M14 31h20" stroke="#fff7d9" stroke-width="1.8" opacity=".85"/><path d="M24 12l4 8-4 9-4-9Z" fill="#fff7d9" stroke="#fff" stroke-width="1.2"/><path d="M8 8l4 4M40 8l-4 4M8 42l4-4M40 42l-4-4" stroke="#fff3c4" stroke-width="2" stroke-linecap="round"/>',
  celestialRobe: '<path d="M15 6 24 11 33 6 41 14 37 22 34 20 36 42 12 42 14 20 11 22 7 14Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M19 7 24 19 29 7M24 19v23" fill="none" stroke="#fff2cf" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="18" r="11" fill="none" stroke="#f0cf86" stroke-width="1.6" stroke-dasharray="2.4 2.6" opacity=".85"/><path d="M14 31c4-2 6-2 10 0s6 2 10 0M13 37c4-2 7-2 11 0s7 2 11 0" fill="none" stroke="#f0cf86" stroke-width="1.8"/><path d="M24 26l3 4-3 4-3-4Z" fill="#c79bff" stroke="#fff" stroke-width="1"/>',
  /* ---- 심법서 ---- */
  scroll: '<path d="M10 8h26a3 3 0 0 1 3 3v4H13a3 3 0 0 1-3-3Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M12 15h28v23H12Z" fill="#f4e8cf" stroke="#100b0e" stroke-width="1.7"/><path d="M16 20h18M16 25h14M16 30h18" stroke="#7a4b2a" stroke-width="1.6" stroke-linecap="round"/><rect x="31" y="27" width="6" height="8" fill="#d6453d" stroke="#8a1c1c" stroke-width="1"/><path d="M10 38h28a3 3 0 0 0 3-3v-4H13a3 3 0 0 0-3 3Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><circle cx="38" cy="38" r="2" fill="#f0cf86"/>',
  book: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#f0cf86" stroke-width="3.4"/><path d="M16 12h16M16 17h13M16 22h16M16 27h10" stroke="#fff2cf" stroke-width="1.5" stroke-linecap="round" opacity=".82"/><path d="M32 7v10l-3-2-3 2V7" fill="#d6453d" stroke="#ffe0c8" stroke-width="1.2"/><path d="M18 33h10" stroke="#f0cf86" stroke-width="2"/>',
  scroll2: '<path d="M24 5c8 0 14 5 14 12v18c0 4-3 6-6 7H16c-3-1-6-3-6-7V17C10 10 16 5 24 5Z" fill="currentColor" stroke="#100b0e" stroke-width="1.7"/><path d="M18 16h12M18 21h12M18 26h8M18 31h10" stroke="#fff2cf" stroke-width="1.6" stroke-linecap="round"/><path d="M24 5v27" stroke="#f0cf86" stroke-width="1.6" opacity=".7"/><circle cx="24" cy="38" r="3" fill="#f0cf86" stroke="#fff" stroke-width="1"/>',
  jadeSlip: '<g stroke="#100b0e" stroke-width="1.4"><rect x="9" y="9" width="8" height="30" rx="2" fill="currentColor"/><rect x="20" y="6" width="8" height="33" rx="2" fill="currentColor"/><rect x="31" y="9" width="8" height="30" rx="2" fill="currentColor"/></g><path d="M13 14v10M24 11v14M35 14v10" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".75"/><path d="M7 18h34M7 32h34" stroke="#f0cf86" stroke-width="1.8" stroke-linecap="round"/>',
  bookPurple: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#e9d5ff" stroke-width="3.4"/><path d="M16 14c4 3 4 6 8 6M16 22c5-1 7-4 12-4M16 30c4-2 8-1 12-4" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><circle cx="32" cy="32" r="5" fill="none" stroke="#e9d5ff" stroke-width="1.6"/><path d="M32 29v6M29 32h6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
  iceBook: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#e0f7ff" stroke-width="3.4"/><g stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"><path d="M24 14v18M16 18l16 10M32 18 16 28"/></g><circle cx="24" cy="23" r="2.4" fill="#fff"/>',
  flameBook: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#ffd166" stroke-width="3.4"/><path d="M23 12c4 5 2 8 5 10 2 1 4 4 3 8-1 4-4 6-8 6s-8-3-7-8c1-3 2-5 4-7 1 2 1 3 3 4 0-4-1-8 0-13Z" fill="#ff6b35" stroke="#fff3d0" stroke-width="1.3"/><path d="M23 26c2 2 3 4 1 7-2-1-3-3-1-7Z" fill="#ffe9a6"/>',
  taijiBook: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#f0cf86" stroke-width="3.4"/><circle cx="24" cy="24" r="10" fill="#f4ead4" stroke="#f0cf86" stroke-width="1.6"/><path d="M24 14a10 10 0 0 1 0 20 5 5 0 0 1 0-10 5 5 0 0 0 0-10Z" fill="#161419"/><circle cx="24" cy="19" r="1.8" fill="#161419"/><circle cx="24" cy="29" r="1.8" fill="#f4ead4"/>',
  swordBook: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#f0cf86" stroke-width="3.4"/><path d="M20 34 31 15" stroke="#fff3d8" stroke-width="2.8" stroke-linecap="round"/><path d="M30 12l4 2-2 4" fill="#f0cf86"/><path d="M17 30l8 5" stroke="#d6453d" stroke-width="2.4" stroke-linecap="round"/>',
  heavenBook: '<path d="M7 10c6-2 11-1 17 4 6-5 11-6 17-4v26c-6-2-11-1-17 4-6-5-11-6-17-4Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M24 14v26M12 15c3-1 6 0 8 2M12 21c3-1 6 0 8 2M12 27c3-1 6 0 8 2M36 15c-3-1-6 0-8 2M36 21c-3-1-6 0-8 2M36 27c-3-1-6 0-8 2" fill="none" stroke="#fff7d9" stroke-width="1.4" stroke-linecap="round"/><path d="M24 2l2 5-2 5-2-5Z" fill="#ffd166" stroke="#fff" stroke-width="1"/>',
  dragonBook: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#5eead4" stroke-width="3.4"/><path d="M16 30c6 2 10 0 12-5 2-4 1-8-2-10-3-1-5 1-5 3 0 2 2 3 4 2" fill="none" stroke="#d9fff6" stroke-width="2.6" stroke-linecap="round"/><circle cx="30" cy="18" r="1.6" fill="#ffd166"/>',
  goldBook: '<path d="M10 7h22a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H10Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 7v38" stroke="#f8cf78" stroke-width="3.4"/><path d="M24 12 34 24 24 36 14 24Z" fill="none" stroke="#fff3c4" stroke-width="2"/><path d="M24 17 29 24 24 31 19 24Z" fill="#f8cf78" stroke="#fff" stroke-width="1.2"/><circle cx="24" cy="24" r="2" fill="#fff"/>',
  /* ---- 장신구 ---- */
  jadePendant: '<circle cx="24" cy="22" r="13" fill="currentColor" stroke="#fff2cf" stroke-width="1.8"/><circle cx="24" cy="22" r="8" fill="none" stroke="#fff" stroke-width="1.2" opacity=".65"/><circle cx="24" cy="22" r="2.6" fill="#0e3b2f"/><path d="M24 35v5" stroke="#d6453d" stroke-width="2.6" stroke-linecap="round"/><path d="M24 40c-2 2-2 4 0 5 2-1 2-3 0-5Z" fill="#d6453d"/><path d="M14 5c4 3 16 3 20 0" fill="none" stroke="#f0cf86" stroke-width="2" stroke-linecap="round"/>',
  whiteJade: '<path d="M24 6c8 0 13 5 13 12s-5 14-13 20c-8-6-13-13-13-20S16 6 24 6Z" fill="currentColor" stroke="#fff" stroke-width="1.9"/><path d="M24 11c4 2 7 6 7 11s-3 9-7 12c-4-3-7-7-7-12s3-9 7-11Z" fill="none" stroke="#fff" stroke-width="1.3" opacity=".8"/><path d="M24 40v4" stroke="#f0cf86" stroke-width="2.4"/><circle cx="24" cy="21" r="3" fill="#cbd5e1" stroke="#fff" stroke-width="1"/>',
  dragonJade: '<path d="M24 6c9 2 15 9 13 18-2 8-8 15-13 20-5-5-11-12-13-20C9 15 15 8 24 6Z" fill="currentColor" stroke="#fff2cf" stroke-width="1.8"/><path d="M17 28c6 3 11 1 13-4 1-4-1-8-4-9-3-1-5 1-4 3 1 2 3 2 4 1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="18" r="1.6" fill="#ffd166"/><path d="M24 44v3" stroke="#d6453d" stroke-width="2.4" stroke-linecap="round"/>',
  taijiPlaque: '<circle cx="24" cy="24" r="16" fill="#f4ead4" stroke="#f0cf86" stroke-width="2.2"/><path d="M24 8a16 16 0 0 1 0 32 8 8 0 0 1 0-16 8 8 0 0 0 0-16Z" fill="#161419"/><circle cx="24" cy="16" r="2.6" fill="#161419"/><circle cx="24" cy="32" r="2.6" fill="#f4ead4"/><path d="M11 4c5 2 9 4 13 0 4 4 8 2 13 0" fill="none" stroke="#d6453d" stroke-width="2" stroke-linecap="round"/>',
  beads: '<circle cx="24" cy="24" r="15" fill="none" stroke="#7a4b2a" stroke-width="1.4"/><g fill="currentColor" stroke="#100b0e" stroke-width="1.2"><circle cx="24" cy="9" r="3.4"/><circle cx="36" cy="17" r="3.4"/><circle cx="36" cy="31" r="3.4"/><circle cx="24" cy="39" r="3.4"/><circle cx="12" cy="31" r="3.4"/><circle cx="12" cy="17" r="3.4"/></g><circle cx="24" cy="24" r="4.4" fill="#d6453d" stroke="#ffe9b0" stroke-width="1.2"/><path d="M24 28v8" stroke="#f0cf86" stroke-width="2" stroke-linecap="round"/>',
  woodBeads: '<circle cx="24" cy="24" r="15" fill="none" stroke="#3b1e12" stroke-width="1.4"/><g fill="currentColor" stroke="#1a0f0a" stroke-width="1.2"><circle cx="24" cy="9" r="3.6"/><circle cx="36" cy="17" r="3.6"/><circle cx="36" cy="31" r="3.6"/><circle cx="24" cy="39" r="3.6"/><circle cx="12" cy="31" r="3.6"/><circle cx="12" cy="17" r="3.6"/></g><path d="M20 20c2-2 6-2 8 0M18 28c4 2 8 2 12 0M22 12c1 4 1 6 0 10M30 34c-2 2-5 3-8 2" fill="none" stroke="#d6a05a" stroke-width="1.3" opacity=".7"/><circle cx="24" cy="24" r="4.2" fill="#f0cf86" stroke="#6d4b16" stroke-width="1.2"/>',
  ring: '<circle cx="24" cy="28" r="12" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="28" r="12" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/><path d="M24 7 30 15 24 20 18 15Z" fill="#5eead4" stroke="#fff" stroke-width="1.5"/><path d="M21 13 24 16 27 13" fill="none" stroke="#fff" stroke-width="1.1"/>',
  bloodRing: '<circle cx="24" cy="29" r="12" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="29" r="12" fill="none" stroke="#ffe0e4" stroke-width="1.2" opacity=".6"/><path d="M24 6c4 4 6 7 6 10 0 4-3 6-6 6s-6-2-6-6c0-3 2-6 6-10Z" fill="#e11d48" stroke="#ffe0e4" stroke-width="1.5"/><path d="M21 16c1-2 2-3 3-5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>',
  necklace: '<path d="M10 6c2 12 8 20 14 24 6-4 12-12 14-24" fill="none" stroke="#f0cf86" stroke-width="2.6" stroke-linecap="round"/><path d="M24 30 31 36 24 44 17 36Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.6"/><path d="M24 33v8M21 36h6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><circle cx="24" cy="30" r="2.2" fill="#f0cf86"/>',
  goldSeal: '<rect x="11" y="20" width="26" height="20" rx="3" fill="currentColor" stroke="#6d4b16" stroke-width="1.8"/><rect x="15" y="24" width="18" height="12" fill="none" stroke="#fff3c4" stroke-width="1.4" opacity=".8"/><path d="M16 20c0-6 4-8 8-8s8 2 8 8" fill="none" stroke="#ffe9a6" stroke-width="4" stroke-linecap="round"/><path d="M22 25h4v6h-4Z" fill="#d6453d"/><path d="M24 28v-2M22 31h4" stroke="#ffe9a6" stroke-width="1.2"/>',
  dragonSeal: '<rect x="9" y="20" width="30" height="22" rx="3" fill="currentColor" stroke="#fff3d8" stroke-width="1.9"/><path d="M15 27h18M15 32h18M15 37h10" stroke="#fff3c4" stroke-width="1.6" stroke-linecap="round"/><path d="M14 20c0-8 5-12 10-12s10 4 10 12" fill="none" stroke="#ffd166" stroke-width="4.4" stroke-linecap="round"/><circle cx="24" cy="10" r="3" fill="#d6453d" stroke="#ffe9b0" stroke-width="1.2"/><path d="M8 44c5-2 27-2 32 0" stroke="#ffe9a6" stroke-width="2" fill="none" stroke-linecap="round"/>',
  spiritOrb: '<circle cx="24" cy="24" r="14" fill="currentColor" stroke="#fff2cf" stroke-width="1.8"/><circle cx="24" cy="24" r="9" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/><path d="M18 23c2-5 8-7 12-4-1 5-4 8-9 8-2 0-4-1-3-4Z" fill="#fff" opacity=".45"/><circle cx="21" cy="19" r="2.2" fill="#fff"/><ellipse cx="24" cy="24" rx="20" ry="6.5" fill="none" stroke="#f0cf86" stroke-width="1.5" transform="rotate(-22 24 24)"/>',
  /* ---- 신발 ---- */
  legwraps: '<path d="M13 7h9c3 0 4 2 4 6v22c0 3-2 4-4 4h-9c-2 0-3-2-3-4V13c0-3 1-6 3-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M12 14h14M12 20h14M12 26h14M12 32h14" stroke="#fff2cf" stroke-width="1.6" opacity=".8"/><path d="M27 17h7c2 0 3 2 3 5v13c0 2-1 3-3 3h-9c-2 0-3-1-3-3V24c0-4 2-7 5-7Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M26 37h12" stroke="#f0cf86" stroke-width="2.2"/>',
  sandals: '<path d="M9 30c6-3 12-3 16-1 4-2 10-2 14 1l-2 10H11Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M12 24c4-1 8-1 11 0M25 24c3-1 7-1 11 0" fill="none" stroke="#f0cf86" stroke-width="2.4" stroke-linecap="round"/><path d="M18 24v14M30 24v14" stroke="#d6a05a" stroke-width="2"/><path d="M14 19c3 3 7 3 9 0M27 19c2 3 6 3 8 0" fill="none" stroke="#fff2cf" stroke-width="1.5" stroke-linecap="round"/>',
  clothBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-6 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 34h26" stroke="#f0cf86" stroke-width="2.4" stroke-linecap="round"/><path d="M13 12c3-3 7-2 8 1M12 19c3-3 8-3 10 0" fill="none" stroke="#fff2cf" stroke-width="1.5" stroke-linecap="round" opacity=".85"/><path d="M26 26c4-3 8-3 11 0" fill="none" stroke="#f0cf86" stroke-width="1.8"/>',
  snowBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-6 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 34h26" stroke="#e0f7ff" stroke-width="2.4" stroke-linecap="round"/><g stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"><path d="M16 13v10M11 18h10M12 14l8 8M20 14l-8 8"/></g><path d="M27 29c4-2 7-2 10 0" fill="none" stroke="#bae6fd" stroke-width="1.8"/>',
  windBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-6 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M10 34h26" stroke="#f0cf86" stroke-width="2.4" stroke-linecap="round"/><path d="M4 18c4-2 8-2 11 0M6 25c4-2 7-2 10 0M30 12c4 1 6 4 7 8M32 8c4 2 7 5 8 10" fill="none" stroke="#7ef0d4" stroke-width="2" stroke-linecap="round"/><path d="M25 28c4-3 8-3 12 0" fill="none" stroke="#7ef0d4" stroke-width="1.8"/>',
  cloudBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-6 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M12 22c3-4 7-4 9 0 2-4 6-4 8 0" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/><path d="M8 36c4-3 8-3 14-1 4 1 8 1 14-2" fill="none" stroke="#bae6fd" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="12" r="2" fill="#fff" opacity=".7"/>',
  waveBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-10 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M6 26c4-4 9-4 13 0 4 4 9 4 14 0M6 33c4-4 9-4 13 0 4 4 9 4 14 0" fill="none" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round"/><path d="M10 36h26" stroke="#bae6fd" stroke-width="2.4" stroke-linecap="round"/>',
  dashBoots: '<path d="M12 4c5 1 8 3 8 8v9l11 3c4 1 6 4 5 8v4H10c-3 0-5-2-5-5V11c0-4 2-7 7-7Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M2 16h10M3 23h11M4 30h9" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/><path d="M24 20l7 10-7 10-7-10Z" fill="none" stroke="#fbbf24" stroke-width="1.8"/><path d="M30 14l3 3M34 10l3 3" stroke="#ffe9b0" stroke-width="1.8" stroke-linecap="round"/>',
  flameBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-6 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M6 36c3-5 6-3 8-7 2 4 3 4 4 1 1 4 3 4 5 0 2 4 5 2 7 6Z" fill="#ff6b35" opacity=".9"/><path d="M14 10c3 4 1 6 4 8" fill="none" stroke="#ffd166" stroke-width="2" stroke-linecap="round"/><circle cx="35" cy="10" r="3" fill="#ffd166" opacity=".8"/>',
  thunderBoots: '<path d="M11 6c5 0 8 2 8 7v10l12 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-6 6-6Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M29 4 18 20h7l-3 12 12-17h-7l4-11Z" fill="#fde047" stroke="#fff8d8" stroke-width="1.4"/><path d="M8 36h28" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/><path d="M10 14l6 3M9 21l6 3" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>',
  skyBoots: '<path d="M12 5c5 0 8 3 8 8v9l11 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-7 7-7Z" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M8 38c5-3 10-3 16-1 4 1 8 1 14-2" fill="none" stroke="#f0cf86" stroke-width="2.4" stroke-linecap="round"/><path d="M26 14c4-3 8-3 12 0M28 10c4-3 8-3 12 0M30 6c3-2 6-2 9 0" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" opacity=".9"/><path d="M13 14c4-2 7-1 9 1" stroke="#fff2cf" stroke-width="1.6" fill="none"/>',
  voidBoots: '<path d="M12 5c5 0 8 3 8 8v9l11 3c4 1 6 4 5 8v3H10c-3 0-5-2-5-5V12c0-4 2-7 7-7Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.8"/><circle cx="22" cy="20" r="9" fill="none" stroke="#c79bff" stroke-width="1.8" stroke-dasharray="2.4 2.6"/><circle cx="22" cy="20" r="4" fill="#c79bff" opacity=".8"/><path d="M8 36h28" stroke="#e9d5ff" stroke-width="2.4" stroke-linecap="round"/><path d="M34 8l2 4-2 4-2-4Z" fill="#fff" opacity=".85"/>',
  /* ---- 영물 ---- */
  orb: '<circle cx="24" cy="24" r="13" fill="currentColor" stroke="#fff2cf" stroke-width="1.8"/><path d="M17 22c2-5 8-7 12-4-1 5-4 8-9 8-2 0-4-1-3-4Z" fill="#fff" opacity=".45"/><circle cx="20" cy="18" r="2.2" fill="#fff"/><ellipse cx="24" cy="24" rx="19" ry="6.5" fill="none" stroke="#f0cf86" stroke-width="1.6" transform="rotate(-22 24 24)"/>',
  stoneToken: '<rect x="12" y="8" width="24" height="32" rx="4" fill="currentColor" stroke="#100b0e" stroke-width="1.8"/><path d="M18 15h12M18 21h12M18 27h8M24 12v24" stroke="#fff2cf" stroke-width="1.5" stroke-linecap="round" opacity=".85"/><circle cx="24" cy="35" r="2.4" fill="#f0cf86"/>',
  jadeToken: '<path d="M24 5 38 11v13c0 9-7 16-14 20-7-4-14-11-14-20V11Z" fill="currentColor" stroke="#fff2cf" stroke-width="1.8"/><path d="M24 11 33 15v9c0 6-5 11-9 14-4-3-9-8-9-14v-9Z" fill="none" stroke="#fff" stroke-width="1.3" opacity=".7"/><path d="M24 17l5 7-5 7-5-7Z" fill="#0e5c47" stroke="#fff" stroke-width="1.2"/>',
  nightPearl: '<circle cx="24" cy="24" r="13" fill="#14142a" stroke="#c7d2fe" stroke-width="1.8"/><path d="M30 14a11 11 0 1 0 2 14 9 9 0 0 1-2-14Z" fill="#c7d2fe" opacity=".85"/><circle cx="20" cy="18" r="2" fill="#fff"/><ellipse cx="24" cy="24" rx="19" ry="6.5" fill="none" stroke="#c7d2fe" stroke-width="1.4" transform="rotate(-22 24 24)" opacity=".8"/>',
  gourd: '<path d="M24 6c3 0 4 3 4 6 0 2-1 4-2 5 5 3 8 8 8 14 0 6-4 11-10 11S14 37 14 31c0-6 3-11 8-14-1-1-2-3-2-5 0-3 1-6 4-6Z" fill="currentColor" stroke="#fff2cf" stroke-width="1.9"/><path d="M19 21c-3 2-4 6-4 10 0 4 2 7 5 9" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".65"/><path d="M18 12h12" stroke="#d6453d" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="12" r="2" fill="#f0cf86"/>',
  tigerToken: '<path d="M24 6c9 0 15 6 15 14 0 9-7 18-15 22C16 38 9 29 9 20 9 12 15 6 24 6Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.8"/><path d="M15 14 20 9l4 3 4-3 5 5-3 6h-12Z" fill="#fff7e0" opacity=".85"/><path d="M18 19c2-1 4-1 5 0M25 19c2-1 4-1 5 0" fill="none" stroke="#1b1418" stroke-width="1.8" stroke-linecap="round"/><path d="M24 23v3l-3 2h6l-3-2M17 30l7 4 7-4M20 12l3 3M28 12l-3 3" fill="none" stroke="#1b1418" stroke-width="1.5" stroke-linecap="round"/>',
  dragonPearl: '<circle cx="24" cy="24" r="13" fill="currentColor" stroke="#fff3d8" stroke-width="1.9"/><path d="M18 21c2-4 7-6 11-4-1 4-4 7-8 7-2 0-4-1-3-3Z" fill="#fff" opacity=".5"/><path d="M24 8c4-4 10-4 13 0-4 0-6 2-7 5M24 40c-4 4-10 4-13 0 4 0 6-2 7-5" fill="none" stroke="#ffd166" stroke-width="2.2" stroke-linecap="round"/><circle cx="36" cy="9" r="2" fill="#fff" opacity=".85"/><ellipse cx="24" cy="24" rx="20" ry="6.5" fill="none" stroke="#f8cf78" stroke-width="1.6" transform="rotate(-22 24 24)"/>',
  goldDragonPearl: '<circle cx="24" cy="24" r="14" fill="currentColor" stroke="#fff7d9" stroke-width="2"/><path d="M16 22c3-6 10-8 15-5-1 6-6 10-11 10-3 0-5-2-4-5Z" fill="#fff" opacity=".55"/><path d="M24 6c6-4 13-2 16 3-4-1-8 0-10 4M24 42c-6 4-13 2-16-3 4 1 8 0 10-4M8 24c-4-6-2-13 3-16-1 4 0 8 4 10M40 24c4-6 2-13-3-16 1 4 0 8-4 10" fill="none" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="10" r="2.4" fill="#fff"/><circle cx="13" cy="38" r="2" fill="#fff" opacity=".8"/>',
  ancientOrb: '<circle cx="24" cy="24" r="14" fill="currentColor" stroke="#fff3d8" stroke-width="2"/><circle cx="24" cy="24" r="9" fill="none" stroke="#ffe9b0" stroke-width="1.6" stroke-dasharray="2.4 2.8"/><path d="M24 14 28 21 24 28 20 21Z" fill="#fff7d9" stroke="#fff" stroke-width="1.2"/><ellipse cx="24" cy="24" rx="21" ry="7" fill="none" stroke="#f8cf78" stroke-width="1.8" transform="rotate(-22 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="7" fill="none" stroke="#f8cf78" stroke-width="1.4" transform="rotate(28 24 24)" opacity=".7"/>',
  flameFeather: '<path d="M8 42C12 26 20 14 38 6c-2 12-6 22-16 29-4 3-9 5-14 7Z" fill="currentColor" stroke="#fff0d0" stroke-width="1.8"/><path d="M12 38c6-10 14-20 24-28M18 28c-2-4-4-6-8-6M26 18c0-4 1-7 3-10" fill="none" stroke="#ffe9a6" stroke-width="1.8" stroke-linecap="round"/><circle cx="34" cy="10" r="2.4" fill="#fff" opacity=".85"/>',
  turtleToken: '<path d="M10 26C10 14 16 6 24 6s14 8 14 20c0 8-6 14-14 16-8-2-14-8-14-16Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.8"/><path d="M24 9v29M13 22h22M12 30h24M18 14l6 5 6-5M17 36l7-8 7 8" fill="none" stroke="#fff7d9" stroke-width="1.5" opacity=".85"/><path d="M5 22c4-6 7-5 9 1-3 4-6 4-9-1ZM43 22c-4-6-7-5-9 1 3 4 6 4 9-1Z" fill="currentColor" stroke="#fff3d8" stroke-width="1.4"/><circle cx="24" cy="24" r="2.6" fill="#2dd4bf" stroke="#fff" stroke-width="1"/>',
  chaosJade: '<path d="M24 5c7 6 12 11 12 19 0 9-6 16-12 19-6-3-12-10-12-19 0-8 5-13 12-19Z" fill="currentColor" stroke="#fff2cf" stroke-width="1.9"/><circle cx="24" cy="23" r="6" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="2.4 2.4"/><path d="M24 17v12M18 23h12" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="23" r="2" fill="#fff"/>'
};
function v41MotifSVG(key){
  let body = V41_MOTIFS[key];
  if(!body && typeof V33_ICONS !== 'undefined') body = V33_ICONS[key];
  if(!body) body = (typeof V33_ICONS !== 'undefined' && V33_ICONS.sword) || '';
  return body;
}
function v41ItemIcon(slot, ti, vi, color){
  const db = V41_ITEM_DB[slot]; const row = db && db.tiers[ti]; const it = row && row[vi];
  const key = it ? it.k : 'sword';
  const c = color || '#c8a45d';
  const body = v41MotifSVG(key);
  let pips = '';
  const n = Math.max(1, Math.min(4, (ti | 0) + 1));
  for(let i = 0; i < n; i++) pips += '<circle cx="' + (11 + i * 4.2) + '" cy="45.5" r="1.6" fill="' + c + '" stroke="#140d0f" stroke-width=".55"/>';
  return '<svg class="v41itemIcon" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:' + c + '">' + body + pips + '</svg>';
}

/* ---- 72종 무협 장비 도감 ---- */
const V41_ITEM_DB = [
  { slot:0, label:'무기', tiers:[
    [ { n:'청강창', k:'spear', lore:'강호 초출의 협객이 처음 쥐는 푸른 강철 창. 가볍지만 한 번 찌르면 물러섬이 없다.' },
      { n:'연강검', k:'sword', lore:'강철을 백 번 담금질한 정직한 검. 검격이 곧고 흔들림이 없다.' },
      { n:'단궁', k:'bow', lore:'산양 뿔과 뽕나무로 만든 단궁. 멀리서도 정확히 심장을 노린다.' } ],
    [ { n:'유성봉', k:'staff', lore:'별똥별의 궤적을 새긴 여의봉. 휘두를 때마다 은빛 잔상이 남는다.' },
      { n:'월아도', k:'sabre', lore:'초승달처럼 휘어진 외날 도. 베는 순간의 궤적이 달빛처럼 빛난다.' },
      { n:'쌍린검', k:'twin', lore:'한 쌍의 비늘 검. 좌우가 번갈아 춤을 추듯 베어 들어간다.' } ],
    [ { n:'천기철선', k:'fan', lore:'천 개의 기문을 새긴 철 부채. 펼치는 것만으로 바람의 칼날이 일어난다.' },
      { n:'추혼표', k:'dart', lore:'혼을 쫓는 세 자루 비표. 놓치면 그림자처럼 따라붙어 급소를 꿰뚫는다.' },
      { n:'용연창', k:'dragonSpear', lore:'용의 수염을 닮은 붉은 술이 달린 창. 창끝이 용의 이빨처럼 번뜩인다.' } ],
    [ { n:'천룡궁', k:'dragonBow', lore:'하늘의 용뼈로 깎았다는 신궁. 쏘아진 화살은 구름을 뚫고 별을 떨군다.' },
      { n:'여의금고봉', k:'goldStaff', lore:'뜻대로 늘고 줄어드는 금강의 봉. 천근의 무게로 대지를 내리찍는다.' },
      { n:'도룡대도', k:'greatSabre', lore:'용의 힘줄을 베었다는 전설의 대도. 한 번 휘두르면 초목이 엎드린다.' } ]
  ]},
  { slot:1, label:'방어구', tiers:[
    [ { n:'무명도포', k:'robe', lore:'이름 없는 강호인이 입는 무명 도포. 가볍고 움직임을 방해하지 않는다.' },
      { n:'철린경갑', k:'lightArmor', lore:'쇠비늘을 겹겹이 엮은 실전 경갑. 첫 강호에 어울린다.' },
      { n:'백면승의', k:'monkRobe', lore:'절에서 물려받은 흰 승의. 마음을 가라앉히고 재앙을 막는다.' } ],
    [ { n:'흑린갑', k:'scaleArmor', lore:'검은 철린을 촘촘히 박은 갑옷. 칼날이 미끄러져 흠집조차 남지 않는다.' },
      { n:'현철보의', k:'darkRobe', lore:'검은 철사로 짠 두터운 도포. 은은한 검빛이 칼날을 흘린다.' },
      { n:'자금금쇄갑', k:'goldChain', lore:'자줏빛 금실을 엮은 금쇄갑. 가슴의 홍옥이 기혈을 지킨다.' } ],
    [ { n:'천잠보의', k:'silkRobe', lore:'천잠의 실로 짠 비단 보의. 물보다 가볍고 강철보다 단단하다.' },
      { n:'호신금쇄갑', k:'goldPlate', lore:'호신의 금쇄를 이중으로 두른 갑주. 어떤 충격도 흘려보낸다.' },
      { n:'화룡도포', k:'flameRobe', lore:'자락마다 화룡의 불꽃이 타오르는 도포. 적의 마기를 태워버린다.' } ],
    [ { n:'현무갑', k:'turtleArmor', lore:'북방의 현무를 본뜬 갑주. 사방의 공격을 등딱지처럼 막아낸다.' },
      { n:'불멸금강갑', k:'vajraArmor', lore:'금강처럼 불멸한다는 신장의 갑주. 범접이 어렵다.' },
      { n:'천존도령', k:'celestialRobe', lore:'천계의 도존이 입었다는 도령. 은하의 기운이 자락을 감싼다.' } ]
  ]},
  { slot:2, label:'심법서', tiers:[
    [ { n:'보법입문서', k:'scroll', lore:'강호를 걷는 이가 맨 처음 익히는 보법 입문서.' },
      { n:'조식심법', k:'book', lore:'숨을 고르고 기를 다스리는 기초 심법서.' },
      { n:'기초권법서', k:'scroll2', lore:'주먹과 발의 기본을 정리한 무공 입문서.' } ],
    [ { n:'구음진경', k:'jadeSlip', lore:'아홉 음의 진리를 적은 옥간 비급. 내공의 흐름을 바꾼다.' },
      { n:'자하신공', k:'bookPurple', lore:'자하의 기운을 운용하는 내공 심법. 검기가 보랏빛으로 물든다.' },
      { n:'한빙진기', k:'iceBook', lore:'한기의 진기를 다스리는 비급. 손끝에서 서리가 핀다.' } ],
    [ { n:'독고구검비급', k:'swordBook', lore:'외길만을 걸었던 검객의 깨달음. 검과 마음이 하나가 된다.' },
      { n:'규화보전', k:'flameBook', lore:'규화의 비밀이 담긴 최상의 심법서. 강호의 이치가 여기 있다.' },
      { n:'태극현문', k:'taijiBook', lore:'태극의 현묘한 문을 여는 심법. 음양이 하나로 돌아간다.' } ],
    [ { n:'세외천서', k:'heavenBook', lore:'세상 밖 하늘의 글을 기록한 천서. 펼치면 별빛이 쏟아진다.' },
      { n:'만류귀종비급', k:'dragonBook', lore:'온갖 무공이 하나로 돌아가는 비급. 용의 형상이 책장을 감싼다.' },
      { n:'태고신공밀록', k:'goldBook', lore:'태고의 신공을 적은 황금 밀록. 오랜 세월 금빛이 바래지 않았다.' } ]
  ]},
  { slot:3, label:'장신구', tiers:[
    [ { n:'옥패', k:'jadePendant', lore:'허리에 차는 작은 옥 노리개. 운기를 고르게 다스린다.' },
      { n:'청동염주', k:'beads', lore:'청동 구슬을 꿴 염주. 염불을 세면 마음이 맑아진다.' },
      { n:'마노반지', k:'ring', lore:'붉은 마노를 물린 반지. 손끝의 기를 모아준다.' } ],
    [ { n:'반룡옥', k:'dragonJade', lore:'은빛 용이 감긴 옥. 오래 지닐수록 기운이 맑아진다.' },
      { n:'자단목염주', k:'woodBeads', lore:'자단목을 깎아 만든 염주. 향기가 정신을 맑게 한다.' },
      { n:'백옥패', k:'whiteJade', lore:'눈처럼 흰 옥패. 마음을 가라앉히고 눈을 밝힌다.' } ],
    [ { n:'혈옥반지', k:'bloodRing', lore:'핏빛 옥을 물린 반지. 적의 기혈을 빨아들인다.' },
      { n:'천명목걸이', k:'necklace', lore:'하늘의 명을 새긴 목걸이. 재난을 한 번 막아준다.' },
      { n:'금인', k:'goldSeal', lore:'강호의 주인이 찍는 금인. 한 번 찍으면 명령이 통한다.' } ],
    [ { n:'혼원태극패', k:'taijiPlaque', lore:'혼원의 태극이 새겨진 패. 천지의 기운이 한데 모인다.' },
      { n:'구천현주', k:'spiritOrb', lore:'구천의 영기를 머금은 현주. 영물의 힘을 일깨운다.' },
      { n:'용왕의옥새', k:'dragonSeal', lore:'동해 용왕이 썼다는 옥새. 누르는 것만으로 천하의 물이 잠잠해진다.' } ]
  ]},
  { slot:4, label:'신발', tiers:[
    [ { n:'행전', k:'legwraps', lore:'발목을 감싸는 기본 행전 한 켤레. 긴 길을 걸어도 지치지 않는다.' },
      { n:'초혜', k:'sandals', lore:'짚으로 엮은 초혜. 가난하지만 발이 가볍다.' },
      { n:'무명운화', k:'clothBoots', lore:'무명천으로 감싼 가벼운 전투화.' } ],
    [ { n:'답설무흔', k:'snowBoots', lore:'눈을 밟아도 발자국이 남지 않는다는 무공화.' },
      { n:'청풍화', k:'windBoots', lore:'청풍을 타고 걷는 듯한 바람의 화.' },
      { n:'등운부츠', k:'cloudBoots', lore:'구름을 딛고 오르는 듯 가볍고 포근한 부츠.' } ],
    [ { n:'능파미보화', k:'waveBoots', lore:'물 위를 아무렇지 않게 걷는다는 미보화.' },
      { n:'축지성촌화', k:'dashBoots', lore:'한 걸음에 마을을 건넌다는 축지의 화.' },
      { n:'화운금화', k:'flameBoots', lore:'불꽃 운기를 두른 금화. 발자국마다 불티가 인다.' } ],
    [ { n:'풍신뇌전화', k:'thunderBoots', lore:'풍신의 번개를 담은 신발. 번쩍이는 순간 이미 코앞이다.' },
      { n:'천리유운화', k:'skyBoots', lore:'한 걸음에 천 리를 간다는 전설의 신발.' },
      { n:'태허청운화', k:'voidBoots', lore:'태허의 허공을 걷는 신발. 중력조차 발밑을 비켜 간다.' } ]
  ]},
  { slot:5, label:'영물', tiers:[
    [ { n:'영주', k:'orb', lore:'맑은 영기를 머금은 구슬.' },
      { n:'청석령', k:'stoneToken', lore:'푸른 영석으로 깎은 영패. 영기를 조금 더 끌어모은다.' },
      { n:'영패', k:'jadeToken', lore:'영물과의 계약을 새긴 옥패.' } ],
    [ { n:'야명주', k:'nightPearl', lore:'어둠 속에서도 빛나는 구슬. 영기의 이끎이 강하다.' },
      { n:'영호리병', k:'gourd', lore:'영기를 담는 호리병. 흔들 때마다 맑은 소리가 난다.' },
      { n:'백호령패', k:'tigerToken', lore:'백호의 기운을 불러내는 호랑이 모양 영패.' } ],
    [ { n:'여의주', k:'dragonPearl', lore:'용이 가졌다는 여의주. 바라는 바가 이루어진다.' },
      { n:'주작깃', k:'flameFeather', lore:'주작의 불꽃 깃. 지니면 화기가 피어오른다.' },
      { n:'현무패', k:'turtleToken', lore:'현무의 등딱지를 본뜬 영패. 받는 상처를 줄여준다.' } ],
    [ { n:'태고신주', k:'ancientOrb', lore:'태고의 신기가 응축된 구슬. 만물을 자석처럼 끌어당긴다.' },
      { n:'용의여의주', k:'goldDragonPearl', lore:'용왕이 아끼던 황금 여의주. 금빛 오라가 감돌며 땅을 빨아들인다.' },
      { n:'혼돈령옥', k:'chaosJade', lore:'혼돈의 기운이 깃든 옥. 영물의 힘을 최고조로 끌어올린다.' } ]
  ]}
];

/* ---- 장비 가격/등급 ---- */
const V41_TIER_PRICE = [
  { silver:80,   stones:0, label:'기본', hanja:'凡' },
  { silver:280,  stones:0, label:'레어', hanja:'靈' },
  { silver:750,  stones:2, label:'전설', hanja:'聖' },
  { silver:1800, stones:5, label:'신화', hanja:'神' }
];
function v41ItemDef(slot, ti, vi){
  const db = V41_ITEM_DB[slot]; const row = db && db.tiers[ti]; const it = row && row[vi];
  if(!it) return null;
  const T = V41_TIER_PRICE[ti];
  const price = Math.round(T.silver * (1 + vi * 0.10));
  const stones = T.stones ? (T.stones + vi) : 0;
  return { slot:slot, ti:ti, vi:vi, variant:ti * 3 + vi, rarity:ti, name:it.n, k:it.k, lore:it.lore, price:price, stones:stones, label:T.label, hanja:T.hanja };
}
function v41ItemName(g){
  if(!g) return '';
  if(typeof g.variant === 'number' && g.variant >= 0 && g.variant < 12){
    const ti = Math.floor(g.variant / 3), vi = g.variant % 3;
    const d = v41ItemDef(g.slot, ti, vi);
    if(d && (g.rarity === undefined || ti === g.rarity)) return d.name + (g.lvl ? ' +' + g.lvl : '');
  }
  return (typeof v2GearName === 'function') ? v2GearName(g) : ('장비 ' + g.id);
}

/* ======================================================================
   12. 병기점 V4.1 렌더 — 72종 장비 상점 + 협객 카드 뽑기
   ====================================================================== */
/* V2ITEMS 동기화(다른 화면에서 이름 조회용) */
try{
  for(let s = 0; s < 6; s++){
    V2ITEMS[s] = [];
    for(let ti = 0; ti < 4; ti++) for(let vi = 0; vi < 3; vi++) V2ITEMS[s][ti * 3 + vi] = V41_ITEM_DB[s].tiers[ti][vi].n;
  }
}catch(e){}
/* 장비 이름·가치 래핑 */
try{
  window.v2GearName = function(g){
    if(!g) return '';
    if(typeof g.variant === 'number' && g.variant >= 0 && g.variant < 12){
      const ti = Math.floor(g.variant / 3), vi = g.variant % 3;
      const d = v41ItemDef(g.slot, ti, vi);
      if(d) return d.name + (g.lvl ? ' +' + g.lvl : '');
    }
    return (V2ITEMS[g.slot] && V2ITEMS[g.slot][g.variant] != null ? V2ITEMS[g.slot][g.variant] : '장비') + (g.lvl ? ' +' + g.lvl : '');
  };
  const prevGearVal = window.v2GearValue;
  window.v2GearValue = function(g){
    if(!g) return 0;
    let v = prevGearVal(g);
    const vi = (typeof g.variant === 'number' ? g.variant % 3 : 0);
    return v * (1 + Math.max(0, vi) * 0.03);
  };
}catch(e){}

V41.shopCat = -1;
V41.shopSel = { slot:0, ti:0, vi:0 };
V41.shopMsg = '';

function v41ShoeTierName(ti){ return ['기본','레어','전설','신화'][ti] || '기본'; }
function v41OwnedItem(slot, ti, vi, variant){
  const v = (variant !== undefined) ? variant : (ti * 3 + vi);
  return v2.gear.find(function(g){ return g.slot === slot && g.rarity === ti && g.variant === v; });
}
function v41SalvageValue(g){
  if(!g) return { silver:0, stones:0 };
  const silver = Math.round((26 + (g.rarity + 1) * 36 + (g.lvl || 0) * 12) * (1 + Math.min(1.5, (g.stage || 1) * 0.045)));
  const stones = g.rarity >= 2 ? (g.rarity >= 3 ? 2 : 1) : 0;
  return { silver:silver, stones:stones };
}
function v41SetState(){
  const out = { counts:[0,0,0,0], best:0, bestR:0 };
  try{
    v2Loadout().forEach(function(g){ if(g){ const r = clampN(g.rarity | 0, 0, 3); out.counts[r]++; if(out.counts[r] > out.best){ out.best = out.counts[r]; out.bestR = r; } } });
  }catch(e){}
  return out;
}
function v41ShopItemDefFromButton(btn){
  const slot = Number(btn.dataset.slot) || 0;
  const ti = Number(btn.dataset.ti) || 0;
  const vi = Number(btn.dataset.vi) || 0;
  return v41ItemDef(slot, ti, vi);
}

function v41ShopModeBar(){
  return '<div class="v41modeBar">'
    + '<button type="button" class="v41mTab' + (V41.shopMode === 'items' ? ' on' : '') + '" data-v3shop="mode" data-mode="items">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9 5 4h14l2 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>병기점 · 만물상</button>'
    + '<button type="button" class="v41mTab' + (V41.shopMode === 'gacha' ? ' on' : '') + '" data-v3shop="mode" data-mode="gacha">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="11" height="15" rx="2"/><path d="M15 9h4a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-4"/><path d="M8 10h3M8 13h3"/><path d="M18 4l1 1.6L20.6 7 19 8.4 18 10l-1-1.6L15.4 7 17 5.6Z" fill="currentColor" stroke="none"/></svg>협객 카드 뽑기</button>'
    + '<div class="v41coins"><span>' + v33Icon('silver', '#f0cf86') + v2.silver.toLocaleString() + '</span><span class="st">' + v33Icon('stone', '#8fd8ff') + v2.stones.toLocaleString() + '</span></div>'
    + '</div>';
}

function v41RenderShop(){
  try{
    const camp = qs('#v2camp'); if(!camp) return;
    camp.classList.remove('v41dollOn');
    try{ if(typeof v22CampGroup !== 'undefined') v22CampGroup = 'shop'; }catch(e){}
    camp.dataset.group = 'shop';
    const cur = HEROES[selectedHero];
    const h2 = camp.querySelector('.v2header h2');
    if(h2) h2.innerHTML = '<span class="v33-title-ico">' + v33Icon('shop', '#f0cf86') + '</span>' + (V41.shopMode === 'gacha' ? '협객 카드 뽑기' : '병기점 · 만물상');
    const w = qs('#v2campwallet');
    if(w) w.textContent = '은전 ' + v2.silver.toLocaleString() + ' · 영석 ' + v2.stones.toLocaleString() + (v2StorageOk ? '' : ' · 저장 불가');
    const body = qs('#v2body'); if(!body) return;
    if(V41.shopMode === 'gacha'){ body.innerHTML = v41GachaHTML(cur); return; }
    body.innerHTML = v41ShopHTML(cur);
  }catch(e){ /* 상점 렌더 실패 시에도 게임은 계속 */ }
}

function v41ShopHTML(cur){
  const load = v2Loadout();
  let totals = null; try{ totals = (typeof v3LoadoutTotals === 'function') ? v3LoadoutTotals() : null; }catch(e){}
  const cats = V41_DB_CATS();
  const catBtns = cats.map(function(c){
    const on = V41.shopCat === c[0];
    return '<button type="button" class="' + (on ? 'on' : '') + '" data-v3shop="cat" data-cat="' + c[0] + '">' + c[1] + (c[0] >= 0 ? '<small>' + V41_ITEM_DB[c[0]].tiers.reduce(function(a, r){ return a + r.length; }, 0) + '</small>' : '<small>72</small>') + '</button>';
  }).join('');
  let sel = V41.shopSel;
  if(V41.shopCat >= 0 && sel.slot !== V41.shopCat) sel = { slot:V41.shopCat, ti:sel.ti, vi:sel.vi };
  if(!v41ItemDef(sel.slot, sel.ti, sel.vi)) sel = { slot:0, ti:0, vi:0 };
  V41.shopSel = sel;
  const tierRow = V41_TIER_PRICE.map(function(t, i){ return '<span class="tp" style="--tc:' + V2COLORS[i] + '">' + t.hanja + ' ' + t.label + '</span>'; }).join('')
    + '<span class="own-note">보유 장비 ' + v2.gear.length + '/100</span>';
  let tiles = '';
  for(let s = 0; s < 6; s++){
    if(V41.shopCat >= 0 && V41.shopCat !== s) continue;
    for(let ti = 0; ti < 4; ti++) for(let vi = 0; vi < 3; vi++){
      const d = v41ItemDef(s, ti, vi); if(!d) continue;
      const owned = v41OwnedItem(s, ti, vi, d.variant);
      const eq = !!(owned && v2.slots[s] === owned.id);
      const isSel = (sel.slot === s && sel.ti === ti && sel.vi === vi);
      const col = V2COLORS[ti];
      tiles += '<button type="button" class="v41tile' + (owned ? ' owned' : '') + (eq ? ' eq' : '') + (isSel ? ' sel' : '') + '" style="--rarity:' + col + '" data-v3shop="select" data-slot="' + s + '" data-ti="' + ti + '" data-vi="' + vi + '" title="' + d.name + ' · ' + d.label + ' · ' + d.price.toLocaleString() + '은전" aria-pressed="' + isSel + '">'
        + '<span class="hn">' + d.hanja + '</span>'
        + (owned ? '<span class="own" aria-hidden="true"></span>' : '<span class="tp">' + ['I','II','III'][d.vi] + '</span>')
        + (eq ? '<span class="eqd">장착</span>' : '')
        + '<span class="ic">' + v41ItemIcon(s, ti, vi, col) + '</span>'
        + '<span class="nm">' + d.name + '</span></button>';
    }
  }
  const eqStrip = V2SLOTS.map(function(sn, i){
    const g = load[i];
    if(!g) return '<button type="button" class="v41eqSlot empty" disabled title="' + sn + ' · 미장착">' + v41ItemIcon(i, 0, 0, '#6f6254') + '</button>';
    const col = V2COLORS[g.rarity];
    const ti = Math.floor((g.variant || 0) / 3), vi = (g.variant || 0) % 3;
    const on = (sel.slot === g.slot && sel.ti === g.rarity && sel.vi === vi);
    return '<button type="button" class="v41eqSlot' + (on ? ' on' : '') + '" data-v3shop="select" data-slot="' + g.slot + '" data-ti="' + g.rarity + '" data-vi="' + vi + '" title="' + sn + ' · ' + v2GearName(g) + '" style="--rarity:' + col + '">' + v41ItemIcon(g.slot, ti, vi, col) + (g.lvl ? '<span class="lv">+' + g.lvl + '</span>' : '') + '</button>';
  }).join('');

  const d = v41ItemDef(sel.slot, sel.ti, sel.vi);
  const col = V2COLORS[d.ti];
  const owned = v41OwnedItem(sel.slot, sel.ti, sel.vi, d.variant);
  const eq = !!(owned && v2.slots[sel.slot] === owned.id);
  let owner = null; try{ if(owned && window.v35GearOwner) owner = window.v35GearOwner(owned.id); }catch(e){}
  const sample = owned || { slot:sel.slot, rarity:sel.ti, variant:d.variant, lvl:0, stage:selectedStage };
  const eqItem = load[sel.slot];
  let cmp = '';
  if(eq) cmp = '<div class="v41dCompare same">◆ 현재 장착 중</div>';
  else if(eqItem){
    const oldP = v2GearValue(eqItem) * 100, newP = v2GearValue(sample) * 100, diff = newP - oldP;
    const pct = oldP > 0 ? Math.round((newP / oldP - 1) * 1000) / 10 : 0;
    cmp = '<div class="v41dCompare ' + (diff > 0.05 ? 'up' : diff < -0.05 ? 'down' : 'same') + '">' + (diff > 0.05 ? '▲' : diff < -0.05 ? '▼' : '◆') + ' 현재 장착(' + v2GearName(eqItem) + ') 대비 ' + (diff > 0.05 ? '+' : '') + pct + '%</div>';
  } else cmp = '<div class="v41dCompare none">◇ 현재 미장착 · 이 부위 첫 장비</div>';

  const stat = v2GearStat(sample);
  const sm = stat.match(/^(\S+)\s*([+-]?[\d.]+.*)$/);
  const ic = ['攻','命','速','刃','步','氣'][sel.slot] || '力';
  let pills = '<span class="v41pill"><i>' + ic + '</i>' + (sm ? sm[1] + ' <b>' + sm[2] + '</b>' : stat) + '</span>';
  try{
    const ex = window.v3GearExtras ? window.v3GearExtras(sample) : null;
    if(ex){
      if(ex.proj) pills += '<span class="v41pill extra"><i>射</i>추가 투사체 <b>+' + ex.proj + '</b></span>';
      if(ex.dmgTaken) pills += '<span class="v41pill extra"><i>甲</i>받는 피해 감소 <b>' + (Math.round(ex.dmgTaken * 1000) / 10) + '%</b></span>';
      if(ex.magnet) pills += '<span class="v41pill extra"><i>磁</i>자석 범위 <b>+' + Math.round(ex.magnet * 100) + '%</b></span>';
    }
  }catch(e){}

  const canBuy = !owned && v2.silver >= d.price && v2.stones >= d.stones;
  const upCost = owned ? v2GearCost(owned) : 0, canUp = !!owned && owned.lvl < 10 && v2.silver >= upCost;
  let btns = '';
  if(!owned) btns = '<button type="button" class="v2btn primary" data-v3shop="buy" data-slot="' + sel.slot + '" data-ti="' + sel.ti + '" data-vi="' + sel.vi + '" ' + (canBuy ? '' : 'disabled') + '>구매 · 은전 ' + d.price.toLocaleString() + (d.stones ? ' · 영석 ' + d.stones : '') + '</button>';
  else if(eq) btns = '<button type="button" class="v2btn" data-v3shop="unequip" data-id="' + owned.id + '">해제</button><button type="button" class="v2btn" data-v3shop="upgrade" data-id="' + owned.id + '" ' + (canUp ? '' : 'disabled') + '>' + (owned.lvl >= 10 ? '최고 강화' : '강화 · 은전 ' + upCost.toLocaleString()) + '</button>';
  else btns = '<button type="button" class="v2btn primary" data-v3shop="equip" data-id="' + owned.id + '">' + (owner && owner.id !== cur.id ? owner.name + '에게서 회수 · 장착' : '장착') + '</button><button type="button" class="v2btn" data-v3shop="upgrade" data-id="' + owned.id + '" ' + (canUp ? '' : 'disabled') + '>' + (owned.lvl >= 10 ? '최고 강화' : '강화 · 은전 ' + upCost.toLocaleString()) + '</button>';
  let priceHtml = '';
  if(owned) priceHtml = '<span class="owned">보유 중' + (owned.lvl ? ' · 강화 +' + owned.lvl : '') + '</span>' + (owner && owner.id !== cur.id ? '<span class="otherOwn">다른 협객 장착 중 · ' + owner.name + '</span>' : '');
  else priceHtml = '<span class="p">' + v33Icon('silver', '#f0cf86') + d.price.toLocaleString() + '</span>' + (d.stones ? '<span class="p st">' + v33Icon('stone', '#8fd8ff') + d.stones + '</span>' : '');

  const totalsHtml = totals ? '<div class="v41dTotals">' + cur.name + ' 전투 반영 — <b>공격 +' + totals.atk.toFixed(1) + '%</b> · <b>체력 +' + totals.hp.toFixed(1) + '%</b> · <b>치명 +' + totals.crit.toFixed(1) + '%p</b> · <b>공속 +' + totals.haste.toFixed(1) + '%</b> · <b>절기 +' + totals.chg.toFixed(1) + '%</b> · <b>추가 투사체 +' + totals.proj + '</b> · <b>자석 +' + Math.round(totals.mag * 100) + '%</b></div>' : '';

  /* 세트 효과 & 분해 */
  const ss = v41SetState();
  const setNames = ['일반','희귀','전설','신화'];
  let setRows = '';
  for(let r = 3; r >= 0; r--){
    const cnt = ss.counts[r];
    setRows += '<div class="v41setRow"><span class="cnt" style="color:' + V2COLORS[r] + '">' + setNames[r] + ' ' + cnt + '/6</span><span>' + (cnt >= 2 ? '<span class="on">2세트 공+6%</span>' : '2세트 공+6%') + ' · ' + (cnt >= 4 ? '<span class="on">4세트 체+12%</span>' : '4세트 체+12%') + ' · ' + (cnt >= 6 ? '<span class="on">6세트 공속+10%</span>' : '6세트 공속+10%') + '</span></div>';
  }
  const spare = v2.gear.filter(function(g){
    try{ if(v2.slots && v2.slots.includes(g.id)) return false; if(window.v35GearOwner && window.v35GearOwner(g.id)) return false; }catch(e){}
    return true;
  }).sort(function(a, b){ return (b.rarity - a.rarity) || (b.lvl - a.lvl); });
  let dis = '';
  if(!spare.length) dis = '<div class="v41empty">분해할 여분 장비가 없습니다. 전투에서 장비를 획득하세요.</div>';
  else spare.slice(0, 4).forEach(function(g){
    const sv = v41SalvageValue(g);
    dis += '<div class="v41disRow"><span class="nm"><em style="color:' + (V2COLORS[g.rarity] || '#c8a45d') + ';font-style:normal;font-weight:900;margin-right:4px">' + V2GRADE[g.rarity] + '</em>' + v41ItemName(g) + '</span><span style="color:#ffd98c;flex:none">은전 ' + sv.silver.toLocaleString() + (sv.stones ? ' · 영석 ' + sv.stones : '') + '</span><button type="button" data-v3shop="dismantle" data-id="' + g.id + '">분해</button></div>';
  });
  if(spare.length > 4) dis += '<div class="v41empty">외 ' + (spare.length - 4) + '개 더</div>';

  const notice = V41.shopMsg || v2Message || '';
  return '<div class="v41shop">'
    + v41ShopModeBar()
    + '<div class="v41shopBody">'
    + '  <section class="v41shopLeft" aria-label="병기점 목록">'
    + '    <div class="v41cats">' + catBtns + '</div>'
    + '    <div class="v41tierRow">' + tierRow + '</div>'
    + (notice ? '    <div class="v41shopNotice" role="status">' + notice + '</div>' : '')
    + '    <div class="v41grid" role="listbox" aria-label="장비 목록">' + tiles + '</div>'
    + '    <div class="v41foot"><div class="v41eqStrip" aria-label="' + cur.name + ' 장착 무구">' + eqStrip + '</div><button type="button" class="v2btn v41bestBtn" data-v3shop="best">' + cur.name + ' 추천 장착</button></div>'
    + '  </section>'
    + '  <aside class="v41shopRight" aria-label="선택 상품 상세" style="--rarity:' + col + '">'
    + '    <div class="v41dTop"><div class="v41dIcon">' + v41ItemIcon(sel.slot, sel.ti, sel.vi, col) + '</div>'
    + '      <div class="v41dName"><b>' + d.name + (owned && owned.lvl ? ' <span style="font-size:12px;color:#c8a45d">+' + owned.lvl + '</span>' : '') + '</b>'
    + '        <div class="tags"><span class="v41tag" style="--tc:' + col + '">' + d.hanja + ' ' + d.label + '</span><span class="v41tag" style="--tc:#c8b08a">' + V2SLOTS[sel.slot] + '</span>' + (eq ? '<span class="v41tag" style="--tc:#8fe3b8">장착 중</span>' : '') + '</div></div></div>'
    + '    <p class="v41dLore">' + d.lore + '</p>'
    + '    <div class="v41dSect">능력치 상승량</div>'
    + '    <div class="v41dStats">' + pills + '</div>'
    +      cmp
    + '    <div class="v41dPrice">' + priceHtml + '</div>'
    + '    <div class="v41dActions">' + btns + '</div>'
    +      totalsHtml
    + '    <div class="v41extra"><h4>세트 효과 <small>같은 등급 2 · 4 · 6</small></h4>' + setRows + '</div>'
    + '    <div class="v41extra"><h4>여분 장비 분해 <small>은전 · 영석 환원 · ' + spare.length + '개</small></h4>' + dis + '</div>'
    + '  </aside>'
    + '</div></div>';
}
function V41_DB_CATS(){
  const out = [[-1, '전체']];
  for(let i = 0; i < 6; i++) out.push([i, V2SLOTS[i]]);
  return out;
}

/* ======================================================================
   13. 협객 카드 뽑기 (일반 → 레어 → 영웅 → 전설 → 신화)
   ====================================================================== */
function v41HeroCardWeight(idx){
  if(idx < 6) return 1.5;
  if(idx < 13) return 1.15;
  return 0.9;
}
function v41RollHero(){
  let sum = 0; const w = [];
  for(let i = 0; i < HEROES.length; i++){ w[i] = v41HeroCardWeight(i); sum += w[i]; }
  let r = Math.random() * sum;
  for(let i = 0; i < HEROES.length; i++){ r -= w[i]; if(r <= 0) return i; }
  return HEROES.length - 1;
}
function v41GradeUp(idx, silent){
  const h = HEROES[idx]; if(!h) return false;
  const st = v41State(h.id);
  if(st.grade >= 4) return false;
  const need = GRADES[st.grade].need;
  if(st.cards < need) return false;
  st.cards -= need; st.grade++;
  if(!silent){
    V41.shopMsg = h.name + ' 등급 승급! → ' + GRADES[st.grade].name + ' (공격 ×' + GRADES[st.grade].mult.toFixed(2) + ')';
    try{ AudioSys.gong(); AudioSys.chest(); }catch(e){}
  }
  v2Save(); v41Save();
  return true;
}
function v41Pull(n, cur){
  n = n || 1; cur = cur || 'silver';
  const costS = n === 1 ? 120 : 1080, costT = n === 1 ? 1 : 9;
  if(cur === 'stone'){
    if(v2.stones < costT){ V41.shopMsg = '영석이 부족합니다 (필요 ' + costT + ')'; v41RenderShop(); return false; }
    v2.stones -= costT;
  } else {
    if(v2.silver < costS){ V41.shopMsg = '은전이 부족합니다 (필요 ' + costS.toLocaleString() + ')'; v41RenderShop(); return false; }
    v2.silver -= costS;
  }
  const res = [];
  for(let i = 0; i < n; i++){
    const idx = v41RollHero();
    const h = HEROES[idx];
    const st = v41State(h.id);
    st.cards = (st.cards || 0) + 1;
    let up = false, upFrom = st.grade;
    if(st.grade < 4 && st.cards >= GRADES[st.grade].need){
      if(V41.autoGrade){
        while(st.grade < 4 && st.cards >= GRADES[st.grade].need){ st.cards -= GRADES[st.grade].need; st.grade++; up = true; }
      }
    }
    res.push({ idx:idx, hero:h, grade:st.grade, upFrom:upFrom, cards:st.cards, need:GRADES[st.grade].need, up:up,
      ready: st.grade < 4 && st.cards >= GRADES[st.grade].need });
  }
  V41.gachaLast = res; V41.pulls += n; V41.lastPullAt = Date.now();
  if(res.some(function(r){ return r.up; })){
    const upNames = res.filter(function(r){ return r.up; }).map(function(r){ return r.hero.name + '→' + GRADES[r.grade].name; });
    V41.shopMsg = n + '연 뽑기! 등급 승급 — ' + upNames.join(' · ');
    try{ AudioSys.gong(); }catch(e){}
  } else {
    V41.shopMsg = n + '연 뽑기 완료 — ' + res.map(function(r){ return r.hero.name; }).join(' · ');
  }
  try{ AudioSys.chest(); }catch(e){}
  v2Save(); v41Save();
  try{ v41SyncCP(); }catch(e){}
  v41RenderShop();
  return true;
}

function v41GachaHTML(cur){
  const single = 120, ten = 1080, singleT = 1, tenT = 9;
  const canS = v2.silver >= single, canT = v2.silver >= ten, canST = v2.stones >= singleT, canTT = v2.stones >= tenT;
  let results = '';
  if(V41.gachaLast && V41.gachaLast.length){
    results = '<div class="v41resGrid">' + V41.gachaLast.map(function(r, i){
      const h = r.hero, g = GRADES[r.grade];
      const sub = r.up ? ('승급! ' + g.name) : ('카드 +1 · ' + (r.grade >= 4 ? '최고 등급' : r.cards + '/' + r.need));
      return '<div class="v41resCard' + (r.up ? ' up' : '') + '" style="--gcol:' + g.color + ';animation-delay:' + (i * 0.045) + 's">'
        + '<img src="' + h.img.replace('assets/', 'assets/thumbs/') + '" alt="' + h.name + ' 카드" loading="lazy">'
        + '<span class="nm">' + h.name + '</span><span class="sub">' + sub + '</span></div>';
    }).join('') + '</div>';
  } else {
    results = '<div class="empty">아직 뽑은 카드가 없습니다.<br>은전 또는 영석으로 협객 카드를 뽑아 등급을 올려보세요.</div>';
  }
  let rows = '';
  HEROES.forEach(function(h, i){
    const st = v41State(h.id), g = GRADES[st.grade];
    const need = g.need, pct = st.grade >= 4 ? 100 : Math.round(st.cards / need * 100);
    const ready = st.grade < 4 && st.cards >= need;
    rows += '<div class="v41heroRow' + (i === selectedHero ? ' cur' : '') + '" style="--gcol:' + g.color + '">'
      + '<img src="' + h.img.replace('assets/', 'assets/thumbs/') + '" alt="" loading="lazy">'
      + '<div class="hrInfo"><div class="hrName">' + h.name + ' ' + v41GradeBadge(i) + '<span>' + h.sect + '</span></div>'
      + '<div class="hrBar"><i style="width:' + pct + '%"></i></div>'
      + '<div class="hrProg">' + (st.grade >= 4 ? '최고 등급 신화' : '카드 ' + st.cards + ' / ' + need + ' → ' + GRADES[st.grade + 1].name + ' (' + (GRADES[st.grade + 1].mult <= 1.1 ? '공격 ×' + GRADES[st.grade + 1].mult.toFixed(2) : '공격 ×' + GRADES[st.grade + 1].mult.toFixed(2)) + ')') + '</div></div>'
      + '<button type="button" class="hrBtn' + (ready ? ' ready' : '') + '" data-v3shop="gradeup" data-hero="' + i + '" ' + (ready ? '' : 'disabled') + '>' + (st.grade >= 4 ? '완성' : ready ? '승급' : '카드 ' + st.cards + '/' + need) + '</button>'
      + '</div>';
  });
  const sim = (function(){ const g = V41.gradeOf ? V41.gradeOf(selectedHero) : null; return null; })();
  const notice = V41.shopMsg || '';
  return '<div class="v41shop">'
    + v41ShopModeBar()
    + '<div class="v41gacha">'
    + '  <section class="v41gL" aria-label="협객 카드 뽑기">'
    + '    <div class="v41gBanner"><span class="tag">俠 客 卡 牌</span><h3>협객 카드 뽑기</h3><p>중복 카드를 모아 협객 등급을 올려라 — 일반 → 레어 → 영웅 → 전설 → 신화</p>'
    + '      <div class="v41gRates">' + GRADES.map(function(g, i){ return '<span class="v41gb g' + i + '"><b>' + g.hanja + '</b>' + g.name + ' ×' + g.mult.toFixed(2) + '</span>'; }).join('') + '</div></div>'
    + '    <div class="v41gBtns">'
    + '      <button type="button" class="v41pullBtn" data-v3shop="pull" data-n="1" data-cur="silver" ' + (canS ? '' : 'disabled') + '><b>1회 뽑기</b><small>' + v33Icon('silver', '#f0cf86') + single.toLocaleString() + ' 은전</small></button>'
    + '      <button type="button" class="v41pullBtn ten" data-v3shop="pull" data-n="10" data-cur="silver" ' + (canT ? '' : 'disabled') + '><b>10연 뽑기</b><small>' + v33Icon('silver', '#f0cf86') + ten.toLocaleString() + ' 은전 · 10% 할인</small></button>'
    + '      <button type="button" class="v41pullBtn stone" data-v3shop="pull" data-n="1" data-cur="stone" ' + (canST ? '' : 'disabled') + '><b>영석 1회</b><small>' + v33Icon('stone', '#8fd8ff') + singleT + ' 영석</small></button>'
    + '      <button type="button" class="v41pullBtn stone" data-v3shop="pull" data-n="10" data-cur="stone" ' + (canTT ? '' : 'disabled') + '><b>영석 10연</b><small>' + v33Icon('stone', '#8fd8ff') + tenT + ' 영석</small></button>'
    + '    </div>'
    + '    <label class="v41autoRow"><input type="checkbox" data-v3shop="auto" ' + (V41.autoGrade ? 'checked' : '') + '> 카드가 모이면 자동 등급 승급 (끄면 1탭 승급 버튼)</label>'
    + (notice ? '<div class="v41shopNotice" role="status">' + notice + '</div>' : '')
    + '    <div class="v41resultBox" aria-live="polite">' + results + '</div>'
    + '    <div class="v41dTotals">총 뽑기 횟수 ' + V41.pulls + '회 · 등급 상승은 경지·레벨과 별개로 영구 적용됩니다.</div>'
    + '  </section>'
    + '  <aside class="v41gR" aria-label="협객 등급 현황"><h4>협객 등급 현황 <small>카드 ' + v2.gear.length + ' · 보유 협객 ' + HEROES.length + '명</small></h4>' + rows + '</aside>'
    + '</div></div>';
}

/* ======================================================================
   14. 상점 액션 (구매·장착·해제·강화·분해·추천·뽑기·승급)
   ====================================================================== */
function v41ShopAction(btn){
  const act = btn && btn.dataset ? btn.dataset.v3shop : '';
  if(!act) return;
  const cur = HEROES[selectedHero];
  try{ AudioSys.init(); }catch(e){}
  if(act === 'mode'){ V41.shopMode = (btn.dataset.mode === 'gacha') ? 'gacha' : 'items'; V41.shopMsg = ''; v41RenderShop(); return; }
  if(act === 'cat'){ const c = Number(btn.dataset.cat); V41.shopCat = Number.isNaN(c) ? -1 : c; V41.shopMsg = ''; v41RenderShop(); return; }
  if(act === 'select'){ V41.shopSel = { slot:Number(btn.dataset.slot) || 0, ti:Number(btn.dataset.ti) || 0, vi:Number(btn.dataset.vi) || 0 }; V41.shopMsg = ''; v41RenderShop(); return; }
  if(act === 'pull'){ v41Pull(Number(btn.dataset.n) || 1, btn.dataset.cur || 'silver'); return; }
  if(act === 'gradeup'){ const i = Number(btn.dataset.hero); if(v41GradeUp(i)){ V41.shopMsg = HEROES[i].name + ' 등급 승급! → ' + GRADES[v41State(HEROES[i].id).grade].name; v41RenderShop(); } return; }
  if(act === 'auto'){
    V41.autoGrade = !!btn.checked; v41Save();
    V41.shopMsg = V41.autoGrade ? '자동 등급 승급이 켜졌습니다.' : '자동 승급을 껐습니다 — 카드가 모이면 승급 버튼을 누르세요.';
    v41RenderShop(); return;
  }
  if(act === 'buy'){
    const d = v41ShopItemDefFromButton(btn); if(!d) return;
    if(v41OwnedItem(d.slot, d.ti, d.vi, d.variant)){ V41.shopMsg = '이미 보유한 장비입니다.'; }
    else if(v2.gear.length >= 100){ V41.shopMsg = '장비 가방이 가득 찼습니다 (100/100).'; }
    else if(v2.silver < d.price || v2.stones < d.stones){ V41.shopMsg = '은전 또는 영석이 부족합니다.'; }
    else{
      v2.silver -= d.price; v2.stones -= d.stones;
      const ng = { id:v2.nextId++, slot:d.slot, rarity:d.ti, variant:d.variant, lvl:0, stage:selectedStage };
      v2.gear.push(ng);
      try{ v2.slots[d.slot] = ng.id; }catch(e){}
      V41.shopMsg = '[' + d.label + '] ' + d.name + ' 구매 · ' + cur.name + ' 장착 완료 (−은전 ' + d.price.toLocaleString() + (d.stones ? ' · −영석 ' + d.stones : '') + ')';
      try{ AudioSys.chest(); }catch(e){}
    }
    v2Save(); v41RenderShop(); return;
  }
  const id = Number(btn.dataset.id || 0), g = v2.gear.find(function(x){ return x.id === id; });
  if(act === 'equip' && g){
    let owner = null; try{ owner = window.v35GearOwner ? window.v35GearOwner(g.id) : null; }catch(e){}
    try{ v2.slots[g.slot] = g.id; }catch(e){}
    V41.shopMsg = v2GearName(g) + ' — ' + (owner && owner.id !== cur.id ? owner.name + '에게서 회수하여 ' : '') + cur.name + ' 장착 완료';
    try{ AudioSys.tone(587, 0.18, 'triangle', 0.07, 784, true); }catch(e){}
    v2Save(); v41RenderShop(); return;
  }
  if(act === 'unequip' && g){
    try{ if(v2.slots[g.slot] === g.id){ v2.slots[g.slot] = null; V41.shopMsg = v2GearName(g) + ' 해제'; v2Save(); v41RenderShop(); } }catch(e){}
    return;
  }
  if(act === 'upgrade' && g){
    const cost = v2GearCost(g);
    if(g.lvl < 10 && v2.silver >= cost){
      v2.silver -= cost; g.lvl++;
      V41.shopMsg = v2GearName(g) + ' 강화 성공 · 은전 −' + cost.toLocaleString();
      try{ AudioSys.tone(784, 0.2, 'triangle', 0.08, 1047, true); }catch(e){}
      v2Save(); v41RenderShop();
    }
    return;
  }
  if(act === 'dismantle' && g){
    let eq = false; try{ eq = !!(v2.slots && v2.slots.includes(g.id)); }catch(e){}
    let ownedBy = null; try{ ownedBy = window.v35GearOwner ? window.v35GearOwner(g.id) : null; }catch(e){}
    if(eq || ownedBy){ V41.shopMsg = '장착 중인 장비는 분해할 수 없습니다.'; v41RenderShop(); return; }
    const sv = v41SalvageValue(g);
    v2.gear = v2.gear.filter(function(x){ return x.id !== g.id; });
    v2.silver += sv.silver; if(sv.stones) v2.stones += sv.stones;
    try{ if(typeof meta !== 'undefined' && meta){ meta.salvages++; saveMeta(); } }catch(e){}
    V41.shopMsg = v2GearName(g) + ' 분해 완료 · 은전 +' + sv.silver.toLocaleString() + (sv.stones ? ' · 영석 +' + sv.stones : '');
    try{ AudioSys.tone(660, 0.12, 'square', 0.05, 330, true); }catch(e){}
    v2Save(); v41RenderShop(); return;
  }
  if(act === 'best'){
    for(let i = 0; i < 6; i++){
      const l = v2.gear.filter(function(x){ return x.slot === i && (!window.v35GearOwner || !window.v35GearOwner(x.id) || window.v35GearOwner(x.id).id === cur.id); }).sort(function(a, b){ return v2GearValue(b) - v2GearValue(a); });
      try{ v2.slots[i] = l[0] ? l[0].id : null; }catch(e){}
    }
    V41.shopMsg = cur.name + ' — 부위별 최고 장비 추천 장착 완료';
    v2Save(); v41RenderShop(); return;
  }
  /* 그 외 액션은 기존(V3.6) 처리기로 위임 */
  try{ if(typeof window.__v41PrevShopAction === 'function') window.__v41PrevShopAction(btn); }catch(e){}
}
try{ window.__v41PrevShopAction = window.v3ShopAction; }catch(e){}
window.v3RenderShop = v41RenderShop;
window.v3ShopAction = v41ShopAction;

/* ======================================================================
   15. 성장 관리 — 협객 등급 패널 · 전용 표기 정리 (100% 개별 성장)
   ====================================================================== */
function v41AfterCampRender(){
  try{
    const camp = qs('#v2camp'); if(!camp || camp.classList.contains('hidden')) return;
    const group = V41_group();
    const cur = HEROES[selectedHero];
    const body = qs('#v2body'); if(!body) return;
    /* V4.1 추가: 장비 탭 → 페이퍼돌 장비창 */
    if(group === 'progress' && typeof v2Tab !== 'undefined' && v2Tab === 'gear'){
      try{ v41RenderDoll(); }catch(e){}
      return;
    }
    camp.classList.remove('v41dollOn');
    /* 문구 순화: 공용/모든 협객 → 현재 협객 전용 */
    try{
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
      let n;
      while((n = walker.nextNode())){
        let t = n.nodeValue;
        if(!t) continue;
        if(t.indexOf('공용 심법') >= 0) t = t.replace('공용 심법', cur.name + ' 전용 심법');
        if(t.indexOf('모든 협객에게 영구 적용') >= 0) t = t.replace('모든 협객에게 영구 적용', '이 협객에게만 적용');
        if(t.indexOf('모든 협객에게 적용') >= 0) t = t.replace('모든 협객에게 적용', cur.name + ' 전용 장착');
        if(t.indexOf('모든 협객이 공유') >= 0) t = t.replace(/장비는 모든 협객이 공유하는 영구 능력치입니다\.?/, '장비는 협객마다 따로 장착합니다. 부위별 최고 장비를 추천 장착하세요.');
        if(t.indexOf('공용 장비') >= 0) t = t.replace('공용 장비', cur.name + ' 전용 장비');
        if(t.indexOf('공용 심법은') >= 0) t = t.replace(/공용 심법은 모든 협객에게 적용되며/, '심법 수련은 협객마다 따로 적용되며');
        if(t.indexOf('장착한 장비는 모든 협객에게 적용됩니다') >= 0) t = t.replace('장착한 장비는 모든 협객에게 적용됩니다.', cur.name + '에게만 장착됩니다.');
        if(n.nodeValue !== t) n.nodeValue = t;
      }
    }catch(e){}
    /* 등급 패널 (경지·심법 탭 상단) */
    if(group === 'progress' || group === 'hero'){
      let panel = qs('.v41gradePanel', body);
      if(v2Tab === 'grow' || v2Tab === 'train' || !v2Tab){
        if(!panel){
          panel = document.createElement('div'); panel.className = 'v41gradePanel';
          const prof = qs('.v23growProfile', body) || qs('.v23section', body);
          if(prof && prof.parentNode) prof.parentNode.insertBefore(panel, prof); else body.insertBefore(panel, body.firstChild);
        }
        const st = v41State(cur.id), g = st.grade, G0 = GRADES[g];
        const need = G0.need, pct = g >= 4 ? 100 : Math.min(100, Math.round(st.cards / need * 100));
        const ready = g < 4 && st.cards >= need;
        const chips = GRADES.map(function(gg, i){ return '<span class="v41chip' + (i === g ? ' on' : '') + '">' + gg.name + ' ×' + gg.mult.toFixed(2) + '</span>'; }).join('');
        panel.innerHTML = '<div class="v41gradeHead"><strong>협객 등급 · ' + G0.name + '</strong>' + v41GradeBadge(selectedHero) + '<small>카드 뽑기로 승급 · 레벨·경지와 별개</small></div>'
          + '<div class="v41gradeBar"><i style="width:' + pct + '%"></i></div>'
          + '<div class="v41gradeMeta"><b>' + (g >= 4 ? '최고 등급 신화 달성' : '카드 ' + st.cards + ' / ' + need + ' → ' + GRADES[g + 1].name) + '</b>'
          + '<span>공격 ×' + G0.mult.toFixed(2) + (g < 4 ? ' → ×' + GRADES[g + 1].mult.toFixed(2) : '') + '</span>'
          + '<button type="button" class="v41gradeUpBtn" data-v41gradeup="' + selectedHero + '" ' + (ready ? '' : 'disabled') + '>' + (g >= 4 ? '완성' : ready ? '등급 승급' : '승급 카드 부족') + '</button></div>'
          + '<div class="v41chips">' + chips + '</div>';
      } else if(panel){ panel.remove(); }
    }
  }catch(e){}
}
function V41_group(){
  try{
    const camp = qs('#v2camp'); if(!camp) return '';
    if(camp.dataset.group) return camp.dataset.group;
  }catch(e){}
  return (typeof v22CampGroup !== 'undefined') ? v22CampGroup : '';
}
try{
  const prevRenderCamp = window.v2RenderCamp;
  window.v2RenderCamp = function(){
    const r = prevRenderCamp.apply(this, arguments);
    try{ v41AfterCampRender(); }catch(e){}
    return r;
  };
}catch(e){}

/* 등급 승급 버튼 (경지 탭 · 협객 상세 공용) */
try{
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest ? e.target.closest('[data-v41gradeup]') : null;
    if(!b) return;
    const idx = Number(b.dataset.v41gradeup);
    if(v41GradeUp(idx)){
      try{ v2Message = HEROES[idx].name + ' 등급 승급! → ' + GRADES[v41State(HEROES[idx].id).grade].name; }catch(err){}
      try{ AudioSys.chest(); }catch(err){}
      try{ v2Save(); if(window.v22Wallet) window.v22Wallet(); }catch(err){}
      try{ buildHeroCards(); buildDetail(); }catch(err){}
      try{ v41SyncHeroLobby(); v41SyncCP(); }catch(err){}
      if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')){ try{ v2RenderCamp(); }catch(err){} }
      if(V41.shopMode === 'gacha' && qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')){ try{ v41RenderShop(); }catch(err){} }
    }
  });
}catch(e){}

/* ======================================================================
   16. 로비 · 협객 목록 등급 배지 동기화
   ====================================================================== */
function v41SyncHeroLobby(){
  try{
    const g = v41GradeOf(selectedHero), G0 = GRADES[g];
    const card = qs('#v35heroCard');
    if(card){
      let gb = qs('.v41gb', card);
      if(!gb){
        const nm = qs('.v35cName', card);
        if(nm){ nm.insertAdjacentHTML('beforeend', ' ' + v41GradeBadge(selectedHero)); }
        else { card.insertAdjacentHTML('afterbegin', v41GradeBadge(selectedHero)); }
      } else {
        gb.className = 'v41gb g' + g;
        gb.innerHTML = '<b>' + G0.hanja + '</b>' + G0.name;
      }
    }
    const br = qs('#v35badgeRank');
    if(br){
      const h = HEROES[selectedHero], st = v41State(h.id);
      const txt = V2RANKS[st.rank | 0] + ' · ' + h.sect + ' · ' + GRADES[g].name;
      if(br.textContent !== txt) br.textContent = txt;
    }
    const hc = qs('#herocards');
    if(hc){
      const cur = hc.querySelector('.herocard.sel');
      for(const cardEl of qsa('.herocard', hc)){
        const idx = Number(cardEl.dataset.hero); if(isNaN(idx)) continue;
        const st = v41State(HEROES[idx].id);
        let gb = cardEl.querySelector('.v41gb');
        if(!gb){ gb = document.createElement('span'); gb.setAttribute('aria-hidden', 'true'); cardEl.appendChild(gb); }
        const cls = 'v41gb g' + st.grade;
        if(gb.className !== cls){ gb.className = cls; gb.innerHTML = '<b>' + GRADES[st.grade].hanja + '</b>' + GRADES[st.grade].name; }
      }
    }
  }catch(e){}
}
setInterval(function(){ try{ v41SyncHeroLobby(); }catch(e){} }, 850);
try{
  if(typeof window.v35CycleHero === 'function'){
    const prevCycle = window.v35CycleHero;
    window.v35CycleHero = function(){
      const r = prevCycle.apply(this, arguments);
      setTimeout(function(){ try{ v41SyncHeroLobby(); v41DecorateDetail(); v41SyncCP(); }catch(e){} }, 30);
      return r;
    };
  }
}catch(e){}
/* 협객 카드 클릭 선택 시 상세 갱신 */
try{
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest ? e.target.closest('#herocards .herocard') : null;
    if(!b) return;
    setTimeout(function(){ try{ v41DecorateDetail(); v41SyncHeroLobby(); v41SyncCP(); }catch(err){} }, 20);
  });
}catch(e){}

/* ======================================================================
   17. 버전 라벨 V4.1
   ====================================================================== */
function v41Labels(){
  try{
    document.title = '환생했더니 무림에 떨어졌다 V14.1';
    const md = document.querySelector('meta[name="description"]');
    if(md) md.content = '환생했더니 무림에 떨어졌다 V6.0 — 장비 연성·세트 효과 배지·무공 기여도 전투 리포트·신기록 배지·도감 수집률 달성 보상·킬 마일스톤 칭호까지 담은 가로형 무협 성장 액션 로그라이트 (고유 절기 컷인 · 보스 인장 · 보옥 스킨 상점)';
    const sm = qs('.v35brand small'); if(sm) sm.textContent = 'V6.0';
    const bd = qs('#v3titleBadge'); if(bd) bd.textContent = '江 湖 特 攻 隊 · V6.0  강호의 길';
    const strong = qs('#v2campbar strong'); if(strong) strong.textContent = '강호의 길 · V6.0';
    qsa('.v22head small').forEach(function(el){ if(/V\d\.\d/.test(el.textContent)) el.textContent = 'V6.0'; });
    const bl = qs('#breaklabel'); if(bl && bl.textContent.indexOf('경공') >= 0) bl.textContent = '파쇄 — 고유 절기로 크게 부순다';
    try{ v41RemoveDashUI(); }catch(e){}
  }catch(e){}
}
v41Labels();
setTimeout(v41Labels, 300); setTimeout(v41Labels, 1200); setTimeout(v41Labels, 2500);
setInterval(function(){ try{ v41Labels(); v41SyncCP(); }catch(e){} }, 700);

/* 경공(대시) UI 완전 제거 — 고유 절기 버튼 하나만 남긴다 */
function v41RemoveDashUI(){
  try{ const d = qs('#v4dash'); if(d && d.parentNode) d.parentNode.removeChild(d); }catch(e){}
  try{ const b = qs('#dashbtn'); if(b){ b.setAttribute('aria-hidden', 'true'); b.tabIndex = -1; b.hidden = true; b.disabled = true; b.style.display = 'none'; } }catch(e){}
  try{ const c = qs('#dashcd'); if(c && c.parentNode) c.parentNode.style.display = 'none'; }catch(e){}
}
try{ v41RemoveDashUI(); }catch(e){}

/* 초기 마운트 */
setTimeout(function(){
  try{ v41RemoveDashUI(); v41SyncCP(); v41DecorateMapNodes(); v41MountZoom(); v41SyncHeroLobby(); }catch(e){}
}, 200);
setTimeout(function(){
  try{ if(typeof buildHeroCards === 'function') buildHeroCards(); }catch(e){}
}, 500);
try{
  const pushKey = function(){ try{ v41DecorateHeroCards(); }catch(e){} };
  qsa('#herocards .herocard').forEach(function(c){ c.addEventListener('click', function(){ setTimeout(pushKey, 10); }); });
}catch(e){}

/* ======================================================================
   18. 테스트 훅
   ====================================================================== */
window.__V41 = {
  grades: GRADES,
  gradeOf: v41GradeOf,
  gradeMult: v41GradeMult,
  pull: v41Pull,
  gradeUp: v41GradeUp,
  shopMode: function(m){ V41.shopMode = (m === 'gacha') ? 'gacha' : 'items'; if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v41RenderShop(); },
  renderShop: v41RenderShop,
  cp: v41CP,
  zoom: function(){ return window.v34Zoom ? window.v34Zoom.get() : 1; },
  mapNodes: function(){ return qsa('#v34nodes .v34node').length; },
  mapNodeInfo: function(st){
    const b = qs('#v34nodes .v34node[data-stage="' + st + '"]'); if(!b) return null;
    const gd = b.querySelector('.v41grade');
    return { locked:b.classList.contains('locked'), cleared:b.classList.contains('cleared'), frontier:b.classList.contains('frontier'), sel:b.classList.contains('sel'),
      grade: gd ? gd.textContent : '', hasRing: !!b.querySelector('.v41ring'), hasLock: !!b.querySelector('.v41lock') };
  },
  castUlt: function(){ if(G && G.v2){ G.v2.charge = 100; } v41Cast(); return V41.lastUlt; },
  get lastUlt(){ return V41.lastUlt; },
  ultList: Object.keys(ULT_FN),
  newWeapons: Object.keys(V41_NEW_W),
  music: function(){ return { mode:Music24._v41mode, step:Music24._v41step, bpm:Music24._v41bpm }; },
  state: V41,
  heroState: function(i){ const st = v41State(HEROES[i].id); return { grade:st.grade, cards:st.cards, rank:st.rank, exp:st.exp, talents:st.talents.slice(0), equipped:Object.assign({}, st.equipped) }; },
  loadoutHero: function(i){ const prev = selectedHero; selectedHero = i; const r = v2Loadout().map(function(g){ return g ? { id:g.id, slot:g.slot, rarity:g.rarity, variant:g.variant, name:v2GearName(g) } : null; }); selectedHero = prev; return r; },
  giveResources: function(s, t){ v2.silver = (v2.silver || 0) + (s || 0); v2.stones = (v2.stones || 0) + (t || 0); try{ v2Save(); if(window.v22Wallet) window.v22Wallet(); }catch(e){} if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v41RenderShop(); },
  fireTestWeapon: function(id, lvl){ if(!G || !G.weapons) return false; G.weapons[id] = lvl || 3; G.timers[id] = 0; return true; },
  simState: function(){ return { fx:V41.fx.length, projs:V41.projs.length, pending:V41.pending.length, orbitals:V41.orbitals.length,
    ricochet:V41.shots.ricochet.length, fissure:V41.shots.fissure.length, beam:V41.shots.beam.length, htal:V41.shots.htal.length, spiral:V41.shots.spiral.length, meteor:V41.shots.meteor.length }; },
  itemCount: function(){ return V41_ITEM_DB.reduce(function(a, d){ return a + d.tiers.reduce(function(x, r){ return x + r.length; }, 0); }, 0); }
};


/* ======================================================================
   19. 디아블로 · 패스오브엑자일식 페이퍼돌 장비창 (V4.1 · 추가 요구 #13)
   ====================================================================== */
const V41_DOLL_CSS = `
#v2camp.v41dollOn .v2panel{ width:min(1220px,98vw)!important; height:calc(100dvh - 10px)!important; max-height:calc(100dvh - 10px)!important; }
#v2camp.v41dollOn .v2header{ padding:8px 16px 6px!important; }
#v2camp.v41dollOn .v2header h2{ font-size:19px!important; }
#v2camp.v41dollOn .v2tabs{ padding:0 12px 6px!important; }
#v2camp.v41dollOn #v2body{ padding:0!important; overflow:hidden!important; display:flex; flex-direction:column; flex:1 1 auto; min-height:0; }
.v41doll{ flex:1 1 auto; min-height:0; display:flex; flex-direction:column; gap:6px; padding:6px 10px 8px; font-family:"Noto Sans KR",sans-serif; color:#efe6d6; }
.v41dollTop{ flex:0 0 auto; display:flex; align-items:center; gap:8px; height:32px; }
.v41dollTop .hvBtn{ width:30px; height:30px; border-radius:8px; border:1px solid rgba(231,200,126,.4); background:rgba(20,16,14,.7); color:#ffe1a8; font-size:18px; font-weight:900; cursor:pointer; line-height:1; }
.v41dollHeroName{ display:flex; align-items:center; gap:6px; font:900 15px/1 "Noto Serif KR",serif; color:#fff0d0; white-space:nowrap; }
.v41dollHeroName small{ font:700 10px/1 "Noto Sans KR",sans-serif; color:#c9b08a; }
.v41dollMiniStats{ display:none; font-size:9px; color:#c8d8cf; white-space:nowrap; }
.v41dollMsg{ margin-left:auto; font-size:10.5px; font-weight:800; color:#ffe1a8; background:rgba(10,8,8,.6); border:1px solid rgba(231,200,126,.3); border-radius:999px; padding:4px 10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:46%; }
.v41dollMain{ flex:1 1 auto; min-height:0; display:grid; grid-template-columns:minmax(0,1fr) 270px; gap:8px; }
.v41dollStage{ position:relative; min-height:0; display:grid; grid-template-columns:104px minmax(0,1fr) 104px; align-items:stretch; gap:8px; padding:6px 8px; border-radius:12px; border:1px solid rgba(231,200,126,.22);
  background: radial-gradient(ellipse at 50% 42%, rgba(120,90,50,.28), transparent 62%), linear-gradient(180deg, rgba(28,22,18,.85), rgba(12,10,10,.92)); overflow:hidden; }
.v41dollStage::before{ content:""; position:absolute; inset:0; background: radial-gradient(circle at 50% 46%, rgba(240,207,134,.10), transparent 46%); pointer-events:none; }
.v41dollCol{ display:flex; flex-direction:column; gap:6px; min-height:0; }
.v41dollSlot{ position:relative; flex:1 1 0; min-height:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; padding:3px 4px; border-radius:10px; cursor:pointer; color:#e8dcc4; font-family:inherit;
  border:1px solid var(--rarity,#8a7a5a); background:linear-gradient(180deg, rgba(34,27,22,.92), rgba(16,13,12,.95)); box-shadow: inset 0 0 0 1px rgba(255,240,200,.05), 0 3px 8px rgba(0,0,0,.45); transition: box-shadow .16s, transform .16s, border-color .16s; overflow:hidden; }
.v41dollSlot.empty{ border-style:dashed; border-color:rgba(190,170,130,.36); color:#8f8068; }
.v41dollSlot .sl{ position:absolute; left:6px; top:4px; font:900 8px/1 "Noto Sans KR",sans-serif; letter-spacing:.04em; color:#d9c39a; opacity:.92; }
.v41dollSlot.empty .sl{ color:#9b8a6e; }
.v41dollSlot .ic{ display:flex; width:100%; height:64%; align-items:center; justify-content:center; }
.v41dollSlot.empty .ic{ opacity:.26; }
.v41dollSlot .ic svg{ height:100%; max-height:62px; width:auto; aspect-ratio:1; }
.v41dollSlot .nm{ font:900 9.5px/1.1 "Noto Sans KR",sans-serif; max-width:100%; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#f6e8cd; }
.v41dollSlot.empty .nm{ font-weight:700; font-size:8.5px; color:#9b8a6e; }
.v41dollSlot .lv{ position:absolute; right:5px; top:4px; font:900 8.5px/1 "Noto Sans KR",sans-serif; color:#ffe08a; }
.v41dollSlot.filled{ border-width:1.4px; }
.v41dollSlot.filled::after{ content:""; position:absolute; inset:0; background: linear-gradient(135deg, rgba(240,207,134,.16), transparent 55%); pointer-events:none; }
.v41dollSlot.sel{ box-shadow: 0 0 0 2px #ffe9b0, 0 0 16px rgba(255,210,120,.45); }
.v41dollSlot.drop-ok{ border-color:#8fe3b8!important; box-shadow: 0 0 0 2px #8fe3b8, 0 0 22px rgba(110,231,183,.65)!important; transform: scale(1.035); }
.v41dollSlot.drop-no{ border-color:#ff6b6b!important; box-shadow: 0 0 0 2px #ff6b6b!important; }
.v41dollStage.pulse .v41dollSlot{ animation: v41slotPulse 0.9s ease-in-out 2; }
@keyframes v41slotPulse{ 0%,100%{ box-shadow: inset 0 0 0 1px rgba(255,240,200,.05), 0 3px 8px rgba(0,0,0,.45); } 50%{ box-shadow: 0 0 0 2px #ffe9b0, 0 0 20px rgba(255,210,120,.6); border-color:#ffe9b0; } }
.v41dollCenter{ position:relative; min-width:0; min-height:0; display:flex; align-items:flex-end; justify-content:center; cursor:pointer; border-radius:10px; border:1px solid transparent; overflow:hidden; }
.v41dollCenter::before{ content:""; position:absolute; inset:-6%; background-image:var(--heroimg,none); background-size:cover; background-position:50% 16%; filter: blur(11px) brightness(.58) saturate(1.08); opacity:.85; pointer-events:none; }
.v41dollCenter::after{ content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(10,8,8,.25), transparent 30%, transparent 62%, rgba(10,8,8,.72)); pointer-events:none; z-index:1; }
.v41dollCenter:hover{ border-color: rgba(231,200,126,.28); }
.v41dollCenter img{ position:relative; z-index:2; max-height:100%; max-width:100%; height:100%; object-fit:contain; object-position:50% 100%; filter: drop-shadow(0 0 18px rgba(0,0,0,.85)) drop-shadow(0 0 10px rgba(240,207,134,.25)); pointer-events:none; }
.v41dollAura{ position:absolute; left:50%; bottom:2%; width:74%; height:24%; transform:translateX(-50%); border-radius:50%; background: radial-gradient(ellipse, rgba(240,207,134,.4), rgba(240,207,134,.08) 55%, transparent 72%); filter: blur(2px); z-index:1; }
.v41dollCharHint{ position:absolute; z-index:3; left:50%; bottom:4px; transform:translateX(-50%); font-size:8px; font-weight:700; color:#d9c39a; background:rgba(8,6,6,.62); border-radius:999px; padding:2px 7px; white-space:nowrap; opacity:.85; pointer-events:none; }
.v41dollSide{ min-height:0; display:flex; flex-direction:column; gap:6px; }
.v41dollStats{ flex:0 0 auto; border:1px solid rgba(231,200,126,.2); border-radius:10px; padding:6px 8px; background:rgba(18,14,12,.78); }
.v41dollStats .ssGrid{ display:grid; grid-template-columns:repeat(4,1fr); gap:4px; }
.v41dollStats .ss{ background:rgba(255,240,200,.05); border:1px solid rgba(231,200,126,.14); border-radius:6px; padding:3px 4px; text-align:center; }
.v41dollStats .ss small{ display:block; font-size:8px; color:#b9a888; font-weight:700; }
.v41dollStats .ss b{ font-size:11px; color:#fff0cf; }
.v41dollStats .sets{ margin-top:5px; display:flex; gap:4px; flex-wrap:wrap; }
.v41dollStats .setChip{ font-size:8px; font-weight:800; color:#a99a80; border:1px solid rgba(231,200,126,.18); border-radius:999px; padding:2px 6px; }
.v41dollStats .setChip.on{ color:#ffe08a; border-color:#ffd98c; background:rgba(240,207,134,.12); }
.v41dollSel{ flex:1 1 auto; min-height:0; overflow:auto; border:1px solid rgba(231,200,126,.2); border-radius:10px; padding:6px 8px; background:rgba(18,14,12,.78); font-size:10px; }
.v41dollSel h5{ margin:0 0 4px; font:900 11px/1.2 "Noto Serif KR",serif; color:#ffe6b8; }
.v41dollSel .row{ display:flex; align-items:center; gap:6px; }
.v41dollSel .row .ic{ width:36px; height:36px; flex:none; color:var(--rarity,#c8a45d); }
.v41dollSel .row .ic svg{ width:100%; height:100%; }
.v41dollSel .row b{ font:900 12px/1.2 "Noto Serif KR",serif; color:#fff0d0; }
.v41dollSel .row small{ display:block; color:#c9b08a; font-size:9px; font-weight:700; }
.v41dollSel p{ margin:4px 0; color:#d5c6ac; font-size:9.5px; line-height:1.45; }
.v41dollSel .acts{ display:flex; gap:5px; margin-top:5px; }
.v41dollSel .acts button{ flex:1; border-radius:7px; border:1px solid rgba(231,200,126,.4); background:rgba(60,40,24,.7); color:#ffe6b8; font:800 10px/1 "Noto Sans KR",sans-serif; padding:6px 4px; cursor:pointer; }
.v41dollSel .acts button:disabled{ opacity:.4; }
.v41dollSel .tip{ color:#b9a888; font-size:9.5px; line-height:1.5; }
.v41dollInv{ flex:0 0 auto; height:172px; min-height:0; display:flex; flex-direction:column; gap:4px; border:1px solid rgba(231,200,126,.2); border-radius:10px; padding:5px 8px 6px; background:rgba(14,11,10,.82); transition: box-shadow .15s, border-color .15s; }
.v41dollInv.over,.v41dollInv.drop-ok{ border-color:#8fe3b8; box-shadow:0 0 0 1px #8fe3b8, inset 0 0 22px rgba(110,231,183,.22); }
.v41dollInvHead{ flex:0 0 auto; display:flex; align-items:center; gap:5px; }
.v41dollInvHead b{ font:900 11px/1 "Noto Serif KR",serif; color:#ffe6b8; white-space:nowrap; }
.v41dollInvHead .f{ font:800 9px/1 "Noto Sans KR",sans-serif; color:#c9b08a; background:rgba(255,240,200,.06); border:1px solid rgba(231,200,126,.2); border-radius:999px; padding:3px 8px; cursor:pointer; white-space:nowrap; }
.v41dollInvHead .f.on{ color:#1a1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); border-color:#ffe9b0; }
.v41dollInvHead .hint{ margin-left:auto; font-size:9px; font-weight:700; color:#a99a80; white-space:nowrap; }
.v41dollGrid{ flex:1 1 auto; min-height:0; overflow-y:auto; display:grid; grid-template-columns:repeat(auto-fill,minmax(76px,1fr)); gap:5px; align-content:start; padding-right:2px; scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5); }
.v41invTile{ position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; height:66px; padding:2px 3px; border-radius:8px; border:1px solid var(--rarity,#8a7a5a); background:linear-gradient(180deg, rgba(34,27,22,.95), rgba(16,13,12,.96)); cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; font-family:inherit; color:#f0e2c6; overflow:hidden; }
.v41invTile .ic{ height:36px; display:flex; align-items:center; justify-content:center; }
.v41invTile .ic svg{ height:100%; width:auto; aspect-ratio:1; }
.v41invTile .nm{ font:800 8.5px/1.1 "Noto Sans KR",sans-serif; max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.v41invTile .eqb{ position:absolute; left:3px; top:2px; font:900 7px/1 "Noto Sans KR",sans-serif; color:#1a1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); border-radius:4px; padding:2px 3px; }
.v41invTile .ob{ position:absolute; right:3px; top:2px; font:900 7px/1 "Noto Sans KR",sans-serif; color:#cfe3ff; background:rgba(30,50,90,.85); border:1px solid rgba(140,180,255,.5); border-radius:4px; padding:2px 3px; }
.v41invTile .lv{ position:absolute; right:3px; bottom:2px; font:900 7.5px/1 "Noto Sans KR",sans-serif; color:#ffe08a; }
.v41invTile.equipped{ opacity:.6; }
.v41invTile.sel{ box-shadow:0 0 0 2px #ffe9b0, 0 0 12px rgba(255,210,120,.45); }
.v41invTile.dragging{ opacity:.35; }
.v41invTile.emptyTile{ grid-column:1/-1; height:auto; cursor:default; border-style:dashed; color:#9b8a6e; font-size:10px; padding:14px 8px; text-align:center; }
body.v41dragging, body.v41dragging *{ cursor:grabbing!important; }
.v41dragGhost{ position:fixed; z-index:9999; pointer-events:none; transform:translate(-50%,-60%) scale(1.06); display:flex; flex-direction:column; align-items:center; gap:1px; padding:4px 6px; border-radius:9px; border:1.4px solid #ffe9b0; background:rgba(22,17,14,.96); box-shadow:0 8px 24px rgba(0,0,0,.7), 0 0 18px rgba(255,210,120,.4); color:#fff0d0; }
.v41dragGhost svg{ width:46px; height:46px; }
.v41dragGhost span{ font:800 9px/1 "Noto Sans KR",sans-serif; white-space:nowrap; }
.v41dragGhost.ok{ border-color:#8fe3b8; box-shadow:0 0 20px rgba(110,231,183,.6); }
.v41dragGhost.no{ border-color:#ff6b6b; }
#v22nav.v41dock6, #v22nav.v35dock.v41dock6{ grid-template-columns:repeat(6,minmax(0,1fr))!important; }
@media (max-height:520px){
  #v2camp.v41dollOn .v2header{ padding:5px 12px 3px!important; }
  #v2camp.v41dollOn .v2header h2{ font-size:14px!important; }
  #v2camp.v41dollOn .v2tabs{ padding:0 8px 3px!important; }
  #v2camp.v41dollOn .v2tabs button{ min-height:24px!important; font-size:10px!important; padding:2px 4px!important; }
  .v41doll{ padding:3px 5px 4px; gap:3px; }
  .v41dollTop{ height:24px; gap:4px; }
  .v41dollTop .hvBtn{ width:24px; height:24px; font-size:14px; }
  .v41dollHeroName{ font-size:11px; gap:4px; } .v41dollHeroName small{ font-size:8px; } .v41dollHeroName .v41gb{ font-size:7px; padding:2px 4px; }
  .v41dollMsg{ font-size:8.5px; padding:2px 6px; max-width:40%; }
  .v41dollMiniStats{ display:inline; }
  .v41dollMain{ grid-template-columns:minmax(0,1fr); gap:4px; }
  .v41dollSide{ display:none; }
  .v41dollStage{ grid-template-columns:86px minmax(0,1fr) 86px; gap:4px; padding:3px 4px; border-radius:8px; }
  .v41dollCol{ gap:3px; }
  .v41dollSlot{ border-radius:7px; padding:1px 2px; gap:0; }
  .v41dollSlot .sl{ font-size:7px; left:4px; top:2px; }
  .v41dollSlot .ic{ height:58%; } .v41dollSlot .ic svg{ max-height:34px; }
  .v41dollSlot .nm{ font-size:8px; } .v41dollSlot.empty .nm{ font-size:7px; } .v41dollSlot .lv{ font-size:7px; right:3px; top:2px; }
  .v41dollCharHint{ display:none; }
  .v41dollInv{ height:112px; padding:3px 5px 4px; border-radius:8px; gap:3px; }
  .v41dollInvHead b{ font-size:9px; } .v41dollInvHead .f{ font-size:7.5px; padding:2px 5px; } .v41dollInvHead .hint{ font-size:7.5px; }
  .v41dollGrid{ grid-template-columns:repeat(auto-fill,minmax(56px,1fr)); gap:3px; }
  .v41invTile{ height:48px; border-radius:6px; }
  .v41invTile .ic{ height:24px; } .v41invTile .nm{ font-size:7px; } .v41invTile .eqb,.v41invTile .ob{ font-size:6px; padding:1px 2px; }
}
`;
try{
  if(!qs('#v41dollcss')){ const st = document.createElement('style'); st.id = 'v41dollcss'; st.textContent = V41_DOLL_CSS; document.head.appendChild(st); }
}catch(e){}

V41.doll = { filter:-1, selId:null, msg:'', drag:null, pulseT:0 };

function v41DollGearSV(v, rarity){
  let ti = Math.floor((v || 0) / 3), vi = (v || 0) % 3;
  if(ti !== rarity){ ti = rarity | 0; vi = 0; }
  return { ti:ti, vi:vi };
}
function v41DollSlotLabel(i){ return V2SLOTS[i] || ''; }
function v41DollSlotHTML(i, load){
  const g = load[i];
  if(!g){
    return '<button type="button" class="v41dollSlot empty" data-slot="' + i + '" data-v41slot="' + i + '" aria-label="' + V2SLOTS[i] + ' — 빈 장비칸. 장비를 드래그해 장착">'
      + '<span class="sl">' + V2SLOTS[i] + '</span>'
      + '<span class="ic">' + v41ItemIcon(i, 0, 0, '#8f8068') + '</span>'
      + '<span class="nm empty">드래그 장착</span></button>';
  }
  const col = V2COLORS[g.rarity] || '#c8a45d';
  const sv = v41DollGearSV(g.variant, g.rarity);
  const sel = V41.doll.selId === g.id;
  return '<button type="button" class="v41dollSlot filled' + (sel ? ' sel' : '') + '" data-slot="' + i + '" data-gid="' + g.id + '" style="--rarity:' + col + '" aria-label="' + V2SLOTS[i] + ' — ' + v2GearName(g) + ' 장착 중. 탭하면 해제">'
    + '<span class="sl">' + V2SLOTS[i] + '</span>'
    + (g.lvl ? '<span class="lv">+' + g.lvl + '</span>' : '')
    + '<span class="ic">' + v41ItemIcon(g.slot, sv.ti, sv.vi, col) + '</span>'
    + '<span class="nm">' + v2GearName(g) + '</span></button>';
}
function v41DollHTML(){
  const cur = HEROES[selectedHero], st = v41State(cur.id), g = GRADES[st.grade];
  let load = [null, null, null, null, null, null];
  try{ load = v2Loadout(); }catch(e){}
  let totals = null; try{ totals = (typeof v3LoadoutTotals === 'function') ? v3LoadoutTotals() : null; }catch(e){}
  let cp = 0; try{ cp = window.__V41 ? v41CP() : 0; }catch(e){}
  const mini = totals ? ('공격 +' + totals.atk.toFixed(0) + '% · 체력 +' + totals.hp.toFixed(0) + '% · 치명 +' + totals.crit.toFixed(1) + '%p · 공속 +' + totals.haste.toFixed(0) + '%') : '';
  const left = [0, 1, 2].map(function(i){ return v41DollSlotHTML(i, load); }).join('');
  const right = [3, 4, 5].map(function(i){ return v41DollSlotHTML(i, load); }).join('');
  const ss = v41SetState();
  const setNames = ['일반', '희귀', '전설', '신화'];
  let setChips = '';
  for(let r = 3; r >= 0; r--){
    setChips += '<span class="setChip' + (ss.counts[r] >= 2 ? ' on' : '') + '" style="' + (ss.counts[r] >= 2 ? 'border-color:' + V2COLORS[r] + ';color:' + V2COLORS[r] : '') + '">' + setNames[r] + ' ' + ss.counts[r] + '/6</span>';
  }
  const statsHtml = '<div class="v41dollStats"><div class="ssGrid">'
    + '<div class="ss"><small>공격</small><b>+' + (totals ? totals.atk.toFixed(0) : 0) + '%</b></div>'
    + '<div class="ss"><small>체력</small><b>+' + (totals ? totals.hp.toFixed(0) : 0) + '%</b></div>'
    + '<div class="ss"><small>치명</small><b>+' + (totals ? totals.crit.toFixed(1) : 0) + '%p</b></div>'
    + '<div class="ss"><small>공속</small><b>+' + (totals ? totals.haste.toFixed(0) : 0) + '%</b></div>'
    + '</div><div class="sets">' + setChips + '</div>'
    + '<div style="margin-top:4px;font-size:8.5px;color:#a99a80;font-weight:700">추가 투사체 +' + (totals ? totals.proj : 0) + ' · 자석 +' + (totals ? Math.round(totals.mag * 100) : 0) + '% · 절기 충전 +' + (totals ? totals.chg.toFixed(0) : 0) + '% · ' + cur.name + ' 전용</div></div>';

  /* 선택 상세 */
  let selHtml = '<h5>장비 안내</h5><p class="tip">· 아래 <b>보유 장비</b>를 <b>드래그</b>해 캐릭터 주변 같은 부위 칸에 놓으면 장착됩니다.<br>· 모바일에서는 <b>탭</b>으로도 바로 장착/해제됩니다.<br>· 캐릭터를 누르면 장비칸 6곳이 빛납니다.<br>· 장착 중인 칸을 아래로 드래그하면 해제됩니다.</p>';
  const selG = V41.doll.selId ? v2.gear.find(function(x){ return x.id === V41.doll.selId; }) : null;
  if(selG){
    const sv = v41DollGearSV(selG.variant, selG.rarity);
    const col = V2COLORS[selG.rarity] || '#c8a45d';
    const d = v41ItemDef(selG.slot, sv.ti, sv.vi);
    const eqHere = (function(){ try{ return v2.slots[selG.slot] === selG.id; }catch(e){ return false; } })();
    const owner = (function(){ try{ return window.v35GearOwner ? window.v35GearOwner(selG.id) : null; }catch(e){ return null; } })();
    const upCost = v2GearCost(selG);
    let stat = ''; try{ stat = v2GearStat(selG); }catch(e){}
    selHtml = '<h5>' + v2GearName(selG) + '</h5>'
      + '<div class="row"><span class="ic">' + v41ItemIcon(selG.slot, sv.ti, sv.vi, col) + '</span><div><b>' + (d ? d.name : '장비') + '</b><small>' + (d ? d.hanja + ' ' + d.label : '') + ' · ' + V2SLOTS[selG.slot] + (selG.lvl ? ' · +' + selG.lvl : '') + '</small></div></div>'
      + (d ? '<p>' + d.lore + '</p>' : '')
      + '<p style="color:#ffe1a8">' + stat + (owner && owner.id !== cur.id ? ' · <span style="color:#9fc4ff">' + owner.name + ' 장착 중</span>' : eqHere ? ' · <span style="color:#8fe3b8">장착 중</span>' : '') + '</p>'
      + '<div class="acts">'
      + (eqHere ? '<button type="button" data-v41dollunequip="' + selG.slot + '">해제</button>' : '<button type="button" data-v41dollequip="' + selG.id + '">' + (owner && owner.id !== cur.id ? owner.name + '에게서 회수' : '장착') + '</button>')
      + '<button type="button" data-v41dollup="' + selG.id + '" ' + (selG.lvl < 10 && v2.silver >= upCost ? '' : 'disabled') + '>' + (selG.lvl >= 10 ? '최고 강화' : '강화 · 은전 ' + upCost.toLocaleString()) + '</button>'
      + '</div>';
  }

  /* 인벤토리 */
  const flt = V41.doll.filter;
  const items = v2.gear.filter(function(x){ return flt < 0 || x.slot === flt; }).slice().sort(function(a, b){
    const ea = (load[a.slot] === a) ? 1 : 0, eb = (load[b.slot] === b) ? 1 : 0;
    return (ea - eb) || (b.rarity - a.rarity) || ((b.lvl || 0) - (a.lvl || 0)) || (a.slot - b.slot);
  });
  let tiles = '';
  for(const it of items){
    const sv = v41DollGearSV(it.variant, it.rarity);
    const col = V2COLORS[it.rarity] || '#c8a45d';
    const eqHere = load[it.slot] === it;
    let owner = null; try{ owner = window.v35GearOwner ? window.v35GearOwner(it.id) : null; }catch(e){}
    const sel = V41.doll.selId === it.id;
    tiles += '<button type="button" class="v41invTile' + (eqHere ? ' equipped' : '') + (sel ? ' sel' : '') + '" data-gid="' + it.id + '" data-slot="' + it.slot + '" style="--rarity:' + col + '" title="' + v2GearName(it) + ' · ' + V2SLOTS[it.slot] + ' — 드래그 또는 탭으로 장착">'
      + (eqHere ? '<span class="eqb">장착중</span>' : (owner && owner.id !== cur.id ? '<span class="ob">' + owner.name + '</span>' : ''))
      + '<span class="ic">' + v41ItemIcon(it.slot, sv.ti, sv.vi, col) + '</span>'
      + '<span class="nm">' + v2GearName(it) + '</span>'
      + (it.lvl ? '<span class="lv">+' + it.lvl + '</span>' : '')
      + '</button>';
  }
  if(!tiles) tiles = '<div class="v41invTile emptyTile">보유 장비가 없습니다 — 병기점 · 만물상에서 구매하거나 전투에서 획득하세요.</div>';
  const filters = [[-1, '전체']].concat(V2SLOTS.map(function(s, i){ return [i, s]; })).map(function(f){
    return '<button type="button" class="f' + (flt === f[0] ? ' on' : '') + '" data-v41dollfilter="' + f[0] + '">' + f[1] + '</button>';
  }).join('');

  return '<div class="v41doll" id="v41doll">'
    + '<div class="v41dollTop">'
    + '<button type="button" class="hvBtn" data-v41dollhero="-1" aria-label="이전 협객">‹</button>'
    + '<div class="v41dollHeroName"><b>' + cur.name + '</b> ' + v41GradeBadge(selectedHero) + '<small>' + cur.sect + ' · ' + V2RANKS[st.rank | 0] + ' · 전투력 ' + Number(cp).toLocaleString() + '</small></div>'
    + '<button type="button" class="hvBtn" data-v41dollhero="1" aria-label="다음 협객">›</button>'
    + '<span class="v41dollMiniStats">' + mini + '</span>'
    + '<div class="v41dollMsg" role="status" id="v41dollMsg">' + (V41.doll.msg || (cur.name + ' 전용 장비창 · 6칸 모두 개별 장착')) + '</div>'
    + '</div>'
    + '<div class="v41dollMain">'
    + '  <div class="v41dollStage" id="v41dollStage">'
    + '    <div class="v41dollCol left">' + left + '</div>'
    + '    <div class="v41dollCenter" id="v41dollChar" role="button" tabindex="0" style="--heroimg:url(\'' + cur.img + '\')" aria-label="' + cur.name + ' — 누르면 장비칸이 빛납니다"><div class="v41dollAura"></div><img src="' + cur.img + '" alt="' + cur.name + '" draggable="false"><span class="v41dollCharHint">캐릭터를 누르면 장비칸 강조</span></div>'
    + '    <div class="v41dollCol right">' + right + '</div>'
    + '  </div>'
    + '  <aside class="v41dollSide">' + statsHtml + '<div class="v41dollSel" id="v41dollSel">' + selHtml + '</div></aside>'
    + '</div>'
    + '<div class="v41dollInv" id="v41dollInv">'
    + '  <div class="v41dollInvHead"><b>보유 장비 ' + v2.gear.length + '/100</b>' + filters + '<span class="hint">드래그 → 칸에 놓기 · 탭 → 바로 장착</span></div>'
    + '  <div class="v41dollGrid" id="v41dollGrid">' + tiles + '</div>'
    + '</div>'
    + '</div>';
}

function v41RenderDoll(){
  const body = qs('#v2body'), camp = qs('#v2camp');
  if(!body || !camp) return;
  let sc = 0; try{ const gr = qs('#v41dollGrid'); if(gr) sc = gr.scrollTop; }catch(e){}
  camp.classList.add('v41dollOn');
  body.innerHTML = v41DollHTML();
  try{ const gr = qs('#v41dollGrid'); if(gr) gr.scrollTop = sc; }catch(e){}
  const h2 = camp.querySelector('.v2header h2');
  if(h2) h2.innerHTML = '<span class="v33-title-ico">' + v33Icon('shop', '#f0cf86') + '</span>' + '장비 · 페이퍼돌';
  const w = qs('#v2campwallet');
  if(w) w.textContent = '은전 ' + v2.silver.toLocaleString() + ' · 영석 ' + v2.stones.toLocaleString();
}
function v41DollToast(msg, keep){
  V41.doll.msg = msg;
  try{ const m = qs('#v41dollMsg'); if(m) m.textContent = msg; }catch(e){}
  if(V41.doll._t) clearTimeout(V41.doll._t);
  if(!keep) V41.doll._t = setTimeout(function(){ try{ const m = qs('#v41dollMsg'); if(m) m.textContent = HEROES[selectedHero].name + ' 전용 장비창 · 6칸 모두 개별 장착'; }catch(e){} }, 2800);
}
function v41DollCharPulse(){
  try{
    const st = qs('#v41dollStage'); if(!st) return;
    st.classList.remove('pulse'); void st.offsetWidth; st.classList.add('pulse');
    v41DollToast(HEROES[selectedHero].name + ' — 장착 칸 6곳이 빛납니다! 빈 칸에 장비를 드래그하세요');
    try{ AudioSys.tone(523, 0.14, 'triangle', 0.05, 784, true); }catch(e){}
    setTimeout(function(){ try{ st.classList.remove('pulse'); }catch(e){} }, 1900);
  }catch(e){}
}
function v41DollEquip(gearId){
  const g = v2.gear.find(function(x){ return x.id === gearId; }); if(!g) return false;
  const cur = HEROES[selectedHero];
  let owner = null; try{ owner = window.v35GearOwner ? window.v35GearOwner(g.id) : null; }catch(e){}
  try{ v2.slots[g.slot] = g.id; }catch(e){ return false; }
  V41.doll.selId = g.id;
  v41DollToast((owner && owner.id !== cur.id ? owner.name + '에게서 회수 → ' : '') + cur.name + ' · ' + v2GearName(g) + ' 장착!');
  try{ AudioSys.tone(660, 0.15, 'triangle', 0.07, 990, true); }catch(e){}
  v2Save(); try{ v41Save(); }catch(e){}
  try{ v41SyncCP(); v41SyncHeroLobby(); buildDetail(); }catch(e){}
  v41RenderDoll();
  return true;
}
function v41DollUnequip(slotIdx){
  const cur = HEROES[selectedHero];
  let name = V2SLOTS[slotIdx];
  try{ const g = (typeof v2.slots[slotIdx] === 'number') ? v2.gear.find(function(x){ return x.id === v2.slots[slotIdx]; }) : null; if(g) name = v2GearName(g); v2.slots[slotIdx] = null; }catch(e){}
  v41DollToast(cur.name + ' · ' + name + ' 해제');
  try{ AudioSys.tone(440, 0.12, 'triangle', 0.05, 330, true); }catch(e){}
  v2Save(); try{ v41Save(); }catch(e){}
  try{ v41SyncCP(); v41SyncHeroLobby(); buildDetail(); }catch(e){}
  v41RenderDoll();
}
function v41DollUpgrade(gearId){
  const g = v2.gear.find(function(x){ return x.id === gearId; }); if(!g) return;
  const cost = v2GearCost(g);
  if(g.lvl >= 10 || v2.silver < cost){ v41DollToast('은전이 부족합니다 (필요 ' + cost.toLocaleString() + ')'); return; }
  v2.silver -= cost; g.lvl++;
  V41.doll.selId = g.id;
  v41DollToast(v2GearName(g) + ' 강화 성공 · 은전 −' + cost.toLocaleString());
  try{ AudioSys.tone(784, 0.2, 'triangle', 0.08, 1047, true); }catch(e){}
  v2Save(); try{ v41Save(); }catch(e){}
  try{ v41SyncCP(); buildDetail(); }catch(e){}
  v41RenderDoll();
}

/* ---- 포인터 드래그&드롭 (마우스 + 터치 공용) ---- */
function v41DollClearHi(){
  qsa('.v41dollSlot.drop-ok, .v41dollSlot.drop-no').forEach(function(s){ s.classList.remove('drop-ok', 'drop-no'); });
  const inv = qs('#v41dollInv'); if(inv) inv.classList.remove('drop-ok', 'over');
  const gh = qs('.v41dragGhost'); if(gh && gh.parentNode) gh.parentNode.removeChild(gh);
  qsa('.dragging').forEach(function(el){ el.classList.remove('dragging'); });
  try{ document.body.classList.remove('v41dragging'); }catch(e){}
}
function v41DollPointerDown(e){
  const doll = qs('#v41doll'); if(!doll) return;
  if(e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
  const tile = e.target.closest ? e.target.closest('.v41invTile[data-gid]') : null;
  const slotEl = e.target.closest ? e.target.closest('.v41dollSlot.filled') : null;
  let src = null, gearId = 0, slotIdx = -1;
  if(tile){ src = 'inv'; gearId = Number(tile.dataset.gid); }
  else if(slotEl){ src = 'slot'; gearId = Number(slotEl.dataset.gid); slotIdx = Number(slotEl.dataset.slot); }
  else return;
  V41.doll.drag = { src:src, gearId:gearId, slotIdx:slotIdx, x0:e.clientX, y0:e.clientY, active:false, pointerId:e.pointerId, target:null, ghost:null };
  window.addEventListener('pointermove', v41DollPointerMove, true);
  window.addEventListener('pointerup', v41DollPointerUp, true);
  window.addEventListener('pointercancel', v41DollPointerUp, true);
}
function v41DollPointerMove(e){
  const d = V41.doll.drag; if(!d || (e.pointerId !== undefined && e.pointerId !== d.pointerId)) return;
  const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
  if(!d.active && Math.hypot(dx, dy) > 7){
    d.active = true;
    try{ document.body.classList.add('v41dragging'); }catch(err){}
    const g = v2.gear.find(function(x){ return x.id === d.gearId; });
    if(!g){ V41.doll.drag = null; return; }
    const sv = v41DollGearSV(g.variant, g.rarity), col = V2COLORS[g.rarity] || '#c8a45d';
    const gh = document.createElement('div'); gh.className = 'v41dragGhost';
    gh.style.setProperty('--rarity', col);
    gh.innerHTML = v41ItemIcon(g.slot, sv.ti, sv.vi, col) + '<span>' + v2GearName(g) + ' · ' + V2SLOTS[g.slot] + '</span>';
    document.body.appendChild(gh); d.ghost = gh;
    const srcEl = d.src === 'inv' ? qs('.v41invTile[data-gid="' + d.gearId + '"]') : qs('.v41dollSlot[data-slot="' + d.slotIdx + '"]');
    if(srcEl) srcEl.classList.add('dragging');
  }
  if(!d.active) return;
  if(e.cancelable) e.preventDefault();
  if(d.ghost){ d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px'; }
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const slotEl = el && el.closest ? el.closest('.v41dollSlot') : null;
  const invEl = el && el.closest ? el.closest('#v41dollInv') : null;
  qsa('.v41dollSlot.drop-ok, .v41dollSlot.drop-no').forEach(function(s){ s.classList.remove('drop-ok', 'drop-no'); });
  const invBox = qs('#v41dollInv'); if(invBox) invBox.classList.remove('drop-ok');
  d.target = null;
  const g = v2.gear.find(function(x){ return x.id === d.gearId; });
  if(slotEl && g){
    const ok = (Number(slotEl.dataset.slot) === g.slot) && d.src === 'inv';
    slotEl.classList.add(ok ? 'drop-ok' : 'drop-no');
    if(d.ghost){ d.ghost.classList.toggle('ok', ok); d.ghost.classList.toggle('no', !ok); }
    d.target = { kind:'slot', slot:Number(slotEl.dataset.slot), ok:ok };
  } else if(invEl && d.src === 'slot'){
    if(invBox) invBox.classList.add('drop-ok');
    if(d.ghost){ d.ghost.classList.add('ok'); d.ghost.classList.remove('no'); }
    d.target = { kind:'inv', ok:true };
  } else if(d.ghost){ d.ghost.classList.remove('ok', 'no'); }
}
function v41DollPointerUp(e){
  const d = V41.doll.drag; if(!d || (e.pointerId !== undefined && e.pointerId !== d.pointerId)) return;
  window.removeEventListener('pointermove', v41DollPointerMove, true);
  window.removeEventListener('pointerup', v41DollPointerUp, true);
  window.removeEventListener('pointercancel', v41DollPointerUp, true);
  V41.doll.drag = null;
  const wasActive = d.active, tgt = d.target, src = d.src, gid = d.gearId, sidx = d.slotIdx;
  v41DollClearHi();
  if(!wasActive) return; /* 탭은 click 이벤트에서 처리 */
  try{ window.__v41DollSuppressClick = true; setTimeout(function(){ window.__v41DollSuppressClick = false; }, 80); }catch(err){}
  if(!tgt) return;
  if(tgt.kind === 'slot' && tgt.ok){ v41DollEquip(gid); }
  else if(tgt.kind === 'slot' && !tgt.ok){
    const g = v2.gear.find(function(x){ return x.id === gid; });
    v41DollToast((g ? v2GearName(g) + '은(는) ' + V2SLOTS[g.slot] + ' 부위 전용입니다!' : '이 칸에는 장착할 수 없습니다'));
    try{ AudioSys.tone(180, 0.16, 'sawtooth', 0.05, 120, true); }catch(err){}
  } else if(tgt.kind === 'inv' && src === 'slot'){ v41DollUnequip(sidx); }
}

/* ---- 탭(클릭) 폴백 · 버튼 처리 ---- */
try{
  document.addEventListener('click', function(e){
    if(!qs('#v41doll')) return;
    if(e.target && e.target.closest && e.target.closest('.v41dollInvHead .f')){
      const fb = e.target.closest('.v41dollInvHead .f'); V41.doll.filter = Number(fb.dataset.v41dollfilter); v41RenderDoll(); return;
    }
    const heroBtn = e.target && e.target.closest ? e.target.closest('[data-v41dollhero]') : null;
    if(heroBtn){
      const d = Number(heroBtn.dataset.v41dollhero) || 1;
      selectedHero = (selectedHero + d + HEROES.length) % HEROES.length;
      try{ v2Save(); buildHeroCards(); buildDetail(); buildStageUI(); newGame(selectedHero, selectedStage); }catch(err){}
      V41.doll.selId = null;
      v41DollToast(HEROES[selectedHero].name + ' 장비창 — 이 협객만의 레벨·경지·장비', true);
      try{ v41SyncCP(); v41SyncHeroLobby(); }catch(err){}
      v41RenderDoll(); return;
    }
    if(e.target && e.target.closest && e.target.closest('#v41dollChar')){ v41DollCharPulse(); return; }
    const eqBtn = e.target && e.target.closest ? e.target.closest('[data-v41dollequip]') : null;
    if(eqBtn){ v41DollEquip(Number(eqBtn.dataset.v41dollequip)); return; }
    const unBtn = e.target && e.target.closest ? e.target.closest('[data-v41dollunequip]') : null;
    if(unBtn){ v41DollUnequip(Number(unBtn.dataset.v41dollunequip)); return; }
    const upBtn = e.target && e.target.closest ? e.target.closest('[data-v41dollup]') : null;
    if(upBtn){ v41DollUpgrade(Number(upBtn.dataset.v41dollup)); return; }
    if(window.__v41DollSuppressClick){ window.__v41DollSuppressClick = false; return; }
    const tile = e.target && e.target.closest ? e.target.closest('.v41invTile[data-gid]') : null;
    if(tile){
      const gid = Number(tile.dataset.gid);
      const g = v2.gear.find(function(x){ return x.id === gid; }); if(!g) return;
      let curEq = null; try{ curEq = v2.slots[g.slot]; }catch(err){}
      if(curEq === g.id) v41DollUnequip(g.slot); else v41DollEquip(g.id);
      return;
    }
    const slotEl = e.target && e.target.closest ? e.target.closest('.v41dollSlot') : null;
    if(slotEl){
      if(slotEl.classList.contains('filled')){
        V41.doll.selId = Number(slotEl.dataset.gid); v41RenderDoll();
      } else {
        v41DollToast(V2SLOTS[Number(slotEl.dataset.slot)] + ' 칸 — 아래 보유 장비를 드래그하거나 탭하세요');
        try{ const st = qs('#v41dollStage'); if(st){ st.classList.remove('pulse'); void st.offsetWidth; st.classList.add('pulse'); setTimeout(function(){ st.classList.remove('pulse'); }, 1200); } }catch(err){}
      }
      return;
    }
  });
  document.addEventListener('pointerdown', v41DollPointerDown, { passive:false });
  /* 키보드 접근성: 캐릭터 Enter/Space 강조 */
  document.addEventListener('keydown', function(e){
    if((e.key === 'Enter' || e.key === ' ') && e.target && e.target.id === 'v41dollChar'){ e.preventDefault(); v41DollCharPulse(); }
  });
}catch(e){}

/* ---- 하단 도크에 '장비' 탭 추가 ---- */
function v41AddDockGear(){
 if(window.__V53_FLIP)return;
  try{
    const nav = qs('#v22nav'); if(!nav) return;
    nav.classList.add('v41dock6');
    if(qs('#v22nav button[data-page="gear"]')) return;
    const b = document.createElement('button'); b.dataset.page = 'gear'; b.setAttribute('type', 'button');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v6c0 4.4 3 7.7 7.5 9 4.5-1.3 7.5-4.6 7.5-9V6Z"/><path d="M12 7.5 9 11l3 3.2 3-3.2Z"/><path d="M9 17h6"/></svg><span>장비</span>';
    const shopBtn = nav.querySelector('button[data-page="shop"]');
    if(shopBtn) nav.insertBefore(b, shopBtn); else nav.appendChild(b);
  }catch(e){}
}
try{ v41AddDockGear(); }catch(e){}
try{ setTimeout(function(){ v41AddDockGear(); }, 400); }catch(e){}

/* ---- v22Page 래핑: 도크 '장비' → 장비 탭으로 성장 관리 열기 (기존 경로 보장) ---- */
try{
  if(typeof window.v22Page === 'function'){
    const prevPage41 = window.v22Page;
    window.v22Page = function(page){
      if(page === 'gear'){ try{ if(typeof v23OpenProgress === 'function') v23OpenProgress('gear'); return; }catch(e){} }
      return prevPage41.apply(this, arguments);
    };
  }
}catch(e){}

/* 테스트 훅 보강 */
try{
  if(window.__V41){
    window.__V41.openDoll = function(){ try{ if(qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) qs('#v2close').click(); }catch(e){} try{ if(typeof v23OpenProgress === 'function') v23OpenProgress('gear'); else window.v22Page('gear'); }catch(e){} try{ v2Tab = 'gear'; v2RenderCamp(); }catch(e){} };
    window.__V41.dollInfo = function(){
      const d = qs('#v41doll'); if(!d) return null;
      const slots = qsa('.v41dollSlot').map(function(s){ return { slot:Number(s.dataset.slot), filled:s.classList.contains('filled'), gid:s.dataset.gid ? Number(s.dataset.gid) : null, name:s.querySelector('.nm') ? s.querySelector('.nm').textContent : '' }; });
      return { slots:slots, tiles:qsa('.v41invTile[data-gid]').length, hero:HEROES[selectedHero].id, panelW:Math.round(qs('#v2camp .v2panel').getBoundingClientRect().width), panelH:Math.round(qs('#v2camp .v2panel').getBoundingClientRect().height),
        stageH:Math.round(qs('#v41dollStage').getBoundingClientRect().height), invH:Math.round(qs('#v41dollInv').getBoundingClientRect().height), msg:(qs('#v41dollMsg') || {}).textContent || '' };
    };
  }
}catch(e){}

})();


