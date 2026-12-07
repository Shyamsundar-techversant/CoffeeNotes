# CoffeeNotes: How Data Passes Between Screens

CoffeeNotes uses three main ways to move or share data:

1. Navigation parameters for data sent to a new screen.
2. Shared imported data for common read-only data.
3. React state and hooks for data owned by one screen.

## 1. Navigation parameters

The Coffee Menu sends the selected drink ID to Drink Detail:

```tsx
navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, {
  drinkId: item.id,
});
```

The flow is:

```text
CoffeeMenu
  -> user presses a DrinkRow
  -> sends { drinkId: "2" }
  -> DrinkDetail receives the route
  -> DrinkDetail finds the matching drink
  -> DrinkDetail renders the details
```

Drink Detail reads the value with `useRoute`:

```tsx
const route = useRoute<
  RouteProp<RootStackParamList, typeof StaticVariables.PAGE_DRINK_DETAIL>
>();

const drink = drinks.find(item => item.id === route.params?.drinkId);
```

Only the ID is passed between screens. The complete drink object is looked up from the shared `drinks` array. This keeps the route small and gives Coffee Menu and Drink Detail one source of truth.

The route parameter is typed in `src/services/Navigation/types.ts`:

```ts
[StaticVariables.PAGE_DRINK_DETAIL]: { drinkId: string };
```

This allows TypeScript to catch missing or incorrectly shaped parameters.

## 2. Home navigation

Home is rendered inside the bottom-tab navigator, but Coffee Menu and Notes belong to the outer root stack.

Home sends the user to those root-stack routes:

```tsx
navigation.navigate(StaticVariables.PAGE_COFFEE_MENU);
navigation.navigate(StaticVariables.PAGE_NOTES);
```

Home uses `CompositeNavigationProp` because it needs both navigation types:

```text
TabStack
  -> Home
       -> RootStack.CoffeeMenu
       -> RootStack.Notes
```

No data is required for these two routes, so their parameter type is `undefined`.

## 3. Shared imported data

Some screens use the same local data by importing it directly:

```tsx
import { drinks } from '../../models/data/drinks';
```

The shared files are:

- `src/models/data/drinks.ts` — used by Coffee Menu and Drink Detail.
- `src/models/data/offers.ts` — used by Offers and TabStack.

The Offers tab badge is calculated from the same data:

```tsx
tabBarBadge: offers.length,
```

Adding or removing an offer changes both the rendered offer list and the badge count.

## 4. Screen-owned state

Screens do not automatically share their local `useState` values. State belongs to the component that created it unless it is moved into a shared parent, context, store, or backend.

The Notes screen owns its form state:

```tsx
const [text, setText] = useState('');
const [editingId, setEditingId] = useState<string | null>(null);
const [modalVisible, setModalVisible] = useState(false);
```

The Notes screen gets note operations from `useNotes`:

```tsx
const {
  notes,
  addNote,
  updateNote,
  deleteNote,
  undoDelete,
} = useNotes();
```

Child components receive values and callbacks through props:

```text
Notes
  -> NoteForm receives text and onSave
  -> NoteItem receives note and onEdit/onDelete
  -> SearchBar receives searchText and onChangeText
```

For example, `NoteItem` does not own the full notes list. It calls `onDelete(note.id)`, and the parent/hook updates the list.

## 5. Navigation context

Components can access navigation without receiving it manually through props:

```tsx
const navigation = useNavigation();
```

This reads the navigation object from React Navigation context. It is used by components such as `MenuButton` to dispatch drawer actions.

## 6. Complete data flow example

Opening a drink follows this sequence:

```text
drinks.ts
  -> CoffeeMenu imports drinks
  -> FlatList renders each drink
  -> DrinkRow calls onPress
  -> CoffeeMenu sends drinkId through navigation
  -> DrinkDetail reads route.params.drinkId
  -> DrinkDetail searches drinks.ts
  -> DrinkDetail renders the matching drink
```

The key rule is:

```text
Use navigation params for screen-to-screen values.
Use shared modules for common data.
Use hooks/state for behavior owned by a screen.
Use props and callbacks between a screen and its child components.
```
