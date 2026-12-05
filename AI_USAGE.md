# AI Usage Disclosure (`AI_USAGE.md`)

This document describes how AI coding tools were used while designing and building **Bookora** for IN3210 Assignment 2, along with specific cases where AI-generated output was reviewed, corrected, or changed.

---

## Tools Used

- **Antigravity (AI coding assistant)** with the **Figma MCP plugin** — used for inspecting Figma design tokens and screen layouts, scaffolding TypeScript screens/components, writing unit test boilerplate, and running diagnostics (`tsc`, `eslint`, `expo-doctor`, `jest`).

---

## How AI Was Used

- Extracting exact Light and Dark design tokens (`color.ts`, `typography.ts`, `spacing.ts`) from the Bookora Figma Foundation sheets (`Bookora · Gold & Paper`).
- Implementing reusable UI primitives (`src/components/common/`) and feature screens (`auth`, `books`, `favourites`) following a feature-based architecture.
- Reviewing code against assignment requirements, setting up Jest configuration for `jest-expo`, and drafting documentation structure.

Every generated file was reviewed, type-checked (`npx tsc --noEmit`), linted (`npx eslint .`), tested (`npm test`), and verified via Expo Metro bundling before committing in feature-based branches and Pull Requests.

---

## Cases Where AI Output Was Corrected or Changed

### 1. Replacing Outdated Palette Tokens with the Figma Gold & Paper Light/Dark System
- **What happened:** The initial codebase (`src/theme/color.ts`) had a single light-only Navy/Sage/Terracotta palette (`#17243A`, `#6D8B74`, `#D97757`), and early scaffolding assumed static light colors.
- **Correction & Why:** After inspecting both Figma Foundation frames (`Light` and `Dark`), `src/theme/color.ts` was redesigned into typed `lightColors` and `darkColors` semantic palettes (`Paper #F3F2EE`, `Ink #171717`, `Gold #A96C08`, Dark `#090909` / `#191919` / `#D69A27`) and paired with a persistent `ThemeProvider` (`src/theme/ThemeContext.tsx`) and `userInterfaceStyle: "automatic"` in `app.json`.

### 2. Fixing React 19 ESLint Rule Violations (`react-hooks/refs` & `react-hooks/set-state-in-effect`)
- **What happened:** Initial implementations of `BookSkeletonCard.tsx` accessed `useRef(new Animated.Value(1)).current` during render, and `SearchScreen.tsx` / `RootNavigator.tsx` called `setState` synchronously inside `useEffect` hooks.
- **Correction & Why:** React 19's stricter hook lint rules flagged both patterns as unsafe/cascading renders. `BookSkeletonCard.tsx` was changed to `useState(() => new Animated.Value(1))`, `SearchScreen.tsx` was updated to derive state changes from route param updates cleanly, and `RootNavigator.tsx` was refactored to track `pendingWorkIdRef` via `useRef` with a `useCallback` flush handler.

### 3. Fixing 3-Column Bookshelf Overflow on Narrow Android Devices & Sticky Cover Error State
- **What happened:** The initial `LibraryScreen` used a fixed `106 pt` card width from the `390 pt` Figma canvas (`3 × 106 + 2 × 12 + 48 = 390 pt`), which would clip horizontally on `360 dp` Android phones. Separately, `BookCover` stored a boolean `hasError` state that stayed `true` even if `coverUrl` later updated asynchronously.
- **Correction & Why:** `BookCard` was extended with an optional `width` prop, and `LibraryScreen`, `SearchScreen`, and `OnboardingScreen` were updated to compute responsive widths via `useWindowDimensions()`. `BookCover` was changed from a boolean `hasError` to `failedUrl === coverUrl` so newly resolved cover URLs always attempt to render.

### 4. Removing Empty `src/app/` Folder & Updating Jest `transformIgnorePatterns` for RTK/Immer
- **What happened:** Because an unused empty `src/app/` directory existed from initial scaffolding, Expo CLI logged `Using src/app as the root directory for Expo Router` even though the app uses React Navigation via `index.ts` -> `App.tsx`. Later, running `npm test` failed on `favouritesSlice.test.ts` because `immer` (used inside `@reduxjs/toolkit`) ships ESM syntax ignored by `jest-expo`'s default `transformIgnorePatterns`.
- **Correction & Why:** Removed the empty `src/app/` directory so Metro cleanly targets `index.ts`, and configured `jest.config.js` to include `@reduxjs/toolkit|immer|react-redux` in `transformIgnorePatterns` plus the `@/*` path alias mapper, bringing all 4 test suites (26 tests) to pass.

### 5. Making `BookDetails` Strictly ID-Driven & Supporting Expo Go Deep Links
- **What happened:** Early navigation passed an optional `initialBook` object alongside `workId` to `BookDetailsScreen`, and deep linking only registered the `bookora://` prefix (which does not match Expo Go runtime URLs `exp://.../--/book/<id>`).
- **Correction & Why:** Narrowed `RootStackParamList['BookDetails']` strictly to `{ workId: string }` so the Details screen always fetches its own work and author data from Open Library by ID, added `Linking.createURL('/')` via `expo-linking`, and added `POST /users/add` to `dummyJsonApi.ts` for registration compliance.
