# FL-Tracker

A phone-friendly fat loss plan tracker: today's session and meals, a weekly
schedule with done-on-a-different-day tracking, a calendar, lift logs, a meal
builder, groceries and weight tracking. No build step and no libraries: it is
plain HTML, CSS and JavaScript.

## Files

| File | What it is | Edit it to... |
| --- | --- | --- |
| `index.html` | The page skeleton: header, one empty section per tab, script tags. | add a tab section or change the page title |
| `style.css` | All the looks, in the black, red and white Absolute Recomp style. Colours and fonts are variables on the first lines. | change colours, spacing, layout |
| `data.js` | All the plan content (meals, schedules, lifts, groceries, guide text). | change exercises, meals, text, links |
| `app.js` | All the logic. Commented section by section. | change how something behaves |
| `photos.js` | The Photos tab: progress photos behind a 4-digit PIN, saved on the device only. Loads after `app.js`. | change the lock rules, photo size or poses |
| `sync.js` | Keeps your log the same on phone and laptop through a secret GitHub Gist. Loads after `app.js`. | change what syncs or how conflicts resolve |

## Run it on your computer

Double-click `index.html`. No server is needed. Edit a file, save, refresh the
browser (Ctrl+F5 if you do not see the change).

If something breaks, press F12, open the Console tab and read the first red
error. It names the file and line. A missing comma or quote in `data.js` is the
usual cause.

## Your saved log

Everything you log is saved in the browser under the key `flp_streamlined_v1`
(see the top of `app.js`). Do not rename that key or your old log will look
empty. Saved data belongs to the web address, so the copy on your computer
(`file://`) and the copy on GitHub Pages have separate logs. Use Export my log and
Import log on the Lifts tab to move a log between them.

## Sync between devices

Open the Sync tab and follow the steps: make a GitHub token (classic, with only
the `gist` box ticked), paste it, press Connect, and repeat on each device with
the same token. After that every change is merged through a secret Gist.

- Each item (a finished session, a set, a weigh-in...) is stored with a
  timestamp; when two devices differ, the newest edit wins. Deletions are
  stored as markers so they spread too.
- The token lives in the browser under `flp_sync_v1`, separate from your log, so
  an exported log never contains it.
- To sync more or fewer things, edit `flat()` and `applyEntry()` in `sync.js`.
- `sync.js` has a long comment at the top explaining the design.

## Publish on GitHub Pages

1. Open your FL-Tracker repo on GitHub, choose Add file, then Upload files.
2. Drag in `index.html`, `style.css`, `data.js`, `app.js`, `photos.js` and `sync.js` (and this
   README if you like). Keep the same names. Commit.
3. Wait about a minute, then reload the site.

Browsers cache CSS and JS files. If you publish a change and still see the old
version, raise the number in `index.html`, for example `app.js?v=1` to
`app.js?v=2` (do this for each file you changed).

## Tips for editing

- Change a number or sentence in `data.js` first. It is the safest place to learn.
- Targets, start weight and goal are constants near the top of `app.js`.
- Keep a copy of the folder before big changes. An editor such as VS Code helps
  (it shows missing brackets and can format the code).
- Idea list: rest timer, a notes box per exercise, sync between phone and laptop.

## Photos and the PIN

- The Photos tab asks you to set a 4-digit PIN the first time. After that it is locked every time you leave the tab, tap Lock now, or leave the page in the background for a minute.
- Photos are saved inside this browser only (IndexedDB). They are not uploaded, not in the Gist sync and not in Export my log. Each phone or computer has its own photos.
- Each photo is stamped with the date and time you added it. Use Save to device in the photo viewer to keep a copy, because clearing the browser's site data deletes them. On iPhone, adding the page to the Home Screen helps stop Safari clearing it.
- The PIN is stored as a salted hash. It locks the screen but does not encrypt the files.
- Forgot the PIN: use the link on the lock screen. It erases all photos and the PIN.

## Recipes and calendar colours (Dec 2026)
- Recipes tab: recipes live in data.js under trendyRecipes (name, tag, kcal, p, f, c, per, time, fits, ingredients, steps, tip). Macros are estimates.
- Calendar: green trained, blue rest, red skipped (past scheduled session not done, after your first logged session), yellow combat class. Logic is dayInfo() in app.js. Any day can be changed to Rest, Combat class or a lift from the day card (saved in S.over, synced); todayRow() then shows the change on the Today tab. Waist-to-height uses HEIGHT_DEFAULT (67 in) unless a height is typed.

## Meal and recipe photos (Dec 2026)
- mealimgs.js holds example photos from Wikimedia Commons (only public domain, CC0, CC BY and CC BY-SA). Keys are "m:<meal id>" for meals and "r:<recipe name>" for recipes. Each entry has u (image URL), a (author), l (licence) and p (Commons page). To change a photo, edit or delete its entry. Items with no entry show no picture (meals) or the line icon (recipes).
- The photos are hot-linked, so they need an internet connection and are not stored in the app. The credit line under each one is required by the licences, so keep it.
- mealphotos.js (MealPics) adds an "Add my photo" button to every meal and recipe. Your own photo is shrunk to 900 px and saved in this browser only (IndexedDB flp_mealpics). It is not synced and not in Export my log, and it replaces the example photo on that device.
- Script order in index.html matters: data.js, app.js, photos.js, mealimgs.js, mealphotos.js, sync.js.

## Muscles under each lift (Dec 2026)
- data.js has a muscles list (match, m). The first entry whose match fits an exercise name is shown as "Targets: ..." under the exercise in the Lifts tab. Add or edit lines there; no per-exercise edits needed.
- Pull day (Version 1) now ends with cable lateral raise, dumbbell shrug and farmer carry (added at the end, so logged numbers stay with the right exercise).

## Recipe staples and recipe shopping list (Dec 2026)
- Groceries tab, under the weekly list: "Recipe staples" (groups of sauces, oils, spices and dry goods to keep at home; ticks are saved under groc keys "fx.<id>") and "Recipe shopping list" (tick the recipes you plan to make, get a merged list by store with gram totals).
- Both read DATA.grocItems at the end of data.js. Each row: id, n (name), s (0 Costco/Sam's, 1 H Mart, 2 Walmart), c (group), re (pattern matched against recipe ingredient lines), no (pattern that rules a line out), g (add up grams), wk (also on the weekly list), q (search words for the store link).
- A recipe ingredient missing from the generated list means no row matches it: add a row. Salt, pepper, water and oil spray are skipped on purpose.
- Picked recipes (S.gpick) and list ticks (S.gx) sync; sync.js v7.

## Extra and warm-up sets, wording by exercise (Dec 2026)
- Lifts tab: each exercise has + Warm-up set / + Extra set buttons (and - to remove the last). Counts are saved per exercise per week in S.xs (synced, sync.js v8); warm-up numbers are in S.lifts under keys starting "u". Warm-ups are not counted in the "sets logged" bar; extra sets are.
- exKind() in app.js sorts exercises into time (planks, holds, wall sit: Time (sec) plus weight), leg (Reps per leg), core (per side) and arm (Reps per arm). Edit its patterns to reclassify an exercise.
- Added recipes: Birria tacos, Zaxby's style, Cane's style and Nashville hot chicken paste blends (pushed onto DATA.trendyRecipes at the end of data.js).

## 2026-12-16 update: Pull trim, stretch picks, ab work
- Pull (Version 1) trimmed from about 23 to 19 sets: removed Dumbbell shrug and Farmer carry (the last two slots, so saved numbers for the other lifts stay put).
- Stretch-focused picks: Leg curl is now Seated leg curl, Curl is now Incline dumbbell curl (all programs). Stretch tips added to several lifts. New "Stretch-focused picks" section on the Lifts tab is DATA.stretchIntro and DATA.stretchPicks at the end of data.js.
- Isolation effort: compounds stop 1 to 3 reps short of failure, isolation lifts 0 to 2 short (trainIntro, fiveIntro).
- Ab work: Cable crunch 8-12 reps, Hanging leg raise 8-15 reps (tilt tips), Pallof press added to the Upper days.

## 2026-12-17 update: week planner, rest timer, sets per muscle, backup splits
- Week tab, "Plan the next 10 days" (plannerNodes in app.js): one drop-down per day. It writes S.over, the same setting as Change this day on the Calendar, so both views agree and it syncs. Warnings come from checkEvents: same session within 3 days, overlapping muscle groups on back-to-back days (grp), lower day within 3 days of another lower day, 5th lifting day in a row. Weights are in that function. They are a rule of thumb.
- Suggest a plan (suggestPlan) tries every way to place this week's unfinished sessions on the days left, skipping up to two, and scores warnings plus a cost per skipped session plus a small cost for muscles under 10 sets. Nothing changes until Apply this plan.
- Rest timer (Lifts tab, bottom bar): presets 1:00 / 1:30 / 2:00 / 3:00, -15 s, +15 s, Stop. Tick "Start when I log a set" to start it after each reps entry (restFor picks 3:00 for 8 reps or fewer, 2:00 for 9 to 12, 1:30 above, 1:00 for holds and core). The tick box is saved on the device only (localStorage flp_rest_v1, not synced). Beep and vibration at zero; iPhone needs one tap on the page first for sound. It only runs while the page is open.
- Sets per muscle: DATA.setMap (end of data.js) gives each exercise its main muscles (1 set each) and helpers (0.5 set each). Week tab shows planned sets if you follow the plan; Lifts tab shows Logged and Planned for the block week against 10 to 20. Add a row to setMap for any new exercise or it is not counted.
- Backup splits brought in line with the 5-day split: 2-class Upper A has Overhead cable triceps extension; 3-class has Cable lateral raise, Standing calf raise, Pallof press (Lift A) and Incline dumbbell curl (Lift C); Version 2 has Cable lateral raise, Standing calf raise, Cable crunch (Lower 1), Pallof press (Upper), Hanging leg raise (Lower 2). v2Intro now says 12 to 16 sets. Three duplicate substitution rows in subGroups were merged.
- Upload: data.js (v24), app.js (v28), style.css (v17), index.html. sync.js is unchanged (v8).

- 2026-12-18: Pull-ups replaced by Neutral-grip pulldown (same slot, so saved numbers stay) in Version 1 Pull, Version 2 Pull, 2-class Upper B and 3-class Lift B. Calisthenics programs keep pull-ups or inverted rows. Upload data.js (v25) and index.html.
