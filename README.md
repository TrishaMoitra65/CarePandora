# Care Pandora — React Native CLI app

Client app for the Care Pandora health-membership backend (37-API document).
React Native 0.88 (bare / CLI, no Expo) · JavaScript (JSX) · React Navigation 7.

## Prerequisites
Node >= 22.11, JDK 17+, Android Studio (SDK + emulator), and for iOS: Xcode, CocoaPods (`bundle install`).
Follow https://reactnative.dev/docs/set-up-your-development-environment

## Run it
```bash
npm install
cp .env.example .env          # optional: change API URL / flags

npm start                     # Metro bundler (keep running)
npm run android               # second terminal: build + install on emulator/device

# iOS (macOS only)
bundle install                # once
npm run pods                  # = cd ios && bundle exec pod install
npm run ios
```
After editing `.env`: `npm start -- --reset-cache`.

* `npm test` – unit tests · `npm run lint` · `npm run e2e` / `npm run smoke` – API checks (see `scripts/`).
* Release APK: `cd android && ./gradlew assembleRelease` (replace the debug keystore in `android/app/build.gradle` first).

## What changed from the Expo version
| Expo | Now |
|---|---|
| `expo-router` (`src/app/**`) | React Navigation: `src/navigation/` (root stack + bottom tabs), screens in `src/screens/` |
| `Stack.Protected` guards | Conditional screens in `RootNavigator` by sign-in state |
| `@expo/vector-icons` | `@react-native-vector-icons/ionicons` (font linked via `Info.plist` / autolinking) |
| `expo-linear-gradient` | `react-native-linear-gradient` |
| `expo-image-picker` | `react-native-image-picker` |
| `expo-status-bar` | `StatusBar` from react-native |
| `EXPO_PUBLIC_*` env vars | `.env` via `react-native-dotenv` (names without the prefix) |
| `app.json` icons / permissions | `android/` + `ios/` folders (launcher icons, photo permission, bundle id `com.example.carepandora`) |

Route names: `Login, Otp, Register, ForgotPassword` (signed out) and `MainTabs (Home, Plans, Members, Providers, Profile), Notifications, Transactions, MyPlan, EditProfile, Search, PlanDetail, AddMember, MemberDetail` (signed in).

The API layer (`src/api`), theme, hooks, context and components are unchanged.
