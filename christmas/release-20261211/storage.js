/* Canonical key is read-only until the candidate is approved for official use. */
(function(root){'use strict';
const ORIGINAL_KEY='pip-christmas-stickers-v1',KEY='rosie-christmas-stickers-v1';
function open(storage,key=KEY){let data,error=null,sourceRaw=null;try{const cached=storage.getItem(key);if(cached)data=JSON.parse(cached);else{sourceRaw=storage.getItem(ORIGINAL_KEY);const imported=JSON.parse(sourceRaw||'{}');if(!imported||typeof imported!=='object'||Array.isArray(imported))throw Error('Invalid original collection');data={stickers:{...imported},completed:{...(imported.reindeer&&imported.santa?{1:true}:{}),...(imported.snowman&&imported.hat&&imported.scarf?{2:true}:{})},sourceKey:ORIGINAL_KEY,sourceRaw};storage.setItem(key,JSON.stringify(data));}if(!data||!data.stickers||typeof data.stickers!=='object'||Array.isArray(data.stickers)||(data.completed!=null&&(typeof data.completed!=='object'||Array.isArray(data.completed))))throw Error('Invalid candidate collection');data.completed=data.completed||{};}catch(e){error=e.message;data={stickers:{},completed:{},readFailed:true};}
return {key,sourceKey:ORIGINAL_KEY,get data(){return data},get error(){return error},save(){if(data.readFailed)return false;try{storage.setItem(key,JSON.stringify(data));return true}catch(e){error=e.message;return false}},award(id){if(data.stickers[id])return false;data.stickers[id]=true;this.save();return true}};}
const api={open,ORIGINAL_KEY,KEY};if(typeof module!=='undefined')module.exports=api;else root.CandidateStorage=api;
})(typeof window!=='undefined'?window:globalThis);

