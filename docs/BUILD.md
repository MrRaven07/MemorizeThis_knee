# Building and running MemorizeThis

Everything needed to run the app in a browser, build the Android app (debug and release), and add a game.

- [1. What you need](#1-what-you-need)
- [2. Web](#2-web)
- [3. Android: one-time setup](#3-android-one-time-setup)
- [4. Android: debug build](#4-android-debug-build)
- [5. Android: release build](#5-android-release-build)
- [6. App icon](#6-app-icon)
- [7. Adding a game](#7-adding-a-game)
- [8. Troubleshooting](#8-troubleshooting)
- [Command reference](#command-reference)

---

## 1. What you need

| For | Tool | Version | Notes |
|-----|------|---------|-------|
| Everything | [Node.js](https://nodejs.org/) + npm | 22.18+ or 24.12+ | `node -v` to check |
| Android | JDK | **21** | Gradle 8.14.3 (used by the project) doesn't run on newer Java. See [3.2](#32-java-21-for-gradle) |
| Android | Android SDK | platform **36**, build-tools **36.0.0**, platform-tools | Comes with Android Studio, or use the command-line tools |
| Android, optional | Android Studio | any recent | Easiest way to get the SDK and an emulator |
| Android, optional | `adb` | from platform-tools | Installs APKs on a phone or emulator |
| Icons, optional | `rsvg-convert`, ImageMagick (`magick`), bash 4+ | — | Only to regenerate the app icon |

You don't install Gradle: the project brings its own wrapper (`android/gradlew`).

## 2. Web

```bash
git clone https://github.com/MrRaven07/MemorizeThis_knee.git
cd MemorizeThis_knee
npm install
npm run dev            # open the printed URL (http://localhost:5173)
```

The dev server reloads on every save. Vue DevTools is built in: open the URL, then press Alt+Shift+D, or use the floating button.

### Checks

| Command | What it does |
|---------|--------------|
| `npx vitest run` | Runs all tests once |
| `npm run test:unit` | Tests in watch mode (re-run on save) |
| `npm run type-check` | Strict TypeScript check (`vue-tsc`) |
| `npm run lint` | oxlint + ESLint, **auto-fixes** what it can |
| `npm run format` | Prettier on `src/` |

A change is ready when all of these pass:

```bash
npx vitest run && npm run type-check && npm run lint && npm run build
```

### Production build

```bash
npm run build          # type-check + build into dist/
npm run preview        # serve dist/ locally to try the real build
```

`dist/` is a fully static site. Vite's `base: './'` and hash routing (`#/play/maze`) let it run from any folder or host: GitHub Pages, Netlify, any web server, or a plain file share. Copy the contents of `dist/` and you're done. No server rewrites are needed.

Progress is saved in the browser's local storage, so it's separate per browser and per device. To move it, use **Settings → Export / Import**.

## 3. Android: one-time setup

The Android app is the same web build wrapped by [Capacitor](https://capacitorjs.com/) (config in `capacitor.config.ts`, native project in `android/`).

### 3.1 Android SDK

**With Android Studio:** install it, open *SDK Manager*, and tick *Android 16 (API 36)* and *Android SDK Build-Tools 36.0.0*. The SDK usually ends up in `~/Android/Sdk` (Linux), `~/Library/Android/sdk` (macOS) or `%LOCALAPPDATA%\Android\Sdk` (Windows).

**Without Android Studio:** download the *command-line tools only* zip from the [Android Studio download page](https://developer.android.com/studio#command-line-tools-only) and unpack it to `$ANDROID_HOME/cmdline-tools/latest/`. Then:

```bash
export ANDROID_HOME=$HOME/Android/Sdk
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

Then tell Gradle where the SDK is. `android/local.properties` is git-ignored, and each machine needs its own:

```bash
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
```

Optionally, add `$ANDROID_HOME/platform-tools` to your `PATH` so `adb` works anywhere.

### 3.2 Java 21 for Gradle

Gradle needs JDK 21. Android Studio ships one ("JetBrains Runtime"), and Temurin or OpenJDK 21 work too. If `java -version` already says 21, skip this step. Otherwise pick **one** of these:

```bash
# a) per shell / per command
export JAVA_HOME=/path/to/jdk-21

# b) permanently, for Gradle only. Your system java stays as it is.
#    Add to ~/.gradle/gradle.properties:
org.gradle.java.home=/path/to/jdk-21
```

## 4. Android: debug build

```bash
npm run android:build
```

This runs three steps: `npm run build` (web) → `cap sync android` (copies `dist/` into the native project) → `./gradlew assembleDebug`. Output:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

The debug APK is signed with Android's automatic debug key. It installs anywhere but can't be published.

### Install and run

**Phone over USB:** turn on *Developer options → USB debugging*, plug it in, accept the prompt on the phone, then:

```bash
adb devices                                                   # your phone must be listed
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

`-r` replaces an installed copy and keeps its data.

**Emulator:** create one in Android Studio (*Device Manager*), start it, then run the same `adb install` command. Or open the native project and press ▶ Run:

```bash
npx cap open android
```

**Waydroid (Linux):** `waydroid session start`, then `waydroid app install android/app/build/outputs/apk/debug/app-debug.apk`.

### After changing web code

The APK holds a copy of `dist/`. After any change in `src/`, rebuild with `npm run android:build`, or run `npm run android:sync` if you then build or run from Android Studio. Otherwise the app still shows the old code.

### Debugging on the device

- **Inspect the WebView:** debug builds allow WebView debugging. With the device connected, open `chrome://inspect/#devices` in Chrome or Chromium on your computer and click *inspect* under the app. You get the full DevTools: console, elements, network, and local storage.
- **Native logs:** `adb logcat | grep -iE "capacitor|chromium|memorizethis"`.
- **Live reload (optional):** with the phone on the same Wi-Fi as your computer, `npx cap run android --live-reload --host <your-computer-ip> --port 5173` loads the app from the dev server, so it reloads on save. Run `npm run android:sync` before a normal build afterwards, so the APK goes back to the bundled files.

## 5. Android: release build

A release build is what you share or upload to Google Play. It must be signed with **your** key, and every later update must be signed with the **same** key.

### 5.1 Create the signing key (once)

```bash
mkdir -p ~/keys
keytool -genkeypair -v -keystore ~/keys/memorizethis.jks -alias memorizethis \
        -keyalg RSA -keysize 2048 -validity 10000
```

> **Back up the `.jks` file and both passwords** (a password manager plus an offline copy). If you lose them, you can never update the installed app again. Never commit them: keep the key **outside** the repository.

### 5.2 Point the build at the key

```bash
cp android/keystore.properties.example android/keystore.properties   # git-ignored
```

Fill it in:

```properties
storeFile=/absolute/path/to/memorizethis.jks
storePassword=...
keyAlias=memorizethis
keyPassword=...
```

`android/app/build.gradle` signs the release only when all four values are present. A missing or incomplete file never breaks a build: the release just comes out unsigned.

### 5.3 Bump the version

In `android/app/build.gradle`:

```gradle
versionCode 2        // an integer; must go up with every release you hand out
versionName "1.1"    // what users see
```

Android refuses to install an update whose `versionCode` isn't higher than the installed one. Keeping `versionName` in step with `version` in `package.json` makes releases easy to follow.

### 5.4 Build

```bash
npm run android:release
```

| Output | Use |
|--------|-----|
| `android/app/build/outputs/apk/release/app-release.apk` | Install directly or share (sideload) |
| `android/app/build/outputs/bundle/release/app-release.aab` | Upload to Google Play |

Without a complete `keystore.properties` you get `app-release-unsigned.apk` instead, and the `.aab` is unsigned too. Android won't install those until they're signed.

### 5.5 Check the signature

```bash
$ANDROID_HOME/build-tools/36.0.0/apksigner verify --print-certs \
  android/app/build/outputs/apk/release/app-release.apk
```

It should print your certificate, with the name you gave to `keytool`.

**Signing an unsigned APK by hand** (if you built before setting up `keystore.properties`):

```bash
BT=$ANDROID_HOME/build-tools/36.0.0
$BT/zipalign -p -f 4 app-release-unsigned.apk app-release-aligned.apk
$BT/apksigner sign --ks ~/keys/memorizethis.jks --out app-release.apk app-release-aligned.apk
```

### 5.6 Installing over a debug build

A debug build and a release build are signed with different keys, so Android won't update one with the other. Uninstall first (`adb uninstall io.github.mrraven07.memorizethis`). **That deletes the app's saved progress**, so export it first in *Settings*.

## 6. App icon

The icon source is `assets/icon/foreground.svg`. After changing it, regenerate every Android icon and splash size:

```bash
scripts/make-icons.sh          # needs rsvg-convert and ImageMagick
npm run android:build
```

## 7. Adding a game

Games plug themselves in. There's no list to edit.

```bash
npm run new:game -- word-list "Word List"
```

This creates `src/games/word-list/` with a small working game: `index.ts`, `logic.ts`, `logic.test.ts` and `WordListGame.vue`. It shows up last on the home menu, and its tests and the shared smoke test already pass. Then replace the starter game with yours.

- **The full checklist:** `.claude/skills/add-minigame/SKILL.md`
- **The rules:** `CLAUDE.md`
- **A complete example:** `src/games/long-number/`

How it works: `src/games/registry.ts` collects every `src/games/<id>/index.ts` that does `export default defineGame({ ... })`, and sorts the games by their `order` field (the menu position, in steps of 10). To move a game in the menu, change its `order`.

## 8. Troubleshooting

| Symptom | Fix |
|---------|-----|
| `SDK location not found` | `android/local.properties` is missing. Each clone and each git worktree needs its own (see [3.1](#31-android-sdk)). |
| `Unsupported class file major version` / Gradle won't start | Gradle is running on a Java newer than 21. Set `JAVA_HOME` or `org.gradle.java.home` ([3.2](#32-java-21-for-gradle)). |
| The app on the phone shows old code | Run `npm run android:build` (or `android:sync`) again. The APK bundles a copy of `dist/`. |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | The installed app was signed with a different key (debug vs release). See [5.6](#56-installing-over-a-debug-build). |
| `INSTALL_FAILED_VERSION_DOWNGRADE` | Raise `versionCode` ([5.3](#53-bump-the-version)). |
| `adb devices` lists nothing / `unauthorized` | Turn on USB debugging, accept the prompt on the phone, try another cable or USB mode (file transfer). |
| Release APK is `-unsigned` | `android/keystore.properties` is missing or incomplete ([5.2](#52-point-the-build-at-the-key)). |
| In a git worktree, `cap sync` changed `android/capacitor.settings.gradle` | That happens when `node_modules` is a symlink. Don't commit that change: `git restore android/capacitor.settings.gradle`. |
| `npm run lint` changed files | It auto-fixes. Review the diff and commit it. |

## Command reference

| Command | Does |
|---------|------|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server with hot reload |
| `npx vitest run` / `npm run test:unit` | Tests once / in watch mode |
| `npm run type-check` | TypeScript check |
| `npm run lint` | Lint + auto-fix |
| `npm run format` | Prettier |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm run new:game -- <id> "<Name>"` | Scaffold a new game |
| `npm run android:sync` | Web build + copy into `android/` |
| `npm run android:build` | Debug APK |
| `npm run android:release` | Release APK + AAB |
| `npx cap open android` | Open the native project in Android Studio |
| `scripts/make-icons.sh` | Regenerate app icons |
