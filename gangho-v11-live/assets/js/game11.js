/* V7.1 | Original cinematic wuxia action VFX.
   World-space timeline, depth sorting, animated texture fragments, tapered
   brush meshes, lighting and event-driven impacts. Not fullscreen stills. */
(()=>{
'use strict';
const T=Math.PI*2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, out=t=>1-Math.pow(1-clamp(t),3), smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const rnd=n=>{const x=Math.sin(n*73.139+19.27)*43758.5453;return x-Math.floor(x)};
const profiles={
 mukya:{shadow:'#0b091d',dark:'#25133d',mid:'#7651ed',light:'#c4b6ff',white:'#f2eaff',tex:['dragonmist','violetjet','violetburst'],color:'142,104,255',duration:2.10},
 cheonma:{shadow:'#14070d',dark:'#4a1120',mid:'#ef3852',light:'#ffb65b',white:'#fff3bb',tex:['bloodslash','emberpillar','blackflame'],color:'255,78,57',duration:2.35},
 hwaryeong:{shadow:'#35131e',dark:'#862543',mid:'#f05388',light:'#ffb7cf',white:'#fff5df',tex:['petalslash','petalbloom','silkstream'],color:'255,131,180',duration:2.00},
 mugmyeong:{shadow:'#10151a',dark:'#39444e',mid:'#9fb6c6',light:'#d9e9f2',white:'#f5fbff',tex:['dragonmist','violetjet','violetburst'],color:'186,214,230',duration:2.20},
 cheongun:{shadow:'#072028',dark:'#0d4f5c',mid:'#27b0a4',light:'#6ddfd0',white:'#bdeee6',tex:['cheongunwind','cheongunbolt','cheongunburst'],color:'79,224,200',duration:2.20},
 hyeonmu:{shadow:'#261606',dark:'#64430f',mid:'#c8912a',light:'#f0c262',white:'#f2e0ac',tex:['hyeonmuquake','hyeonmushock','hyeonmurock'],color:'255,201,77',duration:2.20}
};
const marks={mukya:{basic:[.10],skill:[.13,.27],ultimate:[.36,.43,.49,.55,.70,.90,1.32]},cheonma:{basic:[.17],skill:[.26,.375,.49,.62],ultimate:[0.40,0.50,0.60,0.70,0.80,0.90,1.00,1.10,1.20,1.30,1.40,1.50,1.60,1.84]},hwaryeong:{basic:[.08],skill:[.12,.235,.35],ultimate:[.34,.50,.66,.82,1.10,1.34]},mugmyeong:{basic:[.10],skill:[.12,.26],ultimate:[.30,.68,1.08]},cheongun:{basic:[.10],skill:[.13,.27,.41],ultimate:[0.40,0.62,0.84,1.06,1.28,1.50,1.86,2.36]},hyeonmu:{basic:[.15],skill:[.15,.30,.45],ultimate:[0.44,0.66,0.88,1.10,1.32,1.54,1.90,2.40]}};
const lives={mukya:{basic:.38,skill:.8,ultimate:3.56},cheonma:{basic:.54,skill:1.05,ultimate:3.66},hwaryeong:{basic:.32,skill:.82,ultimate:3.60},mugmyeong:{basic:.36,skill:.70,ultimate:2.20},cheongun:{basic:.38,skill:.86,ultimate:3.60},hyeonmu:{basic:.46,skill:.92,ultimate:3.60}};
const textures={};for(const n of Object.values(profiles).flatMap(p=>p.tex)){const im=new Image();im.src='assets/v71/'+n+'.webp';textures[n]=im}
const dragon=new Image();dragon.src='assets/v70/fx/dragonhead.webp';
const weapons={};for(const id of Object.keys(profiles)){const im=new Image();im.src='assets/v70/fx/'+id+'.webp';weapons[id]=im}
const stats={frames:0,passes:0,pieces:0,peakPieces:0,impactEvents:0,hitWaves:0};
let budget=0,used=0,quality=0,activeLayer=null,opaqueQueue=[];
const buffers=[document.createElement('canvas'),document.createElement('canvas')], glowCache=new Map();
function beginLayer(target,front){
 const k=[1,.88,.7][quality],cv=buffers[front?1:0],pw=Math.max(1,Math.round(W*k)),ph=Math.max(1,Math.round(H*k));
 if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
 const cc=cv.getContext('2d',{alpha:true});cc.setTransform(1,0,0,1,0,0);cc.clearRect(0,0,pw,ph);cc.setTransform(pw/W,0,0,ph/H,0,0);cc.globalCompositeOperation='source-over';cc.globalAlpha=1;cc.imageSmoothingEnabled=true;activeLayer={target,cc,cv};opaqueQueue=[];return cc;
}
function endLayer(){if(!activeLayer)return;const {target,cv}=activeLayer;activeLayer=null;target.save();target.globalCompositeOperation='screen';target.globalAlpha=1;target.imageSmoothingEnabled=true;target.drawImage(cv,0,0,W,H);target.restore();
 for(const a of opaqueQueue){used=Math.max(0,used-1);tex(target,...a);}opaqueQueue=[];}

function ready(im){return !!(im&&im.complete&&im.naturalWidth>0)}
function begin(q){quality=q;budget=[350,230,132][q]||240;used=0}
function part(){if(used>=budget)return false;used++;return true}
function state(g){return g.v71||(g.v71={impacts:[],waves:[],lastAudio:-100,totals:{basic:0,skill:0,ultimate:0},waveCount:0});}
function point(x,y,A,u,v,z=0){let s=Math.sin(A),c=Math.cos(A);return {x:x+c*u-s*v*.78,y:y+s*u+c*v*.68-z,z};}
function curve(c,pts,col,w,a,comp='source-over'){if(pts.length<2||a<=.006||w<=0)return;c.save();c.globalCompositeOperation=comp;c.globalAlpha=clamp(a);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(pts[0].x,pts[0].y);
 for(let i=1;i<pts.length-1;i++)c.quadraticCurveTo(pts[i].x,pts[i].y,(pts[i].x+pts[i+1].x)/2,(pts[i].y+pts[i+1].y)/2);
 c.lineTo(pts.at(-1).x,pts.at(-1).y);c.stroke();c.restore();
}
function mesh(c,pts,width,p,alpha,seed,core=true){if(pts.length<2||!part()||alpha<.015)return;
 // Irregular tapered painted ribbon, never a closed symbol/telegraph.
 const sides=[[],[]];for(let k=0;k<pts.length;k++){const t=k/(pts.length-1),a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)],len=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len;
 const w=width*(.15+.85*Math.pow(Math.sin(Math.PI*t),.48))*(.68+.24*Math.sin(t*17+seed)+.20*rnd(seed+k));sides[0].push({x:pts[k].x+nx*w,y:pts[k].y+ny*w*.83});sides[1].push({x:pts[k].x-nx*w*.6,y:pts[k].y-ny*w*.65});}
 c.save();c.globalAlpha=alpha*.72;c.fillStyle=p.dark;c.beginPath();c.moveTo(sides[0][0].x,sides[0][0].y);for(const s of sides[0])c.lineTo(s.x,s.y);for(const s of sides[1].reverse())c.lineTo(s.x,s.y);c.closePath();c.fill();c.restore();
 curve(c,pts,p.mid,width*.62,alpha*.37,'screen');
 if(core){curve(c,pts,p.light,width*.17,alpha*.76,'screen');curve(c,pts,p.white,Math.max(.55,width*.045),alpha*.82,'screen');}
 for(let j=0;j<(quality===2?1:3);j++){const a=pts.map((s,i)=>({x:s.x+Math.sin(i*.44+j*2+seed)*width*(.45+j*.16),y:s.y+Math.cos(i*.35+j+seed)*width*(.26+j*.12)}));curve(c,a,j===1?p.light:p.mid,Math.max(.65,width*.065),alpha*(.30+j*.12),'screen')}
}
function tex(c,name,x,y,w,h,rot,alpha,mode='screen',flip=1){const im=typeof name==='string'?textures[name]:name;if(!ready(im)||alpha<.012||!Number.isFinite(x+y+w+h+rot)||w<3||h<3)return;if(activeLayer&&mode==='source-over'&&c===activeLayer.cc){if(part())opaqueQueue.push([name,x,y,w,h,rot,alpha,mode,flip]);return;}if(!part())return;
 // Fragment position, rotation, squash and opacity differ each rendered frame.
 c.save();c.translate(x,y);c.rotate(rot);c.scale(flip,1);const floral=typeof name==='string'&&/petal|silk/.test(name);c.globalCompositeOperation=mode;c.globalAlpha=clamp(alpha*(floral?.66:.82));c.imageSmoothingEnabled=true;c.drawImage(im,-w*.5,-h*.5,w,h);c.restore();
}
function light(c,x,y,r,p,a){if(r<3||a<=0||!part())return;let cv=glowCache.get(p.color);
 if(!cv){cv=document.createElement('canvas');cv.width=cv.height=128;const cc=cv.getContext('2d'),gr=cc.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba('+p.color+',0.56)');gr.addColorStop(.23,'rgba('+p.color+',0.26)');gr.addColorStop(.62,'rgba('+p.color+',0.09)');gr.addColorStop(1,'rgba('+p.color+',0)');cc.fillStyle=gr;cc.fillRect(0,0,128,128);glowCache.set(p.color,cv);}
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=clamp(a);c.drawImage(cv,x-r,y-r,r*2,r*2);c.restore();
}
function jag(c,a,b,p,w,alpha,seed,branches=2){if(alpha<.03||!part())return;const N=quality===2?6:9,pts=[a];const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1;
 for(let k=1;k<N;k++){let f=k/N,o=(rnd(seed+k*3)-.5)*dist*.23*Math.sin(Math.PI*f);pts.push({x:a.x+dx*f-dy/dist*o,y:a.y+dy*f+dx/dist*o})}pts.push(b);curve(c,pts,p.mid,w*3,alpha*.32,'screen');curve(c,pts,p.light,w,alpha*.82,'screen');curve(c,pts,p.white,Math.max(.6,w*.35),alpha*.88,'screen');
 for(let j=0;j<branches&&quality!==2;j++){const mid=pts[Math.min(pts.length-2,2+j*2)],b2={x:mid.x+dx*.21+dy*.18*(j?-1:1),y:mid.y+dy*.21-dx*.19*(j?-1:1)};curve(c,[mid,{x:mix(mid.x,b2.x,.46)+5,y:mix(mid.y,b2.y,.46)-3},b2],p.light,w*.55,alpha*.54,'screen')}
}
function spark(c,x,y,p,a,age,seed,r,count,A,spread=2.8){if(a<.025)return;count=Math.ceil(count*[1,.72,.48][quality]);
 for(let j=0;j<count;j++){if(!part())break;const an=A+(rnd(seed+j*7)-.5)*spread,d=r*(.16+rnd(seed+j*9+13)*.94)*out(age),z=r*(.08+rnd(seed+j*11+19)*.23)*Math.sin(Math.PI*age),s=point(x,y,an,d,0,z),pr=point(x,y,an,Math.max(0,d-r*(.035+rnd(seed+j+42)*.085)),0,z*.86);curve(c,[pr,s],j%4===0?p.white:p.light,j%5===0?2.0:.95,a*(.35+rnd(seed+j+3)*.63),'screen');}
}
function blossom(c,x,y,size,ang,a,p,seed){if(a<.025||!part())return;c.save();c.translate(x,y);c.rotate(ang);c.scale(1,.60+.4*rnd(seed));c.globalAlpha=clamp(a);c.fillStyle=seed%3?p.light:p.white;c.beginPath();c.moveTo(-size,0);c.bezierCurveTo(-size*.65,-size*.82,size*.20,-size*.62,size,0);c.bezierCurveTo(size*.20,size*.40,-size*.68,size*.55,-size,0);c.fill();c.strokeStyle=p.mid;c.lineWidth=.65;c.beginPath();c.moveTo(-size*.75,0);c.quadraticCurveTo(0,-size*.13,size*.7,0);c.stroke();c.restore();}
function floatingPetals(c,x,y,r,A,t,p,a,seed,front){const n=[42,30,20][quality];for(let j=0;j<n;j++){const ang=A+j*2.399+t*2.8+(rnd(seed+j)-.5)*.65,d=r*(.18+rnd(j+65)*.95)*out(t),z=r*(.04+rnd(j+seed+39)*.48)*Math.sin(t*Math.PI*.93);let q=point(x,y,ang,d,0,z);const isFront=Math.sin(ang)>.08;if(isFront!==front)continue;
 blossom(c,q.x,q.y,2.4+rnd(j+seed+8)*r*.038,ang+t*7,a*(.37+rnd(j+21)*.58),p,seed+j);}
}
function slash(c,x,y,A,r,t,p,a,seed,flip=1,z=0,texname=p.tex[0]){const head=clamp(t*1.65),tail=clamp(t*1.65-.75);if(head<=tail)return;let pts=[];
 for(let i=0;i<=20;i++){const v=mix(tail,head,i/20),an=flip*(-1.78+v*3.10),rr=r*(.65+.35*Math.sin(v*Math.PI*.82));pts.push(point(x,y,A,Math.cos(an)*rr,Math.sin(an)*rr,Math.sin(v*Math.PI)*z));}
 const width=r*(.067+.04*Math.sin(t*Math.PI));mesh(c,pts,width,p,a,seed);
 const count=quality===2?2:4;for(let j=0;j<count;j++){const k=Math.min(pts.length-2,Math.floor((.20+j*.22)*(pts.length-1))),a1=pts[Math.max(0,k-1)],a2=pts[k+1],q=pts[k],an=Math.atan2(a2.y-a1.y,a2.x-a1.x);tex(c,texname,q.x,q.y,r*(.69+.12*j),r*.44,an,a*(.58-.06*j),'screen',flip)}
}
function conduit(c,x,y,A,r,t,p,a,seed,wide=false){const head=out(t),tail=Math.max(0,head-(wide?.73:.58)),num=wide?5:3;
 for(let k=0;k<num;k++){const pts=[];for(let i=0;i<=15;i++){const u=mix(tail,head,i/15),v=Math.sin(u*9-t*5+k*.9)*r*(wide?.09:.034)+(k-(num-1)/2)*r*.027;pts.push(point(x,y,A,u*r,v,Math.sin(u*Math.PI)*r*(wide?.16:.04)));}mesh(c,pts,r*(wide?.045:.025)*(k===Math.floor(num/2)?1.4:.62),p,a*(k===Math.floor(num/2)?1:.53),seed+k)}
 const h=point(x,y,A,r*head,0,-1);tex(c,p.tex[1],h.x-r*.13*Math.cos(A),h.y-r*.13*Math.sin(A),r*.81,r*.32,A,a*.86);light(c,h.x,h.y,r*.28,p,a*.65);

}
function dragonBody(c,x,y,A,r,t,p,a,seed,front,plunge=false){const progress=out(t),head=clamp(progress*1.12),tail=Math.max(0,head-.77);if(head<=.06)return;
 const coords=[];for(let j=0;j<=24;j++){let u=mix(tail,head,j/24);const v=Math.sin(u*(plunge?7.6:9.8)-t*4.8)*r*(plunge?.21:.17)*(.65+u*.35),z=plunge?r*(.65*Math.sin(Math.PI*Math.min(1,u*.98))+.48*(1-t)*(1-u)-.18*u*t):r*(.16+.20*Math.sin(u*6-t*2.8));const pitch=Math.sin(A);coords.push(point(x,y,A,u*r*(.99-.09*Math.abs(pitch)),v,z+r*(.12+.21*Math.max(0,pitch)-.11*Math.max(0,-pitch))))}
 const n=quality===2?9:quality===1?13:19;for(let j=0;j<n;j++){const k=Math.floor(j*(coords.length-2)/(n-1)),q=coords[k],next=coords[k+1],an=Math.atan2(next.y-q.y,next.x-q.x),f=j/(n-1),visible=q.z>r*.10;if(visible!==front)continue;
 const size=r*(.28+f*.38),opacity=a*(.25+f*.68);tex(c,p.tex[0],q.x,q.y,size*1.25,size*.68,an,opacity,'screen');}
 if(front){mesh(c,coords,r*.075,p,a*.64,seed);const q=coords.at(-1),prev=coords.at(-3),a1=Math.atan2(q.y-prev.y,q.x-prev.x),sz=r*(.66+.20*Math.sin(t*Math.PI));tex(c,dragon,q.x,q.y,sz,sz*.90,a1,a*.97,'source-over');light(c,q.x,q.y,r*.31,p,a*.75);if(quality<2){jag(c,coords[5],coords[15],p,1.3,a*.7,seed+44,1);jag(c,coords[11],coords[20],p,1.1,a*.62,seed+51,1);}}
}
function fissures(c,x,y,A,r,t,p,a,seed){const num=quality===2?5:9;for(let j=0;j<num;j++){let theta=A+(rnd(seed+j)-.5)*T,rr=r*(.32+rnd(seed+j+17)*.64)*out(t);const pts=[{x,y}];for(let k=1;k<=5;k++){let f=k/5,b=theta+(rnd(seed+j*7+k)-.5)*.28;pts.push(point(x,y,b,rr*f,0,0))}curve(c,pts,p.shadow,3.6,a*.56);curve(c,pts,p.mid,2.4,a*.63,'screen');curve(c,pts,p.light,.85,a*.72,'screen');}
}
function falling(c,x,y,A,r,t,p,a,seed){const down=out(clamp(t/.28)),target=point(x,y,A,r*.38,0,0),tip={x:target.x-r*.21*(1-down),y:target.y-r*1.65*(1-down)};const angle=Math.PI*.49+A*.05,sz=r*(1.08+.15*down);
 tex(c,p.tex[1],tip.x-r*.07,tip.y-r*.36,sz*.87,sz*1.44,-.04,a*.96);tex(c,weapons.cheonma,tip.x,tip.y-r*.31,sz*.72,sz*.72,angle,a*.94,'source-over');
 const pts=[{x:tip.x-r*.15,y:tip.y-r*.9},{x:tip.x-r*.05,y:tip.y-r*.63},{x:tip.x,y:tip.y}];mesh(c,pts,r*.06,p,a,seed);
 if(t>.23){const k=clamp((t-.23)/.77);tex(c,p.tex[0],target.x,target.y,r*(.86+out(k)*.95),r*(.46+out(k)*.47),A,a*.94);fissures(c,target.x,target.y,A,r*.95,k,p,a,seed+42);light(c,target.x,target.y,r*.8,p,a);spark(c,target.x,target.y,p,a,k,seed+45,r,28,A,5.9)}
}
function ageEnvelope(t){return smooth(t*7)*Math.pow(Math.max(0,1-t),.51)}
function charge(c,f,age,x,y,r,front){const p=profiles[f.id],t=marks[f.id][f.type][0];if(f.type==='basic'||age>=t+.13)return;const q=clamp(age/t),k=smooth(q),a=(age<t?(.28+.72*k):1-(age-t)/.13)*.88;if(a<=0)return;
 if(!front){light(c,x,y,r*.99,p,a*.64);tex(c,p.tex[2],x,y+r*.13,r*(.75+.38*k),r*.45,f.aim*.1,a*.52);return}
 for(let j=0;j<(quality===2?7:quality===1?11:17);j++){const an=f.aim+j*2.399+q*1.6,d=r*(.85-rnd(f.seed+j)*.48)*(1-k*.83),z=r*(.08+rnd(j+f.seed+18)*.3)*(1-k*.35),a1=point(x,y,an,d,0,z),b=point(x,y,an-.46,d*.72,0,z*.68),cc=point(x,y,f.aim,d*.11,0,2);
 mesh(c,[a1,b,cc],Math.max(1,r*.012),p,a*.65,f.seed+j);}
 if(f.type==='ultimate'){tex(c,p.tex[1],x,y-r*.06,r*(.55+.25*k),r*.55,f.aim+q*.50,a*.75);light(c,x,y-r*.10,r*.54,p,a*.72);}
}
function guardian(c,f,age,x,y,r,p,a){if(!window.V70Motion||age>.99)return;const phase=window.V70Motion.frame(f.id,'ultimate',age,1),size=r*(1.74+.22*out(age/.55)),alpha=a*.62; // animated spectral body uses the same independent hero pose atlas
 c.save();c.globalCompositeOperation='screen';tex(c,p.tex[2],x,y-r*.46,size*1.48,size*1.12,Math.sin(age*2)*.2,alpha*.85);
 V70Motion.actor(c,'cheonma',phase,x-Math.cos(f.aim)*r*.14,y-r*.04,size,Math.cos(f.aim)>=0?1:-1,alpha,0,-Math.sin(age*3)*r*.05);c.restore();
}
function edge(c,f,age,r){
 const p=profiles[f.id],x=SX(f.x),y=SY(f.y-9),A=f.aim,b=f.type==='basic',u=f.type==='ultimate',l=f.id==='mukya',h=f.id==='hwaryeong';
 marks[f.id][f.type].forEach((m,i)=>{
 const dt=age-m,lead=b?.065:u?.15:.095,t=(dt+lead)/(lead+(b?.114:u?.235:.165));
 if(t<=0||t>=1)return;
 const head=1-(1-t)**3,tail=t*t,fade=Math.sin(Math.PI*Math.pow(t,.7)),sign=i%2?-1:1;
 for(let k=0;k<(b?1:quality===2?2:3);k++){
 const pts=[],R=r*(1-k*.068)*(u?1.14:1),dir=A+(h?(i-1)*.48:0),drop=!l&&!h&&((u&&i===2)||(f.type==='skill'&&!i));
 for(let j=0;j<=18;j++){
 const q=tail+(head-tail)*j/18,theta=sign*(q*3.5-1.87),rise=Math.sin(Math.PI*q);
 pts.push(l?point(x,y,A,R*(.11+q),R*(k-1)*.057*rise,R*(.035+rise*.067)):
 drop?point(x,y,A,R*(.24+q*.22),R*(k-1)*.09*rise,R*(1-q)*1.28):
 point(x,y,dir,R*Math.cos(theta)*(.47+.52*q),R*Math.sin(theta)*.88,R*(h?.34:.21)*rise+R*k*.04));
 }
 const alpha=fade*(k?.48:1);
 curve(c,pts,p.shadow,Math.max(2,R*.026),alpha*.78);
 curve(c,pts,p.mid,Math.max(1.5,R*.018),alpha);
 curve(c,pts.slice(4),p.light,Math.max(1,R*.009),alpha,'screen');
 curve(c,pts.slice(11),p.white,1.05,alpha,'screen');
 }
 });
}
function drawEvent(c,f,age,x,y,r,front){if(age<0||age>=(lives[f.id]?.[f.type]||0))return;const p=profiles[f.id],ult=f.type==='ultimate',skill=f.type==='skill',basic=f.type==='basic',A=f.aim,seed=f.seed||8;const m=marks[f.id][f.type];const span=ult?r*1.14:skill?r*1.08:r*.92;
 if(ult&&!front&&f.id!=='cheongun'&&f.id!=='hyeonmu'){const env=Math.sin(Math.PI*clamp(age/lives[f.id].ultimate));light(c,x,y,r*1.64,p,env*.78);tex(c,p.tex[2],x,y+r*.10,r*1.97,r*.85,Math.sin(age*1.4)*.12,env*.53);if(f.id==='cheonma')guardian(c,f,age,x,y,r,p,env);if(f.id==='hwaryeong')floatingPetals(c,x,y,r*1.2,A,clamp(age/lives[f.id].ultimate),p,env,seed,false);}
 charge(c,f,age,x,y,span,front);
 for(let i=0;i<m.length;i++){const lead=basic?.08:ult?.20:.13,life=basic?.235:ult?(f.id==='cheonma'?.69:.59):.36;const local=age-m[i]+lead;if(local<0||local>life)continue;const t=clamp(local/life),alpha=ageEnvelope(t),rad=span*(1+i*(ult?.095:.10)),key=seed+i*113;
 if(!front){if(!basic&&f.id!=='cheongun'&&f.id!=='hyeonmu'){const spot=point(x,y,A,rad*.35*out(t),0,0);light(c,spot.x,spot.y,rad*.79,p,alpha*.69);tex(c,p.tex[2],spot.x,spot.y+rad*.05,rad*(.92+out(t)*.43),rad*.54,A,alpha*.43);}
 if(ult&&f.id==='mukya'&&i>0)dragonBody(c,x,y,A,rad,t,p,alpha,key,false,i===2);continue}
 if(f.id==='mukya'){let aim=A+(ult?(i-1)*.09:0);if(ult){if(i===0){conduit(c,x,y,aim,rad*1.03,t,p,alpha,key,true);if(quality<2){conduit(c,x,y,aim-.15,rad*.78,t,p,alpha*.42,key+12,false);conduit(c,x,y,aim+.15,rad*.78,t,p,alpha*.42,key+24,false);}}else{dragonBody(c,x,y,aim,rad,t,p,alpha,key,true,i===2);conduit(c,x,y,aim,rad*.97,t,p,alpha*(i===2?.91:.56),key+12,true);if(i===2&&t>.25){const q=point(x,y,aim,rad*.88*out(t),0,0);tex(c,p.tex[2],q.x,q.y,rad*.85,rad*.53,aim,alpha*.65);}}}else conduit(c,x,y,aim,rad,t,p,alpha,key,skill);}
 else if(f.id==='cheonma'){if((ult&&i===2)||(skill&&i===0))falling(c,x,y,A,rad,t,p,alpha,key);else{slash(c,x,y,A,rad,t,p,alpha,key,i%2?-1:1,rad*(ult?.26:.13));if(ult)slash(c,x,y,A-.24,rad*.87,clamp(t*.93+.03),p,alpha*.55,key+22,-1,rad*.45,p.tex[2]);}}
 else if(f.id==='hwaryeong'){const aim=A+(i-1)*.53;slash(c,x,y,aim,rad,t,p,alpha,key,i%2?-1:1,rad*.19);if(!basic){slash(c,x,y,aim+.5,rad*.84,clamp(t*.93+.04),p,alpha*.63,key+17,-1,rad*.37,p.tex[2]);floatingPetals(c,x,y,rad,aim,t,p,alpha,key,true);const q=point(x,y,aim,rad*.60*out(t),0,rad*.17);tex(c,p.tex[1],q.x,q.y,rad*.91,rad*.66,aim+t,alpha*.83);if(ult&&i===2){const lift=out(t),bloom=point(x,y,aim,rad*.32*lift,0,rad*(.12+.28*lift));tex(c,p.tex[1],bloom.x,bloom.y,rad*(.70+lift*.98),rad*(.90+lift*.35),-.22+t*.42,alpha*.73);tex(c,p.tex[2],bloom.x,bloom.y+rad*.25,rad*(1.15+.25*lift),rad*.67,aim-t*.4,alpha*.47);}}}
 spark(c,x,y,p,alpha,t,key+63,rad,basic?8:ult?22:12,A,f.id==='mukya'?1.04:3.3);
 }
}
function impact(g,f,e,i,dmg){const s=state(g);if(s.impacts.length>=48)s.impacts.splice(0,s.impacts.length-47);s.impacts.push({id:f.id,type:f.type,x:e.x,y:e.y-8,time:g.time,i,seed:f.seed*73+i*11+s.impacts.length,aim:f.aim,size:e.boss?1.42:1});s.totals[f.type]++;stats.impactEvents++;}
function sound(g,f,i){try{const q=f.type==='ultimate',h=f.id;const ms=performance.now();if(!AudioSys.gate('v71'+f.type+f.id,65))return;
 if(h==='mukya'){AudioSys.tone(q?110:188,q?.16:.10,'sawtooth',q?.14:.075,38,true);AudioSys.noise(.09,.07,3900,780);}
 else if(h==='cheonma'){AudioSys.tone(q?66:100,q?.24:.14,'triangle',q?.24:.13,22,true);AudioSys.noise(q?.19:.09,q?.18:.09,1300,300);if(q&&i===2)AudioSys.boom();}
 else {AudioSys.tone(560+i*150,.13,'triangle',q?.12:.075,880+i*92,true);AudioSys.noise(.09,.06,5500,1800);}
 }catch(e){}}
function wave(g,f,i,hits,damage,x,y){const s=state(g);s.scars??=[];if(hits&&f.type==="ultimate"&&!window.V80FX){s.scars.push({time:g.time,id:f.id,i,x,y,aim:f.aim,seed:f.seed});if(s.scars.length>3)s.scars.shift()}s.waveCount++;stats.hitWaves++;s.waves.push({id:f.id,type:f.type,time:g.time,x,y,i,hits,damage,aim:f.aim,seed:f.seed});if(s.waves.length>7)s.waves.shift();sound(g,f,i)}
function drawImpact(c,imp,now,x,y,r){const t=(now-imp.time)/(imp.type==='ultimate'?.63:.38);if(t<0||t>1)return;const p=profiles[imp.id],a=Math.min(1,(1-t)*1.6),size=r*imp.size*(.43+out(t)*.85);light(c,x,y,size*.71,p,a*.72);
 tex(c,p.tex[imp.id==='cheonma'?0:2],x,y,size*1.43,size*1.10,imp.aim+(rnd(imp.seed)-.5)*.5,a*.92);
 spark(c,x,y,p,a,t,imp.seed,size,imp.type==='ultimate'?8:5,imp.aim,4.0);if(imp.id==='cheonma'&&imp.type==='ultimate'&&t<.65)fissures(c,x,y,imp.aim,size*.72,t,p,a*.70,imp.seed);
}
function drawWaves(c,s,g){for(const w of s.waves){const t=(g.time-w.time)/.62;if(t<0||t>1||w.hits===0)continue;const p=profiles[w.id],x=Math.max(45,Math.min(W-45,SX(w.x)+(w.i%2?-29:29))),y=Math.max(38,SY(w.y)-38-out(t)*36-w.i%2*14),alpha=Math.min(1,(1-t)*2.4);c.save();c.globalAlpha=alpha;c.font='900 '+Math.round((w.type==='ultimate'?20:15)*(1+.16*Math.sin(Math.PI*t)))+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#060411';c.shadowBlur=5;c.strokeStyle='#100c17';c.lineWidth=5;c.lineJoin='round';const str=w.damage.toLocaleString('ko-KR');c.strokeText(str,x,y);c.fillStyle=w.type==='ultimate'?p.white:p.light;c.fillText(str,x,y);if(w.hits>1){c.font='700 10px system-ui,sans-serif';c.lineWidth=3;c.strokeText(w.hits+' HIT',x,y+17);c.fillStyle=p.light;c.fillText(w.hits+' HIT',x,y+17)}c.restore();}}
function aftermath(c,g,s,front){
 for(const w of s.scars){
 const age=g.time-w.time,t=clamp(age/.68),p=profiles[w.id],x=SX(w.x),y=SY(w.y)+7,r=SZ(w.i===2?168:105),seed=w.seed+173*w.i;
 if(!front&&w.id!=='hwaryeong')fissures(c,x,y,w.aim,r,clamp(age/.22),p,Math.pow(1-age/1.3,1.7),seed);
 if(t>=1)continue;
 const flower=w.id==='hwaryeong',heavy=w.id==='cheonma',a=(1-t)**1.4;
 for(let j=0;j<(quality===2?10:21);j++){
 const k=seed+31*j,A=w.aim+(rnd(k)-.5)*(heavy||flower?T:2.45)+(flower?t*1.65:0);
 if((Math.sin(A)>0)!==front)continue;
 const d=r*(.38+rnd(k+6)*.88),z=r*(.12+rnd(k+4)*(heavy?.85:.48));
 const pos=q=>point(x,y,A,d*out(q),Math.sin(q*5+j)*r*.05,z*4*q*(1-q));
 const b=pos(t),m=pos(Math.max(0,t-.038)),u=pos(Math.max(0,t-.115)),width=(front?2.5:1.25)*(1+rnd(k+2));
 if(flower&&j%3===0)tex(c,p.tex[2],b.x,b.y,width*7,width*3,A+t*5,a*.68);
 curve(c,[u,m,b],p.mid,width*.63,a*.69,'screen');
 curve(c,[m,b],j%3?p.light:p.white,width*.42,a,'screen');
 if(!flower&&j%4===0)curve(c,[m,b],p.shadow,width,a);
 }
 }
}
function events(g,c,front){if(!g?.v70)return;const s=state(g);if(!front)begin(QUALITY.level);else if(!budget)begin(QUALITY.level);
 if(!front&&s.scars?.length){s.scars=s.scars.filter(w=>g.time-w.time<1.3);aftermath(c,g,s,false)}
 const fsAll=g.v70.events.filter(f=>g.time-f.time<f.life);
 const fs=window.V80FX?fsAll.filter(f=>f.type!=='ultimate'):fsAll;
 const ult=window.V80FX?null:fs.findLast(f=>f.type==='ultimate');if(ult&&front){const a=g.time-ult.time,env=Math.sin(Math.PI*clamp(a/ult.life));const gx=SX(ult.x),gy=SY(ult.y);c.save();const grad=c.createRadialGradient(gx,gy,Math.min(W,H)*.10,gx,gy,Math.max(W,H)*.61);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,'rgba(6,5,13,'+(.35*env)+')');c.fillStyle=grad;c.fillRect(0,0,W,H);c.restore();}
 // Reserve the majority of the draw budget for the actual active cast.
 const list=fs.filter(f=>!ult||f.type==='ultimate').sort((a,b)=>a.time-b.time);
 const target=c;if(list.length||front&&s.impacts.length)c=beginLayer(target,front);
 for(const f of list){let r=SZ((f.type==='ultimate'?V2ULTS[f.id][2]:f.type==='skill'?(f.id==='mukya'?235:205):116)*f.scale);r=Math.min(r,Math.min(W,H)*(f.type==='ultimate'?.61:f.type==='skill'?.49:.31));drawEvent(c,f,g.time-f.time,SX(f.x),SY(f.y-9),r,front);}
 if(front){s.impacts=s.impacts.filter(it=>g.time-it.time<.67);const max=[18,12,8][quality];for(const e of s.impacts.slice(-max)){let x=SX(e.x),y=SY(e.y);if(x>-80&&x<W+80&&y>-80&&y<H+80)drawImpact(c,e,g.time,x,y,e.type==='ultimate'?46:32)}
 endLayer();if(s.scars?.length)aftermath(target,g,s,true);for(const f of list){const u=f.type==='ultimate',b=f.type==='basic';edge(target,f,g.time-f.time,Math.min(SZ((u?V2ULTS[f.id][2]:b?116:f.id==='mukya'?235:205)*f.scale),Math.min(W,H)*(u?.61:b?.31:.49)))}s.waves=s.waves.filter(w=>g.time-w.time<.65);drawWaves(target,s,g);stats.frames++;stats.pieces=used;stats.peakPieces=Math.max(stats.peakPieces,used);}
 if(!front)endLayer();stats.passes++;
}
const ground=V52Ink.ground;
V52Ink.ground=function(){ground.apply(this,arguments);if(G?.v70)events(G,ctx,false)};
window.V71FX={impact,wave,front:(c,g)=>events(g,c,true),preview(c,w,h,id,age,type){begin(0);const f={id,type,aim:-.10,seed:13,scale:1};const r=Math.min(w*.31,h*.72)*(type==='ultimate'?1:type==='skill'?.79:.64);drawEvent(c,f,age,w*.37,h*.62,r,false);drawEvent(c,f,age,w*.37,h*.62,r,true);},diagnostics:()=>({...stats,textures:Object.values(textures).filter(ready).length,run:G?.v71?{...G.v71.totals,waves:G.v71.waveCount}:null,quality:QUALITY.level})};
V52Ink.preview=(...a)=>V71FX.preview(...a);
const oldText=window.addText;
window.addText=function(x,y,str,color,size){const active=G?.v70?.events?.some(f=>f.type==='ultimate'&&G.time-f.time<f.life);
 if((G?.v71Silent||active)&&/^[0-9]+!?$/.test(String(str)))return;
 return oldText.apply(this,arguments);
};
// Subtle time-based camera push without changing simulation or input coordinates.
const oldRender=window.render;
window.render=function(){const f=G?.v70?.events?.findLast(e=>e.type==='ultimate'&&G.time-e.time<e.life);
 if(!f||screen!=='playing')return oldRender.apply(this,arguments);
 const z=ZOOM,vw=VW,vh=VH,t=clamp((G.time-f.time)/f.life),age=G.time-f.time,pulse=marks[f.id].ultimate.reduce((v,m,i)=>{const dt=age-m;return v+(dt<0?0:Math.sin(Math.PI*clamp(dt/.25))*Math.exp(-dt*6)*(i===6?.16:i===5?.09:.05))},0),b=1+Math.sin(Math.PI*t)*.102+pulse;
 try{ZOOM=z*b;VW=W/ZOOM;VH=H/ZOOM;return oldRender.apply(this,arguments)}finally{ZOOM=z;VW=vw;VH=vh;}
};

})();
