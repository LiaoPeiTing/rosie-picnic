(()=>{'use strict';
const durations={A:3.2,B:4,C:4,D:0,E:9,F:3};
window.Scene3Renderer={durations,mount(stage){
let back=document.createElement('div'),front=document.createElement('div');back.id='back';front.id='front';
const host=document.createElement('div');host.id='rosie-host';stage.append(back,host,front);
const S='art-src/v4/scene3/', r=Xmas.Rosie.mount(host);
r.host.style.cssText='display:block;position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none';
const freeze=document.createElement('style');freeze.textContent='*{animation-play-state:paused!important;transition:none!important}';r.shadow.append(freeze);
let current='', refs={},animations=[];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const lerp=(a,b,v)=>a+(b-a)*v;
const find=name=>stage.querySelector(`[data-layer="${name}"]`);
function el(cls,parent=front){const e=document.createElement('div');e.className=cls;parent.append(e);return e}
function img(name,src,x,y,w,h,parent=front,extra=''){const e=document.createElement('img');e.src=src;e.alt=name;e.dataset.layer=name;e.className='layer';e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}`;parent.append(e);return e}
function shadow(x,y,w,parent=back){const e=el('shadow',parent);e.style.cssText=`left:${x}px;top:${y}px;width:${w}px`;return e}
function star(x,y,size,parent=back){const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','0 0 100 100');e.classList.add('star');e.dataset.layer='gold-star';e.style.cssText=`left:${x}px;top:${y}px;width:${size}px;height:${size}px`;e.innerHTML='<defs><linearGradient id="starGold" x2=".7" y2="1"><stop stop-color="#fff9c0"/><stop offset=".45" stop-color="#ffd454"/><stop offset="1" stop-color="#b87815"/></linearGradient></defs><path d="M50 5 63 34 95 38 71 60 77 92 50 76 23 92 29 60 5 38 37 34Z" fill="url(#starGold)" stroke="#ffe9a2" stroke-width="3"/><path d="M50 13 50 53 15 40 41 39Z" fill="#fff7ce" opacity=".55"/>';parent.append(e)}
function tree(){shadow(900,932,390);img('Christmas-tree',S+'s3-tree-master-v01.png',750,90,698,895,back);star(1039,48,120)}
function santa(x=1480,y=480,w=315){img('Santa-original','art/santa.webp',x,y,w,w*900/849,back);img('sleigh',S+'s3-sleigh-master-v01.png',1400,670,530,300,front);shadow(1470,950,390)}
function gift(open=false,final=false){const x=final?1230:810,y=final?783:545,w=final?200:430;shadow(x+20,y+w-18,w-35);if(!open){img('closed-gift',S+'s3-gift-master-v01.png',x,y,w,w);return}const light=el('glow',back);light.style.cssText='left:740px;top:530px;width:610px;height:420px';img('open-gift-front',S+'s3-gift-master-v01.png',x,y,w,w,front,'clip-path:inset(49% 0 0 0)');if(!final)img('gift-lid',S+'s3-gift-master-v01.png',1255,180,w,w,back,'clip-path:inset(0 0 51% 0);transform:rotate(16deg);transform-origin:50% 25%')}
function teddy(single=false){const x=single?620:710,y=single?120:310,w=single?780:611,h=w*1312/1199;shadow(x+w*.2,y+h*.98,w*.6);img('Teddy-bear',S+'s3-teddy-master-v01.png',x,y,w,h)}
function snowman(){const g=el('layer',back);g.dataset.layer='approved-snowman';g.style.cssText='inset:0;transform:translate(820px,484px) scale(.5);transform-origin:0 0';function a(col,row,x,y,s){const out=el('atlas',g);out.style.cssText=`left:${x}px;top:${y}px;transform:scale(${s})`;const inn=el('atlas-inner',out);inn.style.backgroundPosition=`${-col*512}px ${-row*512}px`}
a(2,0,685,613,.55);a(0,1,1145,510,.55);img('snowman-body','art-src/v3/scene2/s2-snowman-base-source-v01.png',826,415.3,475.44,583.8,g);img('green-scarf','art-src/v3/scene2/s2-scarf-front-source-v01.png',852,655,414.72,276.48,g);a(0,0,920,228,.57);shadow(1250,956,190)}

const PREP='art-src/v4/scene3-prep/';
function layeredTree(mode){shadow(900,932,390);if(mode===3){tree();return}const g=el('tree-group',back);g.dataset.layer='tree-layers';img('unlit-tree-base',PREP+'s3-tree-unlit-base-v02.png',0,0,1108,1420,g);if(mode>=1){const parts=document.createElementNS('http://www.w3.org/2000/svg','svg');parts.setAttribute('viewBox','0 0 1108 1420');parts.classList.add('tree-part');parts.dataset.layer='ornaments';const balls=[[553,372,42],[443,545,42],[649,574,42],[403,731,44],[625,805,44],[743,902,47],[359,958,46],[661,1100,47]];parts.innerHTML='<defs>'+balls.map((b,i)=>`<clipPath id="ornament-${i}"><ellipse cx="${b[0]}" cy="${b[1]-8}" rx="${b[2]}" ry="${b[2]+17}"/></clipPath>`).join('')+'</defs>'+balls.slice(0,mode===1?4:8).map((b,i)=>`<image data-layer="ornament-${i}" href="${S}s3-tree-master-v01.png" width="1108" height="1420" clip-path="url(#ornament-${i})"/>`).join('');g.append(parts)}if(mode===2)star(1250,210,120);if(mode===4){img('lights-layer',PREP+'s3-lights-layer.svg',0,0,1108,1420,g);star(1039,48,120)}}
let shakeAnimations=[];
function stopShake(){for(const a of shakeAnimations)a.cancel();shakeAnimations=[]}
function svgLayer(name,markup,parent){const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 1920 1080');v.setAttribute('width','1920');v.setAttribute('height','1080');v.classList.add('layer');v.dataset.layer=name;v.innerHTML=markup;parent.append(v);return v}
function prepBox(step){const group=el('layer',back);group.dataset.layer='box-rear-group';group.style.cssText='inset:0;transform-origin:1025px 970px';const foreground=el('layer',front);foreground.dataset.layer='box-front-group';foreground.style.cssText='inset:0;transform-origin:1025px 970px';
shadow(step===5?950:820,step===5?915:957,560,back);
const rear=svgLayer('box-interior',`<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#8b3531"/><stop offset="1" stop-color="#301e27"/></linearGradient><linearGradient id="side" x2="1" y2="0"><stop stop-color="#9f1827"/><stop offset="1" stop-color="#5d1420"/></linearGradient></defs><path d="M820 780 900 685 1230 705 1150 800Z" fill="#3e1d28"/><path d="M900 685 1230 705 1210 753 917 735Z" fill="url(#wall)"/><path d="M820 780 900 685 917 735 845 832Z" fill="#691e2a"/><path d="M1150 800 1230 705 1230 895 1150 970Z" fill="url(#side)" stroke="#9c3a37" stroke-width="3"/><path d="M1190 752 1208 733 1208 916 1190 933Z" fill="#c88a2f"/><path d="M838 774 908 697 1214 713 1145 790Z" fill="#251a23"/><path d="M900 685 1230 705 1214 713 908 697Z" fill="#d05f4f"/>`,group);
const frontFace=svgLayer('foreground-box-rim',`<defs><clipPath id="faceRect"><rect width="330" height="170" rx="5"/></clipPath><linearGradient id="faceShade"><stop stop-color="#30060e" stop-opacity="0"/><stop offset="1" stop-color="#30060e" stop-opacity=".35"/></linearGradient></defs><g transform="translate(820 780) matrix(1 .0606 0 1 0 0)"><g clip-path="url(#faceRect)"><rect width="330" height="170" fill="#b7212d"/><image href="${S}s3-gift-master-v01.png" x="-23" y="-162" width="377" height="330" preserveAspectRatio="none"/><rect width="330" height="170" fill="url(#faceShade)"/></g></g><path d="M820 780 1150 800 1150 814 820 794Z" fill="#a32731"/><path d="M824 781 1148 801" stroke="#ed9b67" stroke-width="3"/><path d="M1150 800 1230 705 1230 718 1150 814Z" fill="#bc5141"/>`,foreground);
if(step>=2){for(const root of [group,foreground]){const wrap=el('layer');wrap.dataset.layer='box-volume-scale';wrap.style.cssText='inset:0;transform:scale(1.3);transform-origin:1025px 970px';while(root.firstChild)wrap.append(root.firstChild);root.append(wrap)}}
if(step===5){group.style.transform='translate(160px,-60px)';foreground.style.transform='translate(160px,-60px)'}
if(step<2){group.replaceChildren();foreground.replaceChildren();svgLayer('closed-box-side','',group);img('lid-closed',S+'s3-gift-master-v01.png',735,420,550,550,foreground);if(step===1){group.style.transform='translate(-14px,-5px) rotate(-7deg)';foreground.style.transform=group.style.transform}return}

if(step<4)img('gift-lid-air',S+'s3-gift-master-v01.png',step===2?1030:1255,step===2?240:180,550,550,back,'clip-path:inset(0 0 51% 0);transform:rotate(16deg);transform-origin:50% 25%');else{shadow(1230,965,260);img('gift-lid-ground',S+'s3-gift-master-v01.png',1190,805,380,380,back,'clip-path:inset(0 0 51% 0);transform:scaleY(.65) rotate(-12deg);transform-origin:50% 25%')}
if(step>=3){const win=el('depth-reveal',back);win.dataset.layer='teddy-depth-window';win.style.cssText='position:absolute;inset:0;clip-path:polygon(0 0,1920px 0,1920px 749px,1188px 749px,759px 723px,0 723px)';img('Teddy-bear',S+'s3-teddy-master-v01.png',710,step===3?490:310,611,611*1312/1199,step===5?front:win);if(step<5){svgLayer('inner-contact-shadow','<defs><linearGradient id="contact" x2="0" y2="1"><stop stop-color="#251723" stop-opacity="0"/><stop offset="1" stop-color="#251723" stop-opacity=".6"/></linearGradient></defs><path d="M780 690 1230 716 1185 746 780 721Z" fill="url(#contact)"/>',back)}else shadow(815,960,365,back)}
}

function closed(){prepBox(0)}
function full(){layeredTree(4);santa()}
function shakeKeys(){const frames=[0,-1,1,-3,4,-7,8,-5,3,0];return frames.map((deg,i)=>({transform:`translate(${Math.sin(i*2)*14}px,${970-Math.max(...[[820,950],[1150,970],[1230,895]].map(([x,y])=>970+(x-1025)*Math.sin(deg*Math.PI/180)+(y-970)*Math.cos(deg*Math.PI/180)))}px) rotate(${deg}deg)`}))}
function build(id){animations.forEach(a=>a.cancel());animations=[];back.replaceChildren();front.replaceChildren();refs={};current=id;r.state('idle');for(const t of r.timers)clearTimeout(t);r.timers.clear();for(const a of r.shadow.getAnimations()){a.pause();a.currentTime=0}
if(id==='A'||id==='B'){layeredTree(4);refs.balls=[...stage.querySelectorAll('[data-layer^="ornament-"]')];refs.lights=find('lights-layer');refs.star=find('gold-star');}
if(id==='C'){full();closed();refs.santa=find('Santa-original');refs.sleigh=find('sleigh');refs.gift=find('lid-closed');refs.closedFront=find('box-front-group');}
if(id==='D'){full();closed()}
if(id==='E'){
full();const baseBack=back,baseFront=front;
const cb=el('layer',baseBack),cf=el('layer',baseFront);cb.style.inset=cf.style.inset='0';back=cb;front=cf;closed();refs.closed=[cb,cf];
for(const node of [find('box-rear-group'),find('box-front-group')]){const a=node.animate(shakeKeys(),{duration:1700,iterations:2,easing:'ease-in-out',fill:'none'});a.pause();a.currentTime=0;animations.push(a)}
back=baseBack;front=baseFront;const ob=el('layer',back),of=el('layer',front);ob.style.inset=of.style.inset='0';back=ob;front=of;prepBox(3);refs.open=[ob,of];refs.rear=ob.querySelector('[data-layer="box-rear-group"]');refs.front=of.querySelector('[data-layer="box-front-group"]');refs.lid=ob.querySelector('[data-layer="gift-lid-air"]');refs.teddy=ob.querySelector('[data-layer="Teddy-bear"]');refs.window=ob.querySelector('[data-layer="teddy-depth-window"]');refs.contact=ob.querySelector('[data-layer="inner-contact-shadow"]');refs.teddyShadow=shadow(815,960,365,ob);refs.teddyShadow.style.opacity='0';refs.exitBear=img('Teddy-front-step',S+'s3-teddy-master-v01.png',710,310,611,611*1312/1199,of);refs.exitBear.style.clipPath='inset(100% 0 0 0)';back=baseBack;front=baseFront;
}
if(id==='F'){full();snowman();refs.deer=img('reindeer-original','art/deer-awake.webp',550,570,253,385,back);shadow(590,944,170);prepBox(5);refs.snowman=find('approved-snowman');refs.snowman.style.transform='translate(1010px,555px) scale(.4)';front.append(refs.snowman);}
}
function render(id,time=0){if(!(id in durations))throw Error('Unknown scene stage');if(current!==id)build(id);const t=clamp(Number(time)||0,0,durations[id]);
if(id==='A'){refs.balls.forEach((b,i)=>{const p=ease((t-i*.29)/.6);b.style.opacity=String(p)});refs.lights.style.opacity='0';refs.star.style.opacity='0'}
if(id==='B'){refs.balls.forEach(b=>b.style.opacity='1');const p=ease(t/2);refs.star.style.left=lerp(1250,1039,p)+'px';refs.star.style.top=lerp(210,48,p)-Math.sin(p*Math.PI)*125+'px';refs.star.style.transform=`rotate(${lerp(-24,0,p)}deg)`;const l=ease((t-2)/1.6);refs.lights.style.opacity=String(l);refs.lights.style.clipPath=`inset(0 0 ${(1-l)*100}% 0)`;}
if(id==='C'){const p=ease(t/2.2);refs.santa.style.transform=refs.sleigh.style.transform=`translateX(${(1-p)*560}px)`;const q=1;refs.closedFront.style.opacity=String(q);refs.closedFront.style.transform=`translateY(${(1-q)*-35}px)`;}
if(id==='E'){const open=t>=3.4;refs.closed.forEach(n=>n.style.display=open?'none':'block');refs.open.forEach(n=>n.style.display=open?'block':'none');animations.forEach(a=>a.currentTime=Math.min(t*1000,3399.99));
if(open){const u=t-3.4;const launch=clamp(u/1.7),land=clamp((u-1.7)/.8);let lx,ly,lw,rot,sy;
if(u<1.7){lx=lerp(735,1190,launch);ly=lerp(420,805,launch)-Math.sin(launch*Math.PI)*480;lw=lerp(550,380,launch);rot=lerp(0,-12,launch);sy=lerp(1,.65,launch)}else{lx=1190;ly=805-Math.sin(land*Math.PI)*25*(1-land);lw=380;rot=-12;sy=.65}
refs.lid.style.left=lx+'px';refs.lid.style.top=ly+'px';refs.lid.style.width=refs.lid.style.height=lw+'px';refs.lid.style.transform=`scaleY(${sy}) rotate(${rot}deg)`;
const rise=ease((u-.35)/2.3);const hop=Math.sin(clamp((t-4.4)/2.65)*Math.PI)*190;refs.teddy.style.top=(lerp(795,310,rise)-hop)+'px';stage.dataset.hop=hop.toFixed(2);
const exit=ease((u-2.65)/1.1);refs.rear.style.transform=refs.front.style.transform=`translate(${160*exit}px,${-60*exit}px)`;
// A depth window opens continuously as the bear steps in front; no body image is replaced.
const edge=lerp(723,1080,exit),edgeR=lerp(749,1080,exit);refs.window.style.clipPath=`polygon(0 0,1920px 0,1920px ${edgeR}px,1188px ${edgeR}px,759px ${edge}px,0 ${edge}px)`;
refs.front.style.opacity='1';refs.contact.style.opacity=String(1-exit);refs.teddyShadow.style.opacity=String(exit);refs.exitBear.style.clipPath=`inset(${(1-exit)*100}% 0 0 0)`;refs.teddy.style.opacity=exit>=1?'0':'1';
// Reveal the original bear in front of the rim as it steps onto snow; keep original pixels and final position.
const wave=clamp((u-4)/1.3);const spring=clamp((t-7.05)/.55);const squash=1-Math.sin(spring*Math.PI)*.07;refs.teddy.style.transform=`rotate(${Math.sin(wave*Math.PI*4)*1.5*(1-wave)}deg) scale(${1+(1-squash)*.6},${squash})`;refs.teddy.style.transformOrigin='50% 90%';refs.exitBear.style.transform=refs.teddy.style.transform;refs.exitBear.style.transformOrigin='50% 90%';}
}
if(id==='F'){const p=ease(t/1.5);refs.deer.style.opacity=refs.snowman.style.opacity=String(p);refs.deer.style.transform=`translateX(${-(1-p)*70}px)`;}
stage.dataset.scene=id;stage.dataset.time=t.toFixed(3);stage.dataset.teddyVisible=String((id==='E'&&t>3.75)||id==='F');stage.dataset.giftOpen=String((id==='E'&&t>=3.4)||id==='F');
return {id,time:t,complete:t>=durations[id]};}
function present(id,t){render(id,0);const p=ease(clamp(t/1.4));if(id==='B'){refs.star.style.opacity='1';refs.star.style.left='1250px';refs.star.style.top=lerp(-180,210,p)+'px';refs.lights.style.opacity='0'}if(id==='C'){refs.closedFront.style.opacity='1';refs.closedFront.style.transform=`translateY(${lerp(-1100,0,p)}px)`;}stage.dataset.presentation=id;stage.dataset.presentationProgress=String(p)}
function jump(t){render('E',9);refs.exitBear.style.opacity='1';const p=clamp((t-.25)/2.0),q=1-p;const x=q*q*800+2*q*p*610+p*p*710;const y=q*q*380+2*q*p*(-200)+p*p*310;refs.exitBear.style.left=x+'px';refs.exitBear.style.top=y+'px';refs.exitBear.style.clipPath=`inset(0 0 ${t<.25?35*(1-t/.25):0}% 0)`;const crouch=t<.25?Math.sin(t/.25*Math.PI)*.14:0;const landing=Math.sin(clamp((t-2.25)/.45)*Math.PI)*.12;refs.exitBear.style.transform=`rotate(${Math.sin(p*Math.PI)*-12}deg) scale(${1+(crouch+landing)*.5},${1-crouch-landing})`;stage.dataset.jumpProgress=String(p);}
function dance(t){render('F',3);const angle=Math.sin(t/ .48*Math.PI)*5;for(const node of [host,find('Santa-original'),find('reindeer-original'),find('approved-snowman'),find('Teddy-bear')]){if(!node)continue;node.style.transformOrigin=node===host?'330px 960px':node.dataset.layer==='approved-snowman'?'1200px 950px':'50% 95%';const base=node.dataset.layer==='approved-snowman'?'translate(1010px,555px) scale(.4) ':'';node.style.transform=base+`rotate(${angle}deg)`;if(node.dataset.layer==='approved-snowman'){node.style.transformOrigin='0 0';node.style.transform=`translate(1010px,555px) scale(.4) translate(1060px,750px) rotate(${angle}deg) translate(-1060px,-750px)`;}}stage.dataset.danceTime=String(t)}
return {render,present,jump,dance,durations,dispose(){animations.forEach(a=>a.cancel());r.dispose();back.remove();front.remove();host.remove()}};
}};
})();

