# CoffeeNotes Food Menu: FlashList, Hook, and Screen Explanation

## 1. How FlashList works

The Food Menu uses Shopify FlashList from the @shopify/flash-list package, version 2.3.3.

FlashList is a virtualized list. It renders the rows needed on screen and reuses row views while scrolling instead of keeping every row mounted at once. This is more efficient than rendering a large number of normal React Native views.

The data flow is:

~~~text
FoodMenu screen
    ↓
useRecipes hook loads recipe data
    ↓
recipes array is passed to FlashList
    ↓
FlashList renders each recipe with RecipeRow
    ↓
Scrolling near the end calls loadMore()
    ↓
Pulling down calls refresh()
~~~

## 2. Complete explanation of useRecipes.ts

File: src/modules/FoodMenu/hooks/useRecipes.ts

### Imports

~~~ts
import { useCallback, useEffect, useRef, useState } from 'react';
~~~

- useState stores values that affect the UI.
- useEffect performs the initial API request and reload requests.
- useCallback keeps loadFirstPage stable between renders.
- useRef stores a value without causing a re-render. It prevents duplicate pagination requests.

~~~ts
import {
  addRecipe,
  getApiErrorStatus,
  getRecipes,
} from '../../../services/Api';
~~~

These API functions are used as follows:

- getRecipes(skip) retrieves one page of recipes.
- addRecipe(name, cuisine) creates a new dish.
- getApiErrorStatus(error) reads an Axios HTTP status code.

~~~ts
import type { RecipeSummary } from '../../../services/Api/types';
~~~

RecipeSummary is the lightweight type used by the list:

~~~ts
{
  id: number;
  name: string;
  image?: string;
  cuisine: string;
  rating?: number;
}
~~~

The Food Menu does not need full recipe details such as ingredients and instructions.

### Return type

~~~ts
type UseRecipesResult = {
  recipes: RecipeSummary[];
  total: number;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string;
  loadMoreError: string;
  reload: () => void;
  refresh: () => void;
  loadMore: () => Promise<void>;
  addDish: (name: string, cuisine: string) => Promise<boolean>;
};
~~~

This documents everything returned by the hook.

- recipes: recipes currently displayed by FlashList.
- total: total number of recipes available on the server.
- loading: first-page loading state.
- refreshing: pull-to-refresh state.
- loadingMore: pagination state.
- error: initial-load or add-dish error.
- loadMoreError: pagination-only error.
- reload: retries the first request.
- refresh: reloads the first page for pull-to-refresh.
- loadMore: requests the next page.
- addDish: adds a dish and returns whether it succeeded.

Separate loading flags allow different UI indicators for initial loading, pull-to-refresh, and pagination. Separate error values allow the existing list to remain visible when only pagination fails.

### State variables

~~~ts
const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
~~~

Stores the recipes displayed by FlashList. It starts empty because the API has not returned data yet.

~~~ts
const [total, setTotal] = useState(0);
~~~

Stores the server-side total used to decide when pagination is complete.

~~~ts
const [loading, setLoading] = useState(true);
~~~

Starts as true so the initial loading indicator can appear immediately.

~~~ts
const [refreshing, setRefreshing] = useState(false);
const [loadingMore, setLoadingMore] = useState(false);
~~~

These track pull-to-refresh and next-page loading independently from the initial request.

~~~ts
const [error, setError] = useState('');
const [loadMoreError, setLoadMoreError] = useState('');
~~~

An empty string means that the corresponding request has no error.

~~~ts
const [nextSkip, setNextSkip] = useState(0);
~~~

Stores the offset used by the next pagination request. The first request uses skip = 0; after 10 records, the next request normally uses skip = 10.

~~~ts
const [reloadKey, setReloadKey] = useState(0);
~~~

This is not displayed. Incrementing it causes the effect that loads the first page to run again.

~~~ts
const loadingMoreRef = useRef(false);
~~~

This is an immediate duplicate-request guard. FlashList can call onEndReached more than once while scrolling. A ref changes synchronously and does not require a React re-render.

### loadFirstPage

~~~ts
const loadFirstPage = useCallback(async (isRefreshing: boolean) => {
~~~

This loads the first page. The argument tells the function whether to show the refresh indicator or the initial-loading indicator.

~~~ts
if (isRefreshing) {
  setRefreshing(true);
} else {
  setLoading(true);
}
~~~

Pull-to-refresh uses refreshing; the initial load and retry use loading.

~~~ts
setError('');
setLoadMoreError('');
~~~

A new first-page request starts with a clean error state. Reloading the first page also replaces the list, so an old pagination error is no longer relevant.

~~~ts
const response = await getRecipes(0);
setRecipes(response.recipes);
setTotal(response.total);
setNextSkip(response.skip + response.recipes.length);
~~~

The request always starts at offset zero. The returned recipes replace the current list, the server total is saved, and the next offset is calculated from the actual response length.

Using response.skip + response.recipes.length is safer than blindly adding the requested limit because the server may return fewer records.

~~~ts
} catch (requestError) {
  console.log(requestError);
  setError('We could not load the dishes. Please try again.');
} finally {
  if (isRefreshing) {
    setRefreshing(false);
  } else {
    setLoading(false);
  }
}
~~~

The raw error is logged for development, while the user receives a friendly message. The finally block turns off the correct spinner whether the request succeeds or fails.

### Initial loading and retry effect

~~~ts
useEffect(() => {
  loadFirstPage(false);
}, [loadFirstPage, reloadKey]);
~~~

This runs when the screen mounts and whenever reloadKey changes.

reloadKey gives the retry button a simple way to trigger the effect again. loadFirstPage is wrapped in useCallback so it remains stable in the dependency list.

### loadMore

~~~ts
const loadMore = async () => {
~~~

FlashList calls this when the user gets near the end.

~~~ts
if (loading || refreshing || loadingMoreRef.current || nextSkip >= total) return;
~~~

No request is made when the first page is loading, a refresh is active, another pagination request is active, or nextSkip has reached the server total.

~~~ts
loadingMoreRef.current = true;
setLoadingMore(true);
setLoadMoreError('');
~~~

The ref blocks duplicate calls immediately, the state displays the footer spinner, and the old pagination error is cleared.

~~~ts
const response = await getRecipes(nextSkip);
setRecipes(previousRecipes => [...previousRecipes, ...response.recipes]);
setTotal(response.total);
setNextSkip(response.skip + response.recipes.length);
~~~

The next page is requested using the current offset. The functional state update preserves existing recipes and appends new ones. The total and next offset are then updated.

~~~ts
} catch (requestError) {
  console.log(requestError);
  setLoadMoreError("Couldn't load more");
} finally {
  loadingMoreRef.current = false;
  setLoadingMore(false);
}
~~~

If pagination fails, the already-loaded recipes remain visible and only the footer shows the retry state. The ref and spinner are reset in finally.

### Pull-to-refresh

~~~ts
const refresh = () => {
  if (loading || refreshing || loadingMoreRef.current) return;

  loadFirstPage(true);
};
~~~

This is connected to FlashList's onRefresh. It prevents overlapping requests and then loads page zero using the refresh indicator. The returned first page replaces the current recipes.

### Full reload

~~~ts
const reload = () => setReloadKey(previousKey => previousKey + 1);
~~~

Incrementing reloadKey causes the effect to call loadFirstPage(false) again. This is used by the initial-load Try again button.

### Adding a dish

~~~ts
const addDish = async (name: string, cuisine: string) => {
~~~

This sends a new dish to the API.

~~~ts
const trimmedName = name.trim();
if (trimmedName === '') return false;
~~~

Leading and trailing whitespace is removed. An empty name is rejected. The screen validates this too, but the hook repeats the check so the hook remains safe when called directly.

~~~ts
const addedRecipe = await addRecipe(trimmedName, cuisine.trim());
setRecipes(previousRecipes => [addedRecipe, ...previousRecipes]);
setError('');
return true;
~~~

The cleaned values are sent to the API. The returned recipe is placed at the top of the list immediately, so another list request is unnecessary. The hook clears the main error and returns true to the screen.

~~~ts
} catch (requestError) {
  console.log(requestError);
  setError(
    getApiErrorStatus(requestError) === 404
      ? "This dish isn't on the server."
      : 'We could not add the dish. Please try again.',
  );
  return false;
}
~~~

A 404 receives a specific message. Other failures receive a generic message. Returning false tells the screen not to clear the form.

### Returned values

~~~ts
return {
  recipes,
  total,
  loading,
  refreshing,
  loadingMore,
  error,
  loadMoreError,
  reload,
  refresh,
  loadMore,
  addDish,
};
~~~

The hook exposes state and behavior to FoodMenu. total is returned even though the current screen does not destructure it; the hook uses it to stop pagination.

## 3. Complete explanation of FoodMenu/index.tsx

File: src/modules/FoodMenu/index.tsx

### Imports

~~~ts
import React, { useState } from 'react';
~~~

React supports JSX and useState stores the form values and local form error.

~~~ts
import { FlashList } from '@shopify/flash-list';
~~~

This is the virtualized list used for the recipe collection.

~~~ts
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
~~~

These provide loading indicators, clickable buttons, text, and layout containers.

~~~ts
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
~~~

These provide typed navigation to Recipe Detail.

~~~ts
import { SafeAreaView } from 'react-native-safe-area-context';
~~~

This keeps the screen content out of status-bar and device-notch areas.

~~~ts
import StaticVariables from '../../preference/StaticVariables';
import type { RootStackParamList } from '../../services/Navigation/types';
~~~

The first import supplies route constants. The second gives TypeScript the route names and parameter types. Recipe Detail expects a numeric recipeId.

~~~ts
import AddDishForm from './components/AddDishForm';
import RecipeRow from './components/RecipeRow';
import useRecipes from './hooks/useRecipes';
import styles from './style';
~~~

These provide the form, one recipe row, the data hook, and Food Menu styles.

### Component and typed navigation

~~~ts
export default function FoodMenu() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
~~~

This defines the screen and gives it a navigation object whose routes and parameters are checked by TypeScript.

### Form state

~~~ts
const [name, setName] = useState('');
const [cuisine, setCuisine] = useState('');
const [formError, setFormError] = useState('');
~~~

These are controlled-form values:

- name is the dish name.
- cuisine is the cuisine.
- formError is the local validation message.

### Hook state and actions

~~~ts
const {
  recipes,
  loading,
  refreshing,
  loadingMore,
  error,
  loadMoreError,
  reload,
  refresh,
  loadMore,
  addDish,
} = useRecipes();
~~~

The screen receives list data, loading/error states, and the functions needed by FlashList and the form. API logic stays inside the hook; this file focuses on rendering and interactions.

### Form submission

~~~ts
const handleSubmit = async () => {
  if (name.trim() === '') {
    setFormError('Dish name cannot be empty.');
    return;
  }

  const added = await addDish(name, cuisine);
  if (added) {
    setName('');
    setCuisine('');
    setFormError('');
  }
};
~~~

The screen performs immediate form validation. If the name is valid, it calls the hook. The form is cleared only when the hook returns true; failed requests leave the entered values available for correction or retry.

## 4. FlashList configuration

~~~tsx
<SafeAreaView style={styles.safeArea}>
  <FlashList
~~~

FlashList is the main scrollable container for the heading, form, recipe rows, and loading/error states.

### Data

~~~tsx
data={recipes}
~~~

The array returned by the hook becomes FlashList's data source. FlashList uses each element to call renderItem.

### Stable item keys

~~~tsx
keyExtractor={recipe => recipe.id.toString()}
~~~

The recipe ID is used as a stable key. This helps FlashList reuse rows correctly when pages are appended, a dish is prepended, or data is refreshed.

### Content styling

~~~tsx
contentContainerStyle={styles.list}
~~~

This applies the list padding, including bottom padding so the last row is not flush against the screen edge.

### Pagination

~~~tsx
onEndReached={loadMore}
onEndReachedThreshold={0.5}
~~~

When the user approaches the end, FlashList calls loadMore. A threshold of 0.5 means the callback can run when the end is about half a visible viewport away.

The hook's guards ensure that this callback does not create overlapping requests and does not request data after all recipes are loaded.

### Pull-to-refresh

~~~tsx
refreshing={refreshing}
onRefresh={refresh}
~~~

These connect FlashList's native refresh control to the hook:

1. The user pulls down.
2. FlashList calls refresh.
3. The hook sets refreshing to true.
4. FlashList shows its refresh spinner.
5. Page zero is requested and replaces the list.
6. The hook sets refreshing to false.

## 5. FlashList header

~~~tsx
ListHeaderComponent={
  <>
    <Text style={styles.title}>Food menu</Text>
    <Text style={styles.subtitle}>Discover something delicious.</Text>
~~~

The header appears above the recipe rows but remains part of the same scrollable content.

### Add-dish form

~~~tsx
<AddDishForm
  name={name}
  cuisine={cuisine}
  error={formError}
  onChangeName={value => {
    setName(value);
    if (formError !== '') setFormError('');
  }}
  onChangeCuisine={setCuisine}
  onSubmit={handleSubmit}
/>
~~~

The parent owns the form state and passes it down:

- name, cuisine, and error are displayed values.
- onChangeName updates the name and clears an old validation error.
- onChangeCuisine updates the cuisine.
- onSubmit starts validation and the API call.

### Add error when the list already contains recipes

~~~tsx
{recipes.length > 0 && error !== '' && (
  <Text style={styles.errorText}>{error}</Text>
)}
~~~

When an add request fails while recipes are already visible, the main error is shown below the form. When the list is completely empty, the empty-state component handles the main error instead.

## 6. Rendering each recipe

~~~tsx
renderItem={({ item }) => (
  <RecipeRow
    recipe={item}
    onPress={() =>
      navigation.navigate(StaticVariables.PAGE_RECIPE_DETAIL, {
        recipeId: item.id,
      })
    }
  />
)}
~~~

FlashList calls renderItem for each visible recipe. RecipeRow displays the image, name, cuisine, rating, and a fallback when no image exists.

When a row is pressed, only the recipe ID is passed to Recipe Detail. The detail screen can then request the full recipe. This keeps the Food Menu response small because it loads summaries rather than full recipe objects.

## 7. Empty-list behavior

~~~tsx
ListEmptyComponent={
  loading ? (
    <ActivityIndicator
      color={styles.loading.color}
      testID="foodMenuLoading"
    />
  ) : error !== '' ? (
    <View style={styles.stateContainer}>
      <Text style={styles.stateText}>{error}</Text>
      <Pressable onPress={reload}>
        <Text style={styles.retryButtonText}>Try again</Text>
      </Pressable>
    </View>
  ) : (
    <Text style={styles.stateText}>No dishes yet</Text>
  )
}
~~~

This chooses one of three states when recipes is empty:

1. While the first request is active, show the loading spinner.
2. If the first request failed, show the error and a button that calls reload.
3. If loading finished successfully but there are no recipes, show “No dishes yet”.

The loading indicator has a testID so automated tests can find it.

## 8. Footer behavior

~~~tsx
ListFooterComponent={
  loadingMore ? (
    <View style={styles.loadingFooter}>
      <ActivityIndicator
        color={styles.loading.color}
        size="small"
        testID="foodMenuLoadingMore"
      />
    </View>
  ) : loadMoreError !== '' ? (
    <View style={styles.stateContainer}>
      <Text style={styles.stateText}>{loadMoreError}</Text>
      <Pressable onPress={loadMore}>
        <Text style={styles.retryButtonText}>Retry</Text>
      </Pressable>
    </View>
  ) : null
}
~~~

The footer has three possible states:

1. While the next page loads, show a small spinner below existing rows.
2. If pagination fails, show the error and call loadMore again when the user presses Retry.
3. Otherwise, render nothing.

Existing recipe rows remain visible during pagination and pagination errors.

## 9. Responsibilities of each file

| File | Responsibility |
|---|---|
| useRecipes.ts | API requests, pagination, refresh, loading states, errors, and adding dishes |
| index.tsx | Screen layout, form state, FlashList configuration, and navigation |
| RecipeRow.tsx | Rendering one recipe |
| AddDishForm.tsx | Rendering the form |
| style.ts | Visual styling |
| Api/index.ts | Axios requests to DummyJSON |

The FlashList is configured in index.tsx, but its data-management behavior comes from the hook:

~~~text
useRecipes manages the data.
FoodMenu gives that data to FlashList.
FlashList decides which rows to render.
RecipeRow displays each visible row.
~~~

