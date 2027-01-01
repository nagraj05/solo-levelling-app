<div align="center">

```
               ███████╗ ██████╗ ██╗      ██████╗
               ██╔════╝██╔═══██╗██║     ██╔═══██╗
               ███████╗██║   ██║██║     ██║   ██║
               ╚════██║██║   ██║██║     ██║   ██║
               ███████║╚██████╔╝███████╗╚██████╔╝
               ╚══════╝ ╚═════╝ ╚══════╝ ╚═════╝
██╗     ███████╗██╗   ██╗███████╗██╗     ██╗███╗   ██╗ ██████╗
██║     ██╔════╝██║   ██║██╔════╝██║     ██║████╗  ██║██╔════╝
██║     █████╗  ██║   ██║█████╗  ██║     ██║██╔██╗ ██║██║  ███╗
██║     ██╔══╝  ╚██╗ ██╔╝██╔══╝  ██║     ██║██║╚██╗██║██║   ██║
███████╗███████╗ ╚████╔╝ ███████╗███████╗██║██║ ╚████║╚██████╔╝
╚══════╝╚══════╝  ╚═══╝  ╚══════╝╚══════╝╚═╝╚═╝  ╚═══╝ ╚═════╝
```

**Your habits are daily quests. Level up for real.**  
A habit app for Android that runs your day like the System from Solo Leveling.

![Expo](https://img.shields.io/badge/Expo_SDK-58-05070D?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-4CC9FF?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Reanimated](https://img.shields.io/badge/Reanimated-4.7-7C5CFC?style=flat-square)
![SQLite](https://img.shields.io/badge/SQLite-on_device-003B57?style=flat-square&logo=sqlite&logoColor=white)

</div>

---

## ✦ What is Solo Leveling?

Pick a habit and commit to it for 21 days. Each habit becomes a dungeon, each day a quest, and every quest you finish earns EXP toward your hunter level and rank.

It works offline and needs no account; only checking for updates uses the internet. Your progress stays on your phone, and you can save it to a file and restore it on another one.

---

## ✦ Features

| | |
|---|---|
| ⚔️ **Daily quests** | Complete a habit with one tap before midnight |
| 🌀 **21-day dungeons** | Finish at least 11 days to clear one, graded C to S |
| 📈 **Levels and ranks** | One hunter level across all quests, from E-rank to S-rank |
| ✨ **Side quests** | Finish every quest and get a small bonus offer, with a timer to accept it |
| 🩸 **Penalty quests** | Miss a day, then clear a penalty the next day to save your streak |
| 🔥 **Celebrations** | Full-screen level-up and rank-up pages, plus a flame every 5 days of a streak |
| 👤 **Shadow army** | Clear a dungeon, say "Arise", and its shadow joins you |
| 🔔 **Reminders** | A daily notification at each quest's time, in the System's voice, skipped once it's done |
| 📱 **Widgets** | Hunter status, daily quests and streak on your home screen (Android) |
| 💾 **Backup** | Save everything to one file and restore it on any phone |
| ⬆️ **Updates** | Check GitHub for a new version from Settings |

---

## ✦ How Leveling Works

| Action | EXP |
|---|---|
| Complete a daily quest | 20 |
| Complete a side quest | 10 or 15 |
| Clear a dungeon | 60 to 300, by grade |

| Days completed | Grade | Bonus EXP |
|---|---|---|
| 21 | S | 300 |
| 18 to 20 | A | 200 |
| 15 to 17 | B | 120 |
| 11 to 14 | C | 60 |
| 10 or fewer | Failed | None |

| Rank | E | D | C | B | A | S |
|---|---|---|---|---|---|---|
| **From level** | 1 | 10 | 20 | 35 | 50 | 75 |

- Going from level `L` to the next costs `50 + 10 × L` EXP.
- Missing a day never takes EXP away. Undoing a quest does.
- A penalty quest can save each quest's streak once every 7 days. The missed day still shows as missed.

The rules live in [`src/lib/system.ts`](src/lib/system.ts).

---

## ✦ Install

1. Download the APK from the [latest release](https://github.com/nagraj05/solo-levelling-app/releases/latest) on your phone.
2. Open it and allow installs from your browser when Android asks.
3. On Android 14 or newer, allow the app under **Alarms & reminders** in your phone's settings, so reminders arrive on time.

The APK needs a 64-bit (arm64) phone.

---

## ✦ Tech Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Language | TypeScript |
| Navigation | Expo Router |
| Storage | expo-sqlite |
| State | Zustand |
| Styling | NativeWind |
| Animation | Reanimated, react-native-svg |
| Forms | React Hook Form, Zod |
| Sound and alerts | expo-audio, expo-notifications |
| Widgets | react-native-android-widget |
| Builds | EAS Build |

---

## ✦ Requirements

- [Bun](https://bun.sh)
- [Node.js](https://nodejs.org)
- A free [Expo account](https://expo.dev/signup), to build in the cloud
- An Android phone with USB debugging on, and [adb](https://developer.android.com/tools/adb)

---

## ✦ Getting Started

```bash
# 1. Clone the project
git clone https://github.com/nagraj05/solo-levelling-app.git
cd solo-levelling-app

# 2. Install the exact package versions
bun install --frozen-lockfile

# 3. Build the development app on Expo, then install it on your phone
npx eas-cli@latest build --platform android --profile development

# 4. Let the phone reach the dev server over USB
adb reverse tcp:8081 tcp:8081

# 5. Start the dev server and open the app
bunx expo start --dev-client
```

Building from your own fork? Change `owner`, `extra.eas.projectId` and `android.package` in `app.json` first.

Before committing, run:

```bash
bunx tsc --noEmit
bunx expo lint
```

---

## ✦ Project Structure

```
solo-levelling-app/
├── assets/
│   ├── images/              <- app icon, splash and notification icon
│   └── sounds/              <- generated sound effects
├── scripts/
│   └── generate-sounds.js   <- makes every sound in assets/sounds
├── src/
│   ├── app/                 <- screens (Expo Router)
│   │   ├── (tabs)/          <- Quests, Status, Army, Settings
│   │   ├── awakening.tsx    <- first-launch intro, name and avatar
│   │   ├── create.tsx       <- new quest in three steps
│   │   └── challenge/       <- one dungeon's 21-day path
│   ├── components/          <- System windows, cards and animations
│   ├── constants/           <- colors and theme
│   ├── db/                  <- SQLite tables, migrations and backup
│   ├── hooks/               <- quest completion, backup, animation helpers
│   ├── lib/                 <- game rules, quest lists, reminders, dates
│   ├── store/               <- Zustand stores
│   └── types/               <- shared types
├── app.json                 <- app config
├── eas.json                 <- build profiles
└── ROADMAP.md               <- design notes and what comes next
```

---

## ✦ Make It Yours

| Change | Where |
|---|---|
| Side quests | [`src/lib/side-quests.ts`](src/lib/side-quests.ts) |
| Penalty tasks | [`src/lib/penalties.ts`](src/lib/penalties.ts) |
| EXP, ranks and grades | [`src/lib/system.ts`](src/lib/system.ts) |
| Colors | [`src/constants/palette.ts`](src/constants/palette.ts) |
| Sounds | Edit [`scripts/generate-sounds.js`](scripts/generate-sounds.js), then run `node scripts/generate-sounds.js` |

---

## ✦ Deployment

Push a version tag to publish a release:

```bash
git tag v1.0.1
git push origin v1.0.1
```

[`release.yml`](.github/workflows/release.yml) then builds the APK on Expo, sets the app version from the tag, and publishes a [GitHub release](https://github.com/nagraj05/solo-levelling-app/releases) with the APK attached.

It needs one repository secret, `EXPO_TOKEN`: an [Expo access token](https://expo.dev/settings/access-tokens).

To build an APK without releasing it:

```bash
npx eas-cli@latest build --platform android --profile preview
```

---

<div align="center">

*Personal fan project. Not affiliated with or endorsed by the owners of Solo Leveling.*

**The System has chosen you. Arise.**

</div>
