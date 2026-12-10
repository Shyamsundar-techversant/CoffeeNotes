# CoffeeNotes Food Menu: Code, Workflow, Folder Structure, and Concepts

This document explains the Food Menu feature added to CoffeeNotes. The feature loads recipe summaries from DummyJSON, lets the user add a dish, and opens a full Recipe Detail screen.

The feature uses one shared Axios instance, typed API responses, React hooks for async state, and React Navigation route parameters.

## 1. Feature architecture

```text
Home
  |
  | navigation.navigate(PAGE_FOOD_MENU)
  v
RootStack
  |
  +-- FoodMenu
  |     |
  |     +-- useRecipes -> GET /recipes?limit=10&select=...
  |     +-- AddDishForm -> POST /recipes/add
  |     +-- RecipeRow
  |             |
  |             +-- navigation.navigate(PAGE_RECIPE_DETAIL, { recipeId })
  |
  +-- RecipeDetail
        |
        +-- useEffect -> GET /recipes/:recipeId
        +-- renders full recipe
        +-- updates native header title
```

Food Menu and Recipe Detail are registered directly in `RootStack`, alongside Coffee Menu and Notes. They are not inside `TabStack`, so opening either screen places it above the drawer/tabs and the bottom tab bar is hidden automatically.

## 2. Folder structure

```text
src/
├── preference/
│   ├── ConfigSettings.ts             # Shared API base URL
│   └── StaticVariables.ts            # Route-name constants
│
├── services/
│   ├── Api/
│   │   ├── index.ts                  # Axios instance and API functions
│   │   └── types.ts                  # API response types
│   └── Navigation/
│       ├── RootStack.tsx             # Registers FoodMenu and RecipeDetail
│       └── types.ts                  # Adds route parameter types
│
├── modules/
│   ├── Home/
│   │   └── index.tsx                 # Adds the Food menu button
│   ├── FoodMenu/
│   │   ├── index.tsx                 # List screen and screen-level form state
│   │   ├── style.ts                  # Food Menu styles
│   │   ├── components/
│   │   │   ├── AddDishForm.tsx       # Controlled name/cuisine form
│   │   │   └── RecipeRow.tsx         # One recipe list row
│   │   └── hooks/
│   │       └── useRecipes.ts         # Fetch, retry, add, and list state
│   └── RecipeDetail/
│       ├── index.tsx                 # Full recipe request and display
│       └── style.ts                  # Recipe Detail styles

__tests__/
├── Api.test.ts                       # API request contracts
├── FoodMenu.test.tsx                 # Hook and row behavior
├── RecipeDetail.test.tsx             # Detail loading/success/error behavior
├── Home.test.tsx                     # Food menu navigation
└── navigation.test.tsx               # New route constants
```

## 3. Application workflow

### 3.1 Opening Food Menu

The Home screen uses its typed navigation object to open the root-stack route:

```tsx
onPress={() => navigation.navigate(StaticVariables.PAGE_FOOD_MENU)}
```

The route is registered in `RootStack`:

```tsx
<Stack.Screen
  name={StaticVariables.PAGE_FOOD_MENU}
  component={FoodMenu}
  options={{ title: 'Food Menu' }}
/>
```

Because `FoodMenu` is a sibling route of `DrawerStack`, it covers the drawer/tabs while it is active. Back navigation pops Food Menu and reveals the previous tab screen.

### 3.2 Loading the recipe list

When `FoodMenu` mounts, it calls `useRecipes`. The hook's `useEffect` runs an inner async function:

```text
FoodMenu mounts
  -> useRecipes effect runs
  -> loading becomes true
  -> getRecipes() calls the API service
  -> response.recipes is stored in state
  -> loading becomes false
  -> FlatList renders RecipeRow components
```

The API request asks DummyJSON for only the fields required by the list:

```text
GET https://dummyjson.com/recipes
    ?delay=3000
    &limit=10
    &select=name,image,cuisine,rating
```

The 3-second `delay` is applied so the loading state is visible during development and testing. The Axios timeout remains 10 seconds, so a request that takes longer than that fails.

### 3.3 Food Menu states

`FoodMenu` chooses its UI from `recipes`, `loading`, and `error`:

```text
loading === true
  -> ActivityIndicator

loading === false and error !== '' and recipes is empty
  -> friendly error message + Try again button

loading === false and error === '' and recipes is empty
  -> No dishes yet

recipes has items
  -> FlatList of RecipeRow components
```

The form stays at the top of the list through `FlatList`'s `ListHeaderComponent`.

### 3.4 Adding a dish

The add flow is controlled by `FoodMenu` and `AddDishForm`:

```text
User types a name and cuisine
  -> TextInput calls onChangeName/onChangeCuisine
  -> FoodMenu stores values with useState
  -> user presses Add dish
  -> empty name is rejected locally
  -> addDish(name, cuisine) calls addRecipe()
  -> POST request waits 3 seconds
  -> returned dish is inserted at the start of recipes
  -> form fields are cleared
```

The new dish is inserted locally instead of reloading the list:

```tsx
setRecipes(previousRecipes => [addedRecipe, ...previousRecipes]);
```

DummyJSON returns a simulated created record but does not permanently save it. Reloading after the POST would therefore remove the new item immediately.

The added record normally has no image or rating. `RecipeSummary` marks those fields optional, and `RecipeRow` renders a `No photo` box and omits the rating when they are absent.

### 3.5 Opening Recipe Detail

Each `RecipeRow` receives an `onPress` callback from Food Menu. The callback sends only the numeric ID:

```tsx
navigation.navigate(StaticVariables.PAGE_RECIPE_DETAIL, {
  recipeId: item.id,
});
```

The complete recipe object is not passed through navigation. Recipe Detail fetches its own full record, which keeps the route small and makes the detail screen independent of the list fields.

### 3.6 Loading Recipe Detail

Recipe Detail reads the ID from the typed route and calls `getRecipe`:

```text
RecipeDetail receives { recipeId: 1 }
  -> loading becomes true
  -> GET /recipes/1?delay=3000
  -> full recipe is stored
  -> useLayoutEffect sets the header to the recipe name
  -> details are rendered
```

The detail page displays:

- large recipe image;
- name and cuisine;
- difficulty;
- servings;
- preparation time;
- cooking time;
- ingredients as bullet points;
- instructions as numbered steps.

If the locally added dish is opened, DummyJSON returns 404 because the simulated POST was not persisted. The screen displays:

```text
This dish isn't on the server.
```

Other failures display:

```text
We could not load this dish. Please try again.
```

The real error is still sent to `console.log` for debugging, but raw Axios details are never shown to the user.

## 4. Newly added and changed files

### `src/preference/ConfigSettings.ts`

```ts
const ConfigSettings = {
  baseUrl: 'https://dummyjson.com',
};
```

This is the single source of truth for the API base URL. The API service imports it when creating Axios. Keeping the URL in one file prevents different screens from using different server addresses.

### `src/services/Api/types.ts`

This file defines the shapes returned by DummyJSON.

#### `RecipeSummary`

Represents the small object used by Food Menu rows:

```ts
export type RecipeSummary = {
  id: number;
  name: string;
  image?: string;
  cuisine: string;
  rating?: number;
};
```

`image` and `rating` are optional because DummyJSON's simulated POST response does not provide them for a newly added dish.

#### `Recipe`

Represents the full detail object:

```ts
export type Recipe = RecipeSummary & {
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: string;
};
```

The `&` operator combines all `RecipeSummary` fields with the detail-only fields. This avoids repeating `id`, `name`, `image`, `cuisine`, and `rating`.

#### `RecipesResponse`

Represents the wrapper returned by `GET /recipes`:

```ts
export type RecipesResponse = {
  recipes: RecipeSummary[];
  total: number;
  skip: number;
  limit: number;
};
```

### `src/services/Api/index.ts`

This is the only application file that imports Axios.

#### Shared Axios instance

```ts
const api = axios.create({
  baseURL: ConfigSettings.baseUrl,
  timeout: 10000,
});
```

All requests inherit the base URL and 10-second timeout.

#### `getRecipes`

```ts
api.get<RecipesResponse>('/recipes', {
  params: { delay: 3000, limit: 10, select: 'name,image,cuisine,rating' },
});
```

The generic `<RecipesResponse>` tells TypeScript what `response.data` contains. Axios builds the query string from the `params` object.

#### `getRecipe`

```ts
api.get<Recipe>(`/recipes/${id}`, { params: { delay: 3000 } });
```

The numeric ID is inserted into the URL, while the full recipe response is typed as `Recipe`.

#### `addRecipe`

```ts
api.post<RecipeSummary>(
  '/recipes/add',
  { name, cuisine },
  { params: { delay: 3000 } },
);
```

Axios POST arguments are:

1. URL;
2. request body;
3. request configuration.

The delay belongs in the third argument, while `name` and `cuisine` belong in the body.

#### `getApiErrorStatus`

This helper uses `axios.isAxiosError` inside the API boundary and returns the HTTP status when available. Screens and hooks do not import Axios directly. Recipe Detail uses status `404` to distinguish a missing server recipe from a normal network/server error.

### `src/preference/StaticVariables.ts`

Adds two route constants:

```ts
PAGE_FOOD_MENU: 'FoodMenu',
PAGE_RECIPE_DETAIL: 'RecipeDetail',
```

Using constants prevents spelling differences between route registration and navigation calls.

### `src/services/Navigation/types.ts`

Adds the route contracts:

```ts
[StaticVariables.PAGE_FOOD_MENU]: undefined;
[StaticVariables.PAGE_RECIPE_DETAIL]: { recipeId: number };
```

Food Menu accepts no parameters. Recipe Detail requires a numeric `recipeId`, matching DummyJSON's numeric IDs.

### `src/services/Navigation/RootStack.tsx`

Imports and registers `FoodMenu` and `RecipeDetail` as root-stack screens. This placement is important: putting them in `RootStack` instead of `TabStack` makes them open above the tabs, just like Coffee Menu and Notes.

### `src/modules/Home/index.tsx`

Adds the third button:

```tsx
<Pressable
  onPress={() => navigation.navigate(StaticVariables.PAGE_FOOD_MENU)}
>
  <Text>Food menu</Text>
</Pressable>
```

Home already uses a composite navigation type because it is rendered inside tabs but navigates to root-stack screens. The new button reuses that existing navigation setup.

### `src/modules/FoodMenu/hooks/useRecipes.ts`

This hook owns all asynchronous list behavior.

State values:

```ts
const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const [reloadKey, setReloadKey] = useState(0);
```

- `recipes` is the current list.
- `loading` controls the spinner.
- `error` contains a user-friendly message.
- `reloadKey` changes when the user taps Try again.

The hook uses an inner async function because an effect callback itself should not be declared `async`:

```tsx
useEffect(() => {
  const loadRecipes = async () => {
    // request and state updates
  };

  loadRecipes();
}, [reloadKey]);
```

When `reloadKey` changes, the effect loads the list again.

`addDish` trims the name, calls `addRecipe`, prepends the response, and returns a Boolean so the form knows whether to clear its fields. Both list and add failures are logged and converted into friendly messages.

### `src/modules/FoodMenu/index.tsx`

This is the screen/container component. It owns only form values and delegates server/list behavior to `useRecipes`:

```tsx
const [name, setName] = useState('');
const [cuisine, setCuisine] = useState('');
const [formError, setFormError] = useState('');
const { recipes, loading, error, reload, addDish } = useRecipes();
```

It uses `FlatList` for the recipe rows and passes controlled values/callbacks to `AddDishForm`. It also owns the navigation callback that sends only `recipeId` to Recipe Detail.

### `src/modules/FoodMenu/components/AddDishForm.tsx`

This is a presentational controlled form. It does not call the API itself. The parent supplies:

- current `name` and `cuisine` values;
- `onChangeName` and `onChangeCuisine` callbacks;
- an error string;
- `onSubmit`.

This separation keeps API/state decisions in the screen and hook while the form only renders inputs and sends user actions upward.

### `src/modules/FoodMenu/components/RecipeRow.tsx`

Renders one `RecipeSummary`:

- remote image when `recipe.image` exists;
- `No photo` placeholder otherwise;
- recipe name;
- cuisine;
- rating only when `recipe.rating` is defined.

It receives `onPress` from Food Menu instead of importing navigation itself. That keeps the row reusable and presentational.

### `src/modules/FoodMenu/style.ts`

Contains all styles for the Food Menu screen, form, row, fallback image, buttons, loading state, and error/empty states. It uses the existing shared `theme` colors, spacing, and radii.

### `src/modules/RecipeDetail/index.tsx`

This screen reads its typed route:

```tsx
const route = useRoute<
  RouteProp<RootStackParamList, typeof StaticVariables.PAGE_RECIPE_DETAIL>
>();
```

It fetches the full recipe in `useEffect`, stores it in state, and handles loading/error/success branches through conditional rendering.

`useLayoutEffect` updates the native header after the recipe arrives:

```tsx
useLayoutEffect(() => {
  if (recipe) navigation.setOptions({ title: recipe.name });
}, [navigation, recipe]);
```

The screen uses `ScrollView` because the detail content can be longer than the viewport. Ingredients use bullet characters, while instructions use the array index to display numbered steps.

### `src/modules/RecipeDetail/style.ts`

Defines the detail layout: large image, fallback image, information card, metadata facts, section labels, list text, loading, and error styles.

## 5. Main code concepts

### Axios instance

`axios.create` creates one configured HTTP client. Shared configuration is applied once, while each exported function supplies only its endpoint-specific path, parameters, and body.

### Async/await

API functions return Promises. `await` pauses the async function until Axios resolves or rejects. `try/catch/finally` is used to update success, error, and loading state correctly.

### TypeScript generics

Calls such as `api.get<Recipe>()` describe the expected response data. Navigation types describe which routes exist and which parameters they require. These types catch mistakes before runtime.

### React state

`useState` stores values that affect rendering. Updating state triggers a new render, which changes the visible loading, form, list, or error UI.

### `useEffect`

Used for side effects such as API requests after a screen mounts or when `reloadKey` changes. The request function is nested inside the effect rather than making the effect callback itself async.

### `useLayoutEffect`

Used by Recipe Detail for navigation-header configuration. It updates the native header title when the loaded recipe name is available.

### Controlled inputs

`TextInput` values come from React state. `onChangeText` updates that state, so the screen always owns the current form values and can validate or clear them.

### Props and callbacks

Parent components pass data and behavior to child components. For example, Food Menu passes `recipe` and `onPress` to Recipe Row, while Add Dish Form sends input changes and submit actions back to Food Menu.

### Conditional rendering

The screens select different UI branches based on state:

```text
loading -> spinner
error   -> friendly error
empty   -> empty message
data    -> content
```

### Immutable list updates

The added dish is prepended with a new array:

```tsx
setRecipes(previousRecipes => [addedRecipe, ...previousRecipes]);
```

The existing array is not mutated. This lets React detect the new state reliably.

### Optional properties

The `?` in `image?: string` and `rating?: number` means the property may be missing. This models the actual POST response and forces the UI to handle missing values safely.

### `FlatList` and `ScrollView`

- `FlatList` efficiently renders the Food Menu's repeated recipe rows.
- `ScrollView` renders the longer Recipe Detail content containing the image, facts, ingredients, and instructions.

## 6. Testing concepts

### `__tests__/Api.test.ts`

Mocks Axios and verifies the API boundary:

- list request uses `delay: 3000`, `limit: 10`, and the selected fields;
- detail request uses the numeric ID and delay;
- add request uses the correct POST body and delay config.

### `__tests__/FoodMenu.test.tsx`

Tests the hook and row behavior:

- recipes load into state;
- a new dish is prepended;
- the list is not fetched again after adding;
- a failed load exposes the friendly message;
- reload requests the list again;
- missing image/rating fields render the fallback behavior.

### `__tests__/RecipeDetail.test.tsx`

Tests:

- loading indicator;
- full recipe rendering;
- API call receives `recipeId`;
- header title is set from the recipe name;
- 404-specific message;
- generic friendly error message.

### Existing test updates

`Home.test.tsx` verifies the third button navigates to Food Menu. `navigation.test.tsx` verifies the two new route constants are present. Existing Coffee Menu, Notes, Offers, and application mount tests remain in the full suite.

## 7. End-to-end example

```text
User taps Food menu
  -> Home navigates to PAGE_FOOD_MENU
  -> RootStack displays FoodMenu above the tabs
  -> useRecipes calls getRecipes()
  -> Axios adds base URL, delay, limit, and select params
  -> FoodMenu renders 10 RecipeRow components

User taps a row
  -> FoodMenu navigates with { recipeId }
  -> RootStack displays RecipeDetail
  -> RecipeDetail calls getRecipe(recipeId)
  -> Axios waits 3 seconds and requests the full recipe
  -> RecipeDetail sets the header title and renders details

User adds a dish
  -> AddDishForm sends name/cuisine to FoodMenu
  -> FoodMenu validates the name
  -> useRecipes calls addRecipe()
  -> POST response is prepended locally
  -> user can see the new row immediately
  -> opening it requests the server and shows the 404 message
```

## 8. Verification commands

From the project root:

```bash
npm test -- --runInBand
npm run lint
npx tsc --noEmit
```

The API tests also verify that all three network requests carry `delay: 3000`.
