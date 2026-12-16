/* sync.js
   ==========================================================================
   Keeps your log the same on every device (phone, laptop) by saving it in a
   SECRET GitHub Gist: a small file on your GitHub account that only your
   token (and anyone with its long random link) can open.

   HOW IT WORKS
   1. Every saved item is flattened into one entry: a key plus a value plus a
      timestamp, for example  done|2026-11-29|five|0 -> {v:{d:'2026-12-01'}, t:1764...}
      Entries cover: finished sessions, lift sets, ticked groceries and picked shopping recipes, weigh-ins,
      and the week type and lift week.
   2. save() in app.js calls Sync.changed(). That records which entries changed
      (a deleted item becomes an entry with v:null, called a tombstone) and
      schedules a sync a couple of seconds later.
   3. A sync downloads the Gist, MERGES it with this device entry by entry
      (the newest timestamp wins), updates the screen if anything new came in,
      and uploads the merged copy if this device had anything newer.
   4. It also syncs when you open the page, when you come back to the tab, and
      about every 2 minutes while the page is visible.

   The token and Gist id are kept under their own storage key (flp_sync_v1),
   never inside your log, so Export my log does not contain the token.
   Needs the files app.js (for S, el, renderAll...) loaded before this one.
   ========================================================================== */
const Sync = (function () {
  const KEY = 'flp_sync_v1';              // where the token, gist id and timestamps live
  const FILE = 'fl-tracker-sync.json';    // name of the file inside the Gist
  const API = 'https://api.github.com';
  const DAY = 86400000;
  const WEEK_TYPES = ['five', 'two', 'three'];

  // cfg = {token, gist, meta, last}
  //   token  your GitHub token (stays in this browser only)
  //   gist   id of the Gist that holds the sync file
  //   meta   {entryKey: {v: value or null, t: ms timestamp}} as of the last time we looked
  //   last   time of the last successful sync (ms)
  let cfg = loadCfg();
  let busy = false;          // a sync is running
  let again = false;         // another sync was asked for while one was running
  let timer = null;          // pending debounced sync
  let pendingRender = false; // new data arrived while you were typing; redraw afterwards
  let status = { state: cfg.token ? 'idle' : 'off', msg: '' };
  // state: off | idle | syncing | ok | offline | error

  function loadCfg() {
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      if (o && o.token) return o;
    } catch (e) {}
    return { token: '', gist: null, meta: {}, last: 0 };
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  const on = () => !!cfg.token;
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* ---------- turning the log into entries and back ---------- */

  // flat(): everything we sync, as {entryKey: value}. Add a new kind of saved
  // data here (and in applyEntry) if you want it to sync too.
  function flat() {
    const o = {};
    o['set|wt'] = S.wt;
    o['set|wk'] = S.wk;
    for (const k in S.done || {}) o['done|' + k] = S.done[k];
    for (const k in S.lifts || {}) o['lifts|' + k] = S.lifts[k];
    for (const k in S.groc || {}) o['groc|' + k] = S.groc[k];
    for (const k in S.xs || {}) o['xs|' + k] = S.xs[k];                 // extra and warm-up set counts
    for (const k in S.gpick || {}) o['gpick|' + k] = S.gpick[k];        // recipes picked for the shopping list
    for (const k in S.gx || {}) o['gx|' + k] = S.gx[k];                 // ticks on the recipe shopping list
    for (const k in S.sides || {}) o['sides|' + k] = S.sides[k];
    for (const k in S.exnote || {}) o['exnote|' + k] = S.exnote[k];
    for (const k in S.archive || {}) o['archive|' + k] = S.archive[k];   // past lift blocks
    for (const k in S.warm || {}) o['warm|' + k] = S.warm[k];           // warm-ups marked done
    for (const k in S.over || {}) o['over|' + k] = S.over[k];           // calendar days changed to rest / class / a lift
    for (const k in S.carry || {}) o['carry|' + k] = S.carry[k];        // numbers carried over from the last block (week 1 targets)
    (S.weights || []).forEach(x => { o['weights|' + x.d] = +x.w; });
    (S.waist || []).forEach(x => { o['waist|' + x.d] = +x.w; });
    if (S.height) o['set|height'] = S.height;
    return o;
  }

  // applyEntry(): write one synced entry into S. A null value means "deleted".
  function applyEntry(key, val) {
    const i = key.indexOf('|');
    const sec = key.slice(0, i), k = key.slice(i + 1);
    if (sec === 'set') {
      if (k === 'wt' && WEEK_TYPES.includes(val)) S.wt = val;
      if (k === 'wk' && val >= 1 && val <= 4) S.wk = +val;
      if (k === 'height') { if (val > 40 && val < 90) S.height = +val; else delete S.height; }
    } else if (sec === 'weights') {
      S.weights = (S.weights || []).filter(x => x.d !== k);
      if (val !== null) S.weights.push({ d: k, w: val });
    } else if (sec === 'waist') {
      S.waist = (S.waist || []).filter(x => x.d !== k);
      if (val !== null) S.waist.push({ d: k, w: val });
    } else if (sec === 'done' || sec === 'over' || sec === 'warm' || sec === 'carry' || sec === 'lifts' || sec === 'groc' || sec === 'gpick' || sec === 'xs' || sec === 'gx' || sec === 'sides' || sec === 'exnote' || sec === 'archive') {
      S[sec] = S[sec] || {};
      if (val === null) delete S[sec][k]; else S[sec][k] = val;
    }
  }

  // recordChanges(): compare S with what we last recorded. Anything new or
  // different gets timestamp "now"; anything that disappeared becomes a tombstone.
  function recordChanges() {
    const cur = flat(), now = Date.now();
    for (const k in cur) {
      if (!cfg.meta[k] || !eq(cfg.meta[k].v, cur[k])) cfg.meta[k] = { v: cur[k], t: now };
    }
    for (const k in cfg.meta) {
      if (cfg.meta[k].v !== null && !(k in cur)) cfg.meta[k] = { v: null, t: now };
    }
  }

  /* ---------- merging with the copy in the Gist ---------- */

  // merge(remote): newest timestamp wins, entry by entry. On an exact tie the
  // Gist copy wins, so the first device you connect acts as the master.
  // Returns {changed: did S change?, push: does the Gist need our copy?}
  function merge(remote) {
    const before = JSON.stringify(flat());
    let push = false;
    const keys = new Set(Object.keys(cfg.meta).concat(Object.keys(remote)));
    keys.forEach(k => {
      const l = cfg.meta[k];
      const r = remote[k];
      if (r && (typeof r !== 'object' || typeof r.t !== 'number' || !('v' in r))) return; // ignore junk
      if (!r) { push = true; return; }                       // Gist lacks it: send ours
      if (!l) { cfg.meta[k] = r; applyEntry(k, r.v); return; } // new from Gist
      if (eq(l.v, r.v)) { cfg.meta[k].t = Math.max(l.t, r.t); return; }
      if (r.t >= l.t) { cfg.meta[k] = r; applyEntry(k, r.v); } // Gist is newer (or tie)
      else push = true;                                      // we are newer
    });
    return { changed: JSON.stringify(flat()) !== before, push };
  }

  // prune(): drop deletion markers older than 120 days so the file stays small.
  function prune(meta) {
    const out = {}, now = Date.now();
    for (const k in meta) {
      const e = meta[k];
      if (e.v === null && e.t > 0 && now - e.t > 120 * DAY) continue;
      out[k] = e;
    }
    return out;
  }

  /* ---------- talking to GitHub ---------- */

  async function gh(path, opt) {
    opt = opt || {};
    const res = await fetch(API + path, {
      method: opt.method || 'GET',
      headers: Object.assign({
        'Accept': 'application/vnd.github+json',
        'Authorization': 'Bearer ' + cfg.token,
        'X-GitHub-Api-Version': '2022-11-28'
      }, opt.body ? { 'Content-Type': 'application/json' } : {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined,
      cache: 'no-store'
    });
    if (!res.ok) { const e = new Error('GitHub ' + res.status); e.status = res.status; throw e; }
    return res.json();
  }

  // findGist(): look through your gists for the sync file (so a second device
  // finds the one the first device made).
  async function findGist() {
    for (let page = 1; page <= 5; page++) {
      const list = await gh('/gists?per_page=100&page=' + page);
      const g = list.find(x => x.files && x.files[FILE]);
      if (g) return g.id;
      if (list.length < 100) break;
    }
    return null;
  }
  async function createGist() {
    const g = await gh('/gists', {
      method: 'POST',
      body: {
        description: 'FL-Tracker sync data (safe to ignore)',
        public: false,
        files: { [FILE]: { content: JSON.stringify({ v: 1, entries: {} }) } }
      }
    });
    return g.id;
  }
  async function readRemote(id) {
    const g = await gh('/gists/' + id);
    const f = g.files && g.files[FILE];
    if (!f) return {};
    let text = f.content;
    if (f.truncated) text = await (await fetch(f.raw_url)).text();
    let doc;
    try { doc = JSON.parse(text); } catch (e) { throw new Error('The sync file in your Gist is damaged.'); }
    return (doc && doc.entries) || {};
  }
  async function writeRemote(id, entries) {
    await gh('/gists/' + id, {
      method: 'PATCH',
      body: { files: { [FILE]: { content: JSON.stringify({ v: 1, updated: new Date().toISOString(), entries }) } } }
    });
  }

  // A friendlier message for common failures.
  function friendly(e) {
    if (e.status === 401) return 'GitHub rejected that token. Check you copied all of it, and that it has the gist permission.';
    if (e.status === 403) return 'GitHub refused the request (403). The token may be missing the gist permission, or you hit a rate limit. Wait a few minutes and try again.';
    if (e.status === 404) return 'The sync file was not found on GitHub. It will be created again on the next sync.';
    if (e instanceof TypeError || /Failed to fetch|NetworkError|Load failed/i.test(e.message)) return 'Could not reach GitHub. Check your connection.';
    return e.message || String(e);
  }

  /* ---------- the sync itself ---------- */

  // syncCore(): one full round: record changes, download, merge, redraw, upload.
  async function syncCore() {
    recordChanges();
    if (!cfg.gist) { cfg.gist = (await findGist()) || (await createGist()); persist(); }
    let remote;
    try { remote = await readRemote(cfg.gist); }
    catch (e) { if (e.status === 404) { cfg.gist = null; persist(); } throw e; }
    recordChanges();                 // pick up anything edited while we were downloading
    const r = merge(remote);
    if (r.changed) {
      // save S without calling save() (that would re-trigger a sync)
      try { localStorage.setItem('flp_streamlined_v1', JSON.stringify(S)); } catch (e) {}
      rerender();
    }
    if (r.push) await writeRemote(cfg.gist, prune(cfg.meta));
    cfg.meta = prune(cfg.meta);
    cfg.last = Date.now();
    persist();
  }

  // run(): syncCore with status updates and error handling. Never throws.
  async function run() {
    if (!on()) return;
    if (busy) { again = true; return; }
    busy = true; again = false;
    setStatus('syncing');
    try {
      await syncCore();
      setStatus('ok');
    } catch (e) {
      const offline = e instanceof TypeError || /Failed to fetch|NetworkError|Load failed/i.test(e.message) || (typeof navigator !== 'undefined' && navigator.onLine === false);
      setStatus(offline ? 'offline' : 'error', friendly(e));
      if (e.status === 404) again = true;
    } finally {
      busy = false;
      if (again) { again = false; schedule(2500); }
    }
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(run, ms);
  }

  // changed(): called by save() in app.js after every edit.
  function changed() {
    if (!on()) return;
    recordChanges();
    persist();
    schedule(2500);
  }

  // connect(): first-time setup on this device. Throws a friendly error if the token is wrong.
  async function connect(token) {
    token = (token || '').trim();
    if (!token) throw new Error('Paste your token first.');
    const old = cfg;
    cfg = { token, gist: null, meta: {}, last: 0 };
    // Everything already on this device starts with timestamp 0, so anything
    // already in the Gist wins over it and nothing here is lost (items that
    // exist only here are uploaded).
    const cur = flat();
    for (const k in cur) cfg.meta[k] = { v: cur[k], t: 0 };
    busy = true;
    setStatus('syncing');
    try {
      await syncCore();
      persist();
      setStatus('ok');
    } catch (e) {
      cfg = old.token ? old : { token: '', gist: null, meta: {}, last: 0 };
      try { localStorage.removeItem(KEY); } catch (x) {}
      setStatus(cfg.token ? status.state : 'off');
      throw new Error(friendly(e));
    } finally {
      busy = false;
    }
  }

  function disconnect() {
    clearTimeout(timer);
    cfg = { token: '', gist: null, meta: {}, last: 0 };
    try { localStorage.removeItem(KEY); } catch (e) {}
    setStatus('off');
  }

  /* ---------- screen updates ---------- */

  const isEditing = () => {
    const a = document.activeElement;
    return !!a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName);
  };
  // rerender(): redraw all tabs with the new data, but wait if you are typing.
  function rerender() {
    if (isEditing()) { pendingRender = true; return; }
    renderAll();
  }

  const hhmm = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  function setStatus(state, msg) {
    status = { state, msg: msg || '' };
    updateBadge();
    if (location.hash === '#sync' && !isEditing()) renderSync();
  }

  // The small status line in the header (links to the Sync tab).
  function updateBadge() {
    const b = document.getElementById('syncbadge');
    if (!b) return;
    const text = {
      off: 'Sync is off. Tap to set up.',
      idle: 'Sync on',
      syncing: 'Syncing...',
      ok: 'Synced at ' + (cfg.last ? hhmm(cfg.last) : ''),
      offline: 'Offline. Will sync when back online.',
      error: 'Sync problem. Tap for details.'
    }[status.state];
    b.textContent = text;
    b.className = 'syncb' + (status.state === 'error' ? ' err' : '');
  }

  // renderSync(): the Sync tab.
  function renderSync() {
    const c = document.getElementById('tab-sync');
    if (!c) return;
    const kids = [el('h2', null, 'Sync between devices')];
    kids.push(el('p', null, 'Your log is saved in each browser separately. Turn on sync to keep your phone and laptop in step: sessions, lifts, groceries and weigh-ins you enter on one show up on the other.'));

    if (!on()) {
      kids.push(el('h3', null, 'Set up (about 2 minutes, once per device)'));
      kids.push(el('ol', { class: 'b' },
        el('li', null, 'On github.com open your profile picture, then Settings, then Developer settings, then Personal access tokens, then Tokens (classic).'),
        el('li', null, 'Choose Generate new token (classic). Name it "FL-Tracker sync" and pick an expiration.'),
        el('li', null, 'Tick only the box called gist, then Generate token.'),
        el('li', null, 'Copy the token right away (it starts with ghp_). GitHub shows it once.'),
        el('li', null, 'Paste it below and press Connect. Do the same on your other device with the same token.')));
      const inp = el('input', { type: 'password', placeholder: 'Paste your token (ghp_...)', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', style: 'width:100%;max-width:420px' });
      const msg = el('div', { class: 'small', style: 'margin-top:8px' });
      const btn = el('button', { class: 'btn primary', onclick: async () => {
        btn.disabled = true; msg.className = 'small mute'; msg.textContent = 'Connecting...';
        try { await connect(inp.value); } catch (e) {
          msg.className = 'small'; msg.style.color = 'var(--bad)'; msg.textContent = e.message; btn.disabled = false; return;
        }
        renderAll();
      } }, 'Connect');
      kids.push(el('div', { class: 'card' }, el('label', null, 'GitHub token', el('div', null, inp)), el('div', { style: 'margin-top:10px' }, btn), msg));
    } else {
      const n = Object.keys(cfg.meta).filter(k => cfg.meta[k].v !== null && k.indexOf('set|') !== 0).length;
      const card = el('div', { class: 'card' },
        el('b', null, 'Sync is on'),
        el('div', { class: 'small mute' }, cfg.last ? 'Last sync: ' + new Date(cfg.last).toLocaleString() : 'Not synced yet.'),
        el('div', { class: 'small mute' }, n + ' items tracked.'));
      if (status.state === 'error' || status.state === 'offline') card.append(el('div', { class: 'callout warn' }, status.msg || 'Offline. Changes are kept on this device and will upload when you are back online.'));
      card.append(el('div', { class: 'sr', style: 'margin-top:10px' },
        el('button', { class: 'btn primary', onclick: () => run() }, 'Sync now'),
        cfg.gist ? el('a', { class: 'btn', href: 'https://gist.github.com/' + cfg.gist, target: '_blank', rel: 'noopener' }, 'Open the sync file on GitHub') : null,
        el('button', { class: 'btn', onclick: () => { if (confirm('Disconnect this device? Your log stays on this device and in the Gist; sync just stops here.')) { disconnect(); renderAll(); } } }, 'Disconnect')));
      kids.push(card);
    }

    kids.push(el('h3', null, 'Good to know'));
    kids.push(bullets([
      'What syncs: finished sessions and their dates, lift weights and reps (including left and right arm reps), the Reps per arm choice, changed / skipped / substituted notes on exercises, ticked groceries, weigh-ins, waist measurements, warm-ups marked done, days you changed on the calendar, the numbers carried over from your last block, the week type and the lift week. The selected program and session on the Lifts tab stay per device.',
      'If two devices change the same item: the newest edit wins. The first device you connect wins ties.',
      'Offline: changes stay on the device and upload next time it can reach GitHub. Sync runs when you open the page, return to it, and every couple of minutes while it is open.',
      'Privacy: the data is in a secret Gist. It is not listed or searchable, but anyone who has its link could read it. The token stays in this browser only and is never put in an exported log.',
      'To stop: press Disconnect here, then delete the token on GitHub (Settings, Developer settings) and the Gist if you want it gone.'
    ]));
    c.replaceChildren(...kids);
  }

  /* ---------- start-up ---------- */

  function start() {
    updateBadge();
    renderSync();
    if (on()) run();
    // Sync again when you come back to the tab or the phone gets signal.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && on() && Date.now() - (cfg.last || 0) > 20000) run();
    });
    window.addEventListener('online', () => { if (on()) run(); });
    // Redraw after you finish typing if new data arrived meanwhile.
    document.addEventListener('focusout', () => {
      if (!pendingRender) return;
      setTimeout(() => { if (!isEditing()) { pendingRender = false; renderAll(); } }, 400);
    });
    // Light polling while the page is open.
    setInterval(() => { if (on() && document.visibilityState !== 'hidden') run(); }, 120000);
  }

  return { changed, run, connect, disconnect, start, on, renderSync, _cfg: () => cfg, _status: () => status };
})();

// Make renderAll() redraw the Sync tab too, then start.
const _renderAllBase = renderAll;
renderAll = function () { _renderAllBase(); Sync.renderSync(); };
Sync.start();
