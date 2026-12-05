# Bookora

**IN3210 Mobile Applications Development — Assignment 2: Discovery App**

Bookora is a cross-platform React Native (Expo) book discovery and personal bookshelf app built with TypeScript, Redux Toolkit + RTK Query, React Navigation, and a custom **Gold & Paper** Light/Dark design system.

- **Index Number:** `234031`
- **Domain (last digit `1`):** Books & Reading — powered by the [Open Library API](https://openlibrary.org/developers/api)
- **Twist (2nd-last digit `3`):** Share & Deep Link — share any book and launch Bookora directly onto that book's details screen (`bookora://book/<workId>` and Expo Go `exp://.../--/book/<workId>`)
- **Bonus Feature:** Persistent **Light / Dark / System** appearance toggle remembered across app restarts

---

## Features

- **Authentication & Validation**
  - Onboarding, Login, Registration, and Registration Success screens.
  - Form validation with `react-hook-form` + `zod` (`src/features/auth/services/validation.ts`).
  - DummyJSON authentication (`POST /auth/login`) and simulated registration (`POST /users/add` + local account persistence so newly registered accounts can log in immediately).
  - Auth session tokens stored securely in **Keychain / Keystore** via `expo-secure-store` (never `AsyncStorage`), cleared on logout.
- **Book Discovery, Search & Categories**
  - Personalized **Home** feed with Editor's Pick, category filter chips, Open Library search results, pull-to-refresh, loading skeleton, empty state, and offline retry state.
  - **Search** screen with debounced queries (`useDebounce`), persisted recent searches, mood chips, and clear no-results state.
  - **Categories** browser filtering curated book subjects.
- **Book Details & Favourites (Library)**
  - `BookDetailsScreen` receives strictly a `workId` route param and fetches work metadata + author name directly from Open Library.
  - Add/remove favourites directly from **Home / Search list cards** as well as **Book Details**, with an accessible **Undo** toast banner.
  - **Library** tab with 3-column responsive bookshelf grid, collection search, sorting (`Recently added` / `Title A–Z`), Manage mode, and persistence across app restarts via `AsyncStorage`.
- **Twist — Share & Deep Link**
  - Dedicated `ShareBookScreen` supporting native OS sharing (`Share.share`) and clipboard copying (`expo-clipboard`) with copy confirmation only after clipboard write succeeds.
  - Deep links open directly into `BookDetailsScreen` both in standalone builds (`bookora://book/OL28695817W`) and in Expo Go (`exp://<host>:<port>/--/book/OL28695817W`).
  - Incoming deep links received while logged out are queued and navigated automatically right after login.
- **Bonus — Remembered Dark Mode**
  - Light (`Gold & Paper`), Dark (`Immersive Bookshelf`), and System theme modes in Settings, persisted via `AsyncStorage` in `ThemeProvider`.

---

## Screenshots

> Add your device screenshots to `docs/screenshots/` before final submission.

| Login | Home (Discover) | Book Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Book Details](docs/screenshots/book-details.png) |

| Library (Favourites) | Share & Deep Link (Twist) | Dark Mode (Bonus) |
| :---: | :---: | :---: |
| ![Library](docs/screenshots/library.png) | ![Share Book](docs/screenshots/share-book.png) | ![Dark Mode](docs/screenshots/dark-mode.png) |

---

## Tech Stack

| Category | Library / Tool |
| :--- | :--- |
| Framework | Expo (`~58.1.1`), React Native (`0.88.1`), React (`19.3.0`), TypeScript (`strict`) |
| Navigation | `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs` |
| State & Data Fetching | `@reduxjs/toolkit`, `react-redux`, RTK Query |
| Forms & Validation | `react-hook-form`, `zod`, `@hookform/resolvers` |
| Storage | `expo-secure-store` (auth tokens), `@react-native-async-storage/async-storage` (favourites, searches, theme) |
| Deep Linking & Sharing | `expo-linking`, `expo-clipboard`, React Native `Share` |
| UI & Icons | `@expo-google-fonts/dm-sans`, `expo-font`, `@expo/vector-icons` (`Feather`) |
| Quality & Testing | `jest`, `jest-expo`, `eslint`, `eslint-config-expo`, `prettier` |

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm
- [Expo Go](https://expo.dev/go) installed on your Android or iOS device (or an emulator/simulator)

### Installation & Running
```bash
# 1. Clone the repository
git clone https://github.com/Ashankavinda277/BookOra-Mobile.git
cd BookOra-Mobile

# 2. Install dependencies
npm install

# 3. Start the Expo dev server (with clean Metro cache)
npx expo start --clear
```

Scan the QR code in **Expo Go** (Android) or the Camera app (iOS).

### Demo Credentials
- **DummyJSON Login:** `emilys` / `emilyspass` (or tap **"Demo account: emilys / emilyspass (tap to fill)"** on the Login screen).
- **Registration:** Create any new account via **Create an account** — it submits to DummyJSON `POST /users/add`, redirects to Login, and allows immediate sign-in.

### Testing the Share & Deep Link Twist
1. Open any book's **Book Details** screen and tap the **Share** icon.
2. Tap **Copy link** (copies the runtime Expo Go link `exp://.../--/book/<workId>` in Expo Go, or `bookora://book/<workId>` in standalone builds).
3. Test opening the link directly from a terminal:
   ```bash
   # Android emulator / connected device (standalone build)
   adb shell am start -W -a android.intent.action.VIEW -d "bookora://book/OL28695817W"

   # Expo Go (replace IP:PORT with your Metro server address shown in terminal)
   npx uri-scheme open "exp://192.168.1.10:8081/--/book/OL28695817W" --android
   ```
   Bookora launches directly onto **Book Details** for `OL28695817W` (*The Creative Act*).

---

## Scripts & Verification

```bash
npm test            # Run all Jest unit tests (4 suites, 26 tests)
npm run typecheck   # Run TypeScript compiler check (tsc --noEmit)
npm run lint        # Run ESLint via Expo
```

---

## Architecture Overview

Bookora uses a **feature-based folder structure** that decouples UI components, state, API calls, theme tokens, and utilities:

```text
src/
├── components/
│   └── common/           # Reusable design-system primitives (Button, TextField, SearchBar, BookCard, BookCover, FeedbackCard, ToastBanner, ConfirmModal, ...)
├── features/
│   ├── auth/
│   │   ├── screens/      # Splash, Onboarding, Login, Register, RegistrationSuccess, Account, Settings
│   │   └── services/     # Decoupled Zod validation schemas + tests
│   ├── books/
│   │   ├── screens/      # Home, Search, Categories, BookDetails, ShareBook
│   │   └── services/     # Curated categories, mood filters, and Open Library catalog constants
│   └── favourites/
│       └── screens/      # Library (saved bookshelf grid with search, sort, Manage mode)
├── hooks/                # Custom hooks (useDebounce)
├── navigation/           # AuthStack, MainTabs (custom Bookora tab bar), RootNavigator + deep linking
├── store/
│   ├── api/              # RTK Query APIs (dummyJsonApi, openLibraryApi)
│   ├── slices/           # authSlice (SecureStore), favouritesSlice (AsyncStorage) + tests
│   ├── hooks.ts          # Typed useAppDispatch & useAppSelector
│   └── index.ts          # Redux store configuration
├── theme/                # Gold & Paper Light/Dark tokens (color, typography, spacing, ThemeContext)
├── types/                # Domain & typed React Navigation param lists
└── utils/                # Pure helpers (openLibrary, deepLink) + tests
```

---

## State Management Choice

Bookora uses **Redux Toolkit** combining **RTK Query** for server state and **Redux slices + async thunks** for client/persisted state:

- **RTK Query (`dummyJsonApi`, `openLibraryApi`):** Handles book searches, work detail lookups, author lookups, and auth mutations with automatic caching, deduplication, and loading/error/refetch states—eliminating repetitive `isLoading`/`error` boilerplate across screens.
- **Redux Slices + `createAsyncThunk` (`authSlice`, `favouritesSlice`):** Manages local persisted state that needs synchronous UI reactivity alongside native storage side-effects (`expo-secure-store` for auth tokens; `AsyncStorage` for saved books and recent searches).

---

## Key Decisions

1. **Separating server state (RTK Query) from persisted device state (Redux slices + SecureStore/AsyncStorage):**
   Open Library book data is read-heavy remote data that benefits from RTK Query's built-in caching and refetching, whereas auth sessions and the user's saved bookshelf are device-owned state with distinct security requirements. Keeping auth tokens strictly in `expo-secure-store` (Keychain/Keystore) while persisting saved books and theme preference in `AsyncStorage` keeps security boundaries explicit and avoids coupling remote caches to local persistence.

2. **Passing only `workId` into `BookDetails` instead of serializing a book object:**
   Navigating with `{ workId }` guarantees a single source of truth regardless of whether the user reached Details from Home, Search, Library, or an external `bookora://book/<workId>` deep link. `BookDetailsScreen` normalizes the ID via `extractWorkId`, fetches fresh work data (`works/<id>.json`) and resolves the author name (`authors/<id>.json`), and falls back cleanly to loading skeletons or retryable error cards.

3. **Supporting both `bookora://` and Expo Go deep links plus logged-out queuing:**
   In development under Expo Go, custom URL schemes are wrapped as `exp://<host>:<port>/--/<path>`. Using `expo-linking` (`Linking.createURL('/')`) alongside `bookora://` in `RootNavigator`'s linking prefixes makes deep links work seamlessly in both Expo Go and standalone builds. In addition, `RootNavigator` listens to `Linking.getInitialURL()` and `Linking.addEventListener('url', ...)` using a ref-backed queue so that if a shared link arrives before the user signs in, Bookora automatically routes to that book immediately after authentication completes.

4. **Centralized theme tokens (`src/theme/`) with responsive `useWindowDimensions` grids:**
   All colors, `DM Sans` typography styles, 4 pt spacing steps, 12 pt radii, and 48 pt minimum touch targets live in `src/theme/` and are consumed through `useTheme()`. Fixed-pixel multi-column grids overflow on 360 dp Android devices, so `LibraryScreen` (3 columns), `SearchScreen` (2 columns), and `OnboardingScreen` compute card widths dynamically from `useWindowDimensions()` while preserving a strict 2:3 book cover aspect ratio.
