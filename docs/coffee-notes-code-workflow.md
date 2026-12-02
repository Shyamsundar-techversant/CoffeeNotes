# CoffeeNotes: Code and Workflow Guide

This guide explains how the CoffeeNotes app satisfies the React Navigation and Coffee Menu route-param assignment.

## 1. What the app contains

The app has four native-stack screens:

1. Home: the first screen, with Coffee menu and My notes buttons.
2. Notes: the existing notes app moved out of App.tsx.
3. Coffee Menu: a list of four drinks with photo, name and price.
4. Drink Detail: the selected drink's photo, name, price and description.

The implementation also demonstrates:

- React Navigation 7 and the native stack.
- NavigationContainer.
- A central route-name constants file.
- TypeScript route-param typing.
- Passing only drinkId to Drink Detail.
- Reading params with useRoute.
- Setting the detail header title from the selected drink.

## 2. Folder structure

    App.tsx
    src/
      preference/
        StaticVariables.ts
      services/
        Navigation/
          index.tsx
          RootStack.tsx
          types.ts
      models/
        data/
          drinks.ts
      modules/
        Home/
          index.tsx
          style.ts
        Notes/
          index.tsx
          style.ts
          theme.ts
          types.ts
          components/
            NoteForm.tsx
            NoteItem.tsx
            SearchBar.tsx
          hooks/
            useNotes.ts
        CoffeeMenu/
          index.tsx
          style.ts
          components/
            DrinkRow.tsx
        DrinkDetail/
          index.tsx
          style.ts

The organization follows one important rule:

- Code used by one screen stays inside that screen's module.
- Code used by multiple screens goes outside the screen modules.
- The drink list is shared by Coffee Menu and Drink Detail, so it lives in models/data/drinks.ts.

## 3. Application startup workflow

### Step 1: App.tsx

App.tsx contains only application-level setup:

    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <Navigation />
    </SafeAreaProvider>

SafeAreaProvider helps screens avoid notches, status bars and other unsafe areas. Navigation is responsible for the actual screens.

### Step 2: NavigationContainer

src/services/Navigation/index.tsx renders:

    <NavigationContainer>
      <RootStack />
    </NavigationContainer>

NavigationContainer stores and manages the current navigation state. RootStack defines which screens are available.

### Step 3: RootStack

RootStack creates a typed native stack:

    const Stack = createNativeStackNavigator<RootStackParamList>();

The stack starts at Home:

    initialRouteName={StaticVariables.PAGE_HOME}

It also applies the coffee-themed colors:

- Background: #211817
- Light header and text color: #F8EBDD
- Warm brown cards and controls are defined by each screen's style.ts.

## 4. Route names and TypeScript params

### StaticVariables.ts

src/preference/StaticVariables.ts contains every route name:

    const StaticVariables = {
      PAGE_HOME: 'Home',
      PAGE_NOTES: 'Notes',
      PAGE_COFFEE_MENU: 'CoffeeMenu',
      PAGE_DRINK_DETAIL: 'DrinkDetail',
    } as const;

Screens use StaticVariables.PAGE_COFFEE_MENU instead of writing route strings directly. This prevents spelling differences between screen registration and navigation calls.

### RootStackParamList

src/services/Navigation/types.ts connects every route to its params:

    export type RootStackParamList = {
      [StaticVariables.PAGE_HOME]: undefined;
      [StaticVariables.PAGE_NOTES]: undefined;
      [StaticVariables.PAGE_COFFEE_MENU]: undefined;
      [StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
    };

undefined means that the route accepts no params. Drink Detail is the only screen that requires a param, and that param is a string called drinkId.

## 5. Home workflow

File: src/modules/Home/index.tsx

Home gets a typed navigation object:

    const navigation = useNavigation<HomeNavigationProp>();

The Coffee menu button pushes Coffee Menu onto the stack:

    navigation.navigate(StaticVariables.PAGE_COFFEE_MENU);

The My notes button pushes Notes:

    navigation.navigate(StaticVariables.PAGE_NOTES);

The native back button or the header back button returns to the previous screen.

## 6. Coffee Menu workflow

### Shared drink data

File: src/models/data/drinks.ts

The Drink type defines the shape of each drink:

    export type Drink = {
      id: string;
      name: string;
      price: number;
      description: string;
      imageUrl: string;
    };

The exported drinks array contains Latte, Cappuccino, Iced Mocha and Cold Brew. Coffee Menu and Drink Detail import the same array, so there is one source of truth.

### Rendering the list

File: src/modules/CoffeeMenu/index.tsx

Coffee Menu passes drinks to FlatList:

    <FlatList
      data={drinks}
      keyExtractor={drink => drink.id}
      renderItem={({ item }) => ...}
    />

FlatList renders one row for each drink. The stable drink id is used as the list key instead of the array index.

### DrinkRow

File: src/modules/CoffeeMenu/components/DrinkRow.tsx

DrinkRow receives:

    type DrinkRowProps = {
      drink: Drink;
      onPress: () => void;
    };

It displays the image, name and formatted price. It does not navigate by itself. Coffee Menu owns the navigation flow and passes an onPress callback to the row.

## 7. Route-param workflow

When a row is pressed, Coffee Menu sends only the drink id:

    navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, {
      drinkId: item.id,
    });

The complete flow is:

    drinks.ts
      |
      v
    CoffeeMenu renders FlatList
      |
      | user taps a DrinkRow
      v
    Drink Detail receives { drinkId: item.id }
      |
      | drinks.find(item => item.id === drinkId)
      v
    Drink Detail renders the matching drink

### Why send drinkId instead of the whole drink?

The id is a small, stable reference to the data. Drink Detail can look up the current drink from the shared data source. Passing the complete object would duplicate data in navigation state and could make the screen display stale data if the source changes.

### Reading the param

Drink Detail uses the required typed route pattern:

    const route = useRoute<
      RouteProp<RootStackParamList, typeof StaticVariables.PAGE_DRINK_DETAIL>
    >();

It finds the matching drink:

    const drink = drinks.find(item => item.id === route.params?.drinkId);

The screen also has an unavailable fallback, so an invalid id does not cause a render crash.

### Header title

Drink Detail updates the native stack header with useLayoutEffect:

    navigation.setOptions({ title: drink?.name ?? 'Drink detail' });

Selecting Latte therefore changes the header title to Latte.

## 8. Image workflow

Each drink has a direct HTTPS image URL in drinks.ts:

    <Image source={{ uri: drink.imageUrl }} style={styles.rowImage} />

Every remote image needs:

1. A direct https:// image URL.
2. An explicit width and height in its style.

Without dimensions, React Native cannot determine the image's layout size, so the image may not appear. The menu uses rowImage and Drink Detail uses a larger image style.

## 9. Notes workflow

File: src/modules/Notes/index.tsx

Notes is registered as a normal stack screen:

    <Stack.Screen name={StaticVariables.PAGE_NOTES} component={Notes} />

The Notes screen coordinates the UI:

- Opens and closes the add/edit modal.
- Stores the current form text.
- Tracks which note is being edited.
- Shows validation errors.
- Connects the hook to the visual components.

### useNotes.ts

File: src/modules/Notes/hooks/useNotes.ts

The hook owns note state and operations:

- addNote(text) adds a trimmed non-empty note.
- updateNote(id, text) edits a note if the new text is not empty.
- deleteNote(id) removes a note and remembers its position.
- undoDelete() restores a deleted note to its previous position.
- setSearchText(value) filters notes by their text.

The hook returns filtered notes for display and totalNotes to distinguish between no notes and no search matches.

### Notes components

- NoteForm.tsx renders the add and edit modal.
- NoteItem.tsx renders one note and its Edit and Delete actions.
- SearchBar.tsx renders the search input.

The components receive typed props from Notes and do not own the entire Notes workflow.

### Notes state lifetime

Notes are currently stored in React state, not persistent storage. If a note is added and the Notes screen is popped by going back to Home, the screen is removed from the stack and its local state is discarded. Opening My notes again starts with an empty list.

Persistent notes would require storage or shared state, such as AsyncStorage, Context or a state-management store. That is outside this task because the existing Notes behavior was preserved.

## 10. Install and run workflow

Use React Native CLI commands from PowerShell:

    cd D:/my-projects/CoffeeNotes
    yarn install
    yarn start

In a second terminal:

    cd D:/my-projects/CoffeeNotes
    yarn android

The first command starts the React Native development server. The second builds and installs the Android app on a connected emulator or device.

The required packages are listed in package.json:

- @react-navigation/native
- @react-navigation/native-stack
- react-native-screens
- react-native-safe-area-context

For a Windows project, install dependencies from PowerShell. That creates Windows command shims such as node_modules/.bin/react-native.cmd, which are required by yarn start and yarn android.

## 11. Verification workflow

Run these commands from the project directory:

    npx tsc --noEmit
    yarn test --runInBand
    yarn lint

They check:

- TypeScript compilation, including route-param types.
- Navigation, Home, Coffee Menu, Drink Detail and Notes behavior.
- Code style and common JavaScript/TypeScript issues.

## 12. Assignment questions answered

### 1. Why send drinkId instead of the whole drink?

The id is a small stable reference. Drink Detail looks up the current drink from the shared drinks array instead of duplicating the entire object in navigation state.

### 2. What happens if drinkId is removed from navigate?

TypeScript reports an error because Drink Detail requires an object containing drinkId: string. The route-param type prevents incomplete navigation data.

### 3. Where does a note go after returning to Home?

It disappears after Notes is popped because useNotes stores notes in local component state. Opening Notes again creates a new Notes component with an empty state.

### 4. What happens if PAGE_DRINK_DETAIL changes to 'Drink'?

The route registrations, navigation calls and route-param typing all use StaticVariables.PAGE_DRINK_DETAIL. Therefore, changing the value in the constants file updates the route everywhere that uses the constant.

### 5. What happens if image width and height are removed?

The remote image may not appear because React Native cannot determine its layout size. The image style provides the required dimensions.

### 6. Why is drinks.ts in models/data?

Both Coffee Menu and Drink Detail use the drink list. Keeping it in models/data provides one shared data source and avoids duplicating the array inside a screen module.

## 13. End-to-end user flow

    App.tsx
      |
      v
    NavigationContainer
      |
      v
    RootStack starts at Home
      |
      +--> Coffee menu
      |      |
      |      v
      |    CoffeeMenu renders drinks
      |      |
      |      v
      |    DrinkRow sends { drinkId }
      |      |
      |      v
      |    DrinkDetail finds and displays the drink
      |
      +--> My notes
             |
             v
           Notes screen
             |
             +--> useNotes adds, edits, searches, deletes and restores notes
             |
             v
           Back returns to Home

