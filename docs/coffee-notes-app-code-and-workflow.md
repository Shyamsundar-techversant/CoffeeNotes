# CoffeeNotes: Code and App Workflow

This guide describes the current CoffeeNotes application as implemented in the source tree. CoffeeNotes is a React Native 0.88.1 app written mainly in TypeScript. It uses React Navigation 7, local TypeScript data, and React hooks.

The app currently has no API client, database, authentication, or persistent storage. Notes live in React memory and reset when the app state is recreated.

## 1. Architecture at a glance

```text
Native Android/iOS shell
        |
        v
index.js
        |
        v
App.tsx
  SafeAreaProvider + StatusBar
        |
        v
NavigationContainer
        |
        v
RootStack
  |
  +-- DrawerStack                  initial root route
  |     |
  |     +-- MainTabs               drawer's initial route
  |     |     +-- Home
  |     |     +-- Offers
  |     |     +-- Profile
  |     |
  |     +-- About
  |     +-- Contact
  |
  +-- CoffeeMenu
  +-- Notes
  +-- DrinkDetail
```

The three navigator levels have different jobs:

| Navigator | Owns | Visible navigation UI |
| --- | --- | --- |
| `RootStack` | Drawer entry, Coffee Menu, Notes, Drink Detail | Native stack header and back navigation |
| `DrawerStack` | Main tabs, About, Contact | Side drawer and drawer header |
| `TabStack` | Home, Offers, Profile | Bottom tab bar |

Coffee Menu, Notes, and Drink Detail are siblings of the drawer inside `RootStack`. This is why the bottom tab bar is visible on Home, Offers, and Profile but not on those three root-stack screens.

## 2. Startup workflow

### Native shell to JavaScript

1. Android or iOS starts the native React Native application with the module name `CoffeeNotes`.
2. `index.js` imports `react-native-gesture-handler` before registering the app. This is needed for drawer gestures.
3. `index.js` reads `name` from `app.json` and calls:

   ```js
   AppRegistry.registerComponent(appName, () => App);
   ```

4. React Native mounts `App`.

### `App.tsx`

`App` contains application-level setup only:

```tsx
<SafeAreaProvider>
  <StatusBar barStyle="light-content" />
  <Navigation />
</SafeAreaProvider>
```

`SafeAreaProvider` supplies safe-area information to screens. Each screen uses `SafeAreaView` to keep content away from device cutouts and system areas. `StatusBar` configures light status-bar content.

### Navigation entry point

`src/services/Navigation/index.tsx` wraps `RootStack` in `NavigationContainer`. The container stores the active navigation state and provides navigation context to all screens.

`RootStack` starts at `StaticVariables.PAGE_DRAWER`, which renders `DrawerStack`. `DrawerStack` starts at `StaticVariables.PAGE_MAIN_TABS`, which renders `TabStack`. `TabStack` starts at `StaticVariables.PAGE_HOME`, so the first visible screen is Home.

## 3. Navigation code

### Route constants and route types

`src/preference/StaticVariables.ts` is the single source of truth for route names. Components call `navigation.navigate` with constants such as `StaticVariables.PAGE_NOTES` instead of repeating route strings.

`src/services/Navigation/types.ts` describes the parameters accepted by each navigator:

```ts
export type RootStackParamList = {
  [StaticVariables.PAGE_DRAWER]: NavigatorScreenParams<DrawerParamList>;
  [StaticVariables.PAGE_COFFEE_MENU]: undefined;
  [StaticVariables.PAGE_NOTES]: undefined;
  [StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
};
```

`undefined` means a route accepts no parameters. `DrinkDetail` is the only root-stack screen requiring a parameter, and TypeScript requires that parameter to contain a string `drinkId`.

`MainTabParamList` types the Home, Offers, and Profile tabs. `DrawerParamList` types the nested tab navigator plus About and Contact. `NavigatorScreenParams` allows a parent navigator to contain the child navigator's routes safely.

### `RootStack.tsx`

`RootStack` creates a typed native stack and registers four routes:

- `Drawer` → `DrawerStack`, with its header hidden.
- `CoffeeMenu` → the coffee list.
- `Notes` → the notes screen.
- `DrinkDetail` → the selected drink.

It also defines the shared stack header/content colors. Coffee Menu and Notes use the shared `HeaderTitle` component. Drink Detail changes its title dynamically after it finds the selected drink.

### `DrawerStack.tsx`

The drawer registers:

- `MainTabs` → `TabStack`.
- `About` → the About screen.
- `Contact` → the Contact screen.

It supplies drawer labels, local image icons, active/inactive colors, overlay styling, and the custom drawer renderer. `headerLeft` uses `MenuButton`, so About and Contact can open the drawer from their headers.

### `TabStack.tsx`

The tab navigator registers Home, Offers, and Profile. It configures the bottom bar, tab colors, tab icons, labels, and the Offers badge. The badge value is `offers.length`, so it is derived from the shared offers data.

The Home, Offers, and Profile headers use `HeaderTitle`. The menu button is supplied through `headerLeft` and dispatches `DrawerActions.toggleDrawer()`.

### Shared navigation components

- `src/components/Navigation/HeaderTitle/` renders a local icon and title in a consistent header layout.
- `src/components/Navigation/MenuButton/` renders the hamburger button and toggles the drawer through navigation context.
- `src/components/Navigation/CustomDrawer/` renders the normal `DrawerItemList` below the Coffee Notes initials and name.

## 4. Screen workflows

### Home

`src/modules/Home/index.tsx` is rendered inside `TabStack`, but its buttons navigate to routes owned by `RootStack`:

```text
Home
  +-- Coffee menu -> RootStack.CoffeeMenu
  +-- My notes    -> RootStack.Notes
```

Because of that cross-navigator navigation, Home uses `CompositeNavigationProp` combining the bottom-tab navigation type with the native-stack navigation type.

### Coffee Menu

`src/modules/CoffeeMenu/index.tsx` imports the shared `drinks` array and renders it with `FlatList`.

1. `FlatList` receives `drinks` as `data`.
2. Each drink uses its stable `id` as the list key.
3. `DrinkRow` renders the image, name, helper text, and formatted price.
4. Coffee Menu owns navigation and passes an `onPress` callback to the row.
5. Pressing a row sends only the selected ID:

   ```tsx
   navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, {
     drinkId: item.id,
   });
   ```

`DrinkRow` stays presentational; it does not know about navigation.

### Drink Detail

`src/modules/DrinkDetail/index.tsx` reads the route with `useRoute`, finds the matching object in the same `drinks` array, and displays its image, name, price, and description.

```text
route.params.drinkId
        |
        v
drinks.find(item => item.id === drinkId)
        |
        +-- match -> render drink details and set header title
        +-- no match -> render "This drink is not available."
```

`useLayoutEffect` calls `navigation.setOptions` so the native header title becomes the drink name. Missing or unknown IDs are handled by rendering the unavailable state instead of assuming a drink exists.

### Notes

`src/modules/Notes/index.tsx` owns screen-level UI state:

- current form text;
- current `editingId`;
- modal visibility;
- validation error text.

The reusable behavior lives in `src/modules/Notes/hooks/useNotes.ts`. The hook owns the complete note list, search text, deleted-note snapshot, and operations returned to the screen.

The note flow is:

```text
Notes
  -> SearchBar updates searchText
  -> useNotes filters notes case-insensitively
  -> NoteItem calls edit or delete callback
  -> NoteForm adds or updates a note
  -> delete stores the original note and index
  -> undo restores it for four seconds
```

Behavior details:

- Add and update trim the input and reject empty text.
- New notes receive an ID from `Date.now().toString()` and are inserted first.
- Update replaces only the note with the matching ID.
- Search compares lower-case note text with the trimmed lower-case search term.
- Delete removes the note and stores its original position in `lastDeleted`.
- Undo restores the note at its old position, limited to the current list length.
- An effect clears `lastDeleted` after four seconds and cleans up the timer.
- `NoteForm` focuses the input when opening a new-note form and shows validation errors from the parent.

The Notes module is split into focused pieces:

- `NoteForm.tsx` — modal input, validation display, Save, Update, and Cancel buttons.
- `NoteItem.tsx` — one note and its Edit/Delete actions.
- `SearchBar.tsx` — controlled search input.
- `types.ts` — note and deleted-note shapes.
- `style.ts` and `theme.ts` — Notes-specific layout and shared theme use.

### Offers

`src/modules/Offers/index.tsx` renders the local `offers` array with `FlatList`. Each item becomes a card containing a title and description. The tab badge is configured by `TabStack` from the same array.

### Profile

`src/modules/Profile/index.tsx` is a static profile view showing the Coffee Notes initials, email, favorite drink, and member year. It currently has no editable state or account service.

### About and Contact

`src/modules/About/index.tsx` and `src/modules/Contact/index.tsx` are static drawer destinations. Their header titles and menu button are configured by `DrawerStack`; their body content is local JSX.

## 5. Data, styling, and assets

### Local data models

`src/models/data/drinks.ts` defines `Drink` and four fixed drink records. Coffee Menu and Drink Detail import the same array, which keeps one source of truth for the list and detail screens.

`src/models/data/offers.ts` defines `Offer` and three fixed offers. Offers imports this array directly, and TabStack uses its length for the badge.

There are no fetch calls or asynchronous data repositories in the current app. Drink images use remote Unsplash URLs, so displaying them requires network access on the device or simulator.

### Theme and screen styles

- `src/theme/Colors.ts` contains the coffee-colored palette.
- `src/theme/theme.ts` combines the palette with spacing, corner-radius, and font-size tokens.
- Each screen and shared navigation component keeps its layout in a nearby `style.ts` file.

This keeps JSX focused on rendering and interaction while styles remain separate from behavior.

### Assets

The `assets/` directory contains the local icons used by the drawer, tabs, and custom headers: Home, Offers, Profile, About, Contact, Coffee, and Notes.

## 6. Testing workflow

Tests run with Jest and React Test Renderer. The test setup mocks the drawer, Reanimated, and Worklets native layers so component tests can run without a full native runtime.

| Test | What it verifies |
| --- | --- |
| `App.test.tsx` | The application root can mount. |
| `Home.test.tsx` | Home navigates to Coffee Menu and Notes. |
| `CoffeeMenu.test.tsx` | A menu row passes only the selected drink ID. |
| `DrinkDetail.test.tsx` | Missing params render safely and a valid ID sets the correct title/content. |
| `Notes.test.tsx` | Add, update, search, delete, and undo work through `useNotes`. |
| `Offers.test.tsx` | Every shared offer is rendered. |
| `navigation.test.tsx` | Route constants and the four drink IDs are defined as expected. |

Useful commands from the project root:

```bash
npm test -- --runInBand
npm run lint
npx tsc --noEmit
```

## 7. Development and build workflow

### Start JavaScript development

```bash
npm start
```

This starts Metro, which resolves imports, transforms TypeScript/JSX through Babel, and serves the JavaScript bundle to the native app.

### Run Android

```bash
npm run android
```

The React Native CLI builds the Android project under `android/`, starts or connects to an emulator/device, and loads the JavaScript bundle from Metro.

### Run iOS

```bash
bundle install
bundle exec pod install
npm run ios
```

Pods are needed after a fresh clone and whenever native dependencies change. The iOS project lives under `ios/`.

### Fast Refresh and cache resets

Fast Refresh updates JavaScript changes while Metro is running. After changing native dependencies, drawer/Reanimated configuration, or Babel plugins, stop Metro, restart with a reset cache, and rebuild the native app:

```bash
npx react-native start --reset-cache
npm run android
```

## 8. Configuration files that affect the workflow

- `package.json` — scripts, React Native/navigation dependencies, and the Node version requirement (`>= 22.11.0`).
- `index.js` — JavaScript entry point and gesture-handler import.
- `app.json` — native registration name and display name.
- `babel.config.js` — React Native Babel preset and the Worklets plugin.
- `metro.config.js` — Metro configuration merged with React Native defaults.
- `tsconfig.json` — TypeScript configuration and included source/test files.
- `jest.config.js` — React Native Jest preset and transform allow-list.
- `jest.setup.js` — native dependency mocks used during tests.
- `android/` — Android Gradle/native shell.
- `ios/` — iOS Xcode/CocoaPods/native shell.

## 9. How to make a typical change

1. Decide whether the change is screen-specific or shared.
2. For a new route, add its constant in `StaticVariables.ts`, add its parameter type in the correct param list, register it in the owning navigator, and add the screen module.
3. For a new drink or offer, update the matching model file and let the existing list screen render it from the shared array.
4. Keep navigation in screen/container components and pass callbacks into presentational components such as `DrinkRow` and `NoteItem`.
5. Keep stateful behavior in a hook when it is larger than one small interaction; `useNotes` is the existing pattern.
6. Add or update a focused Jest test for the user-visible behavior.
7. Run tests, lint, and TypeScript validation before running the native build.

The main flow to remember is:

```text
Native app
  -> index.js
  -> App.tsx
  -> NavigationContainer
  -> RootStack
  -> DrawerStack / TabStack
  -> screen module
  -> local data + hooks + child components
```
