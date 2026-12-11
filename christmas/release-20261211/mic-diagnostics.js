/* Local numeric diagnostics only: no audio recording, no speech recognition. */
(()=>{'use strict';const V=Xmas.Voice,init=V.initMic.bind(V),listen=V.listenLoud.bind(V);
const box=document.createElement('details');box.open=true;box.id='mic-diagnostics';
const title=document.createElement('summary');title.textContent='真人收音狀態（僅音量，不辨識英文）';
const status=document.createElement('p'),meter=document.createElement('meter'),events=document.createElement('pre'),enable=document.createElement('button');
enable.textContent='啟用／恢復麥克風收音';
meter.min=0;meter.max=1;meter.value=0;meter.style.width='min(400px,90%)';
box.append(title,status,meter,enable,events);document.querySelector('main').append(box);
let rows=[],last='',live=false,run=0;
function log(type){rows.push(new Date().toLocaleTimeString()+' '+type);events.textContent=rows.slice(-12).join('\n')}
function show(s){const ctx=Xmas.Sound.ctx();enable.hidden=ctx?.state==='running'&&(!live||V.mic==='ready');const text=`麥克風：${V.mic}｜輸入：${V.microphoneInfo?.().label||'未提供'}｜音訊分析：${ctx?.state||'無'}｜${s||'尚未開放收音，請先開始本關，等待 Rosie 示範結束'}`;status.textContent=text;const category=s?.split('｜')[0];if(category&&category!==last){last=category;log(category)}}
enable.onclick=()=>{const ctx=Xmas.Sound.unlock();Promise.resolve(ctx?.state==='suspended'?ctx.resume():undefined).then(async()=>{if(live&&V.mic!=='ready')await V.initMic();show(live?'等待 Stephanie 說話':'請先開始本關，等待 Rosie 示範結束')}).catch(()=>show('請確認瀏覽器麥克風權限，或使用家長協助'))};
V.initMic=async function(){log('開始請求麥克風');const result=await init();show(result==='timeout'?'權限等待逾時，可使用家長協助':'等待收音分析');return result};
V.listenLoud=function(o={}){const token=++run;live=true;show('分析開始');const control=listen({...o,isEnabled:()=>token===run&&!!o.isEnabled?.()&&Xmas.Sound.ctx()?.state==='running',onLevel(v){if(token===run)meter.value=v;o.onLevel?.(v)},onPhase(s){if(token!==run)return;show(Xmas.Sound.ctx()?.state!=='running'?'分析暫停，請按「啟用／恢復麥克風收音」':s.phase==='listening'?(s.utterance==='speaking'?'正在偵測發聲':s.utterance==='ending'?'等待700ms安靜結束':'等待 Stephanie 說話'):'準備／校正環境音');o.onPhase?.(s)}});control.promise.then(heard=>{if(token!==run)return;live=false;meter.value=0;show(heard?'音量回合完成（不是英文辨識）':'本次分析已停止／等待重新開始')});return control};
show();window.addEventListener('pagehide',()=>{meter.value=0});
})();
