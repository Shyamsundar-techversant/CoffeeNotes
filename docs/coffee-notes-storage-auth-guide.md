# CoffeeNotes Storage and Authentication Guide

## 1. Feature overview

CoffeeNotes now has two persistent behaviors:

- Notes are saved locally with MMKV and remain available after leaving the Notes screen or closing the app.
- Login uses DummyJSON. The returned access token is stored securely in the device Keychain.

When the app starts, it checks the Keychain before showing the main application. The user sees:

1. A loading spinner while the token is checked.
2. The Login screen when no token exists.
3. The existing Drawer, Tabs, Home, Notes, menus, and profile screens when a token exists.

Login and logout do not call `navigate()` or `reset()`. The navigation tree changes automatically when the token in `AuthContext` changes.

## 2. Main concepts

### MMKV

MMKV is fast, synchronous local storage. It is used for normal app data such as Notes.

The Notes array is converted to text before saving:

```ts
storage.set(StaticVariables.KEY_NOTES, JSON.stringify(notes));
```

It is converted back to an array when the hook starts:

```ts
const parsedNotes: unknown = JSON.parse(savedNotes);
```

MMKV is not used for the access token because it is not encrypted by default.

### Keychain

Keychain is encrypted operating-system storage for secrets. It is used for the DummyJSON access token.

`react-native-keychain` requires a username and password for `setGenericPassword`. CoffeeNotes uses the fixed service name as the username and the access token as the password:

```ts
await Keychain.setGenericPassword(StaticVariables.KEYCHAIN_SERVICE, token);
```

The password entered on Login is never saved. Only the returned access token is stored.

### React Context

`AuthContext` holds authentication state that is needed by both navigation and screens:

```ts
type AuthContextValue = {
  token: string | null;
  isLoading: boolean;
  signIn: (token: string) => void;
  signOut: () => Promise<void>;
};
```

This avoids passing the token through every screen. Components call `useAuth()` to read the current authentication state or trigger sign out.

### Authentication-based navigation

`RootStack` renders different screens based on `token`:

```text
AuthProvider starts
       |
       v
Read token from Keychain
       |
       +-- isLoading ----------------> ActivityIndicator
       |
       +-- token is null ------------> Login only
       |
       +-- token exists -------------> Drawer + Tabs + app screens
```

The authenticated and unauthenticated navigators have different keys. When the token changes, the navigator is recreated, so the previous authenticated navigation history cannot be reached with the Android Back button after logout.

## 3. New and changed files

| File | Responsibility |
| --- | --- |
| `package.json` | Adds MMKV, Nitro Modules, and Keychain dependencies. |
| `package-lock.json` | npm lockfile entries for the new packages. |
| `yarn.lock` | Yarn lockfile entries for the new packages and `nitro-core`. |
| `src/preference/StaticVariables.ts` | Stores the Login route, Notes key, and Keychain service name. |
| `src/handler/Storage/index.ts` | Creates the single MMKV instance. |
| `src/handler/Token/index.ts` | Owns all Keychain access. |
| `src/services/Api/index.ts` | Owns Axios and the DummyJSON login request. |
| `src/services/Api/types.ts` | Defines `LoginResponse`. |
| `src/services/Context/AuthContext.tsx` | Loads the saved token and exposes auth actions. |
| `src/services/Navigation/index.tsx` | Wraps navigation with `AuthProvider`. |
| `src/services/Navigation/RootStack.tsx` | Chooses loading, Login, or the authenticated app. |
| `src/services/Navigation/types.ts` | Adds the Login route to `RootStackParamList`. |
| `src/modules/Login/index.tsx` | Login form, validation, request handling, and sign in. |
| `src/modules/Login/style.ts` | Login screen styles. |
| `src/modules/Notes/hooks/useNotes.ts` | Loads and saves Notes using MMKV. |
| `src/modules/Profile/index.tsx` | Displays the logout action. |
| `src/modules/Profile/style.ts` | Logout button styles. |
| `jest.setup.js` | Mocks native MMKV and Keychain modules for Jest. |
| `__tests__/Api.test.ts` | Covers the login API request. |
| `__tests__/navigation.test.tsx` | Covers the new Login route and storage key. |

The imports are intentionally separated:

```text
Storage handler  -> react-native-mmkv
Token handler    -> react-native-keychain
API service      -> axios
```

No other application file imports those libraries directly.

## 4. Constants

`src/preference/StaticVariables.ts` contains the shared values:

```ts
const StaticVariables = {
  KEYCHAIN_SERVICE: 'CoffeeNotes',
  KEY_NOTES: 'notes',
  // route names...
  PAGE_LOGIN: 'Login',
} as const;
```

Using constants prevents the same storage key or route name from being typed differently in multiple files.

## 5. MMKV storage workflow

### Storage instance

`src/handler/Storage/index.ts` creates one MMKV instance:

```ts
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV();

export default storage;
```

Only this file knows which storage library is being used.

### Loading Notes

`useNotes` uses a lazy `useState` initializer. The initializer runs once when the hook starts:

```ts
const [notes, setNotes] = useState<Note[]>(() => {
  const savedNotes = storage.getString(StaticVariables.KEY_NOTES);
  if (!savedNotes) return [];

  try {
    const parsedNotes: unknown = JSON.parse(savedNotes);
    return Array.isArray(parsedNotes) ? (parsedNotes as Note[]) : [];
  } catch {
    return [];
  }
});
```

If there is no saved value, the hook starts with an empty list. Invalid saved JSON also safely falls back to an empty list.

### Saving Notes

Every change to the Notes array triggers this effect:

```ts
useEffect(() => {
  storage.set(StaticVariables.KEY_NOTES, JSON.stringify(notes));
}, [notes]);
```

The existing add, edit, delete, undo, and search behavior remains in the Notes hook. The Notes screen itself does not need to know about MMKV.

### Notes workflow

```text
User adds/edits/deletes a note
          |
          v
setNotes updates React state
          |
          v
useEffect runs because notes changed
          |
          v
JSON.stringify(notes)
          |
          v
MMKV stores the text under KEY_NOTES
```

When Notes opens again, the reverse process reads the text and parses it.

## 6. Keychain token workflow

### Token handler

`src/handler/Token/index.ts` is the only application file that imports Keychain:

```ts
export const saveToken = async (token: string): Promise<void> => {
  await Keychain.setGenericPassword(StaticVariables.KEYCHAIN_SERVICE, token);
};

export const getToken = async (): Promise<string | null> => {
  const credentials = await Keychain.getGenericPassword();
  return credentials ? credentials.password : null;
};

export const clearToken = async (): Promise<void> => {
  await Keychain.resetGenericPassword();
};
```

`getGenericPassword()` returns `false` when no credential exists. The handler converts that result into `null`, which is easier for the rest of the app to use.

## 7. App startup workflow

`Navigation` wraps the navigation container in `AuthProvider`:

```tsx
<AuthProvider>
  <NavigationContainer>
    <RootStack />
  </NavigationContainer>
</AuthProvider>
```

When `AuthProvider` mounts, it reads Keychain once:

```ts
useEffect(() => {
  let isMounted = true;

  getToken()
    .then(savedToken => {
      if (!isMounted) return;
      setToken(savedToken);
      setIsLoading(false);
    })
    .catch(() => {
      if (!isMounted) return;
      setIsLoading(false);
    });

  return () => {
    isMounted = false;
  };
}, []);
```

The loading state prevents a brief incorrect Login screen from appearing while Keychain is still being checked.

## 8. Login workflow

### User interaction

The Login screen contains:

- Username input.
- Password input with `secureTextEntry`.
- Log in button.
- Per-field required validation.
- Loading spinner while the request is running.
- Friendly request errors.

### Validation

Before the API request, the screen checks both fields:

```ts
const nextUsernameError = username.trim() === '' ? 'Username is required' : '';
const nextPasswordError = password === '' ? 'Password is required' : '';

if (nextUsernameError || nextPasswordError) return;
```

This prevents an empty form from sending a network request.

### API request

`src/services/Api/index.ts` sends the credentials to DummyJSON:

```ts
export const loginUser = async (
  username: string,
  password: string,
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', { username, password });
  return response.data;
};
```

The Axios instance already uses `https://dummyjson.com` as its base URL and has a 10-second timeout.

### Success

After a successful response:

```ts
const response = await loginUser(username.trim(), password);
await saveToken(response.accessToken);
signIn(response.accessToken);
```

The token is saved before authentication state changes. Once `signIn` updates the context, `RootStack` renders the authenticated app and Home becomes the starting screen.

### Errors

The API service exposes the Axios status without importing Axios into the Login screen:

```ts
getApiErrorStatus(error) === 400
  ? 'Wrong username or password'
  : 'Unable to log in. Check your internet connection and try again.'
```

The Login button is disabled and shows a spinner while the request is pending, preventing duplicate submissions.

## 9. Authenticated navigation workflow

`RootStack` checks `token` after loading completes:

```tsx
<Stack.Navigator
  key={token ? 'authenticated' : 'unauthenticated'}
  initialRouteName={token ? StaticVariables.PAGE_DRAWER : StaticVariables.PAGE_LOGIN}
>
  {token && <Stack.Screen name={StaticVariables.PAGE_DRAWER} component={DrawerStack} />}
  {!token && <Stack.Screen name={StaticVariables.PAGE_LOGIN} component={Login} />}
</Stack.Navigator>
```

The authenticated branch includes the existing Drawer, Coffee Menu, Notes, Drink Detail, Food Menu, and Recipe Detail screens. The unauthenticated branch includes only Login.

The navigation key is important. When the token changes, React Navigation receives a new navigator tree instead of keeping the old authenticated stack in history.

## 10. Logout workflow

The Profile screen uses `useAuth()`:

```tsx
const { signOut } = useAuth();

<Pressable onPress={signOut}>
  <Text>Log out</Text>
</Pressable>
```

`signOut` performs both required operations:

```ts
signOut: async () => {
  await clearToken();
  setToken(null);
}
```

The sequence is:

```text
Tap Log out
      |
      v
resetGenericPassword()
      |
      v
AuthContext sets token to null
      |
      v
Authenticated navigator is removed
      |
      v
Login screen appears
```

Because the authenticated navigator is removed, Android Back cannot return to Home or Profile after logout.

## 11. Why Login does not call navigate

Calling `navigate('Home')` after Login would leave authentication and navigation state responsible for the same transition. It could also leave old screens in the back stack.

This implementation has one source of truth:

```text
Keychain token -> AuthContext token -> RootStack branch
```

Login only changes the token state. Logout only removes the token and changes the token state. Navigation follows that state.

## 12. Native dependency rebuild

MMKV, Nitro Modules, and Keychain contain native Android/iOS code. Installing them or changing their versions requires a native rebuild:

```bash
yarn install
yarn android
```

Restarting Metro alone is not enough. The Android environment must also have:

- A working Java installation with `JAVA_HOME` configured.
- Android SDK tools, including `adb`.
- An emulator running or a physical Android device connected.

## 13. Testing and verification

The implementation includes native-module Jest mocks in `jest.setup.js`:

- MMKV is represented by an in-memory `Map`.
- Keychain methods are mocked as async functions.

This allows JavaScript tests to run without loading native Android modules.

Useful checks:

```bash
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```

The Android manual checks are:

1. Open the app with no Keychain token and confirm Login appears without Drawer or Tabs.
2. Submit empty fields and confirm field-level messages appear.
3. Submit invalid credentials and confirm `Wrong username or password` appears.
4. Disable the network and confirm a friendly error appears.
5. Log in with a valid DummyJSON user and confirm Home appears.
6. Close and reopen the app and confirm it opens directly on Home.
7. Add, edit, delete, and undo Notes.
8. Close and reopen the app and confirm Notes remain.
9. Log out and confirm Login appears.
10. Press Android Back after logout and confirm the authenticated app does not return.

## 14. Current limitation and possible next step

DummyJSON access tokens expire. The current startup flow checks whether a token exists, not whether it is still valid.

A future improvement could call `/auth/me` on startup or intercept a `401` response from the API. If the token is rejected, the app can clear Keychain and let `AuthContext` show Login again.
