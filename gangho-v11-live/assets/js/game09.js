
/* V5.2 — hand-drawn open ink paths, no filled or closed geometric skill FX.
   All combat state, damage, targeting and cooldowns continue to use the original engine. */
(()=>{"use strict";
const TAU=Math.PI*2, C=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
let surface=null;const fxCtx=()=>surface?.ctx||ctx;
const data={
 // Each stroke was sketched as a separate open path. The ragged secondary lines are the brush grain.
 slash:["M-94 42 C-65 47 -6 22 32 -16 S79 -53 96 -58","M-88 47 Q-3 40 47 -11 T89 -57","M-79 34 C-33 19 2 12 38 -24 Q62 -50 92 -61","M-50 54 Q0 39 49 3","M23 -7 Q56 -22 72 -44","M-73 51 Q-44 59 -20 44"],
 crescent:["M-98 27 C-77 -45 -30 -65 19 -58 C63 -52 85 -21 101 8","M-90 37 Q-66 -32 -17 -49 T83 -16","M-75 1 Q-52 -35 -20 -40 M18 -46 Q55 -42 77 -21","M-63 -18 Q-36 -45 -3 -46","M-85 30 Q-73 16 -68 2"],
 thrust:["M-97 5 C-45 -12 2 11 99 -2","M-76 13 Q-22 14 91 2","M-61 -8 Q-10 -17 66 -5","M11 -14 Q52 -28 88 -6","M-45 24 Q1 9 50 9","M42 7 Q67 15 87 3"],
 flame:["M-90 42 C-38 53 -32 -41 -4 -48 C-22 -9 3 5 16 -23 S40 -62 54 -78","M-72 44 C-33 20 -24 -9 2 -3 C18 0 16 -37 38 -42","M-34 49 C-6 28 15 32 26 4 Q36 -12 64 -17","M-11 48 Q38 30 51 -3 T89 -35","M-53 -7 Q-36 -21 -34 -48","M28 -45 Q44 -56 45 -83","M64 -4 Q87 -16 91 -36"],
 ribbon:["M-94 24 C-75 -43 -19 43 11 -4 S60 -43 92 -13","M-98 32 C-72 -36 -21 51 13 8 S63 -25 91 -7","M-78 -2 Q-64 -18 -44 1 T-8 9","M25 7 Q57 -13 91 -2","M-64 41 Q-40 33 -28 19","M31 -30 Q46 -48 73 -34"],
 frost:["M-94 35 Q-54 22 -25 -4 T87 -60","M-55 18 L-42 -9 -34 4 -12 -21 0 -13 24 -34 41 -28 89 -61","M-42 -8 L-44 -28 -56 -37 M-12 -21 L-3 -46 11 -50 M24 -34 L20 -58 36 -70","M-34 5 L-15 15 7 -2 M41 -28 L67 -18 74 -32","M-82 29 L-67 8 -73 -7","M53 -42 L60 -67 79 -77"],
 bolt:["M-93 -76 L-62 -39 -72 -18 -23 -3 -36 17 24 32 12 52 94 73","M-65 -42 L-32 -52 -19 -30 9 -35 M-36 17 L-67 28 -45 46 -53 68","M20 29 L48 2 64 17 95 3","M-66 -37 L-47 -17 -54 -6 -16 8","M17 52 L47 65 63 56 90 74"],
 claw:["M-99 -45 C-61 -28 -19 -22 15 2 S65 55 98 70","M-83 -74 C-32 -54 4 -34 42 3 S75 37 102 45","M-65 -97 Q-8 -73 36 -36 T97 15","M-96 -38 Q-72 -23 -49 -19 M-72 -69 L-48 -60 M-22 -72 L3 -55","M-25 13 L-4 14 10 31 M38 30 L50 49 70 51"],
 dragon:["M-101 65 C-80 42 -30 64 -27 17 C-24 -21 18 0 31 -20 C42 -36 31 -51 49 -56 Q58 -66 73 -62","M-95 62 C-71 30 -48 48 -42 12 S2 -26 23 -20","M46 -53 L36 -75 53 -66 63 -88 66 -67 Q73 -68 81 -60 L96 -54 88 -46 100 -39 85 -30 72 -32 61 -20","M78 -56 L85 -53 79 -48 M88 -36 Q100 -31 107 -14 M78 -30 Q95 -13 104 3","M32 -28 Q38 -9 52 -4 L57 10 69 7 M-16 -4 Q-3 12 -5 25 L7 31 9 43","M-77 46 L-86 24 -71 33 -60 9 -56 19 -43 -7","M-24 5 L-12 -4 M-19 15 L-4 5 M11 -13 L18 -25 M29 -35 L39 -47","M-100 71 Q-57 71 -44 49 M-46 39 C-13 32 -13 6 13 -2"],
 wing:["M-4 18 C-31 -43 -67 -61 -98 -69 C-86 -33 -52 -4 -10 37","M-9 17 Q-63 -41 -93 -58 M-18 26 Q-62 -17 -88 -31 M-22 36 Q-65 5 -85 -6","M-23 41 Q-54 24 -68 21 M-23 48 Q-42 40 -55 42","M3 18 C36 -43 69 -63 99 -73 C87 -29 54 2 10 38","M12 17 Q63 -44 91 -60 M17 28 Q61 -17 88 -32 M22 36 Q65 5 87 -6","M21 41 Q57 21 68 20 M25 47 Q42 42 56 38","M-5 31 Q-11 46 -5 62 M7 31 Q3 48 8 65"],
 palm:["M-40 88 C-50 62 -47 31 -57 4 L-77 -22 Q-85 -37 -75 -42 Q-66 -46 -56 -32 L-37 -8","M-37 -8 L-52 -71 Q-57 -89 -46 -92 Q-36 -96 -28 -76 L-11 -37","M-11 -37 L-18 -91 Q-18 -105 -7 -104 Q5 -102 7 -87 L13 -36","M13 -36 L18 -88 Q21 -101 32 -96 Q41 -91 37 -72 L33 -31","M33 -31 L52 -67 Q62 -82 71 -72 Q77 -65 69 -48 L54 -12 Q69 25 49 58 L44 89","M-28 -1 Q-5 -11 20 3 M-25 21 Q-2 12 20 29 M-30 46 Q-9 25 8 49","M-45 63 Q-7 77 42 57"],
 flower:["M-60 65 Q-51 25 -18 4 C-61 -35 -44 -69 -14 -52 Q1 -45 7 -15","M7 -15 C14 -78 52 -79 53 -40 Q47 -17 23 -1","M23 -1 C76 -39 97 -11 61 18 Q38 35 18 14","M18 14 C62 34 50 73 8 50 Q-9 42 -4 18","M-4 18 C-16 63 -59 52 -59 25 Q-54 8 -18 4","M-14 -4 Q-2 -14 12 -1 M-8 7 Q8 0 14 9","M-49 62 Q-13 69 7 88"],
 poison:["M-99 51 C-79 66 -63 18 -32 26 S-8 -17 23 -13 C57 -8 50 -62 91 -64","M-81 63 Q-46 57 -39 37 T2 23 Q30 14 33 -10","M-70 10 C-42 24 -37 -12 -19 -25 S0 -55 18 -72","M-11 65 C15 35 46 65 61 22 T96 0","M41 61 Q67 46 62 30 Q58 16 90 13","M-41 70 Q-17 57 -20 39"],
 chain:["M-90 37 Q-61 -35 -28 0 Q-1 35 26 -10 Q51 -49 95 -18","M-87 32 Q-62 -28 -27 7 Q-1 42 30 -4 Q55 -41 92 -13","M-65 -1 L-59 7 M-40 -5 L-35 4 M-6 18 L1 11 M21 0 L28 6 M52 -27 L56 -19","M87 -18 Q103 -33 110 -21 M88 -12 L107 -2","M-92 42 Q-78 47 -65 36"],
 blade:["M-100 10 Q-28 -6 94 -3 Q36 9 -68 16","M-68 5 L-60 -18 M-68 6 L-52 25","M-95 13 L-79 4 -68 5 M-25 0 L49 -4"],
 feather:["M-93 50 C-58 -4 17 -48 95 -73 C58 -18 -10 36 -93 50","M-94 51 Q-29 -2 94 -73","M-65 28 Q-39 27 -24 20 M-41 7 Q-10 7 5 -1 M-13 -12 Q15 -9 32 -20 M13 -31 Q43 -27 59 -43","M-28 2 Q-25 -18 -12 -27 M1 -17 Q7 -38 18 -41 M37 -41 L44 -53"],
 spark:["M-90 28 Q-40 14 -4 -2 T90 -28","M-59 37 Q-18 12 15 -4","M-78 5 Q-43 7 -19 -4","M37 -11 L80 -42"],
};
const ART={};
const ARTMAP=window.__V53_FX_MAP||{};
const ARTNAMES=['dragon','demon','claw','frost','palm','wing','flower','bolt','blood','poison','goldblade',...HEROES.map(h=>'ult-'+h.id)];
let artLoaded=0;
for(const key of ARTNAMES){const im=new Image();im.onload=()=>{ART[key]=im;artLoaded++;};im.src=ARTMAP[key]||('assets/fx/'+key+'.webp');}
const HeroArt={mukya:'dragon',seolhwa:'frost',hongryeon:'flower',cheongun:'bolt',cheonma:'demon',hwaryeong:'flower',hyewon:'palm',jawoon:'demon',seollin:'frost',abong:'claw',namgung:'goldblade',hyeolma:'blood',paerin:'claw',maeseon:'flower',cheongheo:'frost',wongak:'palm',danghwa:'poison',jeonghye:'flower',chwiseon:'claw',cheonsu:'palm',yeohowa:'wing'};
const artRot={'ult-mukya':-.60,'ult-seolhwa':.25,'ult-hongryeon':-.3,'ult-cheongun':0,'ult-cheonma':-.55,'ult-hwaryeong':-.28,'ult-hyewon':-.45,'ult-jawoon':0,'ult-seollin':.58,'ult-abong':-.28,'ult-namgung':0,'ult-hyeolma':.54,'ult-paerin':-.34,'ult-maeseon':-.22,'ult-cheongheo':.08,'ult-wongak':-.54,'ult-danghwa':.20,'ult-jeonghye':.42,'ult-chwiseon':0,'ult-cheonsu':0,'ult-yeohowa':0,dragon:0,demon:.68,claw:.65,frost:.65,palm:0,wing:0,flower:.6,bolt:.7,blood:.67,poison:.6,goldblade:.65};
const artForSkill={slash:'demon',thrust:'frost',claw:'claw',frost:'frost',flame:'claw',flower:'flower',palm:'palm',bolt:'bolt',poison:'poison'};
function painter(key,x,y,r,angle,alpha,flip=1){const ctx=fxCtx(),im=ART[key];if(!im||alpha<.025||!visible(x,y,r*2))return false;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle+(artRot[key]||0));ctx.scale(1,flip);ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-r,-r,r*2,r*2);ctx.restore();lastStats.fxDraws++;return true;}
const paths={};for(const [k,arr] of Object.entries(data))paths[k]=arr.map(d=>new Path2D(d));
const S={
 mukya:{kind:'dragon',c:'#9473ff',h:'#cfc5ff',w:2.5,mode:'direction'},seolhwa:{kind:'frost',c:'#79cfff',h:'#e5f9ff',mode:'storm'},hongryeon:{kind:'flower',c:'#ff356c',h:'#ffc4dc',mode:'blossom'},cheongun:{kind:'bolt',c:'#adfa6c',h:'#f2ffcf',mode:'thunder'},cheonma:{kind:'claw',c:'#b12eff',h:'#ef92ff',mode:'maelstrom'},hwaryeong:{kind:'flower',c:'#f680c8',h:'#ffdaec',mode:'blossom'},
 hyewon:{kind:'palm',c:'#ffbd45',h:'#fff1ba',mode:'palm'},jawoon:{kind:'blade',c:'#a481ff',h:'#e5d8ff',mode:'storm'},seollin:{kind:'frost',c:'#39dbf3',h:'#c8fbff',mode:'storm'},abong:{kind:'chain',c:'#b0de70',h:'#e1ffc4',mode:'direction'},namgung:{kind:'blade',c:'#ffc657',h:'#fff0b0',mode:'rain'},hyeolma:{kind:'flame',c:'#f52f4e',h:'#ffb7a5',mode:'maelstrom'},
 paerin:{kind:'claw',c:'#ff9f2f',h:'#ffe0a0',mode:'direction'},maeseon:{kind:'flower',c:'#ffacd7',h:'#ffeffb',mode:'blossom'},cheongheo:{kind:'ribbon',c:'#5adbc1',h:'#e3fff8',mode:'maelstrom'},wongak:{kind:'palm',c:'#ffda65',h:'#fff8d1',mode:'palm'},danghwa:{kind:'poison',c:'#54e2a0',h:'#a8ffcf',mode:'blossom'},jeonghye:{kind:'flower',c:'#bca4ff',h:'#f2e9ff',mode:'blossom'},chwiseon:{kind:'flame',c:'#ff9b44',h:'#fff0b2',mode:'direction'},cheonsu:{kind:'palm',c:'#fbc24e',h:'#fff4c2',mode:'thousand'},yeohowa:{kind:'wing',c:'#f5cf71',h:'#fff8de',mode:'wing'}
};
const color=(id)=>WEAPONS[id]?.color||'#deb77e';
const seed=(n)=>{const k=Math.sin(n*126.253+14.91)*43758.5453;return k-Math.floor(k)};
let activeRun=null, casts=[], ult=null, count=0, lastStats={skills:0,ultimates:0,fxDraws:0};
function sync(){if(!G||activeRun===G)return;activeRun=G;casts=[];ult=null;}
function visible(x,y,r=180){return x>=-r&&x<=(surface?.w||W)+r&&y>=-r&&y<=(surface?.h||H)+r;}
function mix(s){return S[s]||{kind:'slash',c:'#d8b4fe',h:'#f8e8ff',mode:'direction'};}
function brush(kind,x,y,size,rot,col,hi,alpha=1,weight=1,flip=1,reveal=1){
 if(!(size>0)||alpha<.015||!visible(x,y,size*1.3))return;
 const ctx=fxCtx(),p=paths[kind]||paths.slash;const scale=size/100;ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.scale(scale,scale*flip);ctx.lineJoin='round';ctx.lineCap='round';ctx.globalCompositeOperation='source-over';if(reveal<.99&&ctx.setLineDash)ctx.setLineDash([Math.max(1,reveal*365),1200]);
 // dark ink bed + chromatic bristles; fine luminous edge, never a closed or filled shape.
 const w=(weight||1)*1.48;
 ctx.globalAlpha=alpha*.22;ctx.strokeStyle='#10101d';ctx.lineWidth=w*2.9;for(let i=0;i<Math.min(3,p.length);i++)ctx.stroke(p[i]);
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha*.72;ctx.strokeStyle=col;for(let i=0;i<p.length;i++){ctx.lineWidth=w*(i===0?1.8:i<3?.95:.45);ctx.stroke(p[i]);}
 ctx.globalAlpha=alpha*.94;ctx.strokeStyle=hi;for(let i=0;i<Math.min(p.length,4);i++){ctx.lineWidth=w*(i===0?.48:.25);ctx.stroke(p[i]);}
 ctx.restore();lastStats.fxDraws++;
}
function line(x,y,x2,y2,col,alpha,width=1.5,wig=.12){if(alpha<.025||!visible(x,y,Math.hypot(x2-x,y2-y)+30))return;const ctx=fxCtx(),dx=x2-x,dy=y2-y;ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+dx*.28-dy*wig,y+dy*.28+dx*wig,x+dx*.72+dy*wig*.35,y+dy*.72-dx*wig*.35,x2,y2);ctx.stroke();ctx.restore();}
function streaks(x,y,r,ang,c,h,a,n=9,t=0){
 const lim=QUALITY.level===2?Math.min(5,n):n;
 for(let j=0;j<lim;j++){const va=ang+(seed(j+31)-.5)*2.35,dr=r*(.22+seed(j+87)*.48),L=r*(.14+seed(j+39)*.49);const sx=x+Math.cos(va)*dr,sy=y+Math.sin(va)*dr*.72;
 line(sx,sy,sx+Math.cos(va+.2)*L,sy+Math.sin(va+.2)*L*.75,j%3===0?h:c,a*(.45+seed(j+21)*.4),j%3===0?1.8:1.1,.08);
 }
}
function family(id){let f='';try{f=v33Family(id)}catch(e){};const m={sword:'slash',spear:'thrust',throwing:'spark',lightning:'bolt',fire:'flame',ice:'frost',wind:'ribbon',poison:'poison',earth:'claw',beast:'claw',blood:'flame',formation:'ribbon',palm:'palm'};return m[f]||({seonggeom:'blade',cheonsubong:'palm',orbit:'blade',taiji:'ribbon',chain:'chain',fan:'flower',dokchim:'spark',lightning:'bolt',frost:'frost',ricochet:'spark',fissure:'claw',beam:'thrust',meteor:'flame'}[id])||'slash';}
const oldFire=window.fireWeapons;
window.fireWeapons=function(dt){sync();const g=G,p=g?.player,prev={};if(g)for(const id in g.weapons)prev[id]=g.timers[id]||0;
 const out=oldFire.apply(this,arguments);
 if(g&&p&&g===G){for(const id in g.weapons){const v=g.timers[id]||0;if(v>prev[id]+.085){const e=nearestEnemy(p.x,p.y,900),ang=e?Math.atan2(e.y-p.y,e.x-p.x):(Number.isFinite(p.aim)?p.aim:0);const m=mix(g.hero.id);
 if(!(window.V109NoCast&&window.V109NoCast.indexOf(id)>=0))casts.push({id, x:p.x,y:p.y-12,ang,t:g.time,kind:id===g.hero.start&&['palm','chain','thrust'].includes(family(id))?family(id):family(id),col:id===g.hero.start?m.c:color(id),hi:id===g.hero.start?m.h:'#fff1ce',evo:!!g.evolved[id],level:g.weapons[id]});
 lastStats.skills++;}}
 }if(casts.length>25)casts.splice(0,casts.length-25);return out;};
const oldUlt=window.v2Cast;
window.v2Cast=function(){sync();const g=G,p=g?.player,prior=g?.ultUsed||0,e=g&&nearestEnemy(p.x,p.y,1000),ang=e?Math.atan2(e.y-p.y,e.x-p.x):(p?.aim||0);const out=oldUlt.apply(this,arguments);
 if(g&&g.ultUsed>prior){const m=mix(g.hero.id);ult={id:g.hero.id,x:p.x,y:p.y-10,ang,t:g.time,area:V2ULTS[g.hero.id][2]*g.stats.area,def:m};lastStats.ultimates++;window.dispatchEvent(new CustomEvent("v55ultimate",{detail:{id:g.hero.id}}));try{g.cam.shake=Math.max(g.cam.shake||0,P54[g.hero.id].shake);}catch(e){}}
 return out;};
const oldNew=window.newGame;
window.newGame=function(){
 try{for(const k of ['fx','pending','orbitals','projs'])V41[k].length=0;for(const a of Object.values(V41.shots))a.length=0;}catch(e){}
 const g=oldNew.apply(this,arguments);activeRun=null;casts=[];ult=null;return g;
};
function zone(z){const x=SX(z.x),y=SY(z.y),r=SZ(z.r),fade=C(Math.min(z.t*4,(z.dur-z.t)*1.6))*.47;const kind=z.kind==='burn'?'flame':z.kind==='poison'?'poison':'ribbon';const col=kind==='flame'?'#f97b38':kind==='poison'?'#42d39b':'#f2b95e';
 if(!visible(x,y,r))return;const n=QUALITY.level===2?3:6;for(let i=0;i<n;i++){const a=i*2.27+G.time*.18;const d=r*(.35+seed(i+29)*.28);
 brush(kind,x+Math.cos(a)*d,y+Math.sin(a)*d*.6,r*.4,a+Math.PI/2,col,'#f9dfad',fade,.7,i%2?-1:1);}}
function ground(){if(!G)return;sync();const p=G.player,x=SX(p.x),y=SY(p.y),t=G.time;
 if(p.shield>0){for(let j=0;j<3;j++)brush('ribbon',x,y-15,20+8*j,-.9+j*.9,'#9fdbff','#e7f6ff',.26,.65,j%2?-1:1);}
 if(G.weapons.frost){const r=SZ((105+G.weapons.frost*18)*G.stats.area*(G.evolved.frost?1.25:1));for(let i=0;i<4;i++){const a=t*.5+i*1.61;brush('frost',x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66,r*.31,a+1.2,'#79dfff','#e7f9ff',.48,.72);}}
 if(G.weapons.orbit){const cnt=1+G.weapons.orbit+(G.evolved.orbit?2:0),r=SZ(86*G.stats.area*(G.evolved.orbit?1.28:1));for(let i=0;i<cnt;i++){const a=G.orbitAngle+i/cnt*TAU;brush('blade',x+Math.cos(a)*r,y+Math.sin(a)*r*.92,18,a+1.57,'#e5ba6a','#ffeab3',.85,.88);}}
 if(G.weapons.taiji){const cnt=2+(G.weapons.taiji>=4?1:0)+(G.evolved.taiji?1:0),r=SZ(128*G.stats.area);for(let i=0;i<cnt;i++){const a=G.taijiAngle+i/cnt*TAU;brush('ribbon',x+Math.cos(a)*r,y+Math.sin(a)*r*.92,23,a+1.68,i%2?'#8499b8':'#d1f0eb','#f5faff',.75,.95,i%2?-1:1);}}
}
function weaponProjectile(p,alt=false){
 const x=SX(p.x),y=SY(p.y);if(!visible(x,y,90))return;
 if(p.kind==='elderblade'&&typeof v34IsSummonWid==='function'&&v34IsSummonWid(p.wid)&&typeof v35SummonSprite==='function'){try{const cfg=window.V35_SUMMON_ART?.[p.wid],spr=v35SummonSprite(p.wid,Math.floor(G.time*(cfg?.rate||7)+(p.spin||0)*1.7),!!p.evo);if(spr){const z=SZ(p.evo?120:103),face=Math.cos(p.angle||0)>=0?1:-1;ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(spr,-z/2,-z/2,z,z);ctx.restore();return;}}catch(e){}}
 const k=p.kind||p.wid||'sword',id=p.wid||k,kind=family(id),col=p.color||color(id),m=G.hero&&mix(G.hero.id),h=k==='demonsword'?'#ef9fff':k==='blossom'?'#ffd7e6':'#fceac7';
 const a=Number.isFinite(p.angle)?p.angle:Math.atan2(p.vy||0,p.vx||1),r=C(SZ(p.r||22)*2.05,15,p.evo?62:47);
 const cs=k==='demonsword'?'#c24bfa':k==='spear'?'#ad91ff':k==='blossom'?'#ff568e':col;
 if(p.trail?.length>1){const tr=p.trail,first=Math.max(1,tr.length-10);for(let j=first;j<tr.length;j++){line(SX(tr[j-1].x),SY(tr[j-1].y),SX(tr[j].x),SY(tr[j].y),cs,j/tr.length*.58,1+j/tr.length*2,.025);}}
 else line(x-Math.cos(a)*r*1.6,y-Math.sin(a)*r*1.6,x,y,cs,.82,3.4,.06);
 brush(k==='demonsword'?'crescent':k==='blossom'?'flower':k==='spear'?'thrust':kind,x,y,r,a,cs,h,.98,1.16,.92);
}
// Shape language, tempo and unique composition of each hero's skill/ultimate.
// "Layouts" only position rendered brush motifs, never visible geometric primitives.
const P54={
 mukya:{skill:'thrust',motion:'pierce',tempo:.34,cut:1.20,ult:'dragon',layout:'surge',angle:0,weight:1.3,shake:9},
 seolhwa:{skill:'frost',motion:'frostcut',tempo:.43,cut:1.18,ult:'frost',layout:'blizzard',angle:-.45,weight:1.12,shake:7},
 hongryeon:{skill:'spark',motion:'fanburst',tempo:.36,cut:1.18,ult:'flower',layout:'fan',angle:.18,weight:.98,shake:6},
 cheongun:{skill:'bolt',motion:'thunder',tempo:.45,cut:1.26,ult:'bolt',layout:'thunder',angle:0,weight:1.25,shake:8},
 cheonma:{skill:'crescent',motion:'greatcleave',tempo:.46,cut:1.42,ult:'claw',layout:'demonic',angle:-.28,weight:1.65,shake:14},
 hwaryeong:{skill:'flower',motion:'petals',tempo:.43,cut:1.08,ult:'flower',layout:'petalwind',angle:.38,weight:.87,shake:5},
 hyewon:{skill:'palm',motion:'palm',tempo:.42,cut:1.18,ult:'palm',layout:'sunpalm',angle:0,weight:1.2,shake:8},
 jawoon:{skill:'blade',motion:'blades',tempo:.38,cut:1.16,ult:'blade',layout:'bladeweave',angle:.2,weight:1.03,shake:7},
 seollin:{skill:'frost',motion:'icepierce',tempo:.40,cut:1.25,ult:'frost',layout:'glacier',angle:-.1,weight:1.3,shake:9},
 abong:{skill:'chain',motion:'chain',tempo:.50,cut:1.35,ult:'chain',layout:'whiplash',angle:.1,weight:1.3,shake:10},
 namgung:{skill:'blade',motion:'swordfall',tempo:.47,cut:1.24,ult:'blade',layout:'swordrain',angle:0,weight:1.3,shake:11},
 hyeolma:{skill:'flame',motion:'bloodcleave',tempo:.44,cut:1.37,ult:'flame',layout:'bloodtide',angle:-.2,weight:1.55,shake:12},
 paerin:{skill:'claw',motion:'tiger',tempo:.38,cut:1.38,ult:'claw',layout:'tigerclaw',angle:.19,weight:1.5,shake:13},
 maeseon:{skill:'slash',motion:'petalcut',tempo:.36,cut:1.12,ult:'flower',layout:'plumslash',angle:-.32,weight:.95,shake:6},
 cheongheo:{skill:'ribbon',motion:'jade',tempo:.48,cut:1.2,ult:'ribbon',layout:'twinflow',angle:.08,weight:1.06,shake:7},
 wongak:{skill:'palm',motion:'ironpalm',tempo:.42,cut:1.33,ult:'palm',layout:'ironpalm',angle:0,weight:1.6,shake:12},
 danghwa:{skill:'spark',motion:'needles',tempo:.31,cut:1.05,ult:'poison',layout:'venom',angle:0,weight:.8,shake:6},
 jeonghye:{skill:'slash',motion:'lotus',tempo:.48,cut:1.17,ult:'flower',layout:'lotus',angle:.2,weight:.98,shake:7},
 chwiseon:{skill:'flame',motion:'staff',tempo:.45,cut:1.38,ult:'flame',layout:'firestaff',angle:.35,weight:1.45,shake:13},
 cheonsu:{skill:'palm',motion:'hands',tempo:.55,cut:1.22,ult:'palm',layout:'thousand',angle:0,weight:1.5,shake:12},
 yeohowa:{skill:'thrust',motion:'holy',tempo:.47,cut:1.36,ult:'wing',layout:'judgment',angle:0,weight:1.35,shake:14},
};
const gain=(age,start,end)=>C((age-start)/Math.max(.001,end-start));
const fade=(age,s,e)=>C(1-(age-s)/Math.max(.001,e-s));
function portraitArt(u){return 'ult-'+u.id;}
function heroColor(id){return mix(id);}
function heroSwing(f,p,m,k,x,y,r,alpha){
 const a=f.ang, dx=Math.cos(a),dy=Math.sin(a), nx=-dy,ny=dx,rev=.18+.82*gain(k,0,.52);
 const ink=(kind,dist,side,size,angle,opacity=1,w=p.weight,flip=1)=>brush(kind,x+dx*dist*r+nx*side*r,y+dy*dist*r+ny*side*r,size*r,a+angle,m.c,m.h,alpha*opacity,w,flip,rev);
 const id=f.heroId||G.hero.id,art=HeroArt[id],weapon=artForSkill[p.skill]||art;
 // A basic weapon does NOT reuse its ultimate painting. Evolved weapon adds a second independent hit.
 const shift=.22+k*.84;
 painter(weapon,x+dx*r*shift,y+dy*r*shift,r*(.63+k*.36),a-.25+.5*k,alpha*.8);
 ink(p.skill,.38+k*.28,0,.98,-.40+k*.82,.81,1.12);
 if(f.evo){painter(art,x+dx*r*(.6+k*.56),y+dy*r*(.6+k*.56),r*(1.07+k*.27),a,alpha*.78);ink(p.skill,.87,.13,1.10,.24,.87,1.4);}
 // Moving bristles stretch behind the weapon instead of scaling one static picture.
 for(let j=0;j<(f.evo?6:3);j++){const side=(j-(f.evo?2.5:1))*.14,dist=r*(.25+k*.92),fx=x+dx*dist+nx*side*r,fy=y+dy*dist+ny*side*r;line(fx-dx*r*(.45+k*.33),fy-dy*r*(.45+k*.33),fx,fy,j%2?m.h:m.c,alpha*(.46+j*.05),j%2?1.4:2.2,.13);}

 switch(p.motion){
  case 'pierce': ink('thrust',.65,0,1.0,0,1,1.6);ink('dragon',.43,-.16,.57,.1,.48);break;
  case 'frostcut': ink('frost',.45,-.08,1.0,-.15);ink('slash',.63,.17,.68,.18,.65);break;
  case 'fanburst': for(let i=-2;i<=2;i++)ink('spark',.58,i*.18,.47,i*.22,.8,.8);break;
  case 'thunder': ink('bolt',.53,-.28,.91,1.12,1,1.3);ink('bolt',.74,.10,.56,.72,.58);break;
  case 'greatcleave': ink('crescent',.38,.02,1.17,-.48+k*.8,1,1.7);ink('claw',.62,0,.88,.2,.76,1.38);break;
  case 'petals': for(let i=0;i<5;i++)ink('flower',.32+i*.13,(i-2)*.18,.24+i*.025,i*.4,.84,.73);break;
  case 'palm': ink('palm',.46,0,.83,Math.PI/2,1,1.2);ink('ribbon',.25,0,.86,.08,.5);break;
  case 'blades': for(let i=-1;i<=1;i++)ink('blade',.42+i*.16,i*.25,.70,i*.65,.94,1.05);break;
  case 'icepierce': ink('thrust',.69,0,1.14,0,1,1.39);ink('frost',.44,.22,.76,.4,.73);break;
  case 'chain': ink('chain',.51,0,1.06,-.4+k*.72,1,1.45);ink('spark',.98,.03,.35,.24,.75);break;
  case 'swordfall': for(let i=0;i<4;i++)ink('blade',.45+(i%2)*.36,(i-1.5)*.24,.68,1.02+i*.19,.92,1.12);break;
  case 'bloodcleave': ink('flame',.37,-.2,1.12,-.24,1,1.65);ink('crescent',.45,.16,.83,.55,.86,1.3);break;
  case 'tiger': for(let i=-1;i<=1;i++)ink('slash',.6,i*.22,.9,-.12+i*.1,1,1.45);ink('claw',.45,0,1.16,.18,.85);break;
  case 'petalcut': ink('slash',.58,0,1.05,-.15,1,1.1);for(let i=0;i<3;i++)ink('flower',.44+i*.21,(i-1)*.20,.26,i*.3,.72,.74);break;
  case 'jade': ink('ribbon',.5,-.12,.99,-.13,1,1.15);ink('ribbon',.5,.12,.9,.13,.85,1.0,-1);ink('thrust',.8,0,.69,0,.66);break;
  case 'ironpalm': ink('palm',.47,0,1.08,Math.PI/2,1,1.6);ink('claw',.76,.22,.7,.1,.7);break;
  case 'needles': for(let i=-3;i<=3;i++)ink('blade',.5+Math.abs(i)*.13,i*.11,.35,i*.12,.9,.66);ink('poison',.6,0,.67,.15,.42);break;
  case 'lotus': ink('slash',.56,0,.99,.16,1,1.12);ink('flower',.4,-.16,.58,0,.63);break;
  case 'staff': ink('flame',.42,.02,1.07,-.26+k*.6,1,1.4);ink('crescent',.53,.06,.86,.4,.67,1.16);break;
  case 'hands': for(let i=-1;i<=1;i++)ink('palm',.46,i*.27,.67,Math.PI/2+i*.22,.94,1.15);break;
  case 'holy': ink('thrust',.7,0,1.13,0,1,1.5);ink('feather',.48,-.21,.72,-.28,.72,.88);break;
 }
}
const V60Encore={
 mukya:['dragon','thrust',.98,'surge'],seolhwa:['frost','blade',.72,'rain'],hongryeon:['flower','spark',.66,'fan'],cheongun:['bolt','bolt',.78,'rain'],cheonma:['demon','claw',1.08,'cross'],
 hwaryeong:['flower','ribbon',.71,'fan'],hyewon:['palm','palm',.83,'impact'],jawoon:['goldblade','blade',.86,'rain'],seollin:['frost','thrust',.86,'surge'],abong:['claw','chain',.96,'cross'],
 namgung:['goldblade','blade',.79,'rain'],hyeolma:['blood','flame',1.02,'cross'],paerin:['claw','claw',1.04,'surge'],maeseon:['flower','slash',.72,'fan'],cheongheo:['frost','ribbon',.81,'cross'],
 wongak:['palm','palm',.92,'impact'],danghwa:['poison','spark',.74,'fan'],jeonghye:['flower','feather',.72,'impact'],chwiseon:['claw','flame',1.05,'cross'],cheonsu:['palm','palm',.88,'impact'],yeohowa:['wing','blade',.95,'rain']
};
function encore(u,p,m,x,y,r,a,age){
 const [art,stroke,size,mode]=V60Encore[u.id],dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
 const phase=gain(age,.21,.78),am=gain(age,.16,.36)*fade(age,1.00,2.2);
 if(am<.025)return;
 const br=(x1,y1,z,rot,al,w=1,flip=1)=>brush(stroke,x1,y1,z,rot,m.c,m.h,al,w,flip,.34+.66*phase);
 if(mode==='surge'){let d=r*(.25+phase*.97);painter(art,x+dx*d,y+dy*d,r*size*(.69+phase*.43),a,am*.70);br(x+dx*d,y+dy*d,r*size*.98,a,am*.77,1.25);for(let j=-2;j<=2;j++)line(x+nx*j*r*.17,y+ny*j*r*.17,x+dx*d+nx*j*r*.09,y+dy*d+ny*j*r*.09,m.h,am*.69,1.5,.13)}
 if(mode==='rain'){const n=QUALITY.level===2?5:10;for(let j=0;j<n;j++){const delay=j*.047,k=gain(age,.26+delay,.72+delay),al=gain(age,.24+delay,.34+delay)*fade(age,.84+delay,1.64+delay);if(al<.03)continue;const xx=x+(seed(j+91)-.5)*r*1.85,yy=y+(seed(j+12)-.5)*r*.74-(1-k)*r*.98;const an=1.17+(seed(j+22)-.5)*.35;painter(art,xx,yy,r*size*.36,an,al*.58);br(xx,yy,r*.43,an,al*.85,.95)}}
 if(mode==='cross'){for(let j=0;j<3;j++){const pa=gain(age,.18+j*.16,.53+j*.16),al=gain(age,.18+j*.16,.31+j*.16)*fade(age,.75+j*.17,1.70+j*.15),an=a+(j===1?2.1:-.7+j*.36);const xx=x+Math.cos(an)*r*(.13+pa*.51),yy=y+Math.sin(an)*r*(.13+pa*.51);painter(art,xx,yy,r*size*(.69+pa*.31),an,al*.53,j===1?-1:1);br(xx,yy,r*(.84+pa*.31),an,al*.83,1.35,j===1?-1:1)}}
 if(mode==='fan'){for(let j=-3;j<=3;j++){const k=gain(age,.23+Math.abs(j)*.045,.87+Math.abs(j)*.035),an=a+j*.21,dist=r*(.20+k*(.93-Math.abs(j)*.06)),xx=x+Math.cos(an)*dist,yy=y+Math.sin(an)*dist;const al=am*gain(age,.2+Math.abs(j)*.038,.48+Math.abs(j)*.038);painter(art,xx,yy,r*size*.35,an,al*.49);br(xx,yy,r*.41,an,al*.85,.75,j%2?-1:1)}}
 if(mode==='impact'){for(let j=0;j<4;j++){const k=gain(age,.29+j*.12,.65+j*.12),al=gain(age,.29+j*.12,.4+j*.12)*fade(age,.74+j*.12,1.67+j*.11),xx=x+dx*r*(.18+k*.48)+nx*(j-1.5)*r*.27,yy=y+dy*r*(.18+k*.48)+ny*(j-1.5)*r*.27;const an=(stroke==='palm'?a+1.57:a)+(j-1.5)*.12;painter(art,xx,yy,r*size*.52,an,al*.52);br(xx,yy,r*.55,an,al*.86,1.1)}}
}
function motionV54(u){
 const age=u.age??G.time-u.t,t=C(age/2.32);if(age<0||age>2.32)return;
 const m=u.def,p=P54[u.id],x=u.sx??SX(u.x),y=u.sy??SY(u.y),vw=surface?.w||W,vh=surface?.h||H,r=C(u.r??SZ(u.area)*1.68,Math.min(vh*.45,168),Math.min(vw*.48,vh*.88)),a=u.ang,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
 // Fast visible impact and long decay; old damage timing is retained.
 const impact=C(.52+age*10)*fade(age,.50,1.46);
 const swell=.61+.46*gain(age,0,.34);
 const follow=fade(age,.85,2.32),after=gain(age,.11,.43)*follow;
 const key=portraitArt(u), art=ART[key]?key:HeroArt[u.id];
 const paint=(kind,dist,side,size,angle,phase,flip=1)=>painter(kind,x+r*(dist*dx+side*nx),y+r*(dist*dy+side*ny),r*size*swell*1.10,angle,phase,flip);
 const ink=(kind,dist,side,size,angle,phase,weight=1,flip=1)=>brush(kind,x+r*(dist*dx+side*nx),y+r*(dist*dy+side*ny),r*size*swell,angle,m.c,m.h,phase*(ART[key] ? .67 : .95),weight*p.weight,flip,.22+.78*gain(age,0,.43));
 const scatter=(kind,n,scale,angleOffset=0)=>{const cnt=QUALITY.level===2?Math.ceil(n*.55):n;for(let i=0;i<cnt;i++){const an=seed(i+17)*TAU;const d=.28+seed(i+38)*.68;const cx=Math.cos(an)*d,cy=Math.sin(an)*d*.73;const delay=gain(age,i*.035,.35+i*.035);ink(kind,cx,cy,scale*(.67+seed(i+76)*.65),an+angleOffset,follow*delay*.85,.76,i%2?-1:1);}};
 // First impact: chromatic ghost, fast-moving ink filaments, and a secondary impact.
 // No filled triangles, discs, circles or polygons are used as effects.
 const cx=fxCtx();
 if(!surface){cx.save();cx.fillStyle='rgba(5,5,15,'+(.13*impact)+')';cx.fillRect(0,0,vw,vh);cx.restore();}
 const echo=gain(age,0,.13)*fade(age,.24,.85);
 painter(art,x+dx*r*.10,y+dy*r*.10,r*(1.2+.31*gain(age,0,.48)),a+p.angle,echo*.34);
 const n=QUALITY.level===2?13:24;
 for(let j=0;j<n;j++){
 const an=seed(j+122)*TAU,spread=(.32+seed(j+66)*.53)*r,travel=gain(age,j*.007,.52+j*.008);
 const dist=spread*(.32+travel),len=r*(.10+seed(j+188)*.36),fx=x+Math.cos(an)*dist,fy=y+Math.sin(an)*dist*.75;
 const strength=echo*.65+after*.38;line(fx,fy,fx+Math.cos(an)*len,fy+Math.sin(an)*len*.78,j%3?m.c:m.h,strength,j%3?1.6:3,.16);
 }
 // The principal painting is always exact to the hero; the action and framing are independent.
 switch(p.layout){
 case 'surge': {let z=.24+gain(age,0,.56)*.70;paint(art,z,0,.99,a,impact);ink('dragon',z-.22,-.05,.93,a,impact,1.1);ink('thrust',z*.87,0,1.08,a,after,1.35);break;}
 case 'blizzard': paint(art,0,-.05,.98,-.75,impact);ink('frost',.15,0,1.08,a-.45,impact);scatter('frost',10,.31,-.6);break;
 case 'fan': paint(art,.35,0,1.02,a,impact);for(let i=-3;i<=3;i++)ink('spark',.55,i*.20,.66,a+i*.22,after,.84);scatter('flower',6,.25);break;
 case 'thunder':paint(art,0,0,1.07,0,impact);for(let i=0;i<7;i++){let d=(seed(i+22)-.5)*1.85,side=(seed(i+57)-.5)*1.4;ink('bolt',d,side-.18,.82,1.2+seed(i+8)*.33,follow*gain(age,i*.045,.22+i*.045),1.12);}break;
 case 'demonic':paint(art,.26,0,1.06,a-.28,impact);paint('demon',-.13,.19,.82,a+2.55,after*.72,-1);ink('claw',.23,0,1.18,a-.18,impact,1.3);ink('crescent',-.1,0,1.1,a+1.8,after,1.3);break;
 case 'petalwind':paint(art,.24,0,1.0,a+.38,impact);for(let i=0;i<9;i++)ink('flower',.16+i*.08,Math.sin(i*1.2)*.6,.30,a+i*.22,follow*gain(age,i*.035,.22+i*.035),.84);break;
 case 'sunpalm':paint(art,.22,0,1.02,a,impact);ink('palm',.37,0,.96,a+Math.PI/2,impact,1.2);ink('ribbon',.78,0,.85,a,after,.82);break;
 case 'bladeweave':paint(art,.12,0,1.03,a+.2,impact);for(let i=0;i<9;i++){const an=i*2.39+age*.85;ink('blade',Math.cos(an)*.6,Math.sin(an)*.5,.54,an+1.25,follow,.92);}break;
 case 'glacier':paint(art,.46,0,1.06,a,impact);ink('thrust',.61,0,1.17,a,impact,1.24);for(let j=-2;j<=2;j++)ink('frost',.38+j*.18,j*.22,.52,a+j*.28,after,1.08);break;
 case 'whiplash':paint(art,.42,0,1.06,a+.1,impact);ink('chain',.36,.15,1.17,a-.4+t*.8,impact,1.25);ink('claw',.9,.04,.73,a+.4,after);break;
 case 'swordrain':paint(art,0,-.04,1.07,0,impact);for(let i=0;i<12;i++){const d=(seed(i+24)-.5)*1.9,side=(seed(i+42)-.5)*1.2;const k=gain(age,i*.036,.23+i*.036);ink('blade',d,side-.54*(1-k),.53,1.2+(i%3)*.12,follow*k,1.15);}break;
 case 'bloodtide':paint(art,.22,0,1.12,a-.2,impact);ink('flame',.3,0,1.17,a-.3,impact,1.36);ink('crescent',-.18,.08,.99,a+2.4,after,1.2);scatter('spark',7,.25);break;
 case 'tigerclaw':paint(art,.36,0,1.10,a+.19,impact);for(let i=-1;i<=1;i++)ink('slash',.38,i*.31,1.18,a+i*.11,impact,1.4);ink('claw',.67,0,.94,a,after,1.18);break;
 case 'plumslash':paint(art,.27,0,1.01,a-.32,impact);ink('slash',.5,0,1.14,a-.15,impact,1.05);ink('slash',-.17,.15,.86,a+2.48,after,.83);scatter('flower',10,.24);break;
 case 'twinflow':paint(art,0,0,1.08,a,impact);ink('ribbon',.06,-.22,1.12,a-.32,impact,1.17);ink('ribbon',-.06,.22,1.12,a+2.7,impact,1.17,-1);ink('thrust',.58,0,.95,a,after,1.05);break;
 case 'ironpalm':paint(art,.37,0,1.10,a,impact);ink('palm',.35,0,1.04,a+Math.PI/2,impact,1.45);for(let i=-2;i<=2;i++)ink('claw',.64,i*.19,.58,a+i*.20,after,.9);break;
 case 'venom':paint(art,.21,0,1.08,a,impact);for(let i=-4;i<=4;i++)ink('blade',.5+i*.08,i*.17,.54,a+i*.15,after,.74);scatter('poison',8,.32);break;
 case 'lotus':paint(art,0,0,1.06,a+.2,impact);ink('flower',0,0,.92,a,impact,.9);ink('slash',.45,0,1.01,a-.36,after,1.05);scatter('feather',8,.23);break;
 case 'firestaff':paint(art,.27,0,1.07,a+.35,impact);ink('flame',.26,0,1.15,a+t*.9,impact,1.35);ink('crescent',-.15,.17,1.04,a+2.5,after,1.12);scatter('flame',5,.35);break;
 case 'thousand':paint(art,0,-.16,1.10,0,impact);for(let i=-3;i<=3;i++){const an=-Math.PI/2+i*.46,dist=.46+(i%2===0?.1:0);brush('palm',x+Math.cos(an)*r*dist,y+Math.sin(an)*r*dist,r*.4,an+Math.PI/2,m.c,m.h,after*.63,.95);}ink('thrust',.5,0,.96,a,after,.88);break;
 case 'judgment':paint(art,0,-.05,1.13,0,impact);paint('goldblade',.74,0,.86,a,after*.8);ink('wing',0,-.12,1.12,0,impact,1.1);ink('thrust',.6,0,1.2,a,after,1.32);scatter('feather',8,.28);break;
 }
 encore(u,p,m,x,y,r,a,age);
 streaks(x,y,r*1.17,a,m.c,m.h,follow*.70,QUALITY.level===2?10:19,age);
}

function attack(f){
 const hero=G.hero,profile=P54[hero.id],isStart=f.id===hero.start;
 const life=isStart?profile.tempo:.44,k=(G.time-f.t)/life;if(k<0||k>=1)return;
 const alpha=Math.min(1,.28+k*6)*Math.pow(1-k,.80);
 const x=SX(f.x),y=SY(f.y),r=SZ(72+Math.min(8,f.level||1)*6)*(f.evo?1.60:1)*(isStart?profile.cut:1);
 if(isStart)heroSwing(f,profile,mix(hero.id),k,x,y,r,alpha);
 else {const art=artForSkill[f.kind];if(art)painter(art,x+Math.cos(f.ang)*r*.52,y+Math.sin(f.ang)*r*.52,r*1.03,f.ang,alpha*.74);
 brush(f.kind,x+Math.cos(f.ang)*r*.45,y+Math.sin(f.ang)*r*.45,r*(.82+k*.62),f.ang+(.28-k*.55),f.col,f.hi,alpha,1.35);
 brush(f.kind,x+Math.cos(f.ang)*r*.8,y+Math.sin(f.ang)*r*.8,r*.83,f.ang-.15,f.col,f.hi,alpha*.58,.8);}
 streaks(x,y,r,f.ang,f.col,f.hi,alpha*.83,9,k);
}
function signature(u){motionV54(u);}
function combat(){if(!G||!G.player)return;sync();const g=G,t=g.time,m=mix(g.hero.id),p=g.player;lastStats.fxDraws=0;
 // actual spell and weapon objects: damage zones, projectiles, strokes, lightning, strike points
 for(const s of g.slashes){if(s.t<0)continue;const q=C(s.t/s.life);brush('slash',SX(s.x),SY(s.y-8),SZ(s.r)*.86,s.angle,s.color||m.c,m.h,(1-q)*.85,1.03);}
 const projs=g.projs.slice(-90);for(const pr of projs)weaponProjectile(pr);
 for(const r of g.rains){if(r.t<0)continue;const q=C(r.t/r.life);brush('blade',SX(r.x),SY(r.y)-170*(1-q*q),SZ(r.r)*.6+18,1.3,'#eac16c','#fff3ba',.92,1.12);}
 for(const b of g.bolts){const a=C(1-b.t/b.life),x=SX(b.x),y=SY(b.y);const x2=b.chain?SX(b.x2):x,y2=b.chain?SY(b.y2):y-240; const dx=x2-x,dy=y2-y;
 brush('bolt',(x+x2)/2,(y+y2)/2,Math.max(24,Math.hypot(dx,dy)*.39),Math.atan2(dy,dx)-.73,b.color||'#b3ed88','#efffd8',a,1.1);}
 for(const r of g.rings.slice(-18)){if(r.t<0)continue;const q=C(r.t/r.life),rad=SZ(r.r||r.maxR||25),x=SX(r.x),y=SY(r.y),c=r.color||m.c;
 // wave front: independent outward slashes, never a continuous ring.
 for(let i=0;i<5;i++){const angle=i*2.37+q*.52,rr=rad*.72;brush('ribbon',x+Math.cos(angle)*rr,y+Math.sin(angle)*rr*.75,rad*.30,angle+.7,c,m.h,(1-q)*.50,.73,i%2?-1:1);}}
 for(const pu of g.pulses.slice(-12)){if(pu.t<0)continue;const r=SZ(pu.r),a=C(1-pu.r/pu.maxR);brush('ribbon',SX(pu.x),SY(pu.y),r*.78,t*.5,'#bfa8ff','#eee5ff',a*.68,.8);}
 // V4.1 additional skill projectile states.
 try{for(const pr of V41.projs.slice(-70))weaponProjectile(pr,true);for(const f of V41.shots.ricochet)weaponProjectile({...f,kind:'shuriken'},true);
 for(const f of V41.shots.beam)brush('thrust',SX(f.x)+Math.cos(f.ang)*SZ(f.len)*.42,SY(f.y)+Math.sin(f.ang)*SZ(f.len)*.42,SZ(f.len)*.52,f.ang,'#e5c378','#fff1d5',C(1-f.t/f.life),1.22);
 for(const f of V41.shots.fissure)brush('claw',SX(f.x)+Math.cos(f.ang)*SZ(f.len)*.32,SY(f.y)+Math.sin(f.ang)*SZ(f.len)*.32,SZ(f.len)*.5,f.ang,'#e9a04f','#ffda98',C(1-f.t/f.life),1.2);
 for(const f of V41.shots.meteor){const q=C(f.t/f.fall);brush('flame',SX(f.x),SY(f.y)-220*(1-q),SZ(f.r)*.56,-.45,'#ff9552','#ffd29b',1-q*.5,1.28);}
 for(const o of V41.orbitals.slice(-24)){const bx=p.x+Math.cos(o.ang)*o.r,by=p.y+Math.sin(o.ang)*o.r*.82;brush('blade',SX(bx),SY(by),23,o.ang+1.57,o.color||m.c,m.h,.86,.9);}
 }catch(e){}
 casts=casts.filter(f=>t-f.t<.57);for(const f of casts)if(f.id!==g.hero.start)attack(f);
 if(ult){ult=null;}
 // Actual confirmed hit strokes, including crits. Particles are thin trailing fibres, not blocks/discs.
 if(g.v51Hits)for(const f of g.v51Hits){const q=C((t-f.t)/.24),r=SZ(f.big?42:29);streaks(SX(f.x),SY(f.y),r,f.angle,f.c||m.c,'#fff2d3',1-q,f.big?9:6,q);brush('spark',SX(f.x),SY(f.y),r*.76,f.angle,f.c||m.c,'#fff2d3',(1-q)*.85,f.big?1.35:.9);}
 const parts=g.parts,cap=QUALITY.level===2?50:120;
 for(let i=Math.max(0,parts.length-cap);i<parts.length;i++){const o=parts[i],q=C(o.t/o.life),vx=o.vx||0,vy=o.vy||0,sp=Math.hypot(vx,vy)||1,L=C(o.size*2.4,3,12);line(SX(o.x)-vx/sp*L,SY(o.y)-vy/sp*L,SX(o.x),SY(o.y),o.color||m.c,(1-q)*.86,Math.max(1,o.size*.45),.1);}
 // In-world growth/skill pillars expressed as swift vertical brush fibres instead of filled cones.
 for(const pi of g.pillars.slice(-6)){const a=Math.sin(Math.PI*C(pi.t/pi.life));if(a>0)brush('ribbon',SX(pi.x),SY(pi.y)-45,48,-Math.PI/2,pi.color||m.c,'#fff3d2',a*.55,.72);}
}
function preview(context,w,h,id,age,mode){
 const p=P54[id],m=mix(id);if(!p)return;
 const prior=surface;surface={ctx:context,w,h};
 try{
 if(mode==='ultimate'){motionV54({id,def:m,age,sx:w*.49,sy:h*.54,r:Math.min(w*.34,h*.80),ang:-.13});}
 else {const k=age/(mode==='skill'?p.tempo*1.3:p.tempo);
 if(k>=0&&k<1){const alpha=Math.min(1,.28+k*6)*Math.pow(1-k,.80),r=Math.min(w*.18,h*.42)*(mode==='skill'?1.30:.88)*p.cut;
 heroSwing({heroId:id,ang:-.12,evo:mode==='skill'},p,m,k,w*.42,h*.58,r,alpha);
 streaks(w*.42,h*.58,r,-.12,m.c,m.h,alpha*.85,12,k);}
 }
 }finally{surface=prior}
}
window.V52Ink={ground,zone,combat,preview,stats:()=>({...lastStats,signature:Object.keys(S).length,artLoaded,profiles:Object.keys(P54).length,layouts:new Set(Object.values(P54).map(p=>p.layout)).size}),signature:(id)=>S[id]};
})();

