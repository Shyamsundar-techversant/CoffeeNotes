# CoffeeNotes Bottom Tabs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Home, Offers, and Profile bottom tabs while preserving the existing Home, Coffee Menu, Drink Detail, and Notes flow.

**Architecture:** `Navigation` renders a typed bottom-tab navigator. The Home tab nests a renamed `HomeStack` containing the existing four screens. Shared layout tokens live in `src/theme/theme.ts`, with all color values defined in `src/theme/Colors.ts`; navigator headers use one shared `HeaderTitle` component.

**Tech Stack:** React Native 0.88.1, TypeScript, React Navigation 7 bottom tabs/native stack, FlatList, Jest.

## Global Constraints

- Use `StaticVariables` for every route name.
- Use `createNativeStackNavigator<HomeStackParamList>()` and `createBottomTabNavigator<MainTabParamList>()`.
- Do not add `any` or route-name string literals.
- Offers must render from `offers.ts` with `FlatList` and use `offers.length` for the badge.
- Header and tab-bar colors must come from `src/theme/Colors.ts`.
- Preserve the existing Home, Coffee Menu, Drink Detail, and Notes behavior.

## Review Focus

- HomeStack must be the only header source inside the Home tab, so the tab screen uses `headerShown: false`.
- The Home tab must preserve its nested stack state when switching tabs.
- Drink Detail must continue setting its title from the selected drink name.
- Offers and Profile must be non-interactive content screens.
- Existing tests and TypeScript compilation must remain green.

### Task 1: Add failing coverage for the tab contract

**Files:**
- Modify: `__tests__/navigation.test.tsx`
- Create: `__tests__/Offers.test.tsx`

- Assert the seven route constants, the three offers, and the Offers screen renders all offer title/description content.
- Run focused tests and confirm failure because the new tab data/screen does not exist yet.

### Task 2: Add shared tokens and tab data/screens

**Files:**
- Create: `src/theme/Colors.ts`
- Create: `src/theme/theme.ts`
- Create: `src/models/data/offers.ts`
- Create: `src/modules/Offers/index.tsx`, `src/modules/Offers/style.ts`
- Create: `src/modules/Profile/index.tsx`, `src/modules/Profile/style.ts`
- Create: `src/components/Navigation/HeaderTitle/index.tsx`, `src/components/Navigation/HeaderTitle/style.ts`
- Modify: existing module styles to consume shared tokens

- Use FlatList for Offers and direct typed profile details for Profile.
- Keep all new colors in `Colors.ts`; use shared spacing, radius, and typography tokens in `theme.ts`.

### Task 3: Split navigation into tabs and HomeStack

**Files:**
- Modify: `src/preference/StaticVariables.ts`
- Modify: `src/services/Navigation/types.ts`
- Create: `src/services/Navigation/HomeStack.tsx`
- Create: `src/services/Navigation/TabStack.tsx`
- Modify: `src/services/Navigation/index.tsx`
- Modify: existing Home/CoffeeMenu/DrinkDetail imports from `RootStackParamList` to `HomeStackParamList`

- Configure the three emoji tabs, Offers badge, shared tab styling, and exact header titles.
- Keep Drink Detail's dynamic title behavior and make the Home tab hide its outer header.

### Task 4: Verify

- Run `npx tsc --noEmit`.
- Run the full `npm test -- --runInBand` suite.
- Run `npm run lint` and report any pre-existing or introduced issues.

