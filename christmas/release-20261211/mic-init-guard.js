/* Independent copy only. No recorder or new getUserMedia request. */
(()=>{'use strict';
const V=Xmas.Voice,init=V.initMic.bind(V),release=V.releaseMic.bind(V);
const waits=new Set(),permissionWaitMs=15000;
function clear(result){for(const w of [...waits])w.finish(result)}
V.releaseMic=function(){release();clear('idle')};
V.initMic=function(){return new Promise(resolve=>{
 let done=false,timer;const w={finish(result){if(done)return;done=true;clearTimeout(timer);waits.delete(w);resolve(result)}};
 waits.add(w);timer=setTimeout(()=>{release();clear('timeout');},permissionWaitMs);
 try{Promise.resolve(init()).then(w.finish,()=>w.finish('error'))}catch{w.finish('error')}
})};
window.MicInitGuard=Object.freeze({permissionWaitMs});
})();
