# CoffeeNotes Storage and Authentication Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Persist Notes with MMKV and gate the existing CoffeeNotes navigation behind a DummyJSON login whose access token survives app restarts in Keychain.

**Architecture:** Keep storage access behind `src/handler/Storage` and `src/handler/Token`. `AuthContext` owns the asynchronous Keychain bootstrap and exposes `signIn`/`signOut`; `RootStack` renders either a loading view, Login, or the existing Drawer stack from that state. `useNotes` remains the only Notes feature file that changes.

**Tech Stack:** React Native 0.88.1, TypeScript, React Navigation 7, Axios, `react-native-mmkv` 4, `react-native-nitro-modules`, `react-native-keychain`, Jest.

## Global Constraints

- Only `src/handler/Storage/index.ts` imports `react-native-mmkv`.
- Only `src/handler/Token/index.ts` imports `react-native-keychain`.
- Only `src/services/Api/index.ts` imports Axios.
- Store notes as `JSON.stringify` text in MMKV; never store the token in MMKV.
- Store the token as the Keychain password; never log or render it.
- Route names and storage keys are constants in `StaticVariables.ts`.
- Login and logout change the rendered navigation tree through context; they do not navigate or reset.
- Preserve existing Notes, Drawer, Tabs, Home, menus, and recipe behavior.

## Review Focus

- Empty username/password: submit is blocked and the corresponding field shows a validation message.
- Duplicate login taps: the button is disabled and a spinner is shown while the request is pending.
- DummyJSON 400: show exactly `Wrong username or password`.
- Network/timeout failure: show a friendly error without crashing or exposing the token/password.
- Keychain bootstrap failure or no credential: finish loading and show Login.
- Logout: clear Keychain, render Login, and remove the authenticated navigation tree so Android Back cannot re-enter it.

## Files

- Modify `package.json`, `package-lock.json`, and `yarn.lock` for the three native dependencies.
- Modify `src/preference/StaticVariables.ts` with the Login route and notes storage key.
- Create `src/handler/Storage/index.ts` with one `createMMKV()` instance.
- Create `src/handler/Token/index.ts` with `saveToken`, `getToken`, and `clearToken`.
- Modify `src/services/Api/index.ts` and `types.ts` with `loginUser` and `LoginResponse`.
- Create `src/services/Context/AuthContext.tsx` for token state and Keychain bootstrap.
- Modify `src/services/Navigation/index.tsx`, `RootStack.tsx`, and `types.ts` for conditional auth navigation.
- Create `src/modules/Login/index.tsx` and `style.ts`.
- Modify `src/modules/Notes/hooks/useNotes.ts` for MMKV load/save.
- Modify `src/modules/Profile/index.tsx` and `style.ts` for logout.
- Modify/add focused tests for storage, API login, auth behavior, Notes persistence, and route constants where the existing Jest setup supports them.

## Implementation Order

1. Install dependencies and confirm native package metadata is updated.
2. Add storage/token boundaries and constants.
3. Add the login API contract and auth context.
4. Add Login UI and friendly validation/error handling.
5. Switch RootStack between loading, Login, and the existing Drawer app.
6. Persist Notes in `useNotes` and add logout to Profile.
7. Run TypeScript, Jest, lint, and `git diff --check`; rebuild Android because all three dependencies contain native code.

## Verification

- `npx tsc --noEmit`
- `npm test -- --runInBand`
- `npm run lint`
- `git diff --check`
- `rg "from ['\"]react-native-mmkv|from ['\"]react-native-keychain|from ['\"]axios" src`
- Manual Android checks: empty validation, invalid credentials, airplane mode, successful login, cold restart, notes persistence, and logout cold restart.
