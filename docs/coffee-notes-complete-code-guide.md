# CoffeeNotes: Complete Code and App Working Guide

This document explains the current CoffeeNotes project from the first native boot step through each screen, user action, state change, test, and platform configuration file.

The project is a React Native 0.88.1 application written mainly in TypeScript. It contains four screens:

1. Home
2. Notes
3. Coffee Menu
4. Drink Detail

Notes are held in React memory only. The coffee menu is also local, fixed data. There is no API, database, authentication system, or persistent storage in the current implementation.

## 1. Technology and architecture

The app has three layers:

```text
Native Android/iOS shell
        |
        v
index.js -> App.tsx -> NavigationContainer -> RootStack
                                      |
              +-----------------------+-----------------------+
              |                       |                       |
            Home                    Notes             CoffeeMenu
                                                              |
                                                              v
                                                        DrinkDetail
```

- The native shell starts React Native and loads the JavaScript bundle.
- `index.js` registers the JavaScript root component with React Native.
- `App.tsx` adds safe-area and status-bar support, then renders navigation.
- The navigation service owns screen registration and route typing.
- Each screen module owns its UI and screen-specific behavior.
- Shared drink data lives outside the screens so Coffee Menu and Drink Detail use one source of truth.
- The Notes screen uses a custom hook for note state and small components for the form, search field, and note rows.

## 2. Complete user workflow

### App startup

1. Android launches `MainActivity`; iOS launches the React Native scene through `SceneDelegate`.
2. The native code starts the React Native runtime with the module name `CoffeeNotes`.
3. `index.js` calls `AppRegistry.registerComponent('CoffeeNotes', () => App)`.
4. `App.tsx` renders `SafeAreaProvider`, `StatusBar`, and `Navigation`.
5. `Navigation` creates a `NavigationContainer` around `RootStack`.
6. `RootStack` selects `Home` as the initial route.

### Home to Coffee Menu

The user presses **Coffee menu**. `Home` calls `navigation.navigate` with `PAGE_COFFEE_MENU`. The stack displays `CoffeeMenu`, which renders the four objects from `drinks.ts` in a `FlatList`.

### Coffee Menu to Drink Detail

The user presses a `DrinkRow`. The row does not navigate itself; it calls the callback supplied by `CoffeeMenu`. Coffee Menu sends only the selected id:

```ts
navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, { drinkId: item.id });
```

`DrinkDetail` reads the route parameter, finds the matching object in `drinks`, renders the image/name/price/description, and changes the native header title to the drink name.

If the id is missing or unknown, the screen renders `This drink is not available.` instead of crashing.

### Home to Notes

The user presses **My notes**. `Home` navigates to `PAGE_NOTES`, and `Notes` creates local state through `useNotes`.

### Notes workflow

- **New note:** opens `NoteForm`; saving trims the text, rejects an empty value, creates an id from `Date.now()`, and inserts the new note at the beginning.
- **Edit:** loads the selected note into the form; saving replaces only the matching note.
- **Search:** `SearchBar` updates `searchText`; `useNotes` filters case-insensitively after trimming the search text.
- **Delete:** removes the note and stores its original object and index in `lastDeleted`.
- **Undo:** restores the deleted note at its previous position, unless a note with the same id already exists.
- **Undo timeout:** an effect clears `lastDeleted` after four seconds; the cleanup cancels the timer when the deleted item changes or the hook unmounts.

## 3. Important React Native concepts used

### Components and props

Each `.tsx` file exports a React component. Parent components pass data and callbacks through props. For example, `CoffeeMenu` passes a `Drink` and `onPress` to `DrinkRow`; `NoteItem` receives a note and edit/delete callbacks.

### State

`useState` stores values that affect rendering. Notes uses state for the form text, current edit id, modal visibility, validation error, note data, search text, and undo information.

### Effects

`useEffect` runs side effects after rendering. The notes hook uses it for the four-second undo expiry. `useLayoutEffect` in Drink Detail updates the native navigation header before the screen layout is presented.

### Controlled inputs

`TextInput` values come from React state, and `onChangeText` writes new values back to that state. This makes the form and search field controlled components.

### Lists

`FlatList` efficiently renders arrays. It receives `data`, a stable `keyExtractor`, and a `renderItem` callback. The note row uses a small horizontal `FlatList` for its Edit/Delete actions.

### Safe areas

`SafeAreaProvider` supplies safe-area context to the application. Screen-level `SafeAreaView` components keep content away from notches, rounded corners, and system bars.

### TypeScript route typing

`RootStackParamList` maps each route name to its parameter type. Routes with `undefined` accept no parameters. `DrinkDetail` requires `{ drinkId: string }`. This lets TypeScript catch invalid navigation calls and incorrectly read route parameters.

### Native stack navigation

`createNativeStackNavigator` uses native navigation primitives and provides a header/back behavior. `NavigationContainer` owns navigation state; `RootStack` declares the available screens and common header/content styling.

## 4. Application and configuration files

### `App.tsx`

The JavaScript application root. It deliberately contains no screen logic. `SafeAreaProvider` makes safe-area values available, `StatusBar` sets light status-bar content, and `Navigation` renders the actual app.

### `index.js`

The React Native JavaScript entry point. It imports `App`, reads the app name from `app.json`, and registers the root component with `AppRegistry`. The native projects look for the same component name.

### `app.json`

Defines the React Native app name (`CoffeeNotes`) and display name. The name must match the native module name used by Android and iOS startup code.

### `package.json`

Defines the project metadata, commands, runtime dependencies, development dependencies, and supported Node version.

- `android`, `ios`: build and launch the native app.
- `start`: starts Metro, the React Native JavaScript bundler.
- `lint`: runs ESLint.
- `test`: runs Jest.
- `@react-navigation/native` and `@react-navigation/native-stack`: navigation.
- `react-native-safe-area-context`: safe-area support.
- `react-native-screens`: native screen integration used by the stack.
- React Native, TypeScript, Babel, Jest, and ESLint packages support development and testing.

### `package-lock.json`

The npm dependency lock file. It records the resolved versions, package graph, integrity hashes, and dependency metadata so installs are reproducible. It is generated data, not application behavior.

### `babel.config.js`

Configures Babel with the React Native preset. Babel transforms TypeScript/JSX and modern JavaScript into code Metro and the native runtime can bundle.

### `metro.config.js`

Loads the default React Native Metro configuration and merges an empty project-specific override. Metro resolves imports, transforms modules, and produces the JavaScript bundle.

### `tsconfig.json`

Extends the standard React Native TypeScript configuration. It includes `.ts` and `.tsx` files and excludes `node_modules` and iOS Pods.

### `jest.config.js`

Uses the React Native Jest preset. Its transform allow-list ensures React Native and React Navigation packages are transformed rather than treated as unsupported untransformed modules in tests.

### `.eslintrc.js`

Marks the project root and uses the standard React Native ESLint rules.

### `.prettierrc.js`

Defines formatting preferences: no parentheses around a single arrow-function argument, single quotes, and trailing commas.

### `.gitignore`

Excludes generated and local files such as Xcode build output, Gradle output, `node_modules`, Pods, coverage, local IDE files, and secrets while allowing the Android debug keystore to remain tracked.

### `.watchmanconfig`

An empty Watchman configuration object. Its presence lets Watchman recognize the project with default behavior for file watching.

### `Gemfile`

Pins the Ruby gems used by iOS dependency installation, especially CocoaPods and its compatible support libraries. The version exclusions avoid known problematic combinations.

### `.bundle/config`

Configures Bundler to install gems under `vendor/bundle` and force Ruby platform packages.

### `README.md`

The standard React Native setup guide. It explains starting Metro, running Android/iOS, installing CocoaPods dependencies, Fast Refresh, and basic troubleshooting. The app-specific behavior is described in this guide and the existing workflow document.

## 5. Shared application source

### `src/preference/StaticVariables.ts`

Defines the four route names once:

- `PAGE_HOME` -> `Home`
- `PAGE_NOTES` -> `Notes`
- `PAGE_COFFEE_MENU` -> `CoffeeMenu`
- `PAGE_DRINK_DETAIL` -> `DrinkDetail`

`as const` preserves literal string types. Navigation code imports these constants instead of repeating route-name strings, reducing spelling mismatches.

### `src/models/data/drinks.ts`

Defines the `Drink` type and exports the four fixed drinks. Every drink has an id, name, numeric price, description, and HTTPS image URL.

This is shared model data rather than screen state. `CoffeeMenu` renders the array, while `DrinkDetail` searches the same array by id. The current app has no server or local database behind this data.

### `src/services/Navigation/index.tsx`

The navigation entry component. It renders `NavigationContainer` around `RootStack`. The container stores the current route and makes navigation context available to all descendant screens.

### `src/services/Navigation/RootStack.tsx`

Creates the typed native stack with `createNativeStackNavigator<RootStackParamList>()`. It sets Home as the initial screen, registers all four screens, hides the Home header, and applies the shared dark coffee-colored header/content styling to the other screens.

### `src/services/Navigation/types.ts`

Defines `RootStackParamList`, the route contract used by both navigation callers and route readers:

```ts
type RootStackParamList = {
  Home: undefined;
  Notes: undefined;
  CoffeeMenu: undefined;
  DrinkDetail: { drinkId: string };
};
```

The computed keys use `StaticVariables`, so changing a route constant updates the type key as well.

## 6. Screen modules

### `src/modules/Home/index.tsx`

Renders the landing screen inside a safe area. It displays the app label, title, supporting text, two buttons, and footer text.

`useNavigation<HomeNavigationProp>()` provides a typed navigation object. The first button navigates to Coffee Menu; the second navigates to Notes. The `Pressable` style callback adds reduced opacity while a button is pressed.

### `src/modules/Home/style.ts`

Contains the Home color palette and `StyleSheet` styles for layout, typography, buttons, outline button state, pressed state, and footer. The exported `colors` object makes the palette available within the module.

### `src/modules/CoffeeMenu/index.tsx`

Renders the coffee menu inside a safe area. `FlatList` receives `drinks`, uses each drink id as its key, displays a header title/subtitle, and creates one `DrinkRow` per item.

The `onPress` callback passed to each row navigates to Drink Detail with only `{ drinkId: item.id }`. Keeping navigation here means the reusable row does not need to know about the navigation library.

### `src/modules/CoffeeMenu/components/DrinkRow.tsx`

Displays one drink as a pressable horizontal card. It renders the remote image, drink name, helper text, and price formatted with `toFixed(2)`.

Its props are a `Drink` and a no-argument `onPress` callback. It owns presentation only; the parent owns navigation.

### `src/modules/CoffeeMenu/style.ts`

Defines menu colors and styles for the safe-area background, list padding, title/subtitle, drink cards, image dimensions, text columns, and price.

The explicit `96 x 96` image size is important because remote React Native images need dimensions to participate correctly in layout.

### `src/modules/DrinkDetail/index.tsx`

Reads the typed route with `useRoute<RouteProp<...>>()`. It looks up the drink by `route.params?.drinkId`.

`useLayoutEffect` calls `navigation.setOptions` so the native header title becomes the selected drink name. The fallback title is `Drink detail` when no drink is found.

For a valid drink, the screen renders a one-item `FlatList` containing the large image and card with the selection label, name, price, and description. For an invalid or missing id, the list is empty and `ListEmptyComponent` renders the unavailable message.

### `src/modules/DrinkDetail/style.ts`

Defines the detail screen palette and styles for the large image, content padding, information card, labels, name, price, description, and unavailable state.

### `src/modules/Notes/index.tsx`

Coordinates the Notes screen. It owns temporary form state:

- `text`: current form text
- `editingId`: null for a new note, otherwise the note being edited
- `modalVisible`: whether the form is open
- `error`: current empty-note validation message

It consumes the data/actions returned by `useNotes`, renders the title, undo banner, search bar, new-note button, note list, empty-state message, and `NoteForm` modal.

`handleSave` chooses between `updateNote` and `addNote`. Both hook methods return a boolean, allowing the screen to display validation feedback without duplicating trimming logic. `handleClose` resets the temporary form state.

### `src/modules/Notes/types.ts`

Defines the local notes data contracts:

- `Note`: a string id and note text.
- `DeletedNote`: the deleted note plus its old array index, which allows Undo to restore ordering.

### `src/modules/Notes/hooks/useNotes.ts`

Encapsulates all note collection behavior.

- State stores all notes, current search text, and the most recently deleted note.
- `filteredNotes` is derived from notes and is case-insensitive.
- `addNote` trims and rejects blank text, then prepends a new note.
- `updateNote` trims and replaces one matching note.
- `deleteNote` records the original index before filtering the note out.
- `undoDelete` restores the note at the old index, capped to the current array length.
- The duplicate-id guard prevents restoring a note twice.
- The returned `totalNotes` lets the screen distinguish “no notes” from “no search matches”.

The hook does not persist data. A full app restart resets the notes array.

### `src/modules/Notes/components/NoteForm.tsx`

Renders the modal used for both creating and editing. It receives all values and callbacks from `Notes`, so it has no note collection logic.

`useRef` stores a typed reference to `TextInput`. `useEffect` attempts to focus the input when a new-note form opens with empty text. The modal supports transparent overlay presentation, slide animation, Android back handling through `onRequestClose`, multiline input, error styling, Cancel, and Save/Update actions.

### `src/modules/Notes/components/NoteItem.tsx`

Renders one note card and its Edit/Delete actions. The action list is represented as data with ids, labels, callbacks, and an optional danger flag, then rendered by a horizontal non-scrolling `FlatList`.

The component calls the callbacks supplied by the screen and does not mutate note state directly.

### `src/modules/Notes/components/SearchBar.tsx`

A controlled `TextInput` for note filtering. It receives the current search value and change callback from `Notes`, and reuses the Notes theme for placeholder color.

### `src/modules/Notes/theme.ts`

Defines reusable Notes design tokens: colors, spacing sizes, border radii, and font sizes. Components use these tokens through `style.ts` instead of scattering raw values throughout the Notes UI.

### `src/modules/Notes/style.ts`

Builds the Notes `StyleSheet` from the theme. It covers screen/list layout, text, search, modal overlay/card, input/error state, add button, undo banner, action buttons, note cards, and pressed/danger states.

## 7. Tests

Tests use Jest and `react-test-renderer`. They mock navigation and safe-area behavior where needed so screen behavior can be checked without a device.

### `__tests__/App.test.tsx`

Smoke test that renders `App` inside React test `act`. Its purpose is to catch root import/render failures.

### `__tests__/navigation.test.tsx`

Checks that the four route constants are defined in the expected order and that the shared drink data contains exactly four drinks with ids `1` through `4`.

### `__tests__/Home.test.tsx`

Mocks `useNavigation`, renders Home, invokes both press handlers, and verifies that the first action navigates to Coffee Menu and the second to Notes.

### `__tests__/CoffeeMenu.test.tsx`

Mocks navigation, renders Coffee Menu, obtains the first `DrinkRow`, invokes its callback, and verifies that navigation receives the detail route plus only `{ drinkId: '1' }`.

### `__tests__/DrinkDetail.test.tsx`

Mocks `useRoute` and `useNavigation`. It verifies that missing params still produce a renderable unavailable state and that id `2` selects Cappuccino, updates the header title, and appears in rendered output.

### `__tests__/Notes.test.tsx`

Mounts a small hook harness and tests the complete core data flow: add trimmed note, update it, search it, delete it, undo deletion, clear the search, and verify the restored text.

## 8. Android files

### `android/settings.gradle`

Configures the React Native Gradle plugin, names the root project `CoffeeNotes`, includes the `app` module, and enables the plugin build from `node_modules`.

### `android/build.gradle`

Defines project-wide Android/React Native build versions and plugin repositories. It sets SDK, NDK, Kotlin, and build-tools versions and applies the React Native root-project plugin.

### `android/gradle.properties`

Sets Gradle memory, AndroidX, supported React Native ABIs, New Architecture, Hermes, edge-to-edge display, and compatibility switches for the Android Gradle tooling.

### `android/app/build.gradle`

Builds the Android application module. It applies Android, Kotlin, and React Native plugins; enables native library autolinking; defines package/application id `com.coffeenotes`; configures debug/release signing and ProGuard; and selects Hermes or JSC based on `hermesEnabled`.

### `android/app/src/main/AndroidManifest.xml`

Declares the Android application and launcher activity. It grants Internet access for the remote coffee images, selects the app theme/icons, enables RTL support, configures activity restoration/resize behavior, and marks `MainActivity` as the launcher.

### `android/app/src/main/java/com/coffeenotes/MainApplication.kt`

Creates the Android `Application` that implements `ReactApplication`. It obtains the default React host, loads autolinked packages, and starts React Native in `onCreate`.

### `android/app/src/main/java/com/coffeenotes/MainActivity.kt`

The Android activity hosting the React Native app. It installs `RNScreensFragmentFactory` before activity restoration so `react-native-screens` native stack fragments restore safely. It identifies `CoffeeNotes` as the JavaScript component and uses the default React Native activity delegate with Fabric/New Architecture support.

### `android/app/src/main/res/values/strings.xml`

Defines the Android app label `CoffeeNotes`.

### `android/app/src/main/res/values/styles.xml`

Defines the base Android theme and the React Native-compatible edit-text background drawable.

### `android/app/src/main/res/drawable/rn_edit_text_material.xml`

Provides the Android Material edit-text drawable used by the theme. It selects different drawables for disabled and active/focused states and includes a compatibility workaround from the React Native template.

### `android/app/proguard-rules.pro`

The project-specific ProGuard/R8 extension file. It currently contains only template comments, so release shrinking uses the default rules and React Native-provided configuration.

### `android/gradlew` and `android/gradlew.bat`

The POSIX shell and Windows batch Gradle wrapper launchers. They locate Java and run the checked-in Gradle wrapper JAR, so developers can use the project’s Gradle version without installing Gradle globally.

### `android/gradle/wrapper/gradle-wrapper.properties`

Points the wrapper to Gradle 9.4.1 and defines where its distribution is cached.

### Android images and binary files

- `android/app/debug.keystore`: debug signing key used by local debug/release configuration in this template.
- `android/app/src/main/res/mipmap-*/ic_launcher.png`: launcher icons for Android density buckets.
- `android/app/src/main/res/mipmap-*/ic_launcher_round.png`: round launcher icons for Android density buckets.
- `android/gradle/wrapper/gradle-wrapper.jar`: binary Gradle wrapper implementation.

These files do not contain CoffeeNotes business logic; they package and launch the app on Android.

## 9. iOS files

### `ios/Podfile`

Loads React Native CocoaPods helpers, sets the minimum iOS platform, configures optional framework linkage, installs native modules for the CoffeeNotes target, and runs the React Native post-install hook.

### `ios/.xcode.env`

Sets `NODE_BINARY` to the Node executable discovered in the current shell so Xcode build phases can invoke the same JavaScript toolchain.

### `ios/CoffeeNotes.xcodeproj/project.pbxproj`

The Xcode project graph. It records targets, source/resource membership, build phases, signing/build settings, linked frameworks, and the relationship between the native iOS target and the files in this folder. It is configuration data rather than application screen logic.

### `ios/CoffeeNotes.xcodeproj/xcshareddata/xcschemes/CoffeeNotes.xcscheme`

Defines the shared Xcode scheme used to build, test, run, profile, analyze, and archive the `CoffeeNotes` app. It points Debug runs at the CoffeeNotes app target and includes the configured test target reference.

### `ios/CoffeeNotes/AppDelegate.swift`

The iOS application delegate. Its launch method returns success. The scene-based React Native startup is handled by `SceneDelegate` in this project.

### `ios/CoffeeNotes/SceneDelegate.swift`

Creates the React Native factory and window for the iOS scene. It starts React Native with module name `CoffeeNotes`, enables the debug menu in Debug builds, forwards deep-link/user-activity events to React Native linking, and chooses the Metro bundle in Debug versus the embedded `main.jsbundle` in Release.

### `ios/CoffeeNotes/Info.plist`

Stores iOS app metadata and runtime settings: display name, bundle placeholders, portrait/landscape support, launch storyboard, scene configuration, local-network/transport restrictions, New Architecture flag, and device requirements.

### `ios/CoffeeNotes/LaunchScreen.storyboard`

Defines the native launch screen shown before React Native finishes loading. It displays `CoffeeNotes` and `Powered by React Native` with safe-area constraints.

### `ios/CoffeeNotes/PrivacyInfo.xcprivacy`

Declares required-reason API categories and their reasons for Apple privacy manifests. It declares no collected data and no tracking.

### `ios/CoffeeNotes/Images.xcassets/Contents.json`

The root metadata for the iOS asset catalog.

### `ios/CoffeeNotes/Images.xcassets/AppIcon.appiconset/Contents.json`

Declares the iPhone and marketing icon slots at the required sizes/scales. The current entries do not point to image filenames, so the asset set is a template-style icon definition.

## 10. What is not implemented

- Notes are not saved to AsyncStorage, SQLite, a file, or a server.
- Drinks are hard-coded in `src/models/data/drinks.ts`.
- Remote images depend on network access and the external image URLs remaining available.
- There is no login, user account, cloud synchronization, server API, or database.
- There is no production signing configuration; Android release currently uses the debug signing config.
- The app has focused unit/component coverage, but no end-to-end device tests in this repository.

## 11. How to run and verify

From the project root:

```sh
npm install
npm start
```

In another terminal:

```sh
npm run android
# or
npm run ios
```

For iOS dependencies, run the Ruby/CocoaPods setup described in `README.md`, then `bundle exec pod install` when native dependencies change.

Useful checks:

```sh
npm test
npm run lint
npx tsc --noEmit
```

The most important behavior to verify manually is: Home opens both destinations; every coffee row opens the matching detail; invalid detail ids show the fallback; Notes can add, edit, search, delete, and undo; and a fresh process restart correctly demonstrates the current in-memory note limitation.
