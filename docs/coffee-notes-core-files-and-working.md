# CoffeeNotes: Core Files, Concepts, and App Flow

CoffeeNotes is a React Native app written in TypeScript. It uses React Navigation for navigation, functional React components for screens, React hooks for state, and local TypeScript arrays for drinks and offers. There is currently no backend or database.

## 1. Startup flow

```text
index.js
  -> App.tsx
      -> SafeAreaProvider + StatusBar
      -> Navigation
          -> NavigationContainer
              -> RootStack
```

### `index.js`

This is the native entry point. It imports `react-native-gesture-handler` before the application so drawer gestures are registered early, then registers `App` with React Native using the name from `app.json`.

### `App.tsx`

`App` provides safe-area handling and the status-bar configuration. It does not contain screen logic; it mounts the shared `Navigation` component.

### `src/services/Navigation/index.tsx`

`NavigationContainer` owns the navigation state and enables navigation context. `RootStack` is the top-level navigator inside it.

## 2. Navigation architecture

The navigators are nested in this order:

```text
RootStack
├── DrawerStack                 header hidden here
│   ├── MainTabs                drawer header hidden here
│   │   ├── Home                tab bar visible
│   │   ├── Offers              tab bar visible
│   │   └── Profile             tab bar visible
│   ├── About                   drawer header visible
│   └── Contact                 drawer header visible
├── CoffeeMenu                  root-stack header, tab bar hidden
├── Notes                       root-stack header, tab bar hidden
└── DrinkDetail                root-stack header, tab bar hidden
```

### `RootStack.tsx`

The native stack is the outer navigation layer. Its first screen is `DrawerStack`; Coffee Menu, Notes, and Drink Detail are sibling screens above it. Because those screens are outside the drawer/tabs navigator, their content covers the tab bar naturally. No code hides the tab bar.

The stack also provides the shared header colours and content background. Coffee Menu and Notes use custom `HeaderTitle` components. Drink Detail changes its title dynamically to the selected drink name.

### `DrawerStack.tsx`

The drawer contains the tabs plus the two simple information screens. It defines:

- Drawer labels and local image icons.
- Drawer background, active, inactive, and overlay colours.
- A custom drawer renderer through `drawerContent`.
- A global `headerLeft` menu button for About and Contact.

The drawer can open from the menu button or by swiping from the left edge. On Coffee Menu, Notes, and Drink Detail, the root stack is active above the drawer, so the drawer gesture is not the active screen gesture.

### `TabStack.tsx`

This is the bottom-tab navigator. It renders Home, Offers, and Profile directly. Each tab has its own header and tab icon. The Home header no longer contains another stack; that is what allows the tab bar to remain visible only on the three main tabs.

The Home, Offers, and Profile headers all receive the same `MenuButton` through `headerLeft`.

### `types.ts`

The navigation param lists describe the routes and their parameters:

- `MainTabParamList`: the three tab routes, all without parameters.
- `DrawerParamList`: MainTabs, About, and Contact.
- `RootStackParamList`: Drawer, CoffeeMenu, Notes, and DrinkDetail. DrinkDetail requires `{ drinkId: string }`.

These types prevent invalid route names and incorrect navigation parameters.

### `StaticVariables.ts`

This is the single source of truth for route names. Components use constants such as `StaticVariables.PAGE_NOTES` instead of repeating route-name strings.

## 3. Navigation components

### `HeaderTitle`

`src/components/Navigation/HeaderTitle/` renders a local image and text in a consistent header layout. It is reused by the Home, Offers, Profile, Coffee Menu, Notes, About, and Contact headers.

### `MenuButton`

`src/components/Navigation/MenuButton/` uses `useNavigation()` and dispatches `DrawerActions.toggleDrawer()`. It does not know which screen is active; the navigation system decides which drawer receives the action.

### `CustomDrawer`

`src/components/Navigation/CustomDrawer/` uses `DrawerContentScrollView` and `DrawerItemList`. It adds the initials circle and shop name above the normal drawer items, while React Navigation still manages selection and item navigation.

## 4. Screen modules

Each screen normally has an `index.tsx` component and a `style.ts` stylesheet.

Navigation image assets are stored in `assets/` and loaded with React Native `Image`. The current set includes `home.png`, `offers.png`, `profile.png`, `about.png`, `contact.png`, `coffee.png`, and `notes.png`. Tab and drawer icons use the navigator-provided tint colour; header images keep the coffee palette artwork.

### Home

`src/modules/Home/index.tsx` shows the welcome content and two buttons. The buttons navigate to root-stack routes:

- Coffee menu → `PAGE_COFFEE_MENU`
- My notes → `PAGE_NOTES`

Home uses `CompositeNavigationProp` because it is rendered by the bottom-tab navigator but must also navigate to routes owned by the root native stack. The type combines `BottomTabNavigationProp<MainTabParamList>` and `NativeStackNavigationProp<RootStackParamList>`.

### Coffee Menu

`src/modules/CoffeeMenu/index.tsx` renders the local `drinks` array with `FlatList`. Each item is rendered by `DrinkRow`. Pressing a row navigates to Drink Detail and passes the drink ID.

### Drink Detail

`src/modules/DrinkDetail/index.tsx` reads `drinkId` with `useRoute`, finds the matching drink, and displays its image, price, and description. `useLayoutEffect` calls `navigation.setOptions()` so the native-stack header title matches the selected drink.

### Notes

`src/modules/Notes/index.tsx` manages the Notes screen UI and delegates data behavior to `useNotes`.

The hook provides:

- Add and edit validation using trimmed text.
- Search filtering.
- Delete behavior with the original index saved.
- Undo that restores the deleted note to its previous position.
- A four-second timeout that removes the undo state.

`NoteForm`, `NoteItem`, and `SearchBar` are focused child components. Notes are stored only in React state, so they reset when the app state is recreated.

### Offers

`src/modules/Offers/index.tsx` renders the local `offers` array with `FlatList`. The tab badge uses `offers.length`, so the badge updates automatically when the data count changes.

### Profile

`src/modules/Profile/index.tsx` is a static profile screen. The initials and name are reused visually in the custom drawer.

### About and Contact

`src/modules/About/` and `src/modules/Contact/` are plain-text drawer destinations. They contain no interactive controls. Their headers come from the drawer navigator, which is why they automatically receive the drawer menu button.

## 5. Data and styling

### Local data

- `src/models/data/drinks.ts` defines the `Drink` type and four drink records.
- `src/models/data/offers.ts` defines the `Offer` type and three offer records.

The screens import these arrays directly. There are no API calls, Redux stores, or persistence layers in the current app.

### `Colors.ts` and `theme.ts`

`Colors.ts` contains the application colour palette. `theme.ts` exposes those colours together with shared spacing, radii, and font sizes. Screen styles use `theme.colors` and the shared tokens instead of defining separate colours in each component.

## 6. TypeScript and React concepts used

- Functional components: each screen is a function returning JSX.
- Hooks: `useState`, `useEffect`, `useLayoutEffect`, `useNavigation`, and `useRoute` manage state and navigation behavior.
- Props types: child components define exactly what data and callbacks they accept.
- Generic navigation types: route names and route parameters are checked at compile time.
- `FlatList`: efficiently renders arrays of drinks, offers, notes, and row actions.
- Immutable state updates: array methods such as `map`, `filter`, and spread syntax create new state values rather than mutating existing state.
- `SafeAreaView`: keeps screen content clear of device cutouts and system areas.

## 7. Native drawer dependencies

The drawer uses native gesture and animation support:

- `@react-navigation/drawer`: drawer navigator.
- `react-native-gesture-handler`: swipe gesture support.
- `react-native-reanimated`: native animations.
- `react-native-worklets`: worklet runtime used by Reanimated 4.

`babel.config.js` puts `react-native-worklets/plugin` in the Babel plugin list. It must remain the last plugin if more plugins are added. After installing or changing these native packages, stop Metro, restart it with `--reset-cache`, and rebuild the Android app.

## 8. Testing and useful commands

```bash
npx tsc --noEmit       # TypeScript validation
npm test -- --runInBand
npm run lint
npx react-native start --reset-cache
npx react-native run-android
```

The Jest setup mocks the native drawer/Reanimated layer for the mount test. The real navigation source still uses the actual drawer navigator in the application build.

## 9. Typical user flows

### Open a drink

```text
Home
  -> Coffee menu button
  -> CoffeeMenu in RootStack
  -> select a drink
  -> DrinkDetail with { drinkId }
  -> Back returns to CoffeeMenu
  -> Back returns to the tabs
```

The tab bar is visible on Home and hidden on Coffee Menu and Drink Detail because the latter screens are root-stack screens above the tabs.

### Open notes

```text
Home
  -> My notes button
  -> Notes in RootStack
  -> add, edit, search, delete, or undo
  -> Back returns to the tabs
```

### Use the drawer

```text
Home / Offers / Profile
  -> tap ☰ or swipe from the left edge
  -> drawer opens
  -> choose Home, About Us, or Contact Us
```

Selecting Home returns to the tab navigator. About Us and Contact Us are drawer screens with their own single header and menu button.
