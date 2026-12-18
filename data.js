/* data.js
   ==========================================================================
   All the plan content. Edit the text here without touching app.js.
   If the page goes blank after an edit, open the browser console (F12) and
   look for a red error: it is almost always a missing comma, quote or bracket.

   WHERE THINGS ARE (top-level keys of DATA)
     schedules   five / two / three: each has a title and rows of
                 [day, session, notes]. The row ORDER is the day order, and
                 the app relies on it (do not reorder rows).
     programs    lift programs (the three '*_cal' ones are the no-gym Calisthenics versions; exercises may have a tip line). Each has id, group (five/two/three), name,
                 note and sessions: [{name, sub, ex:[{name, sets, reps}]}].
                 Add or rename an exercise inside ex. Optional keys on an exercise:
                   "side": true     separate Reps L / Reps R boxes (one arm or leg at a time)
                   "parts": ["Triceps", "Biceps"]   a superset: each part gets its own
                                    section of weight and reps boxes
                 The Lifts tab also has a "Reps per arm" tick box on every exercise
                 that overrides this default for you.
     meals       B (breakfast), L (lunch), S (snack), D (dinner). Each meal has
                 id, name, items (description), kcal, p (protein), f (fat),
                 c (carbs). Ids such as "B3" are referenced by the week table.
     week        the meal week table: [day, B, L, S, D, "P/F/C", "kcal"].
     trendyRecipes  Recipes tab (optional img: a photo URL or file name, optional subs: list of swap suggestions): [{name, tag, kcal, p, f, c, per, time, fits, ingredients, steps, tip}], plus trendyIntro and targets
   stores      grocery lists: [{name, items:[text]}]. Write a link as
                 [[label|https://...]]; it becomes a clickable link.
     swaps       equipment swaps: [exercise, alternative].
     warmup      Warm-up tab: {intro, routines:[{id,name,time,for,dynamic,static}], notes}; each step is [move, dose, cue, photo id or "", extra how-to text or ""]. Photo ids are folders in the free-exercise-db project.
     calSwaps    calisthenics (no gym) replacements: [gym exercise, replacement, easier / harder]. calSwapsIntro is the lead-in text.
     subGroups   the Substituted drop-down on the Lifts tab: [{match, options}]. The first
                 group whose match (a regex, ignoring case) fits the exercise name supplies
                 the options. "Other" is always added at the end.
     snapshot, options, howto, rules, progression, routine, ifthis, diet,
     gyms, busy, busyTable, recipes, prep, mealRules ...
                 text tables and bullet lists shown on the matching tab.
     *Intro / *Note / medical   single paragraphs of text.

   Changing a meal's numbers does not update the week table's totals; edit
   both. Item order inside each list is the order shown on screen.
   ========================================================================== */
const DATA = {
  "title": "Fat Loss Plan: Training and Meals",
  "sub": "Prepared 5 Dec 2026   |   23 y/o male, 5'8\", 165 lb, 23.2% body fat (DEXA, 3 Dec)   |   Goal: 155 lb",
  "snapshot": [
    [
      "Goal",
      "155 lb, set by your DEXA targets: 128 lb lean mass (126.7 on 3 Dec) and 17.8% body fat (23.2%), which works out to about 155.7 lb. That is about 10.6 lb of fat lost while holding or adding a little lean mass. About 150 lb (15 to 16%) is an optional phase 2."
    ],
    ["Daily targets (MacroFactor)", "1,617 kcal  |  163 g protein  |  41 g fat  |  148 g carbs, same every day"],
    ["Rate and timeline", "About 1 lb a week in MacroFactor: roughly 10 weeks (mid to late Feb 2027)."],
    [
      "Training",
      "Default: the 5-day split (push, pull, lower, upper, lower). Backups: the 2-class week (4 upper/lower lifts, 2 classes) and the 3-class week (3 full-body lifts, 3 classes)."
    ],
    [
      "Work schedule",
      "Work Wed to Sun, 6:00am to 4:30pm. Off Mon and Tue. Combat classes run Mon to Fri at 5pm or 1pm. The 1pm class only works on off days (Mon, Tue); on work days only the 5pm class works."
    ],
    [
      "Daily movement",
      "8,000 to 10,000 steps. Check your work-day steps first, since your job may already cover this."
    ],
    [
      "Check-ins",
      "Waist and photos every 2 weeks. Body fat every 4 to 6 weeks with the same method each time. See Tracking and adjustments for what to do with the numbers."
    ]
  ],
  "options": [
    ["Week type", "Lifts", "Classes", "Rest days", "Use it when"],
    [
      "5-day split (default)",
      "5",
      "0 or 1",
      "1 or 2",
      "Your normal week. Highest volume, so keep sleep at 7 or more hours. Fits one easy technique class on Wednesday or Friday."
    ],
    [
      "2-class",
      "4",
      "2",
      "1",
      "A good week when you want a hard class every week. Best balance of muscle protection and skills."
    ],
    ["3-class", "3", "3", "1", "Recovery is good and you want more mat or pad time."]
  ],
  "optNote": "Your fat loss rate comes from the MacroFactor deficit, not the week type. The week type mostly decides how much muscle you keep and how much recovery you can afford. Run the 5-day split for 3 to 4 weeks, and move to the 3-class week only if your lifts are holding or climbing and you sleep 7 or more hours.",
  "howto": [
    "Default: the 5-day split (5 lifts, one easy technique class on Wednesday or Friday, no hard sparring). Run it for the first 3 to 4 weeks.",
    "Green light to move to the 3-class week (more mat time): main lifts holding or climbing, 7 or more hours of sleep, no lingering joint pain, hunger manageable.",
    "Drop back a level: if your main lifts fall for 2 weeks in a row, sleep or hunger gets bad, or you pick up an injury, go from the 5-day split to the 2-class week (4 lifts, one hard class). The 2-class week is also the pick when you want a hard class every week.",
    "Meals and calories: your meals and MacroFactor targets do not change between week types. MacroFactor adjusts your targets from your actual weight trend, so do not add class calories yourself."
  ],
  "scheduleIntro": "Pick one each week. Lifts on work days are timed after your shift (about 5pm). Classes run at 5pm or 1pm: the 1pm class only works on your off days (Mon, Tue). On work days only the 5pm class works, and your shift ends at 4:30pm, so leave straight from work. Meals follow the day of the week in every version (see The week in the Meals section).",
  "schedules": {
    "five": {
      "title": "5-day split week (5 lifts, 1 optional easy class), the default",
      "rows": [
        ["Sun (work)", "Push", "After your shift, about 5pm. Chest, shoulders, triceps."],
        ["Mon (off)", "Pull", "Midday or morning. Back, rear delts, biceps."],
        ["Tue (off)", "Lower 1, quads", "Midday or morning."],
        [
          "Wed (work)",
          "Rest, walk (or 1 class)",
          "Optional: one technique class with pads or drilling and no hard sparring. 5pm class; leave straight from work (shift ends 4:30pm)."
        ],
        ["Thu (work)", "Upper", "After your shift."],
        [
          "Fri (work)",
          "Rest, walk (or 1 class)",
          "Full rest, or the optional technique class if you skipped Wednesday. 5pm class; leave straight from work."
        ],
        ["Sat (work)", "Lower 2, hinge and glutes", "After your shift. Four days after Lower 1."]
      ]
    },
    "two": {
      "title": "2-class week (4 lifts, 2 classes), backup",
      "rows": [
        [
          "Mon (off)",
          "Class 1, the hard one",
          "Live sparring or rolling is fine. You are freshest after Sunday's rest. Take the 1pm or 5pm class."
        ],
        ["Tue (off)", "Upper A", "Midday or morning."],
        ["Wed (work)", "Lower A", "After your shift, about 5pm."],
        [
          "Thu (work)",
          "Class 2, technique",
          "Pads, drilling or technique. Legs will be sore from Lower A, so keep it easy. 5pm class; leave straight from work (shift ends 4:30pm)."
        ],
        ["Fri (work)", "Upper B", "After your shift."],
        ["Sat (work)", "Lower B", "After your shift."],
        ["Sun (work)", "Rest, walk", "Full rest."]
      ]
    },
    "three": {
      "title": "3-class week (3 lifts, 3 classes), backup",
      "rows": [
        ["Mon (off)", "Class 1, the hard one", "Live sparring or rolling is fine. Take the 1pm or 5pm class."],
        ["Tue (off)", "Lift A, upper emphasis", "Midday or morning."],
        [
          "Wed (work)",
          "Class 2, technique",
          "Pads, drilling or technique. No hard sparring. 5pm class; leave straight from work (shift ends 4:30pm)."
        ],
        ["Thu (work)", "Lift B, legs emphasis", "After your shift."],
        [
          "Fri (work)",
          "Class 3, light technique",
          "Keep it easy, since Lift C is the next day. 5pm class; leave straight from work (shift ends 4:30pm)."
        ],
        ["Sat (work)", "Lift C, hinge and upper", "After your shift."],
        ["Sun (work)", "Rest, walk", "Full rest."]
      ]
    }
  },
  "rules": [
    "Only one hard class a week (2-class and 3-class weeks). The other classes are technique, pads or drilling. The 5-day split fits one easy technique class on Wednesday or Friday, no hard sparring.",
    "Eat your snack (S1 or S2) 1 to 2 hours before class. For a 1pm class (off days), have it about 11:30am. For a 5pm class, have it about 3:30pm on off days, or your usual 2:30pm snack at work on work days. Dinner after class, about 7 to 7:30pm. Pack your gym bag the night before, since you only have 30 minutes between clocking out and a 5pm class.",
    "Injury comes first. Grappling carries more injury risk than striking. If you get hurt, protect your lifting and skip classes until you are cleared.",
    "Warning signs: main lifts dropping for 2 or more weeks, poor sleep, constant hunger, or joint pain that does not clear up."
  ],
  "trainIntro": "Start compound lifts 1 to 3 reps short of failure. Take isolation lifts (curls, raises, extensions, leg curls, calves) closer: 0 to 2 reps short, and the last set can go to failure. Warm up with 1 to 2 lighter sets on the first lift. Use the blank columns to log the weight you used in each week. Exercises are ordered so that two lifts for the same muscle never come back to back; keep the order as written.",
  "fiveIntro": "Your default week. Every muscle is trained twice a week, with more total sets than the 4-lift weeks. Each session is about 15 to 20 working sets, roughly 60 to 70 minutes. Same rules as the other lifts: stop compounds 1 to 3 reps short of failure and isolation lifts 0 to 2 short, warm up on the first lift, and log your weights in the Wk columns. Two versions of the lifts follow: version 1 is balanced, with isolation work, and version 2 is mostly compound lifts. The schedule is the same, so pick one.",
  "fiveHow": [
    "Best for muscle: this is the highest-volume option in the plan. It also costs the most recovery in a deficit, so keep sleep at 7 or more hours, and drop back to the 2-class week if your lifts stall or your joints hurt.",
    "Classes: it fits one technique class on Wednesday or Friday at most. For two classes, use the 2-class week.",
    "Missed a session: do not double up. Drop Upper first, since it overlaps with Push and Pull, and keep Push, Pull and both Lower days.",
    "Drop back to the 2-class week if your main lifts fall for 2 weeks in a row, sleep or hunger gets bad, or something starts to hurt. Take an easy week (half the sets, same weights) every 6 to 8 weeks.",
    "Meals and calories do not change. Use the same weekly meals and let MacroFactor adjust your targets."
  ],
  "v2Intro": "Same schedule as version 1. Push, Pull and Lower 1 are heavy (5 to 8 reps); Upper and Lower 2 use moderate reps to spare your joints. Sessions are 12 to 16 sets, and the few isolation lifts cover side delts, rear delts, hamstrings, calves and abs. Use it when time is short or your joints need a break from high-volume accessories.",
  "programs": [
    {
      "id": "five1",
      "group": "five",
      "name": "Version 1: balanced",
      "note": "Compounds plus isolation. About 15 to 17 sets a session.",
      "sessions": [
        {
          "name": "Push",
          "sub": "chest, shoulders, triceps",
          "ex": [
            {
              "name": "Bench press",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Seated dumbbell overhead press",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Incline dumbbell press",
              "sets": 3,
              "reps": "8-10",
              "tip": "Lower slowly to a deep stretch at the chest with the elbows about 45 degrees from your sides, then press."
            },
            {
              "name": "Triceps pushdown",
              "sets": 3,
              "reps": "10-12"
            },
            {
              "name": "Cable lateral raise",
              "sets": 3,
              "reps": "12-15",
              "tip": "Stretch-focused: set the cable low and behind or across you so the side delt is stretched at the bottom. Lead with the elbow.",
              "side": true
            },
            {
              "name": "Overhead cable triceps extension",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused: keep the elbows high by your ears and lower until the triceps are fully stretched, then press."
            }
          ]
        },
        {
          "name": "Pull",
          "sub": "back, rear delts, biceps, traps, forearms",
          "ex": [
            {
              "name": "Neutral-grip pulldown",
              "sets": 3,
              "reps": "6-10",
              "tip": "Neutral grip (palms facing each other): pull the elbows down toward your ribs, keep the chest up and get a full stretch at the top. Easier on the shoulders and elbows than a pull-up."
            },
            {
              "name": "Barbell row or chest-supported row",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Incline dumbbell curl",
              "sets": 3,
              "reps": "10-12",
              "tip": "Stretch-focused pick: sit back on a 45 to 60 degree bench so your arms hang behind you, and lower slowly to a full stretch. Use less weight than a standing curl."
            },
            {
              "name": "Cable row",
              "sets": 3,
              "reps": "10-12"
            },
            {
              "name": "Hammer curl",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Face pull or rear-delt fly",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Cable lateral raise",
              "sets": 2,
              "reps": "12-15",
              "tip": "Stretch-focused: set the cable low and behind or across you so the side delt is stretched at the bottom. Lead with the elbow.",
              "side": true
            }
          ]
        },
        {
          "name": "Lower 1",
          "sub": "quads",
          "ex": [
            {
              "name": "Squat (or hack squat or leg press)",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Romanian deadlift",
              "sets": 3,
              "reps": "8-10",
              "tip": "Stretch-focused: push the hips back and lower until the hamstrings are stretched hard with a flat back (about shin height), then stand."
            },
            {
              "name": "Walking lunge or leg press",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Seated leg curl",
              "sets": 3,
              "reps": "10-12",
              "tip": "Stretch-focused pick: seated curls train the hamstrings at a longer length than lying ones. Lower slowly, 2 to 3 seconds."
            },
            {
              "name": "Standing calf raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 to 2 seconds in the bottom stretch, then rise all the way up."
            },
            {
              "name": "Cable crunch",
              "sets": 3,
              "reps": "8-12",
              "tip": "Kneel and round your spine down toward your hips, not just hinge at the hips. Breathe out, hold the squeeze 1 second, and use enough weight that 8 to 12 reps is hard."
            }
          ]
        },
        {
          "name": "Upper",
          "sub": "chest, back, shoulders, arms",
          "ex": [
            {
              "name": "Dips or machine chest press",
              "sets": 3,
              "reps": "8-12"
            },
            {
              "name": "Lat pulldown",
              "sets": 3,
              "reps": "8-12",
              "tip": "Stretch-focused: let the arms rise fully at the top so the lats stretch, then pull the elbows down. Do not lean far back."
            },
            {
              "name": "Cable lateral raise",
              "sets": 2,
              "reps": "12-15",
              "tip": "Stretch-focused: set the cable low and behind or across you so the side delt is stretched at the bottom. Lead with the elbow.",
              "side": true
            },
            {
              "name": "Chest-supported row",
              "sets": 3,
              "reps": "10-12"
            },
            {
              "name": "Triceps and biceps superset",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "parts": [
                "Triceps",
                "Biceps"
              ]
            },
            {
              "name": "Face pull",
              "sets": 2,
              "reps": "12-15"
            },
            {
              "name": "Pallof press",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "tip": "Anti-rotation core work. Stand side-on to a cable at chest height, press the handle straight out and hold 2 seconds without letting your torso twist. Reps count per side."
            }
          ]
        },
        {
          "name": "Lower 2",
          "sub": "hinge and glutes",
          "ex": [
            {
              "name": "Trap bar deadlift or hack squat",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Bulgarian split squat or hip thrust",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Seated leg curl",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused pick: seated curls train the hamstrings at a longer length than lying ones. Lower slowly, 2 to 3 seconds."
            },
            {
              "name": "Leg extension",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Calf raise",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Hanging leg raise",
              "sets": 3,
              "reps": "8-15",
              "tip": "Curl your pelvis up at the top (tilt it toward your ribs) so the abs work, not just the hip flexors. Lower slowly with no swing. Bend the knees if needed."
            }
          ]
        }
      ]
    },
    {
      "id": "five2",
      "group": "five",
      "name": "Version 2: mostly compound",
      "note": "Heavier compounds, 11 to 15 sets a session. Use when time is short or joints need a break.",
      "sessions": [
        {
          "name": "Push",
          "sub": "heavy compounds",
          "ex": [
            {
              "name": "Bench press",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Overhead press (barbell or dumbbell)",
              "sets": 3,
              "reps": "6-10"
            },
            {
              "name": "Incline dumbbell press",
              "sets": 3,
              "reps": "8-10",
              "tip": "Lower slowly to a deep stretch at the chest with the elbows about 45 degrees from your sides, then press."
            },
            {
              "name": "Cable lateral raise",
              "sets": 2,
              "reps": "12-15",
              "tip": "Stretch-focused: set the cable low and behind or across you so the side delt is stretched at the bottom. Lead with the elbow."
            },
            {
              "name": "Dips (assisted if needed)",
              "sets": 2,
              "reps": "8-12"
            }
          ]
        },
        {
          "name": "Pull",
          "sub": "heavy compounds",
          "ex": [
            {
              "name": "Neutral-grip pulldown",
              "sets": 3,
              "reps": "5-8",
              "tip": "Neutral grip (palms facing each other): pull the elbows down toward your ribs, keep the chest up and get a full stretch at the top. Easier on the shoulders and elbows than a pull-up."
            },
            {
              "name": "Barbell row",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Face pull",
              "sets": 2,
              "reps": "12-15"
            },
            {
              "name": "Chest-supported or cable row",
              "sets": 3,
              "reps": "8-12"
            }
          ]
        },
        {
          "name": "Lower 1",
          "sub": "squat focus",
          "ex": [
            {
              "name": "Squat",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Romanian deadlift",
              "sets": 3,
              "reps": "6-10",
              "tip": "Stretch-focused: push the hips back and lower until the hamstrings are stretched hard with a flat back (about shin height), then stand."
            },
            {
              "name": "Walking lunge or leg press",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Standing calf raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 to 2 seconds in the bottom stretch, then rise all the way up."
            },
            {
              "name": "Cable crunch",
              "sets": 2,
              "reps": "8-12",
              "tip": "Kneel and round your spine down toward your hips, not just hinge at the hips. Breathe out, hold the squeeze 1 second, and use enough weight that 8 to 12 reps is hard."
            }
          ]
        },
        {
          "name": "Upper",
          "sub": "moderate reps",
          "ex": [
            {
              "name": "Dumbbell bench or incline press",
              "sets": 3,
              "reps": "8-12"
            },
            {
              "name": "Lat pulldown or pull-up",
              "sets": 3,
              "reps": "8-12"
            },
            {
              "name": "Dumbbell overhead press",
              "sets": 2,
              "reps": "8-12"
            },
            {
              "name": "Seated cable row",
              "sets": 3,
              "reps": "8-12"
            },
            {
              "name": "Close-grip bench or dips",
              "sets": 2,
              "reps": "8-12"
            },
            {
              "name": "Pallof press",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "tip": "Anti-rotation core work. Stand side-on to a cable at chest height, press the handle straight out and hold 2 seconds without letting your torso twist. Reps count per side."
            }
          ]
        },
        {
          "name": "Lower 2",
          "sub": "hinge focus",
          "ex": [
            {
              "name": "Trap bar deadlift",
              "sets": 3,
              "reps": "5-6"
            },
            {
              "name": "Hack squat or front squat",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Seated leg curl",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused pick: seated curls train the hamstrings at a longer length than lying ones. Lower slowly, 2 to 3 seconds."
            },
            {
              "name": "Hip thrust or Bulgarian split squat",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Standing calf raise",
              "sets": 3,
              "reps": "12-15",
              "tip": "Pause 1 to 2 seconds in the bottom stretch, then rise all the way up."
            },
            {
              "name": "Hanging leg raise",
              "sets": 2,
              "reps": "8-15",
              "tip": "Curl your pelvis up at the top (tilt it toward your ribs) so the abs work, not just the hip flexors. Lower slowly with no swing. Bend the knees if needed."
            }
          ]
        }
      ]
    },
    {
      "id": "two",
      "group": "two",
      "name": "2-class week lifts",
      "note": "Upper A, Lower A, Upper B, Lower B",
      "sessions": [
        {
          "name": "Upper A",
          "sub": "upper body",
          "ex": [
            {
              "name": "Bench press",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Barbell row or chest-supported row",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Seated dumbbell overhead press",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Lat pulldown",
              "sets": 3,
              "reps": "8-12",
              "tip": "Stretch-focused: let the arms rise fully at the top so the lats stretch, then pull the elbows down. Do not lean far back."
            },
            {
              "name": "Cable lateral raise",
              "sets": 3,
              "reps": "12-15",
              "tip": "Stretch-focused: set the cable low and behind or across you so the side delt is stretched at the bottom. Lead with the elbow.",
              "side": true
            },
            {
              "name": "Overhead cable triceps extension",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused: keep the elbows high by your ears and lower until the triceps are fully stretched, then press."
            },
            {
              "name": "Incline dumbbell curl",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused pick: sit back on a 45 to 60 degree bench so your arms hang behind you, and lower slowly to a full stretch. Use less weight than a standing curl."
            }
          ]
        },
        {
          "name": "Lower A",
          "sub": "lower body",
          "ex": [
            {
              "name": "Squat (or hack squat or leg press)",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Romanian deadlift",
              "sets": 3,
              "reps": "8-10",
              "tip": "Stretch-focused: push the hips back and lower until the hamstrings are stretched hard with a flat back (about shin height), then stand."
            },
            {
              "name": "Walking lunge or leg press",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Seated leg curl",
              "sets": 3,
              "reps": "10-12",
              "tip": "Stretch-focused pick: seated curls train the hamstrings at a longer length than lying ones. Lower slowly, 2 to 3 seconds."
            },
            {
              "name": "Standing calf raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 to 2 seconds in the bottom stretch, then rise all the way up."
            },
            {
              "name": "Cable crunch",
              "sets": 3,
              "reps": "8-12",
              "tip": "Kneel and round your spine down toward your hips, not just hinge at the hips. Breathe out, hold the squeeze 1 second, and use enough weight that 8 to 12 reps is hard."
            }
          ]
        },
        {
          "name": "Upper B",
          "sub": "upper body",
          "ex": [
            {
              "name": "Incline dumbbell press",
              "sets": 3,
              "reps": "8-10",
              "tip": "Lower slowly to a deep stretch at the chest with the elbows about 45 degrees from your sides, then press."
            },
            {
              "name": "Neutral-grip pulldown",
              "sets": 3,
              "reps": "6-10",
              "tip": "Neutral grip (palms facing each other): pull the elbows down toward your ribs, keep the chest up and get a full stretch at the top. Easier on the shoulders and elbows than a pull-up."
            },
            {
              "name": "Dips or machine chest press",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Cable row",
              "sets": 3,
              "reps": "10-12"
            },
            {
              "name": "Triceps and biceps superset",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "parts": [
                "Triceps",
                "Biceps"
              ]
            },
            {
              "name": "Face pull or rear-delt fly",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Pallof press",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "tip": "Anti-rotation core work. Stand side-on to a cable at chest height, press the handle straight out and hold 2 seconds without letting your torso twist. Reps count per side."
            }
          ]
        },
        {
          "name": "Lower B",
          "sub": "lower body",
          "ex": [
            {
              "name": "Trap bar deadlift or hack squat",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Bulgarian split squat or hip thrust",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Seated leg curl",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused pick: seated curls train the hamstrings at a longer length than lying ones. Lower slowly, 2 to 3 seconds."
            },
            {
              "name": "Leg extension",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Calf raise",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Hanging leg raise",
              "sets": 3,
              "reps": "8-15",
              "tip": "Curl your pelvis up at the top (tilt it toward your ribs) so the abs work, not just the hip flexors. Lower slowly with no swing. Bend the knees if needed."
            }
          ]
        }
      ]
    },
    {
      "id": "three",
      "group": "three",
      "name": "3-class week lifts",
      "note": "Full-body Lifts A, B and C",
      "sessions": [
        {
          "name": "Lift A",
          "sub": "upper emphasis",
          "ex": [
            {
              "name": "Bench press",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Barbell row or chest-supported row",
              "sets": 3,
              "reps": "6-8"
            },
            {
              "name": "Seated dumbbell overhead press",
              "sets": 3,
              "reps": "8-10"
            },
            {
              "name": "Lat pulldown",
              "sets": 3,
              "reps": "8-12",
              "tip": "Stretch-focused: let the arms rise fully at the top so the lats stretch, then pull the elbows down. Do not lean far back."
            },
            {
              "name": "Leg press or goblet squat",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Cable lateral raise",
              "sets": 2,
              "reps": "12-15",
              "tip": "Stretch-focused: set the cable low and behind or across you so the side delt is stretched at the bottom. Lead with the elbow."
            },
            {
              "name": "Triceps and biceps superset",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "parts": [
                "Triceps",
                "Biceps"
              ]
            },
            {
              "name": "Pallof press",
              "sets": 2,
              "reps": "10-12",
              "side": true,
              "tip": "Anti-rotation core work. Stand side-on to a cable at chest height, press the handle straight out and hold 2 seconds without letting your torso twist. Reps count per side."
            }
          ]
        },
        {
          "name": "Lift B",
          "sub": "legs emphasis",
          "ex": [
            {
              "name": "Squat, hack squat or leg press",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Romanian deadlift",
              "sets": 3,
              "reps": "8-10",
              "tip": "Stretch-focused: push the hips back and lower until the hamstrings are stretched hard with a flat back (about shin height), then stand."
            },
            {
              "name": "Incline dumbbell press",
              "sets": 3,
              "reps": "8-10",
              "tip": "Lower slowly to a deep stretch at the chest with the elbows about 45 degrees from your sides, then press."
            },
            {
              "name": "Neutral-grip pulldown",
              "sets": 3,
              "reps": "6-10",
              "tip": "Neutral grip (palms facing each other): pull the elbows down toward your ribs, keep the chest up and get a full stretch at the top. Easier on the shoulders and elbows than a pull-up."
            },
            {
              "name": "Seated leg curl",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused pick: seated curls train the hamstrings at a longer length than lying ones. Lower slowly, 2 to 3 seconds."
            },
            {
              "name": "Standing calf raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 to 2 seconds in the bottom stretch, then rise all the way up."
            },
            {
              "name": "Cable crunch",
              "sets": 2,
              "reps": "8-12",
              "tip": "Kneel and round your spine down toward your hips, not just hinge at the hips. Breathe out, hold the squeeze 1 second, and use enough weight that 8 to 12 reps is hard."
            }
          ]
        },
        {
          "name": "Lift C",
          "sub": "hinge and upper",
          "ex": [
            {
              "name": "Trap bar deadlift",
              "sets": 3,
              "reps": "5-8"
            },
            {
              "name": "Dips or machine chest press",
              "sets": 2,
              "reps": "10-12"
            },
            {
              "name": "Cable row",
              "sets": 3,
              "reps": "10-12"
            },
            {
              "name": "Bulgarian split squat",
              "sets": 2,
              "reps": "8-10"
            },
            {
              "name": "Face pull or rear-delt fly",
              "sets": 3,
              "reps": "12-15"
            },
            {
              "name": "Leg extension",
              "sets": 2,
              "reps": "12-15"
            },
            {
              "name": "Hanging leg raise",
              "sets": 2,
              "reps": "8-15",
              "tip": "Curl your pelvis up at the top (tilt it toward your ribs) so the abs work, not just the hip flexors. Lower slowly with no swing. Bend the knees if needed."
            },
            {
              "name": "Incline dumbbell curl",
              "sets": 2,
              "reps": "10-12",
              "tip": "Stretch-focused pick: sit back on a 45 to 60 degree bench so your arms hang behind you, and lower slowly to a full stretch. Use less weight than a standing curl."
            }
          ]
        }
      ]
    },
    {
      "id": "five_cal",
      "group": "five",
      "name": "Calisthenics (no gym)",
      "note": "No gym needed: floor, wall, a sturdy chair, and a backpack or water jugs for load. Same session names as your gym program. Log them the same way: put any added weight in the weight box, or leave it empty for bodyweight. Move to the harder version in the tip once you hit the top reps on every set.",
      "cal": true,
      "sessions": [
        {
          "name": "Push",
          "sub": "chest, shoulders, triceps",
          "ex": [
            {
              "name": "Push-ups",
              "sets": 4,
              "reps": "8-15",
              "tip": "Easier: hands on a counter or table, or knees down. Harder: feet on a chair, a 3-second lowering, or a loaded backpack on your back."
            },
            {
              "name": "Pike push-ups",
              "sets": 3,
              "reps": "6-12",
              "tip": "Hips high, head moves toward the floor between your hands. Easier: feet on the floor. Harder: feet on a chair."
            },
            {
              "name": "Chair dips",
              "sets": 3,
              "reps": "8-15",
              "tip": "Hands on the edge of a sturdy chair or bench, legs bent. Harder: legs straight, or a loaded backpack on your lap."
            },
            {
              "name": "Diamond push-ups",
              "sets": 3,
              "reps": "8-15",
              "tip": "Hands close together under your chest. Easier: on your knees or hands on a counter."
            },
            {
              "name": "Lateral raise (water jugs, loaded bag or band)",
              "sets": 3,
              "reps": "12-20",
              "tip": "Hold water jugs, or stand on a band. Lift to shoulder height, lower slowly. Do each arm.",
              "side": true
            },
            {
              "name": "Plank",
              "sets": 3,
              "reps": "30-60 s",
              "tip": "Straight line from head to heels. Type the seconds in the Time box, and add weight if you hold a plate."
            }
          ]
        },
        {
          "name": "Pull",
          "sub": "back, biceps",
          "ex": [
            {
              "name": "Pull-ups or inverted rows (sturdy table)",
              "sets": 4,
              "reps": "5-12",
              "tip": "With a bar: pull-ups, or band-assisted. No bar: lie under a very sturdy table, hold the edge and pull your chest up, body straight. Only use a table that cannot slide or tip."
            },
            {
              "name": "One-arm row (backpack or jug)",
              "sets": 3,
              "reps": "10-15",
              "tip": "Hinge forward with one hand on a chair. Pull a loaded backpack or water jug to your hip. Do each arm.",
              "side": true
            },
            {
              "name": "Prone Y raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Face down on the floor, lift your arms in a Y with thumbs up. Hold the top for 1 second."
            },
            {
              "name": "Backpack or band curl",
              "sets": 3,
              "reps": "12-20",
              "tip": "Hold a loaded backpack by its handle, or stand on a band. Elbows stay at your sides."
            },
            {
              "name": "Superman hold",
              "sets": 3,
              "reps": "20-40 s",
              "tip": "Lift arms and legs off the floor and hold. Type the seconds in the Time box, and add weight if you hold a plate."
            },
            {
              "name": "Dead bug",
              "sets": 3,
              "reps": "10-15",
              "tip": "Lower back pressed to the floor. Extend the opposite arm and leg slowly. Do each side.",
              "side": true
            }
          ]
        },
        {
          "name": "Lower 1",
          "sub": "quads",
          "ex": [
            {
              "name": "Tempo bodyweight squat",
              "sets": 4,
              "reps": "15-25",
              "tip": "3 seconds down, pause at the bottom. Harder: hold a loaded backpack at your chest."
            },
            {
              "name": "Bulgarian split squat (back foot on a chair)",
              "sets": 3,
              "reps": "8-15",
              "tip": "Easier: hold a wall or chair. Harder: loaded backpack. Do each leg.",
              "side": true
            },
            {
              "name": "Reverse lunge",
              "sets": 3,
              "reps": "10-15",
              "tip": "Step back, knee just above the floor. Harder: loaded backpack. Do each leg.",
              "side": true
            },
            {
              "name": "Wall sit",
              "sets": 3,
              "reps": "40-60 s",
              "tip": "Thighs parallel to the floor, back flat on the wall. Type the seconds in the Time box, and add weight if you hold a plate."
            },
            {
              "name": "Step-up (sturdy chair or stairs)",
              "sets": 3,
              "reps": "10-15",
              "tip": "Press through the front heel, no push from the back foot. Do each leg.",
              "side": true
            },
            {
              "name": "Single-leg calf raise",
              "sets": 3,
              "reps": "15-25",
              "tip": "On a stair edge for the full range, hold the top for 1 second. Do each leg.",
              "side": true
            }
          ]
        },
        {
          "name": "Upper",
          "sub": "upper body",
          "ex": [
            {
              "name": "Decline push-ups (feet on a chair)",
              "sets": 4,
              "reps": "8-15",
              "tip": "Easier: feet on the floor. Harder: slow 3-second lowering, or a loaded backpack."
            },
            {
              "name": "Pull-ups or inverted rows (sturdy table)",
              "sets": 4,
              "reps": "5-12",
              "tip": "With a bar: pull-ups, or band-assisted. No bar: lie under a very sturdy table, hold the edge and pull your chest up, body straight. Only use a table that cannot slide or tip."
            },
            {
              "name": "Pike push-ups",
              "sets": 3,
              "reps": "6-12",
              "tip": "Hips high, head moves toward the floor between your hands. Easier: feet on the floor. Harder: feet on a chair."
            },
            {
              "name": "Reverse snow angel",
              "sets": 3,
              "reps": "12-15",
              "tip": "Face down, arms by your hips, sweep them overhead with thumbs up and back."
            },
            {
              "name": "Chair dips",
              "sets": 3,
              "reps": "8-15",
              "tip": "Hands on the edge of a sturdy chair or bench, legs bent. Harder: legs straight, or a loaded backpack on your lap."
            },
            {
              "name": "Hollow body hold",
              "sets": 3,
              "reps": "20-40 s",
              "tip": "Lower back flat on the floor, arms and legs low. Easier: bend your knees. Type the seconds in the Time box, and add weight if you hold a plate."
            }
          ]
        },
        {
          "name": "Lower 2",
          "sub": "hinge and glutes",
          "ex": [
            {
              "name": "Single-leg Romanian deadlift",
              "sets": 3,
              "reps": "8-12",
              "tip": "Hinge at the hip, back leg long. Add a loaded backpack in one hand to progress. Do each leg.",
              "side": true
            },
            {
              "name": "Single-leg glute bridge",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 second at the top. Do each leg.",
              "side": true
            },
            {
              "name": "Hip thrust (shoulders on the couch)",
              "sets": 4,
              "reps": "12-20",
              "tip": "Backpack across your hips to add load. Squeeze at the top."
            },
            {
              "name": "Backpack good morning",
              "sets": 3,
              "reps": "12-15",
              "tip": "Backpack on your back or held on your chest, hinge at the hips with a flat back."
            },
            {
              "name": "Towel hamstring curl",
              "sets": 3,
              "reps": "6-12",
              "tip": "On a smooth floor, heels on a towel. Bridge up, then slide your heels out and back in."
            },
            {
              "name": "Side plank",
              "sets": 3,
              "reps": "30-45 s",
              "tip": "Type the seconds in the Time box, and add weight if you hold a plate. Tick Time per side to log each side.",
              "side": true
            }
          ]
        }
      ]
    },
    {
      "id": "two_cal",
      "group": "two",
      "name": "Calisthenics (no gym)",
      "note": "No gym needed: floor, wall, a sturdy chair, and a backpack or water jugs for load. Same session names as your gym program. Log them the same way: put any added weight in the weight box, or leave it empty for bodyweight. Move to the harder version in the tip once you hit the top reps on every set.",
      "cal": true,
      "sessions": [
        {
          "name": "Upper A",
          "sub": "upper body",
          "ex": [
            {
              "name": "Push-ups",
              "sets": 4,
              "reps": "8-15",
              "tip": "Easier: hands on a counter or table, or knees down. Harder: feet on a chair, a 3-second lowering, or a loaded backpack on your back."
            },
            {
              "name": "Pull-ups or inverted rows (sturdy table)",
              "sets": 4,
              "reps": "5-12",
              "tip": "With a bar: pull-ups, or band-assisted. No bar: lie under a very sturdy table, hold the edge and pull your chest up, body straight. Only use a table that cannot slide or tip."
            },
            {
              "name": "Pike push-ups",
              "sets": 3,
              "reps": "6-12",
              "tip": "Hips high, head moves toward the floor between your hands. Easier: feet on the floor. Harder: feet on a chair."
            },
            {
              "name": "One-arm row (backpack or jug)",
              "sets": 3,
              "reps": "10-15",
              "tip": "Hinge forward with one hand on a chair. Pull a loaded backpack or water jug to your hip. Do each arm.",
              "side": true
            },
            {
              "name": "Lateral raise (water jugs, loaded bag or band)",
              "sets": 3,
              "reps": "12-20",
              "tip": "Hold water jugs, or stand on a band. Lift to shoulder height, lower slowly. Do each arm.",
              "side": true
            },
            {
              "name": "Chair dips",
              "sets": 3,
              "reps": "8-15",
              "tip": "Hands on the edge of a sturdy chair or bench, legs bent. Harder: legs straight, or a loaded backpack on your lap."
            },
            {
              "name": "Backpack or band curl",
              "sets": 3,
              "reps": "12-20",
              "tip": "Hold a loaded backpack by its handle, or stand on a band. Elbows stay at your sides."
            }
          ]
        },
        {
          "name": "Lower A",
          "sub": "legs",
          "ex": [
            {
              "name": "Tempo bodyweight squat",
              "sets": 4,
              "reps": "15-25",
              "tip": "3 seconds down, pause at the bottom. Harder: hold a loaded backpack at your chest."
            },
            {
              "name": "Reverse lunge",
              "sets": 3,
              "reps": "10-15",
              "tip": "Step back, knee just above the floor. Harder: loaded backpack. Do each leg.",
              "side": true
            },
            {
              "name": "Single-leg Romanian deadlift",
              "sets": 3,
              "reps": "8-12",
              "tip": "Hinge at the hip, back leg long. Add a loaded backpack in one hand to progress. Do each leg.",
              "side": true
            },
            {
              "name": "Single-leg glute bridge",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 second at the top. Do each leg.",
              "side": true
            },
            {
              "name": "Single-leg calf raise",
              "sets": 3,
              "reps": "15-25",
              "tip": "On a stair edge for the full range, hold the top for 1 second. Do each leg.",
              "side": true
            },
            {
              "name": "Hollow body hold",
              "sets": 3,
              "reps": "20-40 s",
              "tip": "Lower back flat on the floor, arms and legs low. Easier: bend your knees. Type the seconds in the Time box, and add weight if you hold a plate."
            }
          ]
        },
        {
          "name": "Upper B",
          "sub": "upper body",
          "ex": [
            {
              "name": "Decline push-ups (feet on a chair)",
              "sets": 4,
              "reps": "8-15",
              "tip": "Easier: feet on the floor. Harder: slow 3-second lowering, or a loaded backpack."
            },
            {
              "name": "Pull-ups or inverted rows (sturdy table)",
              "sets": 4,
              "reps": "5-12",
              "tip": "With a bar: pull-ups, or band-assisted. No bar: lie under a very sturdy table, hold the edge and pull your chest up, body straight. Only use a table that cannot slide or tip."
            },
            {
              "name": "Diamond push-ups",
              "sets": 3,
              "reps": "8-15",
              "tip": "Hands close together under your chest. Easier: on your knees or hands on a counter."
            },
            {
              "name": "Prone Y raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Face down on the floor, lift your arms in a Y with thumbs up. Hold the top for 1 second."
            },
            {
              "name": "Superman hold",
              "sets": 3,
              "reps": "20-40 s",
              "tip": "Lift arms and legs off the floor and hold. Type the seconds in the Time box, and add weight if you hold a plate."
            },
            {
              "name": "Dead bug",
              "sets": 3,
              "reps": "10-15",
              "tip": "Lower back pressed to the floor. Extend the opposite arm and leg slowly. Do each side.",
              "side": true
            }
          ]
        },
        {
          "name": "Lower B",
          "sub": "legs",
          "ex": [
            {
              "name": "Bulgarian split squat (back foot on a chair)",
              "sets": 3,
              "reps": "8-15",
              "tip": "Easier: hold a wall or chair. Harder: loaded backpack. Do each leg.",
              "side": true
            },
            {
              "name": "Hip thrust (shoulders on the couch)",
              "sets": 4,
              "reps": "12-20",
              "tip": "Backpack across your hips to add load. Squeeze at the top."
            },
            {
              "name": "Step-up (sturdy chair or stairs)",
              "sets": 3,
              "reps": "10-15",
              "tip": "Press through the front heel, no push from the back foot. Do each leg.",
              "side": true
            },
            {
              "name": "Towel hamstring curl",
              "sets": 3,
              "reps": "6-12",
              "tip": "On a smooth floor, heels on a towel. Bridge up, then slide your heels out and back in."
            },
            {
              "name": "Wall sit",
              "sets": 3,
              "reps": "40-60 s",
              "tip": "Thighs parallel to the floor, back flat on the wall. Type the seconds in the Time box, and add weight if you hold a plate."
            },
            {
              "name": "Side plank",
              "sets": 3,
              "reps": "30-45 s",
              "tip": "Type the seconds in the Time box, and add weight if you hold a plate. Tick Time per side to log each side.",
              "side": true
            }
          ]
        }
      ]
    },
    {
      "id": "three_cal",
      "group": "three",
      "name": "Calisthenics (no gym)",
      "note": "No gym needed: floor, wall, a sturdy chair, and a backpack or water jugs for load. Same session names as your gym program. Log them the same way: put any added weight in the weight box, or leave it empty for bodyweight. Move to the harder version in the tip once you hit the top reps on every set.",
      "cal": true,
      "sessions": [
        {
          "name": "Lift A",
          "sub": "upper emphasis",
          "ex": [
            {
              "name": "Push-ups",
              "sets": 4,
              "reps": "8-15",
              "tip": "Easier: hands on a counter or table, or knees down. Harder: feet on a chair, a 3-second lowering, or a loaded backpack on your back."
            },
            {
              "name": "Pull-ups or inverted rows (sturdy table)",
              "sets": 4,
              "reps": "5-12",
              "tip": "With a bar: pull-ups, or band-assisted. No bar: lie under a very sturdy table, hold the edge and pull your chest up, body straight. Only use a table that cannot slide or tip."
            },
            {
              "name": "Pike push-ups",
              "sets": 3,
              "reps": "6-12",
              "tip": "Hips high, head moves toward the floor between your hands. Easier: feet on the floor. Harder: feet on a chair."
            },
            {
              "name": "One-arm row (backpack or jug)",
              "sets": 3,
              "reps": "10-15",
              "tip": "Hinge forward with one hand on a chair. Pull a loaded backpack or water jug to your hip. Do each arm.",
              "side": true
            },
            {
              "name": "Lateral raise (water jugs, loaded bag or band)",
              "sets": 3,
              "reps": "12-20",
              "tip": "Hold water jugs, or stand on a band. Lift to shoulder height, lower slowly. Do each arm.",
              "side": true
            },
            {
              "name": "Chair dips",
              "sets": 3,
              "reps": "8-15",
              "tip": "Hands on the edge of a sturdy chair or bench, legs bent. Harder: legs straight, or a loaded backpack on your lap."
            },
            {
              "name": "Plank",
              "sets": 3,
              "reps": "30-60 s",
              "tip": "Straight line from head to heels. Type the seconds in the Time box, and add weight if you hold a plate."
            }
          ]
        },
        {
          "name": "Lift B",
          "sub": "legs emphasis",
          "ex": [
            {
              "name": "Tempo bodyweight squat",
              "sets": 4,
              "reps": "15-25",
              "tip": "3 seconds down, pause at the bottom. Harder: hold a loaded backpack at your chest."
            },
            {
              "name": "Bulgarian split squat (back foot on a chair)",
              "sets": 3,
              "reps": "8-15",
              "tip": "Easier: hold a wall or chair. Harder: loaded backpack. Do each leg.",
              "side": true
            },
            {
              "name": "Hip thrust (shoulders on the couch)",
              "sets": 4,
              "reps": "12-20",
              "tip": "Backpack across your hips to add load. Squeeze at the top."
            },
            {
              "name": "Reverse lunge",
              "sets": 3,
              "reps": "10-15",
              "tip": "Step back, knee just above the floor. Harder: loaded backpack. Do each leg.",
              "side": true
            },
            {
              "name": "Single-leg calf raise",
              "sets": 3,
              "reps": "15-25",
              "tip": "On a stair edge for the full range, hold the top for 1 second. Do each leg.",
              "side": true
            },
            {
              "name": "Wall sit",
              "sets": 3,
              "reps": "40-60 s",
              "tip": "Thighs parallel to the floor, back flat on the wall. Type the seconds in the Time box, and add weight if you hold a plate."
            },
            {
              "name": "Dead bug",
              "sets": 3,
              "reps": "10-15",
              "tip": "Lower back pressed to the floor. Extend the opposite arm and leg slowly. Do each side.",
              "side": true
            }
          ]
        },
        {
          "name": "Lift C",
          "sub": "hinge and upper",
          "ex": [
            {
              "name": "Single-leg Romanian deadlift",
              "sets": 3,
              "reps": "8-12",
              "tip": "Hinge at the hip, back leg long. Add a loaded backpack in one hand to progress. Do each leg.",
              "side": true
            },
            {
              "name": "Decline push-ups (feet on a chair)",
              "sets": 4,
              "reps": "8-15",
              "tip": "Easier: feet on the floor. Harder: slow 3-second lowering, or a loaded backpack."
            },
            {
              "name": "Pull-ups or inverted rows (sturdy table)",
              "sets": 4,
              "reps": "5-12",
              "tip": "With a bar: pull-ups, or band-assisted. No bar: lie under a very sturdy table, hold the edge and pull your chest up, body straight. Only use a table that cannot slide or tip."
            },
            {
              "name": "Single-leg glute bridge",
              "sets": 3,
              "reps": "10-15",
              "tip": "Pause 1 second at the top. Do each leg.",
              "side": true
            },
            {
              "name": "Backpack good morning",
              "sets": 3,
              "reps": "12-15",
              "tip": "Backpack on your back or held on your chest, hinge at the hips with a flat back."
            },
            {
              "name": "Prone Y raise",
              "sets": 3,
              "reps": "10-15",
              "tip": "Face down on the floor, lift your arms in a Y with thumbs up. Hold the top for 1 second."
            },
            {
              "name": "Hollow body hold",
              "sets": 3,
              "reps": "20-40 s",
              "tip": "Lower back flat on the floor, arms and legs low. Easier: bend your knees. Type the seconds in the Time box, and add weight if you hold a plate."
            }
          ]
        }
      ]
    }
  ],
  "progression": [
    "Double progression: stay at a weight until you hit the top of the rep range on every set, then add 5 to 10 lb (or the smallest jump available).",
    "Strength should hold or climb during the cut. If your main lifts fall for 2 or more weeks in a row, you are under-recovered, not under-fed.",
    "Easy week every 6 to 8 weeks (or sooner if run down): half the sets, same weights.",
    "Cardio: optional, 1 to 2 easy sessions of 20 to 30 minutes (incline walk or bike), ideally after lifting or on a rest day. Skip it on class days.",
    "Sleep: 7 or more hours. It protects muscle and keeps hunger in check."
  ],
  "muscles": [
    {"match": "superset", "m": "Biceps, triceps"},
    {"match": "triceps extension|pushdown", "m": "Triceps"},
    {"match": "close-grip", "m": "Triceps, chest"},
    {"match": "chair dips", "m": "Triceps, chest, front delts"},
    {"match": "dips", "m": "Chest, triceps, front delts"},
    {"match": "pike", "m": "Shoulders, triceps"},
    {"match": "diamond", "m": "Triceps, chest"},
    {"match": "push-up", "m": "Chest, front delts, triceps"},
    {"match": "overhead press", "m": "Shoulders (front and side delts), triceps"},
    {"match": "incline.*curl", "m": "Biceps (stretched position), forearms"},
    {"match": "pallof", "m": "Obliques, deep core (anti-rotation)"},
    {"match": "incline", "m": "Upper chest, front delts, triceps"},
    {"match": "bench", "m": "Chest, front delts, triceps"},
    {"match": "lateral raise", "m": "Side delts"},
    {"match": "face pull|rear-delt|prone y|snow angel", "m": "Rear delts, upper back, traps"},
    {"match": "pull-up|chin-up|pulldown", "m": "Lats, biceps, upper back"},
    {"match": "row", "m": "Mid back, lats, rear delts, biceps"},
    {"match": "hammer", "m": "Biceps, forearms"},
    {"match": "hamstring curl|leg curl", "m": "Hamstrings"},
    {"match": "curl", "m": "Biceps, forearms"},
    {"match": "romanian|good morning", "m": "Hamstrings, glutes, lower back"},
    {"match": "trap bar", "m": "Quads, glutes, hamstrings, lower back, traps"},
    {"match": "bulgarian.*hip thrust|hip thrust.*bulgarian", "m": "Glutes, quads, hamstrings"},
    {"match": "bulgarian", "m": "Quads, glutes, inner thighs"},
    {"match": "hip thrust|glute bridge", "m": "Glutes, hamstrings"},
    {"match": "lunge|step-up", "m": "Quads, glutes"},
    {"match": "leg extension|wall sit", "m": "Quads"},
    {"match": "squat|leg press", "m": "Quads, glutes, inner thighs"},
    {"match": "calf", "m": "Calves"},
    {"match": "side plank", "m": "Obliques, deep core"},
    {"match": "crunch|plank|hollow|dead bug", "m": "Abs, deep core"},
    {"match": "leg raise", "m": "Lower abs, hip flexors, grip"},
    {"match": "superman", "m": "Lower back, glutes, rear delts"},
    {"match": "shrug", "m": "Traps, forearms (grip)"},
    {"match": "farmer|carry", "m": "Forearms (grip), traps, core"}
  ],
  "subGroups": [
    {"match": "pallof", "options": ["Pallof press", "Cable woodchop", "Side plank", "Suitcase carry (one hand)", "Dead bug"]},
    {"match": "shrug", "options": ["Dumbbell shrug", "Barbell shrug", "Machine shrug", "Trap bar shrug", "Upright row (light)"]},
    {"match": "farmer|carry", "options": ["Farmer carry", "Suitcase carry (one hand)", "Dead hang", "Wrist curl", "Reverse curl", "Plate pinch hold"]},
    {"match": "superset", "options": ["Dumbbell curl + overhead dumbbell triceps extension", "EZ-bar curl + skull crusher", "Cable curl + triceps pushdown", "Hammer curl + close-grip push-up", "Backpack curl + chair dips"]},
    {"match": "lateral", "options": ["Dumbbell lateral raise", "Machine lateral raise", "Leaning one-arm cable lateral raise", "Band lateral raise", "Water-jug lateral raise"]},
    {"match": "face pull|rear-delt|rear delt", "options": ["Rear-delt fly machine", "Dumbbell rear-delt fly", "Band pull-apart", "Reverse cable fly", "Prone Y raise", "Reverse snow angel"]},
    {"match": "hip thrust|bulgarian", "options": ["Barbell hip thrust", "Machine hip thrust", "Glute bridge", "Bulgarian split squat", "Walking lunge", "Leg press", "Single-leg glute bridge", "Couch hip thrust (shoulders on couch)", "Reverse lunge", "Step-up"]},
    {"match": "leg curl", "options": ["Seated leg curl", "Lying leg curl", "Slider hamstring curl", "Stability-ball leg curl", "Towel hamstring curl", "Single-leg bridge"]},
    {"match": "leg extension", "options": ["Split squat", "Leg press with feet low", "Sissy squat", "Band terminal knee extension", "Wall sit", "Tempo bodyweight squat"]},
    {"match": "calf", "options": ["Seated calf raise", "Leg-press calf raise", "Smith machine calf raise", "Single-leg calf raise on a step", "Single-leg calf raise (bodyweight)"]},
    {"match": "crunch|leg raise", "options": ["Cable crunch", "Ab wheel", "Decline sit-up", "Hanging knee raise", "Captain's chair leg raise", "Plank", "Dead bug", "Hollow hold", "Side plank"]},
    {"match": "deadlift|romanian", "options": ["Dumbbell Romanian deadlift", "Back extension", "Cable pull-through", "Trap bar deadlift", "Hack squat", "Good morning", "Single-leg RDL (bodyweight)", "Backpack good morning", "Superman hold"]},
    {"match": "squat|hack|leg press|lunge", "options": ["Leg press", "Hack squat", "Goblet squat", "Smith machine squat", "Walking lunge", "Split squat", "Tempo bodyweight squat", "Reverse lunge", "Step-up", "Wall sit"]},
    {"match": "overhead press|shoulder press", "options": ["Machine shoulder press", "Standing dumbbell press", "Seated dumbbell press", "Landmine press", "Arnold press", "Pike push-up", "Wall handstand hold"]},
    {"match": "curl", "options": ["Dumbbell curl", "EZ-bar curl", "Cable curl", "Preacher curl machine", "Incline dumbbell curl", "Hammer curl", "Backpack curl", "Towel isometric curl"]},
    {"match": "pushdown|triceps", "options": ["Triceps pushdown (rope)", "Overhead cable triceps extension", "Overhead dumbbell triceps extension", "Skull crusher", "Close-grip push-up", "Bench dip", "Diamond push-up", "Chair dips", "Bodyweight triceps extension"]},
    {"match": "dip|chest press|close-grip", "options": ["Machine chest press", "Assisted dip machine", "Close-grip push-up", "Dumbbell bench press", "Push-up", "Close-grip bench press", "Chair dips", "Decline push-up", "Diamond push-up"]},
    {"match": "bench|incline|press", "options": ["Dumbbell bench press", "Incline dumbbell press", "Machine chest press", "Cable fly (arms back, deep stretch)", "Incline machine press", "Smith machine bench press", "Push-up", "Decline push-up", "Feet-elevated push-up", "Slow tempo push-up"]},
    {"match": "pull-up|pulldown|chin", "options": ["Lat pulldown", "Pull-up (assisted if needed)", "Wide-grip pulldown", "Single-arm cable pulldown", "Straight-arm pulldown", "Chin-up", "Machine high row", "Inverted row under sturdy table", "Towel door row", "Negative pull-up"]},
    {"match": "row", "options": ["Chest-supported row", "Seated cable row", "One-arm dumbbell row", "Machine row", "T-bar row", "Barbell row", "Inverted row under sturdy table", "One-arm backpack row", "Towel door row"]}
  ],
  "warmup": {
    "intro": "Do the dynamic part first (moving, no holding), then the static part (hold still, no bouncing). Before lifting keep holds short, 20 to 30 seconds, because long holds can blunt power. Do the longer holds after training. Pain is a stop sign; a stretch should feel like tension only.",
    "routines": [
      {
        "id": "upper",
        "name": "Upper lift",
        "time": "About 8 min",
        "for": "Push, Pull, Upper A/B, Lift A/B/C",
        "dynamic": [
          [
            "Easy cardio",
            "2 min",
            "Brisk walk, bike or jump rope until you feel warm.",
            "",
            "Anything that gets you breathing a little harder: brisk walk, stationary bike, jump rope or marching in place."
          ],
          [
            "Arm circles",
            "10 forward, 10 back",
            "Start small, get bigger.",
            "Arm_Circles",
            ""
          ],
          [
            "Cat-cow",
            "8 slow reps",
            "Move the whole spine.",
            "Cat_Stretch",
            ""
          ],
          [
            "Thoracic open-book",
            "8 per side",
            "On your side, knees stacked, open the top arm and follow it with your eyes.",
            "",
            "Lie on your side with hips and knees bent to 90 degrees and both arms straight out in front, palms together. Lift the top arm and open it toward the floor behind you while your knees stay stacked, following your hand with your eyes. Come back and repeat."
          ],
          [
            "Scapular push-up",
            "10",
            "Arms straight, only the shoulder blades move.",
            "",
            "Start in a push-up position with straight arms. Without bending your elbows, let your chest sink between your shoulder blades, then push the floor away to spread them. It is a small, controlled move."
          ],
          [
            "Band pull-apart or wall slide",
            "12",
            "No band: slide arms up a wall, keep ribs down.",
            "Band_Pull_Apart",
            "With a band, hold it at chest height and pull it apart until your arms are straight out. No band: stand with your back and forearms against a wall and slide your arms up and down, keeping your ribs down."
          ],
          [
            "Inchworm to push-up",
            "5",
            "Walk out, one push-up, walk back.",
            "Inchworm",
            ""
          ],
          [
            "Ramp-up sets of your first lift",
            "2 sets",
            "About 50% then 70% of the working weight, 5 reps each.",
            "",
            "Use your first lift with a lighter weight: about 50% for 5 reps, then 70% for 5 reps, then start your working sets."
          ]
        ],
        "static": [
          [
            "Doorway chest stretch",
            "25 sec per side",
            "Forearm on the frame, step through.",
            "One_Arm_Against_Wall",
            ""
          ],
          [
            "Cross-body shoulder stretch",
            "25 sec per side",
            "Keep the shoulder down.",
            "Shoulder_Stretch",
            ""
          ],
          [
            "Overhead triceps stretch",
            "25 sec per side",
            "Elbow up, hand down the back.",
            "Triceps_Stretch",
            ""
          ],
          [
            "Lat stretch",
            "25 sec per side",
            "Hands on a rack or wall, sit the hips back.",
            "Standing_Lateral_Stretch",
            ""
          ],
          [
            "Wrist flexor and extensor stretch",
            "20 sec each side",
            "Arm straight, gently pull the fingers back, then down.",
            "Kneeling_Forearm_Stretch",
            ""
          ]
        ]
      },
      {
        "id": "lower",
        "name": "Lower lift",
        "time": "About 8 min",
        "for": "Lower 1/2, Lower A/B, Lift B",
        "dynamic": [
          [
            "Easy cardio",
            "2 min",
            "Bike, walk or march.",
            "",
            "Anything that gets you breathing a little harder: brisk walk, stationary bike, jump rope or marching in place."
          ],
          [
            "Leg swings, front to back",
            "10 per leg",
            "Hold a wall; swing freely, no forcing.",
            "Front_Leg_Raises",
            ""
          ],
          [
            "Leg swings, side to side",
            "10 per leg",
            "Stay tall.",
            "Side_Leg_Raises",
            ""
          ],
          [
            "Ankle rocks",
            "10 per side",
            "Knee over the toes, heel down.",
            "",
            "Half-kneel facing a wall with the front foot flat. Drive the front knee forward over your toes without letting the heel lift, then return."
          ],
          [
            "Glute bridge",
            "12",
            "Squeeze at the top for 1 second.",
            "Butt_Lift_Bridge",
            ""
          ],
          [
            "Hip 90/90 switch",
            "6 per side",
            "Sit tall and rotate the knees side to side.",
            "",
            "Sit with both knees bent to 90 degrees and both legs resting to one side. Lift the knees and rotate them to the other side, keeping your chest tall. Use your hands for balance."
          ],
          [
            "Walking lunge with a twist",
            "6 per side",
            "Rotate toward the front leg.",
            "Bodyweight_Walking_Lunge",
            "Step into a lunge and rotate your upper body toward the front leg, then come back to centre and step through into the next lunge."
          ],
          [
            "Bodyweight squat with a pause",
            "10",
            "Pause 2 seconds at the bottom, chest up.",
            "Bodyweight_Squat",
            ""
          ],
          [
            "Ramp-up sets of your first lift",
            "2 sets",
            "About 50% then 70% of the working weight, 5 reps each.",
            "",
            "Use your first lift with a lighter weight: about 50% for 5 reps, then 70% for 5 reps, then start your working sets."
          ]
        ],
        "static": [
          [
            "Half-kneeling hip flexor stretch",
            "30 sec per side",
            "Tuck the pelvis, squeeze the back glute.",
            "Kneeling_Hip_Flexor",
            ""
          ],
          [
            "Figure-4 glute stretch",
            "30 sec per side",
            "On your back or seated, ankle on the opposite knee.",
            "Ankle_On_The_Knee",
            ""
          ],
          [
            "Standing hamstring stretch",
            "30 sec per side",
            "Heel out front, hinge at the hips with a flat back.",
            "Standing_Hamstring_and_Calf_Stretch",
            ""
          ],
          [
            "Calf stretch at the wall",
            "30 sec per side",
            "Back heel down, knee straight.",
            "Calf_Stretch_Hands_Against_Wall",
            ""
          ],
          [
            "Adductor rock-back",
            "8 reps, 2 sec hold",
            "On all fours, one leg out to the side, rock the hips back.",
            "",
            "On all fours, extend one leg straight out to the side with the foot flat. Sit your hips back toward your heel, pause 2 seconds, then rock forward. Keep your back long."
          ]
        ]
      },
      {
        "id": "combat",
        "name": "Combat class",
        "time": "About 8 min",
        "for": "Striking, grappling or mixed classes",
        "dynamic": [
          [
            "Jump rope or light jog",
            "2 min",
            "Easy pace; you should still be able to talk.",
            "Rope_Jumping",
            ""
          ],
          [
            "Jumping jacks",
            "30 sec",
            "Loose and bouncy.",
            "",
            "Jump your feet apart while swinging your arms overhead, then jump them back together."
          ],
          [
            "Arm circles and torso twists",
            "10 each way, 10 per side",
            "Let the hips turn with the twist.",
            "Arm_Circles",
            ""
          ],
          [
            "Hip circles",
            "8 per direction per leg",
            "Standing, balance on a wall if needed.",
            "Standing_Hip_Circles",
            ""
          ],
          [
            "Leg swings",
            "10 per leg, both directions",
            "Front-to-back and side-to-side.",
            "Front_Leg_Raises",
            ""
          ],
          [
            "High knees, then butt kicks",
            "20 sec each",
            "Quick feet.",
            "",
            "Jog in place driving your knees to hip height (high knees), then kick your heels toward your glutes with each step (butt kicks)."
          ],
          [
            "Lateral shuffle",
            "2 x 15 sec",
            "Low stance, do not cross the feet.",
            "",
            "Low athletic stance. Push off one foot and step the other out to the side without crossing your feet. Stay low with your chest up."
          ],
          [
            "Sprawl",
            "5",
            "Easy pace, hips to the floor, then pop up.",
            "",
            "From standing, put your hands on the floor and kick both feet back into a push-up position with your hips low. Jump the feet back under you and stand up."
          ],
          [
            "Hip escape (shrimp)",
            "6 per side",
            "Grappling days: heel in, bridge, slide the hips away.",
            "",
            "Lie on your back with one foot planted. Bridge onto that foot and your shoulder, slide your hips out to the side, and turn onto your side to make space. Repeat on the other side."
          ],
          [
            "Wrist circles and gentle neck rolls",
            "8 each way",
            "Slow and small; no hard neck circles.",
            "Wrist_Circles",
            "Make slow circles with both wrists in each direction. For the neck, tuck your chin slightly and tilt ear toward shoulder, rolling slowly through the front in small half-circles."
          ],
          [
            "Shadow boxing or light kicks",
            "2 x 1 min",
            "Build speed gradually.",
            "",
            "Stand in your fighting stance and throw light punches or kicks at the air. Start slow and add speed each round, keeping your hands up."
          ]
        ],
        "static": [
          [
            "Quad stretch",
            "25 sec per side",
            "Knees together, hips tucked.",
            "Standing_Elevated_Quad_Stretch",
            ""
          ],
          [
            "Standing hamstring stretch",
            "25 sec per side",
            "Hinge at the hips.",
            "Standing_Hamstring_and_Calf_Stretch",
            ""
          ],
          [
            "Half-kneeling hip flexor stretch",
            "25 sec per side",
            "Tuck the pelvis.",
            "Kneeling_Hip_Flexor",
            ""
          ],
          [
            "Butterfly (groin) stretch",
            "30 sec",
            "Sit tall, knees fall out on their own.",
            "Groin_and_Back_Stretch",
            ""
          ],
          [
            "Cross-body shoulder stretch",
            "20 sec per side",
            "Keep the shoulder down.",
            "Shoulder_Stretch",
            ""
          ],
          [
            "Neck side stretch",
            "20 sec per side",
            "Ear toward the shoulder, no hand pulling.",
            "Side_Neck_Stretch",
            ""
          ],
          [
            "Wrist flexor and extensor stretch",
            "20 sec each side",
            "Important for strikers and grapplers.",
            "Kneeling_Forearm_Stretch",
            ""
          ]
        ]
      },
      {
        "id": "quick",
        "name": "Quick (5 min)",
        "time": "About 5 min",
        "for": "Short on time, or a lift on the same day as a class",
        "dynamic": [
          [
            "Easy cardio",
            "1 min",
            "Walk, march or jump rope.",
            "",
            "Anything that gets you breathing a little harder: brisk walk, stationary bike, jump rope or marching in place."
          ],
          [
            "Arm circles",
            "10 each way",
            "Start small.",
            "Arm_Circles",
            ""
          ],
          [
            "Leg swings",
            "8 per leg",
            "Front-to-back.",
            "Front_Leg_Raises",
            ""
          ],
          [
            "Bodyweight squat",
            "10",
            "Chest up.",
            "Bodyweight_Squat",
            ""
          ],
          [
            "Inchworm to push-up",
            "5",
            "Slow.",
            "Inchworm",
            ""
          ],
          [
            "Ramp-up set of your first lift",
            "1 to 2 sets",
            "About 60% then 80%, 3 to 5 reps.",
            "",
            "Use your first lift with a lighter weight: about 60% for 5 reps, then 80% for 3 reps, then start your working sets."
          ]
        ],
        "static": [
          [
            "Half-kneeling hip flexor stretch",
            "20 sec per side",
            "Tuck the pelvis.",
            "Kneeling_Hip_Flexor",
            ""
          ],
          [
            "Doorway chest stretch",
            "20 sec per side",
            "Forearm on the frame.",
            "One_Arm_Against_Wall",
            ""
          ],
          [
            "Standing hamstring stretch",
            "20 sec per side",
            "Hinge at the hips.",
            "Standing_Hamstring_and_Calf_Stretch",
            ""
          ]
        ]
      }
    ],
    "notes": [
      "Lift and class on the same day: do the class warm-up before class, then the Quick routine before the lift.",
      "Cool-down: after a lift or class, repeat the static list and hold each stretch 30 to 45 seconds.",
      "Timed holds: use the seconds, not reps. Stop any move that causes sharp or joint pain.",
      "Pick the routine from the Warm-up tab, tick moves as you go, and press Reset for the next session."
    ],
    "photoNote": "Photos are from the free-exercise-db project (public domain). A few moves have no photo, so each one also has a video link."
  },
  "swapIntro": "If a machine or bar is taken or missing, use the swap and keep the same sets and reps.",
  "swaps": [
    ["Bench press", "Dumbbell bench press or machine chest press"],
    ["Barbell row", "Chest-supported row, cable row or one-arm dumbbell row"],
    ["Seated dumbbell overhead press", "Machine shoulder press or standing dumbbell press"],
    ["Lat pulldown / pull-up", "Swap one for the other (pulldown for 8 to 12 reps, or assisted pull-up)"],
    ["Squat or hack squat", "Leg press or goblet squat"],
    ["Romanian deadlift", "Dumbbell Romanian deadlift or back extension"],
    ["Trap bar deadlift", "Hack squat or Romanian deadlift"],
    ["Bulgarian split squat", "Walking lunge, hip thrust or leg press"],
    ["Leg curl", "Seated leg curl or slider hamstring curl"],
    ["Leg extension", "Split squat, or leg press with feet low"],
    ["Calf raise", "Leg-press calf raise or seated calf raise"],
    ["Cable lateral raise or pushdown", "Dumbbell lateral raise, or overhead dumbbell triceps extension"],
    ["Dips", "Machine chest press or close-grip push-up"],
    ["Face pull", "Rear-delt fly machine or band pull-apart"],
    ["Cable crunch / hanging leg raise", "Ab wheel or decline sit-up"]
  ],
  "calSwapsIntro": "No gym, or the equipment is busy? These use only your floor, a wall, a sturdy chair or table, and a backpack or water jugs. For full sessions, pick Calisthenics (no gym) on the Lifts tab. Timed holds: enter the seconds in the Time box.",
  "calSwaps": [
    ["Bench press / incline press", "Push-ups: feet-elevated for incline-style, slow 3-second lowering", "Easier: hands on a counter. Harder: add a backpack, pause 2 seconds at the bottom, or go one-arm-assisted."],
    ["Seated dumbbell overhead press", "Pike push-up (hips high, head toward floor)", "Easier: hands on a chair. Harder: feet on a couch, then wall handstand hold."],
    ["Incline dumbbell press", "Feet-elevated push-up", "Easier: regular push-up. Harder: slower lowering, or backpack."],
    ["Triceps pushdown / overhead triceps extension", "Diamond push-up or chair dips", "Easier: diamond push-up on knees or hands on a counter. Harder: feet up on the dips, backpack on lap."],
    ["Dips", "Chair dips (very sturdy chair or bench)", "Easier: knees bent. Harder: legs straight, then feet on a second chair."],
    ["Cable lateral raise", "Lateral raise with water jugs or a loaded backpack", "Easier: lighter jugs. Harder: slow 3-second lowering, or pause at the top."],
    ["Pull-up / lat pulldown", "Pull-up bar if you have one, otherwise inverted row under a very sturdy table", "Easier: bend knees and plant feet. Harder: feet on a chair, then slow pull-ups with a 3-second lowering."],
    ["Barbell row / chest-supported row / cable row", "One-arm backpack row, or inverted row under a table", "Easier: lighter bag. Harder: heavier bag, pause 1 second at the top."],
    ["Curl / hammer curl", "Backpack curl (hold the bag by the handle)", "Easier: lighter bag. Harder: slow 3-second lowering, add books to the bag."],
    ["Triceps and biceps superset", "Backpack curl + chair dips", "Same sets and reps; rest after the pair."],
    ["Face pull / rear-delt fly", "Prone Y raise, or reverse snow angel", "Easier: no weight, short hold. Harder: hold 2 seconds at the top, or hold light jugs."],
    ["Squat / hack squat / leg press / goblet squat", "Tempo bodyweight squat (3 seconds down, pause, up)", "Easier: sit to a chair. Harder: backpack at the chest, or switch to single-leg work."],
    ["Bulgarian split squat", "Same move with the back foot on a couch or chair", "Easier: hold a wall. Harder: backpack, slower lowering."],
    ["Walking lunge", "Reverse lunge or step-up on a sturdy step", "Easier: hold a wall. Harder: backpack, higher step."],
    ["Leg extension", "Wall sit, or tempo squat", "Wall sit is a timed hold: enter the seconds in the Time box. Harder: one leg at a time briefly, or add a backpack."],
    ["Romanian deadlift / trap bar deadlift", "Single-leg RDL (bodyweight) or backpack good morning", "Easier: touch a wall for balance. Harder: hold a loaded backpack, slow 3-second lowering."],
    ["Hip thrust", "Glute bridge, or hip thrust with shoulders on a couch", "Easier: two-leg bridge on the floor. Harder: single-leg, backpack on the hips, pause 2 seconds at the top."],
    ["Leg curl", "Towel (or sock) hamstring curl on a smooth floor, or single-leg bridge", "Easier: two-leg bridge. Harder: single-leg, slow 3-second return."],
    ["Calf raise", "Single-leg calf raise on a step", "Easier: two legs. Harder: backpack, slow lowering, pause at the top."],
    ["Cable crunch", "Dead bug or hollow hold", "Easier: bent knees, shorter hold. Harder: legs straighter, longer hold. Holds use seconds in the Time box."],
    ["Hanging leg raise", "Hollow hold, or lying leg raise with hands under the hips", "Easier: bent knees. Harder: slower lowering, or hang from a pull-up bar."],
    ["Plank / core finisher", "Plank, side plank, or superman hold", "Easier: knees down or hands on a chair. Harder: longer hold, or reach one arm forward. Enter seconds in the Time box."]
  ],
  "gyms": [
    "Confirm the opening date before you plan around it. Stay at EOS until the new gym is open and your membership is active.",
    "Treat the first week at a new gym as a calibration week. Pick weights you can lift for the middle of each rep range, log them in the Wk 1 column, and do not compare them with your old numbers, since machines differ from gym to gym.",
    "Change one thing at a time. Do not switch gyms and change week type in the same week.",
    "Check the drive from work. After-shift lifts still need to end in time for dinner at about 7 to 7:30pm."
  ],
  "routine": [
    "Weigh every morning after the bathroom and before food. Judge by the 7-day average, not single days. Salt, a hard workout, and carbs can move the scale 1 to 3 lb overnight.",
    "Log everything in MacroFactor every day, including oil and bites. MacroFactor sets your targets from what you log and your weight trend, so gaps in the log throw it off.",
    "Every 2 weeks: waist at the navel and 3 photos (front, side, back) in the same light and time of day. Judge by the 2-week change.",
    "Every 4 to 6 weeks: body fat, with the same method and conditions each time. Your baseline is the 3 Dec DEXA (23.2%), so repeat a DEXA, not a scale.",
    "Every Sunday evening (10 minutes): look at the 7-day weight average, your main lifts and your steps, then pick next week's week type."
  ],
  "ifthis": [
    ["Losing 0.75 to 1 lb a week", "On track.", "Change nothing."],
    [
      "Under 0.5 lb a week for 3 weeks",
      "A stall, or the log is missing food.",
      "Check the log first (oil, weekends, bites), then your steps. Accept MacroFactor's new target. Do not cut calories on your own."
    ],
    [
      "Over 1.25 lb a week for 2 weeks",
      "Too fast, with more risk to muscle.",
      "Accept MacroFactor's higher target, or add 100 to 200 kcal from rice or fruit."
    ],
    [
      "Weight up 1 to 3 lb in a day or two",
      "Water, salt or a hard session.",
      "Ignore it and wait for the 7-day average."
    ],
    [
      "Waist down, weight flat for 3 to 4 weeks",
      "Recomposition: fat down, muscle up.",
      "Keep going. Trust the waist and photos."
    ],
    [
      "Main lifts fall 2 weeks in a row",
      "Fatigue or too little food or sleep.",
      "Take the easy week or drop back a level. If it is week 8 or later, start a diet break."
    ],
    [
      "Constant hunger, bad sleep or low mood for a week",
      "The deficit is catching up with you.",
      "Add fruit or rice and bring the diet break forward."
    ]
  ],
  "diet": [
    "What: 1 to 2 weeks at maintenance calories. Maintenance is roughly 2,100 kcal for you (your 1,617 target plus the 500 kcal a day you run as a deficit at 1 lb a week), but use the maintenance number MacroFactor shows.",
    "When: every 8 to 12 weeks, or sooner if you hit the warning signs above. Expect about 1 break in the 10 weeks to 155 lb. Each one adds its length to the timeline.",
    "How: keep protein at 163 g and fat near 41 g, and add the extra calories from carbs. For example, 2 extra cups of cooked rice and 1 banana is about 500 kcal.",
    "Training: keep the 5-day split, 2-class or 3-class week and take the easy lifting week at the start of the break.",
    "Expect the scale to rise 1 to 3 lb in the first days. That is water and glycogen, not fat. It drops again when you return to the deficit."
  ],
  "mealsIntro": "P/F/C = protein / fat / carbs in grams. Meat is weighed raw except shrimp, which is cooked. These are estimates from standard food values, so check your Greek yogurt, protein pasta and beef bacon labels, and log everything in MacroFactor.",
  "meals": {
    "B": [
      {
        "id": "B1",
        "name": "Egg-white scramble",
        "items": "Cooked fresh, about 10 min: 1 egg, 300 g egg whites, 50 g spinach, 100 g potato hash (1/2 tsp avocado oil), 150 g cantaloupe",
        "kcal": 390,
        "p": 44,
        "f": 8,
        "c": 34
      },
      {
        "id": "B1b",
        "name": "Egg-white scramble with beef bacon",
        "items": "B1 plus 2 slices cooked beef bacon (about 80 kcal, 5 P, 7 F; brands vary, so check the label)",
        "kcal": 470,
        "p": 49,
        "f": 15,
        "c": 34
      },
      {
        "id": "B2",
        "name": "Yogurt bowl",
        "items": "250 g Chobani Zero Sugar vanilla Greek yogurt (one 190 g travel cup plus about a third of a second; 26 g protein). If you use the 32 oz tub of Chobani nonfat vanilla instead, weigh 250 g: that meal is 431 kcal, 35/10/51. 1/2 banana, 150 g strawberries, 2 hard-boiled eggs. Pack the yogurt and berries in a jar the night before to grab and go.",
        "kcal": 424,
        "p": 41,
        "f": 14,
        "c": 38
      },
      {
        "id": "B3",
        "name": "Egg-white bake (make ahead)",
        "items": "Baked in batches and cut into portions: 1 egg, 300 g egg whites, 50 g spinach, 100 g diced potato (1/2 tsp avocado oil), plus 150 g cantaloupe in a cup. Same macros as B1.",
        "kcal": 390,
        "p": 44,
        "f": 8,
        "c": 34
      },
      {
        "id": "B3b",
        "name": "Egg-white bake with beef bacon",
        "items": "B3 plus 2 slices beef bacon, baked ahead. Same macros as B1b.",
        "kcal": 470,
        "p": 49,
        "f": 15,
        "c": 34
      },
      {
        "id": "B4",
        "name": "Beef and sweet potato egg cups",
        "items": "Muffin-tin cups, 6 per portion: 1 egg, 200 g egg whites, 75 g 93/7 beef, 100 g sweet potato, 50 g spinach. Plus 150 g cantaloupe.",
        "kcal": 440,
        "p": 48,
        "f": 11,
        "c": 36
      },
      {
        "id": "B5",
        "name": "Chicken patties and sweet potato",
        "items": "2 patties from 150 g extra-lean ground chicken breast, 150 g sweet potato (roasted from frozen cubes), 1 hard-boiled egg, 150 g strawberries",
        "kcal": 415,
        "p": 44,
        "f": 8,
        "c": 42
      },
      {
        "id": "B6",
        "name": "Tex-Mex egg-white bake",
        "items": "Baked and cut into portions: 1 egg, 300 g egg whites, 1/2 cup black beans, 50 g corn, 50 g spinach, 2 tbsp salsa.",
        "kcal": 390,
        "p": 49,
        "f": 6,
        "c": 33
      },
      {
        "id": "B7",
        "name": "Egg-white wrap (make ahead)",
        "items": "Baked egg-white and spinach portion wrapped in 1 low-carb tortilla: 1 egg, 300 g egg whites, 50 g spinach, 1/2 tsp avocado oil, plus 150 g cantaloupe in a cup. Same bake as B3, without the potato.",
        "kcal": 380,
        "p": 47,
        "f": 11,
        "c": 29
      }
    ],
    "L": [
      {
        "id": "L1",
        "name": "Chicken thigh bowl",
        "items": "200 g thigh, 1/2 cup cooked rice, 1/4 cup black beans, 200 g broccoli",
        "kcal": 470,
        "p": 51,
        "f": 9,
        "c": 46
      },
      {
        "id": "L2",
        "name": "Shrimp protein pasta",
        "items": "170 g cooked shrimp, 56 g dry protein pasta, 80 g spinach, garlic, chili flakes, a splash of white vinegar, 1 tsp avocado oil, 100 g cantaloupe",
        "kcal": 475,
        "p": 54,
        "f": 9,
        "c": 47
      },
      {
        "id": "L3",
        "name": "Sirloin and sweet potato bowl",
        "items": "170 g sirloin sliced, 100 g sweet potato, 200 g green beans, 1/4 cup black beans (good cold; do not microwave the steak)",
        "kcal": 450,
        "p": 45,
        "f": 10,
        "c": 44
      },
      {
        "id": "L4",
        "name": "Ground beef bowl",
        "items": "150 g 93/7 beef, 1/2 cup cooked rice, 1/4 cup black beans, 250 g broccoli",
        "kcal": 470,
        "p": 45,
        "f": 12,
        "c": 50
      },
      {
        "id": "L5",
        "name": "Chicken thigh wrap",
        "items": "200 g thigh sliced, 1 low-carb tortilla, 1/4 cup black beans, 200 g broccoli on the side",
        "kcal": 435,
        "p": 54,
        "f": 12,
        "c": 36
      }
    ],
    "S": [
      {
        "id": "S1",
        "name": "Yogurt and berries",
        "items": "250 g Chobani Zero Sugar vanilla Greek yogurt (a 190 g travel cup plus a few spoonfuls), 150 g strawberries. With the nonfat vanilla tub instead: 239 kcal, 22/1/36.",
        "kcal": 232,
        "p": 27,
        "f": 4,
        "c": 23
      },
      {
        "id": "S2",
        "name": "Eggs, yogurt and banana",
        "items": "2 hard-boiled eggs, 150 g plain nonfat Greek yogurt, 1/2 banana",
        "kcal": 280,
        "p": 28,
        "f": 10,
        "c": 22
      },
      {
        "id": "S3",
        "name": "Busy-day shake",
        "items": "1 scoop whey, 1 banana (replaces S1 or S2 on busy days only)",
        "kcal": 240,
        "p": 26,
        "f": 2,
        "c": 30
      }
    ],
    "D": [
      {
        "id": "D1",
        "name": "Sirloin",
        "items": "150 g sirloin, 200 g potato, 300 g asparagus",
        "kcal": 430,
        "p": 43,
        "f": 9,
        "c": 46
      },
      {
        "id": "D1b",
        "name": "NY strip",
        "items": "200 g strip, 150 g potato, 200 g asparagus",
        "kcal": 475,
        "p": 49,
        "f": 16,
        "c": 33
      },
      {
        "id": "D2",
        "name": "Ribeye",
        "items": "140 g ribeye, 150 g potato, 200 g broccoli",
        "kcal": 505,
        "p": 37,
        "f": 28,
        "c": 40
      },
      {
        "id": "D3",
        "name": "Chicken thigh (swap)",
        "items": "200 g thigh, 1/2 cup rice, 250 g green beans, 1 tsp avocado oil",
        "kcal": 460,
        "p": 46,
        "f": 13,
        "c": 40
      },
      {
        "id": "D4",
        "name": "Shrimp stir-fry",
        "items": "150 g cooked shrimp, 3/4 cup rice, 150 g broccoli, 2 tsp avocado oil",
        "kcal": 435,
        "p": 43,
        "f": 10,
        "c": 44
      },
      {
        "id": "D5",
        "name": "Atlantic salmon",
        "items": "160 g salmon, 150 g sweet potato, 250 g asparagus",
        "kcal": 510,
        "p": 40,
        "f": 21,
        "c": 40
      },
      {
        "id": "D6",
        "name": "Beef and potato skillet",
        "items": "170 g 93/7 beef, 200 g potato, 200 g asparagus",
        "kcal": 450,
        "p": 45,
        "f": 12,
        "c": 42
      },
      {
        "id": "D7",
        "name": "Ground chicken skillet",
        "items": "150 g extra-lean ground chicken breast, 3/4 cup rice, 200 g green beans, 1 tsp avocado oil",
        "kcal": 420,
        "p": 41,
        "f": 7,
        "c": 47
      }
    ]
  },
  "mornings": "Mornings: B1 and B1b are cooked fresh (about 10 minutes). Everything else is grab-and-go: B2 is packed the night before, and B3 to B7 are made ahead in small batches on Mon and Tue. B3 and B3b have the same macros as B1 and B1b, so the week table below uses them. B4 to B7 are within about 50 kcal and 4 g fat of B2 and B3, so swap them in on any day for variety. B6 is the lowest in fat. Use B1 and B1b whenever you do have time. Everything is fine cold, and the egg bakes are better after 60 seconds in a microwave.",
  "targets": {"kcal":1617,"p":163,"f":41,"c":148},
  "recipeIntro": "Macros are estimates from standard food values, so log what you actually use. If you use cooking spray, log it.",
  "recipes": [
    [
      "B3 and B3b egg-white bake",
      "Roast 200 g diced potato (about 15 to 20 min at 425F). Mix with 2 eggs, 600 g egg whites and 100 g frozen spinach (thawed and squeezed dry) in a greased pan (1 tsp avocado oil in total). Bake at 375F for 30 to 35 min and cut in 2. For B3b, bake 2 slices beef bacon per portion on a sheet pan (400F, 15 to 20 min).",
      "Fridge, 4 days."
    ],
    [
      "B4 beef and sweet potato egg cups",
      "Brown 150 g 93/7 beef. Roast 200 g frozen sweet potato cubes (about 25 to 30 min at 425F, no thawing). Mix with 2 eggs, 400 g egg whites and 100 g frozen spinach (thawed and squeezed dry). Pour into a nonstick or silicone 12-cup muffin tin and bake at 375F for 18 to 20 min. 6 cups per portion.",
      "Fridge, 4 days."
    ],
    [
      "B5 chicken patties and sweet potato",
      "Mix 300 g extra-lean ground chicken breast with salt, pepper, garlic and sage. Make 4 patties and bake at 400F for 15 to 18 min, until 165F inside. Roast 300 g frozen sweet potato cubes at 425F for 25 to 30 min, straight from the freezer. Per portion: 2 patties, 150 g sweet potato, 1 hard-boiled egg and 150 g strawberries.",
      "Fridge, 4 days. Sweet potato is fine cold."
    ],
    [
      "B6 Tex-Mex egg-white bake",
      "Mix 2 eggs, 600 g egg whites, 1 cup rinsed black beans, 100 g frozen corn, 100 g frozen spinach (thawed and squeezed dry) and 4 tbsp salsa. Pour into a nonstick or sprayed pan and bake at 375F for 25 to 30 min. Cut in 2.",
      "Fridge, 4 days."
    ],
    [
      "B2 yogurt jar",
      "Put 250 g Chobani vanilla Greek yogurt (Zero Sugar cup, or nonfat vanilla from the tub) and 150 g strawberries in a jar the night before. Half a banana and 2 hard-boiled eggs go in your bag.",
      "Make it the night before."
    ],
    [
      "B7 egg-white wrap",
      "Mix 2 eggs, 600 g egg whites and 100 g frozen spinach (thawed and squeezed dry) in a greased pan (1 tsp avocado oil in total). Bake at 375F for 30 to 35 min and cut in 2. Wrap each portion in 1 low-carb tortilla (or pack the tortilla separately and wrap it in the morning), and pack a 150 g cantaloupe cup.",
      "Fridge, 4 days."
    ]
  ],
  "extraGroc": "Extra groceries if you rotate these in (per batch of 2 portions, on top of the weekly list): B4 needs 150 g 93/7 beef and 200 g sweet potato. B5 needs 300 g extra-lean ground chicken and 300 g sweet potato. B6 needs 1 cup black beans, 100 g corn and 4 tbsp salsa. B7 needs the same bake without the potato, plus 2 low-carb tortillas. Buy less of the meal each one replaces.",
  "week": [
    ["Mon", "B2", "L4", "S1", "D1b NY strip", "163/47/143", "1,601"],
    ["Tue", "B3b", "L3", "S2", "D7 ground chicken", "163/43/147", "1,615"],
    ["Wed", "B3", "L2", "S1", "D5 salmon", "164/42/143", "1,602"],
    ["Thu", "B2", "L1", "S2", "D4 shrimp", "164/44/150", "1,604"],
    ["Fri", "B3b", "L3", "S2", "D1 sirloin", "165/44/145", "1,630"],
    ["Sat", "B3", "L2", "S1", "D2 ribeye", "161/49/143", "1,597"],
    ["Sun", "B2", "L1", "S2", "D6 beef skillet", "165/46/148", "1,624"]
  ],
  "mealRules": [
    "Beef bacon: 2 slices adds about 7 g fat and 80 kcal. It is on Tuesday and Friday, the two days with the most fat room. Cook it until crisp, and pour off the rendered fat rather than using it as cooking oil. Avoid adding it on Saturday (ribeye) or Wednesday (salmon).",
    "Avocado oil: 1 tsp is about 40 kcal and 4.5 g fat. Oil is counted only where listed in a meal. Add about 1 tsp (and log it) when you sear sirloin, thighs, or ground meat.",
    "Strip and ribeye: cook in a dry cast-iron pan with no added oil. They render their own fat.",
    "Ground meat: buy 93/7 or 96/4 beef and extra-lean chicken breast. Avoid 80/20 beef and regular ground chicken, which are far higher in fat.",
    "Fat is the tight number: ribeye (about 28 g) and salmon (about 21 g) each get one night. Do not move them to a high-fat day.",
    "If you are hungry: add vegetables (broccoli, green beans, asparagus), fruit or rice, or check what MacroFactor says is left at night. Calories run 0 to 50 under target on some days (Monday is the lowest).",
    "Busy day: swap S1 or S2 for S3, your only use of powder.",
    "Low-carb tortillas (B7 and L5): brands differ, so the macros here assume 70 kcal, 5 g protein, 3 g fat and 12 g total carbs per tortilla (about 7 g fiber). Check your label and log the real numbers. As a rough swap, 1 tortilla replaces 1/2 cup of cooked rice in a lunch or dinner and saves about 10 g of carbs.",
    "Frozen vegetables (broccoli, asparagus, spinach, sweet potato, corn): weigh them frozen, since the macros are about the same as fresh. Cook from frozen with no thawing: roast at 425F for 20 to 30 min, or steam for 4 to 6 min. Drain steamed vegetables well so meals do not go soggy. Thaw spinach and squeeze it dry before it goes in a bake or the bake turns watery.",
    "Prep (Mon and Tue): follow the meal prep schedule below. You need 14 hard-boiled eggs for the week (6 for B2, 8 for S2), not 12; the other 4 eggs are raw for B3 and B3b (or B1 and B1b)."
  ],
  "prepIntro": "You are off Mon and Tue, so prep then. Dinners are cooked fresh each night; the prep covers lunches, snacks and sides.",
  "prep": [
    [
      "Mon, shop (about 1 hour)",
      "Buy everything on the list. Portion and freeze the extra steaks, salmon, shrimp and thighs the same day.",
      "Freezer."
    ],
    [
      "Mon, prep 1 (about 45 min)",
      "Boil 14 eggs. Cook 1 cup dry rice (about 3 cups cooked). Bake the 2 chicken thighs (400 g raw). B3 egg bake #1 (Tue and Wed breakfasts; or a B4 or B6 batch): roast 200 g diced potato (about 15 to 20 min at 425F), mix with 2 eggs, 600 g egg whites and 100 g frozen spinach (thawed and squeezed dry) in a greased pan (1 tsp avocado oil in total), bake at 375F for 30 to 35 min, cut into 2. Bake 2 slices beef bacon for Tuesday's B3b. Cut half the cantaloupe into 150 g cups. Brown 150 g of 93/7 beef for Monday's L4 and freeze the other 170 g raw for Sunday's D6.",
      "Eggs in the shell: 7 days. Rice, thighs, egg bake, bacon and melon: fridge, 4 days. Freeze 1 thigh and 1/2 cup of rice for Sunday."
    ],
    [
      "Tue, prep 2 (about 60 min)",
      "Sear and slice 340 g sirloin (Tuesday's and Friday's L3). Roast 350 g frozen sweet potato cubes (Tuesday and Friday L3, plus Wednesday D5) (25 to 30 min at 425F, no thawing). Steam the broccoli and green beans from frozen and drain them well. Cook 340 g shrimp and 112 g dry protein pasta for Wed's and Sat's L2. B3 egg bake #2 (Fri and Sat breakfasts): same recipe as Monday's, cut into 2. Bake 2 slices beef bacon for Friday's B3b. Cut the rest of the cantaloupe into 150 g cups (Fri and Sat breakfasts) and two 100 g cups for L2.",
      "Fridge, 3 to 4 days. Eat Wed to Fri first."
    ],
    [
      "Tue, packing",
      "Make the Wed, Thu and Fri lunches (L2, L1, L3) in containers. Make the Sat (L2) and Sun (L1) lunches and freeze them.",
      "Wed to Fri: fridge. Sat and Sun: freezer. Undercook the pasta by 1 minute, since it softens when frozen."
    ],
    [
      "Every morning (0 min)",
      "Grab your breakfast from the fridge: B3 or B3b is an egg bake portion with a melon cup (and 2 bacon slices on B3b); B2 is the yogurt jar, half a banana and 2 eggs. On B4 to B6 days, grab that box instead. Eat it cold, or microwave the egg bake for 60 seconds if you can.",
      "Fresh."
    ],
    [
      "Every night (10 to 20 min)",
      "Cook dinner. Pack tomorrow's breakfast, lunch and snack (on B2 days, make the yogurt jar). Pack your gym bag on class days.",
      "Fresh."
    ],
    [
      "Fri and Sat night",
      "Move the Sat and Sun lunches from the freezer to the fridge.",
      "Thaw overnight in the fridge."
    ]
  ],
  "busy": [
    "Fat is the tight number, so a dinner out should use the day's fat room. On that day, use B1 or B3 (8 g fat), a lunch with 9 to 10 g (L1, L2 or L3) and S1 (1 g fat). That leaves about 23 g of fat for dinner.",
    "Ask for sauces, dressings and butter on the side, and swap fries for rice, a potato or vegetables.",
    "If you are not sure, log it high: add 100 kcal and 5 g fat to your estimate. Check the restaurant's online nutrition info first.",
    "If you go over, do not skip meals or cut the next day. Log it and go back to the plan. MacroFactor adjusts from your weight trend.",
    "Alcohol counts: a beer is about 150 kcal and has no protein. Log it, and expect lighter sleep and a slower next-day session."
  ],
  "busyTable": [
    [
      "No time to cook",
      "Rotisserie chicken (200 g, skin off), 1/2 microwave rice cup, frozen vegetables.",
      "About 450 kcal, 64/8/33"
    ],
    ["Frozen shrimp on hand", "D4 shrimp stir-fry. It takes about 12 minutes.", "435 kcal, 43/10/44"],
    ["Nothing cooked, no time", "B2 yogurt jar, at any time of day.", "424 kcal, 41/14/38"],
    [
      "Steakhouse",
      "6 oz sirloin or filet, small baked potato (or double vegetables), steamed vegetables, no butter.",
      "About 500 to 600 kcal, 45 P, 15 to 25 g fat"
    ],
    [
      "Burrito bowl",
      "Chicken, half the rice, black beans, fajita vegetables, salsa. No cheese, sour cream, guacamole or queso.",
      "About 500 kcal, 45 P, 13 g fat"
    ]
  ],
  "busyNote": "Restaurant macros are estimates and change by chain and portion, so use the restaurant's nutrition calculator when you can.",
  "grocIntro": "Quantities are for the 7 days above. Portion and freeze the extra steak, salmon, shrimp and thigh packs. Each item links to that store's search page for it, so pick the pack size that fits and check the label. Stock and prices vary by location.",
  "trendyIntro": "Trendy recipes built from foods you already eat, with a few extras such as corn flakes and honey. Every macro is an estimate from standard food values for the amounts listed, so treat them as a guide. The percentages show how much of your day (1,617 kcal, 163 P, 41 F, 148 C) each one uses.",
  "trendyRecipes": [
    {
      "name": "Hot honey chicken tenders",
      "tag": "Chicken",
      "keeps": "Fridge: 3 to 4 days. Freezer: up to 3 months, freeze the tenders and the hot honey sauce separately. Reheat in the air fryer, then toss in the sauce.",
      "kcal": 390,
      "p": 60,
      "f": 5,
      "c": 23,
      "per": "per serving, serves 2",
      "time": "25 min, oven or air fryer",
      "fits": "Swap for lunch or dinner protein. Very low fat, so it leaves room for avocado or an extra egg.",
      "ingredients": [
        "500 g chicken tenderloins",
        "2 egg whites",
        "40 g plain corn flakes, crushed (about 1 cup of flakes)",
        "1 tsp each garlic powder and smoked paprika, salt, pepper",
        "Oil spray (avocado oil)",
        "Glaze: 2 tsp honey, 1 tbsp hot sauce (Frank's or Cholula), 1 tsp apple cider vinegar"
      ],
      "steps": [
        "Heat the oven to 220 C (425 F) or the air fryer to 200 C. Line a tray and spray it.",
        "Mix the crushed corn flakes with the spices. Whisk the egg whites in a bowl.",
        "Dip each tender in the egg white, then press into the crumbs. Lay them in a single layer and spray the tops.",
        "Bake 15 to 18 minutes, flipping once, until 74 C (165 F) inside and crisp.",
        "Warm the glaze ingredients for 20 seconds in the microwave, toss the tenders in it and serve."
      ],
      "tip": "Honey adds only about 6 g of carbs per serving here. For zero added sugar, swap it for a sugar-free syrup."
    },
    {
      "name": "Chicken parm tenders",
      "tag": "Chicken",
      "keeps": "Fridge: 3 days (it has sauce and cheese). Freezer: up to 2 months. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 490,
      "p": 70,
      "f": 11,
      "c": 20,
      "per": "per serving, serves 1",
      "time": "25 min",
      "fits": "A big high-protein dinner. Uses about a quarter of your fat for the day, so keep the other meals lean.",
      "ingredients": [
        "250 g chicken tenderloins",
        "1 egg white",
        "20 g panko",
        "60 g low-sugar marinara",
        "28 g part-skim mozzarella",
        "5 g grated parmesan",
        "Italian seasoning, garlic powder, salt"
      ],
      "steps": [
        "Heat the oven to 220 C (425 F).",
        "Dip the tenders in egg white, then panko mixed with the seasoning. Bake on a sprayed tray for 12 minutes.",
        "Top with marinara, mozzarella and parmesan. Bake 4 to 5 minutes more until melted."
      ],
      "tip": "Use corn flakes instead of panko for extra crunch."
    },
    {
      "name": "Buffalo ranch chicken tenders",
      "tag": "Chicken",
      "keeps": "Fridge: 3 to 4 days. Freezer: up to 3 months for the tenders; keep the ranch separate (fridge, 5 days). Reheat in the air fryer.",
      "kcal": 395,
      "p": 65,
      "f": 5,
      "c": 17,
      "per": "per serving, serves 1",
      "time": "25 min",
      "fits": "High protein. Very low fat. Works as a meal.",
      "ingredients": [
        "250 g chicken tenderloins",
        "1 egg white",
        "20 g panko",
        "2 tbsp hot sauce",
        "40 g Greek yogurt ranch (see Sauces)"
      ],
      "steps": [
        "Heat the oven to 220 C (425 F).",
        "Coat the tenders in egg white, then panko with garlic powder and paprika. Bake on a sprayed tray 15 minutes, flipping once.",
        "Toss in the hot sauce and serve with the ranch."
      ],
      "tip": "Use corn flakes in place of panko for more crunch."
    },
    {
      "name": "Chicken Caesar lettuce boats",
      "tag": "Chicken",
      "keeps": "Fridge: grilled chicken 3 to 4 days, kept apart from the lettuce and dressing; washed, dried romaine 3 to 5 days. Assemble fresh. Freezer: chicken only, up to 3 months.",
      "kcal": 254,
      "p": 42,
      "f": 6,
      "c": 6,
      "per": "per serving, serves 1",
      "time": "15 min",
      "fits": "High protein.",
      "ingredients": [
        "150 g chicken breast, grilled and sliced",
        "100 g romaine leaves",
        "40 g Greek yogurt",
        "8 g grated parmesan",
        "1 tbsp white vinegar, garlic, pepper"
      ],
      "steps": [
        "Whisk the yogurt, vinegar, garlic, parmesan and pepper into a dressing.",
        "Grill the chicken 5 to 6 minutes a side, then slice.",
        "Spoon chicken and dressing into romaine leaves."
      ],
      "tip": ""
    },
    {
      "name": "Sheet-pan chicken fajitas",
      "tag": "Chicken",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: up to 2 months, but vegetables go softer. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 368,
      "p": 40,
      "f": 16,
      "c": 17,
      "per": "per serving, serves 1",
      "time": "25 min",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "200 g chicken thighs, sliced",
        "200 g sliced peppers and onion",
        "1 tsp avocado oil",
        "Juice of half a lime",
        "1 tsp each chili powder, cumin, paprika, garlic powder"
      ],
      "steps": [
        "Heat the oven to 230 C (450 F).",
        "Toss everything on a tray. Roast 20 minutes, stirring once.",
        "Eat as is or with lettuce or low-carb tortillas."
      ],
      "tip": "Tortillas are extra: 70 kcal each."
    },
    {
      "name": "Honey garlic chicken and broccoli",
      "tag": "Chicken",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: up to 2 months, but vegetables go softer. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 323,
      "p": 42,
      "f": 11,
      "c": 16,
      "per": "per serving, serves 1",
      "time": "25 min",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "200 g chicken thighs, cubed",
        "100 g broccoli",
        "10 g honey",
        "15 g soy sauce, garlic, ginger"
      ],
      "steps": [
        "Brown the chicken in a nonstick pan 6 to 7 minutes.",
        "Add the broccoli and a splash of water, cover 3 minutes.",
        "Stir in the honey, soy, garlic and ginger and cook until glossy."
      ],
      "tip": "Cut the honey to 5 g to save about 4 g of carbs."
    },
    {
      "name": "Greek chicken skewers with tzatziki",
      "tag": "Chicken",
      "keeps": "Cooked skewers: fridge 3 to 4 days, freezer up to 3 months. Raw chicken in the yogurt marinade: fridge up to 24 hours. Tzatziki: kept separate, fridge 4 days (stir off any water).",
      "kcal": 331,
      "p": 44,
      "f": 16,
      "c": 5,
      "per": "per serving, serves 2",
      "time": "30 min plus marinating",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "400 g chicken thighs, cubed",
        "120 g Greek yogurt, split between marinade and sauce",
        "80 g cucumber, grated",
        "2 tbsp white vinegar, garlic, oregano",
        "2 tsp avocado oil"
      ],
      "steps": [
        "Marinate the chicken with half the yogurt, vinegar, oil, garlic and oregano for 30 minutes or overnight.",
        "Thread on skewers. Grill or air-fry at 200 C for 12 minutes, turning once.",
        "Stir the rest of the yogurt with the cucumber and a pinch of salt for tzatziki."
      ],
      "tip": ""
    },
    {
      "name": "Popcorn chicken bites",
      "tag": "Chicken",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: up to 3 months. Reheat until steaming hot (74 C / 165 F); the air fryer or oven keeps a coating crisp.",
      "kcal": 350,
      "p": 50,
      "f": 4,
      "c": 26,
      "per": "per serving, serves 1",
      "time": "20 min",
      "fits": "High protein. Very low fat. Works as a meal.",
      "ingredients": [
        "200 g chicken tenderloins, cut into bites",
        "1 egg white",
        "30 g plain corn flakes, crushed",
        "Garlic powder, paprika, salt"
      ],
      "steps": [
        "Dip the bites in egg white, then the seasoned crumbs.",
        "Air-fry at 200 C for 8 to 10 minutes, shaking halfway.",
        "Serve with the Cane's style sauce."
      ],
      "tip": ""
    },
    {
      "name": "Crunchy corn flake shrimp",
      "tag": "Seafood",
      "keeps": "Cooked shrimp: fridge 2 to 3 days. Freezer: up to 2 months, but the coating softens. Reheat in the air fryer 3 to 4 minutes. Ranch kept separate (fridge 5 days).",
      "kcal": 325,
      "p": 49,
      "f": 2,
      "c": 24,
      "per": "per serving, serves 1 (with 2 tbsp ranch dupe)",
      "time": "20 min",
      "fits": "Very lean dinner or big snack. Pair with a cup of vegetables.",
      "ingredients": [
        "200 g peeled raw shrimp",
        "2 egg whites",
        "25 g plain corn flakes, crushed",
        "Garlic powder, paprika, salt",
        "2 tbsp Greek yogurt ranch (below)"
      ],
      "steps": [
        "Heat the air fryer to 200 C (or oven to 230 C).",
        "Dip the shrimp in egg white, then in the seasoned crumbs. Spray lightly.",
        "Cook 6 to 8 minutes, turning once, until pink and crisp. Serve with the ranch."
      ],
      "tip": ""
    },
    {
      "name": "Garlic shrimp zucchini noodles",
      "tag": "Seafood",
      "keeps": "Shrimp: fridge 2 to 3 days. Zucchini noodles go watery, so keep them separate and eat within 2 days, or cook fresh. Freezer: not recommended.",
      "kcal": 280,
      "p": 41,
      "f": 9,
      "c": 9,
      "per": "per serving, serves 1",
      "time": "15 min",
      "fits": "High protein.",
      "ingredients": [
        "200 g raw shrimp",
        "250 g spiralized zucchini",
        "1 tsp avocado oil",
        "1 tbsp white vinegar, garlic, chili flakes",
        "5 g parmesan"
      ],
      "steps": [
        "Saute the garlic in the oil, add the shrimp and cook 2 minutes a side.",
        "Toss in the zucchini noodles 1 to 2 minutes, then the vinegar.",
        "Top with parmesan."
      ],
      "tip": ""
    },
    {
      "name": "Salmon sushi bowl",
      "tag": "Seafood",
      "keeps": "Cooked salmon: fridge 3 days. Rice: cool within 1 hour, fridge up to 3 days. Add the avocado and cucumber fresh. Freezer: cooked salmon only, up to 2 months.",
      "kcal": 498,
      "p": 35,
      "f": 24,
      "c": 34,
      "per": "per serving, serves 1",
      "time": "20 min",
      "fits": "Works as a meal.",
      "ingredients": [
        "150 g Atlantic salmon, baked or air-fried",
        "100 g cooked rice",
        "60 g cucumber",
        "30 g avocado",
        "10 g soy sauce",
        "5 g sriracha"
      ],
      "steps": [
        "Air-fry the salmon at 200 C for 8 minutes, then flake it.",
        "Stack rice, cucumber, avocado and salmon.",
        "Drizzle with soy and sriracha."
      ],
      "tip": "Mash the salmon with sriracha for a spicy salmon topping."
    },
    {
      "name": "Hot honey salmon bites",
      "tag": "Seafood",
      "keeps": "Fridge: 3 days. Freezer: up to 2 months. Reheat gently at 150 C (300 F) in the oven or air fryer so it does not dry out.",
      "kcal": 326,
      "p": 30,
      "f": 20,
      "c": 7,
      "per": "per serving, serves 1",
      "time": "15 min",
      "fits": "Works as a meal.",
      "ingredients": [
        "150 g Atlantic salmon, cubed",
        "8 g honey",
        "15 g hot sauce",
        "Garlic powder, salt"
      ],
      "steps": [
        "Season the salmon cubes and air-fry at 200 C for 6 to 7 minutes.",
        "Toss with the honey and hot sauce."
      ],
      "tip": "Salmon is higher in fat, so keep the rest of the meal lean."
    },
    {
      "name": "Tuna salad cucumber boats",
      "tag": "Seafood",
      "keeps": "Fridge: 3 days in a sealed container. Cut the cucumber fresh. Freezer: not recommended.",
      "kcal": 186,
      "p": 36,
      "f": 2,
      "c": 8,
      "per": "per serving, serves 1",
      "time": "10 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "120 g canned tuna in water, drained",
        "50 g Greek yogurt",
        "5 g mustard",
        "150 g cucumber",
        "20 g diced pickles"
      ],
      "steps": [
        "Mix the tuna, yogurt, mustard and pickles.",
        "Halve the cucumber lengthwise, scoop the seeds and fill."
      ],
      "tip": "Add hot sauce or pepper."
    },
    {
      "name": "Shrimp fajita skillet",
      "tag": "Seafood",
      "keeps": "Fridge: 2 to 3 days (shrimp). Freezer: up to 2 months; peppers go softer. Reheat only until hot, so the shrimp stay tender.",
      "kcal": 288,
      "p": 38,
      "f": 7,
      "c": 17,
      "per": "per serving, serves 1",
      "time": "15 min",
      "fits": "",
      "ingredients": [
        "200 g raw shrimp",
        "200 g peppers and onion",
        "1 tsp avocado oil",
        "Juice of half a lime",
        "Chili powder, cumin, garlic powder"
      ],
      "steps": [
        "Cook the vegetables in a hot pan 5 minutes.",
        "Add the shrimp and spices for 3 minutes.",
        "Finish with lime."
      ],
      "tip": ""
    },
    {
      "name": "Spicy shrimp lettuce wraps",
      "tag": "Seafood",
      "keeps": "Cooked filling: fridge 2 to 3 days. Keep the lettuce separate and add fresh. Freezer: not recommended.",
      "kcal": 251,
      "p": 39,
      "f": 7,
      "c": 6,
      "per": "per serving, serves 1",
      "time": "15 min",
      "fits": "",
      "ingredients": [
        "200 g raw shrimp",
        "100 g romaine leaves",
        "40 g cucumber, sliced",
        "15 g soy sauce",
        "5 g sriracha",
        "1 tsp avocado oil",
        "Garlic and ginger"
      ],
      "steps": [
        "Cook the shrimp in the oil with garlic and ginger, 2 minutes a side.",
        "Toss with the soy and sriracha.",
        "Spoon into romaine leaves with cucumber."
      ],
      "tip": ""
    },
    {
      "name": "Shrimp fried rice",
      "tag": "Seafood",
      "keeps": "Cool the rice within 1 hour. Fridge: 3 days. Freezer: up to 2 months. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 406,
      "p": 40,
      "f": 7,
      "c": 43,
      "per": "per serving, serves 1",
      "time": "15 min",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "150 g raw shrimp",
        "120 g cooked rice, day-old",
        "66 g egg whites",
        "100 g frozen mixed vegetables",
        "15 g soy sauce",
        "1 tsp avocado oil"
      ],
      "steps": [
        "Scramble the egg whites in the oil and set aside.",
        "Cook the shrimp 2 minutes a side, add the vegetables and rice, and fry until hot.",
        "Stir in the soy and egg."
      ],
      "tip": "Swap half the rice for cauliflower rice to cut carbs."
    },
    {
      "name": "Lemon salmon and sweet potato tray",
      "tag": "Seafood",
      "keeps": "Fridge: 3 days. Freezer: up to 2 months (the sweet potato freezes fine). Reheat gently so the salmon does not dry out.",
      "kcal": 507,
      "p": 35,
      "f": 25,
      "c": 37,
      "per": "per serving, serves 1",
      "time": "30 min",
      "fits": "Works as a meal.",
      "ingredients": [
        "150 g Atlantic salmon",
        "150 g sweet potato, cubed",
        "100 g broccoli",
        "1 tsp avocado oil",
        "Lemon wedge, garlic, salt"
      ],
      "steps": [
        "Heat the oven to 220 C (425 F).",
        "Roast the sweet potato and oil 15 minutes.",
        "Add the salmon and broccoli. Roast 10 to 12 minutes more.",
        "Squeeze the lemon over it at the end."
      ],
      "tip": "Higher carb, so use it on a training day.",
      "subs": [
        "Lemon: use white vinegar (1 tsp) or lime, or leave it out. Macros do not change.",
        "Salmon: use 150 g shrimp (about 128 kcal, 27 P, 2 F), or chicken thighs, for a milder dish. Shrimp makes it far lower in fat."
      ]
    },
    {
      "name": "Crispy fish tacos with slaw",
      "tag": "Seafood",
      "keeps": "Fish: fridge 2 to 3 days. Slaw: keep separate, fridge 2 days. Freezer: not recommended once assembled. Re-crisp the fish in the air fryer 4 to 5 minutes.",
      "kcal": 384,
      "p": 46,
      "f": 7,
      "c": 45,
      "per": "per serving, serves 1",
      "time": "25 min",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "150 g cod",
        "1 egg white",
        "20 g corn flakes, crushed",
        "2 low-carb tortillas",
        "50 g shredded cabbage slaw",
        "30 g Greek yogurt and lime"
      ],
      "steps": [
        "Cut the cod into strips, dip in egg white, then in crumbs.",
        "Air-fry at 200 C for 8 minutes.",
        "Fill tortillas with fish, slaw and the yogurt mixed with lime."
      ],
      "tip": "",
      "subs": [
        "Cod: use 150 g shrimp or chicken tenderloins if you want something less fishy.",
        "Slaw: use shredded romaine or lettuce instead (about 8 kcal less).",
        "Lime in the yogurt: use hot sauce or a splash of white vinegar."
      ]
    },
    {
      "name": "Greek yogurt ranch",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes. It is thicker when cold.",
      "kcal": 25,
      "p": 4,
      "f": 0,
      "c": 2,
      "per": "per 2 tbsp, makes about 8 tbsp",
      "time": "5 min",
      "fits": "A near-zero-fat swap for bottled ranch (about 140 kcal and 14 g fat per 2 tbsp).",
      "ingredients": [
        "170 g Chobani plain nonfat Greek yogurt",
        "1 tsp dried chives or parsley",
        "1/2 tsp each garlic powder, onion powder and dried parsley",
        "1 tsp white vinegar",
        "Salt, pepper",
        "1 to 2 tbsp water to thin"
      ],
      "steps": [
        "Stir everything together.",
        "Rest 10 minutes so the herbs soften. Keeps 5 days in the fridge."
      ],
      "tip": "Thin it more for a salad dressing."
    },
    {
      "name": "Chick-fil-A style sauce",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes.",
      "kcal": 42,
      "p": 4,
      "f": 0,
      "c": 7,
      "per": "per 2 tbsp, makes about 8 tbsp",
      "time": "5 min",
      "fits": "A dupe for the honey-mustard BBQ dipping sauce, for tenders or a burrito.",
      "ingredients": [
        "170 g Chobani plain nonfat Greek yogurt",
        "1 tbsp yellow mustard",
        "2 tsp honey",
        "1 tbsp BBQ sauce",
        "1 tsp white vinegar"
      ],
      "steps": [
        "Whisk everything until smooth.",
        "Chill 10 minutes."
      ],
      "tip": ""
    },
    {
      "name": "Cane's style dipping sauce",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes.",
      "kcal": 28,
      "p": 4,
      "f": 0,
      "c": 3,
      "per": "per 2 tbsp, makes about 8 tbsp",
      "time": "5 min",
      "fits": "A lighter version of the peppery ketchup-mayo sauce.",
      "ingredients": [
        "170 g Chobani plain nonfat Greek yogurt",
        "1 tbsp ketchup",
        "1 tsp Worcestershire sauce",
        "1/2 tsp garlic powder",
        "1/2 tsp black pepper",
        "1 tsp water"
      ],
      "steps": [
        "Stir together and chill.",
        "Taste and add pepper until it has some bite."
      ],
      "tip": ""
    },
    {
      "name": "Hot honey sauce",
      "tag": "Sauces",
      "keeps": "Fridge: up to 2 weeks in a sealed jar (honey and vinegar help it keep). It thickens when cold, so warm the jar in your hand or 10 seconds in the microwave. Freezer: not needed.",
      "kcal": 61,
      "p": 0,
      "f": 0,
      "c": 16,
      "per": "per 2 tbsp, makes about 4 tbsp",
      "time": "5 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "40 g honey",
        "30 g hot sauce",
        "1 tsp apple cider vinegar"
      ],
      "steps": [
        "Warm the honey 15 seconds.",
        "Stir in the hot sauce and vinegar."
      ],
      "tip": "The sweet, spicy glaze for tenders, salmon and shrimp. Use 1 tbsp per serving to halve these numbers."
    },
    {
      "name": "Buffalo ranch",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes.",
      "kcal": 16,
      "p": 3,
      "f": 0,
      "c": 1,
      "per": "per 2 tbsp, makes about 12 tbsp",
      "time": "5 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "170 g Greek yogurt",
        "45 g hot sauce",
        "Garlic powder, onion powder, chives"
      ],
      "steps": [
        "Stir everything together and chill."
      ],
      "tip": ""
    },
    {
      "name": "Chipotle ranch",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes.",
      "kcal": 17,
      "p": 3,
      "f": 0,
      "c": 1,
      "per": "per 2 tbsp, makes about 12 tbsp",
      "time": "5 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "170 g Greek yogurt",
        "20 g chipotle in adobo, minced",
        "1 tbsp lime juice",
        "Garlic powder"
      ],
      "steps": [
        "Blend or stir until smooth."
      ],
      "tip": ""
    },
    {
      "name": "Burger sauce",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes.",
      "kcal": 17,
      "p": 2,
      "f": 0,
      "c": 2,
      "per": "per 2 tbsp, makes about 12 tbsp",
      "time": "5 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "120 g Greek yogurt",
        "30 g ketchup",
        "10 g mustard",
        "20 g diced pickles",
        "Paprika, onion powder"
      ],
      "steps": [
        "Mix and chill 10 minutes."
      ],
      "tip": "Works on smash burger burritos and bowls."
    },
    {
      "name": "Tzatziki",
      "tag": "Sauces",
      "keeps": "Fridge: 4 days in a sealed jar. The cucumber releases water, so stir or drain it before serving. Freezer: not recommended.",
      "kcal": 21,
      "p": 3,
      "f": 0,
      "c": 2,
      "per": "per 2 tbsp, makes about 12 tbsp",
      "time": "5 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "200 g Greek yogurt",
        "100 g cucumber, grated and squeezed",
        "1 tbsp white vinegar",
        "Garlic, salt, pepper"
      ],
      "steps": [
        "Squeeze the water from the cucumber.",
        "Stir everything together."
      ],
      "tip": ""
    },
    {
      "name": "Honey mustard",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar. Freezer: not recommended (yogurt separates). Stir before use; throw out if it smells sour or the colour changes.",
      "kcal": 23,
      "p": 2,
      "f": 0,
      "c": 4,
      "per": "per 2 tbsp, makes about 12 tbsp",
      "time": "5 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "120 g Greek yogurt",
        "20 g mustard",
        "20 g honey"
      ],
      "steps": [
        "Whisk together and chill."
      ],
      "tip": ""
    },
    {
      "name": "Breakfast burrito",
      "tag": "Burritos",
      "keeps": "Wrap each one in foil or parchment. Fridge: 3 days. Freezer: up to 2 months. Reheat from frozen in the microwave 2 to 3 minutes, then crisp in the air fryer 3 to 4 minutes (74 C / 165 F inside).",
      "kcal": 385,
      "p": 45,
      "f": 15,
      "c": 26,
      "per": "per burrito",
      "time": "10 min, or batch and freeze",
      "fits": "Fits a breakfast slot. Uses your low-carb tortilla (70 kcal, 5 P, 3 F, 12 C each, check your brand's label).",
      "ingredients": [
        "2 low-carb tortillas",
        "1 whole egg plus 150 g egg whites",
        "60 g 93/7 lean ground beef",
        "20 g salsa",
        "Salt, pepper, cumin"
      ],
      "steps": [
        "Brown the beef with cumin and drain any fat.",
        "Add the eggs and egg whites and scramble until just set.",
        "Overlap the two tortillas, fill, add salsa, fold and roll.",
        "For freezer batches, wrap in foil, then reheat 90 seconds in the microwave."
      ],
      "tip": "Skip the cheese to save fat. Add hot sauce for free flavour."
    },
    {
      "name": "Chipotle-style chicken burrito bowl",
      "tag": "Burritos",
      "keeps": "Keep the parts in separate containers: meat and rice fridge 3 to 4 days, freezer up to 2 months. Add the lettuce, salsa and avocado fresh. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 495,
      "p": 39,
      "f": 13,
      "c": 51,
      "per": "per bowl",
      "time": "30 min, or batch the chicken",
      "fits": "A full dinner. The carbs come from rice and beans, so skip a snack carb that day. Wrap it in tortillas to make a burrito.",
      "ingredients": [
        "150 g boneless skinless chicken thighs",
        "1 tbsp chipotle in adobo sauce, 1 tsp oil, lime, garlic, cumin",
        "120 g cooked rice",
        "60 g black beans",
        "50 g salsa",
        "2 tbsp Greek yogurt as sour cream",
        "Shredded romaine"
      ],
      "steps": [
        "Mix the chipotle, oil, lime, garlic and cumin. Marinate the chicken at least 20 minutes.",
        "Cook in a hot pan 5 to 6 minutes per side. Rest and slice.",
        "Build the bowl: rice, beans, chicken, salsa, yogurt, romaine."
      ],
      "tip": "Use cauliflower rice to take carbs down to about 25 g."
    },
    {
      "name": "Steak cheesesteak burrito",
      "tag": "Burritos",
      "keeps": "Wrap each one in foil or parchment. Fridge: 3 days. Freezer: up to 2 months. Reheat from frozen in the microwave 2 to 3 minutes, then crisp in the air fryer 3 to 4 minutes (74 C / 165 F inside).",
      "kcal": 430,
      "p": 48,
      "f": 18,
      "c": 29,
      "per": "per burrito",
      "time": "20 min",
      "fits": "Dinner. Fat is moderate, so keep the rest of the day lean.",
      "ingredients": [
        "150 g sirloin, thinly sliced",
        "2 low-carb tortillas",
        "50 g onion and pepper, sliced",
        "28 g part-skim mozzarella",
        "Salt, pepper, garlic powder, spray oil"
      ],
      "steps": [
        "Cook the onion and pepper in a hot pan until soft. Set aside.",
        "Sear the steak 1 to 2 minutes with the seasoning.",
        "Add the veg back, top with cheese until it melts.",
        "Fill the tortillas and roll tightly. Toast seam-side down for a minute."
      ],
      "tip": ""
    },
    {
      "name": "Chicken fajita burrito",
      "tag": "Burritos",
      "keeps": "Wrap each one in foil or parchment. Fridge: 3 days. Freezer: up to 2 months. Reheat from frozen in the microwave 2 to 3 minutes, then crisp in the air fryer 3 to 4 minutes (74 C / 165 F inside).",
      "kcal": 387,
      "p": 43,
      "f": 14,
      "c": 35,
      "per": "per burrito",
      "time": "20 min",
      "fits": "High protein. Works as a meal. Uses 2 low-carb tortillas (70 kcal each, check your label).",
      "ingredients": [
        "150 g chicken thighs, sliced",
        "100 g peppers and onion",
        "2 low-carb tortillas",
        "30 g Greek yogurt",
        "30 g salsa"
      ],
      "steps": [
        "Saute the chicken with fajita seasoning 6 minutes, add the vegetables for 4 more.",
        "Fill the tortillas, add yogurt and salsa, roll."
      ],
      "tip": ""
    },
    {
      "name": "Smash burger burrito",
      "tag": "Burritos",
      "keeps": "Wrap each one in foil or parchment. Fridge: 3 days. Freezer: up to 2 months. Reheat from frozen in the microwave 2 to 3 minutes, then crisp in the air fryer 3 to 4 minutes (74 C / 165 F inside).",
      "kcal": 437,
      "p": 47,
      "f": 20,
      "c": 29,
      "per": "per burrito",
      "time": "20 min",
      "fits": "High protein. Works as a meal. Uses 2 low-carb tortillas (70 kcal each, check your label).",
      "ingredients": [
        "150 g 93/7 ground beef",
        "2 low-carb tortillas",
        "20 g part-skim mozzarella",
        "20 g pickles",
        "10 g ketchup",
        "5 g mustard",
        "20 g lettuce"
      ],
      "steps": [
        "Smash the beef thin in a hot pan with salt and pepper, 2 minutes a side.",
        "Melt the cheese on top.",
        "Chop and roll in the tortillas with pickles, lettuce, ketchup and mustard."
      ],
      "tip": "Use the Burger sauce in place of ketchup."
    },
    {
      "name": "Buffalo chicken burrito",
      "tag": "Burritos",
      "keeps": "Wrap each one in foil or parchment. Fridge: 3 days. Freezer: up to 2 months. Reheat from frozen in the microwave 2 to 3 minutes, then crisp in the air fryer 3 to 4 minutes (74 C / 165 F inside).",
      "kcal": 333,
      "p": 47,
      "f": 9,
      "c": 27,
      "per": "per burrito",
      "time": "20 min",
      "fits": "High protein. Works as a meal. Uses 2 low-carb tortillas (70 kcal each, check your label).",
      "ingredients": [
        "150 g chicken tenderloins, cooked and shredded",
        "20 g hot sauce",
        "40 g Greek yogurt ranch",
        "2 low-carb tortillas",
        "30 g lettuce"
      ],
      "steps": [
        "Toss the chicken with the hot sauce.",
        "Add ranch and lettuce, roll up."
      ],
      "tip": ""
    },
    {
      "name": "Crispy shrimp burrito",
      "tag": "Burritos",
      "keeps": "Fridge: 2 to 3 days (shrimp). Assemble fresh, since the shrimp coating goes soft. Freezer: not recommended.",
      "kcal": 387,
      "p": 45,
      "f": 8,
      "c": 45,
      "per": "per burrito",
      "time": "20 min",
      "fits": "High protein. Works as a meal. Uses 2 low-carb tortillas (70 kcal each, check your label).",
      "ingredients": [
        "150 g shrimp",
        "2 low-carb tortillas",
        "40 g shredded lettuce",
        "30 g Greek yogurt",
        "10 g hot sauce",
        "20 g corn flakes, crushed",
        "1 egg white"
      ],
      "steps": [
        "Coat the shrimp in egg white and crumbs, air-fry at 200 C for 6 minutes.",
        "Roll with lettuce and the yogurt mixed with hot sauce."
      ],
      "tip": ""
    },
    {
      "name": "Steak and egg breakfast burrito",
      "tag": "Burritos",
      "keeps": "Wrap each one in foil or parchment. Fridge: 3 days. Freezer: up to 2 months. Reheat from frozen in the microwave 2 to 3 minutes, then crisp in the air fryer 3 to 4 minutes (74 C / 165 F inside).",
      "kcal": 402,
      "p": 49,
      "f": 15,
      "c": 27,
      "per": "per burrito",
      "time": "20 min",
      "fits": "High protein. Works as a meal. Uses 2 low-carb tortillas (70 kcal each, check your label).",
      "ingredients": [
        "100 g sirloin, diced",
        "1 egg",
        "100 g egg whites",
        "2 low-carb tortillas",
        "30 g salsa"
      ],
      "steps": [
        "Sear the steak 2 minutes and set aside.",
        "Scramble the eggs, add the steak and salsa.",
        "Roll in the tortillas."
      ],
      "tip": ""
    },
    {
      "name": "Cottage cheese chicken wrap",
      "tag": "Wraps and bowls",
      "keeps": "Fridge: 3 days (as the tip says). Freezer: not recommended, since cottage cheese gets grainy. Reheat in a dry pan or microwave until hot (74 C / 165 F).",
      "kcal": 335,
      "p": 47,
      "f": 12,
      "c": 9,
      "per": "per wrap",
      "time": "30 min (bake the wrap, then fill)",
      "fits": "A low-carb lunch. The bake is the viral cottage cheese flatbread, made with egg whites.",
      "ingredients": [
        "113 g 2 percent cottage cheese",
        "100 g egg whites",
        "100 g cooked chicken thigh, shredded",
        "30 g salsa",
        "Garlic powder, salt"
      ],
      "steps": [
        "Heat the oven to 200 C (400 F). Blend the cottage cheese and egg whites until smooth.",
        "Pour a thin round on parchment and bake 12 to 15 minutes until set.",
        "Fill with chicken and salsa, then fold."
      ],
      "tip": "Bake a few and keep them in the fridge for 3 days."
    },
    {
      "name": "Taco bowl, ground chicken",
      "tag": "Wraps and bowls",
      "keeps": "Keep the meat and rice together: fridge 3 to 4 days, freezer up to 2 months. Add the lettuce, tomato, yogurt and salsa fresh.",
      "kcal": 410,
      "p": 43,
      "f": 5,
      "c": 44,
      "per": "per bowl",
      "time": "20 min",
      "fits": "A very lean dinner or lunch with room for extras like avocado.",
      "ingredients": [
        "150 g extra-lean ground chicken breast",
        "1 tbsp taco seasoning",
        "80 g cooked rice",
        "50 g black beans",
        "100 g shredded lettuce and tomato",
        "2 tbsp Greek yogurt, salsa"
      ],
      "steps": [
        "Brown the chicken with the taco seasoning and a splash of water.",
        "Layer rice, beans, chicken and the veg. Top with yogurt and salsa."
      ],
      "tip": ""
    },
    {
      "name": "Teriyaki-style chicken rice bowl",
      "tag": "Wraps and bowls",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: up to 2 months, but vegetables go softer. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 411,
      "p": 36,
      "f": 9,
      "c": 48,
      "per": "per bowl",
      "time": "25 min",
      "fits": "Works as a meal.",
      "ingredients": [
        "150 g chicken thighs",
        "120 g cooked rice",
        "100 g broccoli",
        "15 g soy sauce",
        "8 g honey",
        "Garlic and ginger"
      ],
      "steps": [
        "Cook the chicken 6 minutes, add the broccoli and sauce, cook 3 minutes.",
        "Serve over rice."
      ],
      "tip": "Use cauliflower rice to cut the carbs by about 30 g."
    },
    {
      "name": "Greek chicken bowl",
      "tag": "Wraps and bowls",
      "keeps": "Chicken and rice: fridge 3 to 4 days. Tzatziki and salad: keep separate (tzatziki fridge 4 days). Freezer: the chicken and rice only, up to 2 months.",
      "kcal": 306,
      "p": 38,
      "f": 13,
      "c": 12,
      "per": "per bowl",
      "time": "25 min",
      "fits": "Works as a meal.",
      "ingredients": [
        "150 g chicken thighs, grilled",
        "100 g cauliflower rice",
        "60 g cucumber",
        "60 g tomato",
        "20 g feta",
        "40 g Greek yogurt"
      ],
      "steps": [
        "Build the bowl and spoon the yogurt over the top.",
        "Season with vinegar, oregano and salt."
      ],
      "tip": ""
    },
    {
      "name": "Big Mac lettuce bowl",
      "tag": "Wraps and bowls",
      "keeps": "Beef: fridge 3 to 4 days, freezer up to 3 months. Keep the lettuce, pickles and sauce separate and add fresh.",
      "kcal": 342,
      "p": 42,
      "f": 14,
      "c": 11,
      "per": "per bowl",
      "time": "25 min",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "150 g 93/7 ground beef",
        "100 g romaine, chopped",
        "20 g pickles",
        "20 g part-skim mozzarella",
        "20 g ketchup",
        "40 g Greek yogurt",
        "5 g mustard"
      ],
      "steps": [
        "Brown the beef and drain.",
        "Top the lettuce with beef, cheese and pickles, then drizzle the sauce (yogurt, ketchup, mustard)."
      ],
      "tip": ""
    },
    {
      "name": "Garlic chicken and broccoli rice bowl",
      "tag": "Wraps and bowls",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: up to 2 months, but vegetables go softer. Reheat until steaming hot (74 C / 165 F).",
      "kcal": 390,
      "p": 41,
      "f": 9,
      "c": 35,
      "per": "per bowl",
      "time": "20 min",
      "fits": "",
      "ingredients": [
        "150 g chicken tenderloins, cut in strips",
        "150 g broccoli florets",
        "80 g cooked rice (about 1/2 cup)",
        "15 g low-sodium soy sauce",
        "1 tsp avocado oil",
        "Garlic and ginger"
      ],
      "steps": [
        "Brown the chicken in the oil for 5 to 6 minutes.",
        "Add the broccoli, garlic, ginger and 2 tbsp water, cover and steam for 3 minutes.",
        "Stir in the soy sauce and spoon over the rice."
      ],
      "tip": ""
    },
    {
      "name": "Steak fajita bowl, cauliflower rice",
      "tag": "Wraps and bowls",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "kcal": 328,
      "p": 36,
      "f": 12,
      "c": 21,
      "per": "per bowl",
      "time": "25 min",
      "fits": "Works as a meal.",
      "ingredients": [
        "150 g sirloin, sliced",
        "150 g cauliflower rice",
        "100 g peppers and onion",
        "40 g salsa",
        "30 g avocado"
      ],
      "steps": [
        "Sear the steak 2 minutes a side and slice.",
        "Cook the vegetables and cauliflower rice 5 minutes.",
        "Top with steak, salsa and avocado."
      ],
      "tip": ""
    },
    {
      "name": "Greek yogurt chicken salad wrap",
      "tag": "Wraps and bowls",
      "keeps": "Chicken salad: fridge 3 days in a sealed container (a double batch is fine within that). Fill the wrap fresh so it does not go soggy. Freezer: not recommended (yogurt separates).",
      "kcal": 376,
      "p": 50,
      "f": 10,
      "c": 33,
      "per": "per bowl",
      "time": "25 min",
      "fits": "High protein. Works as a meal.",
      "ingredients": [
        "150 g cooked chicken breast, shredded (raw weight)",
        "50 g Greek yogurt",
        "5 g mustard",
        "50 g apple, diced",
        "2 low-carb tortillas",
        "Celery, pepper"
      ],
      "steps": [
        "Mix the chicken, yogurt, mustard and apple.",
        "Spoon into the tortillas and fold."
      ],
      "tip": "Make a double batch for lunches."
    },
    {
      "name": "Strawberry protein ice cream",
      "tag": "Dessert",
      "keeps": "Freezer: up to 2 weeks in an airtight container. It sets hard, so rest it 10 minutes or re-blend it before eating. Best made fresh.",
      "kcal": 130,
      "p": 19,
      "f": 0,
      "c": 14,
      "per": "per serving",
      "time": "5 min plus 2 hours in the freezer",
      "fits": "A snack that fits any day. No protein powder needed.",
      "ingredients": [
        "200 g Chobani plain nonfat Greek yogurt",
        "80 g frozen strawberries, chopped",
        "Vanilla and a zero-calorie sweetener to taste"
      ],
      "steps": [
        "Mix everything and spread in a container.",
        "Freeze 2 hours, stirring every 30 minutes for the first hour.",
        "Let it sit 5 minutes before scooping."
      ],
      "tip": "Blend it in a food processor right before eating for a soft-serve texture."
    },
    {
      "name": "Greek yogurt bark",
      "tag": "Dessert",
      "keeps": "Freezer: up to 2 weeks in an airtight container, with parchment between pieces. Eat straight from the freezer.",
      "kcal": 92,
      "p": 10,
      "f": 2,
      "c": 9,
      "per": "per serving, serves 2",
      "time": "10 min plus freezing",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "200 g Greek yogurt",
        "40 g blueberries",
        "10 g dark chocolate chips",
        "Cinnamon"
      ],
      "steps": [
        "Spread the yogurt on parchment, 1 cm thick.",
        "Top with the fruit and chocolate.",
        "Freeze 2 hours and break into pieces."
      ],
      "tip": ""
    },
    {
      "name": "Chocolate mousse",
      "tag": "Dessert",
      "keeps": "Fridge: 3 days, covered. Freezer: not recommended.",
      "kcal": 124,
      "p": 20,
      "f": 1,
      "c": 12,
      "per": "per serving",
      "time": "10 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "200 g Greek yogurt",
        "8 g cocoa powder",
        "Sweetener and vanilla to taste"
      ],
      "steps": [
        "Whisk everything until smooth.",
        "Chill 20 minutes."
      ],
      "tip": ""
    },
    {
      "name": "Cinnamon roll yogurt bowl",
      "tag": "Dessert",
      "keeps": "Fridge: 3 days, covered (it has cream cheese). Best made fresh. Freezer: not recommended.",
      "kcal": 159,
      "p": 20,
      "f": 2,
      "c": 17,
      "per": "per serving",
      "time": "10 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "200 g Greek yogurt",
        "15 g light cream cheese",
        "8 g honey",
        "1 tsp cinnamon"
      ],
      "steps": [
        "Stir the cream cheese and honey into the yogurt.",
        "Swirl the cinnamon through the top."
      ],
      "tip": ""
    },
    {
      "name": "Frozen yogurt strawberries",
      "tag": "Dessert",
      "keeps": "Freezer: up to 1 week in an airtight container. Eat straight from the freezer. Fresh berries go mushy when thawed.",
      "kcal": 150,
      "p": 9,
      "f": 4,
      "c": 19,
      "per": "per serving",
      "time": "10 min plus freezing",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "150 g fresh strawberries",
        "80 g Greek yogurt",
        "10 g dark chocolate"
      ],
      "steps": [
        "Dip the strawberries in the yogurt.",
        "Freeze 1 hour on parchment.",
        "Drizzle with melted chocolate."
      ],
      "tip": ""
    },
    {
      "name": "Chocolate banana nice cream",
      "tag": "Dessert",
      "keeps": "Best fresh. Freezer: up to 1 week in an airtight container; re-blend or rest 10 minutes before eating.",
      "kcal": 154,
      "p": 12,
      "f": 1,
      "c": 29,
      "per": "per serving",
      "time": "10 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "100 g frozen banana",
        "100 g Greek yogurt",
        "5 g cocoa powder"
      ],
      "steps": [
        "Blend all three until it looks like soft serve.",
        "Eat right away or freeze 20 minutes."
      ],
      "tip": ""
    },
    {
      "name": "Baked cinnamon apple with cream",
      "tag": "Dessert",
      "keeps": "Fridge: the baked apple 3 days. Reheat 30 seconds and add the yogurt fresh. Freezer: not worth it.",
      "kcal": 169,
      "p": 10,
      "f": 0,
      "c": 35,
      "per": "per serving",
      "time": "10 min",
      "fits": "Very low fat. Light enough for a snack.",
      "ingredients": [
        "180 g apple, sliced",
        "100 g Greek yogurt",
        "5 g honey",
        "1 tsp cinnamon"
      ],
      "steps": [
        "Bake the apple with cinnamon at 190 C for 20 minutes.",
        "Top with yogurt and a drizzle of honey."
      ],
      "tip": ""
    },
    {
      "name": "Peanut butter cup yogurt",
      "tag": "Dessert",
      "keeps": "Fridge: 3 days, covered. Freezer: not recommended.",
      "kcal": 161,
      "p": 19,
      "f": 6,
      "c": 11,
      "per": "per serving",
      "time": "10 min",
      "fits": "Light enough for a snack.",
      "ingredients": [
        "170 g Greek yogurt",
        "10 g peanut butter",
        "5 g cocoa powder",
        "Sweetener"
      ],
      "steps": [
        "Stir the cocoa and sweetener into the yogurt.",
        "Swirl in the peanut butter."
      ],
      "tip": "Peanut butter is the only added fat here, so measure it."
    },
    {
      "name": "Garlic butter sirloin bites with potatoes and broccoli",
      "tag": "Beef",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "time": "25 min, one pan plus the oven",
      "fits": "A full dinner in one pan. Sirloin is lean, so one teaspoon of butter is all the fat it needs.",
      "ingredients": [
        "220 g top sirloin, trimmed, cut in 2.5 cm (1 inch) cubes",
        "150 g baby potatoes, halved",
        "150 g broccoli florets",
        "1 tsp butter and 1 tsp avocado oil",
        "2 cloves garlic, minced",
        "Salt, black pepper, 1 tsp smoked paprika"
      ],
      "steps": [
        "Heat the oven to 220 C (425 F). Toss the potatoes with the avocado oil, salt and paprika and roast 20 minutes on a tray.",
        "Add the broccoli to the tray for the last 10 minutes.",
        "Pat the steak cubes dry and season with salt and pepper. Heat a pan until very hot with a light spray of oil.",
        "Sear the cubes in a single layer for 2 minutes, turn, and sear 1 to 2 minutes more. Add the butter and garlic for the last 30 seconds.",
        "Serve over the potatoes and broccoli. Pull the steak at 54 C (130 F) for medium-rare."
      ],
      "tip": "Do not crowd the pan. If the cubes steam instead of browning, cook them in two batches.",
      "kcal": 555,
      "p": 54,
      "f": 21,
      "c": 38,
      "per": "per serving, serves 1"
    },
    {
      "name": "Chimichurri sirloin with roasted peppers and cauliflower rice",
      "tag": "Beef",
      "keeps": "Steak: fridge 3 to 4 days, freezer 2 to 3 months. Chimichurri: kept separate, fridge 4 days (the recipe tip), freezer up to 1 month in an ice cube tray. Roast the vegetables fresh if you can.",
      "time": "25 min",
      "fits": "Low carb dinner. The chimichurri adds flavour for only 1 tsp of olive oil, and leaves room for rice or potatoes if you need the carbs.",
      "ingredients": [
        "220 g top sirloin steak (about 2.5 cm / 1 inch thick)",
        "Chimichurri: 15 g parsley, 10 g cilantro, 1 clove garlic, 1 tbsp red wine vinegar, 1 tsp olive oil, pinch of chili flakes, salt",
        "150 g bell pepper strips",
        "200 g cauliflower rice",
        "Salt, pepper, oil spray"
      ],
      "steps": [
        "Chop the parsley, cilantro and garlic very fine (or blitz in a mini processor). Stir in the vinegar, olive oil, chili flakes and a pinch of salt. Leave 10 minutes.",
        "Roast or air-fry the pepper strips at 220 C (425 F) for 15 minutes.",
        "Salt and pepper the steak. Sear in a very hot pan, 3 to 4 minutes a side, to 54 C (130 F). Rest 5 minutes.",
        "Microwave or pan-fry the cauliflower rice for 3 to 4 minutes with salt.",
        "Slice the steak against the grain and spoon the chimichurri over it."
      ],
      "tip": "Chimichurri keeps 4 days in the fridge. Make a double batch for the week.",
      "kcal": 470,
      "p": 53,
      "f": 20,
      "c": 22,
      "per": "per serving, serves 1"
    },
    {
      "name": "Steakhouse sirloin bowl with horseradish yogurt",
      "tag": "Beef",
      "keeps": "Steak and potato: fridge 3 to 4 days, freezer 2 to 3 months. Horseradish yogurt: kept separate, fridge 5 days. Freezer: not recommended for the sauce.",
      "time": "30 min",
      "fits": "A balanced bowl: protein, a moderate carb and almost no added fat. Good after a lifting session.",
      "ingredients": [
        "200 g top sirloin steak",
        "150 g sweet potato, cubed",
        "120 g green beans",
        "Horseradish yogurt: 60 g Chobani plain nonfat Greek, 1 tsp prepared horseradish, 1 tsp Dijon, salt and pepper",
        "1 tsp avocado oil",
        "Garlic powder, salt, pepper"
      ],
      "steps": [
        "Roast the sweet potato with half the oil, salt and garlic powder at 220 C (425 F) for 25 minutes.",
        "Steam or microwave the green beans for 4 minutes.",
        "Season the steak and sear in a very hot pan with the remaining oil, 3 to 4 minutes a side. Rest 5 minutes.",
        "Stir the yogurt, horseradish and Dijon together.",
        "Slice the steak against the grain and build the bowl, with the yogurt on the side."
      ],
      "tip": "Use a spoonful of the sauce on a cold leftover steak sandwich or egg scramble.",
      "kcal": 525,
      "p": 53,
      "f": 16,
      "c": 41,
      "per": "per serving, serves 1"
    },
    {
      "name": "Sirloin street tacos with yogurt crema",
      "tag": "Beef",
      "keeps": "Cooked strips: fridge 3 to 4 days. Raw strips in the marinade: freeze flat in a bag up to 3 months; thaw in the fridge. Crema: kept separate, fridge 5 days.",
      "time": "25 min",
      "fits": "Three corn tortillas keep carbs in check. Good on a class day when you want a bigger, lean meal.",
      "ingredients": [
        "180 g top sirloin, cut across the grain in thin strips",
        "3 small corn tortillas",
        "100 g bell pepper and 50 g onion, sliced",
        "2 tbsp salsa",
        "Crema: 40 g Chobani plain nonfat Greek, a splash of hot sauce, pinch of salt",
        "1 tsp avocado oil, cumin, chili powder, garlic powder, salt",
        "Fresh cilantro"
      ],
      "steps": [
        "Toss the steak strips with 1 tsp each cumin and chili powder, garlic powder and salt.",
        "Cook the pepper and onion in a hot pan with the oil for 4 minutes. Move to the side.",
        "Add the steak and cook 2 to 3 minutes until just browned.",
        "Warm the tortillas directly over a flame or in a dry pan for 20 seconds a side.",
        "Fill with the steak and vegetables, top with salsa, crema and cilantro."
      ],
      "tip": "Freeze steak strips in the marinade flat in a bag. They thaw in the fridge in a few hours.",
      "kcal": 550,
      "p": 49,
      "f": 17,
      "c": 51,
      "per": "per serving, serves 1"
    },
    {
      "name": "Philly sirloin peppers and mushrooms over cauliflower rice",
      "tag": "Beef",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "time": "20 min",
      "fits": "Cheesesteak flavour without the roll. The beef and the cheese make up almost all of the fat, so keep the cheese to one portion.",
      "ingredients": [
        "200 g top sirloin, shaved or sliced as thin as you can (freeze it 30 minutes first)",
        "100 g bell pepper, 60 g onion, 100 g mushrooms, all sliced",
        "28 g part-skim mozzarella",
        "200 g cauliflower rice",
        "1 tsp Worcestershire sauce, 1 tsp avocado oil, salt, pepper, garlic powder"
      ],
      "steps": [
        "Cook the onion, pepper and mushrooms in the oil on high for 5 minutes until browned. Season and set aside.",
        "Sear the steak slices with the Worcestershire in the same pan for 1 to 2 minutes only.",
        "Return the vegetables, top with the mozzarella and cover for 1 minute to melt.",
        "Serve over the cauliflower rice, or use a high-protein wrap or roll if you have the carbs."
      ],
      "tip": "Partly frozen steak slices thinner and cleaner.",
      "kcal": 520,
      "p": 58,
      "f": 21,
      "c": 27,
      "per": "per serving, serves 1"
    },
    {
      "name": "Pan-seared top sirloin, the basic method",
      "tag": "Beef",
      "keeps": "Whole sirloin: fridge 3 to 4 days, freezer 2 to 3 months, wrapped tightly. Slice cold for salads and bowls. Raw steak: fridge 3 to 5 days, freezer up to 6 months.",
      "time": "20 min plus 5 min rest",
      "fits": "The reference steak. Eat it with any vegetable and a starch from the meal plan, and use the doneness temperatures in the method.",
      "ingredients": [
        "250 g top sirloin steak, 2.5 to 4 cm (1 to 1.5 inch) thick",
        "1 tsp avocado oil",
        "150 g asparagus",
        "1 clove garlic (optional), salt, black pepper"
      ],
      "steps": [
        "Take the steak out of the fridge 20 minutes ahead and pat it very dry. Salt generously on both sides.",
        "Heat a cast-iron or heavy pan until it just starts to smoke. Add the oil.",
        "Sear 3 to 4 minutes without moving, flip, and sear 3 minutes more. Add the garlic for the last minute.",
        "Pull at 52 C (125 F) for rare, 54 C (130 F) for medium-rare, 60 C (140 F) for medium. The temperature rises about 3 C while it rests.",
        "Rest 5 minutes, slice against the grain. Roast or pan-fry the asparagus 5 minutes while it rests."
      ],
      "tip": "The USDA safe minimum for whole beef cuts is 63 C (145 F) with a 3 minute rest, and 71 C (160 F) for ground beef. Medium-rare is your own call.",
      "kcal": 425,
      "p": 56,
      "f": 18,
      "c": 7,
      "per": "per serving, serves 1"
    },
    {
      "name": "Beef and broccoli",
      "tag": "Beef",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "time": "25 min",
      "fits": "The classic stir fry, with less sugar and oil than takeout. A good meal prep lunch for two days.",
      "ingredients": [
        "350 g beef stir fry strips (sirloin or flank, sliced thin against the grain)",
        "400 g broccoli florets",
        "200 g cooked jasmine rice for the two servings (about 70 g dry), or use cauliflower rice",
        "Sauce: 3 tbsp low sodium soy sauce, 1 tbsp hoisin, 2 tsp cornstarch, 6 tbsp water, 3 cloves garlic, 10 g grated ginger",
        "1 tsp avocado oil and 1 tsp sesame oil"
      ],
      "steps": [
        "Stir the sauce ingredients together in a cup.",
        "Steam or microwave the broccoli for 3 minutes. It should still be bright green.",
        "Heat the avocado oil in a wok or large pan until smoking. Add the beef in a single layer and leave it for 1 minute, then stir for 1 to 2 minutes until just browned. Take it out.",
        "Add the sauce to the pan and stir for 30 seconds until it thickens. Add the broccoli and beef back with the sesame oil and toss.",
        "Serve over rice. Store the second portion in the fridge for up to 3 days."
      ],
      "tip": "For tender strips, toss them with 1/4 tsp baking soda and 1 tbsp water for 15 minutes, then rinse and pat dry. Always cook the beef in batches so the pan stays hot.",
      "kcal": 550,
      "p": 48,
      "f": 18,
      "c": 51,
      "per": "per serving, serves 2"
    },
    {
      "name": "Black pepper beef with snap peas and mushrooms",
      "tag": "Beef",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "time": "20 min",
      "fits": "A low carb, high volume stir fry. The carbs come mostly from vegetables, so you have room for rice if you want it.",
      "ingredients": [
        "350 g beef stir fry strips",
        "250 g snap peas, 200 g mushrooms, 100 g onion",
        "2 tbsp low sodium soy sauce, 2 tsp cornstarch, 2 tsp coarse black pepper, 3 cloves garlic, 4 tbsp water",
        "2 tsp avocado oil",
        "300 g cauliflower rice for the two servings"
      ],
      "steps": [
        "Toss the beef with the cornstarch, 1 tbsp of the soy and the black pepper.",
        "Heat 1 tsp of the oil in a wok until smoking. Sear the beef in a single layer for 2 minutes. Take it out.",
        "Add the other tsp of oil, the mushrooms and onion for 3 minutes, then the garlic and snap peas for 2 minutes.",
        "Return the beef, add the rest of the soy and the water. Toss for 1 minute until glossy.",
        "Serve over the cauliflower rice, microwaved for 3 minutes."
      ],
      "tip": "Use plenty of pepper. Crack it fresh, it is the main flavour.",
      "kcal": 465,
      "p": 49,
      "f": 18,
      "c": 31,
      "per": "per serving, serves 2"
    },
    {
      "name": "Korean-style beef bowl",
      "tag": "Beef",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "time": "25 min plus 15 min marinade",
      "fits": "Bulgogi flavour with less sugar. The crisp cucumber and carrot make it feel like a bigger meal.",
      "ingredients": [
        "350 g beef stir fry strips",
        "Marinade: 3 tbsp low sodium soy sauce, 2 tsp honey, 1 tsp sesame oil, 3 cloves garlic, 50 g grated onion, 1 tsp chili flakes (optional)",
        "240 g cooked jasmine rice for the two servings",
        "200 g cucumber and 100 g carrot, thinly sliced",
        "30 g green onion, 2 tsp sesame seeds, 1 tsp avocado oil"
      ],
      "steps": [
        "Mix the marinade and coat the beef. Leave 15 minutes, up to 24 hours.",
        "Cook the beef in the oil in a very hot pan in 2 batches, 2 minutes each, until the edges caramelise.",
        "Pile the rice, beef, cucumber and carrot into two bowls.",
        "Top with green onion and sesame seeds."
      ],
      "tip": "Grated onion (or Asian pear, 30 g) softens the beef. The honey is only 1 tsp per serving, which is why this is a lower sugar version.",
      "kcal": 570,
      "p": 45,
      "f": 19,
      "c": 55,
      "per": "per serving, serves 2"
    },
    {
      "name": "Mongolian-style beef with bok choy",
      "tag": "Beef",
      "keeps": "Fridge: 3 to 4 days in a sealed container. Freezer: 2 to 3 months. Reheat until steaming hot (74 C / 165 F), or eat cold and sliced.",
      "time": "25 min",
      "fits": "The crisp-coated, sticky takeout style, with a lighter sauce. The cornstarch coating is what makes it work.",
      "ingredients": [
        "350 g beef stir fry strips",
        "2 tbsp cornstarch (6 tsp) for coating",
        "Sauce: 3 tbsp low sodium soy sauce, 1 tbsp hoisin, 1 tsp honey, 3 cloves garlic, 10 g grated ginger, 5 tbsp water",
        "2 tsp avocado oil",
        "60 g green onion cut in 4 cm pieces, 300 g baby bok choy",
        "200 g cooked jasmine rice for the two servings"
      ],
      "steps": [
        "Toss the dry beef in the cornstarch until coated. Shake off any extra.",
        "Heat 1 tsp of the oil in a wok until smoking. Fry the beef in a single layer in 2 batches, 1 to 2 minutes a side. Take it out.",
        "Add the other tsp of oil, garlic and ginger for 20 seconds, then pour in the sauce and let it bubble for 1 minute.",
        "Return the beef with the green onion and toss for 30 seconds until sticky.",
        "Steam the bok choy for 3 minutes and serve alongside the rice."
      ],
      "tip": "Cornstarch thickens the sauce in the pan, so there is no need for extra. Use cauliflower rice to take away about 28 g of carbs per serving.",
      "kcal": 540,
      "p": 45,
      "f": 18,
      "c": 50,
      "per": "per serving, serves 2"
    },
    {
      "name": "Beef and egg fried cauliflower rice",
      "tag": "Beef",
      "keeps": "Fridge: 3 days. Freezer: not recommended (the cauliflower rice goes soggy). Reheat in a hot, dry pan, not the microwave.",
      "time": "15 min",
      "fits": "A fast lunch that uses leftover steak. One egg and three whites keep the fat down.",
      "ingredients": [
        "150 g beef stir fry strips, or leftover sirloin",
        "1 egg and 3 egg whites",
        "250 g cauliflower rice",
        "80 g frozen peas and carrots",
        "1 tbsp low sodium soy sauce, 1 tsp sesame oil, 20 g green onion, 1 clove garlic",
        "Oil spray"
      ],
      "steps": [
        "Spray a hot wok or pan. Cook the beef 2 minutes, and take it out.",
        "Add the garlic and the vegetables for 2 minutes. Push to the side and scramble the egg and whites in the gap.",
        "Add the cauliflower rice and cook 3 minutes on high until the water has gone.",
        "Return the beef, add the soy sauce and sesame oil, toss and top with green onion."
      ],
      "tip": "Cold rice-like vegetables and a very hot pan stop it going soggy. Pat the cauliflower rice dry if it is frozen.",
      "kcal": 530,
      "p": 59,
      "f": 21,
      "c": 28,
      "per": "per serving, serves 1"
    },
    {
      "name": "Low sugar stir fry sauce (makes 4 portions)",
      "tag": "Sauces",
      "keeps": "Fridge: 5 days in a sealed jar with fresh garlic and ginger in it. Shake before use; it thickens when cold. Freezer: up to 1 month in an ice cube tray.",
      "time": "5 min",
      "fits": "One jar, four stir fries. About 50 kcal per portion, so it adds almost nothing to your day.",
      "ingredients": [
        "4 tbsp low sodium soy sauce",
        "2 tbsp rice vinegar",
        "2 tsp honey and 2 tsp sesame oil",
        "4 cloves garlic, grated and 15 g ginger, grated",
        "2 tsp cornstarch and 6 tbsp water",
        "Optional: chili flakes or 1 tbsp sriracha"
      ],
      "steps": [
        "Whisk everything in a jar or cup until the cornstarch has dissolved.",
        "Add to the pan at the end of a stir fry, with the heat on high for 30 to 45 seconds until it thickens.",
        "Keeps in the fridge in a sealed jar for 5 days. Shake before use."
      ],
      "tip": "Use 4 tbsp (one quarter) per 150 g of beef and 200 g of vegetables.",
      "kcal": 50,
      "p": 2,
      "f": 2,
      "c": 7,
      "per": "per serving, serves 4"
    },
    {
      "name": "Chick-fil-A style air fryer chicken strips",
      "tag": "Chicken",
      "keeps": "Cooked strips: fridge 3 to 4 days, freezer up to 3 months; reheat in the air fryer 5 to 6 minutes. Breaded raw strips: freezer on a tray, then bag, up to 2 months; cook from frozen, adding 4 to 5 minutes.",
      "kcal": 400,
      "p": 64,
      "f": 7,
      "c": 17,
      "per": "per serving, serves 1",
      "time": "25 min plus 30 min brine",
      "fits": "High protein. Low fat. Works as a meal. Pair with the Chick-fil-A style sauce (see Sauces).",
      "ingredients": [
        "250 g chicken tenderloins",
        "Brine: pick one of the three under Brine options (dill, vinegar or yogurt)",
        "1 egg white",
        "15 g panko (or 15 g crushed corn flakes)",
        "8 g flour (1 tbsp)",
        "1/2 tsp each garlic powder, onion powder, paprika, black pepper",
        "Pinch of zero-calorie sweetener (optional)",
        "Olive or avocado oil spray"
      ],
      "steps": [
        "Toss the chicken with the brine in a bowl or zip bag. Chill for 30 to 60 minutes, then drain and pat dry.",
        "Whisk the egg white in one bowl. In a second bowl mix the panko, flour, sweetener and seasonings.",
        "Dip each strip in the egg white, then press it into the crumb mix so it sticks all over.",
        "Lay the strips in one layer in the air fryer without crowding. Spray lightly with oil.",
        "Cook at 205 C (400 F) for 15 to 20 minutes, flipping halfway, until the thickest strip reaches 74 C (165 F)."
      ],
      "subsTitle": "Brine options (dill or no dill)",
      "subs": [
        "Dill (the original, closest to Chick-fil-A): 1/3 cup dill pickle juice plus 2 tbsp unsweetened almond milk.",
        "No dill, vinegar brine: 1/4 cup unsweetened almond milk, 1/4 cup water, 2 tbsp white vinegar and 3/4 tsp salt.",
        "No dill, yogurt brine (gentlest on the meat): 1/4 cup Chobani plain nonfat Greek yogurt, 1/4 cup water and 3/4 tsp salt. Wipe most of it off before coating.",
        "All three are drained and mostly discarded, so they add almost nothing to the macros. The salt is what seasons and tenderizes the chicken, so do not skip it."
      ],
      "tip": "Corn flakes instead of panko: crush 15 g in a bag; it adds about 2 g carbs and gives more crunch. Macros are for one 250 g serving. The same method works in an oven at 220 C (425 F) for 18 to 20 minutes."
    },
    {
      "name": "Texas Roadhouse style steak seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 12 tsp",
      "time": "5 min",
      "fits": "Copycat. Works on strip, ribeye and sirloin. About 570 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tbsp fine salt",
        "1 tbsp coarse black pepper",
        "1 tbsp paprika",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "1/2 tsp cayenne",
        "1 tsp dried oregano"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Pat the steak dry. Press in 1 tsp per 150 g raw steak, rest 10 minutes, then sear in a very hot pan or grill 3 to 5 minutes a side with 1 tsp avocado oil."
      ],
      "tip": "Salty and peppery, built for a hard sear. Add a little of the blend to green beans or potatoes cooked in the same pan."
    },
    {
      "name": "Outback style steakhouse rub",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 11 tsp",
      "time": "5 min",
      "fits": "Copycat. Milder and more savory than the Texas Roadhouse style blend. About 620 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tbsp fine salt",
        "1 tbsp coarse black pepper",
        "2 tsp paprika",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "1/2 tsp cayenne",
        "1 tsp dried parsley"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Rub on top sirloin or strip 10 minutes before cooking, 1 tsp per 150 g raw steak."
      ],
      "tip": "Skip sugar so it stays low carb. If you want the sweet crust of the restaurant version, add a pinch of brown sugar to the steak and count it in MacroFactor."
    },
    {
      "name": "Wingstop style Louisiana rub",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 12 tsp",
      "time": "5 min",
      "fits": "Copycat. Garlicky, peppery and mildly hot. Dry rub for air-fried or baked wings or tenders. About 400 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp fine salt",
        "1 tbsp garlic powder",
        "2 tsp onion powder",
        "2 tsp paprika",
        "2 tsp coarse black pepper",
        "1 tsp cayenne",
        "1 tsp dried oregano",
        "1 tsp dried parsley"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Cook the chicken until crisp (air fryer 205 C / 400 F, 20 to 25 minutes for wings, 15 to 18 for tenders). Toss hot with 1 to 2 tsp of the blend, so it sticks."
      ],
      "tip": "Lemon pepper is in this section too. For a wet version, toss in a little melted beef bacon fat or avocado oil first."
    },
    {
      "name": "Wingstop style Cajun rub",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 12 tsp",
      "time": "5 min",
      "fits": "Copycat. Hotter and smokier than the Louisiana rub. About 400 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp fine salt",
        "2 tsp paprika",
        "1 tsp smoked paprika",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "2 tsp cayenne",
        "1 tsp coarse black pepper",
        "1 tsp dried thyme",
        "1 tsp dried oregano"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Toss crisp hot wings or tenders with 1 to 2 tsp. Use 1/2 tsp cayenne for medium."
      ],
      "tip": "Mix it half and half with the Louisiana rub for a middle heat."
    },
    {
      "name": "Popeyes style Cajun sparkle",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 12 tsp",
      "time": "5 min",
      "fits": "Copycat. All-purpose Cajun blend for chicken, shrimp and potatoes. About 400 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp fine salt",
        "1 tbsp paprika",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "1 tsp cayenne",
        "1 tsp white pepper",
        "1 tsp coarse black pepper",
        "1 tsp dried thyme",
        "1 tsp dried oregano"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Season 250 g chicken with 1 to 2 tsp, then coat in egg white and 15 g crushed corn flakes or panko. Air fry at 205 C (400 F), 15 to 18 minutes, flipping once."
      ],
      "tip": "White pepper gives the back-of-the-throat heat. Fine on shrimp (cook them 3 to 4 minutes a side)."
    },
    {
      "name": "Bojangles style fried chicken seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 12 tsp",
      "time": "5 min",
      "fits": "Copycat. Peppery Southern fried chicken blend with a little celery salt. About 490 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp fine salt",
        "1 tbsp paprika",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "2 tsp coarse black pepper",
        "1/2 tsp cayenne",
        "1 tsp dried thyme",
        "1 tsp dried oregano",
        "1 tsp celery salt"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Season 250 g chicken thighs or tenders with 2 tsp, rest 20 minutes, then coat in egg white and 15 g crushed corn flakes or panko and air fry at 205 C (400 F) for 15 to 20 minutes."
      ],
      "tip": "Because of the celery salt it is a little saltier per teaspoon. Use the lower end of the amount if you log sodium."
    },
    {
      "name": "Fried chicken 11-spice blend (KFC style)",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 5,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 12 tsp",
      "time": "5 min",
      "fits": "Copycat. A popular home version with 11 spices; the restaurant recipe is secret. About 490 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tsp celery salt",
        "1 1/2 tsp white pepper",
        "2 tsp paprika",
        "1 1/2 tsp garlic powder",
        "1 tsp ground ginger",
        "1 tsp dried thyme",
        "1 tsp dried basil",
        "1 tsp dried oregano",
        "1 tsp dry mustard powder",
        "2 tsp fine salt",
        "1 1/2 tsp coarse black pepper"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 2 tsp per 250 g chicken. Add to the egg white, rest the chicken 20 minutes, then coat in 15 g crushed corn flakes or panko and air fry at 205 C (400 F) for 15 to 20 minutes."
      ],
      "tip": "It also works in the Chick-fil-A style strips instead of the plain seasoning."
    },
    {
      "name": "Chick-fil-A style breading seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 5,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 7 tsp",
      "time": "5 min",
      "fits": "Copycat. Slightly sweet and mild. Made for the Chick-fil-A style air fryer chicken strips. About 690 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp fine salt",
        "2 tsp paprika",
        "1 tsp coarse black pepper",
        "1 tsp garlic powder",
        "1 tsp onion powder",
        "1 tsp zero-calorie sweetener (granulated)"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 2 tsp of this blend in place of the garlic, onion, paprika and pepper in the strips recipe."
      ],
      "tip": "The sweetener is optional. Leave it out if you do not want the faint sweetness."
    },
    {
      "name": "Lawry's style seasoned salt",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 5,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 7 tsp",
      "time": "5 min",
      "fits": "Copycat. All-purpose salt for eggs, potatoes, chicken and burgers. About 1310 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "4 tsp fine salt",
        "2 tsp paprika",
        "1 tsp onion powder",
        "1 tsp garlic powder",
        "1/2 tsp turmeric"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use about 1/4 tsp per 100 g of meat or potatoes. It is mostly salt, so go light."
      ],
      "tip": "Good in the egg-white scramble in place of plain salt. Turmeric gives the golden colour."
    },
    {
      "name": "Taco seasoning (low sodium)",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 7,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 9 tsp",
      "time": "5 min",
      "fits": "Mix for burritos, tacos and bowls. Lower in salt than most store mixes, so taste and add salt at the end. About 250 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "4 tsp chili powder",
        "2 tsp ground cumin",
        "1 tsp paprika",
        "1 tsp garlic powder",
        "1 tsp onion powder",
        "1 tsp dried oregano",
        "1 tsp fine salt"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 2 tbsp per 450 g of ground beef or chicken, with 1/4 cup water, simmered 5 minutes. For one burrito, 1 1/2 tsp on 150 g meat."
      ],
      "tip": "It works on the ground beef and chicken in your meal list."
    },
    {
      "name": "Wingstop style lemon pepper",
      "tag": "Seasonings",
      "keeps": "Shelf: 4 to 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump. Dried lemon peel can clump, so shake it.",
      "kcal": 7,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 15 tsp",
      "time": "5 min",
      "fits": "Copycat. Dry lemon pepper for wings, tenders and fish. About 460 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tbsp dried lemon peel (or fresh zest dried in a low oven)",
        "2 tbsp coarse black pepper",
        "1 tbsp fine salt",
        "1 tsp citric acid",
        "1 tsp garlic powder",
        "1 tsp onion powder"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Cook the chicken until crisp (air fryer 205 C / 400 F, 20 to 25 minutes for wings, 15 to 18 for tenders). Toss hot with 1 to 2 tsp of the blend. For the wet Wingstop style, toss first in 1 tsp melted butter or avocado oil."
      ],
      "tip": "Dried lemon peel is sold in the spice aisle, or dry grated lemon zest in a 90 C (200 F) oven for 20 minutes. The citric acid gives the sharp sour finish; leave it out for a softer blend."
    },
    {
      "name": "Ranch seasoning mix",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 4,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 14 tsp",
      "time": "5 min",
      "fits": "Copycat of the dry packet mix. Use on chicken, potatoes, popcorn or stir into Greek yogurt. About 350 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tbsp dried parsley",
        "1 tbsp dried dill weed",
        "1 tbsp dried chives",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "1 tsp coarse black pepper",
        "2 tsp fine salt"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Dry ranch: toss 1 to 2 tsp on 250 g chicken before air frying. Dip: stir 1 1/2 tsp into 170 g nonfat Greek yogurt with a splash of water, chill 20 minutes."
      ],
      "tip": "The yogurt dip is a fuller-flavoured version of your Greek yogurt ranch in Sauces."
    },
    {
      "name": "Nashville hot dry rub",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 7,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 10 tsp",
      "time": "5 min",
      "fits": "Copycat. Very hot. For fried chicken tenders, sandwiches and wings. About 240 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "4 tsp cayenne",
        "2 tsp paprika",
        "1 tsp chili powder",
        "1 tsp garlic powder",
        "1 tsp onion powder",
        "1 tsp coarse black pepper",
        "1/2 tsp ground cumin",
        "1 tsp fine salt"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Mix 2 tsp of the blend with 1 tbsp hot oil or melted butter into a paste, brush over crisp hot chicken. Dry works too: toss 1 tsp per 250 g."
      ],
      "tip": "Start with half the cayenne if you are not used to the heat. Wash hands before touching your face."
    },
    {
      "name": "Montreal steak seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 11 tsp",
      "time": "5 min",
      "fits": "Copycat of the grocery-store blend. Salty and peppery with a coriander and dill note. About 620 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tbsp coarse black pepper",
        "1 tbsp fine salt",
        "2 tsp paprika",
        "2 tsp garlic powder",
        "1 tsp onion powder",
        "1 tsp ground coriander",
        "1 tsp dried dill weed",
        "1/2 tsp red pepper flakes"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 1 tsp per 150 g raw steak or burger. Pat dry, press in, rest 10 minutes, then sear or grill."
      ],
      "tip": "Crush the coriander seed in a bag if you have whole seed. Works on pork chops and salmon too."
    },
    {
      "name": "Garlic Parmesan dry seasoning (Wingstop style)",
      "tag": "Seasonings",
      "keeps": "Fridge: 2 weeks in a sealed jar (it has real cheese). Freezer: up to 3 months; shake before use. Shelf: not recommended.",
      "kcal": 8,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 10 tsp",
      "time": "5 min",
      "fits": "Copycat. Savory and cheesy for wings, tenders and roasted broccoli. Contains real cheese, so it adds a little protein and fat. About 140 mg sodium per tsp (estimate), from the salt and cheese.",
      "ingredients": [
        "2 tbsp shelf-stable grated Parmesan",
        "2 tsp garlic powder",
        "2 tsp dried parsley",
        "1 tsp onion powder",
        "1/2 tsp coarse black pepper",
        "1/2 tsp fine salt"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Toss crisp hot chicken with 1 to 2 tsp of the blend while still hot so it sticks."
      ],
      "tip": "The Parmesan makes this blend perishable. Keep it in the fridge in a sealed jar, up to 2 weeks."
    },
    {
      "name": "Fajita seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 6,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 10 tsp",
      "time": "5 min",
      "fits": "Copycat of the restaurant fajita style. For chicken, steak, shrimp and peppers. About 480 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp chili powder",
        "2 tsp ground cumin",
        "2 tsp paprika",
        "1 tsp garlic powder",
        "1 tsp onion powder",
        "1 tsp dried oregano",
        "2 tsp fine salt",
        "1/2 tsp cayenne"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 1 1/2 tsp per 150 g raw meat plus 100 g sliced peppers and onion. Cook in a very hot pan with 1 tsp avocado oil, 4 to 6 minutes."
      ],
      "tip": "Squeeze of lime at the end if you like. Works for the burrito and bowl recipes."
    },
    {
      "name": "Greek gyro seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 5,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 11 tsp",
      "time": "5 min",
      "fits": "Copycat. For chicken or beef gyro bowls, skewers and roasted potatoes. About 430 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tbsp dried oregano",
        "2 tsp garlic powder",
        "2 tsp onion powder",
        "1 tsp dried thyme",
        "1 tsp dried dill weed",
        "1 tsp dried marjoram",
        "2 tsp fine salt",
        "1 tsp coarse black pepper"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 2 tsp per 250 g chicken or sirloin strips, with 1 tsp avocado oil. Air fry or grill, then serve with tzatziki."
      ],
      "tip": "Pairs with the tzatziki in Sauces and the Greek chicken skewers."
    },
    {
      "name": "Old Bay style seafood seasoning",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 5,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 7 tsp",
      "time": "5 min",
      "fits": "Copycat. For shrimp, salmon, potatoes and corn. About 350 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "2 tsp celery salt",
        "2 tsp paprika",
        "1 tsp coarse black pepper",
        "1/2 tsp cayenne",
        "1 tsp dry mustard powder",
        "1 tsp ground bay leaf",
        "1/2 tsp ground ginger",
        "1/4 tsp allspice",
        "1/4 tsp nutmeg",
        "1/4 tsp ground cloves"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Use 1 tsp per 150 g shrimp or salmon. Shrimp: 2 to 3 minutes a side in a hot pan. Salmon: 205 C (400 F) for 10 to 12 minutes."
      ],
      "tip": "The celery salt makes it salty, so skip extra salt."
    },
    {
      "name": "Chipotle style adobo chicken rub",
      "tag": "Seasonings",
      "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
      "kcal": 7,
      "p": 0,
      "f": 0,
      "c": 1,
      "per": "per 1 tsp, makes about 10 tsp",
      "time": "5 min",
      "fits": "Copycat. Smoky and medium hot, like the grilled chicken in a burrito bowl. About 460 mg sodium per tsp (estimate), mostly from the salt.",
      "ingredients": [
        "1 tbsp chipotle chili powder",
        "2 tsp paprika",
        "1 tsp ground cumin",
        "1 tsp dried oregano",
        "2 tsp garlic powder",
        "1 tsp onion powder",
        "2 tsp fine salt"
      ],
      "steps": [
        "Mix everything in a small jar or bowl.",
        "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
        "Mix 2 tsp with 1 tsp avocado oil and 1 tsp white vinegar; coat 250 g chicken thighs, marinate 30 minutes, grill or air fry at 205 C (400 F) for 15 to 18 minutes."
      ],
      "tip": "Add 1 tbsp of the blend to rice or beans for a bowl."
    }
  ],
  "stores": [
    {
      "name": "Costco / Sam's Club",
      "items": [
        "[[NY strip|https://www.costco.com/CatalogSearch?keyword=ny+strip+steak]], one 200 g (7 oz) steak [[(Sam's)|https://www.samsclub.com/s/ny%20strip%20steak]]",
        "[[Ribeye|https://www.costco.com/CatalogSearch?keyword=ribeye+steak]], one 140 g (5 oz) steak [[(Sam's)|https://www.samsclub.com/s/ribeye%20steak]]",
        "[[Sirloin|https://www.costco.com/CatalogSearch?keyword=sirloin+steak]], 490 g (about 1.1 lb), for 3 meals [[(Sam's)|https://www.samsclub.com/s/sirloin%20steak]]",
        "[[Chicken thighs|https://www.costco.com/CatalogSearch?keyword=boneless+skinless+chicken+thighs]], boneless skinless, 400 g [[(Sam's)|https://www.samsclub.com/s/boneless%20skinless%20chicken%20thighs]]",
        "[[Atlantic salmon|https://www.costco.com/CatalogSearch?keyword=atlantic+salmon]], one 160 g piece [[(Sam's)|https://www.samsclub.com/s/atlantic%20salmon]]",
        "[[Shrimp|https://www.costco.com/CatalogSearch?keyword=raw+peeled+shrimp]], about 1.5 lb raw peeled (or 490 g if precooked) [[(Sam's)|https://www.samsclub.com/s/raw%20peeled%20shrimp]]",
        "[[Eggs|https://www.costco.com/CatalogSearch?keyword=eggs+18+count]], 18 (one 18-count carton) [[(Sam's)|https://www.samsclub.com/s/eggs%2018%20count]]",
        "[[Liquid egg whites|https://www.costco.com/CatalogSearch?keyword=liquid+egg+whites]], 1.2 kg (two 32 oz cartons) [[(Sam's)|https://www.samsclub.com/s/liquid%20egg%20whites]]",
        "[[Strawberries|https://www.costco.com/CatalogSearch?keyword=strawberries]], about 2 lb (900 g) [[(Sam's)|https://www.samsclub.com/s/strawberries]]",
        "[[Bananas|https://www.costco.com/CatalogSearch?keyword=bananas]], 4 [[(Sam's)|https://www.samsclub.com/s/bananas]]",
        "[[Frozen broccoli|https://www.costco.com/CatalogSearch?keyword=frozen+broccoli]], 1 kg, and [[frozen asparagus|https://www.costco.com/CatalogSearch?keyword=frozen+asparagus]], 1 kg",
        "[[Avocado oil|https://www.costco.com/CatalogSearch?keyword=avocado+oil]], one bottle (about 5 tbsp a week) [[(Sam's)|https://www.samsclub.com/s/avocado%20oil]]",
        "[[Chobani vanilla Greek yogurt (nonfat or Zero Sugar)|https://www.costco.com/CatalogSearch?keyword=chobani+vanilla+greek+yogurt]], 1.5 kg a week (two 32 oz tubs of nonfat vanilla, or 8 Zero Sugar cups), if carried (otherwise [[Walmart|https://www.walmart.com/search?q=chobani+vanilla+greek+yogurt]]) [[(Sam's)|https://www.samsclub.com/s/chobani%20vanilla%20greek%20yogurt]]",
        "[[Chicken tenderloins|https://www.costco.com/CatalogSearch?keyword=chicken+tenderloins]], 500 g for the hot honey tenders [[(Sam's)|https://www.samsclub.com/s/chicken%20tenderloins]]"
      ]
    },
    {
      "name": "H Mart",
      "items": [
        "[[White rice|https://www.hmart.com/white%20rice?_q=white%20rice&map=ft]], 1 lb bag (you use 1 cup dry a week, which makes about 3 cups cooked)",
        "[[Potatoes|https://www.hmart.com/potatoes?_q=potatoes&map=ft]], 1.2 kg (about 2.6 lb)",
        "[[Frozen sweet potato cubes|https://www.hmart.com/frozen%20sweet%20potato?_q=frozen%20sweet%20potato&map=ft]], 350 g (one 12 to 16 oz bag) (any store; pick a bag with no added sauce or oil)",
        "[[Green beans|https://www.hmart.com/green%20beans?_q=green%20beans&map=ft]], 600 g, and [[frozen chopped spinach|https://www.hmart.com/frozen%20chopped%20spinach?_q=frozen%20chopped%20spinach&map=ft]], 360 g (spinach: any store)",
        "[[Cantaloupe|https://www.hmart.com/cantaloupe?_q=cantaloupe&map=ft]], 1 large (about 900 g of flesh)",
        "[[Low-sodium soy sauce|https://www.hmart.com/low%20sodium%20soy%20sauce?_q=low%20sodium%20soy%20sauce&map=ft]], [[garlic|https://www.hmart.com/garlic?_q=garlic&map=ft]]"
      ]
    },
    {
      "name": "Walmart",
      "items": [
        "[[Beef bacon|https://www.walmart.com/search?q=beef+bacon]], one pack (you use 4 slices a week); check the label for fat and sodium. Costco/Sam's carries it too",
        "[[Lean ground beef|https://www.walmart.com/search?q=93%2F7+lean+ground+beef]], 320 g, 93/7 (check the label)",
        "[[Extra-lean ground chicken breast|https://www.walmart.com/search?q=extra+lean+ground+chicken+breast]], 150 g (breast, not regular ground chicken)",
        "[[Protein pasta|https://www.walmart.com/search?q=protein+pasta]], one 8 oz box",
        "[[Low-carb tortillas|https://www.walmart.com/search?q=low+carb+tortillas]], one pack of 8 to 10 (for B7 and L5; check the label)",
        "[[Canned black beans|https://www.walmart.com/search?q=canned+black+beans]], 1 can, plus [[salsa|https://www.walmart.com/search?q=salsa]], hot sauce and spices",
        "[[Chobani vanilla Greek yogurt (nonfat or Zero Sugar)|https://www.walmart.com/search?q=chobani+vanilla+greek+yogurt]], 1.5 kg a week, if Costco/Sam's does not have it (the 32 oz tubs are cheaper than cups; Zero Sugar cups travel better)",
        "[[Chicken tenderloins|https://www.walmart.com/search?q=chicken+tenderloins]], 500 g for the hot honey tenders (or buy at Costco/Sam's)",
        "Recipe extras (optional): see Recipe staples and Recipe shopping list further down this tab for the sauces, spices, produce and other items the recipes use."
      ]
    },
    {
      "name": "Whole Foods (only if needed)",
      "items": [
        "[[Lean ground beef|https://www.amazon.com/s?k=lean+ground+beef&i=wholefoods]], [[extra-lean ground chicken|https://www.amazon.com/s?k=extra+lean+ground+chicken&i=wholefoods]] or [[beef bacon|https://www.amazon.com/s?k=beef+bacon&i=wholefoods]], if Walmart and Costco/Sam's do not have them."
      ]
    }
  ],
  "medical": "Medical note: this is general guidance, not medical advice. If you have a medical condition or take medications, check with a doctor before starting."
};

/* ---- Recipe shopping table (added for the Groceries tab) ----
   One row per thing you might buy for a recipe. app.js reads each recipe's
   ingredient lines and matches them against "re" (a pattern, ignoring case); "no"
   is a pattern that rules a line out. s = store (0 Costco/Sam's, 1 H Mart, 2 Walmart),
   c = aisle group, g = add up the gram weights, wk = also on the weekly list.
   The groups in the GFX list in app.js form the "Recipe staples" block (keep these
   at home); everything else is bought fresh for the recipes you pick.
   If a recipe ingredient is missing from the generated list, add a row here. */
DATA.grocItems = [
 {id:"cten",n:"Chicken tenderloins",s:0,c:"Meat and fish",re:/chicken tenderloin/i,g:1,wk:1},
 {id:"cbr",n:"Chicken breast",s:0,c:"Meat and fish",re:/chicken breast/i,no:/ground chicken/i,g:1},
 {id:"cth",q:"boneless skinless chicken thighs",n:"Chicken thighs, boneless skinless",s:0,c:"Meat and fish",re:/chicken thigh/i,g:1,wk:1},
 {id:"gch",q:"extra lean ground chicken breast",n:"Extra-lean ground chicken breast",s:2,c:"Meat and fish",re:/ground chicken/i,g:1,wk:1},
 {id:"gbf",q:"lean ground beef",n:"93/7 lean ground beef",s:2,c:"Meat and fish",re:/ground beef/i,g:1,wk:1},
 {id:"sir",q:"top sirloin steak",n:"Top sirloin steak",s:0,c:"Meat and fish",re:/sirloin/i,no:/stir fry strips/i,g:1,wk:1},
 {id:"bsf",q:"beef stir fry strips",n:"Beef stir fry strips (sirloin or flank)",s:0,c:"Meat and fish",re:/stir fry strips/i,g:1},
 {id:"shr",q:"raw peeled shrimp",n:"Raw peeled shrimp",s:0,c:"Meat and fish",re:/shrimp/i,g:1,wk:1},
 {id:"sal",q:"atlantic salmon",n:"Atlantic salmon",s:0,c:"Meat and fish",re:/salmon/i,g:1,wk:1},
 {id:"cod",n:"Cod fillets",s:2,c:"Meat and fish",re:/\bcod\b/i,g:1},
 {id:"egg",n:"Eggs",s:0,c:"Dairy and eggs",re:/\begg(?! white)/i,wk:1},
 {id:"ewh",n:"Liquid egg whites",s:0,c:"Dairy and eggs",re:/egg white/i,g:1,wk:1},
 {id:"cc",q:"cottage cheese",n:"2% cottage cheese",s:2,c:"Dairy and eggs",re:/cottage cheese/i,g:1},
 {id:"moz",n:"Part-skim mozzarella",s:2,c:"Dairy and eggs",re:/mozzarella/i,g:1},
 {id:"feta",n:"Feta",s:2,c:"Dairy and eggs",re:/\bfeta\b/i,g:1},
 {id:"lcc",n:"Light cream cheese",s:2,c:"Dairy and eggs",re:/cream cheese/i,g:1},
 {id:"rom",n:"Romaine",s:2,c:"Produce",re:/romaine/i,g:1},
 {id:"lett",n:"Lettuce",s:2,c:"Produce",re:/lettuce/i,g:1},
 {id:"bp",n:"Bell peppers",s:2,c:"Produce",re:/bell pepper|peppers|onion and pepper|pepper strips/i,g:1},
 {id:"onion",n:"Onion",s:2,c:"Produce",re:/onion(?! powder)/i,no:/green onion/i,g:1},
 {id:"gon",n:"Green onion",s:1,c:"Produce",re:/green onion/i,g:1},
 {id:"cuc",n:"Cucumber",s:2,c:"Produce",re:/cucumber/i,g:1},
 {id:"tom",n:"Tomato",s:2,c:"Produce",re:/tomato/i,g:1},
 {id:"zuc",n:"Zucchini",s:2,c:"Produce",re:/zucchini/i,g:1},
 {id:"app",n:"Apples",s:2,c:"Produce",re:/\bapple(?! cider)/i,g:1},
 {id:"lime",n:"Limes",s:2,c:"Produce",re:/\blime\b/i},
 {id:"lem",n:"Lemon",s:2,c:"Produce",re:/lemon wedge/i},
 {id:"mush",n:"Mushrooms",s:2,c:"Produce",re:/mushroom/i,g:1},
 {id:"snap",n:"Sugar snap peas",s:2,c:"Produce",re:/snap peas/i,g:1},
 {id:"bok",n:"Baby bok choy",s:1,c:"Produce",re:/bok choy/i,g:1},
 {id:"car",n:"Carrots",s:2,c:"Produce",re:/carrot/i,no:/peas and carrots/i,g:1},
 {id:"gin",n:"Fresh ginger",s:1,c:"Produce",re:/ginger/i,no:/ground ginger/i},
 {id:"fpar",n:"Fresh parsley",s:2,c:"Produce",re:/parsley/i,no:/dried/i,g:1},
 {id:"cil",n:"Fresh cilantro",s:2,c:"Produce",re:/cilantro/i},
 {id:"cel",n:"Celery",s:2,c:"Produce",re:/^celery,/i},
 {id:"gar",n:"Garlic",s:2,c:"Produce",re:/garlic(?! powder)/i},
 {id:"avo",n:"Avocado",s:2,c:"Produce",re:/\bavocado(?! oil)/i,g:1},
 {id:"swp",n:"Sweet potato",s:1,c:"Produce",re:/sweet potato/i,g:1,wk:1},
 {id:"bpot",n:"Baby potatoes",s:2,c:"Produce",re:/baby potatoes/i,g:1},
 {id:"brc",n:"Broccoli",s:0,c:"Produce",re:/broccoli/i,g:1,wk:1},
 {id:"asp",n:"Asparagus",s:0,c:"Produce",re:/asparagus/i,g:1,wk:1},
 {id:"grb",n:"Green beans",s:1,c:"Produce",re:/green beans/i,g:1,wk:1},
 {id:"slaw",q:"coleslaw mix",n:"Coleslaw or shredded cabbage mix",s:2,c:"Produce",re:/cabbage slaw|coleslaw/i,g:1},
 {id:"str",n:"Strawberries",s:0,c:"Produce",re:/strawberries/i,g:1,wk:1},
 {id:"ban",n:"Bananas",s:0,c:"Produce",re:/banana/i,g:1,wk:1},
 {id:"blu",n:"Blueberries",s:2,c:"Produce",re:/blueberries/i,g:1},
 {id:"cfr",n:"Cauliflower rice",s:2,c:"Frozen, rice and tortillas",re:/cauliflower rice/i,g:1},
 {id:"fmv",n:"Frozen mixed vegetables",s:2,c:"Frozen, rice and tortillas",re:/frozen mixed veg/i,g:1},
 {id:"fpc",n:"Frozen peas and carrots",s:2,c:"Frozen, rice and tortillas",re:/peas and carrots/i,g:1},
 {id:"rice",q:"jasmine rice",n:"Rice (white or jasmine)",s:1,c:"Frozen, rice and tortillas",re:/cooked (jasmine )?rice|jasmine rice/i,wk:1},
 {id:"lct",q:"low carb tortillas",n:"Low-carb tortillas",s:2,c:"Frozen, rice and tortillas",re:/low-carb tortilla/i,wk:1},
 {id:"ctor",n:"Small corn tortillas",s:2,c:"Frozen, rice and tortillas",re:/corn tortilla/i},
 {id:"gy",q:"chobani plain nonfat greek yogurt",n:"Chobani plain nonfat Greek yogurt",s:0,c:"Dry, canned and fridge keepers",re:/greek yogurt|chobani|nonfat greek/i,g:1},
 {id:"par",q:"grated parmesan",n:"Grated Parmesan (shelf-stable)",s:2,c:"Dry, canned and fridge keepers",re:/parmesan/i},
 {id:"but",n:"Butter",s:2,c:"Dry, canned and fridge keepers",re:/\bbutter\b/i,no:/peanut butter/i},
 {id:"pb",n:"Peanut butter",s:2,c:"Dry, canned and fridge keepers",re:/peanut butter/i},
 {id:"tun",q:"canned tuna in water",n:"Canned tuna in water",s:2,c:"Dry, canned and fridge keepers",re:/canned tuna/i},
 {id:"bbn",n:"Canned black beans",s:2,c:"Dry, canned and fridge keepers",re:/black beans/i,wk:1},
 {id:"cf",n:"Plain corn flakes",s:2,c:"Dry, canned and fridge keepers",re:/corn flakes/i},
 {id:"pan",n:"Panko breadcrumbs",s:2,c:"Dry, canned and fridge keepers",re:/panko/i},
 {id:"flo",n:"Flour",s:2,c:"Dry, canned and fridge keepers",re:/\bflour\b/i},
 {id:"cs",n:"Cornstarch",s:2,c:"Dry, canned and fridge keepers",re:/cornstarch/i},
 {id:"hon",n:"Honey",s:2,c:"Sauces and condiments",re:/honey/i},
 {id:"hs",n:"Hot sauce (Frank's or Cholula)",q:"hot sauce",s:2,c:"Sauces and condiments",re:/hot sauce/i},
 {id:"chip",n:"Chipotle peppers in adobo",s:2,c:"Sauces and condiments",re:/chipotle in adobo/i},
 {id:"mar",n:"Low-sugar marinara",s:2,c:"Sauces and condiments",re:/marinara/i},
 {id:"sals",n:"Salsa",s:2,c:"Sauces and condiments",re:/salsa/i,wk:1},
 {id:"pick",n:"Pickles (bread and butter or dill)",q:"pickles",s:2,c:"Sauces and condiments",re:/pickles/i},
 {id:"mus",n:"Yellow mustard",s:2,c:"Sauces and condiments",re:/mustard/i,no:/dry mustard|dijon/i},
 {id:"dij",n:"Dijon mustard",s:2,c:"Sauces and condiments",re:/dijon/i},
 {id:"ket",n:"Ketchup",s:2,c:"Sauces and condiments",re:/ketchup/i},
 {id:"bbq",n:"BBQ sauce",s:2,c:"Sauces and condiments",re:/bbq sauce/i},
 {id:"wor",n:"Worcestershire sauce",s:2,c:"Sauces and condiments",re:/worcestershire/i},
 {id:"sri",n:"Sriracha",s:2,c:"Sauces and condiments",re:/sriracha/i},
 {id:"hoi",n:"Hoisin sauce",s:1,c:"Sauces and condiments",re:/hoisin/i},
 {id:"hor",n:"Prepared horseradish",s:2,c:"Sauces and condiments",re:/horseradish/i},
 {id:"soy",n:"Low-sodium soy sauce",s:1,c:"Sauces and condiments",re:/soy sauce/i,wk:1},
 {id:"avoil",n:"Avocado oil",s:0,c:"Oils and vinegars",re:/avocado oil/i,wk:1},
 {id:"olv",n:"Olive oil",s:0,c:"Oils and vinegars",re:/olive/i},
 {id:"seso",n:"Toasted sesame oil",s:1,c:"Oils and vinegars",re:/sesame oil/i},
 {id:"wv",n:"White vinegar",s:2,c:"Oils and vinegars",re:/white vinegar/i},
 {id:"acv",n:"Apple cider vinegar",s:2,c:"Oils and vinegars",re:/apple cider vinegar/i},
 {id:"rwv",n:"Red wine vinegar",s:2,c:"Oils and vinegars",re:/red wine vinegar/i},
 {id:"rv",n:"Rice vinegar",s:1,c:"Oils and vinegars",re:/rice vinegar/i},
 {id:"coc",n:"Unsweetened cocoa powder",s:2,c:"Baking and sweet",re:/cocoa/i},
 {id:"dch",n:"Dark chocolate chips",s:2,c:"Baking and sweet",re:/dark chocolate/i},
 {id:"van",n:"Vanilla extract",s:2,c:"Baking and sweet",re:/vanilla/i},
 {id:"swt",n:"Zero-calorie sweetener",s:2,c:"Baking and sweet",re:/sweetener/i},
 {id:"ses",n:"Sesame seeds",s:1,c:"Baking and sweet",re:/sesame seeds/i},
 {id:"cin",q:"ground cinnamon",n:"Ground cinnamon",s:2,c:"Baking and sweet",re:/cinnamon/i},
 {id:"gp",n:"Garlic powder",s:0,c:"Spices",re:/garlic powder/i},
 {id:"op",n:"Onion powder",s:0,c:"Spices",re:/onion powder/i},
 {id:"pap",n:"Paprika",s:0,c:"Spices",re:/paprika/i,no:/smoked paprika/i},
 {id:"spap",n:"Smoked paprika",s:2,c:"Spices",re:/smoked paprika/i},
 {id:"cum",n:"Ground cumin",s:0,c:"Spices",re:/cumin/i},
 {id:"chp",n:"Chili powder",s:0,c:"Spices",re:/chili powder/i,no:/chipotle chili powder/i},
 {id:"chpc",n:"Chipotle chili powder",s:2,c:"Spices",re:/chipotle chili powder/i},
 {id:"chf",q:"red pepper flakes",n:"Red pepper (chili) flakes",s:2,c:"Spices",re:/chili flakes|red pepper flakes/i},
 {id:"cay",n:"Cayenne pepper",s:2,c:"Spices",re:/cayenne/i},
 {id:"blk",q:"coarse black pepper",n:"Black pepper (coarse)",s:0,c:"Spices",re:/black pepper/i},
 {id:"salt",n:"Fine salt",s:0,c:"Spices",re:/fine salt/i},
 {id:"ore",n:"Dried oregano",s:2,c:"Spices",re:/oregano/i},
 {id:"thy",n:"Dried thyme",s:2,c:"Spices",re:/thyme/i},
 {id:"wp",n:"White pepper",s:2,c:"Spices",re:/white pepper/i},
 {id:"cels",n:"Celery salt",s:2,c:"Spices",re:/celery salt/i},
 {id:"dm",n:"Dry mustard powder",s:2,c:"Spices",re:/dry mustard/i},
 {id:"dill",n:"Dried dill weed",s:2,c:"Spices",re:/dried dill/i},
 {id:"cor",n:"Ground coriander",s:2,c:"Spices",re:/coriander/i},
 {id:"tur",n:"Turmeric",s:2,c:"Spices",re:/turmeric/i},
 {id:"cit",n:"Citric acid",s:2,c:"Spices",re:/citric acid/i},
 {id:"dlp",n:"Dried lemon peel",s:2,c:"Spices",re:/dried lemon peel/i},
 {id:"dpar",n:"Dried parsley",s:2,c:"Spices",re:/dried parsley|chives or parsley/i},
 {id:"chiv",n:"Dried chives",s:2,c:"Spices",re:/chives/i},
 {id:"bas",n:"Dried basil",s:2,c:"Spices",re:/basil/i},
 {id:"gg",n:"Ground ginger",s:2,c:"Spices",re:/ground ginger/i},
 {id:"alls",n:"Allspice",s:2,c:"Spices",re:/allspice/i},
 {id:"bay",n:"Bay leaves (whole or ground)",s:2,c:"Spices",re:/bay leaf/i},
 {id:"marj",n:"Dried marjoram",s:2,c:"Spices",re:/marjoram/i},
 {id:"nut",n:"Nutmeg",s:2,c:"Spices",re:/nutmeg/i},
 {id:"clo",n:"Ground cloves",s:2,c:"Spices",re:/ground cloves/i},
 {id:"ita",n:"Italian seasoning",s:2,c:"Spices",re:/italian seasoning/i},
 {id:"chil",n:"Dried guajillo and ancho chiles",q:"dried guajillo chiles",s:2,c:"Dry, canned and fridge keepers",re:/guajillo|ancho/i},
 {id:"brth",n:"Low-sodium beef broth",q:"low sodium beef broth",s:2,c:"Dry, canned and fridge keepers",re:/beef broth/i},
 {id:"tac",n:"Taco seasoning (or make the low-sodium blend)",q:"taco seasoning",s:2,c:"Spices",re:/taco seasoning/i}
];

/* ---- Added Dec 2026: birria tacos and three seasoning blends ---- */
DATA.trendyRecipes.push(
{
  "name": "Birria tacos (lean sirloin, crispy)",
  "tag": "Beef",
  "keeps": "Beef in its consomé: fridge 4 days, freezer 3 months in portions (thaw in the fridge). Dipped and fried tacos are best fresh; leftovers keep 2 days in the fridge and re-crisp in the air fryer at 190 C (375 F) for 4 minutes.",
  "kcal": 510,
  "p": 53,
  "f": 14,
  "c": 43,
  "per": "per serving, serves 4 (3 tacos each)",
  "time": "20 min prep, 45 min pressure cooker or 4 to 8 hours slow cooker",
  "fits": "The restaurant style crispy, cheesy, dipped taco, made with lean sirloin instead of chuck so the fat stays low. Nutrition is an estimate and includes the dip only lightly; a full cup of consomé for dipping adds about 30 kcal. Great meal prep: make the beef once, fry tacos fresh.",
  "ingredients": [
    "800 g top sirloin, trimmed of visible fat, cut in 5 cm (2 inch) chunks",
    "4 dried guajillo chiles and 2 dried ancho chiles, stems and seeds removed",
    "200 g tomatoes (about 2 Roma)",
    "100 g onion, quartered",
    "4 cloves garlic",
    "2 tbsp apple cider vinegar",
    "1 tsp ground cumin",
    "1 tsp dried oregano",
    "1/4 tsp ground cloves",
    "1 bay leaf",
    "1 tsp fine salt",
    "500 ml (2 cups) low-sodium beef broth",
    "12 small corn tortillas (3 per serving)",
    "80 g part-skim mozzarella, shredded",
    "Diced onion, fresh cilantro, lime wedges to serve",
    "Avocado oil spray"
  ],
  "steps": [
    "Toast the chiles in a dry pan for 20 to 30 seconds a side until fragrant (do not scorch or they turn bitter). Cover with hot water for 15 minutes to soften.",
    "Blend the soaked chiles with the tomatoes, onion, garlic, vinegar, cumin, oregano, cloves, salt and 1 cup of the broth until smooth.",
    "Put the sirloin in the slow cooker or pressure cooker. Pour over the sauce and the rest of the broth, add the bay leaf and stir. Cook on low 7 to 8 hours (or high 4 to 5), or pressure cook 45 minutes with a natural release, until the beef shreds easily.",
    "Remove the bay leaf and shred the beef with two forks right in the liquid. Skim the red fat from the top of the consomé into a small bowl.",
    "Heat a nonstick pan on medium. Dip a tortilla in the skimmed fat or the consomé, lay it in the pan, add 20 g mozzarella and about 140 g of the shredded beef on one half, fold, and press.",
    "Cook 1 to 2 minutes a side until crisp and browned. Spray lightly with oil if it sticks. Repeat for 12 tacos.",
    "Serve with onion, cilantro and lime, and a small cup of the warm consomé for dipping."
  ],
  "tip": "Sirloin is leaner than the usual chuck, so it dries out faster: keep the shredded beef sitting in its liquid, and do not cook it past tender. For a richer version swap in beef chuck, trimmed, and expect about 120 more kcal per serving. Wear gloves to seed the chiles."
},
{
  "name": "Zaxby's style chicken seasoning",
  "tag": "Seasonings",
  "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
  "kcal": 6,
  "p": 0,
  "f": 0,
  "c": 1,
  "per": "per 1 tsp, makes about 14 tsp",
  "time": "5 min",
  "fits": "Copycat, based on the peppery, paprika-forward style of Zaxby's chicken fingers. About 330 mg sodium per tsp (estimate), mostly from the salt.",
  "ingredients": [
    "1 tbsp paprika",
    "2 tsp garlic powder",
    "2 tsp onion powder",
    "1 tsp cayenne",
    "2 tsp coarse black pepper",
    "2 tsp fine salt",
    "1 tsp dried parsley",
    "1 tsp zero-calorie sweetener (granulated)"
  ],
  "steps": [
    "Mix everything in a small jar or bowl.",
    "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
    "For air-fried fingers: coat 500 g chicken tenderloins with 2 egg whites, toss in 2 tsp of the blend plus 40 g crushed corn flakes, spray with oil and air fry at 200 C (400 F) for 12 to 14 minutes, turning once."
  ],
  "tip": "Pair it with the Chick-fil-A style sauce or the Cane's style dipping sauce. Cut the cayenne in half for a milder blend."
},
{
  "name": "Cane's style chicken finger seasoning",
  "tag": "Seasonings",
  "keeps": "Shelf: about 6 months in an airtight jar in a cool, dark cupboard (flavour fades after that but it stays safe). Fridge and freezer: not needed. Use a dry spoon; moisture makes it clump.",
  "kcal": 5,
  "p": 0,
  "f": 0,
  "c": 1,
  "per": "per 1 tsp, makes about 17 tsp",
  "time": "5 min",
  "fits": "Copycat, based on the black-pepper-heavy flavour of Raising Cane's chicken fingers. About 490 mg sodium per tsp (estimate), mostly from the salts.",
  "ingredients": [
    "2 tbsp coarse black pepper",
    "1 tbsp garlic powder",
    "2 tsp onion powder",
    "2 tsp paprika",
    "1 tsp celery salt",
    "1 tbsp fine salt"
  ],
  "steps": [
    "Mix everything in a small jar or bowl.",
    "Seal the jar and shake well. Store airtight in a cool cupboard for up to 6 months.",
    "Season 500 g chicken tenderloins with 2 tsp of the blend, dip in 2 egg whites, coat in 40 g crushed corn flakes or panko, spray with oil and air fry at 200 C (400 F) for 12 to 14 minutes. Dip in the Cane's style sauce."
  ],
  "tip": "Use freshly cracked coarse pepper; it is most of the flavour. The blend is salty, so go lightly on any extra salt."
},
{
  "name": "Nashville hot chicken paste (oil-light)",
  "tag": "Seasonings",
  "keeps": "Paste: fridge 1 week in a sealed jar (it holds oil, so keep it cold). The dry mix without the oil keeps about 6 months in a cool, dark cupboard. Do not leave the oiled paste at room temperature.",
  "kcal": 62,
  "p": 0,
  "f": 7,
  "c": 1,
  "per": "per quarter batch (enough for about 125 g chicken)",
  "time": "5 min",
  "fits": "The wet, glossy Nashville style coating, using a small amount of oil instead of the usual cup of frying fat. The dry Nashville hot dry rub is also in this list; this one is the paste that goes on after cooking. Estimate.",
  "ingredients": [
    "1 tbsp cayenne",
    "1 tsp smoked paprika",
    "1 tsp garlic powder",
    "1 tsp coarse black pepper",
    "1/2 tsp fine salt",
    "1 tsp zero-calorie sweetener (granulated)",
    "2 tbsp avocado oil, heated until it just shimmers"
  ],
  "steps": [
    "Mix the dry spices and sweetener in a heat-proof bowl.",
    "Heat the oil until hot, then pour it over the spices and stir to a loose paste.",
    "Cook the chicken (air fryer 200 C / 400 F, 12 to 14 minutes for tenders). Brush the paste over it while still hot.",
    "Serve on a slice of low-carb tortilla or bread with pickles, the traditional way."
  ],
  "tip": "Cayenne is very hot: start with 2 tsp if you are not used to it. Wash your hands before touching your face. Dill pickles are the classic cooling side."
}
);

DATA.stretchIntro = "Training a muscle while it is stretched under load looks like a good way to grow it, though the research is promising rather than settled for every muscle. Where two lifts are about equal, pick the one that stretches the muscle more. The Substituted drop-down on each lift lists these options. Use a range of motion that is pain free and controlled.";
DATA.stretchPicks = [
  "**Hamstrings:** seated leg curl over lying; Romanian deadlift down to a deep hamstring stretch.",
  "**Biceps:** incline dumbbell curl, or a cable curl with the cable behind you, over standing curls.",
  "**Triceps:** overhead cable or dumbbell extension over pushdowns.",
  "**Lats:** full-stretch lat pulldown or straight-arm pulldown; pull-ups from a dead hang.",
  "**Chest:** incline dumbbell press and dips lowered to a deep, controlled stretch; cable fly with the arms back.",
  "**Side delts:** cable lateral raise with the cable behind or across you.",
  "**Calves:** standing raise with a 1 to 2 second pause at the bottom; seated raise for the soleus.",
  "**Quads and glutes:** deep squat, hack squat or leg press, and the Bulgarian split squat."
];

/* setMap: used by the sets-per-muscle counter (Lifts tab) and the week planner. The first row whose match
   (a regex, ignoring case) fits the exercise name wins. p = muscles that get 1 set for every set done,
   s = helper muscles that get half a set. Muscles: Chest, Back, Shoulders, Biceps, Triceps, Quads,
   Hamstrings, Glutes, Calves, Abs. Add a row if you add an exercise the counter does not know. */
DATA.setMap = [
  {"match": "pallof", "p": ["Abs"]},
  {"match": "plank|hollow|dead bug|crunch|leg raise", "p": ["Abs"]},
  {"match": "superset", "p": ["Biceps", "Triceps"]},
  {"match": "leg curl|hamstring curl", "p": ["Hamstrings"]},
  {"match": "curl", "p": ["Biceps"]},
  {"match": "triceps|pushdown|skull", "p": ["Triceps"]},
  {"match": "close-grip|chair dips|diamond", "p": ["Triceps"], "s": ["Chest", "Shoulders"]},
  {"match": "face pull|rear-delt|prone y|reverse snow", "p": ["Shoulders"], "s": ["Back"]},
  {"match": "superman", "p": ["Back"]},
  {"match": "lateral raise", "p": ["Shoulders"]},
  {"match": "pike|overhead press", "p": ["Shoulders"], "s": ["Triceps"]},
  {"match": "dips|chest press|bench|incline|push-up", "p": ["Chest"], "s": ["Triceps", "Shoulders"]},
  {"match": "pull-up|pulldown|chin|row", "p": ["Back"], "s": ["Biceps"]},
  {"match": "trap bar", "p": ["Quads", "Glutes"], "s": ["Hamstrings", "Back"]},
  {"match": "romanian|deadlift|good morning", "p": ["Hamstrings", "Glutes"], "s": ["Back"]},
  {"match": "bulgarian", "p": ["Quads", "Glutes"]},
  {"match": "hip thrust|glute bridge", "p": ["Glutes"], "s": ["Hamstrings"]},
  {"match": "leg extension", "p": ["Quads"]},
  {"match": "squat|leg press|lunge|step-up|wall sit|hack", "p": ["Quads"], "s": ["Glutes"]},
  {"match": "calf", "p": ["Calves"]}
];
DATA.setNote = "Counts hard sets per muscle: a set counts 1 for the muscle it mainly trains and half for helpers (triceps on a bench press, for example). Many volume guides use about 10 to 20 sets per muscle per week for growth. Fewer sets can still hold on to muscle while you cut, so treat the range as a guide, not a rule.";
