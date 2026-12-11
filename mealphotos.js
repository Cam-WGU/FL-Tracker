/* mealphotos.js: photos for the Meals library and the Recipes tab.

   Two kinds of photo, shown in this order:
   1. YOUR photo: tap "Add my photo" on a meal or recipe. It is shrunk to 900 px and saved in this
      browser only (IndexedDB), like the progress photos. It is NOT uploaded, NOT synced and NOT in
      Export my log, so clearing the browser data deletes it.
   2. An example photo from Wikimedia Commons (mealimgs.js, MEALIMGS). These are only examples of the
      dish, hot-linked from Wikimedia, and each shows its author and licence under the picture.
   Keys: 'm:<meal id>' for the Meals library (for example 'm:D1'), 'r:<recipe name>' for recipes.
   Loads after app.js (it uses el). app.js calls MealPics.block(key,name) and MealPics.url(key). */
var MealPics=(()=>{
 const DBN='flp_mealpics',ST='p';let db=null;const urls={};const api={};
 const STOCK=(typeof MEALIMGS!=='undefined')?MEALIMGS:{};
 function openDb(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('no idb'));const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
 const store=mode=>db.transaction(ST,mode).objectStore(ST);
 function loadAll(){return new Promise(res=>{const q=store('readonly').openCursor();q.onsuccess=()=>{const c=q.result;if(c){urls[c.key]=URL.createObjectURL(c.value);c.continue()}else res()};q.onerror=()=>res()})}
 function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();
  im.onload=()=>{const s=Math.min(1,900/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(b=>b?res(b):rej(new Error('encode')),'image/jpeg',0.82)};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('read'))};im.src=u})}
 api.url=key=>urls[key]||(STOCK[key]&&STOCK[key].u)||null;
 api.has=key=>!!urls[key];
 api.set=(key,file)=>shrink(file).then(b=>new Promise((res,rej)=>{const q=store('readwrite').put(b,key);q.onsuccess=()=>{if(urls[key])URL.revokeObjectURL(urls[key]);urls[key]=URL.createObjectURL(b);res()};q.onerror=()=>rej(q.error)}));
 api.remove=key=>new Promise(res=>{const q=store('readwrite').delete(key);q.onsuccess=q.onerror=()=>{if(urls[key]){URL.revokeObjectURL(urls[key]);delete urls[key]}res()}});
 // block: the picture (yours, else the example), its credit line, and the Add / Replace / Remove buttons.
 // It redraws only itself after a change, so an open recipe stays open.
 api.block=(key,name)=>{
  const wrap=el('div',{class:'mblock'});
  const draw=()=>{
   const mine=urls[key],st=STOCK[key],kids=[];
   if(mine||st){
    kids.push(el('img',{class:'mpic',src:mine||st.u,alt:name,loading:'lazy'}));
    kids.push(el('div',{class:'small mute mcred'},mine?'Your photo.':['Example photo, not your exact meal. Photo: ',el('a',{href:st.p,target:'_blank',rel:'noopener'},st.a||'Wikimedia Commons'),', '+st.l+', via Wikimedia Commons.']));
   }
   if(db){
    const inp=el('input',{type:'file',accept:'image/*',style:'display:none',onchange:ev=>{const f=ev.target.files[0];if(!f)return;api.set(key,f).then(()=>{draw();const t=wrap.closest&&wrap.closest('details');if(t){const im=t.querySelector('summary .rthumb');if(!im){const ic=t.querySelector('summary .ico');if(ic)ic.replaceWith(el('img',{class:'rthumb',src:urls[key],alt:''}))}else im.src=urls[key]}}).catch(()=>alert('That photo could not be saved on this device.'))}});
    kids.push(el('div',{class:'mrow'},el('label',{class:'btn small'},mine?'Replace my photo':'Add my photo',inp),mine?el('button',{class:'btn small',onclick:()=>{api.remove(key).then(draw)}},'Remove my photo'):null));
   }
   wrap.replaceChildren(...kids);
  };
  draw();return wrap};
 // Draw once now (example photos work without storage), then again once your own photos have loaded.
 const redraw=()=>{try{renderMeals();renderRecipes()}catch(e){}};
 setTimeout(redraw,0); // after MealPics is assigned
 openDb().then(d=>{db=d;return loadAll()}).then(redraw).catch(()=>{});
 return api;
})();
