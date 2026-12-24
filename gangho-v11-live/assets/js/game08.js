
/* V6.0 — 21-character sprite pipeline and combat presentation. */
(function(){
"use strict";
const P={};
const modes=["idle","walk","attack"];
const poses={mukya:"thrust",seolhwa:"slash",hongryeon:"throw",cheongun:"cast",cheonma:"heavy",hwaryeong:"throw",hyewon:"staff",jawoon:"cast",seollin:"thrust",abong:"chain",namgung:"slash",hyeolma:"heavy",paerin:"heavy",maeseon:"slash",cheongheo:"thrust",wongak:"palm",danghwa:"throw",jeonghye:"slash",chwiseon:"staff",cheonsu:"palm",yeohowa:"thrust"};
const prevSprite=window.v34HeroSprite;
const prevDraw=window.drawPlayer;
const trace={calls:0,attacks:0,impacts:0,ultimates:0,mode:"idle",hero:null,loaded:0};
let heroLayer=null;
const clip=(v,l,h)=>Math.max(l,Math.min(h,v));
function ready(im){return im&&im.complete&&im.naturalWidth===96&&im.naturalHeight===92;}
function sprite(h,kind){
  const im=P[h.id]&&P[h.id][kind];
  // existing procedural sprite is strictly a load-time fallback
  return ready(im)?im:prevSprite(h,0,false,null,0);
}
function mkCanvas(im,frame=0,kind="idle"){
  const c=document.createElement("canvas");c.width=96;c.height=92;
  const g=c.getContext("2d");g.imageSmoothingEnabled=false;
  const f=frame&3,dy=kind==="idle"?[0,-1,-1,0][f]:[0,-2,0,-1][f];
  g.drawImage(im,0,dy,96,92);
  return c;
}
const frameCache=new Map();
const assetMap=window.__V51_ASSET_MAP||{};
function posePath(id,mode){const p="assets/sprites/"+id+"-"+mode+".png";return assetMap[p]||p;}
let loadPromise=Promise.all(HEROES.flatMap(h=>{P[h.id]={}; return modes.map(mode=>new Promise(resolve=>{
  const im=new Image();im.onload=()=>{trace.loaded++;resolve(true);};im.onerror=()=>resolve(false);
  P[h.id][mode]=im;im.src=posePath(h.id,mode);
}));}));
window.v34HeroSprite=function(h,frame,blink,mood,look){
  if(!h||!P[h.id]||!ready(P[h.id].idle))return prevSprite(h,frame,blink,mood,look);
  const kind=frame%2===0?"idle":"walk",key=h.id+":"+kind+":"+(frame&3);
  if(!frameCache.has(key))frameCache.set(key,mkCanvas(sprite(h,kind),frame,kind));
  return frameCache.get(key);
};
function clearOldChibis(){try{for(const k in chibiUrlCache) delete chibiUrlCache[k];}catch(e){}}
loadPromise.then(()=>{clearOldChibis();try{buildHeroCards();buildHeroFilter();buildDetail();}catch(e){console.warn("V6.0 roster refresh",e.message);}});
function signal(g,dur,aim,ult){
  const p=g.player,t=g.time||0;
  if(!ult&&(p.v51Until||0)>t+0.10)return;
  p.v51Start=t;p.v51Until=t+dur;p.v51Dur=dur;p.v51Aim=Number.isFinite(aim)?aim:(p.face>0?0:Math.PI);p.v51Ult=!!ult;
  trace.attacks++;if(ult)trace.ultimates++;
}
// Read actual weapon timer resets as combat events (does not alter cadence or damage).
const oldFire=window.fireWeapons;
if(typeof oldFire==="function")window.fireWeapons=function(dt){
  const g=G,p=g&&g.player,h=g&&g.hero;
  const prev=g&&h?g.timers[h.start]||0:0,oldCast=p?p.castT:0;
  const r=oldFire.apply(this,arguments);
  if(g&&p&&h&&(g.v2?.castT||0)<=0.65){
    const next=g.timers[h.start]||0;
    if(next>prev+0.12||(p.castT>oldCast+0.045)){
      const target=nearestEnemy(p.x,p.y,820);
      const a=target?Math.atan2(target.y-p.y,target.x-p.x):p.aim;
      if(!p.moving&&target&&Math.abs(target.x-p.x)>20)p.face=target.x>p.x?1:-1;
      signal(g,poses[h.id]==="heavy"?.36:.29,a,false);
    }else if((h.start==="orbit"||h.start==="frost")&&g.time>(p.v51Passive||0)&&nearestEnemy(p.x,p.y,205)){
      p.v51Passive=g.time+.75;signal(g,.28,p.aim,false);
    }
  }return r;
};
// The actual ultimate cast (incl. keyboard/touch) controls its own pose and targeting.
const oldUltimate=window.v2Cast;
window.v2Cast=function(){
  const g=G,prior=g?.ultUsed||0;
  const target=g&&nearestEnemy(g.player.x,g.player.y,850);
  const aim=g?(target?Math.atan2(target.y-g.player.y,target.x-g.player.x):g.player.aim):0;
  const r=oldUltimate.apply(this,arguments);
  if(g&&g.ultUsed>prior){signal(g,.95,aim,true);g.player.v51UltimateStarted=true;}
  return r;
};
function drawPose(im,x,y,sz,face,tx=0,rot=0,sy=1,alpha=1){
  ctx.save();ctx.translate(Math.round(x+tx),Math.round(y));ctx.scale(face,sy);ctx.rotate(rot);
  ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alpha;
  ctx.drawImage(im,Math.round(-sz*48/92),-sz,Math.round(sz*96/92),sz);
  ctx.restore();
}
function trail(h,x,y,sz,p,k,face){
  if(k<.18||k>.9)return;
  const a=(Number.isFinite(p.v51Aim)?p.v51Aim:(face>0?0:Math.PI)),style=poses[h.id],c=h.accent;
  const intensity=Math.sin(Math.PI*clip((k-.14)/.8,0,1)),rad=sz*(p.v51Ult?1.03:.70);
  ctx.save();ctx.translate(x,y-sz*.43);ctx.rotate(a);ctx.globalCompositeOperation="lighter";ctx.lineCap="round";
  const thick=Math.max(1.4,sz*.045);
  if(style==="thrust"||style==="staff"){
    for(let j=0;j<3;j++){ctx.globalAlpha=intensity*(.4-j*.09);ctx.strokeStyle=c;ctx.lineWidth=thick*(1.2-j*.28);ctx.beginPath();ctx.moveTo(rad*.54,j*thick*2-thick*2);ctx.lineTo(rad*(1.48-j*.15),j*thick*3-thick*3);ctx.stroke();}
  }else if(style==="cast"||style==="palm"){
    ctx.globalAlpha=intensity*.58;ctx.strokeStyle=c;ctx.lineWidth=thick*.75;
    for(let j=0;j<2;j++){ctx.beginPath();ctx.ellipse(rad*(.58+j*.2),0,rad*(.23+j*.17)*k,rad*(.36+j*.1)*k,0,0,Math.PI*2);ctx.stroke();}
    for(let i=0;i<5;i++){let t=i*Math.PI*2/5;ctx.globalAlpha=intensity*.64;ctx.fillStyle=c;ctx.fillRect(rad*.75+Math.cos(t)*rad*.29,Math.sin(t)*rad*.39,thick*.65,thick*.65);}
  }else if(style==="throw"){
    ctx.strokeStyle=c;ctx.lineWidth=thick*.5;
    for(let i=-2;i<=2;i++){let aa=i*.16;ctx.globalAlpha=intensity*.55;ctx.beginPath();ctx.moveTo(rad*.5,0);ctx.lineTo(Math.cos(aa)*rad*(1.1+k*.4),Math.sin(aa)*rad*1.1);ctx.stroke();}
  }else{
    const swing=-1.02+k*1.15,wide=style==="heavy"?1.62:.94;
    for(let i=0;i<3;i++){ctx.globalAlpha=intensity*(.33-i*.075);ctx.strokeStyle=c;ctx.lineWidth=thick*(1.5-i*.36);ctx.beginPath();ctx.arc(0,0,rad*(1+i*.10),swing-i*.19,swing+wide+i*.13);ctx.stroke();}
  }ctx.restore();
}
function ring(x,y,rx,ry,c,alpha,line=1.5){
  ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.lineWidth=line;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();
}
window.drawPlayer=function(){
  if(!G||!G.player||!G.hero)return;
  const p=G.player,h=G.hero,t=G.time,acc=h.accent||"#f0cf86";
  if(!ready(P[h.id]?.idle))return prevDraw.apply(this,arguments);
  trace.calls++;trace.hero=h.id;
  if(G.v2?.castT>1.35&&!p.v51Ult&&!p.v51UltimateStarted){signal(G,.95,p.aim,true);p.v51UltimateStarted=true;}
  if((G.v2?.castT||0)<.1)p.v51UltimateStarted=false;
  if(p.v51Ult&&(p.v51Until||0)<t)p.v51Ult=false;
  if(p.castT>.13&&(p.v51Until||0)<t&&(!p.v51LastCast||t-p.v51LastCast>.18)){
    signal(G,p.castT>.4?.72:.29,p.aim,p.castT>.4);p.v51LastCast=t;
  }
  const attacking=(p.v51Until||0)>t,phase=attacking?clip((t-p.v51Start)/p.v51Dur,0,1):0;
  const style=poses[h.id]||"slash";
  const motion={heavy:[.22,.88,.075,.075,6.8],thrust:[.10,.74,.14,.055,8.6],cast:[.26,.94,.035,.015,7.4],staff:[.18,.86,.092,.065,7.6],throw:[.14,.81,.045,.035,8.5],palm:[.16,.84,.12,.06,7.8],chain:[.23,.91,.065,.07,7.3],slash:[.13,.82,.093,.065,8.3]}[style];
  const step=Math.floor(t*motion[4])%4;
  let kind=attacking?(phase<motion[0]?"idle":phase<motion[1]?"attack":"idle"):p.moving?(step%2?"walk":"idle"):"idle";
  const im=sprite(h,kind),z=ZOOM,sz=Math.max(32,Math.round(148*z)),x=Math.round(SX(p.x)),y=Math.round(SY(p.y)+26*z);
  const aim=Number.isFinite(p.v51Aim)?p.v51Aim:p.aim;
  const face=attacking&&!p.moving?Math.cos(aim||0)>=0?1:-1:p.face;
  const bob=attacking?0:p.moving?[0,2,0,1][step]*z:Math.sin(t*3.2)*.65*z;
  const windup=attacking&&phase<motion[0]?Math.sin(Math.PI*phase/Math.max(.01,motion[0])):0;
  const strike=attacking?Math.max(0,Math.sin(Math.PI*Math.max(0,(phase-motion[0])/(1-motion[0])))):0;
  const recoil=attacking?(-windup*.075+strike*motion[2]*1.65)*sz*face:0;
  trace.mode=kind;
  // Low-contrast ground aura; never hides the face or the signature weapon.
  ctx.save();ctx.fillStyle="rgba(0,0,0,.47)";ctx.beginPath();ctx.ellipse(x,y+1,sz*.27,sz*.094,0,0,Math.PI*2);ctx.fill();ctx.restore();



  if(G.clones)for(const c of G.clones){const alpha=.46*Math.sin(Math.PI*clip(c.t/c.life,0,1));drawPose(im,SX(c.x),SY(c.y)+26*z,sz,c.face,0,0,1,alpha);}
  if(p.ghosts)for(const gh of p.ghosts){drawPose(sprite(h,"walk"),SX(gh.x),SY(gh.y)+26*z,sz,gh.face,0,-.04,1,.24*clip(1-gh.t/.3,0,1));}
  if(attacking&&phase>.16&&phase<.74){
    const ghost=(1-phase)*.36;
    drawPose(sprite(h,"attack"),x-face*sz*.19,y-bob+2*z,sz,face,-face*sz*.085,.035,1.0,ghost*.45);
    drawPose(sprite(h,"attack"),x-face*sz*.09,y-bob,sz,face,-face*sz*.04,-.045,1.0,ghost*.8);
  }
  const a=p.hurtCd>.32&&!p.v51Ult&&Math.floor(t*18)%2===0?.60:1;
  const rotation=p.dashT>0?.06:attacking?(windup*.10-motion[3]*strike*2.3):0;
  const squash=attacking?1-windup*.04+strike*.045:1;
  drawPose(im,x,y-bob,sz,face,recoil,rotation,squash,a);
  // Restore the character's opaque pixels after large luminous overlays, not its aura.
  heroLayer={im,x,y:y-bob,sz,face,recoil,rotation,a,h,level:G.level};
  // attack trails are drawn through V52Ink.
  // skill evolution ready: no floating geometric tokens.
  if(p.hurtFromT>0&&p.hurtFromA!=null){ctx.save();ctx.globalAlpha=clip(p.hurtFromT*2.2,0,1);ctx.strokeStyle="#ff5f66";ctx.lineWidth=2.7*z;ctx.beginPath();ctx.arc(x,y-sz*.43,sz*.56,p.hurtFromA-.46,p.hurtFromA+.46);ctx.stroke();ctx.restore();}
  ctx.save();ctx.font="700 12px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="bottom";
  ctx.lineWidth=3.2;ctx.strokeStyle="#071019";ctx.strokeText(h.name+" · "+G.level,x,y-sz-3);ctx.fillStyle="#fff5df";ctx.fillText(h.name+" · "+G.level,x,y-sz-3);ctx.restore();
};
// Confirmed impacts: small distinct hit accents, with per-run and per-enemy caps.
const previousDamage=window.damageEnemy;
window.damageEnemy=function(e,rawDmg,kbAngle,kbPower,srcColor,opts){
  const hp=e?.hp||0, ret=previousDamage.apply(this,arguments);
  if(G&&e&&hp>e.hp&&!opts?.dot){
    const t=G.time||0, hits=G.v51Hits||(G.v51Hits=[]);
    if(t-(e.v51HitT??-10)>.14&&hits.length<12){
      e.v51HitT=t;trace.impacts++;
      hits.push({x:e.x,y:e.y-e.r*.45,t,angle:Number.isFinite(kbAngle)?kbAngle:0,
        c:srcColor||G.hero.accent,style:poses[G.hero.id],big:!!ret||!!e.boss});
    }
  }
  return ret;
};
function drawImpacts(){
  if(!G.v51Hits)return;const now=G.time;
  G.v51Hits=G.v51Hits.filter(f=>now-f.t<.24);
  if(QUALITY.level===2)return;
  for(const f of G.v51Hits){
    const k=clip((now-f.t)/.24,0,1),rr=(f.big?17:12)*ZOOM*(.7+k);
    ctx.save();ctx.translate(SX(f.x),SY(f.y));ctx.rotate(f.angle);
    ctx.globalAlpha=(1-k)*.88;ctx.strokeStyle=f.c;ctx.fillStyle=f.c;ctx.lineWidth=f.big?2.5:1.5;ctx.lineCap="round";
    if(f.style==="palm"||f.style==="cast"){
      ctx.beginPath();ctx.ellipse(0,0,rr,rr*.67,0,0,Math.PI*2);ctx.stroke();
    }else if(f.style==="throw"){
      for(let a=0;a<5;a++){const theta=a*Math.PI*2/5;ctx.fillRect(Math.cos(theta)*rr-1,Math.sin(theta)*rr-1,2.5,2.5);}
    }else{
      const range=f.style==="heavy"?5:3;
      for(let i=0;i<range;i++){const a=(i-(range-1)/2)*.48;ctx.beginPath();ctx.moveTo(Math.cos(a)*rr*.32,Math.sin(a)*rr*.32);ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);ctx.stroke();}
    }ctx.restore();
  }
}
const oldRender=window.render;
window.render=function(){
  heroLayer=null; const ret=oldRender.apply(this,arguments);
  if(G&&screen==="playing"&&heroLayer){
    // confirmed impacts are rendered by V52Ink.
    const l=heroLayer;
    // On a cast or an attack the foreground body stays readable; enemies still retain their usual y-sort.
    if((G.player.v51Until||0)>G.time||G.time<1.6||G.v2?.castT>.4){
      ctx.save();ctx.globalCompositeOperation="source-over";drawPose(l.im,l.x,l.y,l.sz,l.face,l.recoil,l.rotation,1,l.a);
      ctx.font="700 12px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="bottom";ctx.lineWidth=3.2;ctx.strokeStyle="#071019";ctx.fillStyle="#fff5df";
      ctx.strokeText(l.h.name+" · "+l.level,l.x,l.y-l.sz-3);ctx.fillText(l.h.name+" · "+l.level,l.x,l.y-l.sz-3);ctx.restore();
    }
  }
  return ret;
};
// Motion comparison next to selected illustration: real atlas images.
let motion="idle",lastHero="",lastTick=0;
function syncPreview(){
  if(screen!=="select"||!document.getElementById("step1")||document.getElementById("step1").classList.contains("hidden"))return;
  const art=document.querySelector("#detail .v23detailArt"),h=HEROES[selectedHero];if(!art||!h)return;
  let panel=art.querySelector(".v51motion");
  if(!panel){panel=document.createElement("div");panel.className="v51motion";panel.innerHTML='<span class="v51motionFrame"><img alt="인게임 협객 도트"></span><span class="v51motionLabel">인게임 모션</span><span class="v51motionButtons"><button type="button" data-v51mode="idle">대기</button><button type="button" data-v51mode="walk">이동</button><button type="button" data-v51mode="attack">공격</button></span>';art.appendChild(panel);
    panel.addEventListener("click",e=>{const b=e.target.closest("[data-v51mode]");if(b){e.preventDefault();e.stopPropagation();motion=b.dataset.v51mode;lastTick=0;syncPreview();}});
  }
  if(lastHero!==h.id){lastHero=h.id;motion="idle";lastTick=0;}
  const tick=Math.floor(performance.now()/220)%4;
  const state=motion==="idle"?"idle":motion==="walk"?tick%2===0?"idle":"walk":tick%4===0?"idle":"attack";
  const im=panel.querySelector("img"),url=posePath(h.id,state);
  if(im.getAttribute("src")!==url)im.setAttribute("src",url);
  panel.dataset.motion=motion; panel.querySelectorAll("button").forEach(b=>{const on=b.dataset.v51mode===motion;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});
}
// Make the same assets accessible throughout the existing app.
setInterval(syncPreview,140);
window.__V51={version:"5.4",heroCount:()=>HEROES.length,ready:()=>trace.loaded,trace:()=>({...trace}),hero:(i)=>HEROES[i],pose:(id,mode)=>posePath(id,mode),startPose:signal,preload:()=>loadPromise};
})();

