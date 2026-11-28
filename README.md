# Care Pandora

A mobile app for the Care Pandora health-membership service. Members can register, choose a health plan, add family members to it, find nearby doctors and medical services, and manage their profile and notifications.

Built with **React Native 0.88 (CLI)**, **JavaScript (JSX)** and **React Navigation 7**. It talks to the Care Pandora REST API (37 endpoints).

---

## Features

| Area | What you can do | API numbers |
|---|---|---|
| Sign-up / sign-in | Register, log in with OTP verification, reset a forgotten password | 1, 2, 3, 4, 5, 8, 9 |
| Home | Banner slider, service categories, plan highlights, customer-care number, notification badge | 6, 10, 32, 33 |
| Plans | Browse plans, pick 6 or 12 months, subscribe, check if you can switch plans | 6, 11, 20 |
| My plan | See your purchases and the members covered by each | 13, 14 |
| Members | Add, edit, deactivate, deactivate all, re-activate, upload an ID card | 12, 15, 16, 17, 19, 21, 22 |
| Find care | Doctors, medical shops, nursing homes, diagnostic centres, filters, tap to call | 18, 23 |
| Search | Debounced global search | 24 |
| Profile | View and edit profile, change photo, transaction history, log out | 25, 26, 27, 28, 31 |
| Notifications | Paged list, mark as read, delete, undo | 34, 35, 36, 37 |

Not used on purpose: API **7** (`choose_duration_price`, the server returns an SQL error and `get_plan` already has both prices) and APIs **29/30** (Cashfree payment, postponed; wrappers exist in `src/api/endpoints.js`).

---

## Tech stack

- React Native 0.88, React 19
- React Navigation 7 (native stack + bottom tabs)
- `@react-native-async-storage/async-storage` for the saved session
- `react-native-image-picker` for profile, member and ID-card photos
- `react-native-linear-gradient` and `@react-native-vector-icons/ionicons` for the UI
- `react-native-dotenv` for configuration from a `.env` file

---

## Getting started

### 1. Prerequisites

- **Node.js 22.11 or newer**
- **JDK 17 or newer**
- **Android Studio** with an Android SDK and an emulator (or a physical device with USB debugging)
- **iOS only (macOS):** Xcode and CocoaPods (`bundle install` installs the right version)

Follow the official environment guide for your OS: https://reactnative.dev/docs/set-up-your-development-environment

### 2. Install

```bash
git clone https://github.com/TrishaMoitra65/CarePandora.git
cd CarePandora
npm install
cp .env.example .env        # optional: change the API URL or flags
```

### 3. Run on Android

```bash
npm start                   # terminal 1: Metro bundler (leave it running)
npm run android             # terminal 2: build and install on the emulator/device
```

### 4. Run on iOS (macOS only)

```bash
bundle install              # once
npm run pods                # installs CocoaPods dependencies
npm run ios
```

> Use a real emulator or phone for testing. The API sends no CORS headers, which only affects browsers, not native apps.

---

## Configuration

Settings live in `.env` (copy it from `.env.example`). If a value is missing, the defaults in `src/config.js` are used.

| Variable | Purpose | Default |
|---|---|---|
| `API_BASE_URL` | REST API base URL (ends with `/api`) | demo server |
| `FILES_BASE_URL` | Root URL for uploaded images | demo server |
| `API_KEY` | Sent as the `Keydata` header on every request | from the API document |
| `ENABLE_DEMO_PAYMENT` | `true`: Subscribe saves the plan with a clearly marked DEMO payment | `true` |
| `SHOW_DEMO_OTP` | `true`: show the OTP on the verify screen (the test server sends no SMS) | `true` |

After changing `.env`, restart Metro with a clean cache:

```bash
npm start -- --reset-cache
```

Set `SHOW_DEMO_OTP=false` and `ENABLE_DEMO_PAYMENT=false` for any real deployment.

---

## Scripts

| Command | Description |
|---|---|
| `npm start` | Start the Metro bundler |
| `npm run android` | Build and run on Android |
| `npm run ios` | Build and run on iOS |
| `npm run pods` | Install iOS CocoaPods dependencies |
| `npm test` | Run unit tests |
| `npm run lint` | Run ESLint |
| `npm run smoke` | Read-only check of the live API through the app's own client (creates no data) |
| `npm run e2e` | Signed-in flow check with a test account (`TEST_PHONE`, `TEST_PASSWORD`) |

Behind a proxy, run the API scripts as `NODE_USE_ENV_PROXY=1 npm run smoke`.

---

## Project structure

```
App.jsx                     App root: providers + navigation container
index.js                    Entry point
src/
  api/                      client.js (fetch wrapper), endpoints.js (one function per API), types.js
  components/               Shared UI: forms, pickers, cards, animations
  context/                  AuthContext (signed-in user), ToastContext
  hooks/                    useApi, useSubscription
  lib/                      format, validation, storage, dialog, phone helpers
  navigation/               RootNavigator (auth / app switch), MainTabs
  screens/
    auth/                   Login, Otp, Register, ForgotPassword
    tabs/                   Home, Plans, Members, Providers, Profile
    member/ plan/           Member and plan detail screens
    ...                     Notifications, Transactions, MyPlan, EditProfile, Search
  config.js                 Environment settings
  theme.js                  Colors, spacing, shadows, typography
android/  ios/              Native projects
scripts/                    smoke.js, e2e.js
```

### Navigation

- **Signed out:** `Login`, `Otp`, `Register`, `ForgotPassword`
- **Signed in:** `MainTabs` (`Home`, `Plans`, `Members`, `Providers`, `Profile`), plus `Notifications`, `Transactions`, `MyPlan`, `EditProfile`, `Search`, `PlanDetail`, `AddMember`, `MemberDetail`

`RootNavigator` shows one set or the other depending on whether a user is saved. Signing in or out switches automatically; there are no manual redirects.

---

## Building a release

**Android APK**

```bash
cd android
./gradlew assembleRelease
```

The output is in `android/app/build/outputs/apk/release/`. Before publishing, replace the debug keystore in `android/app/build.gradle` with your own release keystore.

**iOS:** open `ios/CarePandora.xcworkspace` in Xcode, set your signing team, and use *Product → Archive*.

---

## Good to know

- **OTP:** the test server sends no SMS. It returns the OTP inside the login and forgot-password replies, so the app shows it on the verify screen while `SHOW_DEMO_OTP` is on.
- **Plan length:** `plan_duration` is counted in **days** (180 = 6 months, 365 = 12 months).
- **Security:** the app never stores the password or OTP that the server echoes back in user objects.
- **Requests:** every request carries `Keydata: <key>`. Replies look like `{ status: "success" | "failed", data }`.
- **Cities:** `getcity` needs the state **name**, not its id.
- **Push notifications:** the login `player_id` is a random per-install id until real push notifications are added.
- **Backend note:** the API returns sensitive provider fields (OTP, Aadhaar, PAN) and does not check who is asking (any `user_id` works). The app never displays them; this is worth reporting to the backend team.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Changes to `.env` have no effect | Restart Metro: `npm start -- --reset-cache` |
| Android build fails after pulling changes | `cd android && ./gradlew clean`, then run again |
| Icons show as `?` or empty boxes | Rebuild the app (fonts are bundled at build time), and on iOS re-run `npm run pods` |
| Metro port already in use | Stop the other Metro process, or run `npm start -- --port 8082` |
| Device can't reach Metro | For a USB device run `adb reverse tcp:8081 tcp:8081` |

---

## License

See the [LICENSE](LICENSE) file.
