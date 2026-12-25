
/* ======================================================================
   환생했더니 무림에 떨어졌다 V4.2 — 강호의 길 (V4.2 폴리시 레이어 · #4108)
   · 1. 페이퍼돌 장비창: 대형 히어로 카드 쇼케이스 (초상화 확대·금테·슬롯 밀착)
   · 2. 협객 탭: 풀 포켓몬 카드 스타일 홀로그램 (19카드 + 피처드 쇼케이스 · 금테·필리그리·3D 틸트)
   · 3. BGM: 기품 있고 웅장한 무협 OST (로비 90 BPM · 전투 110 BPM)
   ====================================================================== */
(function(){
'use strict';
const qs = function(s, r){ return (r || document).querySelector(s); };
const qsa = function(s, r){ return Array.from((r || document).querySelectorAll(s)); };
const clampN = function(v, a, b){ return Math.max(a, Math.min(b, v)); };

/* ======================================================================
   1. V4.2 CSS
   ====================================================================== */
const V42_CSS = `
/* ---------- V4.2 · 1. 페이퍼돌 장비창: 대형 히어로 카드 쇼케이스 ---------- */
#v2camp.v41dollOn .v2panel{ width:min(1240px,98vw)!important; }
#v2camp.v41dollOn .v2header{ padding:5px 14px 3px!important; }
#v2camp.v41dollOn .v2header h2{ font-size:16px!important; }
#v2camp.v41dollOn .v2header p{ font-size:10px!important; margin-top:0!important; }
#v2camp.v41dollOn #v2close{ min-height:28px!important; padding:4px 12px!important; font-size:11.5px!important; }
#v2camp.v41dollOn .v2tabs{ padding:0 12px 4px!important; }
#v2camp.v41dollOn .v2tabs button{ min-height:28px!important; padding:4px 12px!important; font-size:12px!important; }

#v2camp.v41dollOn .v41doll{ padding:3px 8px 5px!important; gap:4px!important; }
#v2camp.v41dollOn .v41dollTop{ height:26px!important; gap:6px!important; }
#v2camp.v41dollOn .v41dollTop .hvBtn{ width:24px!important; height:24px!important; font-size:14px!important; }
#v2camp.v41dollOn .v41dollHeroName{ font-size:13.5px!important; }
#v2camp.v41dollOn .v41dollHeroName small{ font-size:9.5px!important; }
#v2camp.v41dollOn .v41dollMsg{ font-size:9.5px!important; padding:3px 9px!important; max-width:42%!important; }

#v2camp.v41dollOn .v41dollMain{ display:grid!important; grid-template-columns:minmax(0,1fr) 500px!important; gap:8px!important; }

/* 스테이지: 장비 슬롯이 히어로 카드 양옆에 밀착 */
#v2camp.v41dollOn .v41dollStage{
  display:flex!important; justify-content:center!important; align-items:stretch!important;
  gap:12px!important; padding:8px 12px!important; border-radius:14px!important;
  border:1px solid rgba(231,200,126,.28)!important;
  background:
    radial-gradient(ellipse 48% 62% at 50% 46%, rgba(240,207,134,.17), transparent 70%),
    radial-gradient(ellipse 70% 90% at 50% 100%, rgba(90,30,24,.25), transparent 70%),
    linear-gradient(180deg, rgba(28,22,18,.9), rgba(11,9,9,.95))!important;
}
#v2camp.v41dollOn .v41dollStage::before{ background:radial-gradient(circle at 50% 50%, rgba(240,207,134,.10), transparent 42%)!important; }
#v2camp.v41dollOn .v41dollCol{ flex:0 0 150px!important; gap:7px!important; }
#v2camp.v41dollOn .v41dollSlot{ border-radius:11px!important; padding:5px 5px!important; touch-action:none!important; }
#v2camp.v41dollOn .v41dollSlot .sl{ font-size:8.5px!important; left:7px; top:5px; }
#v2camp.v41dollOn .v41dollSlot .ic{ height:56%!important; }
#v2camp.v41dollOn .v41dollSlot .ic svg{ height:100%!important; max-height:none!important; width:auto!important; }
#v2camp.v41dollOn .v41dollSlot .nm{ font-size:10px!important; }
#v2camp.v41dollOn .v41dollSlot.empty .nm{ font-size:8.5px!important; }
#v2camp.v41dollOn .v41dollSlot .lv{ font-size:9px!important; right:6px; top:5px; }

/* 히어로 카드: 1:2 초상화를 넓고 큰 금테 쇼케이스로 */
#v2camp.v41dollOn .v41dollCenter{
  position:relative!important; flex:0 0 auto!important; align-self:stretch!important;
  height:auto!important; width:auto!important; aspect-ratio:.62!important;
  min-width:0!important; min-height:0!important; overflow:hidden!important;
  border-radius:14px!important; border:2px solid transparent!important;
  background:
    linear-gradient(180deg,#241c17 0%,#0c0a09 100%) padding-box,
    linear-gradient(135deg,#fff7dd 0%,#edcd84 16%,#95702f 40%,#e9c97f 58%,#fff7dd 78%,#b88c43 100%) border-box!important;
  box-shadow:0 0 0 1px rgba(0,0,0,.9), 0 16px 36px rgba(0,0,0,.72), 0 0 42px rgba(231,200,126,.34), inset 0 0 0 1px rgba(255,244,214,.2)!important;
  padding:0!important; cursor:pointer; transition:box-shadow .2s ease;
}
#v2camp.v41dollOn .v41dollCenter::before{
  content:""!important; position:absolute!important; inset:0!important; z-index:3!important; pointer-events:none!important;
  background:linear-gradient(180deg, rgba(6,5,5,.62) 0%, rgba(6,5,5,.14) 15%, transparent 32%, transparent 66%, rgba(6,5,5,.78) 100%)!important;
  filter:none!important; opacity:1!important;
}
#v2camp.v41dollOn .v41dollCenter::after{
  content:""!important; position:absolute!important; inset:5px!important; z-index:4!important; pointer-events:none!important;
  border-radius:9px!important; border:1px solid rgba(255,238,196,.42)!important;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.55)!important; background:none!important;
}
#v2camp.v41dollOn .v41dollCenter img{
  position:absolute!important; inset:0!important; width:100%!important; height:100%!important;
  max-width:100%!important; max-height:100%!important; object-fit:cover!important; object-position:50% 42%!important;
  z-index:1!important; filter:saturate(1.05) contrast(1.05) drop-shadow(0 0 14px rgba(0,0,0,.5))!important;
}
#v2camp.v41dollOn .v41dollCenter:hover{ border-color:transparent!important; box-shadow:0 0 0 1px rgba(0,0,0,.9), 0 16px 36px rgba(0,0,0,.72), 0 0 54px rgba(255,222,150,.55), inset 0 0 0 1px rgba(255,244,214,.28)!important; }
#v2camp.v41dollOn .v41dollAura{ z-index:2!important; opacity:.4!important; mix-blend-mode:screen!important; height:16%!important; bottom:0!important; }
#v2camp.v41dollOn .v41dollCharHint{ z-index:6!important; bottom:7px!important; font-size:7.5px!important; padding:2px 6px!important; opacity:.88!important; }
#v2camp.v41dollOn .v41dollCenter .v42dfil{ position:absolute; width:22px; height:22px; z-index:6; pointer-events:none; color:#ffe9b0; filter:drop-shadow(0 1px 2px rgba(0,0,0,.85)); }
#v2camp.v41dollOn .v42dfil::before{ content:""; position:absolute; inset:0; border:2px solid currentColor; }
#v2camp.v41dollOn .v42dfil::after{ content:""; position:absolute; width:6px; height:6px; background:linear-gradient(135deg,#fffae2,#e7c87e); transform:rotate(45deg); box-shadow:0 0 5px rgba(231,200,126,.9); }
#v2camp.v41dollOn .v42dfil.tl{ left:5px; top:5px; } #v2camp.v41dollOn .v42dfil.tl::before{ border-right:0; border-bottom:0; border-top-left-radius:10px; } #v2camp.v41dollOn .v42dfil.tl::after{ left:7px; top:7px; }
#v2camp.v41dollOn .v42dfil.tr{ right:5px; top:5px; } #v2camp.v41dollOn .v42dfil.tr::before{ border-left:0; border-bottom:0; border-top-right-radius:10px; } #v2camp.v41dollOn .v42dfil.tr::after{ right:7px; top:7px; }
#v2camp.v41dollOn .v42dfil.bl{ left:5px; bottom:5px; } #v2camp.v41dollOn .v42dfil.bl::before{ border-right:0; border-top:0; border-bottom-left-radius:10px; } #v2camp.v41dollOn .v42dfil.bl::after{ left:7px; bottom:7px; }
#v2camp.v41dollOn .v42dfil.br{ right:5px; bottom:5px; } #v2camp.v41dollOn .v42dfil.br::before{ border-left:0; border-top:0; border-bottom-right-radius:10px; } #v2camp.v41dollOn .v42dfil.br::after{ right:7px; bottom:7px; }
#v2camp.v41dollOn .v42dollTag{ position:absolute; left:31px; top:11px; z-index:6; display:flex; align-items:center; gap:5px; pointer-events:none;
  font:800 8px/1 "Noto Sans KR",sans-serif; color:#ffe9b0; text-shadow:0 1px 2px #000, 0 0 6px rgba(0,0,0,.8); }
#v2camp.v41dollOn .v42dollTag span{ white-space:nowrap; }
#v2camp.v41dollOn .v42dollTag .no{ font-family:"Noto Serif KR",serif; font-size:8.5px; font-weight:900; letter-spacing:.05em; color:#fff1cc; }
#v2camp.v41dollOn .v42dollTag .sect{ color:#ecd7ae; opacity:.92; }
#v2camp.v41dollOn .v42dollTag .gd{ display:inline-flex; align-items:center; gap:2px; padding:1px 5px; border-radius:999px; border:1px solid currentColor; background:rgba(8,6,9,.8); font-size:7px; }

/* 사이드 패널: 2열 (능력치 + 선택 상세) */
#v2camp.v41dollOn .v41dollSide{
  display:grid!important; grid-template-columns:minmax(0,.84fr) minmax(0,1.16fr)!important;
  gap:8px!important; align-items:stretch!important; min-height:0!important;
}
#v2camp.v41dollOn .v41dollStats{ padding:11px 12px!important; display:flex; flex-direction:column; gap:8px; }
#v2camp.v41dollOn .v41dollStats .ssGrid{ grid-template-columns:repeat(2,minmax(0,1fr))!important; gap:6px!important; }
#v2camp.v41dollOn .v41dollStats .ss{ padding:9px 4px!important; border-radius:8px!important; }
#v2camp.v41dollOn .v41dollStats .ss small{ font-size:10px!important; }
#v2camp.v41dollOn .v41dollStats .ss b{ font-size:18px!important; }
#v2camp.v41dollOn .v41dollStats .sets{ gap:5px!important; margin-top:2px!important; }
#v2camp.v41dollOn .v41dollStats .setChip{ font-size:9.5px!important; padding:3px 8px!important; }
#v2camp.v41dollOn .v41dollStats > div[style*="margin-top"]{ font-size:9.5px!important; line-height:1.55!important; }
#v2camp.v41dollOn .v41dollSel{ padding:11px 12px!important; font-size:11px!important; }
#v2camp.v41dollOn .v41dollSel h5{ font-size:14px!important; }
#v2camp.v41dollOn .v41dollSel .row .ic{ width:46px!important; height:46px!important; }
#v2camp.v41dollOn .v41dollSel .row b{ font-size:14.5px!important; }
#v2camp.v41dollOn .v41dollSel .row small{ font-size:9.5px!important; }
#v2camp.v41dollOn .v41dollSel p{ font-size:11.5px!important; line-height:1.5!important; }
#v2camp.v41dollOn .v41dollSel .tip{ font-size:10.5px!important; line-height:1.6!important; }
#v2camp.v41dollOn .v41dollSel .acts button{ font-size:11.5px!important; padding:8px 5px!important; }

/* 장착 현황 목록 (선택 없음 상태) */
#v2camp.v41dollOn .v42eqH{ margin:10px 0 5px!important; padding-top:8px; border-top:1px solid rgba(231,200,126,.2); font:900 11px/1.2 "Noto Serif KR",serif!important; color:#ffe6b8!important; }
#v2camp.v41dollOn .v42eqList{ display:flex; flex-direction:column; gap:4px; }
#v2camp.v41dollOn .v42eqRow{ display:flex; align-items:center; gap:6px; width:100%; padding:6px 8px; border-radius:7px; border:1px solid rgba(231,200,126,.18); background:rgba(255,240,200,.04); cursor:pointer; text-align:left; font-family:inherit; color:#e8dcc4; }
#v2camp.v41dollOn .v42eqRow:hover{ border-color:rgba(231,200,126,.55); background:rgba(255,240,200,.09); }
#v2camp.v41dollOn .v42eqRow .sl{ flex:none; width:38px; font:800 8.5px/1 "Noto Sans KR",sans-serif; letter-spacing:.04em; color:#d9c39a; }
#v2camp.v41dollOn .v42eqRow .nm{ flex:1 1 auto; min-width:0; font:900 11px/1.2 "Noto Sans KR",sans-serif; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#v2camp.v41dollOn .v42eqRow .nm.empty{ color:#8f8068!important; font-weight:700; }

/* 인벤토리 */
#v2camp.v41dollOn .v41dollInv{ height:142px!important; }
#v2camp.v41dollOn .v41dollGrid{ grid-template-columns:repeat(auto-fill,minmax(80px,1fr))!important; }

@media (max-height:520px){
  #v2camp.v41dollOn .v2header{ padding:3px 10px 2px!important; }
  #v2camp.v41dollOn .v2header h2{ font-size:13px!important; }
  #v2camp.v41dollOn .v2header p{ font-size:8.5px!important; }
  #v2camp.v41dollOn #v2close{ min-height:22px!important; padding:2px 8px!important; font-size:10px!important; }
  #v2camp.v41dollOn .v2tabs{ padding:0 8px 2px!important; }
  #v2camp.v41dollOn .v2tabs button{ min-height:21px!important; padding:2px 8px!important; font-size:10px!important; }

  #v2camp.v41dollOn .v41doll{ padding:2px 5px 3px!important; gap:3px!important; }
  #v2camp.v41dollOn .v41dollTop{ height:22px!important; gap:4px!important; }
  #v2camp.v41dollOn .v41dollTop .hvBtn{ width:21px!important; height:21px!important; font-size:13px!important; }
  #v2camp.v41dollOn .v41dollHeroName{ font-size:11px!important; gap:4px!important; }
  #v2camp.v41dollOn .v41dollHeroName small{ font-size:8px!important; }
  #v2camp.v41dollOn .v41dollHeroName .v41gb{ font-size:7px!important; padding:1px 4px!important; }
  #v2camp.v41dollOn .v41dollMiniStats{ display:inline!important; font-size:8px!important; }
  #v2camp.v41dollOn .v41dollMsg{ font-size:8px!important; padding:2px 6px!important; max-width:36%!important; }

  #v2camp.v41dollOn .v41dollMain{ grid-template-columns:auto minmax(0,1fr)!important; gap:5px!important; }
  #v2camp.v41dollOn .v41dollStage{ gap:6px!important; padding:3px 5px!important; border-radius:9px!important; }
  #v2camp.v41dollOn .v41dollCol{ flex:0 0 78px!important; gap:4px!important; }
  #v2camp.v41dollOn .v41dollSlot{ border-radius:7px!important; padding:2px 2px!important; }
  #v2camp.v41dollOn .v41dollSlot .sl{ font-size:6.5px!important; left:4px; top:3px; }
  #v2camp.v41dollOn .v41dollSlot .ic{ height:54%!important; }
  #v2camp.v41dollOn .v41dollSlot .ic svg{ max-height:30px!important; }
  #v2camp.v41dollOn .v41dollSlot .nm{ font-size:7.5px!important; }
  #v2camp.v41dollOn .v41dollSlot.empty .nm{ font-size:6.5px!important; }
  #v2camp.v41dollOn .v41dollSlot .lv{ font-size:6.5px!important; right:3px; top:3px; }

  #v2camp.v41dollOn .v41dollCenter{ border-radius:9px!important; }
  #v2camp.v41dollOn .v41dollCenter::after{ inset:3px!important; border-radius:6px!important; }
  #v2camp.v41dollOn .v41dollCharHint{ display:none!important; }
  #v2camp.v41dollOn .v41dollCenter .v42dfil{ width:11px; height:11px; }
  #v2camp.v41dollOn .v42dfil::before{ border-width:1.5px; }
  #v2camp.v41dollOn .v42dfil::after{ width:4px; height:4px; }
  #v2camp.v41dollOn .v42dfil.tl{ left:3px; top:3px; } #v2camp.v41dollOn .v42dfil.tl::after{ left:4px; top:4px; }
  #v2camp.v41dollOn .v42dfil.tr{ right:3px; top:3px; } #v2camp.v41dollOn .v42dfil.tr::after{ right:4px; top:4px; }
  #v2camp.v41dollOn .v42dfil.bl{ left:3px; bottom:3px; } #v2camp.v41dollOn .v42dfil.bl::after{ left:4px; bottom:4px; }
  #v2camp.v41dollOn .v42dfil.br{ right:3px; bottom:3px; } #v2camp.v41dollOn .v42dfil.br::after{ right:4px; bottom:4px; }
  #v2camp.v41dollOn .v42dollTag{ left:16px; top:5px; gap:2px; font-size:6px; }
  #v2camp.v41dollOn .v42dollTag .no{ font-size:6px; letter-spacing:0; }
  #v2camp.v41dollOn .v42dollTag .sect, #v2camp.v41dollOn .v42dollTag .gd, #v2camp.v41dollOn .v42dollTag .rk{ display:none!important; }

  #v2camp.v41dollOn .v41dollSide{ display:grid!important; grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr)!important; gap:4px!important; }
  #v2camp.v41dollOn .v41dollStats{ padding:4px 6px!important; gap:3px!important; }
  #v2camp.v41dollOn .v41dollStats .ssGrid{ grid-template-columns:repeat(2,minmax(0,1fr))!important; gap:3px!important; }
  #v2camp.v41dollOn .v41dollStats .ss{ padding:2px 3px!important; border-radius:5px!important; }
  #v2camp.v41dollOn .v41dollStats .ss small{ font-size:7px!important; }
  #v2camp.v41dollOn .v41dollStats .ss b{ font-size:10.5px!important; }
  #v2camp.v41dollOn .v41dollStats .sets{ gap:3px!important; margin-top:0!important; }
  #v2camp.v41dollOn .v41dollStats .setChip{ font-size:6.5px!important; padding:1px 5px!important; }
  #v2camp.v41dollOn .v41dollStats > div[style]{ margin-top:0!important; font-size:7px!important; line-height:1.35; }
  #v2camp.v41dollOn .v41dollSel{ padding:5px 7px!important; font-size:8px!important; }
  #v2camp.v41dollOn .v41dollSel h5{ font-size:10px!important; margin-bottom:2px!important; }
  #v2camp.v41dollOn .v41dollSel .row{ gap:4px!important; }
  #v2camp.v41dollOn .v41dollSel .row .ic{ width:26px!important; height:26px!important; }
  #v2camp.v41dollOn .v41dollSel .row b{ font-size:10.5px!important; }
  #v2camp.v41dollOn .v41dollSel .row small{ font-size:7px!important; }
  #v2camp.v41dollOn .v41dollSel p{ font-size:7.5px!important; line-height:1.35!important; margin:3px 0!important; }
  #v2camp.v41dollOn .v41dollSel .acts{ gap:3px!important; margin-top:3px!important; }
  #v2camp.v41dollOn .v41dollSel .acts button{ font-size:8px!important; padding:5px 3px!important; border-radius:5px!important; }
  #v2camp.v41dollOn .v41dollSel .tip{ font-size:7.5px!important; line-height:1.4!important; }

  #v2camp.v41dollOn .v41dollInv{ height:92px!important; padding:2px 5px 3px!important; gap:2px!important; border-radius:8px!important; }
  #v2camp.v41dollOn .v41dollInvHead{ gap:3px!important; }
  #v2camp.v41dollOn .v41dollInvHead b{ font-size:9px!important; }
  #v2camp.v41dollOn .v41dollInvHead .f{ font-size:7px!important; padding:2px 5px!important; }
  #v2camp.v41dollOn .v41dollInvHead .hint{ display:none!important; }
  #v2camp.v41dollOn .v41dollGrid{ grid-template-columns:repeat(auto-fill,minmax(52px,1fr))!important; gap:3px!important; }
  #v2camp.v41dollOn .v41invTile{ height:44px!important; border-radius:6px!important; }
  #v2camp.v41dollOn .v41invTile .ic{ height:22px!important; }
  #v2camp.v41dollOn .v41invTile .nm{ font-size:6.5px!important; }
  #v2camp.v41dollOn .v41invTile .eqb, #v2camp.v41dollOn .v41invTile .ob{ font-size:5.5px!important; padding:1px 2px!important; }
  #v2camp.v41dollOn .v41invTile .lv{ font-size:6px!important; }
  #v2camp.v41dollOn .v41dollSel:has(.v42eqList) > h5:first-child,
  #v2camp.v41dollOn .v41dollSel:has(.v42eqList) > .tip{ display:none!important; }
  #v2camp.v41dollOn .v41dollSel:has(.v42eqList){ padding-top:4px!important; }
  #v2camp.v41dollOn .v42eqH{ margin:2px 0 3px!important; padding-top:0!important; border-top:0!important; font-size:8.5px!important; }
  #v2camp.v41dollOn .v42eqList{ gap:2px; }
  #v2camp.v41dollOn .v42eqRow{ padding:2px 4px; gap:3px; border-radius:4px; }
  #v2camp.v41dollOn .v42eqRow .sl{ width:26px; font-size:6px; }
  #v2camp.v41dollOn .v42eqRow .nm{ font-size:7.5px; }
}

/* ---------- V4.2 · 2A. 협객 탭 19카드: 풀 포켓몬 카드 (금테·필리그리·홀로그램·3D 틸트) ---------- */
#selectscreen.v22active #step1 #herocards{
  grid-template-columns:repeat(5,minmax(0,1fr))!important;
  gap:12px 10px!important; padding:6px 8px 18px 4px!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster{
  position:relative!important; display:grid!important; grid-template-rows:auto minmax(0,1fr) auto!important;
  height:auto!important; aspect-ratio:63/88!important; width:100%!important; min-height:0!important;
  padding:5px!important; border-radius:13px!important; border:2px solid transparent!important;
  text-align:left!important; align-content:stretch!important; gap:0!important;
  background:
    linear-gradient(168deg,#2b2225 0%,#151113 46%,#241b1d 100%) padding-box,
    linear-gradient(135deg,#fff7dc 0%,var(--rank-glow) 15%,var(--rank-deep) 33%,#f8e6b4 50%,var(--rank-deep) 67%,var(--rank-glow) 85%,#fff7dc 100%) border-box!important;
  box-shadow:0 0 0 1px rgba(0,0,0,.9), 0 8px 20px rgba(0,0,0,.72), 0 0 18px color-mix(in srgb,var(--rank-glow) 42%,transparent), inset 0 0 0 1px rgba(255,242,208,.18)!important;
  transform:perspective(760px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))!important;
  transition:transform .12s ease-out, box-shadow .2s ease!important;
  transform-style:preserve-3d; will-change:transform;
  overflow:hidden!important; isolation:isolate!important; filter:none!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster::before{
  content:""!important; display:block!important; position:absolute!important; inset:3px!important; height:auto!important;
  border-radius:9px!important; pointer-events:none!important; z-index:6!important; background:none!important;
  border:1px solid rgba(255,240,205,.42)!important;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.6), 0 0 0 1px rgba(40,24,6,.55)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster::after{ display:none!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster.sel{
  background:
    linear-gradient(168deg,#3b2c2b 0%,#241b1d 46%,#2f2224 100%) padding-box,
    linear-gradient(135deg,#fffbe8 0%,var(--rank-glow) 24%,var(--rank-edge) 50%,var(--rank-glow) 76%,#fffbe8 100%) border-box!important;
  box-shadow:0 0 0 1px rgba(0,0,0,.9), 0 0 0 2px color-mix(in srgb,var(--rank-glow) 52%,transparent), 0 0 26px color-mix(in srgb,var(--rank-glow) 66%,transparent), 0 10px 22px #000a!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster.hidden{ display:none!important; }

/* 상단 헤더: 경지 · 이름 · 등급 */
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-head{
  position:static!important; inset:auto!important; z-index:7!important;
  display:flex!important; flex-direction:row!important; align-items:center!important; justify-content:flex-start!important;
  gap:4px!important; min-width:0!important; padding:1px 2px 4px!important; background:none!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-stage{
  position:static!important; top:auto!important; left:auto!important; flex:none!important;
  font-size:8px!important; padding:1px 5px!important; letter-spacing:.04em!important; line-height:1.35!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-title{ flex:1 1 auto!important; min-width:0!important; display:flex!important; flex-direction:column!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-title b{
  font-size:13.5px!important; line-height:1.06!important; text-shadow:0 1px 3px #000!important; letter-spacing:.01em!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-title small{
  display:block!important; font-size:7px!important; line-height:1.2!important; letter-spacing:.02em!important; color:#dcc5a0!important;
  white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-hp{ display:none!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-head .v41gb{
  position:static!important; top:auto!important; left:auto!important; flex:none!important; margin-left:auto!important;
  font-size:6.5px!important; padding:1px 4px 1px 3px!important; gap:1px!important; line-height:1.25!important; z-index:7!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-head .v41gb b{ font-size:6.5px!important; }

/* 일러스트 창 + 홀로그램 포일 */
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .v23portrait{
  position:relative!important; display:block!important; width:100%!important; height:auto!important;
  aspect-ratio:auto!important; min-height:0!important; align-self:stretch!important;
  border-radius:7px!important; border:1px solid color-mix(in srgb,var(--rank-glow) 52%,#5a4a3e)!important;
  box-shadow:0 2px 6px #0009, inset 0 0 0 1px rgba(0,0,0,.6)!important; isolation:isolate; overflow:hidden!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .v23portraitimg{
  position:absolute!important; inset:0!important; width:100%!important; height:100%!important;
  object-fit:cover!important; object-position:50% 12%!important; transform:none!important; filter:saturate(1.04) contrast(1.06)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-holo,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-holo2,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-sheen,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spark,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-gloss{ display:block!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-holo{
  position:absolute!important; inset:-20%!important; z-index:2!important; pointer-events:none!important; border-radius:inherit!important;
  mix-blend-mode:color-dodge!important; opacity:.7!important;
  background:
    linear-gradient(112deg,transparent 20%,rgba(255,120,190,.42) 32%,rgba(255,232,140,.5) 41%,rgba(120,255,214,.42) 50%,rgba(126,162,255,.48) 59%,rgba(255,160,236,.38) 68%,transparent 80%),
    repeating-linear-gradient(68deg, rgba(255,255,255,.10) 0 2px, transparent 2px 7px)!important;
  background-size:280% 280%, auto!important; background-position:0% 50%, 0 0!important;
  animation:pcHoloShift 6.4s ease-in-out infinite!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-holo2{
  position:absolute!important; inset:0!important; z-index:3!important; pointer-events:none!important; border-radius:inherit!important;
  mix-blend-mode:color-dodge!important; opacity:.42!important;
  background:conic-gradient(from 210deg at var(--mx,50%) var(--my,32%),
    transparent 0deg, rgba(255,110,190,.42) 42deg, rgba(255,238,140,.5) 84deg, rgba(120,255,214,.42) 126deg,
    rgba(126,162,255,.46) 168deg, transparent 214deg)!important;
  transition:opacity .2s ease!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster:hover .pc-holo2,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster.pc-tilt .pc-holo2{ opacity:.78!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-holo,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-sheen{ animation-duration:6.4s!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster:hover .pc-holo,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster.pc-tilt .pc-holo{ opacity:.95!important; animation-duration:2.8s!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-sheen{
  position:absolute!important; top:-30%!important; bottom:-30%!important; left:0!important; width:34%!important; z-index:4!important;
  pointer-events:none!important; opacity:0!important;
  background:linear-gradient(100deg,transparent 0%,rgba(255,250,228,.55) 50%,transparent 100%)!important;
  filter:blur(1.5px)!important; mix-blend-mode:screen!important; transform:translateX(-200%) skewX(-18deg)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster:hover .pc-sheen,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster.pc-tilt .pc-sheen{ opacity:1!important; animation:pcSheenSweep 1.5s ease-out!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spark{
  position:absolute!important; inset:0!important; z-index:4!important; pointer-events:none!important;
  mix-blend-mode:screen!important; opacity:.7!important;
  background-image:
    radial-gradient(circle at 16% 18%, rgba(255,255,255,.95) 0 1px, transparent 2.4px),
    radial-gradient(circle at 68% 12%, rgba(255,246,200,.9) 0 1.2px, transparent 2.8px),
    radial-gradient(circle at 84% 38%, rgba(200,240,255,.9) 0 1px, transparent 2.4px),
    radial-gradient(circle at 30% 46%, rgba(255,220,240,.9) 0 1.1px, transparent 2.6px),
    radial-gradient(circle at 56% 62%, rgba(255,250,220,.85) 0 1px, transparent 2.4px),
    radial-gradient(circle at 12% 72%, rgba(190,255,235,.9) 0 1.1px, transparent 2.6px),
    radial-gradient(circle at 78% 82%, rgba(255,255,255,.9) 0 1px, transparent 2.4px),
    radial-gradient(circle at 44% 90%, rgba(220,230,255,.9) 0 1px, transparent 2.4px)!important;
  animation:v42sparkle 3.6s ease-in-out infinite!important;
}
@keyframes v42sparkle{ 0%,100%{ opacity:.25; } 22%{ opacity:.9; } 48%{ opacity:.35; } 74%{ opacity:.95; } }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-gloss{
  position:absolute!important; inset:0!important; z-index:5!important; border-radius:inherit!important; pointer-events:none!important;
  opacity:.3!important; mix-blend-mode:screen!important;
  background:radial-gradient(58% 46% at var(--mx,50%) var(--my,32%), rgba(255,246,216,.66) 0%, rgba(255,255,255,.14) 42%, transparent 74%)!important;
  transition:opacity .2s ease!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster:hover .pc-gloss,
#selectscreen.v22active #step1 #herocards .herocard.pc-roster.pc-tilt .pc-gloss{ opacity:.85!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .v23selected{ z-index:8!important; }

/* 하단 스펙 플레이트: NO. · 문파 · 시작무공 · 고유절기 */
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-plate{
  display:flex!important; flex-direction:column!important; gap:3px!important; min-width:0!important;
  padding:4px 2px 1px!important; z-index:7!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-specrow{
  display:grid!important; grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important; gap:4px!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec{ display:flex!important; flex-direction:column!important; min-width:0!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec small{
  display:block!important; font-size:6px!important; font-weight:800!important; letter-spacing:.08em!important; line-height:1.25!important;
  color:color-mix(in srgb,var(--rank-glow) 78%,#d9c094)!important; white-space:nowrap!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec b{
  display:flex!important; align-items:center!important; gap:2px!important; min-width:0!important;
  font-family:"Noto Serif KR",serif!important; font-size:9.5px!important; font-weight:900!important; line-height:1.2!important;
  color:#f9ecd7!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec b i{
  flex:none!important; display:grid!important; place-items:center!important; width:11px!important; height:11px!important;
  padding:0!important; border:0!important; background:none!important; font-size:0!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec b i svg{ width:11px!important; height:11px!important; display:block; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-foot{
  display:flex!important; align-items:center!important; gap:4px!important; min-width:0!important;
  padding-top:3px!important; border-top:1px solid color-mix(in srgb,var(--rank-glow) 34%,transparent)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-serial{
  display:inline!important; flex:none!important; font-family:"Noto Serif KR",serif!important; font-size:6.5px!important;
  font-weight:800!important; letter-spacing:.02em!important; color:#e6d2ab!important; white-space:nowrap!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-sect{
  flex:1 1 auto!important; min-width:0!important; font-size:6.5px!important; font-weight:800!important; color:#dcc5a0!important;
  white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; text-align:center!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-stars{
  flex:none!important; font-size:6.5px!important; letter-spacing:0!important; white-space:nowrap!important;
  color:var(--rank-glow)!important; text-shadow:0 0 6px color-mix(in srgb,var(--rank-glow) 60%,transparent)!important;
}
/* 코너 필리그리 */
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil{
  display:block!important; position:absolute!important; width:14px!important; height:14px!important; z-index:9!important;
  pointer-events:none!important; color:var(--rank-edge)!important; filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))!important;
}
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil::before{ border-width:1.5px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil::after{ width:4px!important; height:4px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.tl{ left:2px!important; top:2px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.tr{ right:2px!important; top:2px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.bl{ left:2px!important; bottom:2px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.br{ right:2px!important; bottom:2px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.tl::after{ left:5px!important; top:5px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.tr::after{ right:5px!important; top:5px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.bl::after{ left:5px!important; bottom:5px!important; }
#selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.br::after{ right:5px!important; bottom:5px!important; }

@media (max-height:520px) and (orientation:landscape){
  #selectscreen.v22active #step1:not(.hidden){ row-gap:4px!important; }
  #selectscreen.v22active #step1 .v23detailInfo{ padding:4px 9px!important; }
  #selectscreen.v22active #step1 .v23detailInfo h2{ margin:0 0 2px!important; line-height:.98!important; }
  #selectscreen.v22active #step1 #herocards{
    grid-template-columns:repeat(6,minmax(0,1fr))!important; gap:8px 6px!important; padding:2px 4px 5px 2px!important;
  }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster{ padding:3px!important; border-radius:9px!important; border-width:1.5px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster::before{ inset:2px!important; border-radius:6px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-head{ padding:0 1px 2px!important; gap:2px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-stage{ font-size:6.5px!important; padding:0 3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-title b{ font-size:10px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-title small{ font-size:5.5px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-head .v41gb{ font-size:5px!important; padding:0 3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-head .v41gb b{ font-size:5px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .v23portrait{ border-radius:5px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-plate{ padding:2px 1px 0!important; gap:1px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-specrow{ gap:2px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec small{ font-size:4.5px!important; letter-spacing:.02em!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec b{ font-size:6.5px!important; gap:1px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec b i{ width:7px!important; height:7px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spec b i svg{ width:7px!important; height:7px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-foot{ gap:2px!important; padding-top:1px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-serial{ font-size:4.5px!important; letter-spacing:0!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-sect{ font-size:4.5px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-stars{ font-size:4.5px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil{ width:9px!important; height:9px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil::before{ border-width:1.2px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil::after{ width:3px!important; height:3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.tl::after{ left:3px!important; top:3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.tr::after{ right:3px!important; top:3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.bl::after{ left:3px!important; bottom:3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-fil.br::after{ right:3px!important; bottom:3px!important; }
}

/* ---------- V4.2 · 2B. 협객 탭 피처드 쇼케이스: 대형 홀로그램 포켓몬 카드 ---------- */
#selectscreen.v22active #step1 .v23detailArt.v42dc{
  overflow:hidden!important; border-radius:16px!important; border:2.5px solid transparent!important;
  background:
    linear-gradient(180deg,#1e1714 0%,#0a0808 70%) padding-box,
    linear-gradient(135deg,#fff8e0 0%,#edcd84 15%,#8f6a2c 35%,#f8e6b4 50%,#8f6a2c 66%,#edcd84 85%,#fff8e0 100%) border-box!important;
  box-shadow:0 0 0 1px rgba(0,0,0,.9), 0 18px 44px rgba(0,0,0,.72), 0 0 36px rgba(231,200,126,.32), inset 0 0 0 1px rgba(255,244,214,.2)!important;
  transform:perspective(950px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))!important;
  transition:transform .16s ease-out, box-shadow .22s ease!important;
  will-change:transform; transform-style:preserve-3d;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc::before, #selectscreen.v22active #step1 .v23detailArt.v42dc::after{ display:none!important; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v23detailimg{
  position:absolute!important; inset:0!important; width:100%!important; height:100%!important;
  object-fit:cover!important; object-position:50% 10%!important; animation:none!important;
  filter:saturate(1.05) contrast(1.06)!important; z-index:1!important;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc::selection{ background:rgba(231,200,126,.4); }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHolo{
  position:absolute; inset:-20%; z-index:2; pointer-events:none; mix-blend-mode:color-dodge; opacity:.68;
  background:
    linear-gradient(112deg,transparent 20%,rgba(255,120,190,.40) 31%,rgba(255,232,140,.48) 40%,rgba(120,255,214,.40) 49%,rgba(126,162,255,.46) 58%,rgba(255,160,236,.36) 67%,transparent 79%),
    repeating-linear-gradient(68deg, rgba(255,255,255,.08) 0 2px, transparent 2px 8px);
  background-size:280% 280%, auto; background-position:0% 50%, 0 0;
  animation:pcHoloShift 7.5s ease-in-out infinite;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHolo2{
  position:absolute; inset:0; z-index:3; pointer-events:none; mix-blend-mode:color-dodge; opacity:.42;
  background:conic-gradient(from 205deg at var(--mx,50%) var(--my,30%),
    transparent 0deg, rgba(255,110,190,.40) 44deg, rgba(255,238,140,.5) 88deg, rgba(120,255,214,.42) 130deg,
    rgba(126,162,255,.46) 172deg, transparent 218deg);
  transition:opacity .2s ease;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc.pc-tilt .v42dHolo2{ opacity:.85; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSheen{
  position:absolute; top:-30%; bottom:-30%; left:0; width:34%; z-index:4; pointer-events:none; opacity:0;
  background:linear-gradient(100deg,transparent 0%,rgba(255,250,228,.5) 50%,transparent 100%);
  filter:blur(2px); mix-blend-mode:screen; transform:translateX(-200%) skewX(-18deg);
}
#selectscreen.v22active #step1 .v23detailArt.v42dc:hover .v42dSheen,
#selectscreen.v22active #step1 .v23detailArt.v42dc.pc-tilt .v42dSheen{ opacity:1; animation:pcSheenSweep 1.7s ease-out; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpark{
  position:absolute; inset:0; z-index:4; pointer-events:none; mix-blend-mode:screen; opacity:.7;
  background-image:
    radial-gradient(circle at 14% 10%, rgba(255,255,255,.95) 0 1.5px, transparent 3.4px),
    radial-gradient(circle at 78% 8%, rgba(255,246,200,.9) 0 1.7px, transparent 3.8px),
    radial-gradient(circle at 90% 30%, rgba(200,240,255,.9) 0 1.5px, transparent 3.4px),
    radial-gradient(circle at 22% 40%, rgba(255,220,240,.9) 0 1.6px, transparent 3.6px),
    radial-gradient(circle at 64% 52%, rgba(255,250,220,.85) 0 1.5px, transparent 3.4px),
    radial-gradient(circle at 10% 62%, rgba(190,255,235,.9) 0 1.6px, transparent 3.6px),
    radial-gradient(circle at 82% 70%, rgba(255,255,255,.9) 0 1.5px, transparent 3.4px),
    radial-gradient(circle at 36% 86%, rgba(220,230,255,.9) 0 1.5px, transparent 3.4px);
  animation:v42sparkle 4.4s ease-in-out infinite;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dGloss{
  position:absolute; inset:0; z-index:5; pointer-events:none; opacity:.26; mix-blend-mode:screen;
  background:radial-gradient(58% 46% at var(--mx,50%) var(--my,30%), rgba(255,246,216,.62) 0%, rgba(255,255,255,.14) 42%, transparent 74%);
  transition:opacity .2s ease;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc.pc-tilt .v42dGloss{ opacity:.8; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil{
  display:block!important; position:absolute!important; width:26px!important; height:26px!important; z-index:9!important;
  pointer-events:none!important; color:#ffe9b0!important; filter:drop-shadow(0 1px 2px rgba(0,0,0,.85))!important;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil::before{ border-width:2.4px!important; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil::after{ width:7px!important; height:7px!important; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tl{ left:5px!important; top:5px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tl::after{ left:8px!important; top:8px!important; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tr{ right:5px!important; top:5px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tr::after{ right:8px!important; top:8px!important; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.bl{ left:5px!important; bottom:5px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.bl::after{ left:8px!important; bottom:8px!important; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.br{ right:5px!important; bottom:5px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.br::after{ right:8px!important; bottom:8px!important; }

#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHead{
  position:absolute; left:0; right:0; top:0; z-index:7; pointer-events:none;
  display:flex; align-items:center; gap:7px; padding:14px 14px 22px;
  background:linear-gradient(180deg, rgba(8,6,6,.9) 0%, rgba(8,6,6,.62) 52%, transparent 100%);
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dStage{
  flex:none; display:inline-flex; align-items:center; justify-content:center; padding:2px 8px; border-radius:999px;
  font-family:"Noto Serif KR",serif; font-size:11px; font-weight:900; letter-spacing:.05em; white-space:nowrap; color:#1a1105;
  background:linear-gradient(180deg,#fff5d6 0%,#e7c87e 52%,#8a6527 120%); border:1px solid rgba(255,250,232,.9);
  box-shadow:0 1px 5px rgba(0,0,0,.6), 0 0 10px rgba(231,200,126,.55); text-shadow:0 1px 0 rgba(255,255,255,.35);
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dName{
  font-family:"Noto Serif KR",serif; font-size:22px; font-weight:900; letter-spacing:.02em; color:#fdf1dd;
  text-shadow:0 2px 5px #000, 0 0 14px rgba(0,0,0,.7); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHead .v41gb{ margin-left:auto; flex:none; font-size:8.5px; padding:2px 7px 2px 6px; background:rgba(8,6,9,.86); }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHead .v41gb b{ font-size:8.5px; }

#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dPlate{
  position:absolute; left:0; right:0; bottom:0; z-index:7; pointer-events:none;
  display:flex; flex-direction:column; gap:5px; padding:30px 14px 12px;
  background:linear-gradient(0deg, rgba(6,5,5,.95) 0%, rgba(6,5,5,.78) 52%, transparent 100%);
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpecs{ display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:8px; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec{ display:flex; flex-direction:column; min-width:0; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec small{
  font-size:8px; font-weight:800; letter-spacing:.12em; color:#d9bd8a; white-space:nowrap;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec b{
  display:flex; align-items:center; gap:4px; min-width:0; font-family:"Noto Serif KR",serif; font-size:14px; font-weight:900;
  color:#f9ecd7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-shadow:0 1px 2px #000;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec b i{
  flex:none; display:grid; place-items:center; width:18px; height:18px; font-size:0; border:1px solid rgba(231,200,126,.45); border-radius:4px;
  background:rgba(12,10,8,.7);
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec b i svg{ width:14px; height:14px; display:block; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dFoot{
  display:flex; align-items:center; gap:8px; padding-top:5px; border-top:1px solid rgba(231,200,126,.36);
  font-size:9px; font-weight:800; color:#e9d8ba; white-space:nowrap;
}
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dFoot .no{ font-family:"Noto Serif KR",serif; letter-spacing:.06em; color:#ffe9b0; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dFoot .sect{ color:#e6d2ab; overflow:hidden; text-overflow:ellipsis; }
#selectscreen.v22active #step1 .v23detailArt.v42dc .v42dFoot .sp{ margin-left:auto; color:#f3d28a; letter-spacing:.5px; }

@media (max-height:520px) and (orientation:landscape){
  #selectscreen.v22active #step1 .v23detailArt.v42dc{ border-radius:11px!important; border-width:2px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil{ width:13px!important; height:13px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil::before{ border-width:1.5px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil::after{ width:4px!important; height:4px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tl{ left:3px!important; top:3px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tl::after{ left:4px!important; top:4px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tr{ right:3px!important; top:3px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.tr::after{ right:4px!important; top:4px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.bl{ left:3px!important; bottom:3px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.bl::after{ left:4px!important; bottom:4px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.br{ right:3px!important; bottom:3px!important; } #selectscreen.v22active #step1 .v23detailArt.v42dc .pc-fil.br::after{ right:4px!important; bottom:4px!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHead{ padding:6px 7px 14px; gap:4px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dStage{ font-size:7px; padding:1px 5px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dName{ font-size:13px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHead .v41gb{ font-size:5.5px; padding:1px 4px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHead .v41gb b{ font-size:5.5px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dPlate{ padding:14px 7px 5px; gap:2px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpecs{ gap:4px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec small{ font-size:5.5px; letter-spacing:.02em; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec b{ font-size:8px; gap:2px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec b i{ width:10px; height:10px; border-radius:2px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpec b i svg{ width:8px; height:8px; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dFoot{ font-size:5.5px; gap:4px; padding-top:2px; }
}
@media (prefers-reduced-motion:reduce){
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster{ transform:none!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc{ transform:none!important; }
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dHolo,
  #selectscreen.v22active #step1 .v23detailArt.v42dc .v42dSpark,
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-holo,
  #selectscreen.v22active #step1 #herocards .herocard.pc-roster .pc-spark{ animation:none!important; }
}
`;

try{
  if(!qs('#v42css')){ const st = document.createElement('style'); st.id = 'v42css'; st.textContent = V42_CSS; document.head.appendChild(st); }
}catch(e){}

/* ======================================================================
   2. 페이퍼돌 히어로 카드 장식 (금테 코너 필리그리 · 카드 태그)
   ====================================================================== */
function v42DecorateDoll(){
  try{
    const ch = qs('#v41dollChar'); if(!ch) return;
    if(ch.getAttribute('data-v42') === '1') return;
    ch.setAttribute('data-v42', '1');
    const h = HEROES[selectedHero]; if(!h) return;
    const st = (function(){ try{ return v2Hero(h.id) || {}; }catch(e){ return {}; } })();
    const rankName = (typeof V2RANKS !== 'undefined' && V2RANKS[st.rank|0]) ? V2RANKS[st.rank|0] : '';
    const grade = (window.__V41 && window.__V41.gradeOf) ? window.__V41.gradeOf(selectedHero) : 0;
    const G0 = (window.__V41 && window.__V41.grades) ? window.__V41.grades[grade] : null;
    const no = String(selectedHero+1).padStart(2,'0'), tot = String(HEROES.length).padStart(2,'0');
    let html = '<i class="v42dfil tl" aria-hidden="true"></i><i class="v42dfil tr" aria-hidden="true"></i><i class="v42dfil bl" aria-hidden="true"></i><i class="v42dfil br" aria-hidden="true"></i>'
      + '<div class="v42dollTag" aria-hidden="true"><span class="no">NO. ' + no + ' / ' + tot + '</span><span class="sect">' + h.sect + '</span>'
      + (G0 ? '<span class="gd" style="color:' + (G0.color||'#ffe9b0') + '"><b>' + G0.hanja + '</b>' + G0.name + '</span>' : '')
      + (rankName ? '<span class="rk">' + rankName + '</span>' : '')
      + '</div>';
    ch.insertAdjacentHTML('beforeend', html);
    /* 선택된 장비가 없을 때: 장착 현황 6부위 목록으로 상세 패널을 채운다 */
    const sel = qs('#v41dollSel');
    if(sel && !sel.querySelector('.v42eqList') && !sel.querySelector('.acts')){
      let load = [null, null, null, null, null, null];
      try{ load = v2Loadout(); }catch(e){}
      const rows = V2SLOTS.map(function(n, i){
        const g = load[i]; const col = g ? (V2COLORS[g.rarity] || '#c8a45d') : '#6f6254';
        return '<button type="button" class="v42eqRow' + (g ? ' on' : '') + '" data-v42sel="' + i + '" style="--rarity:' + col + '">'
          + '<span class="sl">' + n + '</span>'
          + (g ? '<span class="nm" style="color:' + col + '">' + v2GearName(g) + (g.lvl ? ' +' + g.lvl : '') + '</span>' : '<span class="nm empty">미장착</span>')
          + '</button>';
      }).join('');
      sel.insertAdjacentHTML('beforeend', '<h5 class="v42eqH">장착 현황 ' + load.filter(Boolean).length + ' / 6</h5><div class="v42eqList">' + rows + '</div>');
    }
  }catch(e){}
}
try{
  const bodyEl = qs('#v2body');
  if(bodyEl && window.MutationObserver){
    let pending = false;
    const mo = new MutationObserver(function(){
      if(pending) return; pending = true;
      requestAnimationFrame(function(){ pending = false; try{ v42DecorateDoll(); }catch(e){} });
    });
    mo.observe(bodyEl, { childList:true });
  }
}catch(e){}
setTimeout(function(){ try{ v42DecorateDoll(); }catch(e){} }, 300);

/* ======================================================================
   3. 협객 탭: 19카드 + 피처드 쇼케이스 장식 (고유절기·문파·NO.·필리그리·홀로그램)
   ====================================================================== */
function v42DecorateRoster(){
 if(window.__V53_FLIP)return;
  try{
    const box = qs('#herocards'); if(!box) return;
    for(const card of qsa('.herocard.pc-roster', box)){
      if(card.getAttribute('data-v42') === '1') continue;
      const i = Number(card.dataset.hero); const h = HEROES[i]; if(!h) continue;
      card.setAttribute('data-v42', '1');
      const p = (function(){ try{ return v2Hero(h.id) || {}; }catch(e){ return {}; } })();
      const rk = Math.max(0, Math.min(8, (p.rank|0)||0));
      const w = (typeof WEAPONS !== 'undefined' && WEAPONS[h.start]) ? WEAPONS[h.start] : { name:'무공', color:'#f0cf86' };
      const ult = (typeof V2ULTS !== 'undefined' && V2ULTS[h.id]) ? V2ULTS[h.id] : ['절기'];
      const stars = (typeof v2CardStars === 'function') ? v2CardStars(rk) : 1;
      const starStr = (typeof v2StarStr === 'function') ? v2StarStr(stars) : '★';
      const num = String(i+1).padStart(2,'0'), total = String(HEROES.length).padStart(2,'0');
      if(!card.querySelector('.pc-fil')){
        card.insertAdjacentHTML('afterbegin', '<i class="pc-fil tl" aria-hidden="true"></i><i class="pc-fil tr" aria-hidden="true"></i><i class="pc-fil bl" aria-hidden="true"></i><i class="pc-fil br" aria-hidden="true"></i>');
      }
      const por = card.querySelector('.v23portrait');
      if(por && !por.querySelector('.pc-holo2')){
        por.insertAdjacentHTML('beforeend', '<span class="pc-holo2" aria-hidden="true"></span><span class="pc-spark" aria-hidden="true"></span>');
      }
      const plate = card.querySelector('.pc-plate');
      if(plate){
        plate.innerHTML = '<span class="pc-specrow">'
          + '<span class="pc-spec"><small>시작 무공</small><b><i>' + v33WeaponIcon(h.start, w.color) + '</i>' + w.name + '</b></span>'
          + '<span class="pc-spec"><small>고유 절기</small><b><i>' + v33UltIcon(h.id, h.accent) + '</i>' + ult[0] + '</b></span>'
          + '</span>'
          + '<span class="pc-foot"><span class="pc-serial">NO. ' + num + ' / ' + total + '</span><span class="pc-sect">' + h.sect + '</span><span class="pc-stars" aria-label="희귀도 ' + stars + '/5">' + starStr + '</span></span>';
      }
      const head = card.querySelector('.pc-head');
      const gb = card.querySelector('.v41gb');
      if(head && gb && gb.parentNode !== head) head.appendChild(gb);
    }
  }catch(e){}
}
function v42DecorateDetail(){
  try{
    const art = qs('#detail .v23detailArt'); if(!art) return;
    const h = HEROES[selectedHero]; if(!h) return;
    const p = (function(){ try{ return v2Hero(h.id) || {}; }catch(e){ return {}; } })();
    const rk = Math.max(0, Math.min(8, (p.rank|0)||0));
    const w = (typeof WEAPONS !== 'undefined' && WEAPONS[h.start]) ? WEAPONS[h.start] : { name:'무공', color:'#f0cf86' };
    const ult = (typeof V2ULTS !== 'undefined' && V2ULTS[h.id]) ? V2ULTS[h.id] : ['절기'];
    const grade = (window.__V41 && window.__V41.gradeOf) ? window.__V41.gradeOf(selectedHero) : 0;
    const G0 = (window.__V41 && window.__V41.grades) ? window.__V41.grades[grade] : { name:'일반', hanja:'凡', color:'#cfd8d4' };
    const stars = (typeof v2CardStars === 'function') ? v2CardStars(rk) : 1;
    const starStr = (typeof v2StarStr === 'function') ? v2StarStr(stars) : '★';
    const num = String(selectedHero+1).padStart(2,'0'), total = String(HEROES.length).padStart(2,'0');
    art.classList.add('v42dc');
    art.setAttribute('data-v42', '1');
    if(!art.querySelector('.v42dHead')){
      art.insertAdjacentHTML('beforeend',
        '<i class="pc-fil tl" aria-hidden="true"></i><i class="pc-fil tr" aria-hidden="true"></i><i class="pc-fil bl" aria-hidden="true"></i><i class="pc-fil br" aria-hidden="true"></i>'
        + '<span class="v42dHolo" aria-hidden="true"></span><span class="v42dHolo2" aria-hidden="true"></span><span class="v42dSheen" aria-hidden="true"></span><span class="v42dSpark" aria-hidden="true"></span><span class="v42dGloss" aria-hidden="true"></span>'
        + '<div class="v42dHead"></div><div class="v42dPlate"></div>');
    }
    const head = art.querySelector('.v42dHead');
    if(head) head.innerHTML = '<span class="v42dStage">' + (V2RANKS[rk] || '') + '</span><span class="v42dName">' + h.name + '</span>'
      + '<span class="v41gb g' + grade + '" style="color:' + (G0.color || '') + '"><b>' + G0.hanja + '</b>' + G0.name + '</span>';
    const plate = art.querySelector('.v42dPlate');
    if(plate) plate.innerHTML = '<span class="v42dSpecs">'
      + '<span class="v42dSpec"><small>시작 무공</small><b><i>' + v33WeaponIcon(h.start, w.color) + '</i>' + w.name + '</b></span>'
      + '<span class="v42dSpec"><small>고유 절기</small><b><i>' + v33UltIcon(h.id, h.accent) + '</i>' + ult[0] + '</b></span>'
      + '</span>'
      + '<span class="v42dFoot"><span class="no">NO. ' + num + ' / ' + total + '</span><span class="sect">' + h.sect + '</span><span class="sp" aria-label="희귀도 ' + stars + '/5">' + starStr + '</span></span>';
    art.setAttribute('aria-label', h.name + ' 수집 카드 — ' + (V2RANKS[rk] || '') + ' · ' + h.sect + ' · 시작 무공 ' + w.name + ' · 고유 절기 ' + ult[0] + ' · NO. ' + num + ' / ' + total);
  }catch(e){}
}
try{
  if(typeof window.buildHeroCards === 'function'){
    const prevCards42 = window.buildHeroCards;
    window.buildHeroCards = function(){
      const r = prevCards42.apply(this, arguments);
      try{ v42DecorateRoster(); }catch(e){}
      return r;
    };
  }
}catch(e){}
try{
  if(typeof window.buildDetail === 'function'){
    const prevDetail42 = window.buildDetail;
    window.buildDetail = function(){
      const r = prevDetail42.apply(this, arguments);
      try{ v42DecorateDetail(); }catch(e){}
      return r;
    };
  }
}catch(e){}
try{
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest ? e.target.closest('#herocards .herocard') : null;
    if(!b) return;
    setTimeout(function(){ try{ v42DecorateDetail(); v42DecorateRoster(); }catch(err){} }, 30);
  });
}catch(e){}
setTimeout(function(){ try{ v42DecorateRoster(); v42DecorateDetail(); }catch(e){} }, 350);
setTimeout(function(){ try{ v42DecorateRoster(); v42DecorateDetail(); }catch(e){} }, 900);

try{
  document.addEventListener('click', function(e){
    const row = e.target && e.target.closest ? e.target.closest('[data-v42sel]') : null;
    if(!row) return;
    const slotEl = qs('.v41dollSlot[data-slot="' + row.dataset.v42sel + '"]');
    if(slotEl) slotEl.click();
  });
}catch(e){}

/* ---- 3D 틸트 강화 (마우스 이동 · 터치 드래그) + 스페큘러 추적 ---- */
(function(){
  try{
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function cardOf(t){ return t && t.closest ? t.closest('.v42dc, #herocards .herocard.pc-roster') : null; }
    function move(e){
      if(reduce) return;
      const el = cardOf(e.target); if(!el) return;
      const r = el.getBoundingClientRect(); if(!r.width || !r.height) return;
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      const max = el.classList.contains('v42dc') ? 11 : 10;
      el.style.setProperty('--ry', ((px - .5) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - py) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      el.classList.add('pc-tilt');
    }
    function end(e){
      const el = cardOf(e.target); if(!el) return;
      if(e.type === 'pointerout' && el.contains(e.relatedTarget)) return;
      el.style.removeProperty('--ry'); el.style.removeProperty('--rx');
      el.style.removeProperty('--mx'); el.style.removeProperty('--my');
      el.classList.remove('pc-tilt');
    }
    document.addEventListener('pointermove', move, { passive:true });
    document.addEventListener('pointerout', end, { passive:true });
    document.addEventListener('pointercancel', end, { passive:true });
    document.addEventListener('pointerup', function(e){ if(e.pointerType !== 'mouse') end(e); }, { passive:true });
  }catch(e){}
})();

/* ======================================================================
   4. BGM — 기품 있고 웅장한 무협 OST (V4.2)
   · 로비 90 BPM : 깊은 태고/북 펄스 + 따뜻한 저현 드론(D2·A2) + 고쟁 아르페지오 + 대금 선율
   · 전투 110 BPM: 전고/북 + 목탁·심벌 + 긴박한 단조 펜타토닉 고쟁 오스티나토 + 얼후·피리 리드
   ====================================================================== */
(function v42Music(){
  const M = (typeof V33Music !== 'undefined') ? V33Music : window.V33Music; if(!M) return;
  const F = {
    D2:73.42, F2:87.31, G2:98.00, A2:110.00, C3:130.81,
    D3:146.83, F3:174.61, G3:196.00, A3:220.00, C4:261.63,
    D4:293.66, F4:349.23, G4:392.00, A4:440.00, C5:523.25,
    D5:587.33, F5:698.46, G5:783.99, A5:880.00, C6:1046.50
  };
  M._v42 = F;
  M._v42out = function(){ const ctx = AudioSys.ctx; if(!ctx) return null; return this.out(); };

  /* 고쟁 플럭: 부드러운 어택·은은한 여운 */
  M.v42Zheng = function(freq, time, vol, pan, opts){
    opts = opts || {};
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const src = ctx.createBufferSource(); src.buffer = this.pluckBuf(ctx, freq, !!opts.bright);
    const g = ctx.createGain(); g.gain.value = vol || 0.04;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = opts.cutoff || (opts.bright ? 2700 : 2000); lp.Q.value = 0.4;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 95; hp.Q.value = 0.3;
    src.connect(lp); lp.connect(hp); hp.connect(g);
    let tail = g;
    if(pan !== undefined && ctx.createStereoPanner){ const p = ctx.createStereoPanner(); p.pan.value = clampN(pan, -0.65, 0.65); g.connect(p); tail = p; }
    tail.connect(out);
    if(AudioSys.echo){ const e = ctx.createGain(); e.gain.value = opts.bright ? 0.10 : 0.16; tail.connect(e); e.connect(AudioSys.echo); }
    try{ src.start(time); }catch(err){}
  };
  /* 따뜻한 저현/현악 패드 드론 — 느린 어택·긴 릴리즈 */
  M.v42Pad = function(freqs, time, dur, vol, cutoff){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const bus = ctx.createGain(); const v = vol || 0.02;
    const atk = Math.min(1.15, dur * 0.34), rel = Math.min(1.3, dur * 0.42);
    bus.gain.setValueAtTime(0.0001, time);
    bus.gain.linearRampToValueAtTime(v, time + atk);
    bus.gain.setValueAtTime(v, time + Math.max(atk + 0.02, dur - rel));
    bus.gain.linearRampToValueAtTime(0.0001, time + dur);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff || 520; lp.Q.value = 0.35;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07 + Math.random() * 0.05; lg.gain.value = 85;
    lfo.connect(lg); lg.connect(lp.frequency);
    for(const f of freqs){
      for(const [type, det, gg] of [['triangle', -6, 0.5], ['triangle', 5, 0.4], ['sine', 0, 0.45], ['sawtooth', 0, 0.07]]){
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.value = gg;
        o.connect(g); g.connect(bus); o.start(time); o.stop(time + dur + 0.2);
      }
    }
    bus.connect(lp); lp.connect(out); lfo.start(time); lfo.stop(time + dur + 0.2);
  };
  /* 깊은 울림의 태고/북 — 부드러운 어택과 긴 여운 */
  M.v42Taiko = function(time, vol, tone){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const v = vol || 0.16;
    const base = tone === 'deep' ? 80 : tone === 'mid' ? 98 : 120;
    const end = tone === 'deep' ? 37 : tone === 'mid' ? 49 : 64;
    const dur = tone === 'deep' ? 0.95 : tone === 'mid' ? 0.6 : 0.34;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(base, time); o.frequency.exponentialRampToValueAtTime(end, time + dur * 0.42);
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(v, time + 0.014);
    g.gain.exponentialRampToValueAtTime(v * 0.30, time + dur * 0.36);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(g); g.connect(out); o.start(time); o.stop(time + dur + 0.06);
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'triangle'; o2.frequency.setValueAtTime(base * 1.9, time); o2.frequency.exponentialRampToValueAtTime(end * 1.8, time + dur * 0.3);
    g2.gain.setValueAtTime(0.0001, time); g2.gain.linearRampToValueAtTime(v * 0.20, time + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.5);
    o2.connect(g2); g2.connect(out); o2.start(time); o2.stop(time + dur * 0.6);
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = tone === 'deep' ? 230 : 400; nf.Q.value = 0.5;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, time); ng.gain.linearRampToValueAtTime(v * 0.26, time + 0.008); ng.gain.exponentialRampToValueAtTime(0.0002, time + 0.09);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(time); ns.stop(time + 0.11);
  };
  /* 목탁/목판 딱 — 짧고 단단한 나무 소리 */
  M.v42Clack = function(time, vol, pitch){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const v = vol || 0.03, p = pitch || 1380;
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = p; nf.Q.value = 6.5;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, time); ng.gain.linearRampToValueAtTime(v, time + 0.003); ng.gain.exponentialRampToValueAtTime(0.0002, time + 0.055);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(time); ns.stop(time + 0.07);
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(p, time);
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(v * 0.5, time + 0.003); g.gain.exponentialRampToValueAtTime(0.0002, time + 0.05);
    o.connect(g); g.connect(out); o.start(time); o.stop(time + 0.06);
  };
  /* 심벌/꽹과리 짤랑 — 전투의 날카로운 금속 포인트 */
  M.v42Cymbal = function(time, vol, dur){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const v = vol || 0.03, d = dur || 0.4;
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 4200; nf.Q.value = 0.6;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, time); ng.gain.linearRampToValueAtTime(v, time + 0.012); ng.gain.exponentialRampToValueAtTime(0.0002, time + d);
    ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(time); ns.stop(time + d + 0.05);
    [1, 1.48, 2.07].forEach(function(m, i){
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(2380 * m, time);
      g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(v * 0.15 / (i + 1), time + 0.008); g.gain.exponentialRampToValueAtTime(0.0002, time + d * 0.7);
      o.connect(g); g.connect(out); o.start(time); o.stop(time + d + 0.05);
    });
  };
  /* 대금/피리 — 부드러운 어택, 은은한 비브라토, 숨결 소리 */
  M.v42Flute = function(freq, time, dur, vol, opts){
    opts = opts || {};
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const d = Math.max(0.2, dur), v = vol || 0.07;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
    const g = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine'; o2.type = 'triangle'; o3.type = 'sine';
    o.frequency.setValueAtTime(freq * 0.972, time); o.frequency.exponentialRampToValueAtTime(freq, time + 0.09);
    o2.frequency.setValueAtTime(freq * 2 * 0.972, time); o2.frequency.exponentialRampToValueAtTime(freq * 2, time + 0.09);
    o3.frequency.setValueAtTime(freq * 3 * 0.972, time); o3.frequency.exponentialRampToValueAtTime(freq * 3, time + 0.09);
    if(opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slide), time + Math.max(0.24, d * 0.86));
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = opts.vib || 4.7;
    lg.gain.setValueAtTime(0.0001, time); lg.gain.linearRampToValueAtTime(freq * 0.0068, time + Math.min(0.34, d * 0.45));
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); lg.connect(o3.frequency);
    g2.gain.value = opts.dizi ? 0.16 : 0.09; g3.gain.value = opts.dizi ? 0.045 : 0.02;
    lp.type = 'lowpass'; lp.frequency.value = opts.dizi ? 3300 : 2250; lp.Q.value = 0.4;
    const atk = Math.min(0.17, d * 0.30), rel = Math.min(0.24, d * 0.30);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(v, time + atk);
    g.gain.linearRampToValueAtTime(v * 0.84, time + Math.max(atk + 0.01, d - rel));
    g.gain.linearRampToValueAtTime(0.0001, time + d);
    o.connect(g); o2.connect(g2); g2.connect(g); o3.connect(g3); g3.connect(g); g.connect(lp); lp.connect(out);
    if(AudioSys.echo){ const e = ctx.createGain(); e.gain.value = 0.30; lp.connect(e); e.connect(AudioSys.echo); }
    const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf(ctx); ns.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = opts.dizi ? 2500 : 1450; nf.Q.value = 0.7;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, time); ng.gain.linearRampToValueAtTime(v * 0.10, time + atk); ng.gain.exponentialRampToValueAtTime(0.0002, time + d);
    ns.connect(nf); nf.connect(ng); ng.connect(out);
    const end = time + d + 0.07;
    o.start(time); o2.start(time); o3.start(time); lfo.start(time); ns.start(time);
    o.stop(end); o2.stop(end); o3.stop(end); lfo.stop(end); ns.stop(end);
  };
  /* 얼후 — 활로 긋는 듯한 비음과 깊은 비브라토의 영웅 리드 */
  M.v42Erhu = function(freq, time, dur, vol){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const d = Math.max(0.24, dur), v = vol || 0.075;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'triangle';
    o.frequency.setValueAtTime(freq * 0.978, time); o.frequency.exponentialRampToValueAtTime(freq, time + 0.1);
    o2.frequency.setValueAtTime(freq * 0.978, time); o2.frequency.exponentialRampToValueAtTime(freq, time + 0.1);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.3;
    lg.gain.setValueAtTime(0.0001, time); lg.gain.linearRampToValueAtTime(freq * 0.0082, time + Math.min(0.4, d * 0.5));
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, time); lp.frequency.linearRampToValueAtTime(2150, time + Math.min(0.4, d * 0.5)); lp.Q.value = 0.8;
    g2.gain.value = 0.32;
    const atk = Math.min(0.15, d * 0.30), rel = Math.min(0.22, d * 0.30);
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(v, time + atk);
    g.gain.setValueAtTime(v * 0.9, time + Math.max(atk + 0.01, d - rel)); g.gain.linearRampToValueAtTime(0.0001, time + d);
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(out);
    if(AudioSys.echo){ const e = ctx.createGain(); e.gain.value = 0.22; g.connect(e); e.connect(AudioSys.echo); }
    o.start(time); o2.start(time); lfo.start(time);
    o.stop(time + d + 0.07); o2.stop(time + d + 0.07); lfo.stop(time + d + 0.07);
  };
  /* 깊은 베이스 — 부드러운 저역 받침 */
  M.v42Bass = function(freq, time, dur, vol){
    const ctx = AudioSys.ctx; if(!ctx || AudioSys.muted) return; const out = this._v42out(); if(!out) return;
    const d = Math.max(0.2, dur), v = vol || 0.07;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(freq, time); o2.frequency.setValueAtTime(freq, time);
    lp.type = 'lowpass'; lp.frequency.value = 190; lp.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, time); g.gain.linearRampToValueAtTime(v, time + 0.075);
    g.gain.setValueAtTime(v * 0.86, time + Math.max(0.1, d * 0.62)); g.gain.linearRampToValueAtTime(0.0001, time + d);
    o2.gain.value = 0.35;
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out);
    o.start(time); o2.start(time); o.stop(time + d + 0.06); o2.stop(time + d + 0.06);
  };

  /* ---- 악보 (64스텝 = 4마디 · 16스텝/마디) ---- */
  /* 로비 90 BPM — Dm · F · Cadd9 · Asus(G) : 고요하지만 장엄한 강호의 새벽 */
  const L_CH = [
    { bass:F.D2, drone:[F.D2, F.A2], pad:[F.D3, F.A3, F.D4, F.A4], arp:[F.A3, F.D4, F.F4, F.A4, F.D5, F.A4, F.F4, F.D4] },
    { bass:F.F2, drone:[F.F2, F.C3], pad:[F.F3, F.C4, F.F4, F.A4], arp:[F.C4, F.F4, F.A4, F.C5, F.F5, F.C5, F.A4, F.F4] },
    { bass:F.C3, drone:[F.C3, F.G3], pad:[F.C4, F.G4, F.D4, F.G4], arp:[F.G3, F.C4, F.G4, F.C5, F.D5, F.C5, F.G4, F.D4] },
    { bass:F.A2, drone:[F.A2, F.G3], pad:[F.A3, F.D4, F.G4, F.A4], arp:[F.A3, F.D4, F.G4, F.A4, F.C5, F.A4, F.G4, F.D4] }
  ];
  const L_MEL = [
    [0, F.A4, 4], [4, F.C5, 2], [6, F.D5, 2], [8, F.C5, 4], [12, F.A4, 4],
    [16, F.G4, 4], [20, F.A4, 2], [22, F.C5, 4], [26, F.A4, 6],
    [32, F.G4, 2], [34, F.A4, 2], [36, F.C5, 4], [40, F.D5, 2], [42, F.C5, 2], [44, F.A4, 4],
    [48, F.G4, 4], [52, F.A4, 2], [54, F.C5, 2], [56, F.A4, 8]
  ];
  /* 전투 110 BPM — Dm · C · F · G : 긴박하고 무게감 있는 영웅의 전장 */
  const B_CH = [
    { bass:F.D2, pad:[F.D3, F.A3, F.D4, F.A4], ost:[F.D3, F.F3, F.A3, F.C4, F.D4, F.F4, F.A4, F.D5] },
    { bass:F.C3, pad:[F.C3, F.G3, F.C4, F.D4, F.G4], ost:[F.C3, F.G3, F.C4, F.D4, F.G4, F.D5, F.G4, F.D4] },
    { bass:F.F2, pad:[F.F3, F.A3, F.C4, F.F4, F.A4], ost:[F.F3, F.A3, F.C4, F.F4, F.G4, F.A4, F.C5, F.F5] },
    { bass:F.G2, pad:[F.G3, F.A3, F.D4, F.G4, F.A4], ost:[F.G3, F.A3, F.D4, F.G4, F.A4, F.D5, F.G5, F.D5] }
  ];
  const B_OST = [0, 1, 2, 1, 3, 2, 1, 2, 0, 1, 2, 3, 4, 3, 2, 1];
  const B_MEL = [
    [0, F.A4, 2], [2, F.D5, 2], [4, F.F5, 4], [8, F.G5, 2], [10, F.F5, 2], [12, F.D5, 4],
    [16, F.C5, 4], [20, F.D5, 2], [22, F.F5, 2], [24, F.G5, 4], [28, F.F5, 2], [30, F.C5, 2],
    [32, F.D5, 4], [36, F.F5, 2], [38, F.G5, 4], [42, F.A5, 2], [44, F.G5, 2], [46, F.F5, 2],
    [48, F.G5, 4], [52, F.F5, 2], [54, F.D5, 2], [56, F.C5, 2], [58, F.D5, 6]
  ];

  M.schedule = function(mode, step, time, stepDur){
    if(AudioSys.muted || !AudioSys.ctx) return;
    const m = step % 64, bar = Math.floor(m / 16) % 4, a = m % 16, loop = Math.floor(step / 64);
    const isBoss = (typeof G !== 'undefined' && G && G.boss);
    if(mode === 'battle'){
      const ch = B_CH[bar];
      /* 패드 + 깊은 베이스 */
      if(a === 0){
        this.v42Pad(ch.pad, time, stepDur * 16 * 1.02, 0.019, 640);
        this.v42Bass(ch.bass, time, stepDur * 16 * 0.9, 0.075);
        if(bar % 2 === 0) this.v42Cymbal(time, 0.032, 0.6);
        if(bar === 3) this.v42Cymbal(time + stepDur * 8, 0.02, 0.4);
      }
      /* 전고/북 — 묵직하고 박진감 있는 장단 */
      if(a === 0) this.v42Taiko(time, 0.24, 'deep');
      if(a === 4) this.v42Taiko(time, 0.115, 'mid');
      if(a === 6) this.v42Taiko(time, 0.16, 'deep');
      if(a === 8) this.v42Taiko(time, 0.21, 'deep');
      if(a === 10) this.v42Taiko(time, 0.10, 'mid');
      if(a === 12) this.v42Taiko(time, 0.165, 'deep');
      if(a === 14) this.v42Taiko(time, 0.115, 'mid');
      if(a === 15) this.v42Taiko(time, 0.08, 'high');
      if(isBoss && (a === 3 || a === 11)) this.v42Taiko(time, 0.10, 'mid');
      if(a === 14 && bar === 3){ this.v42Taiko(time + stepDur * 0.5, 0.07, 'high'); }
      /* 목탁 · 심벌 장식 */
      if(a % 2 === 1) this.v42Clack(time, 0.022 + (a % 4 === 3 ? 0.012 : 0), 1320 + (a % 4) * 110);
      if(a === 4 && bar % 2 === 1) this.v42Cymbal(time, 0.02, 0.32);
      /* 베이스 8분 펄스 */
      if(a % 2 === 0 && a !== 0){
        const oct = (a === 14) ? 2 : 1;
        this.v42Bass(ch.bass * oct, time, stepDur * 1.85, 0.062);
      }
      /* 긴박한 고쟁 오스티나토 (16분) */
      const oi = B_OST[a], note = ch.ost[Math.min(7, oi)];
      const acc = (a % 4 === 0);
      this.v42Zheng(note, time, 0.028 + (acc ? 0.020 : 0), Math.sin(step * 0.42 + bar) * 0.36, { bright:true, cutoff:2700 });
      if(a % 4 === 2) this.v42Zheng(ch.ost[Math.min(7, oi + 1)], time + stepDur * 0.5, 0.016, -Math.sin(step * 0.5) * 0.3, { bright:true, cutoff:2400 });
      if(a === 7 || a === 15) this.v42Zheng(ch.ost[Math.min(7, oi + 2)], time + stepDur * 0.5, 0.018, 0.28, { bright:true, cutoff:2600 });
      /* 영웅 리드 — 얼후 + 높은 피리(2중주) */
      for(let i = 0; i < B_MEL.length; i++){
        const ev = B_MEL[i]; if(ev[0] !== m) continue;
        const dur = Math.max(0.26, ev[2] * stepDur * 0.94);
        this.v42Erhu(ev[1], time, dur, isBoss ? 0.090 : 0.078);
        this.v42Flute(ev[1] * 2, time, dur, 0.022, { dizi:true, vib:5.1 });
        this.v42Zheng(ev[1] / 2, time, 0.026, 0.12, { cutoff:1900 });
      }
      /* 먼 북소리 여운 */
      if(a === 0 && loop % 2 === 1) this.bell(F.D4, time, 0.012);
    } else {
      const ch = L_CH[bar];
      /* 패드 드론 + 깊은 베이스 */
      if(a === 0){
        this.v42Pad(ch.drone.concat(ch.pad), time, stepDur * 16 * 1.04, 0.020, 470);
        this.v42Bass(ch.bass, time, stepDur * 16 * 0.93, 0.066);
        if(loop % 2 === 0) this.bell(F.A4, time, 0.014);
      }
      /* 깊고 느린 태고/북 펄스 — 고요한 심장 박동 */
      if(a === 0) this.v42Taiko(time, 0.17, 'deep');
      if(a === 8) this.v42Taiko(time, 0.08, 'mid');
      if(a === 14) this.v42Clack(time, 0.012, 1500);
      if(a === 15 && bar % 2 === 1) this.v42Taiko(time, 0.035, 'high');
      /* 흐르는 고쟁 아르페지오 (8분음) */
      if(a % 2 === 0){
        const idx = a / 2, note = ch.arp[idx];
        this.v42Zheng(note, time, 0.032 + (idx % 4 === 0 ? 0.014 : 0), Math.sin(step * 0.34 + bar) * 0.38, { cutoff:2100 });
        if(a === 4 || a === 12) this.v42Zheng(ch.arp[(idx + 3) % 8], time + stepDur * 0.5, 0.016, -0.26, { cutoff:2000 });
      }
      if(a === 15) this.v42Zheng(ch.arp[7], time + stepDur * 0.5, 0.018, 0.3, { cutoff:1900 });
      /* 대금 선율 — 길게 읊조리는 강호의 노래 */
      for(let i = 0; i < L_MEL.length; i++){
        const ev = L_MEL[i]; if(ev[0] !== m) continue;
        const dur = Math.max(0.55, ev[2] * stepDur * 0.95);
        this.v42Flute(ev[1], time, dur, 0.082);
        this.v42Zheng(ev[1] / 2, time, 0.026, 0.14, { cutoff:1900 });
        this.v42Zheng(ev[1] / 4, time + stepDur * 0.04, 0.02, -0.12, { cutoff:1600 });
      }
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
    if(this._v41mode !== mode || !this._v41next || this._v41next < now - 0.3){ this._v41mode = mode; this._v41step = 0; this._v41next = now + 0.1; }
    const stepDur = mode === 'battle' ? (60 / 110 / 4) : (60 / 90 / 4);
    this._v41bpm = mode === 'battle' ? 110 : 90;
    let guard = 0;
    while(this._v41next < now + 0.40 && guard++ < 16){
      try{ V33Music.schedule(mode, this._v41step, this._v41next, stepDur); }catch(e){}
      this._v41step++; this._v41next += stepDur;
    }
  };
})();

/* ======================================================================
   5. 테스트 훅 (V4.2)
   ====================================================================== */
try{
  window.__V42 = {
    music: function(){ return { mode:Music24._v41mode, step:Music24._v41step, bpm:Music24._v41bpm }; },
    dollInfo: function(){
      const r = function(s){ const e = qs(s); if(!e) return null; const b = e.getBoundingClientRect(); return { x:Math.round(b.x), y:Math.round(b.y), w:Math.round(b.width), h:Math.round(b.height) }; };
      return { stage:r('#v41dollStage'), card:r('#v41dollChar'), img:r('#v41dollChar img'), side:r('.v41dollSide'), inv:r('#v41dollInv'),
        slots:qsa('.v41dollSlot').map(function(s){ const b = s.getBoundingClientRect(); return { slot:Number(s.dataset.slot), x:Math.round(b.x), y:Math.round(b.y), w:Math.round(b.width), h:Math.round(b.height), filled:s.classList.contains('filled') }; }),
        fil:qsa('.v42dfil').length, tag:(qs('.v42dollTag') ? qs('.v42dollTag').textContent : '') };
    },
    cardsInfo: function(){
      const cards = qsa('#herocards .herocard.pc-roster');
      const c0 = cards[0];
      const cs = c0 ? getComputedStyle(c0) : null;
      const art = qs('#detail .v23detailArt');
      return {
        count: cards.length,
        card: c0 ? (function(){ const b = c0.getBoundingClientRect(); return { w:Math.round(b.width), h:Math.round(b.height) }; })() : null,
        holo: c0 ? !!c0.querySelector('.pc-holo') && getComputedStyle(c0.querySelector('.pc-holo')).display : false,
        holo2: c0 ? !!c0.querySelector('.pc-holo2') : false,
        spark: c0 ? !!c0.querySelector('.pc-spark') : false,
        fil: c0 ? c0.querySelectorAll('.pc-fil').length : 0,
        headText: c0 && c0.querySelector('.pc-head') ? c0.querySelector('.pc-head').textContent.replace(/\\s+/g,' ').trim() : '',
        plateText: c0 && c0.querySelector('.pc-plate') ? c0.querySelector('.pc-plate').textContent.replace(/\\s+/g,' ').trim() : '',
        transform: cs ? cs.transform : '',
        detail: art ? {
          hasHead: !!art.querySelector('.v42dHead'), hasPlate: !!art.querySelector('.v42dPlate'),
          headText: art.querySelector('.v42dHead') ? art.querySelector('.v42dHead').textContent.replace(/\\s+/g,' ').trim() : '',
          plateText: art.querySelector('.v42dPlate') ? art.querySelector('.v42dPlate').textContent.replace(/\\s+/g,' ').trim() : '',
          rect: (function(){ const b = art.getBoundingClientRect(); return { w:Math.round(b.width), h:Math.round(b.height) }; })()
        } : null
      };
    },
    decorate: function(){ try{ v42DecorateRoster(); v42DecorateDetail(); v42DecorateDoll(); }catch(e){} }
  };
}catch(e){}
})();

