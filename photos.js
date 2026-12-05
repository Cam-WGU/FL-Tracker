/* photos.js: the Photos tab (progress photos behind a 4-digit PIN).

   How it works
   - Photos are saved in this browser only (IndexedDB). They are NOT uploaded,
     NOT synced to the Gist and NOT in the Export my log file. Clearing the
     browser's site data deletes them, so save copies you care about with the
     Save button in the photo viewer.
   - Each photo is shrunk to 1600 px (JPEG) when added, plus a small thumbnail.
   - Each photo keeps the date and time it was uploaded, a pose label
     (Front / Side / Back / Other) and an optional note.
   - The PIN is stored as a salted hash (PBKDF2), never as the digits. It is a
     lock on the screen, not encryption: photos are stored unencrypted, so it
     keeps people out of the app, not out of the browser's storage.
   - The tab locks again when you leave it, on "Lock now", and after the page
     has been in the background for 60 seconds.
   - After 5 wrong PINs the tab makes you wait (30 s, then longer).
   - Forgot the PIN: the lock screen has an "Erase photos and reset" link. That
     deletes all photos, because there is no other way past the lock.
   Loads after app.js (it uses el and $). */
const Photos=(()=>{
 const CFGKEY='flp_photos_v1',DBN='flp_photos',STORE='photos';
 const POSES=['Front','Side','Back','Other'];
 let cfg=loadCfg();                 // {salt, hash, fails, lockUntil}; empty until a PIN is set
 let unlocked=false,items=[],pose='All',cmp=false,picks=[],hiddenAt=0,msg={t:'',bad:false};
 const api={};

 /* ---------- PIN ---------- */
 function loadCfg(){try{return JSON.parse(localStorage.getItem(CFGKEY))||{}}catch(e){return {}}}
 function saveCfg(){try{localStorage.setItem(CFGKEY,JSON.stringify(cfg))}catch(e){}}
 const cr=()=>window.crypto||globalThis.crypto;
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function hashPin(pin,saltHex){
  const key=await cr().subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  const salt=Uint8Array.from(saltHex.match(/../g).map(h=>parseInt(h,16)));
  return hex(await cr().subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},key,256));
 }
 async function setPin(pin){
  const salt=hex(cr().getRandomValues(new Uint8Array(16)));
  cfg={salt,hash:await hashPin(pin,salt),fails:0,lockUntil:0};saveCfg();
 }
 // checkPin: 'ok', 'bad' or 'wait' (too many tries; see cfg.lockUntil)
 async function checkPin(pin){
  if(Date.now()<(cfg.lockUntil||0))return 'wait';
  if(await hashPin(pin,cfg.salt)===cfg.hash){cfg.fails=0;cfg.lockUntil=0;saveCfg();return 'ok'}
  cfg.fails=(cfg.fails||0)+1;
  if(cfg.fails>=5)cfg.lockUntil=Date.now()+Math.min(900,30*Math.pow(2,cfg.fails-5))*1000;
  saveCfg();return cfg.lockUntil>Date.now()?'wait':'bad';
 }
 const goodPin=p=>/^\d{4}$/.test(p);

 /* ---------- storage (IndexedDB) ---------- */
 function openDb(){return new Promise((res,rej)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
 async function tx(mode,fn){const d=await openDb();return new Promise((res,rej)=>{const t=d.transaction(STORE,mode);const out=fn(t.objectStore(STORE));t.oncomplete=()=>{d.close();res(out&&out.result)};t.onerror=()=>{d.close();rej(t.error)};t.onabort=()=>{d.close();rej(t.error)}})}
 const dbAll=()=>tx('readonly',s=>s.getAll());
 const dbPut=o=>tx('readwrite',s=>s.put(o));
 const dbDel=id=>tx('readwrite',s=>s.delete(id));
 const dbClear=()=>tx('readwrite',s=>s.clear());

 /* ---------- adding photos ---------- */
 // resize(file): shrink to 1600 px JPEG plus a 360 px thumbnail. Returns {buf, thumb, w, h}.
 api.resize=async function(file){
  const url=URL.createObjectURL(file);
  try{
   const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Could not read that image'));i.src=url});
   const draw=max=>{const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c};
   const big=draw(1600),small=draw(360);
   const blob=await new Promise(r=>big.toBlob(r,'image/jpeg',0.85));
   return {buf:await blob.arrayBuffer(),thumb:small.toDataURL('image/jpeg',0.7),w:big.width,h:big.height};
  }finally{URL.revokeObjectURL(url)}
 };
 // add: save one photo. The upload date is "now" and is stored as an ISO timestamp.
 api.add=async function(file,poseName){
  const r=await api.resize(file);
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  await dbPut({id,up:new Date().toISOString(),pose:poseName||'Front',note:'',buf:r.buf,thumb:r.thumb,w:r.w,h:r.h});
  return id;
 };

 /* ---------- dates ---------- */
 const dayKey=iso=>{const d=new Date(iso);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const fmtDay=iso=>new Date(iso).toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
 const fmtFull=iso=>fmtDay(iso)+', '+new Date(iso).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
 const daysBetween=(a,b)=>Math.round((new Date(dayKey(b)+'T12:00:00')-new Date(dayKey(a)+'T12:00:00'))/86400000);

 /* ---------- screens ---------- */
 function say(t,bad){msg={t,bad:!!bad};const m=document.getElementById('pmsg');if(m){m.textContent=t;m.className='small pmsg'+(bad?' bad':'')}}
 const msgEl=()=>el('p',{id:'pmsg',class:'small pmsg'+(msg.bad?' bad':'')},msg.t);
 function pinBox(id,label){return el('label',{class:'pinl'},label,el('input',{id,class:'pin',type:'password',inputmode:'numeric',pattern:'[0-9]*',maxlength:'4',autocomplete:'off',autocapitalize:'off','aria-label':label}))}
 const val=id=>document.getElementById(id).value;

 function setupView(){
  return [el('h2',null,'Progress photos'),
   el('div',{class:'card pinc'},
    el('p',null,el('b',null,'Set a 4-digit PIN '),'to lock this tab. You will need it every time you open Photos.'),
    pinBox('pin1','New PIN'),pinBox('pin2','Repeat PIN'),
    el('button',{class:'btn primary',onclick:async()=>{
      const a=val('pin1'),b=val('pin2');
      if(!goodPin(a))return say('Use exactly 4 digits.',true);
      if(a!==b)return say('The two PINs do not match.',true);
      if(!cr()||!cr().subtle)return say('This browser blocks secure PIN storage on this page. Open the https link instead.',true);
      await setPin(a);unlocked=true;say('');render();
    }},'Save PIN'),msgEl()),
   privacyNote()];
 }
 function lockView(){
  const tryPin=async()=>{
   const v=val('pinu');if(!goodPin(v))return;
   const r=await checkPin(v);
   if(r==='ok'){unlocked=true;say('');return render()}
   if(r==='wait')say('Too many wrong PINs. Try again in '+Math.ceil((cfg.lockUntil-Date.now())/1000)+' seconds.',true);
   else say('Wrong PIN. '+(5-cfg.fails)+' tries left before a wait.',true);
   document.getElementById('pinu').value='';
  };
  const inp=pinBox('pinu','PIN');
  inp.querySelector('input').addEventListener('input',e=>{if(e.target.value.length===4)tryPin()});
  return [el('h2',null,'Progress photos'),
   el('div',{class:'card pinc'},el('p',null,el('b',null,'Locked. '),'Enter your 4-digit PIN.'),inp,
    el('button',{class:'btn primary',onclick:tryPin},'Unlock'),msgEl(),
    el('p',{class:'small'},el('a',{href:'#photos',onclick:async ev=>{ev.preventDefault();
      if(confirm('Forgot the PIN? This ERASES all progress photos and the PIN so you can start over. Continue?')){await dbClear();cfg={};saveCfg();items=[];unlocked=false;say('');render()}}},'Forgot PIN? Erase photos and reset'))),
   privacyNote()];
 }
 function privacyNote(){return el('p',{class:'small mute'},'Photos stay on this device only. They are not uploaded, not synced and not in the exported log. The PIN locks the screen; it does not encrypt the files.')}

 function galleryView(){
  const fileIn=el('input',{type:'file',accept:'image/*',multiple:true,style:'display:none',onchange:async ev=>{
    const files=[...ev.target.files];ev.target.value='';if(!files.length)return;
    const p=document.getElementById('ppose').value;let n=0;
    for(const f of files){say('Saving photo '+(n+1)+' of '+files.length+'...');try{await api.add(f,p);n++}catch(e){say('Could not add '+(f.name||'a photo')+': '+e.message,true);return}}
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
    say('Added '+n+' photo'+(n===1?'':'s')+' on '+fmtDay(new Date().toISOString())+'.');refresh();
  }});
  const poseSel=el('select',{id:'ppose','aria-label':'Pose for new photos'},POSES.map(p=>el('option',{value:p},p)));
  return [
   el('div',{class:'row'},el('h2',{style:'margin:4px 0'},'Progress photos'),el('button',{class:'btn small',onclick:lock},'Lock now')),
   el('div',{class:'card'},
    el('div',{class:'sr'},el('label',null,'Pose',poseSel),el('label',{class:'btn primary'},'Add photos',fileIn)),
    el('p',{class:'small mute'},'Each photo is stamped with the date and time you upload it. Pick Front, Side or Back first so they line up later.'),msgEl()),
   el('div',{class:'pill'},['All'].concat(POSES).map(p=>el('button',{class:pose===p?'on':'',onclick:()=>{pose=p;picks=[];refresh()}},p)).concat([
     el('button',{class:cmp?'on':'',onclick:()=>{cmp=!cmp;picks=[];refresh()}},cmp?'Compare: pick 2':'Compare')])),
   el('div',{id:'pgrid'}),
   el('details',null,el('summary',null,'Change PIN'),
    pinBox('pinc0','Current PIN'),pinBox('pinc1','New PIN'),pinBox('pinc2','Repeat new PIN'),
    el('button',{class:'btn small',onclick:async()=>{
      if(!goodPin(val('pinc1')))return say('The new PIN needs exactly 4 digits.',true);
      if(val('pinc1')!==val('pinc2'))return say('The new PINs do not match.',true);
      if(await checkPin(val('pinc0'))!=='ok')return say('Current PIN is wrong.',true);
      await setPin(val('pinc1'));['pinc0','pinc1','pinc2'].forEach(i=>document.getElementById(i).value='');say('PIN changed.');
    }},'Save new PIN')),
   privacyNote()];
 }

 // refresh: reload the photos from storage and redraw the grid
 async function refresh(){
  const g=document.getElementById('pgrid');if(!g)return;
  try{items=(await dbAll()).sort((a,b)=>b.up<a.up?-1:b.up>a.up?1:0)}catch(e){g.replaceChildren(el('p',{class:'small pmsg bad'},'Could not open photo storage: '+e.message));return}
  const first=items.length?items[items.length-1].up:null;
  const shown=items.filter(x=>pose==='All'||x.pose===pose);
  if(!shown.length){g.replaceChildren(el('p',{class:'mute'},items.length?'No '+pose+' photos yet.':'No photos yet. Pick a pose and tap Add photos.'));return}
  const groups=[];shown.forEach(x=>{const k=dayKey(x.up);let G=groups[groups.length-1];if(!G||G.k!==k){G={k,up:x.up,list:[]};groups.push(G)}G.list.push(x)});
  g.replaceChildren(...groups.map(G=>{
   const d=daysBetween(first,G.up);
   return el('div',{class:'pday'},
    el('h3',null,fmtDay(G.up),' ',el('span',{class:'tag'},d===0?'Day 0':'Day '+d)),
    el('div',{class:'pgrid'},G.list.map(x=>el('button',{class:'pt'+(picks.includes(x.id)?' sel':''),'aria-label':x.pose+' photo uploaded '+fmtFull(x.up),onclick:()=>tap(x)},
     el('img',{src:x.thumb,alt:''}),el('span',{class:'pl'},x.pose)))));
  }));
 }
 function tap(x){
  if(!cmp)return viewer(x.id);
  picks=picks.includes(x.id)?picks.filter(i=>i!==x.id):picks.concat(x.id).slice(-2);
  if(picks.length===2)return compare();
  refresh();
 }

 /* ---------- full-screen viewer and compare ---------- */
 let urls=[];
 const imgUrl=x=>{const u=URL.createObjectURL(new Blob([x.buf],{type:'image/jpeg'}));urls.push(u);return u};
 function closeOverlay(){const o=document.getElementById('pview');if(o)o.remove();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 // overlay(build): close any open one first, THEN call build() to make the contents (it makes image URLs, which closeOverlay would revoke)
 function overlay(build){closeOverlay();const o=el('div',{id:'pview',class:'pview',role:'dialog','aria-modal':'true'},...build());document.body.append(o);o.scrollTop=0;return o}
 function viewer(id){
  const list=items.filter(x=>pose==='All'||x.pose===pose);
  const i=list.findIndex(x=>x.id===id);if(i<0)return;const x=list[i];
  const nav=d=>()=>{const n=list[i+d];if(n)viewer(n.id)};
  const poseSel=el('select',{'aria-label':'Pose',onchange:async ev=>{x.pose=ev.target.value;await dbPut(x);refresh()}},POSES.map(p=>el('option',{value:p,selected:p===x.pose},p)));
  poseSel.value=x.pose;
  overlay(()=>[
   el('div',{class:'pvbar'},el('button',{class:'btn small',onclick:closeOverlay},'Close'),
    el('span',{class:'sp'}),el('button',{class:'btn small',disabled:i>=list.length-1,onclick:nav(1)},'Older'),el('button',{class:'btn small',disabled:i<=0,onclick:nav(-1)},'Newer')),
   el('img',{class:'pbig',src:imgUrl(x),alt:x.pose+' progress photo'}),
   el('p',null,el('b',null,'Uploaded '),fmtFull(x.up)),
   el('div',{class:'sr'},el('label',null,'Pose',poseSel),
    el('label',{style:'flex:1;min-width:160px'},'Note',el('input',{type:'text',value:x.note||'','aria-label':'Note',placeholder:'e.g. morning, fasted, 165 lb',onchange:async ev=>{x.note=ev.target.value.trim();await dbPut(x)}}))),
   el('div',{class:'sr',style:'margin-top:10px'},el('a',{class:'btn small',href:imgUrl(x),download:'progress-'+dayKey(x.up)+'-'+x.pose.toLowerCase()+'.jpg'},'Save to device'),
    el('button',{class:'btn small',onclick:async()=>{if(confirm('Delete this photo? This cannot be undone.')){await dbDel(x.id);closeOverlay();picks=[];refresh()}}},'Delete'))]);
 }
 function compare(){
  const two=picks.map(id=>items.find(x=>x.id===id)).filter(Boolean).sort((a,b)=>a.up<b.up?-1:1);
  if(two.length<2)return;
  const col=x=>el('div',{class:'pcol'},el('img',{class:'pbig',src:imgUrl(x),alt:x.pose+' photo'}),el('div',{class:'small'},el('b',null,x.pose),' ',fmtDay(x.up)));
  overlay(()=>[el('div',{class:'pvbar'},el('button',{class:'btn small',onclick:()=>{closeOverlay();picks=[];refresh()}},'Close'),
   el('span',{class:'sp'}),el('span',{class:'small mute'},daysBetween(two[0].up,two[1].up)+' days apart')),
   el('div',{class:'pcmp'},col(two[0]),col(two[1]))]);
 }

 /* ---------- lock / render ---------- */
 function lock(){unlocked=false;items=[];picks=[];cmp=false;closeOverlay();say('');render()}
 function render(){
  const c=document.getElementById('tab-photos');if(!c)return;
  c.replaceChildren(...(!cfg.hash?setupView():!unlocked?lockView():galleryView()));
  if(unlocked)refresh();
 }
 window.addEventListener('hashchange',()=>{if(unlocked&&(location.hash||'')!=='#photos')lock()});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)hiddenAt=Date.now();
  else if(unlocked&&hiddenAt&&Date.now()-hiddenAt>60000)lock();
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeOverlay()});

 api.render=render;api.lock=lock;api.cfg=()=>cfg;api.isUnlocked=()=>unlocked;api.refresh=refresh;
 render();
 return api;
})();
