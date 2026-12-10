# CoffeeNotes Bottom Tabs: Code Workflow and Concepts

This guide explains how CoffeeNotes starts, how the navigators are nested, how bottom tabs preserve state, and why the main pieces of code exist.

## 1. Navigation structure

The app has one navigation container, a bottom-tab navigator, and a native stack inside the Home tab:

~~~text
App.tsx
└── NavigationContainer
    └── TabStack
        ├── Home tab
        │   └── HomeStack
        │       ├── Home
        │       ├── Coffee Menu
        │       ├── Drink Detail
        │       └── Notes
        ├── Offers tab
        │   └── Offers screen
        └── Profile tab
            └── Profile screen
~~~

This is nested navigation: one navigator is rendered inside a screen of another navigator.

The Home flow is still a stack:

~~~text
Home → Coffee Menu → Drink Detail
  └→ Notes
~~~

## 2. App startup workflow

### App.tsx

App.tsx provides safe-area support and renders the navigation entry point:

~~~tsx
<SafeAreaProvider>
  <StatusBar barStyle="light-content" />
  <Navigation />
</SafeAreaProvider>
~~~

### Navigation/index.tsx

NavigationContainer stores navigation state and connects React Navigation to the app:

~~~tsx
export default function Navigation() {
  return (
    <NavigationContainer>
      <TabStack />
    </NavigationContainer>
  );
}
~~~

TabStack is the first navigator rendered inside the container.

## 3. Route names and TypeScript types

### Route constants

StaticVariables.ts stores every route name:

~~~ts
PAGE_HOME_TAB: 'HomeTab',
PAGE_OFFERS: 'Offers',
PAGE_PROFILE: 'Profile',
PAGE_HOME: 'Home',
PAGE_NOTES: 'Notes',
PAGE_COFFEE_MENU: 'CoffeeMenu',
PAGE_DRINK_DETAIL: 'DrinkDetail',
~~~

Using constants prevents route-name typos and avoids repeating string literals throughout the app.

### HomeStackParamList

types.ts describes the screens inside the Home tab:

~~~ts
export type HomeStackParamList = {
  [StaticVariables.PAGE_HOME]: undefined;
  [StaticVariables.PAGE_NOTES]: undefined;
  [StaticVariables.PAGE_COFFEE_MENU]: undefined;
  [StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
};
~~~

undefined means a screen needs no parameters. Drink Detail requires a string drinkId.

~~~tsx
navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, {
  drinkId: item.id,
});
~~~

Passing the whole drink object or forgetting drinkId would be a TypeScript error.

### MainTabParamList

~~~ts
export type MainTabParamList = {
  [StaticVariables.PAGE_HOME_TAB]: NavigatorScreenParams<HomeStackParamList>;
  [StaticVariables.PAGE_OFFERS]: undefined;
  [StaticVariables.PAGE_PROFILE]: undefined;
};
~~~

NavigatorScreenParams<HomeStackParamList> tells TypeScript that HomeTab contains another navigator.

The navigators are typed with these lists:

~~~tsx
const Stack = createNativeStackNavigator<HomeStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
~~~

## 4. How TabStack works

TabStack.tsx creates the three tabs:

~~~tsx
<Tab.Navigator initialRouteName={StaticVariables.PAGE_HOME_TAB}>
  <Tab.Screen name={StaticVariables.PAGE_HOME_TAB} component={HomeStack} />
  <Tab.Screen name={StaticVariables.PAGE_OFFERS} component={Offers} />
  <Tab.Screen name={StaticVariables.PAGE_PROFILE} component={Profile} />
</Tab.Navigator>
~~~

The Home tab renders HomeStack, not the Home screen directly. That is the key nesting step.

Each tab has a label and an icon:

~~~tsx
options={{
  tabBarLabel: 'Home',
  tabBarIcon: renderHomeIcon,
}}
~~~

- tabBarLabel controls the text below the icon.
- tabBarIcon controls the tab icon.

Shared tab-bar styling is defined once in screenOptions:

~~~tsx
screenOptions={{
  tabBarStyle: {
    backgroundColor: Colors.tabBar,
    borderTopColor: Colors.border,
  },
  tabBarActiveTintColor: Colors.primary,
  tabBarInactiveTintColor: Colors.textMuted,
  tabBarBadgeStyle: {
    backgroundColor: Colors.primary,
    color: Colors.onPrimary,
  },
}}
~~~

## 5. How HomeStack works

HomeStack.tsx is the previous RootStack, renamed because it now owns the screens inside the Home tab.

It still contains the same four screens:

~~~tsx
<Stack.Screen name={StaticVariables.PAGE_HOME} component={Home} />
<Stack.Screen name={StaticVariables.PAGE_NOTES} component={Notes} />
<Stack.Screen name={StaticVariables.PAGE_COFFEE_MENU} component={CoffeeMenu} />
<Stack.Screen
  name={StaticVariables.PAGE_DRINK_DETAIL}
  component={DrinkDetail}
/>
~~~

The Home tab hides the outer tab header:

~~~tsx
options={{
  headerShown: false,
}}
~~~

Without this setting, the tab navigator and the nested HomeStack would both display a header, resulting in two headers.

## 6. Header ownership

| Screen | Header configured by |
|---|---|
| Home | HomeStack.tsx |
| Coffee Menu | HomeStack.tsx |
| Notes | HomeStack.tsx |
| Drink Detail | HomeStack.tsx plus its dynamic title |
| Offers | TabStack.tsx |
| Profile | TabStack.tsx |

### HeaderTitle

HeaderTitle/index.tsx is shared by both navigators:

~~~tsx
type HeaderTitleProps = {
  emoji: string;
  title: string;
};
~~~

The navigators decide the title:

~~~tsx
const renderOffersHeader = () => (
  <HeaderTitle emoji="🏷️" title="Today's Offers" />
);
~~~

The screen files focus on screen content, while the navigator files own navigation configuration.

### Drink Detail dynamic title

Drink Detail updates its header after finding the selected drink:

~~~tsx
useLayoutEffect(() => {
  navigation.setOptions({ title: drink?.name ?? 'Drink detail' });
}, [drink?.name, navigation]);
~~~

Coffee Menu sends only the drink id. Drink Detail finds the matching drink and uses its name as the header title.

## 7. Switching tabs and preserving state

When a user opens a drink:

~~~text
Home tab
└── HomeStack: Home → Coffee Menu → Drink Detail
~~~

If the user switches to Profile, HomeStack remains associated with the Home tab. When the user taps Home again, it is still on Drink Detail.

By default, tapping the already-selected Home tab does not pop the nested stack to its first screen. The user stays on Drink Detail unless custom tab-press behavior or a pop-to-top option is added.

The tab bar remains visible on Drink Detail because the tab navigator is the parent. HomeStack screens are displayed above the parent tab bar.

## 8. Offers and FlatList

Offers are stored in models/data/offers.ts:

~~~ts
export type Offer = {
  id: string;
  title: string;
  description: string;
};
~~~

Offers/index.tsx renders them with FlatList:

~~~tsx
<FlatList
  data={offers}
  keyExtractor={offer => offer.id}
  renderItem={({ item }) => (
    <View>
      <Text>{item.title}</Text>
      <Text>{item.description}</Text>
    </View>
  )}
/>
~~~

Important properties:

- data is the array to display.
- renderItem describes one row.
- keyExtractor gives each row a stable key.
- FlatList efficiently renders lists instead of manually repeating JSX.

The badge is configured in TabStack.tsx:

~~~tsx
tabBarBadge: offers.length,
~~~

Using offers.length keeps the badge correct if the offer data changes.

## 9. Profile screen

Profile is display-only. Its details are typed directly into Profile/index.tsx:

~~~tsx
<Text style={styles.name}>Coffee Notes</Text>
<Text style={styles.email}>hello@coffeenotes.app</Text>
<Text style={styles.detail}>Favourite drink: Latte</Text>
<Text style={styles.detail}>Member since: 2026</Text>
~~~

It does not use Pressable or navigation because the task requires a non-interactive screen.

## 10. Shared theme workflow

### Colors.ts

Colors.ts is the single source of truth for color values:

~~~ts
const Colors = {
  background: '#211817',
  surface: '#332422',
  primary: '#C47A55',
  text: '#F8EBDD',
  textMuted: '#C8ADA0',
  border: '#684B42',
  tabBar: '#1A1211',
};
~~~

Headers, tabs, badges, cards, text, and backgrounds use these tokens instead of writing color codes in every file.

### theme.ts

theme.ts combines colors with reusable design tokens:

~~~ts
export const theme = {
  colors: Colors,
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 28 },
  radius: { sm: 10, md: 18, lg: 22 },
  fontSize: { sm: 14, md: 16, lg: 20, xl: 30 },
};
~~~

Styles use tokens such as theme.spacing.md, theme.radius.md, and theme.colors.surface. A design change can then be made centrally.

## 11. Development workflow

~~~text
1. npm install
   └── installs bottom-tabs and the other dependencies

2. npm start -- --reset-cache
   └── starts Metro and clears stale JavaScript bundles

3. npm run android
   └── builds and installs the Android app

4. App.tsx renders Navigation
   └── NavigationContainer stores navigation state

5. TabStack opens HomeTab
   └── HomeStack opens Home

6. The user switches tabs or pushes stack screens
   └── React Navigation updates the active route and visible header
~~~

Verification commands:

~~~bash
npx tsc --noEmit
npm run lint
npm test -- --runInBand
~~~

## 12. Adding another HomeStack screen

1. Add a route constant to StaticVariables.ts.
2. Add the route and parameters to HomeStackParamList.
3. Create the screen module and style file.
4. Add a Stack.Screen to HomeStack.tsx.
5. Configure its header in HomeStack.tsx.
6. Navigate using the constant, never a route string literal.
7. Add a focused test.
8. Run TypeScript, lint, and Jest.

## 13. Adding another tab

1. Add a tab route constant to StaticVariables.ts.
2. Add the route to MainTabParamList.
3. Create the tab screen module.
4. Add a Tab.Screen to TabStack.tsx.
5. Configure tabBarLabel, tabBarIcon, and its header there.
6. Use Colors.ts and theme.ts for styling.
7. Add a test for the screen or its data.

## 14. title, headerTitle, and tabBarLabel

- title is a general screen-title fallback.
- headerTitle controls the navigation-header content and can render a custom component.
- tabBarLabel controls the text shown for a bottom tab.

For Offers:

~~~tsx
headerTitle: renderOffersHeader,
tabBarLabel: 'Offers',
~~~

The header says 🏷️ Today's Offers, while the tab label says Offers.

## 15. Answers to the task questions

### 1. What happens if headerShown: false is removed?

The outer tab navigator displays its header and the nested HomeStack displays its header too. The result is two headers.

### 2. Open a drink, switch to Profile, then tap Home. Which screen appears?

Drink Detail appears because HomeStack preserves its navigation state while another tab is active.

### 3. While on Drink Detail, tap the Home tab icon again. What happens?

Nothing changes by default. The Home tab is already selected, so the nested stack remains on Drink Detail.

### 4. Why is the tab bar visible on Drink Detail?

The tab navigator is the parent navigator. Drink Detail belongs to HomeStack, which is rendered inside the Home tab above the parent tab bar.

### 5. Why use offers.length instead of 3?

offers.length always represents the current number of offers. The badge stays correct when offers are added or removed.

### 6. What is the difference between title, headerTitle, and tabBarLabel?

title is a general title fallback. headerTitle controls the header content. tabBarLabel controls the bottom-tab label.

## 16. Complete file-by-file explanation

This section follows the actual imports in the project. A file normally does one of four jobs:

- It defines data.
- It defines a screen or reusable component.
- It defines navigation.
- It defines styles or types.

### Root files

#### App.tsx

Flow:

~~~text
App.tsx
├── SafeAreaProvider
├── StatusBar
└── Navigation
~~~

What the code does:

1. Imports React Native's StatusBar.
2. Imports SafeAreaProvider so screens avoid notches and system bars.
3. Imports Navigation from src/services/Navigation.
4. Renders Navigation inside SafeAreaProvider.

App.tsx does not know about Home, Offers, Profile, or Drink Detail. That responsibility belongs to the navigation layer.

#### package.json

This file defines the project scripts and dependencies:

- react-native runs the native app.
- @react-navigation/native provides the navigation foundation.
- @react-navigation/native-stack provides stack navigation.
- @react-navigation/bottom-tabs provides the bottom-tab navigator.
- react-native-safe-area-context provides SafeAreaProvider and SafeAreaView.
- react-native-screens improves native screen handling.
- typescript and Jest support type checking and tests.

The Android workflow uses:

~~~bash
npm start
npm run android
~~~

#### tsconfig.json

tsconfig.json tells TypeScript to check every .ts and .tsx file while excluding node_modules and Pods. The command npx tsc --noEmit checks the code without creating build files.

#### jest.config.js

jest.config.js configures Jest for React Native. Its transformIgnorePatterns allow React Native and React Navigation packages to be transformed during tests.

### Navigation files

#### src/services/Navigation/index.tsx

Imports:

- NavigationContainer from React Navigation.
- TabStack from the local TabStack file.

Output:

~~~text
NavigationContainer
└── TabStack
~~~

This file is intentionally small. It is the single entry point for navigation and does not contain individual screens.

#### src/services/Navigation/types.ts

This file contains no UI. It defines the contracts used by both navigators:

- HomeStackParamList describes routes inside HomeStack.
- MainTabParamList describes the three bottom tabs.
- NavigatorScreenParams connects the Home tab type to the nested HomeStack type.

The screen components also import HomeStackParamList so calls to navigation.navigate and useRoute are checked by TypeScript.

#### src/services/Navigation/TabStack.tsx

This file owns the bottom tabs.

Imports:

- createBottomTabNavigator creates the tab navigator.
- StaticVariables supplies route names.
- HomeStack is the nested navigator for the Home tab.
- Offers and Profile are the other tab screens.
- offers supplies the badge count.
- HeaderTitle supplies custom tab-screen headers.
- Colors supplies navigator colors.
- MainTabParamList supplies the tab type.

Important data flow:

~~~text
offers.ts
   └── offers array
       ├── tabBarBadge: offers.length
       └── Offers screen receives the same array through its import
~~~

The Home tab has headerShown: false because HomeStack owns its headers. Offers and Profile keep the tab navigator header and configure their custom HeaderTitle components.

The renderHomeIcon, renderOffersIcon, and renderProfileIcon functions return the emoji shown in the tab bar.

#### src/services/Navigation/HomeStack.tsx

This file owns the stack inside the Home tab.

Imports:

- createNativeStackNavigator creates the native stack.
- Home, CoffeeMenu, DrinkDetail, and Notes are registered as stack screens.
- HeaderTitle provides the Home, Notes, and Coffee Menu header content.
- Colors provides stack header and screen background colors.
- HomeStackParamList types the stack.

Important data flow:

~~~text
HomeStack
├── Home
│   ├── navigate(CoffeeMenu)
│   └── navigate(Notes)
├── CoffeeMenu
│   └── navigate(DrinkDetail, { drinkId })
├── DrinkDetail
│   └── setOptions({ title: drink.name })
└── Notes
~~~

The screenOptions object defines shared stack styling once. Individual options only choose the title content for a particular screen.

#### src/preference/StaticVariables.ts

This file is a central route-name dictionary. It exports one object with as const, so each value keeps its exact string type instead of becoming a general string.

Consumers:

- TabStack uses the three tab constants.
- HomeStack uses the four HomeStack constants.
- Home uses CoffeeMenu and Notes constants.
- CoffeeMenu uses DrinkDetail.
- DrinkDetail uses the DrinkDetail constant when typing its route.

### Shared navigation component

#### src/components/Navigation/HeaderTitle/index.tsx

This component receives two props:

~~~tsx
type HeaderTitleProps = {
  emoji: string;
  title: string;
};
~~~

It renders one horizontal View containing two Text elements. The navigator supplies the props, and the component supplies the visual structure.

Data flow:

~~~text
HomeStack or TabStack
    └── emoji + title props
        └── HeaderTitle
            ├── emoji Text
            └── title Text
~~~

#### src/components/Navigation/HeaderTitle/style.ts

This file styles HeaderTitle. It imports theme rather than writing color or spacing values directly:

- container makes the emoji and title appear in a row.
- emoji controls emoji size and right spacing.
- title controls text color, size, and weight.

### Theme files

#### src/theme/Colors.ts

This file owns raw color values. It is the lowest-level theme file.

Consumers include:

- HomeStack header colors.
- TabStack header and tab-bar colors.
- theme.ts.

No screen should need to know the hexadecimal values.

#### src/theme/theme.ts

This file imports Colors and adds shared non-color tokens:

- spacing for padding and margins.
- radius for rounded corners.
- fontSize for common text sizes.

Most screen style files import theme and use theme.colors, theme.spacing, theme.radius, and theme.fontSize.

#### src/modules/Notes/theme.ts

This file re-exports the shared theme:

~~~ts
export { theme } from '../../theme/theme';
~~~

The Notes components already import ../theme, so this small re-export preserves their existing import paths while making them use the global theme.

### Data files

#### src/models/data/drinks.ts

This file defines the Drink type and exports the drinks array.

Each drink has:

- id: route identity.
- name: displayed name and Drink Detail header.
- price: formatted on the menu and detail screen.
- description: shown on Drink Detail.
- imageUrl: remote image source.

Consumers:

~~~text
drinks.ts
├── CoffeeMenu
│   └── renders every drink
└── DrinkDetail
    └── finds one drink by route.params.drinkId
~~~

#### src/models/data/offers.ts

This file defines the Offer type and exports the offers array.

Consumers:

~~~text
offers.ts
├── TabStack
│   └── uses offers.length for the badge
└── Offers
    └── renders title and description for every item
~~~

Keeping data outside screen files makes the data reusable and keeps rendering code focused on layout.

### Home screen files

#### src/modules/Home/index.tsx

Home is a screen component. It imports:

- Pressable, Text, and View for UI.
- SafeAreaView for device safe areas.
- useNavigation for navigation actions.
- NativeStackNavigationProp<HomeStackParamList> for type safety.
- StaticVariables for route names.
- styles for layout.

When the Coffee menu button is pressed:

~~~text
Pressable onPress
    └── navigation.navigate(PAGE_COFFEE_MENU)
        └── HomeStack changes from Home to CoffeeMenu
~~~

When My notes is pressed, the same flow navigates to PAGE_NOTES.

Home does not own the header. HomeStack supplies the header configuration.

#### src/modules/Home/style.ts

This file converts theme tokens into React Native StyleSheet values. It controls the Home screen background, typography, buttons, pressed opacity, and footer.

It imports theme from src/theme/theme, so visual values flow like this:

~~~text
Colors.ts
    └── theme.ts
        └── Home/style.ts
            └── Home/index.tsx
~~~

### Coffee Menu files

#### src/modules/CoffeeMenu/index.tsx

CoffeeMenu imports:

- drinks from models/data/drinks.
- DrinkRow for one list row.
- HomeStackParamList for typed navigation.

Its FlatList receives the entire drinks array. For each drink, renderItem creates a DrinkRow and passes:

~~~tsx
drink={item}
onPress={() =>
  navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, {
    drinkId: item.id,
  })
}
~~~

CoffeeMenu owns the navigation decision, while DrinkRow only displays the item and calls the supplied onPress callback.

#### src/modules/CoffeeMenu/components/DrinkRow.tsx

DrinkRow receives two props:

- drink: the data to display.
- onPress: the action to call when the row is pressed.

It renders the image, name, hint, and price. It does not import useNavigation and does not know which route will open. This keeps the row reusable.

Data flow:

~~~text
drinks array
    └── CoffeeMenu renderItem
        └── DrinkRow drink prop
            └── user presses row
                └── DrinkRow calls onPress
                    └── CoffeeMenu navigates to DrinkDetail
~~~

#### src/modules/CoffeeMenu/style.ts

This file styles the menu list, header text, drink card, image, name, hint, and price. It uses shared theme colors and spacing where applicable.

### Drink Detail files

#### src/modules/DrinkDetail/index.tsx

DrinkDetail reads the route and navigation objects:

- useRoute reads the incoming drinkId.
- RouteProp<HomeStackParamList, PAGE_DRINK_DETAIL> types the route.
- useNavigation provides setOptions.
- drinks.find locates the selected drink.

Data flow:

~~~text
CoffeeMenu
    └── { drinkId: '2' }
        └── HomeStack route params
            └── DrinkDetail useRoute()
                └── drinks.find(item => item.id === drinkId)
                    ├── Image uses imageUrl
                    ├── Text uses name
                    ├── Text uses price
                    └── Text uses description
~~~

If no matching drink exists, the data array is empty and ListEmptyComponent displays the unavailable message. The header also receives the safe fallback title Drink detail.

#### src/modules/DrinkDetail/style.ts

This file styles the detail background, image, card, labels, name, price, description, and unavailable state.

### Offers files

#### src/modules/Offers/index.tsx

Offers imports the shared offers array and passes it to FlatList. It does not navigate and does not make cards pressable.

For each item:

~~~text
offer item
    ├── item.title
    └── item.description
        └── Text elements inside a View card
~~~

#### src/modules/Offers/style.ts

This file styles the Offers safe area, list padding, offer cards, titles, and descriptions using theme tokens.

### Profile files

#### src/modules/Profile/index.tsx

Profile contains display-only JSX. It renders:

1. An initials circle.
2. The profile name.
3. The email.
4. The favourite drink.
5. The membership year.

There is no data import because the task asks for the values to be typed directly into the screen.

#### src/modules/Profile/style.ts

This file controls the profile layout, initials circle, profile text, email, and detail rows. It uses theme colors and spacing.

### Notes files

Notes is a small feature with a screen, a custom hook, three child components, types, and styles.

#### src/modules/Notes/index.tsx

Notes is the feature coordinator. It owns temporary form state:

- text: current input value.
- editingId: which note is being edited.
- modalVisible: whether the form is open.
- error: validation message.

It also consumes the state and actions returned by useNotes:

~~~text
useNotes()
├── notes
├── searchText
├── addNote
├── updateNote
├── deleteNote
├── lastDeleted
└── undoDelete
~~~

Notes passes those values to child components:

~~~text
Notes
├── SearchBar
│   └── searchText + setSearchText
├── NoteItem
│   └── note + edit/delete callbacks
└── NoteForm
    └── text + save/cancel/change callbacks
~~~

The Notes FlatList renders the filtered notes. Its header contains the search bar and New note button. Its empty state depends on totalNotes:

- totalNotes is zero: no notes have ever been added.
- totalNotes is greater than zero: the current search has no matches.

#### src/modules/Notes/hooks/useNotes.ts

useNotes owns the note data and note operations.

State:

- notes is the complete note list.
- searchText is the current filter.
- lastDeleted stores the deleted note and its original index for undo.

Filtering:

~~~text
notes
    └── filter by note.text and searchText
        └── returned as notes to the Notes screen
~~~

addNote:

1. Trims the input.
2. Rejects empty text by returning false.
3. Creates an id from Date.now().
4. Adds the new note at the beginning.
5. Returns true.

updateNote:

1. Trims the input.
2. Rejects empty text.
3. Maps through notes.
4. Replaces only the matching note.

deleteNote:

1. Finds the note and its index.
2. Stores both in lastDeleted.
3. Removes the note from notes.
4. Starts the four-second undo timer through useEffect.

undoDelete:

1. Stops if there is no lastDeleted value.
2. Avoids inserting a duplicate.
3. Inserts the deleted note at its previous position.
4. Clears lastDeleted.

#### src/modules/Notes/types.ts

This file defines:

- Note: id and text.
- DeletedNote: the deleted Note plus its original index.

These types make the hook and NoteItem props explicit.

#### src/modules/Notes/components/SearchBar.tsx

SearchBar is a controlled TextInput:

~~~text
Notes searchText
    └── value prop
        └── TextInput
            └── onChangeText
                └── Notes setSearchText
~~~

It does not own search state.

#### src/modules/Notes/components/NoteItem.tsx

NoteItem displays one Note and creates two local actions:

- Edit calls onEdit(note).
- Delete calls onDelete(note.id).

It renders those actions with a horizontal FlatList. The parent Notes screen decides what edit and delete actually do.

#### src/modules/Notes/components/NoteForm.tsx

NoteForm is a controlled modal form. Notes supplies:

- visible.
- value.
- isEditing.
- error.
- onChangeText.
- onSave.
- onCancel.

The form does not directly change the notes array. It calls onSave, and Notes decides whether to call addNote or updateNote.

#### src/modules/Notes/style.ts

This is the complete Notes StyleSheet. It styles the list, search input, modal, buttons, undo banner, note cards, and action text.

#### src/modules/Notes/theme.ts

This is a compatibility re-export of the shared theme. Existing Notes child components can keep importing ./theme while using the same global tokens as the other modules.

### Test files

Tests verify behavior without requiring a human to tap every control:

- App.test.tsx checks that the root app renders.
- navigation.test.tsx checks route constants and drink data.
- Home.test.tsx checks that the two Home buttons navigate to the correct routes.
- CoffeeMenu.test.tsx checks that a row sends only drinkId to Drink Detail.
- DrinkDetail.test.tsx checks the dynamic header title and unavailable state.
- Offers.test.tsx checks that all offer titles and descriptions render.
- Notes.test.tsx checks add, update, search, delete, and undo behavior through useNotes.

The normal verification flow is:

~~~bash
npx tsc --noEmit
npm run lint
npm test -- --runInBand
~~~

## 17. Complete data-flow examples

### Example A: app launch

~~~text
App.tsx
  → Navigation
    → NavigationContainer
      → TabStack
        → initialRouteName: PAGE_HOME_TAB
          → HomeStack
            → initialRouteName: PAGE_HOME
              → Home
~~~

### Example B: Home to Coffee Menu

~~~text
Home button press
  → Home useNavigation()
    → PAGE_COFFEE_MENU
      → HomeStack changes active route
        → CoffeeMenu renders
          → CoffeeMenu imports drinks
            → FlatList renders DrinkRow for every drink
~~~

### Example C: Coffee Menu to Drink Detail

~~~text
DrinkRow press
  → onPress callback owned by CoffeeMenu
    → navigate(PAGE_DRINK_DETAIL, { drinkId: item.id })
      → DrinkDetail reads route.params.drinkId
        → finds the matching drink in drinks.ts
          → renders details
          → sets header title to drink.name
~~~

### Example D: Home to Notes

~~~text
My notes button press
  → navigate(PAGE_NOTES)
    → HomeStack renders Notes
      → Notes calls useNotes()
        → useNotes returns note state and actions
          → Notes passes state/actions to SearchBar, NoteItem, and NoteForm
~~~

### Example E: Offers tab

~~~text
TabStack imports offers
  ├── offers.length
  │   └── badge shows 3
  └── Offers screen imports offers
      └── FlatList renders three offer cards
~~~

The badge and the screen use the same data source, so they cannot accidentally disagree unless the data itself is changed.

### Example F: Theme flow

~~~text
Colors.ts
  → theme.ts
    → screen style files
      → style props in screen components
        → rendered UI
~~~

Navigation files use Colors directly for navigator-level styles. Screen styles use theme for shared layout and color tokens.

