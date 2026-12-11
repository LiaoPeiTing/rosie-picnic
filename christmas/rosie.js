/* Approved Rosie artwork/animation, isolated from legacy guide CSS. */
(function(X){
 'use strict';
 let active=null;
 class Rosie {
  constructor(host,home){
   this.host=host;this.mode='idle';this.disposed=false;this.timers=new Set();this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const shadow=host.attachShadow({mode:'open'});this.shadow=shadow;
   shadow.innerHTML=`<link rel="stylesheet" href="art/rosie-approved/baseline.css"><link rel="stylesheet" href="art/rosie-approved/states.css"><style>:host{display:block;position:absolute;inset:0;pointer-events:none}.viewport{position:absolute;inset:0;width:100%;height:100%;border-radius:0;box-shadow:none;background:transparent}.design{overflow:visible}.praise-bubble{left:680px;top:170px}.rosie-shadow{z-index:0}${home?'.design{transform:translate(-35px,-155px) scale(.48)}':''}</style><div class="viewport"><div class="page" id="page" data-mode="idle" style="padding:0"><div class="design" id="design"><div class="rosie-shadow"></div>${X.rosieMarkup}</div></div></div>`;
   this.root=shadow.querySelector('#page');this.rosie=shadow.querySelector('#rosie');this.jump=shadow.querySelector('#jump');
   const stars=shadow.querySelector('#sparkles');stars.replaceChildren();
   for(let i=0;i<16;i++){const e=document.createElement('span');e.textContent=i%3?'★':'✦';e.style.cssText=`left:${i%2?410+(i%3)*15:8+(i%3)*13}px;top:${85+Math.floor(i/2)*69}px;font-size:${40+(i%4)*7}px;--dx:${i%2?22:-22}px;--dy:-22px;--turn:${i%2?18:-18}deg;animation-delay:${i%4*.04}s`;stars.append(e);}
   const colors=['#ff347f','#ffce00','#00d8ef','#a653ff','#27e17a','#ff762b','#ff55dd','#3282ff'];
   for(let i=0;i<36;i++){const e=document.createElement('i');e.className='ribbon';e.style.cssText=`--x:${70+(i*71)%790}px;--y:${70+(i*47)%160}px;--w:${15+i%9}px;--h:${65+(i*13)%60}px;--color:${colors[i%colors.length]};--drift:${(i%2?1:-1)*(30+i%6*10)}px;--fall:${580+(i*19)%180}px;--angle:${i*29%100-50}deg;--delay:${i%4*.025}s`;shadow.querySelector('#confetti').append(e);}
   this.observer=new ResizeObserver(()=>{if(!home)shadow.querySelector('#design').style.setProperty('--stage-scale',host.clientWidth/1920);});this.observer.observe(host);
   this.blink();this.motionChange=()=>{if(this.mode==='celebrating')this.state('idle');};this.reduced.addEventListener('change',this.motionChange);
  }
  later(fn,ms){const id=setTimeout(()=>{this.timers.delete(id);if(!this.disposed)fn();},ms);this.timers.add(id);return id;}
  blink(){this.later(()=>{if(!this.reduced.matches&&this.mode!=='celebrating'){this.rosie.classList.add('blink');this.later(()=>this.rosie.classList.remove('blink'),135);}this.blink();},3000+Math.random()*1865);}
  state(mode){
   if(this.disposed)return;
   if(mode==='idle'&&this.voicePlaying)mode='talking';
   if(this.finishCelebration){const f=this.finishCelebration;this.finishCelebration=null;f();}
   this.mode=mode;this.root.dataset.mode=mode;this.root.classList.remove('sparkling');this.jump.classList.remove('hopping');this.rosie.classList.remove('speaking','blink');this.rosie.classList.toggle('speaking',!!this.voicePlaying);
  }
  speaking(on){if(this.disposed)return;this.voicePlaying=on;if(this.mode!=='celebrating')this.state(on?'talking':'idle');this.rosie.classList.toggle('speaking',on);}
  celebrate(){
   this.state('celebrating');this.root.classList.add('sparkling');void this.jump.offsetWidth;if(!this.reduced.matches)this.jump.classList.add('hopping');
   return new Promise(resolve=>{let ended=false;const end=()=>{if(ended)return;ended=true;this.jump.removeEventListener('animationend',onend);clearTimeout(timer);this.timers.delete(timer);resolve();};
    const onend=e=>{if(e.target===this.jump&&e.animationName==='celebrate-hop')this.state('idle');};
    this.finishCelebration=end;this.jump.addEventListener('animationend',onend);const timer=this.later(()=>this.state('idle'),this.reduced.matches?1500:1640);
   });
  }
  dispose(){this.state('idle');this.disposed=true;for(const t of this.timers)clearTimeout(t);this.timers.clear();this.observer.disconnect();this.reduced.removeEventListener('change',this.motionChange);this.host.remove();}
 }
 X.Rosie={mount(parent,home=false){this.dispose();const host=document.createElement('div');host.className=home?'rosie-home':'rosie-stage';host.setAttribute('role','img');host.setAttribute('aria-label','Rosie，穿聖誕洋裝的粉紅兔兔');parent.append(host);active=new Rosie(host,home);return active;},dispose(){if(active)active.dispose();active=null;},get current(){return active;}};
})(window.Xmas);
