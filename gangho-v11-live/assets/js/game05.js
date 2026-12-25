
/* ======================================================================
   환생했더니 무림에 떨어졌다 V4.4 — 장비창 보유 스킨 장착/해제 · 롤(LoL) 스타일 협객 선택창
   · 1. 장비(페이퍼돌) 탭: 현재 협객의 보유 스킨 목록(기본 외형 + 보유 스킨)
        · 즉시 장착 / 기본 외형 복귀(해제) · 스킨 상점 바로가기
        · v43SetSkin / v43ResetSkin / v43ApplyPortraits / v43ClearSpriteCaches 와 완전 연동
   · 2. 협객 탭: LoL 챔피언 선택창 스타일
        · 좌측: 21협객 사각 박스 그리드(초상화 + 이름 + 등급/경지 + 문파·속성 점 + 스킨 배지)
        · 우측 고정 패널: 대형 일러스트(스킨 반영) + 스탯(HP/ATK/SPD/전투력)
          + 시작 무공 · 고유 절기 설명 + 보유 스킨/등급 정보 + '이 협객으로 출전' 버튼
   ====================================================================== */
(function(){
'use strict';
const qs = function(s, r){ return (r || document).querySelector(s); };
const qsa = function(s, r){ return Array.from((r || document).querySelectorAll(s)); };
const V43 = window.__V43 || null;
function v44Sig(str){ let h = 5381; for(let i = 0; i < str.length; i++){ h = ((h << 5) + h + str.charCodeAt(i)) | 0; } return String(h >>> 0) + ':' + str.length; }
function v44GradeOf(i){ try{ return (window.__V41 && window.__V41.gradeOf) ? window.__V41.gradeOf(i) : 0; }catch(e){ return 0; } }
function v44Grades(){ try{ return (window.__V41 && window.__V41.grades) || [{name:'일반',hanja:'凡',color:'#cfd8d4',need:3,mult:1}]; }catch(e){ return [{name:'일반',hanja:'凡',color:'#cfd8d4',need:3,mult:1}]; } }
function v44SkinFor(heroId){ try{ return (V43 && V43.equippedSkinObj) ? V43.equippedSkinObj(heroId) : null; }catch(e){ return null; } }
function v44SkinsFor(heroId){ try{ return (V43 && V43.skinsFor) ? V43.skinsFor(heroId) : []; }catch(e){ return []; } }
function v44Owned(){ try{ return (V43 && V43.state && V43.state.owned) || []; }catch(e){ return []; } }
function v44ThemeColor(theme){ try{ return (V43 && V43.themeColor && V43.themeColor[theme]) || '#c8a45d'; }catch(e){ return '#c8a45d'; } }
function v44ThemeIcon(theme){ try{ return (V43 && V43.themeIcon && V43.themeIcon[theme]) || ''; }catch(e){ return ''; } }
function v44SkinIdOf(heroId){ try{ return (V43 && V43.skinOf) ? V43.skinOf(heroId) : null; }catch(e){ return null; } }

/* ======================================================================
   1. V4.4 CSS
   ====================================================================== */
const V44_CSS = `
/* ========== V4.4 · 1. 장비(페이퍼돌) 탭 — 보유 스킨 패널 ========== */
#v2camp.v41dollOn .v41dollSide{ grid-template-rows:auto minmax(0,1fr)!important; align-items:stretch!important; }
#v2camp.v41dollOn .v41dollStats{ grid-column:1!important; grid-row:1!important; align-self:start!important; min-height:0!important; }
#v2camp.v41dollOn .v41dollSel{ grid-column:2!important; grid-row:1 / span 2!important; min-height:0!important; height:100%!important; }
#v2camp.v41dollOn .v44skins{
  grid-column:1!important; grid-row:2!important; align-self:stretch!important;
  min-height:0!important; min-width:0!important; margin-top:8px;
  display:flex!important; flex-direction:column!important; gap:4px!important;
  overflow:auto!important; padding:7px 8px!important;
  border:1px solid rgba(231,200,126,.22)!important; border-radius:10px!important;
  background:rgba(18,14,12,.8)!important; color:#efe6d6!important;
  font-family:"Noto Sans KR",sans-serif!important;
  scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5);
}
#v2camp.v41dollOn .v44skHead{ flex:none; display:flex; align-items:center; gap:5px; min-width:0; }
#v2camp.v41dollOn .v44skHead b{ font:900 11px/1 "Noto Serif KR",serif; color:#ffe6b8; white-space:nowrap; }
#v2camp.v41dollOn .v44skHead small{ margin-left:auto; font:800 8.5px/1 "Noto Sans KR",sans-serif; color:#b8a688; white-space:nowrap; }
#v2camp.v41dollOn .v44skList{ flex:1 1 auto; min-height:0; display:flex; flex-direction:column; gap:4px; }
#v2camp.v41dollOn .v44skCard{
  flex:none; display:flex; align-items:center; gap:5px; min-width:0;
  padding:4px 5px; border-radius:7px; border:1px solid rgba(231,200,126,.16);
  background:rgba(255,240,200,.04); color:#e8dcc4; text-align:left; font-family:inherit;
}
#v2camp.v41dollOn .v44skCard.eq{ border-color:#ffd98c; background:rgba(240,207,134,.13); box-shadow:0 0 10px rgba(240,207,134,.18); }
#v2camp.v41dollOn .v44skCard.locked{ opacity:.86; border-style:dashed; }
#v2camp.v41dollOn .v44skThumb{ flex:none; width:30px; height:40px; border-radius:5px; overflow:hidden; border:1px solid rgba(231,200,126,.3); background:#0c0a0a; }
#v2camp.v41dollOn .v44skThumb img{ width:100%; height:100%; object-fit:cover; object-position:50% 10%; display:block; }
#v2camp.v41dollOn .v44skCard.locked .v44skThumb img{ filter:grayscale(.75) brightness(.62); }
#v2camp.v41dollOn .v44skTx{ flex:1 1 auto; min-width:0; display:flex; flex-direction:column; gap:1px; }
#v2camp.v41dollOn .v44skTx b{ font:900 10px/1.15 "Noto Serif KR",serif; color:#fdf0d8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#v2camp.v41dollOn .v44skTx small{ font:700 7.8px/1.25 "Noto Sans KR",sans-serif; color:#c9b08a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#v2camp.v41dollOn .v44skOn{ flex:none; font:900 8px/1 "Noto Sans KR",sans-serif; color:#1b1204; background:linear-gradient(180deg,#ffe9b0,#d4a94d); border-radius:999px; padding:3px 6px; white-space:nowrap; }
#v2camp.v41dollOn .v44skBtn{
  flex:none; min-height:22px!important; font:900 8.5px/1 "Noto Sans KR",sans-serif; color:#ffe6b8; padding:4px 6px;
  border-radius:6px; border:1px solid rgba(231,200,126,.5);
  background:linear-gradient(180deg, rgba(60,40,24,.95), rgba(24,16,11,.95)); cursor:pointer; white-space:nowrap;
  transition:border-color .15s, box-shadow .15s, transform .1s;
}
#v2camp.v41dollOn .v44skBtn:hover{ border-color:#fff0c8; box-shadow:0 0 10px rgba(255,210,130,.35); }
#v2camp.v41dollOn .v44skBtn:active{ transform:scale(.96); }
#v2camp.v41dollOn .v44skBtn.primary{ color:#1c1204; border:0; background:linear-gradient(180deg,#ffe9b0,#d4a94d); box-shadow:0 0 10px rgba(255,200,110,.35); }
#v2camp.v41dollOn .v44skEmpty{ font:800 9.5px/1.4 "Noto Sans KR",sans-serif; color:#b8a688; padding:3px 2px; }
#v2camp.v41dollOn .v44skEmpty small{ display:block; font-weight:700; font-size:8px; color:#93846c; }
#v2camp.v41dollOn .v44skShopLink{
  flex:none; min-height:22px!important; align-self:stretch; text-align:center; font:800 8.5px/1 "Noto Sans KR",sans-serif;
  color:#8ff5dd; background:rgba(16,40,38,.5); border:1px solid rgba(126,240,216,.35);
  border-radius:6px; padding:5px 5px; cursor:pointer; white-space:nowrap;
}
#v2camp.v41dollOn .v44skShopLink:hover{ border-color:#c8fff2; box-shadow:0 0 10px rgba(94,234,212,.28); }
@media (max-height:520px){
  #v2camp.v41dollOn .v41dollStats{ padding:3px 5px!important; gap:2px!important; }
  #v2camp.v41dollOn .v41dollStats .ssGrid{ gap:2px!important; }
  #v2camp.v41dollOn .v41dollStats .ss{ padding:1px 2px!important; line-height:1.05!important; }
  #v2camp.v41dollOn .v41dollStats .ss small{ line-height:1.05!important; }
  #v2camp.v41dollOn .v41dollStats .ss b{ line-height:1.15!important; }
  #v2camp.v41dollOn .v41dollStats .sets{ line-height:1!important; }
  #v2camp.v41dollOn .v41dollStats > div[style]{ line-height:1.2!important; }
  #v2camp.v41dollOn .v44skins{ padding:3px 5px!important; gap:2px!important; border-radius:8px!important; margin-top:4px; }
  #v2camp.v41dollOn .v44skHead b{ font-size:9px!important; }
  #v2camp.v41dollOn .v44skHead small{ font-size:7px!important; }
  #v2camp.v41dollOn .v44skList{ gap:2px!important; }
  #v2camp.v41dollOn .v44skCard{ padding:1px 4px!important; gap:4px!important; border-radius:5px!important; }
  #v2camp.v41dollOn .v44skThumb{ width:18px!important; height:22px!important; border-radius:4px!important; }
  #v2camp.v41dollOn .v44skTx b{ font-size:8px!important; }
  #v2camp.v41dollOn .v44skTx small{ display:none!important; }
  #v2camp.v41dollOn .v44skOn{ font-size:6.5px!important; padding:2px 4px!important; }
  #v2camp.v41dollOn .v44skBtn{ min-height:16px!important; font-size:7px!important; padding:2px 4px!important; border-radius:4px!important; }
  #v2camp.v41dollOn .v44skShopLink{ min-height:16px!important; font-size:7px!important; padding:2px 4px!important; border-radius:4px!important; }
  #v2camp.v41dollOn .v44skEmpty{ font-size:7.5px!important; padding:1px 2px!important; }
}

/* ========== V4.4 · 2. 협객 선택 — LoL 챔피언 선택창 스타일 ========== */
#selectscreen.v22active #step1:not(.hidden){
  display:grid!important;
  grid-template-columns:minmax(0,1fr) clamp(300px,30vw,372px)!important;
  grid-template-rows:auto minmax(0,1fr) auto auto!important;
  column-gap:12px!important; row-gap:8px!important;
  height:calc(100dvh - var(--v37-chrome))!important; max-height:none!important;
  padding:4px 12px 0!important; margin:0!important; overflow:hidden!important; align-content:stretch!important;
}
#selectscreen.v22active #step1 .stephead,
#selectscreen.v22active #step1 .stepsub,
#selectscreen.v22active #step1 #v41scrollCue{ display:none!important; }
#selectscreen.v22active #step1 #herofilter,
#selectscreen.v22active #step1 .herofilter{
  grid-column:1!important; grid-row:1!important; justify-content:flex-start!important;
  display:flex!important; align-items:center!important; gap:5px!important;
  margin:0!important; padding:0!important; height:30px!important; min-height:0!important;
  flex-wrap:nowrap!important; overflow-x:auto!important; overflow-y:hidden!important;
}
#selectscreen.v22active #step1 .herofilter button{
  flex:0 0 auto!important; min-height:26px!important; height:26px!important; padding:3px 12px!important;
  font-size:11.5px!important; font-weight:800!important; border-radius:6px!important; letter-spacing:0!important;
  background:rgba(16,15,20,.9)!important; color:#b9ad9a!important;
  border:1px solid rgba(231,200,126,.22)!important;
}
#selectscreen.v22active #step1 .herofilter button.sel{
  color:#1a1204!important; background:linear-gradient(180deg,#ffe9b0,#d4a94d)!important;
  border-color:#ffe9b0!important; box-shadow:0 0 10px rgba(240,207,134,.35)!important;
}
#selectscreen.v22active #step1 #herocards{
  grid-column:1!important; grid-row:2 / span 3!important;
  display:grid!important; grid-template-columns:repeat(auto-fill,minmax(110px,1fr))!important;
  gap:8px!important; align-content:start!important; align-items:start!important;
  overflow-y:auto!important; overflow-x:hidden!important;
  padding:2px 5px 12px 2px!important; margin:0!important; min-height:0!important; max-width:none!important;
  scrollbar-width:thin; scrollbar-color:#c8a45d rgba(20,16,14,.5);
}
#selectscreen.v22active #step1 #herocards .herocard.v44box{
  position:relative!important; display:block!important;
  width:100%!important; height:auto!important; aspect-ratio:1/1.36!important;
  min-height:0!important; min-width:0!important; padding:0!important; margin:0!important;
  border-radius:9px!important; border:1.5px solid rgba(231,200,126,.26)!important;
  background:#0b0c11!important; overflow:hidden!important; cursor:pointer!important;
  transform:none!important; filter:none!important; box-shadow:none!important;
  text-align:left!important; isolation:isolate!important; touch-action:manipulation!important;
  transition:border-color .12s ease, box-shadow .12s ease!important;
  -webkit-tap-highlight-color:transparent;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box::before,
#selectscreen.v22active #step1 #herocards .herocard.v44box::after{ content:none!important; display:none!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box.hidden{ display:none!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box:hover{ border-color:rgba(255,225,160,.7)!important; box-shadow:0 0 12px rgba(231,200,126,.25)!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box.sel{
  border-color:#ffe4a3!important;
  box-shadow:0 0 0 1.5px #ffe4a3, 0 0 18px rgba(255,214,120,.55), inset 0 0 16px rgba(255,214,120,.16)!important;
  filter:none!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box:focus-visible{ outline:2px solid #fff0c4!important; outline-offset:2px; }
#selectscreen.v22active #step1 #herocards .herocard.v44box .v23portrait{
  position:absolute!important; inset:0!important; display:block!important;
  width:auto!important; height:auto!important; aspect-ratio:auto!important; min-height:0!important;
  border:0!important; border-radius:0!important; background:#111218!important; box-shadow:none!important; overflow:hidden!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v23portraitimg{
  position:absolute!important; inset:0!important; width:100%!important; height:100%!important; max-height:none!important; min-height:0!important;
  object-fit:cover!important; object-position:50% 12%!important;
  filter:saturate(1.05) contrast(1.05)!important; transform:none!important; transition:transform .18s ease!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box:hover .v23portraitimg{ transform:scale(1.05)!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box .v44shade{
  position:absolute!important; inset:0!important; z-index:2!important; pointer-events:none!important;
  background:linear-gradient(180deg, rgba(6,6,10,.5) 0%, rgba(6,6,10,0) 32%, rgba(6,6,10,.06) 52%, rgba(6,6,10,.9) 100%)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v41gb{
  position:absolute!important; top:4px!important; left:4px!important; z-index:3!important; margin:0!important;
  display:inline-flex!important; align-items:center!important; gap:2px!important;
  font-size:7px!important; line-height:1.25!important; padding:1px 4px 1px 3px!important;
  border-radius:999px!important; background:rgba(6,7,10,.82)!important; box-shadow:0 1px 3px rgba(0,0,0,.7)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v41gb b{ font-size:7px!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box .v43miniSkin{
  position:absolute!important; left:auto!important; top:4px!important; right:4px!important; z-index:3!important;
  transform:none!important; display:block!important; pointer-events:none!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v43miniSkin .v43theme{
  font-size:6.5px!important; padding:1px 4px!important; gap:2px!important;
  background:rgba(6,7,10,.85)!important; box-shadow:0 1px 3px rgba(0,0,0,.7)!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v43miniSkin .v43theme svg{ width:7px!important; height:7px!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box .v44tBot{
  position:absolute!important; left:0!important; right:0!important; bottom:0!important; z-index:3!important;
  display:flex!important; flex-direction:column!important; gap:1px!important;
  padding:0 6px 5px!important; pointer-events:none!important; min-width:0!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v44tName{
  font:900 13px/1.1 "Noto Serif KR",serif!important; color:#fff2da!important;
  text-shadow:0 1px 3px #000, 0 0 6px rgba(0,0,0,.8)!important;
  white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; display:block!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box.sel .v44tName{ color:#ffe9b0!important; }
#selectscreen.v22active #step1 #herocards .herocard.v44box .v44tMeta{
  display:flex!important; align-items:center!important; gap:3px!important; min-width:0!important;
  font:700 8.5px/1.15 "Noto Sans KR",sans-serif!important; color:#cbb994!important;
  white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important;
}
#selectscreen.v22active #step1 #herocards .herocard.v44box .v44dot{
  flex:none!important; width:6px!important; height:6px!important; border-radius:50%!important;
  box-shadow:0 0 0 1px rgba(255,255,255,.45)!important;
}
/* 우측 고정 패널 — 대형 일러스트 */
#selectscreen.v22active #step1 #detail .v23detailArt{
  grid-column:2!important; grid-row:1 / span 2!important;
  position:relative!important; width:auto!important; height:auto!important; min-height:0!important; max-height:none!important;
  aspect-ratio:auto!important; border-radius:12px!important; overflow:hidden!important; transform:none!important;
  border:1px solid rgba(231,200,126,.45)!important;
  background:radial-gradient(ellipse 72% 58% at 50% 30%, color-mix(in srgb, var(--acc,#5eead4) 34%, transparent), transparent 72%), linear-gradient(180deg,#13161d 0%,#07090c 78%)!important;
  box-shadow:0 8px 22px rgba(0,0,0,.55), inset 0 0 46px rgba(0,0,0,.6)!important;
}
#selectscreen.v22active #step1 #detail .v23detailArt.v42dc{ transform:none!important; }
#selectscreen.v22active #step1 #detail .v23detailArt.v42dc::before{ display:none!important; }
#selectscreen.v22active #step1 #detail .v23detailArt.v42dc::after{
  display:block!important; content:""!important; position:absolute!important; inset:0!important; z-index:2!important; pointer-events:none!important;
  background:linear-gradient(180deg, rgba(6,6,10,.22) 0%, transparent 24%, transparent 62%, rgba(6,6,10,.86) 100%)!important;
  border-radius:inherit!important;
}
#selectscreen.v22active #step1 #detail .v23detailArt .v42dHead,
#selectscreen.v22active #step1 #detail .v23detailArt .v42dPlate,
#selectscreen.v22active #step1 #detail .v23detailArt .v42dHolo,
#selectscreen.v22active #step1 #detail .v23detailArt .v42dHolo2,
#selectscreen.v22active #step1 #detail .v23detailArt .v42dSheen,
#selectscreen.v22active #step1 #detail .v23detailArt .v42dSpark,
#selectscreen.v22active #step1 #detail .v23detailArt .v42dGloss,
#selectscreen.v22active #step1 #detail .v23detailArt .pc-fil{ display:none!important; }
#selectscreen.v22active #step1 #detail .v23detailArt .v23detailimg{
  position:absolute!important; inset:0!important; width:100%!important; height:100%!important; max-height:none!important;
  object-fit:cover!important; object-position:50% 12%!important;
  animation:none!important; transform:none!important; filter:none!important; z-index:1!important;
}
/* 우측 고정 패널 — 정보 */
#selectscreen.v22active #step1 #detail > .v23detailInfo{
  grid-column:2!important; grid-row:3!important;
  display:flex!important; flex-direction:column!important; align-items:stretch!important; gap:4px!important;
  padding:7px 9px 8px!important; min-width:0!important; min-height:0!important; align-self:stretch!important; justify-content:flex-start!important;
  border-radius:11px!important; border:1px solid rgba(231,200,126,.28)!important;
  background:linear-gradient(180deg, rgba(20,17,22,.94), rgba(10,9,12,.97))!important; overflow:hidden!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23sect{ font-size:9px!important; line-height:1.1!important; letter-spacing:.05em!important; color:#d9c39a!important; margin:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44dHead{ display:flex!important; align-items:center!important; gap:6px!important; min-width:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo h2{
  font-size:23px!important; line-height:1!important; margin:0!important; letter-spacing:-.02em!important; color:#fff3dd!important;
  text-shadow:0 2px 6px rgba(0,0,0,.7)!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44dHead .v44elem{
  margin-left:auto!important; flex:none!important; width:20px!important; height:20px!important;
  display:grid!important; place-items:center!important; border-radius:50%!important;
  border:1px solid rgba(231,200,126,.32)!important; background:rgba(255,240,200,.05)!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44dHead .v44elem svg{ width:14px!important; height:14px!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow{ display:flex!important; align-items:center!important; gap:5px!important; flex-wrap:nowrap!important; min-width:0!important; margin:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow small{ font-size:8px!important; color:#b8a88c!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; flex:1 1 auto!important; min-width:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow .v41gb{ font-size:7.5px!important; padding:1px 5px!important; flex:none!important; margin:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow .v41gb b{ font-size:7.5px!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v41gradeUpBtn{ flex:none!important; font-size:8px!important; padding:2px 6px!important; min-height:0!important; margin:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats{
  display:grid!important; grid-template-columns:repeat(5,minmax(0,1fr))!important; gap:3px!important; margin:0!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats > div{
  padding:4px 1px!important; min-height:0!important; border-radius:5px!important; display:block!important; text-align:center!important;
  background:rgba(255,240,200,.05)!important; border:1px solid rgba(231,200,126,.18)!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats small{ font-size:8px!important; line-height:1.1!important; color:#b9a888!important; letter-spacing:0!important; display:block!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats b{ font-size:12.5px!important; line-height:1.2!important; color:#fff0cf!important; margin-top:1px!important; display:block!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats > div.v44statCp b{ color:#ffe08a!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skillGrid{ display:grid!important; grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important; gap:5px!important; min-width:0!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill{
  display:flex!important; flex-wrap:wrap!important; align-items:center!important; gap:3px 5px!important; margin:0!important;
  padding:4px 5px!important; border-radius:6px!important; min-width:0!important;
  border:1px solid rgba(231,200,126,.14)!important; background:rgba(255,240,200,.03)!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill > i{
  flex:none!important; width:22px!important; height:22px!important; border-radius:5px!important; font-size:0!important;
  display:grid!important; place-items:center!important; background:rgba(255,240,200,.05)!important; border:1px solid rgba(231,200,126,.2)!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill > i svg{ width:16px!important; height:16px!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill > div{ flex:1 1 auto!important; min-width:0!important; display:flex!important; flex-direction:column!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill b{ font-size:10.5px!important; line-height:1.15!important; color:#f3dbc2!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill small{ font-size:7px!important; line-height:1.1!important; color:#a9977c!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skillDesc{
  flex:1 0 100%!important; margin:0!important; font:700 8.5px/1.4 "Noto Sans KR",sans-serif!important; color:#c3b294!important;
  display:-webkit-box!important; -webkit-line-clamp:2!important; -webkit-box-orient:vertical!important; overflow:hidden!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo{
  display:flex!important; align-items:center!important; gap:5px!important; min-width:0!important;
  padding:4px 6px!important; border-radius:6px!important; border:1px dashed rgba(231,200,126,.26)!important; background:rgba(255,240,200,.03)!important;
  font:800 9px/1.2 "Noto Sans KR",sans-serif!important; color:#d5c4a4!important;
}
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo .v44soLbl{ flex:none!important; font-size:7.5px!important; color:#a9977c!important; letter-spacing:.04em!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo b{ flex:0 1 auto!important; min-width:0!important; color:#ffe6b8!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo small{ flex:1 1 auto!important; min-width:0!important; font-size:7.5px!important; color:#9fc4bb!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; text-align:right!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo .v43theme{ flex:none!important; font-size:7px!important; padding:1px 5px!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo .v43theme svg{ width:8px!important; height:8px!important; }
#selectscreen.v22active #step1 #detail > .v23detailInfo .v23details{ display:none!important; }
#selectscreen.v22active #step1 .stepnav{
  grid-column:2!important; grid-row:4!important; position:static!important;
  padding:0!important; margin:0!important; background:none!important; display:block!important; min-height:0!important;
}
#selectscreen.v22active #step1 .stepnav .bigbtn{
  width:100%!important; min-height:42px!important; font-size:15px!important; font-weight:900!important; letter-spacing:.04em!important;
  color:#1c1204!important; background:linear-gradient(180deg,#ffe9b0,#d4a94d)!important; border:0!important; border-radius:9px!important;
  box-shadow:0 0 18px rgba(240,207,134,.4), 0 4px 12px rgba(0,0,0,.5)!important; clip-path:none!important;
}
#selectscreen.v22active #step1 .stepnav .bigbtn:hover{ filter:brightness(1.06); }

@media (max-height:520px){
  #selectscreen.v22active #step1:not(.hidden){
    grid-template-columns:minmax(0,1fr) 246px!important;
    column-gap:7px!important; row-gap:4px!important; padding:2px 8px 0!important;
  }
  #selectscreen.v22active #step1 #herofilter,
  #selectscreen.v22active #step1 .herofilter{ height:26px!important; gap:4px!important; }
  #selectscreen.v22active #step1 .herofilter button{ min-height:24px!important; height:24px!important; padding:2px 10px!important; font-size:10.5px!important; }
  #selectscreen.v22active #step1 #herocards{
    grid-template-columns:repeat(auto-fill,minmax(74px,1fr))!important; gap:5px!important; padding:1px 4px 8px 1px!important;
  }
  #selectscreen.v22active #step1 #herocards .herocard.v44box{ border-radius:7px!important; aspect-ratio:1/1.06!important; border-width:1px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v41gb{ top:2px!important; left:2px!important; font-size:6px!important; padding:0 3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v41gb b{ font-size:6px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v43miniSkin{ top:2px!important; right:2px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v43miniSkin .v43theme{ font-size:5.5px!important; padding:0 3px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v43miniSkin .v43theme svg{ width:6px!important; height:6px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v44tBot{ padding:0 3px 2px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v44tName{ font-size:10px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v44tMeta{ font-size:6.5px!important; gap:2px!important; }
  #selectscreen.v22active #step1 #herocards .herocard.v44box .v44dot{ width:5px!important; height:5px!important; }
  #selectscreen.v22active #step1 #detail .v23detailArt{ border-radius:8px!important; border-width:1px!important; }
  #selectscreen.v22active #step1 #detail .v23detailArt .v23detailimg{ object-position:50% 14%!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo{ padding:3px 5px 4px!important; gap:2px!important; border-radius:7px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23sect{ font-size:7px!important; line-height:1.05!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo h2{ font-size:15px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44dHead .v44elem{ width:15px!important; height:15px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44dHead .v44elem svg{ width:10px!important; height:10px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow small{ font-size:6.5px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow .v41gb{ font-size:6px!important; padding:0 4px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v41detailGradeRow .v41gb b{ font-size:6px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v41gradeUpBtn{ font-size:6px!important; padding:1px 4px!important; border-radius:4px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats{ gap:2px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats > div{ padding:2px 0!important; border-radius:4px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats small{ font-size:6px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailStats b{ font-size:9px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skillGrid{ gap:3px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill{ padding:2px 3px!important; gap:1px 3px!important; border-radius:4px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill > i{ width:15px!important; height:15px!important; border-radius:3px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill > i svg{ width:11px!important; height:11px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill b{ font-size:7.5px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v23detailSkill small{ font-size:5.5px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skillDesc{ font-size:6.2px!important; line-height:1.3!important; -webkit-line-clamp:2!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo{ padding:2px 4px!important; gap:3px!important; border-radius:4px!important; font-size:6.5px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo .v44soLbl{ display:none!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo small{ font-size:6px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo .v43theme{ font-size:5.5px!important; padding:0 3px!important; }
  #selectscreen.v22active #step1 #detail > .v23detailInfo .v44skinInfo .v43theme svg{ width:6px!important; height:6px!important; }
  #selectscreen.v22active #step1 .stepnav .bigbtn{ min-height:30px!important; font-size:12px!important; border-radius:7px!important; }
}
`;
try{
  if(!qs('#v44css')){ const st = document.createElement('style'); st.id = 'v44css'; st.textContent = V44_CSS; document.head.appendChild(st); }
}catch(e){}

/* ======================================================================
   2. 협객 선택 — 박스형 21협객 그리드 + 우측 고정 상세 패널
   ====================================================================== */
function v44TileHTML(i){
  const h = HEROES[i]; if(!h) return '';
  const st = v2Hero(h.id) || {};
  const rk = Math.max(0, Math.min(8, (st.rank | 0) || 0));
  const grade = v44GradeOf(i);
  const Gs = v44Grades(); const G0 = Gs[grade] || Gs[0] || { name:'일반', hanja:'凡' };
  let thumb = h.img.replace('assets/', 'assets/thumbs/');
  try{ if(V43 && V43.heroThumb) thumb = V43.heroThumb(h.id) || thumb; }catch(e){}
  return '<span class="v23portrait">'
    + '<img class="v23portraitimg" src="' + thumb + '" alt="' + h.name + ' 일러스트" loading="eager" decoding="async">'
    + '<span class="v44shade" aria-hidden="true"></span>'
    + '</span>'
    + '<span class="v41gb g' + grade + '" aria-hidden="true"><b>' + G0.hanja + '</b>' + G0.name + '</span>'
    + '<span class="v44tBot"><span class="v44tName">' + h.name + '</span>'
    + '<span class="v44tMeta"><i class="v44dot" style="background:' + (h.accent || '#c8a45d') + '" aria-hidden="true"></i>' + h.sect + ' · ' + V2RANKS[rk] + '</span></span>';
}
function v44DecorateRoster(){
 if(window.__V53_FLIP)return;
  try{
    const box = qs('#herocards'); if(!box) return;
    const cards = qsa('.herocard', box);
    if(!cards.length) return;
    const Gs = v44Grades();
    for(const card of cards){
      const i = Number(card.dataset.hero); if(isNaN(i) || !HEROES[i]) continue;
      const wasSel = card.classList.contains('sel');
      const wasHidden = card.classList.contains('hidden');
      card.className = 'herocard v44box' + (wasSel ? ' sel' : '') + (wasHidden ? ' hidden' : '');
      card.innerHTML = v44TileHTML(i);
      const h = HEROES[i]; const st = v2Hero(h.id) || {};
      const rk = Math.max(0, Math.min(8, (st.rank | 0) || 0));
      const G0 = Gs[v44GradeOf(i)] || Gs[0] || { name:'일반' };
      const sk = v44SkinFor(h.id);
      card.setAttribute('aria-label', h.name + ' · ' + h.sect + ' · ' + V2RANKS[rk] + ' · 협객 등급 ' + G0.name + ' · HP ' + h.hp + (sk ? ' · 스킨 ' + sk.name + ' 장착 중' : ''));
    }
    try{ if(V43 && V43.apply) V43.apply(); }catch(e){}
    try{
      const sel = box.querySelector('.herocard.sel');
      if(sel && box.scrollHeight > box.clientHeight + 4){
        const r = sel.getBoundingClientRect(), br = box.getBoundingClientRect();
        if(r.top < br.top || r.bottom > br.bottom) sel.scrollIntoView({ block:'nearest' });
      }
    }catch(e){}
  }catch(e){}
}
function v44SkinInfoHTML(h){
  const sk = v44SkinFor(h.id);
  const all = v44SkinsFor(h.id);
  const owned = all.filter(function(s){ return v44Owned().indexOf(s.id) >= 0; });
  if(sk){
    return '<span class="v44soLbl">장착 스킨</span><span class="v43theme ' + sk.theme + '">' + v44ThemeIcon(sk.theme) + sk.themeLabel + '</span><b>' + sk.name + '</b><small>' + sk.bonusText + '</small>';
  }
  if(all.length){
    return '<span class="v44soLbl">장착 스킨</span><b>기본 외형</b><small>'
      + (owned.length ? ('보유 스킨 ' + owned.length + ' / ' + all.length + ' — 장비 탭에서 장착') : ('보유 스킨 없음 · 보옥 ' + all[0].price + ' 스킨 상점'))
      + '</small>';
  }
  return '<span class="v44soLbl">장착 스킨</span><b>기본 외형</b><small>전용 스킨 없음</small>';
}
function v44DetailInfoHTML(h){
  const st = v2Hero(h.id) || {};
  const rk = Math.max(0, Math.min(8, (st.rank | 0) || 0));
  const grade = v44GradeOf(selectedHero);
  const Gs = v44Grades(); const G0 = Gs[grade] || Gs[0] || { name:'일반', hanja:'凡', need:3, mult:1 };
  const w = WEAPONS[h.start] || { name:'무공', color:'#f0cf86', desc:function(){ return ''; } };
  const ult = V2ULTS[h.id] || ['절기', '', '', '', ''];
  let cp = 0; try{ cp = (window.__V41 && window.__V41.cp) ? window.__V41.cp() : 0; }catch(e){}
  const need = G0.need || 0;
  const prog = grade >= 4 ? '최고 등급' : ('카드 ' + (st.cards || 0) + ' / ' + need);
  const canUp = grade < 4 && (st.cards || 0) >= need;
  let wdesc = ''; try{ wdesc = w.desc(1) || ''; }catch(e){}
  return '<span class="v23sect">' + h.sect + ' · ' + V2RANKS[rk] + '</span>'
    + '<div class="v44dHead"><h2>' + h.name + '</h2><span class="v44elem" aria-hidden="true">' + v33ElementIcon(h) + '</span></div>'
    + '<div class="v41detailGradeRow">'
    + '<span class="v41gb g' + grade + '"><b>' + G0.hanja + '</b>협객 등급 ' + G0.name + '</span>'
    + '<small>' + prog + ' · 공격 ×' + Number(G0.mult || 1).toFixed(2) + '</small>'
    + (canUp ? '<button type="button" class="v41gradeUpBtn" data-v41gradeup="' + selectedHero + '">등급 승급</button>' : '')
    + '</div>'
    + '<div class="v23detailStats">'
    + '<div><small>체력</small><b>' + h.hp + '</b></div>'
    + '<div><small>공격</small><b>' + Math.round(h.dmg * 100) + '%</b></div>'
    + '<div><small>이동</small><b>' + h.speed + '</b></div>'
    + '<div><small>치명</small><b>' + Math.round(h.crit * 100) + '%</b></div>'
    + '<div class="v44statCp"><small>전투력</small><b>' + Number(cp).toLocaleString() + '</b></div>'
    + '</div>'
    + '<div class="v44skillGrid">'
    + '<div class="v23detailSkill"><i style="color:' + (w.color || '#f0cf86') + '">' + v33WeaponIcon(h.start, w.color) + '</i>'
    + '<div><b>' + w.name + '</b><small>시작 무공</small></div><p class="v44skillDesc">' + wdesc + '</p></div>'
    + '<div class="v23detailSkill"><i style="color:' + (h.accent || '#f0cf86') + '">' + v33UltIcon(h.id, h.accent) + '</i>'
    + '<div><b>' + ult[0] + '</b><small>고유 절기</small></div><p class="v44skillDesc">' + (ult[4] || '') + '</p></div>'
    + '</div>'
    + '<div class="v44skinInfo">' + v44SkinInfoHTML(h) + '</div>';
}
function v44DecorateDetail(){
  try{
    const h = HEROES[selectedHero]; if(!h) return;
    const art = qs('#detail .v23detailArt');
    const info = qs('#detail .v23detailInfo');
    if(art) art.style.setProperty('--acc', h.accent || '#5eead4');
    if(info){
      const html = v44DetailInfoHTML(h);
      if(info.getAttribute('data-v44') !== v44Sig(html)){ info.innerHTML = html; info.setAttribute('data-v44', v44Sig(html)); }
    }
    const btn = qs('#tostagebtn');
    if(btn){ if(btn.textContent !== '이 협객으로 출전') btn.textContent = '이 협객으로 출전'; btn.setAttribute('aria-label', h.name + ' 협객으로 출전'); }
    /* 회전/등급 등 늦게 갱신되는 표시(20ms 뒤 v41DecorateDetail)와 경쟁하지 않도록 짧게 재확인 */
    setTimeout(function(){ try{ v44SyncDetailNumbers(); }catch(e){} }, 40);
  }catch(e){}
}
function v44SyncDetailNumbers(){
  try{
    const h = HEROES[selectedHero]; if(!h) return;
    const info = qs('#detail .v23detailInfo'); if(!info) return;
    const cpEl = info.querySelector('.v44statCp b');
    const cp = (window.__V41 && window.__V41.cp) ? window.__V41.cp() : 0;
    if(cpEl && cpEl.textContent !== Number(cp).toLocaleString()) cpEl.textContent = Number(cp).toLocaleString();
    const skEl = info.querySelector('.v44skinInfo');
    if(skEl){ const html = v44SkinInfoHTML(h); if(skEl.getAttribute('data-v44') !== v44Sig(html)){ skEl.innerHTML = html; skEl.setAttribute('data-v44', v44Sig(html)); } }
  }catch(e){}
}
try{
  const prevBuildCards44 = window.buildHeroCards;
  if(typeof prevBuildCards44 === 'function'){
    window.buildHeroCards = function(){
      const r = prevBuildCards44.apply(this, arguments);
      try{ v44DecorateRoster(); }catch(e){}
      return r;
    };
  }
}catch(e){}
try{
  const prevBuildDetail44 = window.buildDetail;
  if(typeof prevBuildDetail44 === 'function'){
    window.buildDetail = function(){
      const r = prevBuildDetail44.apply(this, arguments);
      try{ v44DecorateDetail(); }catch(e){}
      return r;
    };
  }
}catch(e){}
try{
  const prevPage44 = window.v22Page;
  if(typeof prevPage44 === 'function'){
    window.v22Page = function(page){
      const r = prevPage44.apply(this, arguments);
      setTimeout(function(){
        try{
          const s1 = qs('#step1');
          if(s1 && !s1.classList.contains('hidden')){ v44DecorateRoster(); v44DecorateDetail(); }
        }catch(e){}
      }, 20);
      return r;
    };
  }
}catch(e){}

/* ======================================================================
   3. 장비(페이퍼돌) 탭 — 보유 스킨 패널 + 즉시 장착/해제
   ====================================================================== */
function v44DollSkinsInner(){
  const cur = HEROES[selectedHero]; if(!cur) return '';
  const all = v44SkinsFor(cur.id);
  const owned = all.filter(function(s){ return v44Owned().indexOf(s.id) >= 0; });
  const eqId = v44SkinIdOf(cur.id);
  const baseThumb = cur.img.replace('assets/', 'assets/thumbs/');
  let html = '<div class="v44skHead"><b>보유 스킨</b><small>' + owned.length + ' / ' + all.length + '</small></div><div class="v44skList">';
  html += '<div class="v44skCard base' + (eqId ? '' : ' eq') + '">'
    + '<span class="v44skThumb"><img src="' + baseThumb + '" alt="' + cur.name + ' 기본 외형" loading="lazy" decoding="async"></span>'
    + '<span class="v44skTx"><b>기본 외형</b><small>' + (eqId ? '스킨 해제 · 원래 모습으로' : '스킨 없는 원래 모습') + '</small></span>'
    + (eqId
        ? '<button type="button" class="v44skBtn" data-v44skin="reset" aria-label="' + cur.name + ' 스킨 해제 — 기본 외형으로 복귀">기본 외형 복귀</button>'
        : '<span class="v44skOn">장착 중</span>')
    + '</div>';
  if(!all.length){
    html += '<div class="v44skEmpty">보유 스킨 없음<small>이 협객의 전용 스킨은 아직 없습니다</small></div>';
  } else {
    for(const sk of all){
      const ownedSk = owned.some(function(o){ return o.id === sk.id; });
      const eq = eqId === sk.id;
      html += '<div class="v44skCard' + (eq ? ' eq' : '') + (ownedSk ? '' : ' locked') + '" style="--tc:' + v44ThemeColor(sk.theme) + '">'
        + '<span class="v44skThumb"><img src="' + sk.thumb + '" alt="' + cur.name + ' ' + sk.name + '" loading="lazy" decoding="async"></span>'
        + '<span class="v44skTx"><b>' + sk.name + '</b><small>' + (ownedSk ? (sk.themeLabel + ' · ' + sk.bonusText) : ('미보유 · 보옥 ' + sk.price)) + '</small></span>'
        + (eq
            ? '<span class="v44skOn">장착 중</span>'
            : ownedSk
              ? '<button type="button" class="v44skBtn primary" data-v44skin="equip" data-skin="' + sk.id + '" aria-label="' + cur.name + ' ' + sk.name + ' 장착">장착</button>'
              : '<button type="button" class="v44skBtn" data-v44skin="shop" data-skin="' + sk.id + '" aria-label="' + cur.name + ' ' + sk.name + ' — 스킨 상점에서 보기 (보옥 ' + sk.price + ')">스킨 상점</button>')
        + '</div>';
    }
  }
  html += '</div>';
  html += '<button type="button" class="v44skShopLink" data-v44skin="shop"' + (all.length ? ' data-skin="' + all[0].id + '"' : '') + '>스킨 상점 바로가기 ›</button>';
  return html;
}
function v44DollSkinsMount(){
  try{
    const side = qs('#v2camp .v41dollSide'); if(!side) return null;
    let el = qs('#v44dollSkins');
    if(!el){
      el = document.createElement('section');
      el.id = 'v44dollSkins'; el.className = 'v44skins';
      el.setAttribute('aria-label', '보유 스킨 — 장착 · 해제');
      const sel = qs('#v41dollSel');
      if(sel && sel.parentNode === side) side.insertBefore(el, sel); else side.appendChild(el);
    }
    if(el.parentNode !== side){
      const sel = qs('#v41dollSel');
      if(sel && sel.parentNode === side) side.insertBefore(el, sel); else side.appendChild(el);
    }
    const html = v44DollSkinsInner();
    const sig = v44Sig(html);
    if(el.getAttribute('data-v44sig') !== sig){ el.innerHTML = html; el.setAttribute('data-v44sig', sig); }
    return el;
  }catch(e){ return null; }
}
try{
  const bodyEl44 = qs('#v2body');
  if(bodyEl44 && window.MutationObserver){
    let pend44 = false;
    const mo44 = new MutationObserver(function(){
      if(pend44) return; pend44 = true;
      requestAnimationFrame(function(){ pend44 = false; try{ v44DollSkinsMount(); }catch(e){} });
    });
    mo44.observe(bodyEl44, { childList:true });
  }
}catch(e){}
setInterval(function(){ try{ if(qs('#v41doll') && qs('#v2camp') && !qs('#v2camp').classList.contains('hidden')) v44DollSkinsMount(); }catch(e){} }, 800);

function v44AfterDollSkinChange(msg){
  try{ v44DollSkinsMount(); }catch(e){}
  try{ if(V43 && V43.apply) V43.apply(); }catch(e){}
  try{
    const m = qs('#v41dollMsg');
    if(m && msg){
      m.textContent = msg;
      if(window.__v44DollMsgT) clearTimeout(window.__v44DollMsgT);
      window.__v44DollMsgT = setTimeout(function(){
        try{
          const cur = HEROES[selectedHero];
          const el = qs('#v41dollMsg');
          if(el && el.textContent === msg) el.textContent = cur.name + ' 전용 장비창 · 6칸 모두 개별 장착';
        }catch(e){}
      }, 3200);
    }
  }catch(e){}
  try{ if(window.__V41 && window.__V41.cp) { const cpEl = qs('#v41dollHeroName small'); } }catch(e){}
}
try{
  document.addEventListener('click', function(e){
    const b = e.target && e.target.closest ? e.target.closest('[data-v44skin]') : null;
    if(!b || b.disabled) return;
    const act = b.dataset.v44skin;
    const cur = HEROES[selectedHero];
    if(!V43 || !cur) return;
    if(act === 'equip'){
      e.preventDefault();
      const skid = b.dataset.skin;
      const sk = (V43.skinById && V43.skinById(skid)) || null;
      if(!sk) return;
      if(!V43.state || V43.state.owned.indexOf(sk.id) < 0){ return; }
      if(V43.equipRaw && V43.equipRaw(skid)){
        try{ AudioSys.tone(660, 0.15, 'triangle', 0.07, 990, true); }catch(err){}
        v44AfterDollSkinChange('[' + cur.name + ' · ' + sk.name + '] 장착 완료 — 페이퍼돌 · 대기실 · 협객 · 전투 HUD · 인게임 도트 즉시 적용');
      }
      return;
    }
    if(act === 'reset'){
      e.preventDefault();
      if(!v44SkinIdOf(cur.id)) return;
      if(V43.resetRaw && V43.resetRaw(cur.id)){
        try{ AudioSys.tone(440, 0.12, 'triangle', 0.05, 330, true); }catch(err){}
        v44AfterDollSkinChange(cur.name + ' — 기본 외형으로 복귀 (스킨 해제)');
      }
      return;
    }
    if(act === 'shop'){
      e.preventDefault();
      try{ AudioSys.tone(880, 0.1, 'triangle', 0.05, null, true); }catch(err){}
      try{
        if(V43.openShopFor) V43.openShopFor(b.dataset.skin || null);
        else if(V43.open) V43.open();
      }catch(err){}
      return;
    }
  });
}catch(e){}

/* ======================================================================
   4. 테스트 · 점검 훅
   ====================================================================== */
window.__V44 = {
  roster: function(){
    const box = qs('#herocards'); if(!box) return null;
    const cards = qsa('.herocard.v44box', box);
    const c0 = cards[0];
    const r = function(e){ if(!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
    return {
      count: cards.length,
      selected: (function(){ const s = box.querySelector('.herocard.sel'); return s ? Number(s.dataset.hero) : -1; })(),
      first: c0 ? r(c0) : null,
      box: r(box),
      boxScroll: box ? { sh: box.scrollHeight, ch: box.clientHeight, sw: box.scrollWidth, cw: box.clientWidth } : null,
      cols: (function(){ if(!c0) return 0; const st = getComputedStyle(box); const m = st.gridTemplateColumns.split(' '); return m.length; })(),
      art: r(qs('#detail .v23detailArt')),
      info: r(qs('#detail .v23detailInfo')),
      nav: r(qs('#step1 .stepnav')),
      step1: r(qs('#step1')),
      meta: r(qs('#detail .v23detailInfo .v44dHead')),
      stats: r(qs('#detail .v23detailInfo .v23detailStats')),
      skillGrid: r(qs('#detail .v23detailInfo .v44skillGrid')),
      skinInfo: r(qs('#detail .v23detailInfo .v44skinInfo')),
      title: (qs('#detail .v23detailInfo h2') || {}).textContent || '',
      artImg: (qs('#detail .v23detailInfo') && qs('#detail .v23detailimg')) ? qs('#detail .v23detailimg').getAttribute('src') : null,
      navText: (qs('#tostagebtn') || {}).textContent || ''
    };
  },
  detail: function(){
    const info = qs('#detail .v23detailInfo');
    return info ? info.textContent.replace(/\s+/g, ' ').trim() : '';
  },
  skinsPanel: function(){
    const el = qs('#v44dollSkins'); if(!el) return null;
    const r = function(e){ if(!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
    return {
      rect: r(el),
      scroll: { sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth },
      head: (el.querySelector('.v44skHead') || {}).textContent || '',
      cards: qsa('.v44skCard', el).map(function(c){
        return { cls: c.className, name: (c.querySelector('b') || {}).textContent || '', sub: (c.querySelector('small') || {}).textContent || '',
          btn: c.querySelector('button') ? c.querySelector('button').textContent : null, on: c.querySelector('.v44skOn') ? c.querySelector('.v44skOn').textContent : null };
      }),
      shop: !!el.querySelector('.v44skShopLink'),
      empty: (el.querySelector('.v44skEmpty') || {}).textContent || null
    };
  },
  equip: function(skinId){ return V43 && V43.equipRaw ? V43.equipRaw(skinId) : false; },
  reset: function(heroId){ return V43 && V43.resetRaw ? V43.resetRaw(heroId) : false; },
  state: function(){
    const h = HEROES[selectedHero];
    return { hero: h.id, heroIdx: selectedHero, v2SelectedHero: (typeof v2 !== 'undefined' && v2) ? (HEROES[v2.selectedHero] || {}).id : null,
      skinId: v44SkinIdOf(h.id), owned: v44Owned().slice(), inventory: (typeof v2 !== 'undefined' && v2) ? v2.heroStates[h.id] && v2.heroStates[h.id].skinId : null };
  }
};
})();
