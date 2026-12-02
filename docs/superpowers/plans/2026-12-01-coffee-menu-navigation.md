# Coffee Menu Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the starter CoffeeNotes app into a typed four-screen React Navigation app with a themed Home screen, relocated Notes screen, coffee menu, and drink detail route params.

**Architecture:** `App.tsx` will only render the navigation entry point. A `src/services/Navigation` layer will own the `NavigationContainer`, native stack, and route types; screen-specific code will live under `src/modules`. The existing NoteApp behavior will be moved into the Notes module with import paths adjusted, while shared drink data will live in `src/models/data/drinks.ts`.

**Tech Stack:** React Native 0.88.1, TypeScript, React Navigation 7 native stack, `react-native-safe-area-context`, Jest, and remote HTTPS images.

**Spec:** User-provided CoffeeNotes Day 12 task in the conversation.

## Global Constraints

- Use React Navigation 7 with `@react-navigation/native` and `@react-navigation/native-stack`.
- Use `StaticVariables.PAGE_*` for every route name; no route-name string literals in navigation code.
- Pass only `{ drinkId: string }` to Drink Detail.
- Type route params with `RootStackParamList`; do not use `any`.
- Preserve Notes add, edit, delete, search, and undo behavior.
- Use `https://` image URLs and explicit image dimensions.
- Keep `App.tsx` limited to rendering the navigation entry point.
- Use the coffee mockup's espresso, cream, caramel, and muted brown palette without trying to reproduce the mockup pixel-for-pixel.

## Review Focus

- A missing or invalid `drinkId` must not crash Drink Detail; it should render a clear unavailable state.
- Returning from Notes to Home and reopening Notes must retain notes because the Notes screen remains mounted in the stack.
- Changing one route constant must update all navigation references through computed route keys.
- Every remote image must have dimensions and an HTTPS URL so it renders on Android.
- The Notes module must retain the existing filtering, edit/delete, and undo behavior after relocation.

### Task 1: Navigation dependencies and route contract

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `jest.config.js`
- Create: `src/preference/StaticVariables.ts`
- Create: `src/services/Navigation/types.ts`
- Create: `src/services/Navigation/RootStack.tsx`
- Create: `src/services/Navigation/index.tsx`
- Test: `__tests__/App.test.tsx`, `__tests__/navigation.test.tsx`

**Interfaces:**
- Produces `StaticVariables`, `RootStackParamList`, and the navigation entry point consumed by `App.tsx`.

- [x] Install `@react-navigation/native`, `@react-navigation/native-stack`, and the native-stack peer packages with Yarn-compatible package metadata.
- [x] Add the four route constants and the exact param contract: Home, Notes, and Coffee Menu receive no params; Drink Detail receives `{ drinkId: string }`.
- [x] Add a native stack whose first screen is Home and whose other screens are Notes, Coffee Menu, and Drink Detail; configure Drink Detail's title from its route param after its screen is implemented.
- [x] Update the app render test to assert that the navigation root can render without the starter `NewAppScreen`.
- [x] Run the focused Jest test and TypeScript compiler, expecting the screen imports to be completed by later tasks before the final green run.

### Task 2: Move the Notes screen without changing behavior

**Files:**
- Create: `src/modules/Notes/index.tsx`, `src/modules/Notes/style.ts`, `src/modules/Notes/types.ts`
- Create: `src/modules/Notes/components/NoteForm.tsx`, `src/modules/Notes/components/NoteItem.tsx`, `src/modules/Notes/components/SearchBar.tsx`
- Create: `src/modules/Notes/hooks/useNotes.ts`
- Create: `src/modules/Notes/theme.ts`

**Interfaces:**
- Produces the default `Notes` screen component for the navigation stack and a typed `Note` model local to the Notes module.

- [x] Copy the existing NoteApp screen behavior into `src/modules/Notes/index.tsx`, changing only paths, local typing, and theme values needed by the coffee palette.
- [x] Move the three Notes components, hook, styles, and theme into the Notes folder; convert the JavaScript hook to TypeScript with explicit note and return types, preserving its state behavior.
- [x] Add focused tests for adding, updating, deleting/undoing, and searching notes using the extracted hook or screen behavior without changing user-visible semantics.
- [x] Run the Notes tests and the full Jest suite before adding coffee screens.

### Task 3: Home, Coffee Menu, shared drink data, and row component

**Files:**
- Create: `src/modules/Home/index.tsx`, `src/modules/Home/style.ts`
- Create: `src/modules/CoffeeMenu/index.tsx`, `src/modules/CoffeeMenu/style.ts`
- Create: `src/modules/CoffeeMenu/components/DrinkRow.tsx`
- Create: `src/models/data/drinks.ts`

**Interfaces:**
- `Drink` has `id`, `name`, `price`, `description`, and `imageUrl`.
- `DrinkRow` receives `{ drink, onPress }` and never performs navigation itself.
- Coffee Menu uses `NativeStackNavigationProp<RootStackParamList>` and sends only `drinkId`.

- [x] Add the four specified drinks with direct HTTPS photo links and the exact ids, names, prices, and descriptions from the task.
- [x] Build Home with two themed buttons: “Coffee menu” navigates to Coffee Menu and “My notes” navigates to Notes.
- [x] Build Coffee Menu as a scrollable list of all four drinks, showing a dimensioned image, name, and formatted price in each row.
- [x] Add focused tests that Home exposes both actions and Coffee Menu calls navigation with `{ drinkId }`, not the whole drink object.

### Task 4: Drink Detail route params and final app wiring

**Files:**
- Create: `src/modules/DrinkDetail/index.tsx`, `src/modules/DrinkDetail/style.ts`
- Modify: `src/services/Navigation/RootStack.tsx`, `App.tsx`, `android/app/src/main/java/com/coffeenotes/MainActivity.kt`
- Test: `__tests__/DrinkDetail.test.tsx`, `__tests__/Home.test.tsx`, `__tests__/CoffeeMenu.test.tsx`, `__tests__/Notes.test.tsx`

**Interfaces:**
- Drink Detail reads params with `useRoute<RouteProp<RootStackParamList, typeof StaticVariables.PAGE_DRINK_DETAIL>>()`.
- Drink Detail finds its drink from `drinks` by `route.params.drinkId` and renders image, name, price, and description.

- [x] Render the selected drink detail with a large dimensioned image and coffee-themed card layout.
- [x] Set the native stack header title to the selected drink name, with a safe fallback for an unknown id.
- [x] Wire the four screens into the stack and reduce `App.tsx` to the navigation entry point plus the required safe-area provider.
- [x] Add a route-param test proving the detail screen displays the drink selected by id and that an unknown id uses the fallback state.
- [x] Run `npx tsc --noEmit`, the full Jest suite, and the standard React Native lint command.

## Final Verification

- [x] Confirm Home is the initial screen and both buttons navigate correctly.
- [x] Confirm Notes still supports add, edit, delete, undo, and search after returning from Home.
- [x] Confirm Coffee Menu renders all four drinks and each row opens the matching detail screen.
- [x] Confirm Drink Detail's header uses the drink name and only `drinkId` crosses the route boundary.
- [x] Confirm `npx tsc --noEmit` passes with no errors.

## Implementation Amendments

- Added the `react-native-screens` fragment factory registration in `MainActivity.kt` so Android activity restoration is safe with the native stack.
- Updated Jest's transform allow-list for `@react-navigation/*` ESM packages and added focused behavior tests for navigation, route params, and Notes operations.
- Kept Notes state local to the Notes screen to preserve the existing NoteApp behavior; reopening after a popped screen starts a fresh Notes instance, as covered by the task's learning question.

