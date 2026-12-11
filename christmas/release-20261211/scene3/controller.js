(()=>{'use strict';
const $=s=>document.querySelector(s), renderer=Scene3Renderer.mount($('#stage'));
const effects=Scene3FinaleEffects.mount($('#stage'));
const resize=new ResizeObserver(()=>$('#stage').style.setProperty('--scale',$('.viewport').clientWidth/1920));resize.observe($('.viewport'));
const lines={A:"Look! A Christmas tree!",B:'I see a star!',C:'I see a gift!',D:'Open the gift!',E:"It's a teddy bear!",F:'Merry Christmas!'};
const labels={A:'A｜Christmas tree',B:'B｜Star',C:'C｜Santa and Gift',D:'D｜Open the gift',E:'E｜Teddy Bear',F:'F｜Christmas Ending'};
let part='A',phase='DEMONSTRATING',paused=false,opened=false,time=0,last=0,raf=0,alive=true,completionReason=null;
let demoToken=0,demoSpeed='normal';
const VOICES={"A-normal": "/rosie-picnic/christmas/voice-production/colab-batch2-results-20261129/run-20261129T031431-c39a60/selected/s3-a-normal.wav", "A-slow": "/rosie-picnic/christmas/voice-production/colab-batch2-results-20261129/run-20261129T031431-c39a60/selected/s3-a-slow.wav", "B-normal": "/rosie-picnic/christmas/voice-production/colab-batch2-results-20261129/run-20261129T031431-c39a60/selected/s3-b-normal.wav", "B-slow": "/rosie-picnic/christmas/voice-production/colab-batch2-results-20261129/run-20261129T031431-c39a60/selected/s3-b-slow.wav", "C-normal": "/rosie-picnic/christmas/voice-production/colab-batch2-results-20261129/run-20261129T031431-c39a60/selected/s3-c-normal.wav", "C-slow": "/rosie-picnic/christmas/voice-production/colab-batch2-results-20261129/run-20261129T031431-c39a60/selected/s3-c-slow.wav", "D-normal": "/rosie-picnic/christmas/voice-production/colab-batch3-results-20261129/run-20261129T043159-0e8df6/selected/s3-open-normal.wav", "D-slow": "/rosie-picnic/christmas/voice-production/colab-batch3-results-20261129/run-20261129T043159-0e8df6/selected/s3-open-slow.wav", "E-normal": "/rosie-picnic/christmas/voice-production/colab-batch3-results-20261129/run-20261129T043159-0e8df6/selected/s3-teddy-normal.wav", "E-slow": "/rosie-picnic/christmas/voice-production/colab-batch3-results-20261129/run-20261129T043159-0e8df6/selected/s3-teddy-slow.wav", "F-normal": "/rosie-picnic/christmas/voice-production/colab-batch3-results-20261129/run-20261129T043159-0e8df6/selected/s3-finale-normal.wav", "F-slow": "/rosie-picnic/christmas/voice-production/colab-batch3-results-20261129/run-20261129T043159-0e8df6/selected/s3-finale-slow.wav"};
function talking(on){const r=Xmas.Rosie.current;if(r){r.speaking(on);let css=r.shadow.querySelector('#voice-animation');if(!css){css=document.createElement('style');css.id='voice-animation';r.shadow.append(css)}css.textContent=on?'.mouth{animation-play-state:running!important}':'';}}
function stopDemo(){demoToken++;Xmas.Voice.stopSpeaking();talking(false)}
function playDemo(speed='normal'){stopDemo();demoSpeed=speed;const token=++demoToken;
 CandidateTurn.demonstrate({task:'scene3-'+part,text:lines[part],speed,enabled:()=>token===demoToken&&phase==='DEMONSTRATING'&&!paused,onPlayback:on=>talking(on),ended:()=>{if(part==='E'){time=0;setPhase('RISING')}else setPhase('PROMPTING')},failed:()=>{$('#status').textContent='示範未完整播完，請按正常版或慢速版重聽；不啟動收音。'}});
}
const music=new Audio('art-src/previews/v4-scene3-continuous-v05/jingle-bells-own-arrangement.wav');music.preload='auto';music.volume=.55;
const duration=id=>id==='D'?4.4:id==='E'?3:id==='F'?(Number.isFinite(music.duration)?music.duration:31.72):renderer.durations[id];
function stopMusic(){music.pause();music.currentTime=0}
const events=[];const log=type=>events.push({at:new Date().toISOString(),ms:performance.now(),type,part,phase,time,opened,reason:completionReason});
function visual(){
 effects.render(part==='F'&&['ANIMATING','FINISHED'].includes(phase),time);
 if(phase==='RISING')renderer.render('E',4.4+time);
 else if(phase==='ANIMATING'&&part==='E')renderer.jump(time);
 else if((phase==='ANIMATING'||phase==='FINISHED')&&part==='F')renderer.dance(time);
 else if(phase==='PRESENTING')renderer.present(part,time);
 else if(phase==='ANIMATING'||phase==='FINISHED'){renderer.render(part==='D'?'E':part,time);if(part==='D')document.querySelectorAll('[data-layer="Teddy-bear"],[data-layer="Teddy-front-step"]').forEach(n=>n.style.opacity='0')}
 else if(part==='A')renderer.render('A',0);
 else if(part==='B')renderer.present('B',1.4);
 else if(part==='C')renderer.present('C',1.4);
 else if(part==='D')renderer.render('D',0);
 else if(part==='E'){renderer.render('E',phase==='DEMONSTRATING'?4.4:6.0);if(phase==='DEMONSTRATING')document.querySelectorAll('[data-layer="Teddy-bear"],[data-layer="Teddy-front-step"]').forEach(n=>n.style.opacity='0')}
 else renderer.render('F',0);
}
function ui(){
 $('#stage').dataset.clickable=String(phase==='WAITING_CLICK'&&!paused); $('#gift-target').hidden=phase!=='WAITING_CLICK'; $('#gift-target').disabled=paused;
 $('#phase').textContent=(paused?'已暫停 · ':'')+({RISING:'Rosie 示範完成，Teddy 正在升起',PRESENTING:'教學物件從天而降',DEMONSTRATING:'DEMONSTRATING｜核准Rosie配音',PROMPTING:'PROMPTING｜邀請一起說',LISTENING:'LISTENING｜等待你說完',COMPLETING:'COMPLETING｜回合完成',ANIMATING:'ANIMATING｜故事動畫',FINISHED:'FINISHED｜動畫完成',WAITING_CLICK:'等待點擊禮物'}[phase]);
 $('#normal').disabled=$('#slow').disabled=paused||!['DEMONSTRATING','PROMPTING','LISTENING'].includes(phase); $('#chapter').textContent=labels[part];$('#sentence').textContent=phase==='WAITING_CLICK'?'Tap the gift!':phase==='PRESENTING'?'Look!':lines[part];
 $('#hint').textContent=phase==='LISTENING'?'Your turn, Stephanie! 本頁只偵測發聲結束，不判斷英文正確。':part==='D'?'跟讀完成後顯示 Tap the gift!，親手點擊禮盒才開箱。':part==='E'&&phase!=='ANIMATING'?'示範完成後熊熊升起；你的跟讀完成後才跳出盒子！':'先看文字示範，再開始跟讀回合；任務物件會維持原狀。';
 const show=(id,on)=>{$(id).hidden=!on;$(id).disabled=paused||!on};
 show('#demo-done',false);show('#prompt-done',phase==='PROMPTING');show('#complete',new URLSearchParams(location.search).get('simulation')==='1'&&phase==='LISTENING');show('#help',phase==='LISTENING');show('#relisten',['PROMPTING','LISTENING'].includes(phase));show('#open',false);show('#skip',false);
 $('#pause').textContent=paused?'繼續':'暫停';
 $('#progress').max=duration(part)||1;$('#progress').value=time;$('#progress').disabled=!['ANIMATING','FINISHED'].includes(phase);$('#time').textContent=`${time.toFixed(1)} / ${(duration(part)||0).toFixed(1)} 秒`;
 $('#status').textContent=phase==='FINISHED'?'故事結束，保留全員結局。':phase==='ANIMATING'?'正在播放；不接受重複回合觸發。':phase==='WAITING_CLICK'?'禮物保持關閉，等待點擊。':'核准配音預覽：跟讀使用發聲結束偵測／家長協助，不辨識英文。';
 document.querySelectorAll('[data-jump]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jump===part)));
}
function setPhase(next){CandidateTurn.cancel();phase=next;last=0;log(next);visual();ui();CandidateTurn.record(next,{task:'scene3-'+part,source:completionReason});if(next==='DEMONSTRATING')playDemo(demoSpeed);if(next==='LISTENING'&&!paused)startTurn();if(next==='PROMPTING'&&!paused)setPhase('LISTENING')}
function startTurn(){Xmas.Sound.unlock();CandidateTurn.start({enabled:()=>phase==='LISTENING'&&!paused,task:'scene3-'+part,complete:(why,proof)=>complete(why,proof),redemo:part==='E'?null:()=>setPhase('DEMONSTRATING'),status:text=>$('#hint').textContent=text});}
function enter(id){stopDemo();demoSpeed='normal';part=id;time=0;completionReason=null;setPhase(['B','C'].includes(id)?'PRESENTING':'DEMONSTRATING')}
function animate(){time=0;setPhase('ANIMATING');if(part==='F'){music.currentTime=0;music.play().catch(()=>{$('#music-play').hidden=false;paused=true;ui()})}}
function finish(){setPhase('FINISHED');if(part==='F')CandidateTurn.release();if(part==='A')enter('B');else if(part==='B')enter('C');else if(part==='C')enter('D');else if(part==='D')enter('E');else if(part==='E')enter('F')}
function complete(reason,proof){if(paused||phase!=='LISTENING')return;const accepted=reason!=='parent-help'?CandidateTurn.consume(proof):reason==='parent-help'&&proof?.isTrusted===true;if(!accepted){CandidateTurn.record('ADVANCE_REJECTED',{task:'scene3-'+part,source:reason});return}CandidateTurn.record('ADVANCE_ACCEPTED',{task:'scene3-'+part,source:reason});completionReason=reason;setPhase('COMPLETING');if(part==='D'){setPhase('WAITING_CLICK');return;}animate()}
$('#prompt-done').onclick=()=>{if(!paused&&phase==='PROMPTING')setPhase('LISTENING')};
$('#complete').onclick=()=>CandidateTurn.record('SIMULATION_DISABLED',{task:'scene3-'+part});$('#help').onclick=event=>complete('parent-help',event);
$('#relisten').onclick=()=>{if(!paused&&['PROMPTING','LISTENING'].includes(phase))setPhase('DEMONSTRATING')};
$('#gift-target').onclick=event=>{if(paused||part!=='D'||phase!=='WAITING_CLICK'||opened)return;if(!event?.isTrusted)return;opened=true;log('gift-click');CandidateTurn.record('GIFT_CLICK',{task:'scene3-D',source:'trusted-gift-click'});animate()};
$('#normal').onclick=()=>{if(!paused&&['DEMONSTRATING','PROMPTING','LISTENING'].includes(phase)){demoSpeed='normal';setPhase('DEMONSTRATING')}};$('#slow').onclick=()=>{if(!paused&&['DEMONSTRATING','PROMPTING','LISTENING'].includes(phase)){demoSpeed='slow';setPhase('DEMONSTRATING')}};

$('#skip').hidden=true;$('#skip').onclick=()=>CandidateTurn.record('SKIP_DISABLED',{task:'scene3-'+part});
$('#pause').onclick=()=>{paused=!paused;if(paused)CandidateTurn.release();else{CandidateTurn.prepare();if(phase==='LISTENING')startTurn();}if(phase==='DEMONSTRATING'){if(paused)stopDemo();else playDemo(demoSpeed)}if(part==='F'&&phase==='ANIMATING'){if(paused)music.pause();else music.play().catch(()=>{})}last=0;log(paused?'pause':'resume');ui()};
$('#restart').onclick=()=>{CandidateTurn.release();CandidateTurn.prepare();stopMusic();paused=false;opened=false;events.length=0;enter('A');log('restart')};
$('#progress').oninput=()=>{if(!['ANIMATING','FINISHED'].includes(phase))return;music.pause();paused=true;time=Math.min(duration(part),Math.max(0,Number($('#progress').value)));if(part==='F')music.currentTime=time;last=0;visual();ui();log('seek')};
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{stopMusic();paused=false;let id=b.dataset.jump;if(['E','F'].includes(id)&&!opened)id='D';enter(id);log('jump')});
function tick(now){if(!alive)return;if(!paused&&['ANIMATING','PRESENTING','RISING'].includes(phase)){if(part==='F'&&phase==='ANIMATING')time=music.currentTime;else if(last)time=Math.min(duration(part),time+(now-last)/1000);last=now;visual();ui();if(phase==='RISING'&&time>=1.6){time=0;setPhase('PROMPTING')}else if(phase==='PRESENTING'&&time>=1.4){time=0;setPhase('DEMONSTRATING')}else if(phase==='ANIMATING'&&time>=duration(part))finish()}else last=0;raf=requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){CandidateTurn.release();music.pause();stopDemo();talking(false);paused=true;last=0;ui()}});
window.addEventListener('pagehide',()=>{CandidateTurn.release();stopDemo();stopMusic();alive=false;cancelAnimationFrame(raf);resize.disconnect();effects.dispose();renderer.dispose()});
window.CandidateScene3={dispose(){CandidateTurn.release();stopDemo();stopMusic();alive=false;cancelAnimationFrame(raf);resize.disconnect();effects.dispose();renderer.dispose()}};
window.scene3Preview={getState:()=>({part,phase,paused,opened,time,completionReason,events:events.slice()}),durations:renderer.durations};
$('#music-play').onclick=()=>{music.play().then(()=>{paused=false;$('#music-play').hidden=true;last=0;ui()})};
for(const id of ['normal','slow','pause','restart'])$('#'+id).disabled=true;$('#mic-start').onclick=()=>{if(!$('#mic-start').disabled){$('#mic-start').disabled=true;for(const id of ['normal','slow','pause','restart'])$('#'+id).disabled=false;CandidateTurn.prepare();enter('A');raf=requestAnimationFrame(tick)}};$('#phase').textContent='請先按「開始第三關收音驗收」';
})();


