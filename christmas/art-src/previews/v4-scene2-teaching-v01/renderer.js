(()=>{'use strict';
const $=s=>document.querySelector(s),stage=$('#stage'),objects=$('#objects');
const rosie=Xmas.Rosie.mount($('#rosie-host'));rosie.host.style.cssText='display:block;position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none';
const pauseStyle=document.createElement('style');pauseStyle.textContent='*{animation-play-state:var(--preview-play,running)!important}';rosie.shadow.append(pauseStyle);
const SOURCE='art-src/v3/scene2/',DUR={A:10500,B:5200,C:6500,D:4500};
let scene='A',time=0,playing=false,last=0,parts={},lastRosie='',disposed=false;
const clamp=x=>Math.max(0,Math.min(1,x)),phase=(t,a,b)=>clamp((t-a)/(b-a)),ease=x=>x*x*(3-2*x),lerp=(a,b,p)=>a+(b-a)*p;
function div(cls,parent=objects){const e=document.createElement('div');e.className=cls;parent.append(e);return e}
function sprite(name,col,row,x,y,s,parent=objects){const outer=div('layer',parent);outer.dataset.layer=name;outer.style.cssText=`left:${x}px;top:${y}px`;const frame=div('atlas',outer);frame.style.transform=`scale(${s})`;frame.style.transformOrigin='0 0';const image=div('atlas-inner',frame);image.style.backgroundPosition=`${-col*512}px ${-row*512}px`;return outer}
function image(name,file,cls,parent=objects){const e=document.createElement('img');e.className='layer '+cls;e.dataset.layer=name;e.src=SOURCE+file;e.alt=name;parent.append(e);return e}
function transform(e,x=0,y=0,r=0,sx=1,sy=sx){e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`}
function alpha(e,a){e.style.opacity=clamp(a)}
function setRosie(state){if(lastRosie===state)return;lastRosie=state;for(const timer of rosie.timers)clearTimeout(timer);rosie.timers.clear();rosie.state(state);rosie.root.classList.toggle('sparkling',state==='celebrating');rosie.jump.classList.toggle('hopping',state==='celebrating')}
function build(id){objects.replaceChildren();parts={};const shadow=div('shadow');shadow.dataset.layer='ground-shadow';
 const man=div('snowman');man.dataset.layer='snowman-group';parts.man=man;
 parts.left=sprite('left-arm',2,0,685,613,.55,man);parts.right=sprite('right-arm',0,1,1145,510,.55,man);parts.right.style.transformOrigin='55px 220px';
 parts.body=image('snowman-body-face','s2-snowman-base-source-v01.png','body',man);
 // Local vector snow covers reveal the original face in sequence. No new raster character is generated.
 const cover=document.createElementNS('http://www.w3.org/2000/svg','svg');cover.setAttribute('viewBox','0 0 1920 1080');cover.classList.add('face-overlay');cover.innerHTML=`<defs><radialGradient id="snow"><stop stop-color="#f3f0df"/><stop offset="1" stop-color="#d9deeb"/></radialGradient><filter id="soft"><feGaussianBlur stdDeviation="2"/></filter></defs><g id="eye-cover"><ellipse cx="1000" cy="550" rx="22" ry="26" fill="url(#snow)" filter="url(#soft)"/><ellipse cx="1082" cy="566" rx="22" ry="26" fill="url(#snow)" filter="url(#soft)"/></g><g id="nose-cover"><ellipse cx="1024" cy="583" rx="49" ry="23" fill="url(#snow)" filter="url(#soft)"/></g><g id="mouth-cover"><ellipse cx="1040" cy="613" rx="47" ry="26" fill="url(#snow)" filter="url(#soft)"/></g><g id="sneeze-eyes" opacity="0"><ellipse cx="1000" cy="550" rx="20" ry="24" fill="url(#snow)"/><ellipse cx="1082" cy="566" rx="20" ry="24" fill="url(#snow)"/><path d="M985 553 Q1000 540 1015 553 M1067 567 Q1082 554 1097 567" fill="none" stroke="#504035" stroke-width="5" stroke-linecap="round"/></g>`;man.append(cover);parts.eye=cover.querySelector('#eye-cover');parts.nose=cover.querySelector('#nose-cover');parts.mouth=cover.querySelector('#mouth-cover');parts.sneezeEyes=cover.querySelector('#sneeze-eyes');
 // Cover regions borrow clean snow texture from the same forehead, rather than flat paint.
 cover.querySelectorAll('ellipse').forEach((e,i)=>{const ns='http://www.w3.org/2000/svg',pat=document.createElementNS(ns,'pattern');pat.id='snow-texture-'+i;pat.setAttribute('patternUnits','userSpaceOnUse');pat.setAttribute('width','1920');pat.setAttribute('height','1080');const im=document.createElementNS(ns,'image');im.setAttribute('href',SOURCE+'s2-snowman-base-source-v01.png');im.setAttribute('x',826+Number(e.getAttribute('cx'))-1050);im.setAttribute('y',415.3+Number(e.getAttribute('cy'))-502);im.setAttribute('width','475.44');im.setAttribute('height','583.8');pat.append(im);cover.querySelector('defs').append(pat);e.setAttribute('fill','url(#'+pat.id+')')});
 parts.hatShadow=div('shadow');parts.hatShadow.style.cssText='left:666px;top:1024px;width:205px;height:20px';
 parts.scarf=image('green-scarf','s2-scarf-front-source-v01.png','scarf',man);parts.hat=sprite('red-hat',0,0,920,228,.57);parts.hat.style.transformOrigin='146px 225px';
 if(id==='D')SnowmanEnding.mount(man);
 parts.puff=div('puff');parts.puff.textContent='✧ · ❄';parts.puff.setAttribute('aria-hidden','true');
 if(id==='A'){parts.large=sprite('large-snowball',1,1,800,573,.84);parts.small=sprite('small-snowball',2,1,1200,639,.78)}
}
function render(t){const p=parts;if(scene!=='A'){alpha(p.large,0);alpha(p.small,0)}parts.man.querySelector('[data-layer="d-expression-overlay"]').style.display=scene==='D'?'block':'none';let caption='';alpha(p.hatShadow,scene==='D'?phase(t,4750,5300):0);alpha(p.eye,0);alpha(p.nose,0);alpha(p.mouth,0);alpha(p.sneezeEyes,0);alpha(p.puff,0);alpha(p.man,1);alpha(p.hat,scene==='A'?0:1);alpha(p.scarf,scene==='C'||scene==='D'?1:0);transform(p.man);transform(p.hat);transform(p.scarf);transform(p.right,0,0,45);alpha(p.left,1);alpha(p.right,1);
 if(scene==='A'){
 const roll=ease(phase(t,600,2600)),stack=ease(phase(t,2800,4400)),merge=phase(t,4400,5100);
 transform(p.large,lerp(-100,40,roll),-Math.sin(roll*Math.PI)*9,lerp(-65,0,roll));
 transform(p.small,lerp(60,-310,roll),lerp(0,-365,stack)-Math.sin(stack*Math.PI)*75,lerp(70,0,roll));
 alpha(p.large,1-merge);alpha(p.small,1-merge);alpha(p.man,merge);alpha(p.left,phase(t,7300,7900));alpha(p.right,phase(t,7300,7900));
 alpha(p.eye,1-phase(t,5500,6000));alpha(p.nose,1-phase(t,6200,6700));alpha(p.mouth,1-phase(t,6900,7400));
 caption=t<2800?'Snowman · 雪球滾過來了！':t<5200?'慢慢堆好，穩穩站住':t<7800?'眼睛、鼻子、笑臉！':'Snowman!';setRosie(t>8000?'celebrating':'idle');
 }else if(scene==='B'){
 const q=ease(phase(t,500,2300));let y=lerp(-510,0,q);if(t>2300&&t<3100)y=-Math.sin(phase(t,2300,3100)*Math.PI)*27;
 transform(p.hat,lerp(210,0,q),y,lerp(20,0,q));alpha(p.hat,phase(t,200,500));caption=t<2600?'Hat · 紅帽輕輕落下':'Hat! 戴好了';setRosie(t>3000?'celebrating':'idle');
 }else if(scene==='C'){
 const q=ease(phase(t,500,2700));transform(p.scarf,lerp(510,0,q),lerp(-90,0,q)-Math.sin(q*Math.PI)*55,lerp(-15,0,q),lerp(.75,1,q));alpha(p.scarf,phase(t,200,600));
 transform(p.right,0,0,t>3100?Math.sin(phase(t,3100,5700)*Math.PI*4)*10:45*(1-ease(phase(t,2300,3300))));caption=t<3000?'Scarf · 綠圍巾繞上來':'Scarf! 暖暖的，完成了';setRosie(t>3200?'celebrating':'idle');
 }else{
 caption=SnowmanEnding.render(t,p,{phase,ease,lerp,transform,alpha});setRosie('idle');
 }
 SnowmanEnding.sync(scene,time,playing);rosie.host.style.setProperty('--preview-play',playing?'running':'paused');$('#caption').textContent=caption;$('#progress').value=Math.round(t/DUR[scene]*1000);$('#time').textContent=`${(t/1000).toFixed(1)} / ${(DUR[scene]/1000).toFixed(1)} 秒`;$('#status').textContent=t>=DUR[scene]?'播放完畢，可重播':playing?'播放中':'已暫停';$('#pause').textContent=playing?'暫停':'繼續';
}

const ORDER=['A','B','C','D'],START={A:0,B:10500,C:15700,D:22500},TOTAL=27000;let limit=27000;let absolute=0;let bridge=false;
function position(){if(absolute<10500){scene='A';time=absolute}else if(absolute<15700){scene='B';time=absolute-10500}else if(absolute<22200){scene='C';time=absolute-15700}else if(absolute<22500){scene='C';time=6500;bridge=true}else{scene='D';time=absolute-22500}}
function paint(){bridge=false;position();render(time);if(bridge){const q=(absolute-22200)/300;transform(parts.right,0,0,45*ease(q));$('#caption').textContent='雪人準備好，接著會發生什麼呢？'}$('#progress').value=Math.round(absolute/TOTAL*1000);$('#time').textContent=`${(absolute/1000).toFixed(1)} / 27.0 秒`;$('#title').textContent='完整故事 · '+scene;$('#note').textContent=bridge?'銜接停留：只讓揮手手臂自然回到D起始位置，核准各段時間軸不變。':'A Snowman → B Hat → C Scarf → D Ending；音效固定使用核准A。';$('#status').textContent=absolute>=TOTAL?'故事結束，保留最後畫面':playing?'連續播放中':'已暫停';$('#pause').textContent=playing?'暫停':'繼續';document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)))}
function seek(ms){SnowmanEnding.stop();playing=false;absolute=Math.max(0,Math.min(TOTAL,ms));paint()}
function play(restart=false){SnowmanEnding.stop();SnowmanEnding.prime();if(restart)absolute=0;if(absolute>=TOTAL&&!restart)return;playing=true;last=performance.now();paint()}
function tick(now){if(disposed)return;if(playing){absolute=Math.min(limit,scene==='D'?START.D+SnowmanEnding.clock(time,now-last):absolute+Math.min(now-last,100));if(absolute>=limit)playing=false;paint()}last=now;requestAnimationFrame(tick)}
document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>seek(START[b.dataset.scene]));$('#play-all').onclick=()=>play();$('#replay').onclick=()=>play(true);$('#pause').onclick=()=>{if(playing){SnowmanEnding.stop();playing=false;paint()}else play()};$('#progress').oninput=e=>seek(TOTAL*e.target.value/1000);
new ResizeObserver(()=>stage.style.setProperty('--scale',$('.viewport').clientWidth/1920)).observe($('.viewport'));document.addEventListener('visibilitychange',()=>{if(document.hidden){playing=false;SnowmanEnding.stop();paint()}});window.addEventListener('pagehide',()=>{disposed=true;playing=false;SnowmanEnding.stop();rosie.dispose()});
build('A');SnowmanEnding.mount(parts.man);window.Scene2Story={seek,play,playUntil:(end)=>{limit=end;play()},get state(){return {absolute,scene,local:time,playing,total:TOTAL,bridge}}};paint();requestAnimationFrame(tick);
})();
