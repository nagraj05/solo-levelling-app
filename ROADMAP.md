# Solo Leveling: Roadmap

A habit app that treats you like a hunter. Real habits are daily quests, every 21-day challenge is a dungeon, and finishing one adds a shadow to your army for good.

Status: draft, 29 December 2026. Items marked **(proposed)** are suggestions still to be confirmed. See [Open decisions](#open-decisions).

## Principles

1. **The System is strict.** A missed day stays missed. No backfilling.
2. **Strict, but never a dead end.** There is always a next action, even after a bad week.
3. **Completing a quest takes one tap.** The game layer never slows down the habit.
4. **Progress is permanent.** Levels, stats and shadows are never taken away.
5. **Works offline.** Data lives on the phone. No account needed.

## Where the app is today

| Area | State |
|---|---|
| Create a challenge (name, icon, color, start date, target, reason) | Built |
| Quests (home) with one-tap complete and time left | Built |
| Challenge page with 21-day path, streak, complete and undo today | Built |
| Local SQLite storage | Built |
| Reminders | Notifies at each quest's set time; skipped once the quest is done; switch in Settings |
| Measurable targets | Target is saved, but you can't log an actual amount |
| Finishing a challenge | Moves to "Closed gates" with a clear grade or "Failed"; the Arise scene plays the first time the app opens after a clear |
| Level, rank, EXP, streaks and 5-week activity | Built, calculated from completed days |
| Solo Leveling look on every screen | Built |
| Shadow army | Gallery built; each shadow rises in the Arise scene. No naming yet |
| Sound and vibration, with switches in Settings | Built; sound needs the build started on 29 December |
| Settings | Sound and vibration switches, rules and ranks |

## Game design

### How the anime maps to the app

| Solo Leveling idea | In the app |
|---|---|
| The System | The app's voice and its pop-up windows |
| Daily Quest | Today's habits |
| Dungeon | A 21-day challenge |
| Boss | Day 21 |
| Penalty Zone | Penalty quest after a missed day |
| Hunter rank | Long-term level bracket, E to S |
| Shadow army | One shadow for each cleared dungeon |
| Titles | Achievements you can equip |

### EXP (proposed)

| Event | EXP |
|---|---|
| Complete a quest | 20 |
| Complete a side quest | 10 or 15 |
| Complete every quest scheduled that day | +10 (not built yet) |
| Clear a dungeon | 60 to 300, by clear grade |

- Undoing a quest removes the EXP it gave, so it can't be farmed.
- Streaks earn titles, not EXP, so one missed day doesn't slow leveling twice.

### Levels and ranks (proposed)

EXP needed to go from level `L` to the next: `50 + 10 × L`

| Rank | From level | Total EXP | Roughly, with 3 habits a day |
|---|---|---|---|
| E | 1 | 0 | Day 1 |
| D | 10 | 900 | 9 days |
| C | 20 | 2,850 | 1 month |
| B | 35 | 7,650 | 2.5 months |
| A | 50 | 14,700 | 5 months |
| S | 75 | 31,450 | 10 to 11 months |

The estimate assumes about 99 EXP a day: 70 from quests, plus three A-grade clears every 21 days. Someone with one habit takes about 2.5 times as long.

### Stats (proposed)

Each habit trains one stat, chosen when you create it. Each completed quest gives +1, and clearing a dungeon gives +5.

| Stat | Example habits |
|---|---|
| Strength (STR) | Gym, push-ups |
| Agility (AGI) | Running, stretching, sport |
| Vitality (VIT) | Sleep, water, food |
| Intelligence (INT) | Reading, study, coding |
| Perception (PER) | Meditation, journaling |

### Dungeons and clear grades (proposed)

| Days completed | Grade | EXP | Result |
|---|---|---|---|
| 21 | S | 300 | Elite shadow |
| 18 to 20 | A | 200 | Knight shadow |
| 15 to 17 | B | 120 | Soldier shadow |
| 11 to 14 | C | 60 | Soldier shadow |
| 0 to 10 | Failed | 0 | No shadow; retry offered |

After a clear you can extract the shadow, then retire the habit or enter the dungeon again.

### Penalty Zone (built)

- Missing a day opens a penalty quest the next day: a small, optional extra task.
- Finishing it **saves your streak**. The missed day still shows as missed and still counts against your clear grade.
- Ignoring it resets the streak. Nothing else is lost.
- Quests missed on the same day share one penalty task. It gives no EXP and only appears when there is a streak to save.
- Limit: one saved streak per dungeon every 7 days.
- Penalty tasks must be safe and doable. The app never suggests extreme exercise, skipping meals or losing sleep.
- **Rest mode** pauses all dungeons for illness or travel, with no penalty.

### Side quests (built)

- Once every daily quest is done, the System offers one side quest. One offer a day.
- Accepting puts it on the Quests screen until midnight. Declining is final for that day.
- The offer has a 10-second countdown bar. Letting it run out counts as declining.
- Easy to medium tasks only: no equipment, a few minutes. 40 built in, with no repeats within 20 offers.
- They give EXP but never affect streaks, and missing one costs nothing.
- History lives on Status, not in a tab of its own.

### Shadow army

- Each shadow records its habit, dates, clear grade and your original reason.
- You name it during the extraction scene.
- The army screen is a permanent gallery of what you've finished.

### Titles

| Title | How to earn it |
|---|---|
| Awakened | Complete your first quest |
| Seven Days Standing | Reach a 7-day streak |
| Dungeon Breaker | Clear your first dungeon |
| Flawless | Clear a dungeon with 21 out of 21 |
| Survivor | Finish your first penalty quest |
| Second Wind | Clear a dungeon you previously failed |
| Commander | Own 10 shadows |

## Screens

| Screen | Contents |
|---|---|
| **Awakening** (first launch) | System message, hunter name, first habit |
| **Quests** (Home) | Level, rank and EXP bar; today's quests with one-tap complete; time left today; penalty quest if there is one |
| **Dungeon** (challenge page) | 21-day path, days left to the boss, projected clear grade, your reason, log an amount |
| **Create dungeon** | Current form plus a stat choice, split into short steps |
| **Status** (replaces Stats) | Hunter card, five stats, completion rate, streak history, calendar heatmap |
| **Army** (replaces Awards) | Shadow gallery and titles |
| **Settings** | Reminders, sound, vibration, reduced motion, rest mode, export and import, delete data |

Tabs: **Quests, Status, Army, Settings**.

### System windows

Full-screen or pop-up moments, always skippable with a tap:

- Quest complete, with EXP gained
- Streak: a full-screen flame every 5 days; its color changes at 10, 20 and 30 days (built)
- Level up and rank up: full-screen page where the old number shatters into the new one (built)
- Rank up
- Dungeon cleared, then shadow extraction
- Penalty quest issued

## Visual design

**Feel:** a glowing game interface floating over darkness. Quiet most of the time, dramatic at level-ups.

### Color

All of these are in `tailwind.config.js` and `src/constants/palette.ts`.

| Token | Value | Use |
|---|---|---|
| `canvas` | `#05070D` | Background |
| `surface` | `#09121D` | Cards |
| `raised` | `#102030` | Pressed and selected |
| `line` | `#1D3247` | Borders |
| `ink` / `muted` | `#F2F8FF` / `#8DA4BB` | Text |
| `accent` | `#7C5CFC` | Main actions, shadows |
| `shadow` | `#A78BFA` | Purple text and outlines |
| `success` | `#37D67A` | Completed |
| `danger` | `#FF6262` | Missed, penalty |
| `system` | `#4CC9FF` | System windows, EXP bar |
| `gold` | `#FFB84D` | S rank, streak, flawless |

Rank colors: E gray, D green, C blue, B purple, A red, S gold. Always show the letter too, never color alone.

### Type, shape and motion

- **Type:** a condensed, technical display font for headings and numbers; the system font for body text. The font is Rajdhani, which is free to use in apps.
- **Shape:** System windows get sharp corners, a thin glowing border and corner brackets. Ordinary cards keep their rounded corners, so System moments stand out.
- **Motion:** windows open in under 300 ms; level-up lasts at most 2 seconds. Respect the phone's reduced-motion setting.
- **Vibration and sound:** light tap on completion, stronger on level-up. Both are on by default, can be switched off in Settings, and sound follows the phone's silent mode.

### Voice

Short, formal and slightly cold, but never insulting.

- "Daily quest has arrived."
- "Quest complete. +20 EXP."
- "You have leveled up."
- "A day was missed. A penalty quest has been issued."

### Animation libraries

| Library | Use it for | Status |
|---|---|---|
| **Reanimated** | Windows opening, EXP bar filling, numbers, button and list motion | Installed (4.7.1) |
| **Skia** (`@shopify/react-native-skia`) | Not needed so far. The Arise scene uses Reanimated, SVG and two smoke images | Removed |
| **Vibration** (built into React Native) | Buzz patterns in time with the animation | In use |

- Skia accepts Reanimated values directly, so both run from the same animation.
- Not using GSAP: it is built for the web. It can change plain numbers in JavaScript, but it can't animate React Native views directly.
- Keep Skia for big moments and small accents, so scrolling stays smooth and the battery lasts.

### Names and artwork

This is a personal app, so it uses the Solo Leveling name and theme. If it is ever shared or published, replace the name, characters, artwork and audio with original ones first.

## Data changes

| Change | Why |
|---|---|
| `hunter` table: name, avatar (done); equipped title (later) | Profile |
| `exp_events` table: type, amount, source, date, unique per source | Level is calculated from this log, so undo stays correct and nothing is counted twice |
| `side_quests` table: date, task, EXP, status (done) | One offer per day, and its history |
| `shadows` table: challenge, name, grade, date | Army |
| `titles` table: title, date earned | Achievements |
| `penalties` table (built): challenge, missed date, task, streak, status | Penalty quests |
| `rest_periods` table: start, end | Rest mode |
| `challenges.stat` column | Which stat a habit trains |
| Use the existing `daily_entries.value` for the real logged amount | Measurable habits |

Existing challenges must survive every upgrade. When EXP first ships, past completed days should earn it too.

## Phases

### Phase 0: Solid base

- [ ] Run the current app on a real phone and test the full flow
- [ ] Turn on database foreign keys at every launch (today only the first launch does it)
- [ ] Support step-by-step database upgrades
- [x] Treat challenges as finished after day 21
- [x] Refresh "today" when the app is reopened after midnight
- [ ] Remove leftover template files (`explore.tsx`, themed components, web badge and similar)
- [x] Rename the app from "Solo Level" to "Solo Leveling"
- [x] Add Skia, notifications and audio in one new build
- [ ] Update the outdated Expo packages
- [ ] Add tests for dates, streaks and EXP
- [ ] Replace the template README

**Done when:** a full 21-day challenge can be simulated from start to finish without errors.

### Phase 1: Daily loop

- [x] One-tap completion from Home
- [ ] Log real amounts for measurable habits
- [x] Working daily reminders, cancelled once the quest is done
- [ ] Edit and delete a challenge
- [ ] Basic Settings screen
- [x] Export and import data (backup file, from Settings or the opening)

**Done when:** you can use it every day for a week without needing another app.

### Phase 2: The System awakens

- [x] EXP, levels and ranks (calculated from completed days, so no log is needed yet)
- [ ] Stats, and choosing a stat when creating a habit
- [x] System window component and new visual style
- [x] Hunter header on Home, and the Status screen
- [x] Level-up and rank-up windows
- [x] Sound and vibration for quest, level-up, rank-up and undo
- [x] Side quests, with history on Status
- [x] Awakening onboarding: intro, name, notification permission and a 2D avatar
- [ ] 3D fighters for the avatar picker (needs models and a new Expo build)

**Done when:** completing a quest visibly moves your level, and undoing it moves it back.

### Phase 3: Dungeons and shadows

- [x] Clear grades
- [ ] Day 21 boss moment
- [x] Shadow extraction (the Arise scene) and Army screen
- [x] Penalty quests and saved streaks
- [ ] Rest mode
- [ ] Titles

**Done when:** finishing, failing and recovering each have a complete path.

### Phase 4: Polish

- [x] Calendar heatmap
- [ ] Charts
- [x] App icon and splash screen
- [ ] More shadow art
- [ ] Accessibility check: text size, contrast, screen reader, reduced motion
- [x] Home screen widgets: hunter status, daily quests and streak
- [ ] Final standalone Android build that runs without the dev server

### Later ideas

- Cloud backup and sign-in (the database already has an unused `user_id` field)
- Guilds and friends
- Health data, so steps and workouts complete quests automatically
- Dungeons of other lengths, such as 7, 30 or 66 days
- Weekly quests and seasonal events
- Public release, with original name and art, a privacy policy and a store listing

## Technical notes

- Stack: Expo SDK 58, Expo Router, NativeWind, Zustand, SQLite, React Hook Form and Zod.
- Adding or updating a native package needs a new Expo build, so group those changes. Skia, notifications and audio went in together on 29 December.
- The sound effects are generated by `scripts/generate-sounds.js`.
- Screen and logic changes don't need a new build; they load from the dev server.
- Keep game rules (EXP, ranks, grades) as plain functions in one folder, so they are easy to test and rebalance.

## Decisions made

- **Missed day:** a penalty quest the next day saves the streak. The day still shows as missed.
- **Name and audience:** Solo Leveling, for personal use.
- **Animation:** Reanimated, not GSAP. Skia was removed for now because nothing used it and Expo builds were failing. The "Arise" scene works without it.
- **Color:** icy blue (`system`, `#4CC9FF`) for System windows and the EXP bar; purple (`accent`, `#7C5CFC`) for shadows and buttons.

## Open decisions

| # | Question | Current proposal |
|---|---|---|
| 1 | Is 21 days fixed? | Yes for now; other lengths later |
| 2 | Is there a limit on active dungeons? | Up to 5, to keep it realistic |
| 3 | Should shadows do anything? | Collection only at first |
