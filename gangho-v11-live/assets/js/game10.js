/* V7.0 — three original heroes: fixed-step impact choreography and multi-pose sprite playback. */
(()=>{"use strict";
const $id=id=>document.getElementById(id), T=Math.PI*2, C=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=x=>1-Math.pow(1-C(x),3);
const palette={mukya:['#181027','#7651ec','#c7a8ff','#f3e8ff'],cheonma:['#210e22','#ad35b6','#ed6eff','#fff0cd'],hwaryeong:['#552037','#da427a','#ff9cc4','#fff3f7'],mugmyeong:['#10161c','#7d95a6','#d7e6ee','#f6fbff'],cheongun:['#0b1f24','#219e9c','#6de6d2','#eafffa'],hyeonmu:['#2a1c08','#b9821f','#ffd166','#fff6dc']};
const schedule={mukya:{basic:[0,.12,.24,.33],skill:[.13,.27],ultimate:[.36,.43,.49,.55,.70,.90,1.32]},cheonma:{basic:[0,.17,.34,.50],skill:[.26,.375,.49,.62],ultimate:[0.40,0.50,0.60,0.70,0.80,0.90,1.00,1.10,1.20,1.30,1.40,1.50,1.60,1.84]},hwaryeong:{basic:[0,.09,.19,.29],skill:[.12,.235,.35],ultimate:[.34,.50,.66,.82,1.10,1.34]},mugmyeong:{basic:[0,.12,.24,.33],skill:[.12,.26],ultimate:[.30,.68,1.08]},cheongun:{basic:[0,.12,.24,.33],skill:[.13,.27,.41],ultimate:[0.40,0.62,0.84,1.06,1.28,1.50,1.86,2.36]},hyeonmu:{basic:[0,.15,.30,.45],skill:[.15,.30,.45],ultimate:[0.44,0.66,0.88,1.10,1.32,1.54,1.90,2.40]}};
const durations={mukya:{basic:.38,skill:.80,ultimate:3.56},cheonma:{basic:.54,skill:1.05,ultimate:3.66},hwaryeong:{basic:.32,skill:.82,ultimate:3.60},mugmyeong:{basic:.36,skill:.70,ultimate:2.20},cheongun:{basic:.38,skill:.86,ultimate:3.60},hyeonmu:{basic:.46,skill:.92,ultimate:3.60}};
const frames={};let fxCount=0,drawCount=0;
const path=(id,i)=>'assets/v70/'+id+'-'+String(i).padStart(2,'0')+'.png';
for(const h of HEROES){frames[h.id]=Array.from({length:12},(_,i)=>{const im=new Image();im.src=path(h.id,i);return im;});}
const fallback={};for(const h of HEROES){fallback[h.id]={};for(const k of ['idle','walk','attack']){const im=new Image();im.src='assets/sprites/'+h.id+'-'+k+'.png';fallback[h.id][k]=im;}}
const image=(id,index)=>{const _sk=window.V14RPG&&window.V14RPG.spriteFor?window.V14RPG.spriteFor(id,index):null;if(_sk&&_sk.complete&&_sk.naturalWidth>0)return _sk;const im=frames[id]?.[index];if(im?.complete&&im.naturalWidth>0)return im;return fallback[id]?.[index<2?'idle':index<4?'walk':'attack'];};
const rand=n=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
function state(g){return g.v70||(g.v70={events:[],cooldown:0,seq:0,impactCount:0,pose:null,casts:{basic:0,skill:0,ultimate:0},chapterShown:false});}
function angleTo(p,r){const e=nearestEnemy(p.x,p.y,r);return e?Math.atan2(e.y-p.y,e.x-p.x):Number.isFinite(p.aim)?p.aim:p.face<0?Math.PI:0}
function create(g,type,angle){
 const p=g.player,st=state(g),id=g.hero.id;
 const f={id,type,x:p.x,y:p.y,aim:angle,time:g.time,life:durations[id][type],hitAt:type==='basic'?[]:schedule[id][type],next:0,seed:++st.seq,scale:g.stats.area||1,combo:st.seq%2};
 st.casts[type]++;st.events.push(f);if(st.events.length>8)st.events.shift();
 if(type!=='basic'||!st.pose||st.pose.type==='basic'||g.time-st.pose.time>st.pose.life)st.pose=f;
 return f;
}
function phasePose(id,type,age,combo=0){const d=durations[id][type],q=C(age/d);
 if(type==='basic'){const arr=id==='cheonma'?[4,6,5,7]:combo?[4,6,7,0]:[4,5,7,0];return arr[Math.min(3,Math.floor(q*4))];}
 const marks=type==='ultimate'?schedule[id].ultimate:schedule[id].skill;
 if(type==='ultimate'){if(window.V80Timeline)return V80Timeline.pose(id,age);if(age<marks[0]*.55)return 8;if(age<marks[0])return 9;for(let k=0;k<marks.length;k++){if(age<marks[k]+.24)return k%2===0?10:6;if(k<marks.length-1&&age<marks[k+1])return 9;}return 11;}
 if(age<marks[0])return 4;for(let k=0;k<marks.length;k++){if(age<marks[k]+.13)return k%2===0?5:6;if(k<marks.length-1&&age<marks[k+1])return 8;}return 7;
}
function pose(g){const p=g.player,st=state(g),f=st.pose;if(f&&g.time-f.time<f.life){const age=g.time-f.time;return {frame:phasePose(g.hero.id,f.type,age,f.combo),f,age};}
 if(p.dashT>0)return {frame:6};if(p.moving)return {frame:[2,3][Math.floor(g.time*9)%2]};return {frame:Math.floor(g.time*1.7)%2};
}
function actor(c,id,frame,x,y,size,face,alpha=1,lean=0,bob=0){const _v14=(window.V14RPG?window.V14RPG:null);const skm=(_v14&&_v14.metaFor)?_v14.metaFor(id):null;const im=image(id,frame);if(!im?.complete||!im.naturalWidth)return; c.save();c.translate(x,y+bob);c.scale(face,1);c.rotate(lean);const mv=(_v14&&_v14.skinMotion)?_v14.skinMotion(id,size):null;if(mv){c.rotate(mv.tilt);c.scale(mv.sx,mv.sy);}c.globalAlpha=alpha;if(skm){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const sz2=size*skm.drawScale,a2=im.naturalWidth/im.naturalHeight,bb=skm.bottomFrac*sz2-(5/144)*size;c.drawImage(im,-sz2*a2/2,-sz2+bb,sz2*a2,sz2);}else{c.imageSmoothingEnabled=false;const a=im.naturalWidth/im.naturalHeight;c.drawImage(im,-size*a/2,-size,size*a,size);}c.restore();}
const oldDraw=window.drawPlayer;
window.drawPlayer=function(){
 if(!G?.player)return oldDraw.apply(this,arguments);
 const p=G.player,id=G.hero.id,po=pose(G),fx=po.f,x=SX(p.x),y=SY(p.y)+27*ZOOM,sz=190*ZOOM;
 if(!image(id,po.frame)?.naturalWidth)return oldDraw.apply(this,arguments);
 const f=fx?(Math.cos(fx.aim)>=0?1:-1):p.face,progress=fx?C(po.age/fx.life):0,bob=fx?0:p.moving?Math.sin(G.time*18)*1.6*ZOOM:Math.sin(G.time*3)*.65*ZOOM;
 // anchor at feet, show motion ghosts (actual different poses, never a transformed static attack).
 ctx.save();ctx.fillStyle='#080a12a0';ctx.beginPath();const _shk=(window.V14RPG&&window.V14RPG.shadowK)?window.V14RPG.shadowK(id):1;ctx.ellipse(x,y-1,sz*.24*_shk,sz*.067*_shk,0,0,T);ctx.fill();ctx.restore();
 if(p.ghosts)for(const gh of p.ghosts.slice(-3))actor(ctx,id,2,SX(gh.x),SY(gh.y)+27*ZOOM,sz,gh.face,.17*C(1-gh.t/.3));
 if(fx&&po.age>.10&&po.age<fx.life*.70){
 const look=fx.aim,oldFrame=phasePose(id,fx.type,Math.max(0,po.age-.10),fx.combo);
 actor(ctx,id,oldFrame,x-Math.cos(look)*sz*.15,y-Math.sin(look)*sz*.09,sz,f,.12*(1-progress),-.025);

 }
 let recoil=0,lean=0,hop=0;
 if(fx){
 const strikes=fx.type==='basic'?[id==='cheonma'?.17:id==='hwaryeong'?.08:.10]:fx.hitAt;
 const heavy=id==='cheonma',fly=id==='hwaryeong',amp=fx.type==='basic'?.64:fx.type==='ultimate'?1.14:1;
 strikes.forEach((t,i)=>{
 const dt=po.age-t,w=heavy?.19:fly?.105:.135;
 if(dt< -w||dt>.21)return;
 const load=Math.sin(Math.PI*C((dt+w)/(w*.78))),drive=Math.pow(1-Math.abs(C((dt+w*.28)/(w*.28+.028))-1),2)*(1-C((dt-.028)/.18))**2;
 recoil+=sz*amp*((heavy?.13:fly?.16:.205)*drive-.047*load);
 lean+=amp*(drive*(heavy?.095:.13)-load*.07);
 hop+=sz*amp*(fly?.135*Math.sin(Math.PI*C((dt+w)/(w+.17))):heavy?(i===strikes.length-1?.13:.058)*load-.02*drive:.035*drive);
 });}
 if(fx&&fx.type==='ultimate'&&window.V80Timeline){const o=V80Timeline.heroPose(id,po.age,sz);recoil+=o.fwd;hop+=o.up;lean+=o.lean;}
 const vx=x+(fx?Math.cos(fx.aim)*recoil:0),vy=y+(fx?Math.sin(fx.aim)*recoil*.55:0)-hop; if(fx&&fx.type==='ultimate'&&window.V80Timeline){const tp=V80Timeline.tipScreen(id,po.frame,vx,vy,sz,f,lean,bob);window.V80HeroTip={x:tp[0],y:tp[1],frame:po.frame,face:f,time:G.time};} actor(ctx,id,po.frame,vx,vy,sz,f,1,lean,bob); G.v72HeroVisual={time:G.time,frame:po.frame,x:vx,y:vy,sz,face:f,lean,bob};
 drawCount++;
};
// Actual combat timer, aim and attack animation linked to starting-weapon cadence.
const oldFire=window.fireWeapons;
window.fireWeapons=function(dt){const g=G;if(!g?.hero)return oldFire.apply(this,arguments);const old=g.timers[g.hero.start]||0,a=angleTo(g.player,840);const r=oldFire.apply(this,arguments);
 if(g===G&&(g.timers[g.hero.start]||0)>old+.08){const st=state(g);if(!st.pose||st.pose.type==='basic'||g.time-st.pose.time>=st.pose.life)create(g,'basic',a);}return r;};
function hitWave(g,f,i){
 const p=g.player,id=f.id,st=g.stats,c=palette[id][2],ult=f.type==='ultimate',d=g.v2;
 let base=ult?(32+g.level*6)*V2ULTS[id][3]*(1+(d?.rank||0)*.055+(d?.master||0)*.02):28+g.level*4;
 if(f.uniqK)base*=f.uniqK; /* V13.2 전용 무공 레벨 위력 */
 if(ult&&window.V14RPG&&window.V14RPG.ultK)base*=window.V14RPG.ultK(f); /* V14.2 4차 최종 전직 궁극기 +25% */
 const A=(ult?V2ULTS[id][2]:id==='mukya'?235:id==='cheonma'?205:185)*f.scale*(f.hitK||1);
 const VG=(!ult&&window.V133Tight&&window.V133Tight.hitFor)?window.V133Tight.hitFor(f,i):null; /* V13.3 개별 타격 히트박스(무기 끝 밀착·시각 동기) */
 const a=f.aim,ca=Math.cos(a),sa=Math.sin(a);
 const VP=(ult&&window.V80Timeline)?V80Timeline.hitParams(f,i):null;
 const priority=VP?VP.prio:(VG?VG.prio:(ult?[.57,.63,.92]:id==='hwaryeong'?[.64,.60,.76]:[.80,1.05])[i]||.8);
 const cx=VP?VP.cx:(VG?VG.cx:f.x), cy=VP?VP.cy:(VG?VG.cy:f.y);
 const victims=[];
 for(const e of g.enemies){ if(e.hp<=0||e.spawnT>0)continue; let inside=false;
 if(VP){ inside=VP.test(e); }
 else if(VG){ inside=VG.test(e); }
 else { const dx=e.x-f.x,dy=e.y-f.y,l=Math.hypot(dx,dy),front=dx*ca+dy*sa,cross=Math.abs(dx*sa-dy*ca);
 if(id==='mugmyeong')inside=ult?(l<=A*(.66+i*.14)+e.r):(front>=-16&&front<=A*(.95+i*.08)+e.r&&cross<(44+i*8)*f.scale+e.r);
 else if(id==='mukya')inside=front>=-40&&front<=A*(1.13+i*.14)+e.r&&cross<(38+i*13)*f.scale+e.r;
 else if(id==='cheonma')inside=l<A*(.72+i*.24)+e.r&&front>=-A*.42;
 else {const aa=a+(i-1)*.76,dot=dx*Math.cos(aa)+dy*Math.sin(aa);inside=l<A*(.78+i*.18)+e.r&&(i===2||dot>=-l*.25);} }
 if(inside)victims.push(e);}
 victims.sort((x,y)=>Math.hypot(x.x-cx,x.y-cy)-Math.hypot(y.x-cx,y.y-cy));
 let hits=0,totalDamage=0,hitX=0,hitY=0;
 for(const e of victims.slice(0,ult?90:40)){if(e.hp<=0)continue;
 const dx0=e.x-f.x,dy0=e.y-f.y;
 const aa=VP?(VP.ka!==undefined?VP.ka:Math.atan2(e.y-cy,e.x-cx)):(VG?Math.atan2(e.y-cy,e.x-cx):Math.atan2(dy0,dx0));
 const kb=VP?VP.kb:(VG?VG.kb:(id==='cheonma'?220:id==='mukya'?160:105));
 if(e.boss)addBreak(e,VP?VP.brk:(VG?VG.brk:(id==='cheonma'?8:id==='mukya'?7:3)));
 if(VP){ if(VP.slow)e.slowT=Math.max(e.slowT||0,VP.slow); }
 else if(VG){ if(VG.slow)e.slowT=Math.max(e.slowT||0,VG.slow); }
 else if(id==='mukya')e.slowT=Math.max(e.slowT||0,.65);
 if(VP&&!e.boss&&VP.push){ const pa=VP.ka!==undefined?VP.ka:(VP.test&&id==='mukya'?Math.atan2(e.y-f.y,e.x-f.x):aa); e.kbx+=Math.cos(pa)*VP.push; e.kby+=Math.sin(pa)*VP.push; }
 const _v12raw=(e.boss&&window.V120Ult)?V120Ult.bossRaw(g,f,e,base*priority):base*priority;
 const before=g.texts.length,hpBefore=e.hp;g.v71Silent=true;try{damageEnemy(e,_v12raw,aa,kb,c)}finally{g.v71Silent=false;}
 if(e.boss&&window.V120Ult){ e.hp=V120Ult.bossCap(g,f,e,hpBefore,e.hp); }
 hits++;
 const dealt=Math.max(0,hpBefore-Math.max(0,e.hp));totalDamage+=dealt;hitX+=e.x;hitY+=e.y;
 if(VP){ e.flash=f.id==='cheonma'?(VP.flash||.02):f.id==='hwaryeong'?(VP.flash||.03):(VP.flash||.01); e.v80Hit={t:g.time,a:aa,p:VP.hitPow||1,i}; }
 else if(VG){ e.flash=Math.max(e.flash||0,VG.flash||.02); }
 if(window.V71FX){V71FX.impact(g,f,e,i,dealt);g.texts=g.texts.filter((z,k)=>k<before||!/^[0-9]+!?$/.test(String(z.str)));}
 else if(hits>5&&!e.boss){g.texts=g.texts.filter((z,k)=>k<before||!/^\d+$/.test(String(z.str)));}
 }
 if(id==='hwaryeong'&&hits>0&&!ult)p.hp=Math.min(st.maxHp,p.hp+Math.min(st.maxHp*.035,hits*.48));
 if(ult&&id==='hwaryeong'&&hits>0&&i===3)p.hp=Math.min(st.maxHp,p.hp+st.maxHp*.06);
 state(g).impactCount+=hits;
 if(window.V71FX)V71FX.wave(g,f,i,hits,Math.round(totalDamage),hits?hitX/hits:cx,hits?hitY/hits:cy);
 if(typeof V3Settings==='undefined'||V3Settings.shake)g.cam.shake=Math.max(g.cam.shake,ult?(window.V80Timeline?V80Timeline.shake(id,i):5):id==='cheonma'?4.2:2.2);
 if(typeof V3Settings==='undefined'||V3Settings.hitstop)g.hitStop=Math.max(g.hitStop||0,ult?(window.V80Timeline?V80Timeline.hitstop(id,i):.05):.024);
 if(!window.V71FX)try{id==='cheonma'?AudioSys.boom():AudioSys.shoot();}catch(e){}
 if(ult&&i===3&&id==='hwaryeong')p.speedBurstT=Math.max(p.speedBurstT,2.3);
}
window.hitWave=hitWave; /* V13.3 — 순차 타격(에코 포함)을 엔진에서 직접 호출 */

function castSkill(){if(screen!=='playing'||!G?.v2||G.winT>0)return false;const s=state(G),p=G.player,id=G.hero.id,def=V70_STORY[id];if(s.cooldown>0||s.pose?.type==='ultimate'&&G.time-s.pose.time<s.pose.life)return false;
 s.cooldown=def.cooldown;create(G,'skill',angleTo(p,650));
 if(id==='cheonma')p.shield=Math.max(p.shield,G.stats.maxHp*.075);
 if(id==='hwaryeong')p.speedBurstT=Math.max(p.speedBurstT,1.5);
 if(id==='mukya')p.hurtCd=Math.max(p.hurtCd,.32);
 p.castT=.55;try{AudioSys.tone(270,.12,'triangle',.10,490,true)}catch(e){}return true;}
window.v2Cast=function(){
 if(screen!=='playing'||!G?.v2||G.v2.charge<100||G.winT>0)return;const g=G,p=g.player,d=g.v2,id=g.hero.id,def=V70_STORY[id];
 const f=create(g,'ultimate',angleTo(p,850));if(window.V71FX)g.texts=g.texts.filter(z=>!/^[0-9]+!?$/.test(String(z.str)));d.charge=0;d.castT=f.life;p.castT=1.2;p.hurtCd=Math.max(p.hurtCd,1.15);g.ultUsed=(g.ultUsed||0)+1;
 if(d.rank>=3){clearEnemyBullets(g.hero.accent);p.shield=Math.max(p.shield,g.stats.maxHp*.08)}
 if(d.rank>=8){p.hp=Math.min(g.stats.maxHp,p.hp+g.stats.maxHp*.12);d.charge=12}
 if(id==='cheonma')p.shield=Math.max(p.shield,g.stats.maxHp*.11);
 if(id==='hwaryeong')p.speedBurstT=Math.max(p.speedBurstT,1.8);
 try{AudioSys.roarSfx();AudioSys.gong?.()}catch(e){}
 window.dispatchEvent(new CustomEvent('v55ultimate',{detail:{id}}));
 return true;
};
const oldUpdate=window.update;
window.update=function(dt){const g=G,r=oldUpdate.apply(this,arguments);if(!g||g!==G||screen!=='playing')return r;const s=state(g);s.cooldown=Math.max(0,s.cooldown-dt);
 for(const f of s.events){const age=g.time-f.time;if(f.type!=="basic"&&f.next===0&&age<(f.hitAt[0]||0)){f.x=g.player.x;f.y=g.player.y;}while(f.next<f.hitAt.length&&age>=f.hitAt[f.next]){hitWave(g,f,f.next++);if(screen!=='playing')break;}}
 s.events=s.events.filter(f=>g.time-f.time<f.life);return r;};
// Perspective brush strokes. Open moving ribbons, nested luminous cores, tapered bristles, sparks.
function point(x,y,A,u,v,z=0){return [x+Math.cos(A)*u-Math.sin(A)*v*.80,y+Math.sin(A)*u+Math.cos(A)*v*.64-z];}
function ink(c,pts,col,w,alpha){if(pts.length<2||alpha<=.005)return;c.save();c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=C(alpha);c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<pts.length-1;j++){const p=pts[j],n=pts[j+1];c.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2)}c.lineTo(...pts.at(-1));c.stroke();c.restore();}
function ribbon(c,pts,p,w,a,seed){
 if(pts.length<2||a<=0)return;
 ink(c,pts,p[0],w*2.2,a*.43);ink(c,pts,p[1],w*1.3,a*.65);ink(c,pts,p[2],w*.47,a*.96);ink(c,pts,p[3],Math.max(.65,w*.11),a*.95);
 for(let j=0;j<3;j++){const ps=pts.map((pt,i)=>[pt[0]+Math.sin(i*.31+j+seed)*w*(.3+j*.24),pt[1]+Math.cos(i*.28+j)*w*(.32+j*.3)]);ink(c,ps,p[j%2+1],Math.max(.65,w*.06),a*.66);}
}
function sweep(c,x,y,r,A,q,p,alpha,flip=1,vertical=0,seed=0){
 const tail=C(q*1.52-.52),head=C(q*1.52);if(head<=tail)return;
 const pts=[];for(let k=0;k<=24;k++){let v=tail+(head-tail)*k/24,ang=flip*(-1.72+v*3.10),rad=r*(.78+.22*Math.sin(v*Math.PI));pts.push(point(x,y,A,Math.cos(ang)*rad,Math.sin(ang)*rad,vertical*(Math.sin(v*Math.PI)*.8+.24)));}
 ribbon(c,pts,p,Math.max(2,r*.092),alpha,seed);
 for(let j=0;j<7;j++){let u=tail+(head-tail)*rand(j+seed)*.96,ang=flip*(-1.72+u*3.10),rr=r*(.83+rand(j+6)*.24),pt=point(x,y,A,Math.cos(ang)*rr,Math.sin(ang)*rr,vertical*.2);const v=ang+A+flip*.42;ink(c,[pt,[pt[0]+Math.cos(v)*r*.11,pt[1]+Math.sin(v)*r*.09-7]],p[j%3+1],1,alpha*.72);}
}
function spear(c,x,y,A,r,q,p,a,seed,dragon=false){
 const head=ease(q),tail=Math.max(0,head-.57-(dragon?.22:0)),N=26;
 for(let k=0;k<(dragon?7:4);k++){const pts=[];for(let j=0;j<=N;j++){const t=tail+(head-tail)*j/N,u=r*t,v=(k-(dragon?3:1.5))*r*.043+Math.sin(t*10+q*3+k*.42)*r*(dragon?.10:.026)*(1-t*.45),z=dragon?Math.max(0,Math.sin(t*Math.PI))*r*.16:0;pts.push(point(x,y,A,u,v,z));}
 ribbon(c,pts,p,Math.max(1.7,r*(dragon?.045:.028)*(k===Math.floor((dragon?7:4)/2)?1:.52)),a*(k%2?.67:.88),seed+k);}
 if(dragon&&head>.32){
 const t=head,rh=r*.14,now=point(x,y,A,r*t,Math.sin(t*10+q*3)*r*.07,r*.10);
 // stylized dragon jaws, swept horns and mane sketched with asymmetrical open ink strokes.
 const sketch=[[[.15,-.16],[-.30,-.48],[-.70,-.34],[-1.10,-.82]],[[.2,-.14],[.68,-.49],[1,-.30],[.67,-.07],[1,.06]],[[1,.06],[.54,.36],[-.05,.28],[-.45,.56]],[[.25,-.32],[-.16,-.80],[-.08,-1.23],[-.63,-.92]],[[.03,.0],[-.32,.10],[-.69,.56],[-1.03,.31]],[[.54,.16],[.28,.65],[.03,.89]],[[-.1,-.23],[-.61,-.11],[-1.22,-.08]]];
 for(let j=0;j<sketch.length;j++){const pts=sketch[j].map(([u,v])=>point(now[0],now[1],A,u*rh,v*rh,0));ribbon(c,pts,p,Math.max(1.6,r*.010),a*.92,seed+j);}
 }
}
function descending(c,x,y,A,r,q,p,a,seed){
 // Massive descending blade: perspective length from sky to ground, visibly advances and fractures on contact.
 let u=r*.48;const ground=point(x,y,A,u,0,0),drop=ease(C(q/.53)),z=r*(1.05-.96*drop),tip=[ground[0],ground[1]-z];
 const top=[tip[0]-Math.cos(A)*r*.28,tip[1]-r*.57];
 const blade=[top,[top[0]+r*.085,top[1]+r*.18],[tip[0]+r*.04,tip[1]-r*.1],tip];
 ribbon(c,blade,p,r*.045,a,seed);for(let i=0;i<4;i++){const off=(i-1.5)*r*.05;ink(c,[[top[0]+off,top[1]+r*.16],[tip[0]+off,tip[1]-r*.08]],p[2],Math.max(1,r*.009),a*.62);}
 if(q>.60){let k=(q-.6)/.4;for(let j=0;j<9;j++){const ang=A+(rand(j+seed)-.5)*4,rr=r*(.2+rand(j+22)*.56)*ease(k),ps=[ground,[ground[0]+Math.cos(ang)*rr*.28,ground[1]+Math.sin(ang)*rr*.17-rr*.05],[ground[0]+Math.cos(ang+.12)*rr*.57,ground[1]+Math.sin(ang+.12)*rr*.35],[ground[0]+Math.cos(ang)*rr,ground[1]+Math.sin(ang)*rr*.60]];ribbon(c,ps,p,r*.015*(1-k*.48),a*(1-k*.55),seed+j);}}
}
function petals(c,x,y,r,A,q,p,a,seed,count){
 for(let j=0;j<count;j++){const direction=A+(rand(j+seed)-.5)*T,dd=r*(.14+rand(j+28)*.82)*ease(q),z=r*(.1+rand(j+41)*.28)*Math.sin(Math.PI*q),P=point(x,y,direction,dd,0,z);let b=direction+q*7+rand(j+42),L=3+r*(.020+rand(j+83)*.022);
 // petal with a curved midrib, not a geometric particle.
 c.save();c.translate(P[0],P[1]);c.rotate(b);c.globalAlpha=a*(.46+rand(j+18)*.51);c.fillStyle=p[j%2+2];c.beginPath();c.moveTo(-L*.84,0);c.bezierCurveTo(-L*.56,-L*.75,L*.59,-L*.49,L,0);c.bezierCurveTo(L*.25,L*.51,-L*.56,L*.44,-L*.84,0);c.fill();c.strokeStyle=p[1];c.lineWidth=.65;c.beginPath();c.moveTo(-L*.65,0);c.quadraticCurveTo(0,-L*.16,L*.74,0);c.stroke();c.restore();
 }
}
const dragonHead=new Image();dragonHead.src='assets/v70/fx/dragonhead.webp';
const manifestations={};for(const h of HEROES){const im=new Image();im.src='assets/v70/fx/'+h.id+'.webp';manifestations[h.id]=im;}
function weaponTrace(c,id,x,y,ang,size,alpha,depth=1){const im=manifestations[id];if(!im?.complete||!im.naturalWidth||alpha<=.02)return;c.save();c.translate(x,y);c.rotate(ang);c.scale(1,depth);c.globalAlpha=alpha;c.imageSmoothingEnabled=true;c.drawImage(im,-size*.5,-size*.5,size,size);c.restore();}
function showFx(c,f,age,x,y,r,quality=0){
 const {id,type,aim,seed}=f,p=palette[id],duration=durations[id][type],ult=type==='ultimate',skill=type==='skill';
 if(age<0||age>=duration)return;const hits=type==='basic'?[id==='cheonma'?.16:id==='mukya'?.10:.06]:schedule[id][type];
 c.save();c.globalCompositeOperation='source-over';
 // charge fibres originate from the weapon grip, gather toward its eventual direction.
 const first=hits[0];if(age<first&&(ult||skill)){const q=C(age/first);
 for(let j=0;j<(quality===2?6:13);j++){const an=aim+(rand(j+seed)-.5)*4.2,rr=r*(.55+rand(j+24)*.35)*(1-q*.88),pt=point(x,y,an,rr,0,r*.18*rand(j+16));ribbon(c,[pt,point(x,y,an,rr*.52,r*.035,-2),point(x,y,aim,6,0,4)],p,1.1+q*1.5,.36+q*.48,seed+j);}
 }
 for(let i=0;i<hits.length;i++){const lead=type==="basic"?.045:ult?.21:.10,local=age-hits[i]+lead,life=ult?(id==='cheonma'?.80:.70):skill?.45:.32;if(local<-.04||local>life)continue;
 const q=C((local+.04)/life),alpha=Math.min(1,(q+.04)*5)*Math.pow(1-q,.62),rr=r*(ult?(id==='mukya'?1.45+i*.13:1.05+i*.18):skill?1.02+i*.12:.76);
 if(id==='mukya'){const ar=aim+(f.combo&&type==='basic'?.06:0)+(ult?(i-1)*.10:0);spear(c,x,y,ar,rr,q,p,alpha,seed+i*41,ult);
 if(ult&&i===2)spear(c,x,y,ar,rr*1.2,q,p,alpha*.64,seed+60,true);}
 if(id==='cheonma'){if((ult&&i===2)||(skill&&i===0))descending(c,x,y,aim,rr,q,p,alpha,seed+i*28);else{sweep(c,x,y,rr,aim,q,p,alpha,i%2?-1:1,i===1?rr*.31:rr*.12,seed+i);if(ult)sweep(c,x,y,rr*.86,aim-.26,q,p,alpha*.50,i%2?-1:1,rr*.32,seed+i+6);}}
 if(id==='hwaryeong'){sweep(c,x,y,rr,aim+(i-1)*.64,q,p,alpha,i%2?-1:1,rr*.22,seed+i);if(ult||skill){sweep(c,x,y,rr*.82,aim+(i-1)*.64+.62,q,p,alpha*.62,-1,rr*.12,seed+i+8);petals(c,x,y,rr,aim,q,p,alpha,seed+i*19,quality===2?12:ult?38:22);}}
 // Weapon manifestations travel the same world-space vector, rotate with the cut and
 // shrink with depth. These are moving pieces, never a full-screen static skill image.
 if(ult||skill){
   if(id==='mukya'){const head=ease(q),spot=point(x,y,aim,rr*head,0,rr*.08*Math.sin(q*Math.PI));weaponTrace(c,id,spot[0],spot[1],aim,rr*.65,alpha*.90,.76);
   if(ult&&dragonHead.complete&&dragonHead.naturalWidth){const size=rr*(.48+.23*head),dp=point(x,y,aim,rr*head-rr*.13,0,rr*.12);c.save();c.translate(dp[0],dp[1]);c.rotate(aim);c.globalAlpha=alpha*.86;c.imageSmoothingEnabled=true;c.drawImage(dragonHead,-size*.52,-size*.43,size,size*.92);c.restore();}}
   else if(id==='cheonma'){const down=(ult&&i===2)||(skill&&i===0);if(down){const spot=point(x,y,aim,rr*.43,0,rr*(1-ease(C(q/.53))));weaponTrace(c,id,spot[0],spot[1],Math.PI*.43+aim*.12,rr*.78,alpha*.86,1);}else{const a=aim+(i%2?-1:1)*(-1.6+q*3),spot=point(x,y,a,rr*.71,0,rr*.11);weaponTrace(c,id,spot[0],spot[1],a+1.2,rr*.73,alpha*.74,.88);}}
   else{for(let j=0;j<3;j++){const a=aim+(i-1)*.53+(j-1)*.46,spot=point(x,y,a,rr*(.3+ease(q)*.55),0,rr*(.12+j*.035)*Math.sin(q*Math.PI));weaponTrace(c,id,spot[0],spot[1],a,rr*.41,alpha*.72,.8);}}
 }
 // Fine outward spark trajectories, synced to strike.
 for(let j=0;j<(quality===2?5:13);j++){const b=aim+(rand(j+seed+i)-.5)*(id==='mukya'?.75:3.2),l=rr*(.23+rand(j+51)*.70)*ease(q),v=point(x,y,b,l,0,rand(j+17)*rr*.13*Math.sin(q*Math.PI)),w=point(x,y,b,Math.max(0,l-rr*.08),0,0);ink(c,[w,v],j%3===0?p[3]:p[2],j%3===0?1.8:.8,alpha*.82);}
 }
 c.restore();
}
const oldCombat=V52Ink.combat;
V52Ink.combat=function(){if(!window.V71FX||!G?.v70?.events?.some(f=>f.type==='ultimate'&&G.time-f.time<f.life))oldCombat.apply(this,arguments);if(!G?.v70)return;if(window.V71FX){V71FX.front(ctx,G);return;}const st=state(G);
 const ult=st.events.find(f=>f.type==='ultimate'&&G.time-f.time<f.life);
 if(ult){const age=G.time-ult.time,q=Math.sin(Math.PI*C(age/ult.life));ctx.save();const gx=SX(ult.x),gy=SY(ult.y),shade=ctx.createRadialGradient(gx,gy,Math.min(W,H)*.16,gx,gy,Math.max(W,H)*.56);shade.addColorStop(0,'#03050b00');shade.addColorStop(1,'rgba(5,5,13,'+(.48*q)+')');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);ctx.restore();}
 for(const f of st.events){const age=G.time-f.time;if(age<f.life){const x=SX(f.x),y=SY(f.y-12),r=SZ((f.type==='ultimate'?V2ULTS[f.id][2]:f.type==='skill'?180:100)*f.scale);showFx(ctx,f,age,x,y,r,QUALITY.level);fxCount++;}}
};
V52Ink.preview=function(c,w,h,id,age,mode){const f={id,type:mode,aim:-.15,seed:7,combo:1};const r=Math.min(w*.31,h*.63)*(mode==='ultimate'?1:mode==='skill'?.82:.68);showFx(c,f,age,w*.40,h*.62,r,0);};
// Legacy technique modal now demonstrates the identical live renderer and all real frames.
function demo(){
 const h=HEROES[selectedHero],story=V70_STORY[h.id];let overlay=$id('v70demo');if(!overlay){overlay=document.createElement('div');overlay.id='v70demo';overlay.className='v70modal';overlay.innerHTML='<section class="v70demopanel" role="dialog" aria-modal="true"><header><div><small>무공 시연</small><b></b></div><button data-close>닫기</button></header><nav><button data-mode="basic">기본 공격</button><button data-mode="skill">고유 무공</button><button data-mode="ultimate">궁극기</button></nav><div class="v70canvaswrap"><canvas></canvas></div><footer><span></span><button data-replay>다시 시전</button></footer></section>';document.body.append(overlay);}
 let raf=0,mode='ultimate',start=performance.now(),prior=document.activeElement;overlay.hidden=false;
 const cv=overlay.querySelector('canvas'),c=cv.getContext('2d'),title=overlay.querySelector('header b'),description=overlay.querySelector('footer span');
 function play(m){mode=m;start=performance.now();title.textContent=h.name+' · '+(m==='ultimate'?V2ULTS[h.id][0]:m==='skill'?story.act:WEAPONS[h.start].name);description.textContent=m==='ultimate'?story.ult:m==='skill'?story.skill:story.basic;overlay.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));}
 function end(){cancelAnimationFrame(raf);overlay.hidden=true;document.removeEventListener('keydown',key);prior?.focus()}
 function key(e){if(e.key==='Escape')end()}
 overlay.querySelector('[data-close]').onclick=end;overlay.onclick=e=>{if(e.target===overlay)end()};document.addEventListener('keydown',key);overlay.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>play(b.dataset.mode));overlay.querySelector('[data-replay]').onclick=()=>play(mode);
 function tick(now){if(overlay.hidden)return;raf=requestAnimationFrame(tick);const w=cv.clientWidth,hg=cv.clientHeight;if(!w||!hg)return;if(cv.width!==w||cv.height!==hg){cv.width=w;cv.height=hg}
 const grad=c.createLinearGradient(0,0,0,hg);grad.addColorStop(0,'#0c1423');grad.addColorStop(.65,'#25232c');grad.addColorStop(1,'#0b1018');c.fillStyle=grad;c.fillRect(0,0,w,hg);
 c.save();c.strokeStyle='#a39f8730';c.lineWidth=.8;for(let i=0;i<9;i++){let y=hg*.69+i*i*1.8;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.restore();
 const age=((now-start)/1000)%(durations[h.id][mode]+.63),size=Math.min(hg*.61,w*.28),idx=age<durations[h.id][mode]?phasePose(h.id,mode,age,1):0;
 actor(c,h.id,idx,w*.37,hg*.81,size,1,1);V52Ink.preview(c,w,hg,h.id,age,mode);
 }play(mode);raf=requestAnimationFrame(tick);overlay.querySelector('[data-close]').focus();
}
window.v54ShowTechnique=demo;
// Story and combat information overlay. Shared world reveals, individual chapters.
function story(){const h=HEROES[selectedHero],d=V70_STORY[h.id];let o=$id('v70story');if(!o){o=document.createElement('div');o.id='v70story';o.className='v70modal';document.body.append(o);}
 o.innerHTML='<section role="dialog" aria-modal="true" class="v70storypanel" style="--acc:'+h.accent+'"><div class="v70storyart"><img src="assets/showcase/'+h.id+'.webp" alt="'+h.name+'"></div><article><header><div><small>백야의 밀서 · '+h.sect+'</small><h2>'+h.name+' <span>'+d.title+'</span></h2></div><button data-close>닫기</button></header><p class="v70quote">“'+d.quote+'”</p><p>'+d.intro+'</p><p class="v70look">'+d.age+'세 · '+d.appearance+'</p><div class="v70chapters">'+d.chapters.map(([t,b])=>'<details><summary>'+t+'</summary><p>'+b+'</p></details>').join('')+'</div><h3>전투 스타일</h3><div class="v70storyskills"><div><b>일반 공격</b><p>'+d.basic+'</p></div><div><b>고유 무공 · '+d.cooldown+'초</b><p>'+d.skill+'</p></div><div><b>궁극기</b><p>'+d.ult+'</p></div></div><button data-demo>무공 시연</button></article></section>';
 let prior=document.activeElement;o.hidden=false;const close=()=>{o.hidden=true;document.removeEventListener('keydown',key);prior?.focus()},key=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',key);o.querySelector('[data-close]').onclick=close;o.querySelector('[data-demo]').onclick=()=>{close();demo()};o.onclick=e=>{if(e.target===o)close()};o.querySelector('[data-close]').focus();}
const prevDetail=window.buildDetail;
window.buildDetail=function(){const r=prevDetail.apply(this,arguments);installStory();return r;};
function fixRoster(){
 const box=$id('herocards');if(box){for(const [k,v] of Object.entries({'display':'grid','grid-template-columns':'repeat(3,minmax(0,1fr))','grid-template-rows':'minmax(0,1fr)','grid-auto-rows':'1fr','align-content':'stretch','align-items':'stretch','gap':'6px'}))box.style.setProperty(k,v,'important');
 for(const c of box.querySelectorAll('.v53card')){for(const [k,v] of Object.entries({'width':'100%','height':'100%','max-width':'none','max-height':'none','min-width':'0','min-height':'0','aspect-ratio':'auto'}))c.style.setProperty(k,v,'important');}}
 const filter=$id('herofilter');if(filter){if(!filter.querySelector('.v70rosterhead')){filter.innerHTML='<span class="v70rosterhead">출전 협객 <b>03</b></span><span class="v70rosterhint">카드를 터치하면 인게임 모습이 펼쳐집니다</span>';}heroFilter='all';for(const c of box?.querySelectorAll('.herocard')||[])c.classList.remove('hidden');}
}
const oldCards=window.buildHeroCards;window.buildHeroCards=function(){const r=oldCards.apply(this,arguments);fixRoster();return r};
const oldFilters=window.buildHeroFilter;window.buildHeroFilter=function(){const r=oldFilters.apply(this,arguments);fixRoster();return r};
function installStory(){fixRoster();

 const h=HEROES[selectedHero];if(!h)return;const d=V70_STORY[h.id];
 const info=document.querySelector('#detail .v23detailInfo');if(info&&!info.querySelector('.v70storybtn')){const b=document.createElement('button');b.type='button';b.className='v70storybtn';b.textContent='협객 이야기 · '+d.title;b.onclick=story;info.insertBefore(b,info.firstChild);}
 if(info){const b=info.querySelector('.v70storybtn');if(b)b.textContent='이야기 · '+d.title;const row=info.querySelector('.v70signature');if(!row){const n=document.createElement('div');n.className='v70signature';n.innerHTML='<small>고유 무공 · 자동</small><b>'+d.act+'</b><small>궁극기 · Q</small><b>'+V2ULTS[h.id][0]+'</b>';info.append(n);}}
 const lobby=$id('v60home');if(lobby&&!lobby.querySelector('.v70storybtn')){const left=lobby.querySelector('.v60left'),b=document.createElement('button');b.className='v70storybtn';b.type='button';b.textContent='협객 이야기';b.onclick=story;left?.append(b);}
}
const prevPage=window.v22Page;window.v22Page=function(page){const ret=prevPage.apply(this,arguments);installStory();return ret};
const prevHud=window.updateHud;
window.updateHud=function(){const ret=prevHud.apply(this,arguments);if(G?.hero){const s=state(G),b=$id('v70skill');if(b){b.hidden=screen!=='playing';b.disabled=s.cooldown>0;b.querySelector('b').textContent=V70_STORY[G.hero.id].act;b.querySelector('small').textContent=(window.V102Auto&&V102Auto.badgeText)?V102Auto.badgeText(G):(s.cooldown>0?s.cooldown.toFixed(1)+'초':'자동 · 대기');b.style.setProperty('--acc',G.hero.accent)}}return ret;};
const skillButton=document.createElement('button');skillButton.id='v70skill';skillButton.hidden=true;skillButton.type='button';skillButton.tabIndex=-1;skillButton.innerHTML='<b>무공</b><small>자동 · 대기</small>';skillButton.setAttribute('aria-label','고유 무공 자동 발동 상태');skillButton.classList.add('v102auto');document.body.append(skillButton);/* V10.2 — E 키·클릭 수동 발동 핸들러 제거. 고유 스킬은 사거리 내 적이 있으면 자동 발동(V102Auto)한다. */;
const priorStart=window.startGame;window.startGame=function(){const r=priorStart.apply(this,arguments);if(screen==='playing'&&G?.hero){const d=V70_STORY[G.hero.id],n=selectedStage<=10?0:selectedStage<=30?1:2;if([1,11,31].includes(selectedStage))try{banner(d.chapters[n][0],G.hero.name+' · '+d.title,1900)}catch(e){}}return r;};
const oldEnd=window.endGame;window.endGame=function(){skillButton.hidden=true;return oldEnd.apply(this,arguments)};
const oldNew=window.newGame;window.newGame=function(){const g=oldNew.apply(this,arguments);if(g)state(g);return g};
for(const h of HEROES)V2ULTS[h.id][4]=V70_STORY[h.id].ult;
function label(){const brand=document.querySelector('.v35brand small');if(brand)brand.textContent='V14.2 · 5대 직업 · 4차 전직';const badge=$id('v3titleBadge');if(badge)badge.textContent='환생했더니 무림에 떨어졌다 · V14.2 5대 직업';const cue=$id('v41rosterCue');if(cue)cue.hidden=true;const n=$id('v53hint');if(n)n.remove();installStory();}
label();setTimeout(label,1200);setTimeout(label,2200);setTimeout(label,4000);
// Original painted terrain props: world rendering still uses existing positions, no collision changes.
const props={};for(const n of ['bamboo','maple','pine','pillar','banner','bush','rock','jar','grass','bones','lantern','pond']){const im=new Image();im.src='assets/v70/props/'+n+'.webp';props[n]=im;}
const loaded=n=>props[n]?.complete&&props[n].naturalWidth?props[n]:null,oldProp=window.propSprite,oldSmall=window.smallPropSprite,oldLandmark=window.drawLandmark;
window.propSprite=function(region,v){return loaded(region.prop==='bamboo'?'bamboo':region.prop==='banner'?'banner':region.particle==='snow'?'pine':region.particle==='leaf'?'maple':'pillar')||oldProp.apply(this,arguments)};
window.smallPropSprite=function(region,kind,v){return loaded(kind)||oldSmall.apply(this,arguments)};
window.drawLandmark=function(reg,x,y,scale,t){const im=loaded(reg===0||reg===2?'pond':reg===4?'banner':'pillar');if(!im)return oldLandmark.apply(this,arguments);const size=128*scale;ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(im,x-size*.5,y-size*.64,size,size*.90);ctx.restore()};
window.V70Scenery={lantern(x,y,alpha){const im=loaded('lantern');if(!im)return false;ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.drawImage(im,x-23,y-47,46,54);ctx.restore();return true;}};
// Skip the continuously animated hidden battlefield behind the fully opaque lobby.
const lastRender=window.render;window.render=function(){if(screen==='select')return;return lastRender.apply(this,arguments);};
window.V70Motion={frame:phasePose,image,actor,story,skill:castSkill,diagnostics:()=>({hero:HEROES.map(h=>h.id),spriteReady:Object.values(frames).flat().filter(i=>i.complete&&i.naturalWidth).length,fxCount,drawCount,run:G?.v70?{...G.v70.casts,impactCount:G.v70.impactCount}:null})};
})();
