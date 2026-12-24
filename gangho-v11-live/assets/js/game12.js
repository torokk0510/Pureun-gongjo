/* V7.4: control clarity, bounded frame pacing, cached mirrored terrain,
   live cast feedback and isolated no-reward training realm. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),C=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const roles={mukya:'관통 · 창술',cheonma:'파쇄 · 광역',hwaryeong:'검무 · 회복'};
const images={};
for(const id of ['mukya','cheonma','hwaryeong']){images[id]={};for(const kind of ['skill','ultimate','basic']){const a=new Image();a.src='assets/v72/'+id+'-'+kind+'.webp';images[id][kind]=a;}}
const icon=(id,k)=>'assets/v72/'+id+'-'+k+'.webp';
const txt=(el,s)=>{if(el&&el.textContent!==String(s))el.textContent=String(s)};
const setVar=(e,k,v)=>{if(e&&e.style.getPropertyValue(k)!==String(v))e.style.setProperty(k,String(v))};
const ready=im=>im&&im.complete&&im.naturalWidth>0;
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
// Cache the existing five hand-painted grounds as seamless 2x2 mirrored tiles.
const terrainImages=Array.from({length:5},(_,i)=>{const im=new Image();im.src='assets/v60/ground/ground-'+i+'.webp';return im}),terrainCache={};let terrainDraws=0,terrainBuilds=0;
const oldTerrain=V60Terrain.paint;
V60Terrain.paint=function(idx,c){const im=terrainImages[idx];if(!ready(im)||!window.DOMMatrix)return oldTerrain.apply(this,arguments);
 let rec=terrainCache[idx];
 if(!rec){const cv=document.createElement('canvas'),n=384;cv.width=cv.height=n*2;const cc=cv.getContext('2d',{alpha:false});cc.fillStyle='#141b20';cc.fillRect(0,0,n*2,n*2);cc.imageSmoothingEnabled=true;
 for(let y=0;y<2;y++)for(let x=0;x<2;x++){cc.save();cc.translate(x*n+(x?n:0),y*n+(y?n:0));cc.scale(x?-1:1,y?-1:1);cc.drawImage(im,0,0,n,n);cc.restore()}
 for(let j=0;j<32;j++){
 const x=(j*347+52)%768,y=(j*179+91)%768,r=48+j%6*13;
 for(let a=-768;a<=768;a+=768)for(let b=-768;b<=768;b+=768){
 if(x+a+r<0||x+a-r>768||y+b+r<0||y+b-r>768)continue;
 const v=cc.createRadialGradient(x+a,y+b,0,x+a,y+b,r);
 v.addColorStop(0,j%3?'rgba(3,9,17,.54)':'rgba(112,154,159,.17)');v.addColorStop(1,'transparent');
 cc.fillStyle=v;cc.fillRect(x+a-r,y+b-r,r*2,r*2);
 }}
 cc.fillStyle='rgba(5,9,15,.28)';cc.fillRect(0,0,cv.width,cv.height);const pattern=c.createPattern(cv,'repeat');if(!pattern)return oldTerrain.apply(this,arguments);rec=terrainCache[idx]={cv,n,pattern};terrainBuilds++;}
 try{const scale=548*ZOOM/rec.n,span=rec.cv.width*scale,ox=((W/2-viewX*ZOOM)%span+span)%span,oy=((H/2-viewY*ZOOM)%span+span)%span;
 rec.pattern.setTransform(new DOMMatrix([scale,0,0,scale,ox,oy]));c.save();c.imageSmoothingEnabled=true;c.fillStyle=rec.pattern;c.fillRect(0,0,W,H);c.restore();terrainDraws++;return true;
 }catch(e){return oldTerrain.apply(this,arguments);}
};
// Draw state and cast meter use confirmed hits, not a synthetic animation counter.
const meter=document.createElement('div');meter.id='v72castmeter';meter.hidden=true;meter.innerHTML='<div class="head"><span class="name"></span><span class="hits"></span></div><div class="track"><div class="fill"></div></div><div class="detail"><span class="phase"></span><span class="damage"></span></div>';document.body.append(meter);
const nameEl=meter.querySelector('.name'),hitsEl=meter.querySelector('.hits'),fillEl=meter.querySelector('.fill'),phaseEl=meter.querySelector('.phase'),damageEl=meter.querySelector('.damage');
const oldWave=V71FX.wave;
V71FX.wave=function(g,f,i,hits,damage,x,y){f.v72Damage=(f.v72Damage||0)+damage;f.v72Hits=(f.v72Hits||0)+hits;f.v72Waves=(f.v72Waves||0)+1;f.v72Last=g.time;
 if(g.practice) {g.practice.damage+=damage;g.practice.hits+=hits;g.practice.waves++;}
 return oldWave.apply(this,arguments);
};
const oldCast=window.v2Cast;
window.v2Cast=function(){if(screen!=='playing'||!G?.v2||G.v2.charge<100||G.winT>0)return false;
 const s=G.v70,pose=s?.pose,active=pose&&G.time-pose.time<pose.life;
 if(active&&pose.type==='skill'){G.v72QueuedUlt=true;return false}
 if(active&&pose.type==='ultimate')return false;
 G.v72QueuedUlt=false;return oldCast.apply(this,arguments);
};
// Practice creates the same real battle with stationary high-HP training targets;
// no kill / currency / progression writes are permitted during the practice run.
let practice=null;
const bar=document.createElement('aside');bar.id='v72practiceBar';bar.hidden=true;bar.innerHTML='<b>무공 수련장</b><small>실제 타격 판정 · 보상 없음</small><div class="stats"></div><div class="actions"><button data-reset>재배치</button><button data-exit>나가기</button></div>';document.body.append(bar);
const pStats=bar.querySelector('.stats');
function activePractice(){return !!practice&&!!G?.practice}
function resetTargets(){if(!activePractice())return;const g=G,p=g.player;
 for(const k of ['enemies','ebullets','projs','texts','gems','parts','bolts','rings','rains','slashes','zones','decals','pendingNovas','clones','pulses','pillars','roarQueue','sigQueue'])if(Array.isArray(g[k]))g[k].length=0;
 g.practice.targets=[];g.practice.damage=g.practice.hits=g.practice.waves=0;
 // Arrange targets in a clear east-facing staggered grid; actual weapon ranges still apply.
 const type=Object.keys(ENEMY_TYPES)[0];
 for(let n=0;n<9;n++){spawnEnemy(type,false,null);const e=g.enemies.at(-1);if(!e)continue;e.x=p.x+120+(n%3)*78;e.y=p.y-90+Math.floor(n/3)*82;e.hp=e.maxHp=10000000;e.spawnT=0;e.speed=0;e.kbx=e.kby=0;e.practiceTarget=true;e.practiceX=e.x;e.practiceY=e.y;g.practice.targets.push(e);}
 g.v2.charge=100;g.v70.cooldown=0;g.v70.events=[];g.v70.pose=null;g.v2.castT=0;g.v72QueuedUlt=false;g.hitStop=0;g.cam.shake=0;
 if(g.v71){g.v71.impacts=[];g.v71.waves=[]}
 buildGrid();updateHud();
}
function startPractice(){if(screen!=='select'||practice)return false;const oldStage=selectedStage;
 practice={stage:oldStage,v2:JSON.stringify(v2),best:JSON.stringify(best),cleared:[...clearedStages]};
 try{const o=$('v70demo');if(o&&!o.hidden)o.querySelector('[data-close]')?.click();selectedStage=1;startGame();if(screen!=='playing'||!G?.v2)throw new Error('practice start failed');
 $('banner')?.classList.remove('show');G.practice={damage:0,hits:0,waves:0,targets:[]};G.cfg.duration=3600;G.introT=0;G.winT=-1;G.player.hurtCd=3600;G.v2.castT=0;G.pendingLevels=0;G.gems.length=0;G.enemies.length=0;G.mapZones.length=0;if(Array.isArray(G.v2.loot))G.v2.loot.length=0;if(Array.isArray(G.v3?.drops))G.v3.drops.length=0;
 document.body.classList.add('v72practice');bar.hidden=false;resetTargets();return true;
 }catch(e){console.error('training start',e);if(practice)exitPractice();return false}
}
const oldToSelect=window.toSelect;
function exitPractice(){if(!practice)return false;const snap=practice;practice=null;bar.hidden=true;meter.hidden=true;document.body.classList.remove('v72practice');
 // The training run did not award or save progression; restore the same in-memory profile.
 try{const restored=JSON.parse(snap.v2);for(const k of Object.keys(v2))delete v2[k];Object.assign(v2,restored);Object.assign(best,JSON.parse(snap.best));clearedStages.clear();snap.cleared.forEach(i=>clearedStages.add(i))}catch(e){}
 selectedStage=snap.stage;if(G){G.won=false;G.practice=null;G.v72QueuedUlt=false;}
 oldToSelect();try{v22Page('home')}catch(e){}return true
}
window.toSelect=function(){if(practice)return exitPractice();return oldToSelect.apply(this,arguments)};
const oldSpawner=window.spawner;
window.spawner=function(){if(activePractice())return;return oldSpawner.apply(this,arguments)};
const oldMission=window.checkMission;
window.checkMission=function(){if(activePractice())return;return oldMission.apply(this,arguments)};
const oldSave=window.v2Save;window.v2Save=function(){if(practice)return;return oldSave.apply(this,arguments)};
const oldProgress=window.saveProgress;window.saveProgress=function(){if(practice)return;return oldProgress.apply(this,arguments)};
const oldEnd=window.endGame;
window.endGame=function(){if(practice)return exitPractice();return oldEnd.apply(this,arguments)};
const oldKill=window.killEnemy;window.killEnemy=function(e){if(activePractice()&&e?.practiceTarget){e.hp=e.maxHp;e.dead=false;e.kbx=e.kby=0;return}return oldKill.apply(this,arguments)};
bar.querySelector('[data-reset]').onclick=resetTargets;bar.querySelector('[data-exit]').onclick=exitPractice;
document.addEventListener('click',e=>{if(!practice)return;const b=e.target.closest?.('#quitbtn,#restartbtn,#returnbtn');if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(b.id==='restartbtn'){if(screen==='paused')resumeGame();resetTargets()}else exitPractice()},true);
// Restore training positions and charges after real cast windows, never during a strike.
const oldUpdate=window.update;
window.update=function(dt){const g=G,ret=oldUpdate.apply(this,arguments);if(!g||g!==G||screen!=='playing')return ret;
 let f=g.v70?.pose,active=f&&f.type!=='basic'&&g.time-f.time<f.life;
 if(g.v72QueuedUlt&&!active&&g.v2.charge>=100){g.v72QueuedUlt=false;oldCast();f=g.v70?.pose;active=f&&f.type!=='basic'&&g.time-f.time<f.life;}
 if(activePractice()){
  g.player.hurtCd=Math.max(g.player.hurtCd,100);g.pendingLevels=0;g.gems.length=0;
  for(const e of g.enemies){if(!e.practiceTarget)continue;e.speed=0;e.kbx=e.kby=0;e.x=e.practiceX;e.y=e.practiceY;}
  if(!active){g.v2.charge=100;g.v70.cooldown=0;}
 }
 return ret;
};
// Render the actual moving character pose clearly over the strongest magical glare.
const oldCombat=V52Ink.combat;
V52Ink.combat=function(){const ret=oldCombat.apply(this,arguments),v=G?.v72HeroVisual,f=G?.v70?.pose;
 if(v&&f?.type==='ultimate'&&G.time-f.time<f.life&&v.time===G.time&&V70Motion.actor){
   V70Motion.actor(ctx,G.hero.id,v.frame,v.x,v.y,v.sz,v.face,.97,v.lean,v.bob);
 }
 return ret;
};
// Icon surfaces and cast numbers update only when values change.
let lastHero='',lastHud=0;
const oldHud=window.updateHud;
window.updateHud=function(){const ret=oldHud.apply(this,arguments);if(!G?.hero)return ret;
 const playing=screen==='playing',id=G.hero.id,skill=$('v70skill'),ult=$('v2ult'),s=G.v70;
 if(id!==lastHero){lastHero=id;setVar(skill,'--v72icon','url("'+icon(id,'skill')+'")');setVar(ult,'--v72icon','url("'+icon(id,'ultimate')+'")');setVar(meter,'--v72accent',G.hero.accent)}
 if(!playing||!s){meter.hidden=true;bar.hidden=!activePractice()||!playing;return ret;}
 const f=s.pose,age=f?G.time-f.time:0,casting=f&&f.type!=='basic'&&age<f.life;
 const cd=C(s.cooldown/V70_STORY[id].cooldown);setVar(skill,'--v72cover',cd.toFixed(2));setVar(ult,'--v72cover',(1-C(G.v2.charge/100)).toFixed(2));
 if(skill){txt(skill.querySelector('b'),V70_STORY[id].act);txt(skill.querySelector('small'),(window.V102Auto&&V102Auto.badgeText)?V102Auto.badgeText(G):(s.cooldown>.05?s.cooldown.toFixed(1)+'초':'자동 · 대기'));}
 if(ult){txt($('v2ultlabel'),V2ULTS[id][0]);txt($('v2ulttext'),G.v72QueuedUlt?'연계 대기':G.v2.charge>=100?'Q · 준비':Math.floor(G.v2.charge)+'%');}
 meter.hidden=!casting;
 if(casting){const progress=C(age/f.life),w=f.v72Waves||0,h=f.v72Hits||0;
  txt(nameEl,f.type==='ultimate'?V2ULTS[id][0]:V70_STORY[id].act);txt(hitsEl,h?h+' HIT':'기운 응축');fillEl.style.width=(progress*100).toFixed(0)+'%';
  txt(phaseEl,w?('타격 '+w+'/'+f.hitAt.length):'시전 준비');txt(damageEl,f.v72Damage?'누적 '+f.v72Damage.toLocaleString('ko-KR'):'');
 }
 bar.hidden=!activePractice();
 if(activePractice()){txt($('stagelabel'),'무공 수련 · '+G.hero.name);txt($('timer'),'자유 연습');txt(pStats,'무공 '+G.practice.hits+' HIT · '+G.practice.damage.toLocaleString('ko-KR'));}
 return ret;
};
// Add the actual skill icons to the existing roster only when the selection changes.
function install(){if(screen!=='select')return;const h=HEROES[selectedHero],d=V70_STORY[h?.id];if(!d)return;
 const storyBtn=document.querySelector('#v60home .v70storybtn:not(.v72train)');
 if(storyBtn&&!storyBtn.closest('.v72storyrow')){const row=document.createElement('div');row.className='v72storyrow';storyBtn.before(row);row.append(storyBtn);const train=document.createElement('button');train.className='v72train';train.textContent='무공 수련장';train.onclick=startPractice;row.append(train)}
 const info=document.querySelector('#detail .v23detailInfo');
 if(info){let shelf=info.querySelector('.v72skillshelf');if(!shelf){shelf=document.createElement('div');shelf.className='v72skillshelf';info.insertBefore(shelf,info.querySelector(':scope > .v44skillGrid')||null)}
 if(shelf.dataset.id!==h.id){shelf.dataset.id=h.id;shelf.innerHTML=['basic','skill','ultimate'].map((k,i)=>'<button type="button" data-mode="'+k+'" title="'+(i===0?WEAPONS[h.start].name:i===1?d.act:V2ULTS[h.id][0])+'"><img src="'+icon(h.id,k)+'" alt=""><small>'+['기본 공격','고유 무공','궁극기'][i]+'</small><b>'+[WEAPONS[h.start].name,d.act,V2ULTS[h.id][0]][i]+'</b></button>').join('');
 shelf.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(typeof v54ShowTechnique==='function'){v54ShowTechnique();setTimeout(()=>document.querySelector('#v70demo [data-mode="'+b.dataset.mode+'"]')?.click(),0)}});}
 }
 for(const card of document.querySelectorAll('#herocards .v53card')){const id=card.dataset.heroid,name=card.querySelector('.v53frontname');if(name&&roles[id]&&!name.querySelector('.v72role')){const line=document.createElement('small');line.className='v72role';line.textContent=roles[id];name.append(line)}}
}
const oldPage=window.v22Page;window.v22Page=function(){const ret=oldPage.apply(this,arguments);install();return ret};
const oldDetail=window.buildDetail;window.buildDetail=function(){const ret=oldDetail.apply(this,arguments);install();return ret};
const oldDemo=window.v54ShowTechnique;window.v54ShowTechnique=function(){const ret=oldDemo.apply(this,arguments),foot=document.querySelector('#v70demo footer');if(foot&&!foot.querySelector('.v72train')){const b=document.createElement('button');b.className='v72train';b.textContent='실전 수련';b.onclick=startPractice;foot.append(b)}return ret};
install();setTimeout(install,700);setInterval(install,1100);
window.V72={startPractice,resetTargets,exitPractice,diagnostics:()=>({icons:Object.values(images).flatMap(Object.values).filter(ready).length,terrainBuilds,terrainDraws,practice:activePractice(),cast:G?.v70?.pose?.type,buffered:!!G?.v72QueuedUlt,quality:QUALITY.level,dpr:DPR})};
})();
