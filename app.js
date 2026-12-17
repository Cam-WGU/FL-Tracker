/* app.js
   ==========================================================================
   App logic for the Fat Loss Plan tracker. Plan content (meals, schedules,
   lifts, groceries, guide text) lives in data.js. Styling lives in style.css.

   HOW THE APP WORKS
   - One state object, S, holds everything you log (week type, lift weights,
     checked groceries, weigh-ins, finished sessions). save() writes S to the
     browser's localStorage. Never rename the key 'flp_streamlined_v1' or
     existing logs will look empty.
   - Each tab has one render function (renderHome, renderWeek, renderLifts,
     renderMeals, renderRecipes, renderGroc, renderTrack, renderGuide, renderCal). A render
     function builds the whole tab from DATA and S, then swaps it into the
     matching <section id="tab-..."> in index.html.
   - To change something on screen: update S, call save(), then call the
     render function(s) for the tabs that show it.
   - Pages are switched by the URL hash (#home, #week, #cal, ...). The list of
     tabs is TABS below. To add a tab: add it to TABS, add a <section
     id="tab-NAME"> in index.html, write a renderNAME function, and call it
     from renderAll() at the bottom.

   SECTIONS (search for the banner comments)
     constants, storage, helpers, shell, schedule/session helpers, HOME,
     session completion log, SCHEDULE, LIFTS, MEALS, GROCERIES, TRACKING,
     GUIDE, CALENDAR, boot
   Syncing between devices is in sync.js (it needs this file loaded first).
   ========================================================================== */
/* ---------- constants: edit these when your numbers change ----------
   TARGET = daily calories and macros (protein, fat, carbs in grams); shown on
            Today and used by the meal builder bars.
   START  = your starting weight and its date (the DEXA day). The weight chart
            and "to goal" numbers begin from it.
   GOAL   = goal weight in lb.
   DAYS   = day names; index 0 is Sunday (matches JavaScript's getDay()).
   WT     = week types: [key, button label]. The keys match data.js schedules.
   TABS   = tab list: [hash name, label]. Every tab must be in TABS.
   NAV    = what the top bar shows: a plain tab name (one button), or [group label, [tab names]]
            (one button that opens a drop-down). Change the grouping or order here. */
const TARGET={kcal:1617,p:163,f:41,c:148};
const START={date:'2026-12-03',w:165};
const GOAL=155;
const GOALDATE='2027-02-11';   // target date for the goal weight (10 weeks from the 3 Dec DEXA)
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const WT=[['five','5-day split'],['two','2-class'],['three','3-class']];
const TABS=[['home','Today'],['week','Schedule'],['cal','Calendar'],['lifts','Lifts'],['warm','Warm-up'],['meals','Meals'],['recipes','Recipes'],['groc','Groceries'],['track','Tracking'],['photos','Photos'],['guide','Guide'],['sync','Sync']];
const NAV=['home',['Train',['week','cal','lifts','warm']],['Food',['meals','recipes','groc']],['Progress',['track','photos','guide']],'sync'];

/* ---------- storage ----------
   S is the saved state. The line below sets safe defaults, the try block loads
   anything saved earlier over the top of them. Fields:
     wt      week type in use: 'five', 'two' or 'three'
     wk      lift week shown on the Lifts tab (1 to 4)
     prog    chosen program per week type (e.g. five1 or five2)
     sess    chosen session per program (e.g. Push)
     lifts   logged sets; 'r'+key holds an array of {w: weight, r: reps}
     groc    ticked grocery items, keyed 'storeIndex.itemIndex'
     weights weigh-ins as {d: 'YYYY-MM-DD', w: lb}
     done    finished sessions (see the session completion log below)
     sides   'Reps per arm' choice per exercise, keyed program|session|exerciseIndex
     exnote  status of an exercise for one week, keyed like lifts (program|session|index|week):
             {st: 'changed' | 'skipped' | 'sub', n: note text, sub: substitute name,
              o: true when 'Other' was picked in the substitute drop-down}.
             No entry means done as planned.
     archive finished 4-week lift blocks saved by the Start new block button (not used anywhere else). */
let S={wt:'five',wk:1,prog:{five:'five1',two:'two',three:'three'},sess:{},lifts:{},groc:{},gpick:{},gx:{},weights:[]};
try{const raw=localStorage.getItem('flp_streamlined_v1');if(raw)S=Object.assign(S,JSON.parse(raw))}catch(e){}
S.done=S.done||{};
S.sides=S.sides||{};S.xs=S.xs||{}; // extra and warm-up set counts: 'x|'+key and 'w|'+key
 // per-exercise override of the 'Reps per arm' setting (see renderLifts)
S.exnote=S.exnote||{}; // changed / skipped / substituted exercises (see renderLifts)
S.warm=S.warm||{};   // warm-ups marked done: {'YYYY-MM-DD|routine id': 1} (see renderWarm)
S.waist=S.waist||[]; // waist measurements as {d: date, w: inches} (Tracking tab)
S.over=S.over||{};   // calendar changes: {'YYYY-MM-DD': 'rest' | 'class' | 'lift:Session name' | 'both:Session name' (class + lift)} (see renderCal, dayInfo, todayRow)
S.carry=S.carry||{}; // last block's final numbers per exercise, shown as week 1 targets (see startNewBlock)
S.archive=S.archive||{}; // finished lift blocks, keyed by id: {d: date, lifts: {...}, exnote: {...}} (see startNewBlock)
// Write S to localStorage and tell sync.js about the change. Call this after every change to S.
const HEIGHT_DEFAULT=67; // 5 ft 7 in, used for the waist-to-height ratio unless you type another height
const hgt=()=>S.height||HEIGHT_DEFAULT;
function save(){try{localStorage.setItem('flp_streamlined_v1',JSON.stringify(S))}catch(e){}
 if(typeof Sync!=='undefined')Sync.changed()} // Sync (sync.js) uploads the change if sync is on

/* ---------- helpers ---------- */
// el(tag, props, ...children): small DOM builder used everywhere.
// props: class, onclick-style handlers (any key starting with "on"), or plain
// attributes. Children can be strings, nodes or arrays. Example:
//   el('button',{class:'btn',onclick:()=>alert('hi')},'Click me')
function el(tag,props,...kids){const e=document.createElement(tag);if(props)for(const k in props){const v=props[k];if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}for(const kid of kids.flat(Infinity)){if(kid==null||kid===false)continue;e.append(kid.nodeType?kid:document.createTextNode(String(kid)))}return e}
// Turns text containing [[label|url]] into text plus real links. Used for the grocery links.
function rich(t){const f=document.createDocumentFragment();const re=/\[\[(.*?)\|(.*?)\]\]/g;let i=0,m;while((m=re.exec(t))){if(m.index>i)f.append(t.slice(i,m.index));f.append(el('a',{href:m[2],target:'_blank',rel:'noopener'},m[1]));i=re.lastIndex}if(i<t.length)f.append(t.slice(i));return f}
// Bolds a short lead-in ("Best for muscle:") at the start of a bullet.
function lead(t){const m=t.match(/^(.{3,45}?:)\s/)||t.match(/^(.{3,75}?\.)\s/);return m?[el('b',null,m[1]+' '),t.slice(m[1].length+1)]:[t]}
// Builds a bulleted list from an array of strings.
function bullets(a){return el('ul',{class:'b'},a.map(t=>el('li',null,lead(t))))}
// table(headings, rows): builds a table. opts.rowProps(row,i) can add a class or click handler per row.
function table(head,rows,opts={}){const tb=el('table',null,el('thead',null,el('tr',null,head.map(h=>el('th',null,h)))),el('tbody',null,rows.map((r,i)=>{const tr=el('tr',opts.rowProps?opts.rowProps(r,i):null,r.map(c=>el('td',null,rich(String(c)))));return tr})));return el('div',{class:'tw'},tb)}
// Shortcut for document.getElementById.
const $=id=>document.getElementById(id);
// fmt: round and add thousands commas (1617 -> "1,617").
const fmt=n=>Math.round(n).toLocaleString();
// todayStr: today as YYYY-MM-DD in local time. All dates in S use this format.
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// dayAbbr: today as "Sun".."Sat".
const dayAbbr=()=>DAYS[new Date().getDay()];
// allMeals / mealById: flatten the meal library and look a meal up by id such as "B3".
const allMeals=()=>Object.values(DATA.meals).flat();
const mealById=id=>allMeals().find(m=>m.id===id);
// go: switch tab by setting the URL hash (showTab does the rest).
function go(tab){location.hash=tab}

/* ---------- shell ---------- */
// showTab: shows the tab named in the URL hash (unknown or empty falls back to Today) and redraws the top bar from NAV.
// A group button (Train, Food, Progress) is highlighted when one of its tabs is open and
// opens a small menu of its tabs when tapped. The menu is position:fixed so the bar's
// sideways scrolling cannot clip it. It closes on a pick, an outside tap, Escape or a tab change.
function closeMenu(){const m=document.getElementById('navmenu');if(m)m.remove();document.querySelectorAll('nav#tabs button[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'))}
function openMenu(btn,keys,cur){
 const was=document.getElementById('navmenu');closeMenu();if(was&&was.dataset.for===btn.textContent)return;   // second tap closes it
 const m=el('div',{id:'navmenu',class:'menu',role:'menu'},keys.map(k=>el('button',{role:'menuitem',class:k===cur?'on':'',onclick:()=>{closeMenu();go(k)}},TABS.find(t=>t[0]===k)[1])));
 m.dataset.for=btn.textContent;document.body.append(m);
 const r=btn.getBoundingClientRect();m.style.top=r.bottom+'px';m.style.left=Math.max(6,Math.min(r.left,window.innerWidth-m.offsetWidth-6))+'px';
 btn.setAttribute('aria-expanded','true');
}
function showTab(){
 closeMenu();
 const cur=TABS.some(t=>t[0]===(location.hash||'').slice(1))?location.hash.slice(1):'home';
 $('tabs').replaceChildren(...NAV.map(n=>{
  if(typeof n==='string')return el('button',{class:cur===n?'on':'',onclick:()=>go(n)},TABS.find(t=>t[0]===n)[1]);
  const b=el('button',{class:'dd'+(n[1].includes(cur)?' on':''),'aria-haspopup':'true','aria-expanded':'false'},n[0]);
  b.onclick=ev=>{ev.stopPropagation();openMenu(b,n[1],cur)};return b}));
 TABS.forEach(([k])=>$('tab-'+k).classList.toggle('on',cur===k));
 window.scrollTo(0,0);
 rtVis(cur);
}
document.addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
window.addEventListener('hashchange',showTab);

/* ---------- schedule/session helpers ---------- */
// sched: the schedule for the selected week type (rows of [day, session, notes]).
// progsFor / curProg / curSess: the lift program and session currently selected on the Lifts tab.
// matchSession: matches a schedule row such as "Push" to a lift session so Today can offer "Open Push lifts".
// todayRow / weekRow: today's schedule row, and a day's row in the meal week table.
const sched=()=>DATA.schedules[S.wt];
const progsFor=wt=>DATA.programs.filter(p=>p.group===wt);
const curProg=()=>{const l=progsFor(S.wt);return l.find(p=>p.id===S.prog[S.wt])||l[0]};
function curSess(){const p=curProg();const n=S.sess[p.id];return p.sessions.find(s=>s.name===n)||p.sessions[0]}
function matchSession(text){const p=curProg();let best=null;p.sessions.forEach(s=>{if(text.toLowerCase().startsWith(s.name.toLowerCase())&&(!best||s.name.length>best.name.length))best=s});return best}
// Calendar changes (S.over). ovLabel is the display name; ovParts lists the sessions it stands for (stored on a finished session
// (done key 'YYYY-MM-DD|ov|Name', used because a swapped-in session has no row in the schedule).
function ovLabel(v){return v==='rest'?'Rest day (changed)':v==='class'?'Class (swapped in)':v.indexOf('both:')===0?v.slice(5)+' + class (swapped in)':v.replace(/^lift:/,'')+' (swapped in)'}
// ovParts: the sessions a change stands for, as done-key names. Class + lift is two sessions, each logged on its own.
function ovParts(v){return v==='rest'?[]:v==='class'?['Class']:v.indexOf('both:')===0?['Class',v.slice(5)]:[v.replace(/^lift:/,'')]}
function planRow(ds){const d=parseD(ds),dow=d.getDay(),back=S.wt==='five'?dow:(dow+6)%7;return sched().rows[back]}
// todayRow: today's schedule row, or, if you changed today on the Calendar, a made-up row for the change (row.ov is set).
function todayRow(){
 const ov=S.over[todayStr()];
 if(ov){const r=[dayAbbr(),ovLabel(ov),ov==='rest'?'You changed today to a rest day on the Calendar. Pick Back to the plan there to undo it.':'You changed today on the Calendar. Pick Back to the plan there to undo it.'];r.ov=ov;return r}
 return sched().rows.find(r=>r[0].startsWith(dayAbbr()))}
function weekRow(day){return DATA.week.find(r=>r[0]===day)}

/* ---------- warm-up helpers ----------
   warmFor picks the Warm-up routine for a schedule row: a lift session becomes 'lower' (legs, hinge, quads) or
   'upper'; a class day becomes 'combat'; a plain rest day gets none. warmForSession does the same from a lift session. */
function warmFor(row,sess){if(sess)return /lower|legs|hinge|quads/i.test(row[1])?'lower':'upper';return /class/i.test(row[1]+' '+row[2])?'combat':null}
function warmForSession(s){return /lower|legs|hinge|quads|squat|deadlift/i.test(s.name+' '+(s.sub||''))?'lower':'upper'}

/* ---------- HOME ---------- */
// renderHome: the Today tab. Shows today's training (with a "Mark done today"
// box), today's meals and totals, target and progress stats, then the plan
// snapshot and how to choose a week type.
function renderHome(){
 const c=$('tab-home');const row=todayRow();const wr=weekRow(dayAbbr());
 const d=new Date();const lw=latestWeight();
 const kids=[];
 kids.push(el('h2',null,'Today: '+d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})));
 const sess=row?matchSession(row[1]):null;
 const ti=row?sched().rows.indexOf(row):-1;const tkeys=row&&row.ov?ovParts(row.ov).map(n=>[todayStr()+'|ov|'+n,n]):(ti>=0&&trackable(row))?[[dkey(weekStart(0),ti),null]]:[];
 const classDay=row&&(row.ov?(row.ov==='class'||row.ov.indexOf('both:')===0):/class/i.test(row[1]+' '+row[2])&&!sess);
 const wid=row?warmFor(row,sess):null;
 kids.push(el('div',{class:'grid'},
  el('div',{class:'card'},el('h3',{style:'margin-top:0'},'Training'),
    row?[el('p',null,el('b',null,row[1]),' ',el('span',{class:'tag'},row[0])),el('p',{class:'small mute'},rich(row[2]))]:el('p',null,'No session found.'),
    sess?el('button',{class:'btn primary',onclick:()=>{const p=curProg();S.sess[p.id]=sess.name;save();renderLifts();go('lifts')}},'Open '+sess.name+' lifts'):null,
    tkeys.map(tk=>{const tkey=tk[0];return el('label',{class:'chk',style:'display:block;margin:10px 0'},el('input',{type:'checkbox',checked:!!S.done[tkey],onchange:ev=>{if(ev.target.checked)S.done[tkey]={d:todayStr()};else delete S.done[tkey];save();renderHome();renderWeek()}}),S.done[tkey]&&S.done[tkey].d!==todayStr()?' Done (on '+nice(parseD(S.done[tkey].d))+')':' Mark '+(tk[1]?tk[1]+' ':'')+'done today')}),
    wid?el('button',{class:'btn',style:'margin-top:6px',onclick:()=>{WU.rt=wid;renderWarm();go('warm')}},'Warm-up: '+DATA.warmup.routines.find(x=>x.id===wid).name+(S.warm[todayStr()+'|'+wid]?' (done)':'')):null,
    row&&row.ov&&row.ov.indexOf('both:')===0?el('button',{class:'btn',style:'margin-top:6px',onclick:()=>{WU.rt='combat';renderWarm();go('warm')}},'Warm-up: Combat class'+(S.warm[todayStr()+'|combat']?' (done)':'')):null,
    classDay?el('p',{class:'small'},'Snack (S1 or S2) 1 to 2 hours before class: about 11:30am for a 1pm class, 2:30 to 3:30pm for a 5pm class.'):null),
  el('div',{class:'card'},el('h3',{style:'margin-top:0'},'Meals today'),
    wr?mealList(wr):el('p',null,'No meal row found.'),
    el('button',{class:'btn',onclick:()=>{BLD.day=dayAbbr();BLD.sel=selFromDay(BLD.day);MEALTAB='builder';renderMeals();go('meals')}},'Open in meal builder'))));
 kids.push(el('div',{class:'grid',style:'margin-top:12px'},
  stat(TARGET.kcal.toLocaleString(),'kcal a day'),stat(TARGET.p+' g','protein'),stat(TARGET.f+' g','fat (the tight one)'),stat(TARGET.c+' g','carbs'),
  stat(weekProg(),'sessions done this week'),stat(lw?lw.w.toFixed(1)+' lb':START.w+' lb',lw?'latest weigh-in ('+lw.d+')':'DEXA baseline, 3 Dec'),
  stat(((lw?lw.w:START.w)-GOAL).toFixed(1)+' lb','to the '+GOAL+' lb goal')));
 kids.push(el('h2',null,'Snapshot'));
 kids.push(table(['Item','Plan'],DATA.snapshot));
 kids.push(el('h2',null,'How to choose a week type'));
 kids.push(table(DATA.options[0],DATA.options.slice(1),{rowProps:(r)=>({class:r[0].toLowerCase().startsWith(S.wt==='five'?'5-day':S.wt==='two'?'2-class':'3-class')?'today':''})}));
 kids.push(el('p',{class:'small mute'},DATA.optNote));
 kids.push(bullets(DATA.howto));
 c.replaceChildren(...kids);
}
// stat: one big-number card ("1,617 kcal a day"). Used on Today, Calendar and Tracking.
function stat(v,l){return el('div',{class:'stat'},el('div',{class:'v'},v),el('div',{class:'l'},l))}
// mealList: the four meals for a day with their macro totals (Today tab).
function mealList(wr){
 const ids=[wr[1],wr[2],wr[3],wr[4].split(' ')[0]];
 const labels=['Breakfast','Lunch','Snack','Dinner'];
 let k=0,p=0,f=0,cc=0;
 const items=ids.map((id,i)=>{const m=mealById(id);if(!m)return null;k+=m.kcal;p+=m.p;f+=m.f;cc+=m.c;return el('div',{style:'margin:6px 0'},el('span',{class:'badge'},id),el('b',null,m.name),el('div',{class:'small mute'},labels[i]+': '+m.kcal+' kcal, '+m.p+'/'+m.f+'/'+m.c))});
 return [items,el('p',{class:'small'},el('b',null,'Total: '),fmt(k)+' kcal, '+p+' P / '+f+' F / '+cc+' C')]
}


/* ---------- session completion log ----------
   S.done records which sessions you finished. Each entry:
     key   = weekStart|weekType|rowIndex   (built by dkey)
     value = {d: 'YYYY-MM-DD'}             the day you actually did it
   The key says which scheduled slot it was (so the schedule knows it is done);
   the d value is the real date (so you can do Tuesday's session on Wednesday).
   Date helpers: isoD (Date to YYYY-MM-DD), parseD (back to Date), addD (add days),
   nice (Date to "Tue 8 Dec"). */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad2=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const nice=d=>DAYS[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()];
// WOFF: which week the Schedule tracker shows. 0 = this week, -1 = last week, 1 = next week.
let WOFF=0;
// weekStart: first day of the week WOFF weeks from now. The 5-day split starts Sunday; the other two start Monday.
function weekStart(off){const t=new Date();t.setHours(0,0,0,0);const dow=t.getDay();const back=S.wt==='five'?dow:(dow+6)%7;return addD(t,-back+off*7)}
// isRest / trackable: rest rows are not counted; "Rest (or 1 class)" rows can still be ticked but do not count toward the total.
const isRest=r=>/^rest/i.test(r[1]);
const trackable=r=>!isRest(r)||/class/i.test(r[1]);
const dkey=(ws,i)=>isoD(ws)+'|'+S.wt+'|'+i;
// weekCount / weekProg: sessions done vs total counted sessions for a week ("3 of 5").
function weekCount(off){const ws=weekStart(off);let tot=0,dn=0;sched().rows.forEach((r,i)=>{if(!isRest(r)){tot++;if(S.done[dkey(ws,i)])dn++}});
 for(let i=0;i<7;i++){if(S.done[isoD(addD(ws,i))+'|ov|Class']||Object.keys(S.done).some(k=>k.startsWith(isoD(addD(ws,i))+'|ov|')))dn++}
 return [Math.min(dn,tot),tot]}
function weekProg(){const [d,t]=weekCount(0);return d+' of '+t}
// trackerNodes: the weekly tracker at the top of the Schedule tab. One row per
// day with a Done checkbox. Ticking it saves S.done[key]; a "Done on" date box
// appears so you can record a different day, and a "Moved to" tag shows when it
// differs from the scheduled day. A future day defaults to today; a past or
// current day defaults to its own date.
function trackerNodes(){
 const ws=weekStart(WOFF),we=addD(ws,6),rows=sched().rows;const [dn,tot]=weekCount(WOFF);
 const out=[];
 out.push(el('div',{class:'row'},el('h3',{style:'margin:0'},WOFF===0?'This week':WOFF<0?Math.abs(WOFF)+(Math.abs(WOFF)===1?' week ago':' weeks ago'):'Next week'),el('span',{class:'small mute'},nice(ws)+' to '+nice(we))));
 out.push(el('div',{class:'sr',style:'margin:6px 0'},
  el('button',{class:'btn small',onclick:()=>{WOFF--;renderWeek()}},'Previous week'),
  el('button',{class:'btn small',onclick:()=>{WOFF=0;renderWeek()}},'This week'),
  el('button',{class:'btn small',onclick:()=>{WOFF++;renderWeek()}},'Next week'),
  el('span',{class:'small mute'},dn+' of '+tot+' sessions done')));
 out.push(el('div',{class:'prog'},el('i',{style:'width:'+(tot?dn/tot*100:0)+'%'})));
 const card=el('div',{class:'card'});
 rows.forEach((r,i)=>{
  const date=addD(ws,i),k=dkey(ws,i),rec=S.done[k],isT=isoD(date)===todayStr();
  const row=el('div',{class:'trow'+(isT?' now':'')+(rec?' ok':'')});
  row.append(el('div',{class:'td'},el('b',null,nice(date)),el('div',{class:'small mute'},r[0].replace(/^\w+\s*/,''))),
    el('div',{class:'tm'},el('b',null,r[1]),el('div',{class:'small mute'},r[2])));
  if(trackable(r)){
   const cb=el('input',{type:'checkbox',checked:!!rec,'aria-label':'Mark '+r[1]+' done',onchange:ev=>{if(ev.target.checked)S.done[k]={d:isoD(date)>todayStr()?todayStr():isoD(date)};else delete S.done[k];save();renderWeek();renderHome()}});
   const ctl=el('div',{class:'tc'},el('label',{class:'chk'},cb,isRest(r)?' Did the class':' Done'));
   if(rec){
    const di=el('input',{type:'date',value:rec.d,'aria-label':'Date performed',onchange:ev=>{if(ev.target.value){S.done[k]={d:ev.target.value};save();renderWeek();renderHome()}}});
    ctl.append(el('div',{class:'small mute',style:'margin-top:4px'},'Done on',di));
    if(rec.d!==isoD(date))ctl.append(el('span',{class:'tag'},'Moved to '+nice(parseD(rec.d))));
   }
   row.append(ctl);
  }
  card.append(row);
 });
 out.push(card);
 out.push(el('p',{class:'small mute'},'Did a session on a different day? Tick it and change the "Done on" date to the day you actually did it. Optional classes do not count toward the total.'));
 return out;
}

/* ---------- SCHEDULE ---------- */
// renderWeek: the Schedule tab = weekly tracker, then all three week-type
// tables, the rules, and the 5-day split guide. (At the bottom of this file it
// is wrapped so the Calendar redraws whenever the Schedule changes.)
function renderWeek(){
 const c=$('tab-week');const kids=[];
 kids.push(el('h2',null,'Weekly schedule'));
 kids.push(...trackerNodes());
 kids.push(...plannerNodes());
 kids.push(el('h2',null,'All schedules'));
 kids.push(el('p',null,DATA.scheduleIntro));
 const order=['five','two','three'];
 order.forEach(k=>{
  const s=DATA.schedules[k];const on=S.wt===k;
  kids.push(el('h3',null,s.title,on?el('span',{class:'tag'},'selected'):el('button',{class:'btn small',style:'margin-left:10px',onclick:()=>{S.wt=k;save();renderAll()}},'Use this week')));
  kids.push(table(['Day','Session','Notes'],s.rows,{rowProps:r=>({class:(on&&r[0].startsWith(dayAbbr()))?'today':''})}));
 });
 kids.push(el('h2',null,'Rules for every week type'));
 kids.push(bullets(DATA.rules));
 kids.push(el('h2',null,'The 5-day split: how to use it'));
 kids.push(el('p',null,DATA.fiveIntro));
 kids.push(bullets(DATA.fiveHow));
 c.replaceChildren(...kids);
}

/* ---------- LIFTS ---------- */
// lk / getSets: build the storage key for one exercise in one session in one
// week, and read its saved sets (array of {w, r}).
function lk(p,s,i,w){return p.id+'|'+s.name+'|'+i+'|'+w}
function getSets(p,s,i,w){const a=S.lifts['r'+lk(p,s,i,w)];return Array.isArray(a)?a:[]}
// Helpers for the exercise boxes on the Lifts tab.
//  An exercise can have "parts" (a superset: Triceps + Biceps), each with its own
//  weight and reps. It can also be "per arm" (data.js "side":true, or the
//  "Reps per arm" tick box), which shows separate Reps L and Reps R boxes.
//  Saved fields for one set:  w, r, rr  (weight, reps left, reps right).
//  A second part uses  w2, r2, rr2 .  exParts returns [null] when there are no parts.
function muscleOf(name){const g=(DATA.muscles||[]).find(x=>new RegExp(x.match,'i').test(name));return g?g.m:''}   // muscles list (data.js muscles)
function exParts(e){return e.parts&&e.parts.length?e.parts:[null]}
function sfx(pi){return pi?String(pi+1):''}              // '' for the first part, '2' for the second
function sideKey(p,s,i){return p.id+'|'+s.name+'|'+i}
function isSide(p,s,i,e){const v=S.sides[sideKey(p,s,i)];return v===undefined?!!e.side:!!v}
function exKind(n){return /plank|hold|wall sit/i.test(n)?'time':/hanging|dead bug|crunch|snow angel|pallof/i.test(n)?'core':/squat|lunge|leg|calf|romanian|deadlift|hip thrust|glute|step-up|hamstring|good morning|bridge/i.test(n)?'leg':'arm'}   // time = planks and holds; leg; core; arm (everything else)
function sideWord(k){return k==='leg'?'leg':k==='arm'?'arm':'side'}
function setText(x,pi,side,tm){                              // "40 x 10"  or  "20 x 12/11" (left/right)
 const f=sfx(pi),w=x['w'+f],r=x['r'+f],rr=x['rr'+f];
 if(!(w||r||(side&&rr)))return '';
 return (w||'?')+(tm?' lb for ':' x ')+(side?((r||'?')+'/'+(rr||'?')):(r||'?'))+(tm?' s':'');
}
// Exercise status helpers. S.exnote[lk(...)] = {st, n, sub}; absent = done as planned.
const ST_LABEL={changed:'Changed',skipped:'Skipped',sub:'Substituted'};
function subOptions(name){                               // drop-down choices for an exercise (data.js subGroups)
 const g=(DATA.subGroups||[]).find(x=>new RegExp(x.match,'i').test(name));
 return g?g.options.filter(o=>o.toLowerCase()!==name.toLowerCase()):[];
}
function getNote(p,s,i,w){return S.exnote[lk(p,s,i,w)]||null}
function noteText(x){                                     // "Substituted with Machine press (shoulder pain)"
 if(!x)return '';
 const base=x.st==='sub'?'substituted'+(x.sub?' with '+x.sub:''):x.st==='skipped'?'skipped':'changed';
 return base+(x.n?' ('+x.n+')':'');
}
// startNewBlock: finish a 4-week block. Copies the whole lift log (weights, reps and status
// notes) into S.archive, empties S.lifts and S.exnote, and goes back to week 1.
// It does NOT touch S.done (your calendar and ticked sessions), S.sides (Reps per arm),
// groceries or weigh-ins. Because the lift entries are removed, Sync deletes them on your other
// device too, and the archive entry syncs so both devices keep the old block.
function startNewBlock(){
 const n=Object.keys(S.lifts).length+Object.keys(S.exnote).length;
 if(!n){alert('There is nothing to archive yet. Log some lifts first.');return}
 if(!confirm('Start a new block? Your current weights, reps and notes ('+n+' entries) are saved under Past blocks, then cleared, and you go back to Wk 1. Your last numbers show as the Wk 1 targets. Your calendar and ticked sessions stay.'))return;
 const id=todayStr()+'-'+Date.now().toString(36);
 S.archive[id]={d:todayStr(),lifts:Object.assign({},S.lifts),exnote:Object.assign({},S.exnote)};
 // carry: for each exercise keep the sets from the latest week that has numbers, to show as week 1 targets of the next block
 const best={};
 Object.keys(S.lifts).forEach(k=>{if(k[0]!=='r'||!Array.isArray(S.lifts[k]))return;const f=k.slice(1).split('|');const w=+f[3];const base=f.slice(0,3).join('|');
  if(S.lifts[k].some(x=>x&&(x.w||x.r||x.rr))&&(!best[base]||w>best[base].w))best[base]={w:w,a:S.lifts[k]}});
 S.carry={};Object.keys(best).forEach(b=>{S.carry[b]=best[b].a});
 S.lifts={};S.exnote={};S.xs={};S.wk=1;
 save();renderLifts();
}
// blockLines: turns one archived block into readable lines, "Push | Bench press | Wk 1: 135 x 8, 135 x 8 ...".
// It looks the program, session and exercise up from the saved key (program|session|exercise|week).
function blockLines(b){
 const rows={};
 Object.keys(b.lifts||{}).forEach(k=>{
  if(k[0]!=='r'||!Array.isArray(b.lifts[k]))return;
  const f=k.slice(1).split('|');const p=DATA.programs.find(q=>q.id===f[0]);const s=p&&p.sessions.find(q=>q.name===f[1]);const e=s&&s.ex[+f[2]];
  if(!e)return;
  const txt=[];exParts(e).forEach((_,pi)=>{const t=b.lifts[k].map(x=>setText(x,pi,isSide(p,s,+f[2],e))).filter(Boolean).join(', ');if(t)txt.push(t)});
  if(!txt.length)return;
  const rk=p.name+' | '+s.name+' | '+(+f[2]+100)+e.name;
  (rows[rk]=rows[rk]||[]).push([+f[3],'Wk '+f[3]+': '+txt.join(' / ')]);
 });
 return Object.keys(rows).sort().map(rk=>{const q=rk.split(' | ');return [q[0]+', '+q[1]+', '+q[2].slice(3),rows[rk].sort((x,y)=>x[0]-y[0]).map(x=>x[1])]});
}
// renderPastBlocks: the "Past blocks" list under the lift log. Each block opens to read-only numbers
// and has a Delete button.
function renderPastBlocks(){
 const ids=Object.keys(S.archive).sort().reverse();if(!ids.length)return [];
 const out=[el('h3',null,'Past blocks')];
 ids.forEach((id,n)=>{const b=S.archive[id];const lines=blockLines(b);
  out.push(el('details',{class:'card'},el('summary',null,el('b',null,'Block ended '+nice(parseD(b.d))),el('span',{class:'tag'},Object.keys(b.lifts||{}).length+' logged')),
   lines.length?lines.map(l=>el('div',{style:'margin:8px 0'},el('b',null,l[0]),l[1].map(t=>el('div',{class:'small mute'},t)))):el('p',{class:'small mute'},'No set details in this block.'),
   el('button',{class:'btn small',onclick:()=>{if(confirm('Delete this saved block for good?')){delete S.archive[id];save();renderLifts()}}},'Delete this block')))});
 return out;
}
// renderLifts: the Lifts tab. Pick a program, a week (1 to 4) and a session.
// Each exercise gets a Weight and Reps box per set (Reps L and Reps R when
// per arm; one section per part for a superset). Typing a weight fills the
// empty sets below it. Last week's numbers show as placeholders and in a
// "Wk N:" line. Everything saves on change. Also holds Export/Import log.
function renderLifts(){
 const c=$('tab-lifts');const kids=[];const progs=progsFor(S.wt);const p=curProg();const s=curSess();
 kids.push(el('h2',null,'Lifts'));
 if(progs.length>1)kids.push(el('div',{class:'pill'},progs.map(q=>el('button',{class:q.id===p.id?'on':'',title:q.note,onclick:()=>{S.prog[S.wt]=q.id;save();renderLifts()}},q.name))));
 else kids.push(el('p',null,el('b',null,p.name),' ',el('span',{class:'mute small'},p.note)));
 kids.push(el('p',{class:'small mute'},p.id==='five2'?DATA.v2Intro:p.note));
 kids.push(el('div',{class:'sr'},el('span',{class:'small mute'},'Week'),el('div',{class:'pill',style:'margin:0'},[1,2,3,4].map(w=>el('button',{class:S.wk===w?'on':'',onclick:()=>{S.wk=w;save();renderLifts()}},'Wk '+w)))));
 kids.push(el('div',{class:'pill'},p.sessions.map(x=>el('button',{class:x.name===s.name?'on':'',onclick:()=>{S.sess[p.id]=x.name;save();renderLifts()}},x.name))));
 kids.push(el('div',{class:'sr'},el('button',{class:'btn small',onclick:()=>{WU.rt=warmForSession(s);renderWarm();go('warm')}},'Warm-up for '+s.name)));
 const prog=el('div',{class:'prog'},el('i'));const pt=el('span',{class:'small mute'});
 // upd: the "N of M sets logged" bar. A set counts once its reps box (left reps for per arm) is filled.
 // Skipped exercises are left out of the total so the bar can still reach 100%.
 function upd(){let tot=0,done=0;s.ex.forEach((e,i)=>{const nt=getNote(p,s,i,S.wk);if(nt&&nt.st==='skipped')return;const n=exParts(e).length,es=e.sets+(S.xs['x|'+lk(p,s,i,S.wk)]||0);tot+=es*n;const a=getSets(p,s,i,S.wk);for(let j=0;j<es;j++)for(let pi=0;pi<n;pi++){const v=a[j]&&a[j]['r'+sfx(pi)];if(v!==''&&v!=null)done++}});prog.firstChild.style.width=(tot?done/tot*100:0)+'%';pt.textContent=done+' of '+tot+' sets logged this session';fillSets()}
 const card=el('div',{class:'card'});const setsBox=el('div');
 function fillSets(){setsBox.replaceChildren(setsTable(countSets(p,p.sessions,S.wk),true))}
 card.append(el('div',{class:'row'},el('b',null,s.name+'  ('+s.sub+')'),pt),prog);
 s.ex.forEach((e,i)=>{
  const key='r'+lk(p,s,i,S.wk);
  const parts=exParts(e),side=isSide(p,s,i,e),kind=exKind(e.name),tm=kind==='time',sw=sideWord(kind);
  const nk0=lk(p,s,i,S.wk),nx=S.xs['x|'+nk0]||0,nw=S.xs['w|'+nk0]||0,ns=e.sets+nx,ukey='u'+nk0,curW=Array.isArray(S.lifts[ukey])?S.lifts[ukey]:[];
  const prevArr=S.wk>1?getSets(p,s,i,S.wk-1):(S.carry[sideKey(p,s,i)]||[]);
  const legacyW=S.wk>1?S.lifts['w'+lk(p,s,i,S.wk-1)]:null;
  const cur=getSets(p,s,i,S.wk);
  // last week's numbers as one line, e.g. "Triceps: 40 x 10, 40 x 9 | Biceps: 25 x 12/11"
  const prevTxt=parts.map((pn,pi)=>{const t=prevArr.map(x=>x?setText(x,pi,side,tm):'').filter(Boolean).join(',  ');return t?(pn?pn+': ':'')+t:''}).filter(Boolean).join('   |   ');
  const box=el('div',{class:'ex2'},el('div',{class:'exh'},el('div',{class:'nm'},e.name),el('div',{class:'rp'},e.sets+(nx?' (+'+nx+')':'')+' sets x '+e.reps+(/[a-z]/i.test(e.reps)?'':' reps')+(parts.length>1?' of each':'')+(side?', each '+sw:'')+(tm?' (time and weight)':''))));
  const mus=muscleOf(e.name);if(mus)box.append(el('div',{class:'mus'},'Targets: '+mus));
  if(e.tip)box.append(el('div',{class:'small mute',style:'margin:2px 0 6px'},e.tip));   // how to do it / easier and harder versions (calisthenics)
  box.append(el('label',{class:'chk small mute',style:'margin:2px 0'},el('input',{type:'checkbox',checked:side,onchange:ev=>{S.sides[sideKey(p,s,i)]=ev.target.checked;save();renderLifts()}}),' '+(tm?'Time per side':'Reps per '+sw)));
  if(prevTxt)box.append(el('div',{class:'prev'},(S.wk>1?'Wk '+(S.wk-1):'Last block')+':  '+prevTxt));
  else if(legacyW)box.append(el('div',{class:'prev'},'Wk '+(S.wk-1)+':  '+legacyW+' lb'));
  const pn0=S.wk>1?getNote(p,s,i,S.wk-1):null;
  if(pn0)box.append(el('div',{class:'prev'},'Wk '+(S.wk-1)+' was '+noteText(pn0)));
  const ins=[],wins=[];for(let j=0;j<ns;j++)ins.push([]);for(let j=0;j<nw;j++)wins.push([]);   // ins[set][part] = {w, r, rr} input boxes
  // saveAll: write every box back into S.lifts[key] (one object per set), then update the bar.
  const saveAll=()=>{S.lifts[key]=ins.map((row,j)=>{const o=Object.assign({},cur[j]);row.forEach((q,pi)=>{const f=sfx(pi);o['w'+f]=q.w.value;o['r'+f]=q.r.value;if(q.rr)o['rr'+f]=q.rr.value});return o});save();upd()};
  const saveW=()=>{S.lifts[ukey]=wins.map((row,j)=>{const o=Object.assign({},curW[j]);row.forEach((q,pi)=>{const f=sfx(pi);o['w'+f]=q.w.value;o['r'+f]=q.r.value;if(q.rr)o['rr'+f]=q.rr.value});return o});save()};
  parts.forEach((pn,pi)=>{
   const f=sfx(pi);
   if(pn)box.append(el('div',{class:'psub'},pn));
   box.append(el('div',{class:'setrow hd'+(side?' side':'')},el('span',{class:'sl'}),el('span',{class:'w'},p.cal?'Added lb':'Weight (lb)'),el('span',{class:'x'}),el('span',{class:'r'},tm?(side?'Sec L':'Time (sec)'):(side?'Reps L':'Reps')),side?el('span',{class:'r'},tm?'Sec R':'Reps R'):null));
   // warm-up rows (not counted in the sets logged bar)
   for(let j=0;j<nw;j++){
    const cv=curW[j]||{};
    const ww=el('input',{type:'number',class:'w',inputmode:'decimal',step:'any',placeholder:'lb',value:cv['w'+f]??'','aria-label':e.name+' warm-up set '+(j+1)+' weight in pounds'});
    const wr=el('input',{type:'number',class:'r',inputmode:'numeric',step:'1',placeholder:tm?'30':'5',value:cv['r'+f]??'','aria-label':e.name+' warm-up set '+(j+1)+(tm?' seconds':' reps')});
    const wrr=side?el('input',{type:'number',class:'r',inputmode:'numeric',step:'1',placeholder:tm?'30':'5',value:cv['rr'+f]??'','aria-label':e.name+' warm-up set '+(j+1)+' other side'}):null;
    wins[j][pi]={w:ww,r:wr,rr:wrr};[ww,wr,wrr].forEach(q=>{if(q)q.addEventListener('change',saveW)});
    box.append(el('div',{class:'setrow wu'+(side?' side':'')},el('span',{class:'sl'},'Warm-up '+(j+1)),ww,el('span',{class:'x'},tm?'lb':'x'),wr,wrr));
   }
   for(let j=0;j<ns;j++){
    const pv=prevArr[j]||{};const cv=cur[j]||{};
    const lab=(pn?pn+' ':'')+e.name+' set '+(j+1);
    const defReps=tm?String(parseInt(e.reps.split('-').pop())||''):e.reps.split('-').pop();
    const w=el('input',{type:'number',class:'w',inputmode:'decimal',step:'any',placeholder:pv['w'+f]||(pi===0&&j===0&&legacyW)||'lb',value:cv['w'+f]??'','aria-label':lab+' weight in pounds'});
    const r=el('input',{type:'number',class:'r',inputmode:'numeric',step:'1',placeholder:pv['r'+f]||defReps,value:cv['r'+f]??'','aria-label':lab+(tm?(side?' seconds, first side':' seconds'):side?' left '+sw+' reps':' reps')});
    const rr=side?el('input',{type:'number',class:'r',inputmode:'numeric',step:'1',placeholder:pv['rr'+f]||defReps,value:cv['rr'+f]??'','aria-label':lab+(tm?' seconds, second side':' right '+sw+' reps')}):null;
    ins[j][pi]={w,r,rr};
    // typing a weight fills the empty weight boxes below it in the same section
    w.addEventListener('change',()=>{if(w.value!==''){for(let k=j+1;k<ins.length;k++){const q=ins[k][pi];if(q&&q.w.value==='')q.w.value=w.value}}saveAll()});
    r.addEventListener('change',()=>{saveAll();if(!side&&r.value!=='')rtAuto(e,kind)});
    if(rr)rr.addEventListener('change',()=>{saveAll();if(rr.value!=='')rtAuto(e,kind)});
    box.append(el('div',{class:'setrow'+(side?' side':'')},el('span',{class:'sl'},j>=e.sets?'Extra '+(j-e.sets+1):'Set '+(j+1)),w,el('span',{class:'x'},tm?'lb':'x'),r,rr));
   }
  });
  // Add / remove warm-up and extra sets (counts saved per exercise per week in S.xs)
  const xb=(t,fn)=>el('button',{class:'btn small',onclick:fn},t);
  const bump=(pre,d)=>{const k=pre+'|'+nk0,v=(S.xs[k]||0)+d;if(v<=0)delete S.xs[k];else S.xs[k]=v;
    if(d<0){const a=pre==='w'?S.lifts[ukey]:S.lifts[key];const keep=pre==='w'?v:e.sets+v;if(Array.isArray(a)){a.length=Math.min(a.length,keep);if(!a.length)delete S.lifts[pre==='w'?ukey:key]}}
    save();renderLifts()};
  box.append(el('div',{class:'sr xrow'},xb('+ Warm-up set',()=>bump('w',1)),nw?xb('- Warm-up',()=>bump('w',-1)):null,xb('+ Extra set',()=>bump('x',1)),nx?xb('- Extra',()=>bump('x',-1)):null));
  // Status section: mark the exercise as changed, skipped or substituted, with a note.
  const nk=lk(p,s,i,S.wk),nt=S.exnote[nk]||null;
  const setNote=o=>{if(o)S.exnote[nk]=o;else delete S.exnote[nk];save()};
  const stBox=el('div',{class:'exst'});
  stBox.append(el('div',{class:'pill'},[['','As planned'],['changed','Changed'],['skipped','Skipped'],['sub','Substituted']].map(([v,l])=>
   el('button',{class:(nt?nt.st:'')===v?'on':'',onclick:()=>{if(!v)setNote(null);else setNote({st:v,n:nt&&nt.n||'',sub:nt&&nt.sub||''});renderLifts()}},l))));
  if(nt){
   if(nt.st==='sub'){                                  // drop-down of substitutes, plus Other (type it in)
    const opts=subOptions(e.name),isOther=!!nt.o||(!!nt.sub&&!opts.includes(nt.sub));
    const sl=el('select',{class:'nt','aria-label':e.name+' substitute exercise',onchange:ev=>{const v=ev.target.value;
      if(v==='__other'){nt.o=true;nt.sub=opts.includes(nt.sub)?'':nt.sub}else{delete nt.o;nt.sub=v}setNote(nt);renderLifts()}},
     el('option',{value:''},'Choose what you used'),
     opts.map(o=>el('option',{value:o},o)),
     el('option',{value:'__other'},'Other (type it in)'));
    sl.value=isOther?'__other':(opts.includes(nt.sub)?nt.sub:'');
    stBox.append(sl);
    if(isOther)stBox.append(el('input',{type:'text',class:'nt',placeholder:'Type the exercise you used','value':nt.sub||'','aria-label':e.name+' other substitute',onchange:ev=>{nt.sub=ev.target.value.trim();nt.o=true;setNote(nt)}}));
   }
   stBox.append(el('input',{type:'text',class:'nt',placeholder:nt.st==='skipped'?'Why skipped? (optional)':nt.st==='sub'?'Note (optional)':'What changed? e.g. 3 sets, lighter, machine busy','value':nt.n||'','aria-label':e.name+' note',onchange:ev=>{nt.n=ev.target.value.trim();setNote(nt)}}));
  }
  box.append(stBox);
  card.append(box);
 });
 kids.push(card);upd();
 kids.push(el('h3',null,'Sets per muscle, Wk '+S.wk));kids.push(el('p',{class:'small mute'},'Adds up every session in '+p.name+' for week '+S.wk+'. Logged counts sets with reps entered. '+DATA.setNote));kids.push(setsBox);
 kids.push(el('h3',null,'Stretch-focused picks'));kids.push(el('p',{class:'small mute'},DATA.stretchIntro));kids.push(bullets(DATA.stretchPicks));
 kids.push(el('p',{class:'small mute'},'Type the weight once and it fills the empty sets below it, so you only change the sets that differ. Last week\'s numbers show in the boxes until you enter new ones.'));
 kids.push(el('div',{class:'sr'},el('button',{class:'btn small',onclick:()=>{if(confirm('Clear all weights, reps and status notes for '+s.name+', week '+S.wk+'?')){s.ex.forEach((_,i)=>{delete S.lifts['r'+lk(p,s,i,S.wk)];delete S.lifts['u'+lk(p,s,i,S.wk)];delete S.xs['x|'+lk(p,s,i,S.wk)];delete S.xs['w|'+lk(p,s,i,S.wk)];delete S.exnote[lk(p,s,i,S.wk)]});save();renderLifts()}}},'Clear this session'),
  el('button',{class:'btn small',onclick:startNewBlock},'Start new block'),
  el('button',{class:'btn small',onclick:exportLog},'Export my log'),
  el('label',{class:'btn small'},'Import log',el('input',{type:'file',accept:'application/json',style:'display:none',onchange:importLog}))));
 kids.push(el('p',{class:'small mute'},'Logs save in this browser only. Export to move them to another device.'));
 kids.push(...renderPastBlocks());
 kids.push(el('div',{class:'callout'},el('b',null,'Rules. '),'Stop compound lifts 1 to 3 reps short of failure, and isolation lifts 0 to 2 short (the last set can go to failure). Warm up with 1 to 2 lighter sets on the first lift, and keep the order as written.'));
 kids.push(el('h3',null,'Progression and recovery'));
 kids.push(bullets(DATA.progression));
 c.replaceChildren(...kids);
}
// exportLog / importLog: download all of S as a .json file, or load one back in.
// This is how you move your log between phone and laptop.
function exportLog(){const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const a=el('a',{href:URL.createObjectURL(b),download:'fat-loss-log-'+todayStr()+'.json'});document.body.append(a);a.click();a.remove()}
function importLog(ev){const f=ev.target.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(!o||typeof o!=='object')throw 0;S=Object.assign(S,o);save();renderAll();alert('Log imported.')}catch(e){alert('That file is not a valid log.')}})}

/* ---------- MEALS ----------
   MEALTAB = which sub-tab is open; LIBCAT = library filter (All/B/L/S/D).
   BLD     = the day builder's current picks: BLD.sel holds one meal id per slot
             (B breakfast, L lunch, S snack, D dinner). */
let MEALTAB='library';
const BLD={day:null,sel:{B:'B2',L:'L1',S:'S1',D:'D1'}};
// selFromDay: load a day from the meal week table into builder picks.
function selFromDay(day){const r=weekRow(day);return r?{B:r[1],L:r[2],S:r[3],D:r[4].split(' ')[0]}:{B:'',L:'',S:'',D:''}}
BLD.day=dayAbbr();BLD.sel=selFromDay(BLD.day);
let LIBCAT='All';
// mealCard: one meal in the library (name, items, macros).
function mealCard(m){return el('div',{class:'card meal'},el('div',{class:'top'},el('div',null,el('span',{class:'badge'},m.id),el('b',null,m.name)),el('span',{class:'mute small'},m.kcal+' kcal')),el('div',{class:'small'},m.items),el('div',{class:'chips'},el('span',{class:'chip'},'P '+m.p+' g'),el('span',{class:'chip'},'F '+m.f+' g'),el('span',{class:'chip'},'C '+m.c+' g')),typeof MealPics!=='undefined'?MealPics.block('m:'+m.id,m.name):null)}
// renderMeals: the Meals tab with five sub-tabs: library, day builder, the
// week table, prep and recipes, cooking rules.
function renderMeals(){
 const c=$('tab-meals');const kids=[];
 kids.push(el('h2',null,'Meals'));
 kids.push(el('p',{class:'small mute'},DATA.mealsIntro));
 const tabs=[['library','Meal library'],['builder','Day builder'],['week','The week'],['prep','Prep and recipes'],['rules','Cooking rules']];
 kids.push(el('div',{class:'pill'},tabs.map(([k,n])=>el('button',{class:MEALTAB===k?'on':'',onclick:()=>{MEALTAB=k;renderMeals()}},n))));
 if(MEALTAB==='library'){
  const cats=[['All','All'],['B','Breakfast'],['L','Lunch'],['S','Snack'],['D','Dinner']];
  kids.push(el('div',{class:'pill'},cats.map(([k,n])=>el('button',{class:LIBCAT===k?'on':'',onclick:()=>{LIBCAT=k;renderMeals()}},n))));
  cats.slice(1).forEach(([k,n])=>{if(LIBCAT!=='All'&&LIBCAT!==k)return;kids.push(el('h3',null,n));if(k==='B')kids.push(el('p',{class:'small mute'},DATA.mornings));kids.push(el('div',{class:'grid'},DATA.meals[k].map(mealCard)))});
 }
 if(MEALTAB==='builder')kids.push(builder());
 if(MEALTAB==='week'){
  kids.push(el('p',{class:'small mute'},'Click a day to load it into the builder.'));
  kids.push(table(['Day','B','L','S','D','P/F/C','kcal'],DATA.week,{rowProps:r=>({class:'click'+(r[0]===dayAbbr()?' today':''),onclick:()=>{BLD.day=r[0];BLD.sel=selFromDay(r[0]);MEALTAB='builder';renderMeals()}})}));
 }
 if(MEALTAB==='prep'){
  kids.push(el('h3',null,'Meal prep schedule'));kids.push(el('p',null,DATA.prepIntro));
  kids.push(...DATA.prep.map(r=>el('details',null,el('summary',null,r[0]),el('p',null,r[1]),el('p',{class:'small mute'},'Storage: '+r[2]))));
  kids.push(el('h3',null,'Make-ahead breakfast recipes (2 portions per batch)'));kids.push(el('p',{class:'small mute'},DATA.recipeIntro));
  kids.push(...DATA.recipes.map(r=>el('details',null,el('summary',null,r[0]),el('p',null,r[1]),el('p',{class:'small mute'},'Keeps: '+r[2]))));
  kids.push(el('p',{class:'small'},DATA.extraGroc));
 }
 if(MEALTAB==='rules')kids.push(bullets(DATA.mealRules));
 c.replaceChildren(...kids);
}
// builder: the Day builder. Pick a meal per slot and it totals calories and
// macros against TARGET, with green/amber/red bars. Thresholds are in the
// if/else block: protein should be near or above target, fat should not exceed
// it by much, calories and carbs should land within 5 to 10 percent.
function builder(){
 const wrap=el('div');
 const sel=BLD.sel;
 const names={B:'Breakfast',L:'Lunch',S:'Snack',D:'Dinner'};
 wrap.append(el('div',{class:'pill'},DAYS.slice(1).concat('Sun').map(d=>el('button',{class:BLD.day===d?'on':'',onclick:()=>{BLD.day=d;BLD.sel=selFromDay(d);renderMeals()}},d))));
 wrap.append(el('div',{class:'sr'},['B','L','S','D'].map(k=>el('label',null,names[k],el('select',{onchange:ev=>{sel[k]=ev.target.value;BLD.day=null;renderMeals()}},el('option',{value:''},'None'),DATA.meals[k].map(m=>el('option',{value:m.id,selected:sel[k]===m.id},m.id+'  '+m.name+' ('+m.kcal+')')))))));
 let t={kcal:0,p:0,f:0,c:0};
 ['B','L','S','D'].forEach(k=>{const m=mealById(sel[k]);if(m){t.kcal+=m.kcal;t.p+=m.p;t.f+=m.f;t.c+=m.c}});
 const bars=[['Calories','kcal','kcal',.05],['Protein','p','g',null],['Fat','f','g',null],['Carbs','c','g',null]];
 const card=el('div',{class:'card bar2'});
 bars.forEach(([n,k,u])=>{
  const tv=TARGET[k],v=t[k],pct=Math.min(v/tv*100,100);let cls='ok';
  if(k==='p'){cls=v>=tv-5?'ok':v>=tv-15?'warn':'bad'}
  else if(k==='f'){cls=v<=tv+6?'ok':v<=tv+10?'warn':'bad'}
  else {cls=Math.abs(v-tv)/tv<=0.05?'ok':Math.abs(v-tv)/tv<=0.1?'warn':'bad'}
  const diff=tv-v;
  card.append(el('div',{class:'row'},el('b',null,n),el('span',null,fmt(v)+' / '+fmt(tv)+' '+u+'  ('+(diff>=0?fmt(diff)+' left':fmt(-diff)+' over')+')')),el('div',{class:'prog'},el('i',{class:cls,style:'width:'+pct+'%'})));
 });
 wrap.append(card);
 if(sel.D&&['D2','D5'].includes(sel.D))wrap.append(el('div',{class:'callout warn'},'Ribeye and salmon each get one night. Do not add beef bacon on a day with either of them.'));
 wrap.append(el('p',{class:'small mute'},'Totals add up the meal values above, so they can differ from the week table by 1 to 2 g because of rounding. Fat is the tight number.'));
 return wrap;
}

/* ---------- GROCERIES ---------- */
// renderGroc: the Groceries tab. Each item has a checkbox saved in S.groc, a
// "packed" progress bar, Uncheck all, and Copy list (copyList, below).
function renderGroc(){
 const c=$('tab-groc');const kids=[];
 let total=0,done=0;DATA.stores.forEach((s,si)=>s.items.forEach((_,ii)=>{total++;if(S.groc[si+'.'+ii])done++}));
 const bar=el('div',{class:'prog'},el('i',{style:'width:'+(total?done/total*100:0)+'%'}));const txt=el('span',{class:'small mute'},done+' of '+total+' packed');
 kids.push(el('h2',null,'Weekly grocery list'));
 kids.push(el('p',null,DATA.grocIntro));
 kids.push(el('div',{class:'row'},el('b',null,'Shopping progress'),txt),bar);
 DATA.stores.forEach((s,si)=>{
  kids.push(el('h3',null,s.name));
  const card=el('div',{class:'card'});
  s.items.forEach((t,ii)=>{
   const key=si+'.'+ii;const row=el('label',{class:'gi'+(S.groc[key]?' done':'')});
   const cb=el('input',{type:'checkbox',checked:!!S.groc[key],onchange:ev=>{if(ev.target.checked)S.groc[key]=1;else delete S.groc[key];row.classList.toggle('done',ev.target.checked);save();let d=0;DATA.stores.forEach((s2,a)=>s2.items.forEach((_,b)=>{if(S.groc[a+'.'+b])d++}));bar.firstChild.style.width=(d/total*100)+'%';txt.textContent=d+' of '+total+' packed'}});
   row.append(cb,el('span',null,rich(t)));card.append(row);
  });
  kids.push(card);
 });
 kids.push(el('div',{class:'sr'},el('button',{class:'btn small',onclick:()=>{if(confirm('Uncheck the weekly list?')){Object.keys(S.groc).forEach(k=>{if(k.indexOf('fx.')!==0)delete S.groc[k]});save();renderGroc()}}},'Uncheck all'),el('button',{class:'btn small',onclick:copyList},'Copy list as text')));
 gStaples().forEach(n=>kids.push(n));
 gPicker().forEach(n=>kids.push(n));
 kids.push(el('p',{class:'small mute'},'Links open each store\'s search page, not an exact product. Pick the pack size that fits and check the label.'));
 kids.push(el('p',{class:'small mute'},DATA.medical));
 c.replaceChildren(...kids);
}
// ---- Recipe staples and the recipe shopping list ----
// DATA.grocItems (data.js) lists everything the recipes can call for. GFX are the
// groups you keep at home (the "Recipe staples" block). gMatch/gBuild read the
// ingredient lines of the recipes you picked (S.gpick) and add up what to buy.
const GFX=["Dry, canned and fridge keepers","Sauces and condiments","Oils and vinegars","Baking and sweet","Spices"];
const GSTORE=["Costco/Sam's","H Mart","Walmart"];
function gText(it){
 const q=encodeURIComponent(it.q||it.n),plus=q.replace(/%20/g,"+");
 if(it.s===0)return "[["+it.n+"|https://www.costco.com/CatalogSearch?keyword="+plus+"]] [[(Sam's)|https://www.samsclub.com/s/"+q+"]]";
 if(it.s===1)return "[["+it.n+"|https://www.hmart.com/"+q+"?_q="+q+"&map=ft]]";
 return "[["+it.n+"|https://www.walmart.com/search?q="+plus+"]]";
}
// gRow: one tick-box row. sec is the name of the saved object in S (groc, gpick, gx).
function gRow(sec,key,content,after){
 S[sec]=S[sec]||{};
 const row=el("label",{class:"gi"+(S[sec][key]?" done":"")});
 const cb=el("input",{type:"checkbox",checked:!!S[sec][key],onchange:ev=>{S[sec]=S[sec]||{};if(ev.target.checked)S[sec][key]=1;else delete S[sec][key];row.classList.toggle("done",ev.target.checked);save();if(after)after()}});
 row.append(cb,content);return row;
}
function gHit(it,t){return it.re.test(t)&&!(it.no&&it.no.test(t))}
function gMatch(line){return DATA.grocItems.filter(it=>gHit(it,line))}
// gBuild: for every picked recipe, match each ingredient line to the items. A line is
// split at commas, "and" and colons so "200 g cucumber and 100 g carrot" gives each its own weight.
function gBuild(){
 const by={};
 DATA.trendyRecipes.forEach(r=>{
  if(!(S.gpick&&S.gpick[r.name]))return;
  r.ingredients.forEach(line=>{
   const segs=line.split(/,\s*|\s+and\s+|:\s*/);
   gMatch(line).forEach(it=>{
    const o=by[it.id]||(by[it.id]={it:it,recs:[],g:0,loose:0});
    if(o.recs.indexOf(r.name)<0)o.recs.push(r.name);
    let hit=false;
    segs.forEach(sg=>{if(!gHit(it,sg))return;hit=true;const m=/^\s*(\d+(?:\.\d+)?) g /.exec(sg);if(m)o.g+=+m[1];else o.loose++});
    if(!hit)o.loose++;
   });
  });
 });
 return DATA.grocItems.filter(it=>by[it.id]).map(it=>by[it.id]);
}
function gAmt(o){return (o.it.g&&o.g>0)?(o.loose?"at least ":"")+Math.round(o.g)+" g":""}
function gBody(o,showStore){
 const it=o.it,bits=[],amt=gAmt(o);
 if(amt)bits.push(amt);
 if(showStore&&it.s>0)bits.push(GSTORE[it.s]);
 if(it.wk)bits.push("also on the weekly list");
 const sp=el("span",null,rich(gText(it)));
 if(bits.length)sp.append(" ("+bits.join(", ")+")");
 sp.append(el("br"),el("small",{class:"mute"},"For: "+o.recs.join("; ")));
 return sp;
}
function gStaples(){
 const out=[el("h2",null,"Recipe staples (stock once)"),el("p",{class:"small mute"},"Sauces, oils, spices and dry goods the recipes use that are not on the weekly list. Open a group, then tick what you have or bought; ticks stay. The shopping list below shows which of these your picked recipes need.")];
 GFX.forEach(cat=>{
  const its=DATA.grocItems.filter(i=>i.c===cat),sum=el("summary",null);
  const upd=()=>{sum.textContent=cat+" ("+its.filter(i=>S.groc["fx."+i.id]).length+" of "+its.length+" ticked)"};
  const det=el("details",null,sum);
  its.forEach(i=>{const sp=el("span",null,rich(gText(i)));if(i.s>0)sp.append(" ("+GSTORE[i.s]+")");det.append(gRow("groc","fx."+i.id,sp,upd))});
  upd();out.push(det);
 });
 return out;
}
function gPicker(){
 const out=[el("h2",null,"Recipe shopping list"),el("p",{class:"small mute"},"Tick the recipes you plan to make. The list below adds up what they need, grouped by store. Salt, pepper, water and oil spray are assumed on hand. Amounts are the weights each recipe lists for one batch.")];
 const gen=el("div"),tags=[];
 DATA.trendyRecipes.forEach(r=>{if(tags.indexOf(r.tag)<0)tags.push(r.tag)});
 function build(){
  const list=gBuild(),k=[];
  const np=DATA.trendyRecipes.filter(r=>S.gpick&&S.gpick[r.name]).length;
  if(!list.length){gen.replaceChildren(el("p",{class:"small mute"},"No recipes picked yet."));return}
  const fresh=list.filter(o=>GFX.indexOf(o.it.c)<0),keep=list.filter(o=>GFX.indexOf(o.it.c)>=0);
  k.push(el("p",{class:"small"},np+(np===1?" recipe":" recipes")+" picked: "+fresh.length+" things to buy, "+keep.length+" staples to check."));
  [0,1,2].forEach(s=>{
   const a=fresh.filter(o=>o.it.s===s);if(!a.length)return;
   k.push(el("h3",null,DATA.stores[s].name+" (for your recipes)"));
   const card=el("div",{class:"card"});let last="";
   a.forEach(o=>{if(o.it.c!==last){last=o.it.c;card.append(el("div",{class:"small mute"},o.it.c))}card.append(gRow("gx",o.it.id,gBody(o,false)))});
   k.push(card);
  });
  if(keep.length){
   k.push(el("h3",null,"Staples your picks use (skip what you have)"));
   const card=el("div",{class:"card"});
   keep.forEach(o=>card.append(gRow("groc","fx."+o.it.id,gBody(o,true))));
   k.push(card);
  }
  k.push(el("div",{class:"sr"},el("button",{class:"btn small",onclick:()=>{if(confirm("Clear all picked recipes and their ticks?")){S.gpick={};S.gx={};save();renderGroc()}}},"Clear picks"),el("button",{class:"btn small",onclick:copyGen},"Copy shopping list")));
  k.push(el("p",{class:"small mute"},"The list is built from the recipe ingredient lines. If something a recipe needs is missing, add a row to DATA.grocItems in data.js."));
  gen.replaceChildren(...k);
 }
 tags.forEach(t=>{
  const rs=DATA.trendyRecipes.filter(r=>r.tag===t),sum=el("summary",null);
  const upd=()=>{sum.textContent=t+" ("+rs.filter(r=>S.gpick&&S.gpick[r.name]).length+" picked of "+rs.length+")"};
  const det=el("details",null,sum);
  rs.forEach(r=>det.append(gRow("gpick",r.name,el("span",null,r.name),()=>{upd();build()})));
  upd();out.push(det);
 });
 out.push(gen);build();
 return out;
}
// copyGen: copies the recipe shopping list as text.
function copyGen(){
 const list=gBuild(),L=[];
 [0,1,2].forEach(s=>{
  const a=list.filter(o=>GFX.indexOf(o.it.c)<0&&o.it.s===s);if(!a.length)return;
  L.push(DATA.stores[s].name);
  a.forEach(o=>{const m=gAmt(o);L.push((S.gx[o.it.id]?"[x] ":"[ ] ")+o.it.n+(m?" ("+m+")":""))});L.push("");
 });
 const k=list.filter(o=>GFX.indexOf(o.it.c)>=0);
 if(k.length){L.push("Staples (check what you have)");k.forEach(o=>L.push((S.groc["fx."+o.it.id]?"[x] ":"[ ] ")+o.it.n+" ("+GSTORE[o.it.s]+")"))}
 navigator.clipboard.writeText(L.join("\n")).then(()=>alert("List copied."),()=>alert("Copy failed. Your browser blocked clipboard access."));
}
// copyList: copies the grocery list as text with [x] / [ ] marks to the clipboard.
function copyList(){const lines=[];DATA.stores.forEach((s,si)=>{lines.push(s.name);s.items.forEach((t,ii)=>lines.push((S.groc[si+'.'+ii]?'[x] ':'[ ] ')+t.replace(/\[\[(.*?)\|.*?\]\]/g,'$1')));lines.push('')});navigator.clipboard.writeText(lines.join('\n')).then(()=>alert('List copied.'),()=>alert('Copy failed. Your browser blocked clipboard access.'))}

/* ---------- TRACKING ---------- */
// Weight helpers. entries = START plus your weigh-ins, sorted by date.
// latestWeight = most recent weigh-in. dayNum = a date as a day count.
// avgWindow = average of the weigh-ins in the last N days (the 7-day average).
function entries(){const a=[{d:START.date,w:START.w,base:true}].concat(S.weights.map(x=>({d:x.d,w:+x.w})));a.sort((x,y)=>x.d<y.d?-1:1);return a}
function latestWeight(){const a=S.weights.slice().sort((x,y)=>x.d<y.d?-1:1);return a.length?{d:a[a.length-1].d,w:+a[a.length-1].w}:null}
const dayNum=s=>Math.round(Date.parse(s+'T00:00:00Z')/86400000);
// pathW: the planned weight on a given day number, a straight line from the start weight to GOAL on GOALDATE.
const pathW=n=>{const s=dayNum(START.date),e=dayNum(GOALDATE);return START.w-(START.w-GOAL)*Math.min(1,Math.max(0,(n-s)/(e-s)))};
function avgWindow(a,endDay,days){const xs=a.filter(e=>{const n=dayNum(e.d);return n<=endDay&&n>endDay-days});return xs.length?xs.reduce((s,e)=>s+e.w,0)/xs.length:null}
// renderTrack: the Tracking tab. Add a weigh-in, see the 7-day average and the
// change vs the week before, then a verdict. The verdict thresholds are in the
// if/else chain: 0.75 to 1.25 lb/week is on track, above 1.25 is too fast,
// below 0.5 is too slow. Below the chart are the routine, "if this happens"
// table and diet breaks from data.js.
function renderTrack(){
 const c=$('tab-track');const kids=[];const a=entries();
 kids.push(el('h2',null,'Weight log'));
 const dIn=el('input',{type:'date',value:todayStr()});const wIn=el('input',{type:'number',step:'0.1',inputmode:'decimal',class:'w',placeholder:'lb'});
 kids.push(el('div',{class:'sr'},el('label',null,'Date',dIn),el('label',null,'Weight (lb)',wIn),el('button',{class:'btn primary',onclick:()=>{const v=parseFloat(wIn.value);if(!dIn.value||!(v>50&&v<500)){alert('Enter a date and a weight in lb.');return}S.weights=S.weights.filter(x=>x.d!==dIn.value);S.weights.push({d:dIn.value,w:v});save();renderTrack();renderHome()}},'Add weigh-in')));
 const last=a[a.length-1];const end=dayNum(last.d);
 const now=avgWindow(a,end,7),prev=avgWindow(a,end-7,7);
 const rate=(now!=null&&prev!=null)?prev-now:null;
 const diffPath=(now!=null?now:last.w)-pathW(dayNum(todayStr()));
 let verdict='Log a few weeks of weigh-ins to see your weekly rate.';let vcls='';
 if(rate!=null){
  if(rate>=0.75&&rate<=1.25){verdict='On track. Change nothing.';vcls=''}
  else if(rate>1.25){verdict='Faster than 1.25 lb a week. If this holds for 2 weeks, accept MacroFactor\'s higher target or add 100 to 200 kcal from rice or fruit.';vcls='warn'}
  else if(rate>=0.5){verdict='A little under 1 lb a week. Fine for now; act only if it stays under 0.5 for 3 weeks.';vcls=''}
  else {verdict='Under 0.5 lb a week. If it holds for 3 weeks, check the log first (oil, weekends, bites), then steps, and accept MacroFactor\'s new target.';vcls='warn'}
 }
 kids.push(el('div',{class:'grid',style:'margin-top:12px'},
  stat(now!=null&&S.weights.length?now.toFixed(1)+' lb':'n/a','7-day average'),
  stat(rate!=null?(rate>=0?'-':'+')+Math.abs(rate).toFixed(2)+' lb':'n/a','change vs the week before'),
  stat((last.w-GOAL).toFixed(1)+' lb','latest to goal ('+GOAL+' lb)'),
  stat(pathW(dayNum(todayStr())).toFixed(1)+' lb','target today on the path'),
  S.weights.length?stat((diffPath>0?'+':'')+diffPath.toFixed(1)+' lb','vs the path ('+(diffPath>0.5?'behind':diffPath<-0.5?'ahead':'on it')+')'):stat('n/a','vs the path (log a weigh-in)')));
 kids.push(el('div',{class:'callout '+vcls},verdict));
 kids.push(chart(a));
 const mine=S.weights.slice().sort((x,y)=>x.d<y.d?1:-1).slice(0,10);
 if(mine.length)kids.push(el('details',null,el('summary',null,'Recent entries ('+mine.length+')'),mine.map(x=>el('div',{class:'gi'},el('span',null,x.d+':  '+(+x.w).toFixed(1)+' lb'),el('button',{class:'btn small',style:'margin-left:auto',onclick:()=>{S.weights=S.weights.filter(y=>y.d!==x.d);save();renderTrack();renderHome()}},'Delete')))));
 kids.push(el('p',{class:'small mute'},'The chart starts at your DEXA-day weight (165 lb, 3 Dec). The grey dashed line is the target path to '+GOAL+' lb by '+nice(parseD(GOALDATE))+'. The weight log is separate from MacroFactor. Judge by the 7-day average, not single days.'));

 // Waist log and waist-to-height ratio (S.waist, S.height; both sync)
 kids.push(el('h2',null,'Waist'));
 const wsDate=el('input',{type:'date',value:todayStr()}),wsIn=el('input',{type:'number',step:'0.1',inputmode:'decimal',class:'w',placeholder:'in'});
 const hsIn=el('input',{type:'number',step:'0.5',inputmode:'decimal',class:'w',placeholder:'67',value:S.height||'','aria-label':'Height in inches',onchange:ev=>{const v=parseFloat(ev.target.value);if(v>40&&v<90)S.height=v;else delete S.height;save();renderTrack()}});
 kids.push(el('div',{class:'sr'},el('label',null,'Date',wsDate),el('label',null,'Waist (in)',wsIn),el('button',{class:'btn primary',onclick:()=>{const v=parseFloat(wsIn.value);if(!wsDate.value||!(v>15&&v<80)){alert('Enter a date and a waist in inches.');return}S.waist=S.waist.filter(x=>x.d!==wsDate.value);S.waist.push({d:wsDate.value,w:v});save();renderTrack()}},'Save waist')));
 kids.push(el('div',{class:'sr'},el('label',null,'Your height in inches (blank = '+HEIGHT_DEFAULT+', which is 5 ft 7 in), for the waist-to-height ratio',hsIn)));
 const wl=S.waist.slice().sort((x,y)=>x.d<y.d?-1:1);
 if(wl.length){const lw=wl[wl.length-1],fw=wl[0];
  kids.push(el('div',{class:'grid',style:'margin-top:12px'},stat(lw.w.toFixed(1)+' in','latest waist ('+lw.d+')'),
   stat(wl.length>1?((lw.w-fw.w>0?'+':'')+(lw.w-fw.w).toFixed(1)+' in'):'n/a','change since the first entry'),
   stat((lw.w/hgt()).toFixed(2),'waist-to-height at '+hgt()+' in (under 0.50 is the usual target)')));
  kids.push(el('details',null,el('summary',null,'Waist entries ('+wl.length+')'),wl.slice().reverse().slice(0,12).map(x=>el('div',{class:'gi'},el('span',null,x.d+':  '+(+x.w).toFixed(1)+' in'),el('button',{class:'btn small',style:'margin-left:auto',onclick:()=>{S.waist=S.waist.filter(y=>y.d!==x.d);save();renderTrack()}},'Delete')))))}
 else kids.push(el('p',{class:'small mute'},'Measure at the same spot each time (level with the navel, relaxed), ideally weekly.'));
 kids.push(el('h2',null,'Weekly routine'));kids.push(bullets(DATA.routine));
 kids.push(el('h2',null,'If this happens, do this'));kids.push(table(['Situation','What it means','What to do'],DATA.ifthis));
 kids.push(el('h2',null,'Diet breaks'));kids.push(bullets(DATA.diet));
 c.replaceChildren(...kids);
}
// chart: draws the weight chart as an SVG (dots = weigh-ins, line = 7-day
// average, dashed line = goal). No chart library is used.
function chart(a){
 const W=640,H=250,pl=40,pr=12,pt=14,pb=26;
 const x0=dayNum(a[0].d),x1=Math.max(dayNum(a[a.length-1].d),dayNum(GOALDATE));
 const ws=a.map(e=>e.w);const lo=Math.floor(Math.min(GOAL,...ws)-1),hi=Math.ceil(Math.max(...ws)+1);
 const X=n=>pl+(n-x0)/(x1-x0)*(W-pl-pr),Y=v=>pt+(hi-v)/(hi-lo)*(H-pt-pb);
 const NS='http://www.w3.org/2000/svg';const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.style.width='100%';svg.style.background='var(--card)';svg.style.border='1px solid var(--line)';svg.style.borderRadius='12px';
 const add=(t,at,txt)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;svg.append(e);return e};
 const step=Math.max(1,Math.ceil((hi-lo)/5));
 for(let v=lo;v<=hi;v+=step){add('line',{x1:pl,x2:W-pr,y1:Y(v),y2:Y(v),stroke:'var(--line)'});add('text',{x:pl-6,y:Y(v)+4,'text-anchor':'end'},v)}
 add('line',{x1:X(dayNum(START.date)),x2:X(dayNum(GOALDATE)),y1:Y(START.w),y2:Y(GOAL),stroke:'var(--mute)','stroke-dasharray':'3 4','stroke-width':2});
 add('line',{x1:pl,x2:W-pr,y1:Y(GOAL),y2:Y(GOAL),stroke:'var(--ok)','stroke-dasharray':'6 4','stroke-width':2});add('text',{x:W-pr-2,y:Y(GOAL)-5,'text-anchor':'end'},'Goal '+GOAL);
 const avg=a.map(e=>({n:dayNum(e.d),v:avgWindow(a,dayNum(e.d),7)}));
 add('polyline',{points:avg.map(p=>X(p.n)+','+Y(p.v)).join(' '),fill:'none',stroke:'var(--blue)','stroke-width':3});
 a.forEach(e=>add('circle',{cx:X(dayNum(e.d)),cy:Y(e.w),r:3.5,fill:e.base?'var(--navy)':'var(--mute)',opacity:.85}));
 const fd=n=>new Date(n*86400000).toISOString().slice(5,10);
 add('text',{x:pl,y:H-8},fd(x0));add('text',{x:W-pr,y:H-8,'text-anchor':'end'},fd(x1));
 add('text',{x:W/2,y:H-8,'text-anchor':'middle'},'Dots: weigh-ins. Blue: 7-day average. Grey dashed: target path.');
 return el('div',{style:'margin:12px 0'},svg);
}

/* ---------- GUIDE ---------- */
// renderGuide: the Guide tab. Searchable equipment swaps, gym change notes, busy-day and eating-out help.
function renderGuide(){
 const c=$('tab-guide');const kids=[];
 kids.push(el('h2',null,'Equipment swaps'));kids.push(el('p',null,DATA.swapIntro));
 const list=el('div');
 const q=el('input',{type:'search',placeholder:'Search an exercise, e.g. squat',style:'width:100%;max-width:360px;margin:6px 0',oninput:()=>draw()});
 function draw(){const t=q.value.toLowerCase();const rows=DATA.swaps.filter(r=>!t||(r[0]+' '+r[1]).toLowerCase().includes(t));list.replaceChildren(rows.length?table(['If you do not have','Use'],rows):el('p',{class:'mute'},'No match.'))}
 kids.push(q,list);draw();
 kids.push(el('h2',null,'No gym? Calisthenics replacements'));kids.push(el('p',null,DATA.calSwapsIntro));
 const list2=el('div');
 const q2=el('input',{type:'search',placeholder:'Search, e.g. row or squat',style:'width:100%;max-width:360px;margin:6px 0',oninput:()=>draw2()});
 function draw2(){const t=q2.value.toLowerCase();const rows=DATA.calSwaps.filter(r=>!t||r.join(' ').toLowerCase().includes(t));list2.replaceChildren(rows.length?table(['Gym exercise','Replace with','Easier / harder'],rows):el('p',{class:'mute'},'No match.'))}
 kids.push(q2,list2);draw2();
 kids.push(el('h2',null,'Changing gyms (EOS to Absolute Recomp)'));kids.push(bullets(DATA.gyms));
 kids.push(el('h2',null,'Busy days and eating out'));kids.push(bullets(DATA.busy));
 kids.push(table(['Situation','What to eat','Rough macros'],DATA.busyTable));
 kids.push(el('p',{class:'small mute'},DATA.busyNote));
 kids.push(el('p',{class:'small mute'},DATA.medical));
 c.replaceChildren(...kids);
}


/* ---------- WARM-UP ----------
   renderWarm: the Warm-up tab. Pick a routine (DATA.warmup). Each move has a tick box (this only lasts
   until you reload or press Reset) and a Photos / How to button that opens start and end photos, written
   steps and a video link. "Mark this warm-up done today" is saved (S.warm) and syncs.
   A step is [move, dose, cue, photo id, how-to text]; photos come from the free-exercise-db project. */
const IMGBASE='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
let WU={rt:null,done:{},open:{},all:false};
function suggestWarm(){const row=todayRow();return row?warmFor(row,matchSession(row[1])):null}
function renderWarm(){
 const c=$('tab-warm');const W=DATA.warmup;const sug=suggestWarm();
 if(!WU.rt)WU.rt=sug||'upper';
 const r=W.routines.find(x=>x.id===WU.rt)||W.routines[0];
 const kids=[el('h2',null,'Warm-up and stretching'),el('p',null,W.intro),
  el('div',{class:'pill'},W.routines.map(x=>el('button',{class:x.id===r.id?'on':'',onclick:()=>{WU.rt=x.id;renderWarm()}},x.name+(x.id===sug?' (today)':'')))),
  el('p',{class:'small mute'},r.time+'. For: '+r.for+'.'+(sug?'':' Today is a rest day with no class, so no routine is suggested.')),
  el('div',{class:'sr'},el('button',{class:'btn small',onclick:()=>{WU.all=!WU.all;WU.open={};renderWarm()}},WU.all?'Hide all photos':'Show all photos'))];
 function sec(title,key,steps){
  const n=steps.filter((_,i)=>WU.done[r.id+key+i]).length;
  kids.push(el('h3',null,title+' ('+n+'/'+steps.length+')'));
  steps.forEach((s,i)=>{const k=r.id+key+i;const open=WU.all||!!WU.open[k];
   kids.push(el('div',{class:'wrow'},
    el('label',{class:'chk'+(WU.done[k]?' done':'')},
     el('input',{type:'checkbox',checked:!!WU.done[k],onchange:ev=>{if(ev.target.checked)WU.done[k]=1;else delete WU.done[k];renderWarm()}}),
     el('span',null,el('b',null,s[0]+': '),s[1]+'. ',el('span',{class:'small mute'},s[2]))),
    el('button',{class:'btn small wbtn',onclick:()=>{WU.all=false;WU.open[k]=!open;renderWarm()}},open?'Hide':(s[3]?'Photos':'How to'))));
   if(open){
    const p=el('div',{class:'wp'});
    if(s[3])p.append(el('div',{class:'wimgs'},[0,1].map(n=>el('img',{src:IMGBASE+s[3]+'/'+n+'.jpg',alt:s[0]+(n?' (end position)':' (start position)'),loading:'lazy'}))));
    if(s[4])p.append(el('p',{class:'small'},s[4]));
    p.append(el('p',{class:'small'},el('a',{href:'https://www.youtube.com/results?search_query='+encodeURIComponent(s[0]+' exercise form'),target:'_blank',rel:'noopener'},'Watch a video demo')));
    kids.push(p)}})}
 sec('1. Dynamic (keep moving)','d',r.dynamic);
 sec('2. Static (hold, no bouncing)','s',r.static);
 const dk=todayStr()+'|'+r.id;
 kids.push(el('label',{class:'chk',style:'display:flex;margin:14px 0 6px'},el('input',{type:'checkbox',checked:!!S.warm[dk],onchange:ev=>{if(ev.target.checked)S.warm[dk]=1;else delete S.warm[dk];save();renderWarm();renderHome();renderCal()}}),el('b',null,'Mark this warm-up done today')));
 kids.push(el('button',{class:'btn small',style:'margin-top:6px',onclick:()=>{WU.done={};renderWarm()}},'Reset ticks'));
 kids.push(el('div',{class:'callout'},bullets(W.notes)));
 kids.push(el('p',{class:'small mute'},W.photoNote));
 c.replaceChildren(...kids);
}

/* ---------- RECIPES ----------
   Trendy recipes from DATA.trendyRecipes (your own estimates, see data.js). RF = active filter tag. */

// Category icons for the Recipes tab (simple line drawings). A recipe can also have an img URL/file name in data.js.
const RICON={
 'Chicken':'<path d="M32 8a10 10 0 0 1 8 14 10 10 0 0 1-12 5l-8 8a4 4 0 1 1-5-5l8-8a10 10 0 0 1 9-14z"/>',
 'Seafood':'<path d="M6 24c8-12 22-12 30 0-8 12-22 12-30 0zM36 24l8-8v16z"/><circle cx="15" cy="22" r="1.5"/>',
 'Beef':'<path d="M9 27c-1-10 8-17 19-17 9 0 13 6 11 14-2 10-11 15-20 14-6-1-9-4-10-11z"/><circle cx="26" cy="25" r="4.5"/>',
 'Sauces':'<path d="M18 6h12v6l4 6v24H14V18l4-6z"/><path d="M18 28h12"/>',
 'Burritos':'<rect x="5" y="15" width="38" height="18" rx="9"/><path d="M35 15c-4 4-4 14 0 18"/>',
 'Wraps and bowls':'<path d="M5 22h38a19 19 0 0 1-38 0z"/><path d="M17 16c-2-3 2-4 0-8M27 16c-2-3 2-4 0-8"/>',
 'Seasonings':'<path d="M17 12a7 7 0 0 1 14 0z"/><path d="M15 12h18l-2 30H17z"/><path d="M20 22h8"/>',
 'Dessert':'<path d="M15 24l9 20 9-20z"/><circle cx="24" cy="15" r="9"/>'};
function recIcon(tag){const s=el('span',{class:'ico'});s.innerHTML='<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#ff0000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+(RICON[tag]||'')+'</svg>';return s}
let RF='All';
function renderRecipes(){
 const c=$('tab-recipes');if(!c)return;const R=DATA.trendyRecipes;const T=DATA.targets||{kcal:1617,p:163,f:41,c:148};
 const tags=['All'].concat(R.map(r=>r.tag).filter((t,i,ar)=>ar.indexOf(t)===i));
 const kids=[el('h2',null,'Recipes'),lead(DATA.trendyIntro),
  el('div',{class:'pill'},tags.map(t=>el('button',{class:t===RF?'on':'',onclick:()=>{RF=t;renderRecipes()}},t)))];
 R.filter(r=>RF==='All'||r.tag===RF).forEach(r=>{
  const pc=(v,t)=>Math.round(v/t*100)+'%';
  const d=el('details',{class:'card'},el('summary',{class:'rs'},(typeof MealPics!=='undefined'&&MealPics.url('r:'+r.name))?el('img',{class:'rthumb',src:MealPics.url('r:'+r.name),alt:''}):recIcon(r.tag),el('div',null,el('b',null,r.name),el('span',{class:'tag'},r.tag),
    el('div',{class:'chips',style:'margin-top:6px'},[r.kcal+' kcal',r.p+' P',r.f+' F',r.c+' C',r.per].map(x=>el('span',{class:'chip'},x))))),
   typeof MealPics!=='undefined'?MealPics.block('r:'+r.name,r.name):null,
   el('p',{class:'small mute'},r.time+'. '+r.fits),
   el('p',{class:'small'},el('b',null,'Share of your day: '),pc(r.kcal,T.kcal)+' of calories, '+pc(r.p,T.p)+' of protein, '+pc(r.f,T.f)+' of fat, '+pc(r.c,T.c)+' of carbs.'),
   r.keeps?el('p',{class:'small'},el('b',null,'Keeps: '),r.keeps):null,
   el('h4',null,'Ingredients'),bullets(r.ingredients),r.subs?el('div',{class:'callout'},el('b',null,r.subsTitle||'Possible swaps'),bullets(r.subs)):null,el('h4',null,'Method'),el('ol',null,r.steps.map(s=>el('li',null,s))),
   r.tip?el('div',{class:'callout'},r.tip):null);
  kids.push(d)});
 kids.push(el('p',{class:'small mute'},'Macros are estimates from standard food values for the amounts listed. Log what you actually use. Storage times are general guides for a fridge at 4 C (40 F) or colder and a freezer at -18 C (0 F). When in doubt, throw it out.'));
 c.replaceChildren(...kids);
}

/* ---------- CALENDAR ----------
   CM   = months from now being shown (0 = this month); CSEL = selected day. */
const FULLMON=['January','February','March','April','May','June','July','August','September','October','November','December'];
let CM=0,CSEL=todayStr();
// doneByDate: groups S.done by the date you actually did each session -> {date: [sessions]}.
function doneByDate(){const m={};Object.keys(S.done).forEach(k=>{const rec=S.done[k];if(!rec||!rec.d)return;const p=k.split('|');const sc=DATA.schedules[p[1]];const r=sc&&sc.rows[+p[2]];const sd=r?isoD(addD(parseD(p[0]),+p[2])):null;(m[rec.d]=m[rec.d]||[]).push({k:k,name:r?r[1]:(p[1]==='ov'?p[2]:'Session'),sd:sd})});return m}
// dayInfo: how to colour one calendar day.
//  cls  (yellow) = a combat class was done      done (green) = a lift was done
//  rest (blue)   = scheduled rest day, no class  skip (red)   = a past, scheduled session that was never done
// The schedule for any date is read from the CURRENT week type (S.wt), a simplification for weeks
// logged under another week type. Days before your first logged session never turn red.
function dayInfo(ds,m){
 const l=m[ds]||[];const cl=l.some(x=>/class/i.test(x.name)),lf=l.some(x=>!/class/i.test(x.name));
 if(cl)return {c:'cls',t:'combat class',both:lf};
 if(lf)return {c:'done',t:'trained'};
 const ov=S.over[ds];
 if(ov){
  if(ov==='rest')return {c:'rest',t:'rest day (changed)',chg:1};
  if(ds<todayStr())return {c:'skip',t:'skipped (changed plan)',chg:1};
  return {c:ov==='class'?'planc':ov.indexOf('both:')===0?'planb':'plan',t:ovLabel(ov),chg:1};
 }
 const d=parseD(ds),dow=d.getDay(),back=S.wt==='five'?dow:(dow+6)%7,ws=addD(d,-back),r=sched().rows[back];
 if(!r)return {c:'',t:'no session'};
 if(isRest(r))return {c:'rest',t:'rest day'};
 if(ds<todayStr()&&!S.done[dkey(ws,back)]){
  let first=null;Object.keys(m).forEach(k=>{if(!first||k<first)first=k});
  if(first&&ds>first)return {c:'skip',t:'skipped'};
 }
 return {c:'',t:ds>todayStr()?'planned':'no session'};
}
// renderCal: the Calendar tab. Month grid coloured by dayInfo (green trained, blue rest,
// red skipped, yellow combat class; "x2" if two sessions). Tap a day to see its sessions, remove one, or add
// one from that week's list of sessions not yet done.
function renderCal(){
 const c=$('tab-cal');if(!c)return;
 const m=doneByDate();const now=new Date();const first=new Date(now.getFullYear(),now.getMonth()+CM,1);
 const y=first.getFullYear(),mo=first.getMonth(),dim=new Date(y,mo+1,0).getDate(),lead=first.getDay();
 const pre=y+'-'+pad2(mo+1)+'-';let sess=0,days=0;
 for(let d=1;d<=dim;d++){const l=m[pre+pad2(d)];if(l){days++;sess+=l.length}}
 const total=Object.keys(S.done).length;const kids=[el('h2',null,'Calendar')];
 kids.push(el('div',{class:'calnav'},
  el('button',{class:'btn small',onclick:()=>{CM--;renderCal()}},'Previous month'),
  el('button',{class:'btn small',onclick:()=>{CM=0;CSEL=todayStr();renderCal()}},'This month'),
  el('button',{class:'btn small',onclick:()=>{CM++;renderCal()}},'Next month'),
  el('b',{style:'margin-left:6px'},FULLMON[mo]+' '+y)));
 kids.push(el('div',{class:'grid',style:'margin-bottom:10px;grid-template-columns:repeat(3,minmax(0,1fr))'},stat(String(sess),'sessions this month'),stat(String(days),'days trained this month'),stat(String(total),'sessions logged in total')));
 kids.push(el('div',{class:'calh'},DAYS.map(d=>el('div',null,d))));
 const g=el('div',{class:'cal'});
 for(let i=0;i<lead;i++)g.append(el('div',{class:'cd blank'}));
 for(let d=1;d<=dim;d++){const ds=pre+pad2(d);const l=m[ds];const di=dayInfo(ds,m);
  g.append(el('button',{class:'cd'+(di.c?' '+di.c:'')+(di.both?' both':'')+(di.chg?' chg':'')+(ds===todayStr()?' today':'')+(ds===CSEL?' sel':''),'aria-label':ds+': '+di.t+(l?' ('+l.length+' session'+(l.length>1?'s':'')+' done)':''),onclick:()=>{CSEL=ds;renderCal()}},String(d),l&&l.length>1?el('span',{class:'n'},'x'+l.length):null))}
 kids.push(g);
 kids.push(el('div',{class:'legend'},[['done','Trained'],['rest','Rest'],['skip','Skipped'],['cls','Combat class'],['both','Class + lift'],['plan','Planned lift'],['planc','Planned class'],['planb','Planned class + lift']].map(x=>el('span',null,el('i',{class:'sw '+x[0]}),x[1]))));
 kids.push(el('p',{class:'small mute'},'Tap a day to see it, remove a session, add one, or change what the day is (a dot in the corner marks a changed day).'));
 const sel=parseD(CSEL),list=m[CSEL]||[];
 const card=el('div',{class:'card'},el('h3',{style:'margin-top:0'},nice(sel)+(CSEL===todayStr()?' (today)':'')));
 if(!list.length)card.append(el('p',{class:'small mute'},'No session logged on this day.'));
 const wus=Object.keys(S.warm).filter(k=>k.startsWith(CSEL+'|')).map(k=>{const r=DATA.warmup.routines.find(x=>x.id===k.split('|')[1]);return r?r.name:''}).filter(Boolean);
 if(wus.length)card.append(el('p',{class:'small'},el('b',null,'Warm-ups done: '),wus.join(', ')));
 const pr=planRow(CSEL),ovv=S.over[CSEL];
 card.append(el('p',{class:'small'},el('b',null,'Plan: '),ovv?ovLabel(ovv)+' (the schedule had: '+(pr?pr[1]:'nothing')+')':(pr?pr[1]:'no session')));
 {const chg=el('select',null,el('option',{value:''},ovv?'Back to the plan':'Change this day to...'),el('option',{value:'rest'},'Rest day'),el('option',{value:'class'},'Combat class'),curProg().sessions.map(s=>el('option',{value:'lift:'+s.name},'Lift: '+s.name)),curProg().sessions.map(s=>el('option',{value:'both:'+s.name},'Class + lift: '+s.name)));
  if(ovv)chg.value=ovv;
  card.append(el('div',{class:'sr',style:'margin-top:8px'},el('label',null,'Change this day ',chg),el('button',{class:'btn primary',onclick:()=>{if(chg.value)S.over[CSEL]=chg.value;else delete S.over[CSEL];save();renderWeek();renderHome();renderWarm()}},'Save')));
  if(ovv&&ovv!=='rest'&&CSEL<=todayStr())ovParts(ovv).forEach(n=>{const dk=CSEL+'|ov|'+n;if(!S.done[dk])card.append(el('div',{style:'margin-top:8px'},el('button',{class:'btn',onclick:()=>{S.done[dk]={d:CSEL};save();renderWeek();renderHome()}},'Mark '+n+' done on this day')))})}
 list.forEach(x=>card.append(el('div',{class:'gi'},el('span',null,el('b',null,x.name),x.sd&&x.sd!==CSEL?el('span',{class:'tag'},'Scheduled for '+nice(parseD(x.sd))):null),el('button',{class:'btn small',style:'margin-left:auto',onclick:()=>{delete S.done[x.k];save();renderWeek();renderHome()}},'Remove'))));
 if(CSEL<=todayStr()){
  const dow=sel.getDay(),back=S.wt==='five'?dow:(dow+6)%7,ws=addD(sel,-back),opts=[];
  sched().rows.forEach((r,i)=>{if(trackable(r)&&!S.done[dkey(ws,i)])opts.push([i,r[1]+' ('+nice(addD(ws,i))+')'])});
  if(opts.length){const pick=el('select',null,opts.map(o=>el('option',{value:o[0]},o[1])));
   card.append(el('div',{class:'sr',style:'margin-top:8px'},el('label',null,'Log a session on this day ',pick),el('button',{class:'btn primary',onclick:()=>{S.done[dkey(ws,+pick.value)]={d:CSEL};save();renderWeek();renderHome()}},'Add')))}
 }
 kids.push(card);c.replaceChildren(...kids);
}
// Wrap renderWeek so the Calendar redraws every time the Schedule is redrawn (both read S.done).
const _renderWeek=renderWeek;renderWeek=function(){_renderWeek();renderCal()};

/* ---------- WEEK PLANNER ----------
   Sits on the Schedule tab under the weekly tracker. It lists the next 10 days and lets you set each day (rest,
   class or any lift session). That writes S.over, the same setting as Change this day on the Calendar. It also
   checks spacing, using the lifts you ticked as done (S.done) and the plan for the coming days:
     - the same session again 3 days or less after it was last done or planned
     - a session that works the same muscles as the one the day before (grp below)
     - the 5th lifting day in a row
   Suggest a plan tries every way of placing this week's unfinished sessions on the days left (skipping up to two)
   and shows the one with the fewest warnings. Nothing changes until you press Apply. */
const PL_DAYS=10;
let PLS=null;   // the last suggestion shown (not saved)
// sessNameFrom: "Lower 1, quads" or "Push (swapped in)" -> the lift session name ("Lower 1", "Push"), or null for rest and class.
function sessNameFrom(text){const t=String(text).toLowerCase();let best=null;DATA.programs.forEach(p=>p.sessions.forEach(s=>{if(t.startsWith(s.name.toLowerCase())&&(!best||s.name.length>best.length))best=s.name}));return best}
// grp: which muscle areas a session works: P = chest, shoulders, triceps; B = back, biceps; Q = quads; H = hamstrings, glutes.
function grp(n){n=String(n).toLowerCase();if(/^push/.test(n))return['P'];if(/^pull/.test(n))return['B'];if(/^upper|^lift a/.test(n))return['P','B'];if(/^lower|^lift b/.test(n))return['Q','H'];if(/^lift c/.test(n))return['H','P','B'];return[]}
const GN={P:'chest, shoulders and triceps',B:'back and biceps',Q:'quads',H:'hamstrings and glutes'};
// planFor: what a date has in it: {n: lift session name or null, label, src}. A Calendar change wins, then the schedule row
// (a row already ticked done, possibly on another day, counts as nothing left for that date).
function planFor(ds){
 const ov=S.over[ds];
 if(ov){const parts=ovParts(ov);return {n:parts.find(x=>x!=='Class')||null,label:ovLabel(ov),src:'over'}}
 const d=parseD(ds),back=S.wt==='five'?d.getDay():(d.getDay()+6)%7,ws=addD(d,-back),r=sched().rows[back];
 if(!r)return {n:null,label:'Nothing planned',src:'plan'};
 if(isRest(r))return {n:null,label:r[1],src:'plan'};
 const dn=S.done[dkey(ws,back)];
 if(dn)return {n:null,label:r[1]+' (already done '+nice(parseD(dn.d))+')',src:'done'};
 return {n:sessNameFrom(r[1]),label:r[1],src:'plan'};
}
function liftHistory(){const m=doneByDate(),out=[];Object.keys(m).forEach(ds=>m[ds].forEach(x=>{const n=sessNameFrom(x.name);if(n)out.push({ds:ds,n:n,fut:false})}));return out}
// planEvents: every lift done so far plus the next PL_DAYS days. assign (optional) fixes the days it lists, used when testing suggestions.
function planEvents(assign){
 const ev=liftHistory(),td=todayStr(),doneToday=ev.some(e=>e.ds===td);
 for(let i=doneToday?1:0;i<PL_DAYS;i++){const ds=isoD(addD(parseD(td),i));const n=(assign&&ds in assign)?assign[ds]:planFor(ds).n;if(n)ev.push({ds:ds,n:n,fut:true})}
 return ev}
// checkEvents: warnings per date for planned days: {ds: [{w: weight, t: text}]}. Weight 4 = fix it, 1 to 1.5 = be careful.
function checkEvents(ev){
 const out={},add=(ds,w,t)=>{(out[ds]=out[ds]||[]).push({w:w,t:t})};
 const e2=ev.map(e=>({ds:e.ds,n:e.n,fut:e.fut,t:dayNum(e.ds),g:grp(e.n)})).sort((a,b)=>a.t-b.t);
 e2.forEach((e,i)=>{if(!e.fut)return;
  e2.slice(0,i).forEach(o=>{const gap=e.t-o.t;if(gap<1||gap>3)return;
   if(o.n===e.n)add(e.ds,gap<=2?4:1,e.n+' was '+(gap===1?'the day before':gap+' days before ('+nice(parseD(o.ds))+')')+', which is short for the same session. '+(gap<=2?'Move it or skip one.':'Keep it a notch lighter and stop 2 to 3 reps short.'));
   else if(gap===1){const sh=e.g.filter(x=>o.g.includes(x));if(sh.length)add(e.ds,4,'The day before is '+o.n+', which also works your '+sh.map(x=>GN[x]).join(' and ')+'. A rest day between is better.')}
    else if(gap<=3){const sh=e.g.filter(x=>(x==='Q'||x==='H')&&o.g.includes(x));if(sh.length===2)add(e.ds,1.5,o.n+' was '+gap+' days before ('+nice(parseD(o.ds))+') and also works your quads, hamstrings and glutes. A full rest day or two between lower days helps.')}
  })});
 const days=[...new Set(e2.map(e=>e.t))].sort((a,b)=>a-b);let run=0,prev=null;
 days.forEach(t=>{run=(prev!==null&&t-prev===1)?run+1:1;prev=t;if(run>=5)e2.filter(e=>e.t===t&&e.fut).forEach(e=>add(e.ds,1.5,'Lifting day '+run+' in a row. Plan a rest day soon.'))});
 return out}
const warnScore=o=>Object.values(o).reduce((a,l)=>a+l.reduce((b,x)=>b+x.w,0),0);
function combos(n,k){const out=[];(function rec(st,cur){if(cur.length===k){out.push(cur.slice());return}for(let i=st;i<n;i++){cur.push(i);rec(i+1,cur);cur.pop()}})(0,[]);return out}
// suggestPlan: best placement of this week's unfinished sessions on the days left this week, or null if nothing is left.
function suggestPlan(){
 const td=todayStr(),ws=weekStart(0),wes=isoD(addD(ws,6)),hist=liftHistory();
 const doneNames=new Set(hist.filter(e=>e.ds>=isoD(ws)&&e.ds<=wes).map(e=>e.n));
 const todo=sched().rows.filter(r=>!isRest(r)).map(r=>sessNameFrom(r[1])).filter(n=>n&&!doneNames.has(n));
 const days=[];for(let i=hist.some(e=>e.ds===td)?1:0;i<PL_DAYS;i++){const ds=isoD(addD(parseD(td),i));if(ds>wes)break;days.push(ds)}
 if(!todo.length||!days.length)return null;
 const p=curProg(),KS=0.1;   // KS: cost of each set a muscle falls short of 10 for the week
 const shortfall=names=>{const t=countSets(p,names.map(n=>p.sessions.find(s=>s.name===n)).filter(Boolean),0);return MG.reduce((a,g)=>a+Math.max(0,10-t[g].plan),0)};
 const base=[...doneNames];
 let best=null;
 for(let mask=(1<<todo.length)-1;mask>=0;mask--){
  const keep=todo.filter((_,i)=>mask&(1<<i)),drop=todo.filter((_,i)=>!(mask&(1<<i)));
  if(drop.length>2||keep.length>days.length)continue;
  const dw=drop.reduce((x,n)=>x+(/^lower/i.test(n)&&base.some(b=>/^lower/i.test(b))?0.5:2.5),0)+KS*shortfall(base.concat(keep));
  combos(days.length,keep.length).forEach(c=>{
   const assign={};days.forEach(ds=>{assign[ds]=null});c.forEach((di,j)=>{assign[days[di]]=keep[j]});
   const w=warnScore(checkEvents(planEvents(assign)))+dw;
   if(!best||w<best.w-1e-9)best={w:w,assign:assign,drop:drop}});
 }
 return best}
// applyPlan: write a suggestion into S.over (only where it differs from the schedule).
function applyPlan(pl){
 Object.keys(pl.assign).forEach(ds=>{delete S.over[ds]});
 Object.keys(pl.assign).forEach(ds=>{const want=pl.assign[ds],def=planFor(ds).n;if(want){if(want!==def)S.over[ds]='lift:'+want}else if(def)S.over[ds]='rest'});
 PLS=null;save();renderWeek();renderHome();renderWarm()}
const fmtN=n=>n%1?n.toFixed(1):String(n);
const MG=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
function setMapOf(name){return (DATA.setMap||[]).find(x=>new RegExp(x.match,'i').test(name))||null}
// countSets: planned and logged hard sets per muscle for some sessions of one program in one block week (see DATA.setMap).
function countSets(p,sessions,wk){
 const t={};MG.forEach(g=>{t[g]={plan:0,log:0}});
 sessions.forEach(s=>s.ex.forEach((e,i)=>{
  const nt=getNote(p,s,i,wk);if(nt&&nt.st==='skipped')return;
  const m=setMapOf(e.name);if(!m)return;
  const es=e.sets+(S.xs['x|'+lk(p,s,i,wk)]||0),a=getSets(p,s,i,wk);let lg=0;for(let j=0;j<es;j++){const x=a[j];if(x&&x.r!==''&&x.r!=null)lg++}
  (m.p||[]).forEach(g=>{t[g].plan+=es;t[g].log+=lg});(m.s||[]).forEach(g=>{t[g].plan+=es/2;t[g].log+=lg/2});
 }));
 return t}
function setsTable(tot,showLog){
 const rows=MG.map(g=>{const x=tot[g],st=x.plan<10?'below 10':x.plan>20?'above 20':'in range';
  return el('tr',null,el('td',null,g),showLog?el('td',null,fmtN(x.log)):null,el('td',null,fmtN(x.plan)),
   el('td',null,el('div',{class:'sbar'},el('i',{class:'pl',style:'width:'+Math.min(100,x.plan/20*100)+'%'}),showLog?el('i',{class:'lg',style:'width:'+Math.min(100,x.log/20*100)+'%'}):null,el('u')),el('span',{class:'small mute'},st)))});
 return el('div',{class:'tw'},el('table',null,el('thead',null,el('tr',null,['Muscle',showLog?'Logged':null,'Planned','Against 10 to 20'].map(h=>h?el('th',null,h):null))),el('tbody',null,rows)))}
function plannerNodes(){
 const out=[],td=todayStr(),hist=liftHistory(),doneOn={};hist.forEach(e=>{(doneOn[e.ds]=doneOn[e.ds]||[]).push(e.n)});
 const ev=planEvents(),warn=checkEvents(ev);
 out.push(el('h2',null,'Plan the next '+PL_DAYS+' days'));
 out.push(el('p',{class:'small mute'},'Change a day to move, add or skip a session. This is the same setting as Change this day on the Calendar. Warnings check rest between sessions that work the same muscles, a repeat of the same session within 3 days, and long runs of lifting days. They are a rule of thumb, so use your own judgement.'));
 const card=el('div',{class:'card'});
 for(let i=0;i<PL_DAYS;i++){
  const ds=isoD(addD(parseD(td),i)),pf=planFor(ds),ov=S.over[ds],dn=doneOn[ds],ws=warn[ds];
  const sel=el('select',{'aria-label':'Plan for '+nice(parseD(ds))},
   el('option',{value:''},ov?'Back to the schedule':'As scheduled'),
   el('option',{value:'rest'},'Rest day'),el('option',{value:'class'},'Combat class'),
   curProg().sessions.map(s=>el('option',{value:'lift:'+s.name},'Lift: '+s.name)),
   curProg().sessions.map(s=>el('option',{value:'both:'+s.name},'Class + lift: '+s.name)));
  sel.value=ov||'';
  sel.addEventListener('change',()=>{if(sel.value)S.over[ds]=sel.value;else delete S.over[ds];PLS=null;save();renderWeek();renderHome();renderWarm()});
  const row=el('div',{class:'prow'+(i===0?' now':'')},
   el('div',{class:'pd'},el('b',null,nice(parseD(ds))),i===0?el('span',{class:'tag'},'today'):null),
   el('div',{class:'pm'},el('div',null,pf.label),dn?el('div',{class:'small mute'},'Done: '+dn.join(', ')):null),
   el('div',{class:'ps'},sel));
  card.append(row);
  if(ws)ws.forEach(x=>card.append(el('div',{class:'pw '+(x.w>=4?'hard':'soft')},x.t)));
 }
 out.push(card);
 const wsd=isoD(weekStart(0)),wed=isoD(addD(weekStart(0),6));
 const names=hist.filter(e=>e.ds>=wsd&&e.ds<=wed).map(e=>e.n).concat(ev.filter(e=>e.fut&&e.ds<=wed).map(e=>e.n));
 const p=curProg(),ss=names.map(n=>p.sessions.find(s=>s.name===n)).filter(Boolean);
 out.push(el('div',{class:'sr'},
  el('button',{class:'btn primary',onclick:()=>{PLS=suggestPlan()||{none:true};renderWeek()}},'Suggest a plan for the rest of this week'),
  el('button',{class:'btn small',onclick:()=>{for(let i=0;i<PL_DAYS;i++)delete S.over[isoD(addD(parseD(td),i))];PLS=null;save();renderWeek();renderHome();renderWarm()}},'Reset these days to the schedule')));
 if(PLS){
  const b=el('div',{class:'card sug'});
  if(PLS.none)b.append(el('p',null,'Nothing left to place this week.'));
  else{
   b.append(el('h3',{style:'margin-top:0'},'Suggested plan'));
   Object.keys(PLS.assign).forEach(ds=>b.append(el('div',{class:'gi'},el('b',null,nice(parseD(ds))),el('span',{style:'margin-left:auto'},PLS.assign[ds]||'Rest'))));
   if(PLS.drop.length)b.append(el('p',{class:'small'},el('b',null,'Skipped this week: '),PLS.drop.join(', ')+'. Keeping it would cost more recovery than it gives.'));
   const left=checkEvents(planEvents(PLS.assign)),cnt=Object.values(left).reduce((a,l)=>a+l.length,0);
   b.append(el('p',{class:'small mute'},cnt?cnt+' lighter warning'+(cnt>1?'s':'')+' remain, mostly where this week runs into next week. They show in the list after you apply it.':'No warnings with this plan.'));
   b.append(el('div',{class:'sr'},el('button',{class:'btn primary',onclick:()=>applyPlan(PLS)},'Apply this plan'),el('button',{class:'btn small',onclick:()=>{PLS=null;renderWeek()}},'Dismiss')));
  }
  out.push(b);
 }
 out.push(el('h3',null,'Sets per muscle this week, if you follow the plan'));
 out.push(el('p',{class:'small mute'},'Adds up the sets in '+p.name+' for the sessions done so far this week plus the ones planned. '+DATA.setNote));
 out.push(setsTable(countSets(p,ss,0),false));
 return out}

/* ---------- REST TIMER ----------
   A bar at the bottom of the Lifts tab. Logging reps for a set starts it (turn that off with the tick box), or tap a preset.
   It counts down to an end time, so it stays right if the phone sleeps; it beeps and vibrates (where the phone allows it)
   when the time is up. The on/off choice is kept in this browser only (key flp_rest_v1), not synced. */
const RT={end:0,iv:null,auto:true,beeped:true,over:0};
try{const q=JSON.parse(localStorage.getItem('flp_rest_v1')||'{}');if(q.auto===false)RT.auto=false}catch(e){}
function rtSave(){try{localStorage.setItem('flp_rest_v1',JSON.stringify({auto:RT.auto}))}catch(e){}}
let RAC=null;
function rtUnlock(){try{if(!RAC){const A=window.AudioContext||window.webkitAudioContext;if(A)RAC=new A()}if(RAC&&RAC.state==='suspended')RAC.resume()}catch(e){}}
document.addEventListener('pointerdown',rtUnlock);document.addEventListener('keydown',rtUnlock);
function rtBeep(){try{rtUnlock();if(RAC)[0,.25,.5].forEach(t=>{const o=RAC.createOscillator(),g=RAC.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g);g.connect(RAC.destination);o.start(RAC.currentTime+t);o.stop(RAC.currentTime+t+.15)})}catch(e){}
 try{if(navigator.vibrate)navigator.vibrate([250,120,250,120,250])}catch(e){}}
const rtFmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const RTU={};
function rtBuild(){
 if(RTU.bar)return;
 const b=el('div',{id:'rest',class:'restbar',role:'timer','aria-label':'Rest timer'});
 RTU.bar=b;RTU.time=el('span',{class:'rtime'},'0:00');RTU.msg=el('span',{class:'rmsg small'},'Rest timer');RTU.fill=el('i');
 const btn=(t,fn)=>el('button',{class:'btn small',onclick:fn},t);
 RTU.auto=el('input',{type:'checkbox',checked:RT.auto,onchange:ev=>{RT.auto=ev.target.checked;rtSave()}});
 b.append(el('div',{class:'rprog'},RTU.fill),
  el('div',{class:'rrow'},RTU.msg,RTU.time,btn('-15 s',()=>rtAdd(-15)),btn('+15 s',()=>rtAdd(15)),btn('Stop',rtStop)),
  el('div',{class:'rrow'},[60,90,120,180].map(s=>btn(rtFmt(s),()=>rtStart(s))),el('label',{class:'chk small'},RTU.auto,' Start when I log a set')));
 document.body.append(b);b.style.display='none';
}
function rtStart(sec){rtBuild();RT.dur=sec;RT.end=Date.now()+sec*1000;RT.beeped=false;clearInterval(RT.iv);RT.iv=setInterval(rtTick,250);RTU.bar.classList.remove('over');rtTick();rtVis()}
function rtStop(){RT.end=0;clearInterval(RT.iv);RT.iv=null;if(RTU.bar){RTU.bar.classList.remove('over');RTU.time.textContent='0:00';RTU.msg.textContent='Rest timer';RTU.fill.style.width='0'}rtVis()}
function rtAdd(d){if(RT.end>Date.now()){RT.end+=d*1000;RT.dur=Math.max(5,(RT.dur||0)+d);rtTick()}else if(d>0)rtStart(d)}
function rtTick(){
 if(!RT.end)return;const left=(RT.end-Date.now())/1000;
 RTU.time.textContent=rtFmt(left);RTU.fill.style.width=Math.min(100,Math.max(0,(1-left/(RT.dur||1))*100))+'%';RTU.msg.textContent='Resting';
 if(left<=0&&!RT.beeped){RT.beeped=true;clearInterval(RT.iv);RT.iv=null;RT.end=0;RTU.bar.classList.add('over');RTU.msg.textContent='Rest over. Next set.';RTU.time.textContent='0:00';rtBeep();setTimeout(()=>{if(!RT.end){RTU.bar.classList.remove('over');RTU.msg.textContent='Rest timer'}},8000)}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&RT.end)rtTick()});
// rtVis: show the bar on the Lifts tab, or anywhere while it is counting down.
function rtVis(cur){rtBuild();if(cur)RT.cur=cur;const on=RT.cur==='lifts'||RT.end>0;RTU.bar.style.display=on?'':'none';document.body.classList.toggle('hasrest',on)}
// restFor: default rest by rep range: heavy (up to 8 reps) 3:00, 9 to 12 reps 2:00, higher 1:30, abs and holds 1:00.
function restFor(e,kind){const hi=parseInt(String(e.reps).split('-').pop())||10;if(kind==='time'||kind==='core')return 60;return hi<=8?180:hi<=12?120:90}
function rtAuto(e,kind){if(RT.auto)rtStart(restFor(e,kind))}

/* ---------- boot ---------- */
// renderAll: redraw every tab (used at start, on week type change, and after Import).
// If you add a tab, call its render function here.
function renderAll(){
 $('wtSeg').replaceChildren(...WT.map(([k,n])=>el('button',{class:S.wt===k?'on':'',onclick:()=>{S.wt=k;save();renderAll()}},n)));
 renderHome();renderWeek();renderLifts();renderMeals();renderRecipes();renderGroc();renderTrack();renderGuide();renderWarm();
}
// Text in the header and footer. Edit these when you update the plan.
$('sub').textContent='Prepared 5 Dec 2026: 165 lb, 23.2% body fat (DEXA, 3 Dec), goal 155 lb';
$('foot').textContent='Built from Fat_Loss_Plan_Streamlined.docx (5 Dec 2026). Macros are estimates from standard food values; log what you actually eat. This is general guidance, not medical advice.';
// Start the app: draw everything, then show the tab named in the URL.
// Always open on Today: drop any #tab left in the saved link or home-screen bookmark (for example #sync). Tab buttons still work.
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
renderAll();showTab();
