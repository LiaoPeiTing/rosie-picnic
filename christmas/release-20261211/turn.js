/* Independent release-blocker fix. Numeric volume endpoint only; never records audio. */
(()=>{'use strict';
let generation=0,listener=null,pending=false,attempts=0,activeTask=null,receipt=null;
const events=[];let panel=null,preparing=null;
if(typeof document!=='undefined'&&document.createElement){const detail=document.createElement('details'),summary=document.createElement('summary');summary.textContent='收音與任務推進紀錄（含來源與時間）';detail.open=true;panel=document.createElement('pre');panel.id='mic-audit-events';const save=document.createElement('button');save.textContent='下載本頁事件紀錄';save.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(events,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='mic-task-events-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};detail.append(summary,save,panel);document.querySelector('main')?.append(detail);}
function record(type,data={}){const e={seq:events.length+1,at:new Date().toISOString(),ms:performance.now(),type,turn:generation,task:activeTask,...data};events.push(e);if(panel)panel.textContent=events.slice(-80).map(x=>JSON.stringify(x)).join('\n');return e;}
function mediaBusy(){const seen=new Set();function scan(w,depth){if(!w||seen.has(w)||depth>3)return false;seen.add(w);try{if(w.Xmas?.Sound?.active===true)return true;for(const a of w.document?.querySelectorAll?.('audio,video')||[])if(a.paused===false&&a.ended!==true)return true;for(const f of w.document?.querySelectorAll?.('iframe')||[])if(scan(f.contentWindow,depth+1))return true;}catch{}return false;}if(scan(window,0))return true;try{if(window.parent!==window&&window.parent.CandidateShell?.isAudioBusy?.())return true}catch{}return false;}
function cancel(){generation++;receipt=null;listener?.cancel();listener=null;pending=false;record('TURN_CANCEL');}
function prepare(){Xmas.Sound.unlock();if(!preparing){const current=Promise.resolve(Xmas.Voice.initMic());preparing=current;current.then(()=>{if(preparing===current)preparing=null},()=>{if(preparing===current)preparing=null})}return preparing;}
function release(){cancel();preparing=null;Xmas.Voice.releaseMic();record('MIC_SESSION_RELEASE');}
async function demonstrate(o){
 record('DEMO_REQUEST',{task:o.task,speed:o.speed});
 const result=await Xmas.Voice.speak(o.text,{who:'pip',rate:o.speed==='slow'?0.7:0.9,onPlayback:active=>{o.onPlayback?.(active);if(active)record('DEMO_PLAYING',{task:o.task});}});
 if(!o.enabled())return;
 if(result?.nativeEnded===true){record('DEMO_ENDED',{task:o.task});o.ended();}
 else{record('DEMO_NOT_COMPLETED',{task:o.task,reason:result?.reason||'unknown'});o.failed?.();}
}
/* 2026-12-11 Claude：第二、三關加入瀏覽器語音辨識。
   heard-speech＝關鍵字都說對；spoken-retry-pass＝有出聲但講錯第3次，自動過關；heard-volume＝不支援辨識時的音量模式。
   完全沒聲音永遠不會產生收據，所以不會自動過關。 */
const SPOKEN_SOURCES=['heard-volume','heard-speech','spoken-retry-pass'];
const wrongCounts=new Map();
function consume(proof){const ok=proof===receipt&&proof?.turn===generation&&SPOKEN_SOURCES.includes(proof.source);if(ok&&proof.task)wrongCounts.delete(proof.task);receipt=null;return ok;}
async function start(o){
 cancel();activeTask=o.task||'unspecified';attempts=0;const token=generation;pending=true;record('TURN_START');
 o.status('正在準備麥克風；未出聲不會自動過關，家長協助隨時可用。');
 let result;try{result=await prepare()}catch{result='error'}
 if(token!==generation||!o.enabled())return;
 pending=false;record('MIC_PERMISSION_RESULT',{result,mic:Xmas.Voice.mic});
 if(Xmas.Voice.mic!=='ready'){o.status('麥克風未就緒，停在本句；可檢查權限、重聽或按家長協助。');record('WAITING_FOR_PARENT_OR_RETRY');return;}
 const speechTask=window.XmasSpeech?.TASKS?.[activeTask];
 function speechWait(){
  if(token!==generation||!o.enabled())return;
  o.status('Your turn, Stephanie!');record('SPEECH_LISTEN_START',{wrong:wrongCounts.get(activeTask)||0});
  listener=XmasSpeech.listen({isEnabled:()=>token===generation&&o.enabled()&&!mediaBusy()});
  listener.promise.then(async r=>{
   if(token!==generation||!o.enabled())return;listener=null;
   if(r.kind==='fatal'){record('SPEECH_UNAVAILABLE_FALLBACK_VOLUME',{reason:r.reason});wait();return;}
   if(r.kind==='cancelled'){if(mediaBusy())setTimeout(speechWait,400);return;}
   if(r.kind==='silence'){record('SPEECH_NO_VOICE_KEEP_WAITING',{reason:r.reason});speechWait();return;}
   const m=XmasSpeech.match(activeTask,r.alternatives);
   if(m.allow){receipt=Object.freeze({source:'heard-speech',turn:token,task:activeTask,heard:m.heard});record('SPEECH_MATCH',{heard:m.heard});o.complete('heard-speech',receipt);return;}
   const wrong=(wrongCounts.get(activeTask)||0)+1;wrongCounts.set(activeTask,wrong);
   record('SPEECH_TRY_AGAIN',{heard:m.heard,missing:m.missing,wrong});
   if(wrong>=3){receipt=Object.freeze({source:'spoken-retry-pass',turn:token,task:activeTask,heard:m.heard});record('SPEECH_THIRD_TRY_PASS',{heard:m.heard});o.complete('spoken-retry-pass',receipt);return;}
   XmasSpeech.flash(m.missing);o.status("Let's say it together!");
   if(typeof o.redemo==='function'){o.redemo();return;}
   await Xmas.Voice.speak(speechTask.text,{who:'pip',rate:0.9});
   speechWait();
  });
 }
 if(speechTask&&window.XmasSpeech?.supported){speechWait();return;}
 function wait(){
  if(token!==generation||!o.enabled())return;
  let evidence=null,lastUtterance='',wasBusy=false;
  o.status('Your turn, Stephanie! 說完後安靜約700ms。沒有發聲會持續等待，不會自動過關。');record('ANALYSIS_START',{attempt:attempts+1});
  listener=Xmas.Voice.listenLoud({
   isEnabled:()=>{const busy=mediaBusy();if(busy!==wasBusy){record(busy?'OUTPUT_AUDIO_BLOCK':'OUTPUT_AUDIO_RELEASE');wasBusy=busy;}const allowed=token===generation&&o.enabled()&&!busy;if(!allowed)evidence=null;return allowed;},
   onLevel:lv=>o.level?.(lv),
   onPhase:s=>{
    if(token!==generation||!o.enabled())return;
    if(s.phase==='blocked'||s.micReady!==true)evidence=null;
    if(s.utterance!==lastUtterance){lastUtterance=s.utterance;if(lastUtterance==='speaking')record('VOICE_START');else if(lastUtterance==='ending')record('WAITING_END_SILENCE');}
    if(s.heard===true&&s.micReady===true&&s.voicedMs>=Xmas.MIC_CONFIG.minVoicedMs&&s.quietMs>=Xmas.MIC_CONFIG.endSilenceMs&&!mediaBusy()){evidence={source:'heard-volume',turn:token,voicedMs:s.voicedMs,quietMs:s.quietMs,threshold:s.threshold};record('ENDPOINT_EVIDENCE',evidence);}
    if(s.noisy)o.status('環境有點吵；可降低背景聲或使用家長協助。不判斷英文是否正確。');
   }
  });
  listener.promise.then(heard=>{
   if(token!==generation||!o.enabled())return;listener=null;
   if(heard===true&&evidence&&Xmas.Voice.mic==='ready'&&!mediaBusy()){receipt=Object.freeze(evidence);record('MICROPHONE_TURN_COMPLETE',evidence);o.complete('heard-volume',receipt);return;}
   attempts++;record(heard===true?'UNPROVEN_SIGNAL_REJECTED':'NO_VOICE_TIMEOUT',{attempt:attempts,action:'stay-on-current-task'});o.status('還在等你說這一句；沒有出聲不會過關。可再試一次、重聽，或請家長協助。');wait();
  });
 }wait();
}
window.CandidateTurn={demonstrate,start,cancel,prepare,release,consume,record,mediaBusy,get events(){return events.slice()},get pending(){return pending},get attempts(){return attempts}};
window.addEventListener('pagehide',release);
})();

