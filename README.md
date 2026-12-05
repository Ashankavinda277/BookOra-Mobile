# Bookora

**Discover. Organize. Grow.**

Bookora is a cross-platform React Native (Expo) book discovery and reading companion app built with TypeScript, Redux Toolkit + RTK Query, React Navigation, and a custom **Gold & Paper** Light/Dark design system.

---

## Features

- **Authentication & Validation**
  - Splash, Onboarding, Login, Registration, and Registration Success screens with consistent `Bookora` branding.
  - Form validation with `react-hook-form` + `zod` (`src/features/auth/services/validation.ts`).
  - DummyJSON authentication (`POST /auth/login`) and simulated registration (`POST /users/add` + local account persistence so newly registered accounts can sign in immediately).
  - Auth session tokens stored securely in **Keychain / Keystore** via `expo-secure-store` (never `AsyncStorage`), cleared on logout.
- **Live Book Discovery (`Home` & `All Books`)**
  - Personalized **Home (Discover)** screen 100% powered by live Open Library API responses: **The Editor's Pick**, category filter chips (`For you`, `Fiction`, `Non-fiction`, `Nature`, `Creativity`), **Popular right now** carousel, and **Picked for your shelf** recommendation — with pull-to-refresh, loading skeletons, empty state, and offline retry.
  - Unified **All Books** screen (opened via **See all**) showing up to 40 mixed-genre books together in one responsive 2-column grid with live filtering and instant local filtering for 1–2 character inputs.
- **Explore & Smart Search**
  - Redesigned **Search** screen with debounced Open Library search (`useDebounce`), a 3-character minimum query guard (preventing Open Library HTTP 422 errors with a clean *"Keep typing…"* prompt), carded persisted recent searches, mood chips, and a 2-column editorial genre grid.
  - Results view includes filter chips (`All results`, `With cover`, `Newest first`), bordered result summary bar, accurate network vs. API error states, and empty-state recovery.
- **Editorial Book Details**
  - `BookDetailsScreen` receives strictly a `workId` route param and fetches work metadata (`works/{id}.json`) and author details (`authors/{id}.json`) directly from Open Library.
  - Warm hero cover stage with hardcover drop shadow, centered book identity, 3-column metadata strip (`Published`, `Genre`, `Source`), collapsible **Read more / Show less** summary card, **View on Open Library** external link, and tappable **Explore topics** chips.
- **Favourites (Library) & Floating Snackbar**
  - Add/remove favourites with solid **Bookora Gold** heart toggles (`HeartIcon`) directly from **Home**, **Search**, **All Books**, and **Book Details**.
  - Modern animated floating bottom snackbar (`ToastBanner`) with inline **Undo** and zero layout shift (respecting device Reduce Motion).
  - **Library** tab with a responsive 3-column bookshelf grid, collection search, sorting (`Recently added` / `Title A–Z`), Manage mode, and persistence across app restarts via `AsyncStorage`.
- **Share & Deep Link**
  - Dedicated `ShareBookScreen` supporting native OS sharing (`Share.share`) and clipboard copying (`expo-clipboard`) with copy confirmation only after clipboard write succeeds.
  - Deep links launch directly into `BookDetailsScreen` in both standalone builds (`bookora://book/OL28695817W`) and Expo Go (`exp://<host>:<port>/--/book/OL28695817W`).
  - Incoming deep links received while logged out are queued and navigated automatically right after login.
- **Account & Remembered Appearance (Dark Mode)**
  - Redesigned **Account** page with avatar/initials hero card, `@username` badge, tappable stats tiles (**Saved books** & **Recent searches**), an **inline Light / Dark / System appearance switcher**, grouped preference cards, and a **Settings & reading comfort** screen.
  - Selected theme (`Light`, `Dark`, or `System`) is remembered across app restarts via `AsyncStorage` in `ThemeProvider`.

---

## Screenshots

> Add your device screenshots to `docs/screenshots/` before final submission.

| Login | Home (Discover) | Book Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Book Details](docs/screenshots/book-details.png) |

| Search & All Books | Library (Favourites) | Share & Deep Link |
| :---: | :---: | :---: |
| ![Search](docs/screenshots/search.png) | ![Library](docs/screenshots/library.png) | ![Share Book](docs/screenshots/share-book.png) |

| Account & Appearance | Dark Mode |
| :---: | :---: |
| ![Account](docs/screenshots/account.png) | ![Dark Mode](docs/screenshots/dark-mode.png) |

---

## Tech Stack

| Category | Library / Tool |
| :--- | :--- |
| Framework | Expo (`~58.1.1`), React Native (`0.88.1`), React (`19.3.0`), TypeScript (`strict`) |
| Navigation | `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs` |
| State & Data Fetching | `@reduxjs/toolkit`, `react-redux`, RTK Query |
| Public APIs | [Open Library API](https://openlibrary.org/developers/api) (Search, Works, Authors, Covers), [DummyJSON](https://dummyjson.com/) (Auth) |
| Forms & Validation | `react-hook-form`, `zod`, `@hookform/resolvers` |
| Storage | `expo-secure-store` (auth tokens), `@react-native-async-storage/async-storage` (favourites, searches, theme) |
| Deep Linking & Sharing | `expo-linking`, `expo-clipboard`, React Native `Share` |
| UI & Icons | `@expo-google-fonts/dm-sans`, `expo-font`, `@expo/vector-icons` (`Feather` + solid `Ionicons` filled heart) |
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
- **Registration:** Create any new account via **Create an account** — submits to DummyJSON `POST /users/add`, redirects to Login, and supports immediate sign-in.

### Testing Share & Deep Links
1. Open any book's **Book Details** screen and tap the **Share** button.
2. Tap **Copy link** (copies the runtime Expo Go link `exp://.../--/book/<workId>` in Expo Go, or `bookora://book/<workId>` in standalone builds).
3. Open the link directly into Bookora:
   - **iOS (Expo Go):** Paste into **Safari** or **Apple Notes** and tap -> tap **Open in Expo Go** -> lands directly on **Book Details**.
   - **Android (Expo Go):**
     ```bash
     npx uri-scheme open "exp://192.168.1.10:8081/--/book/OL28695817W" --android
     ```
   - **Android (Standalone APK / Dev Build):**
     ```bash
     adb shell am start -W -a android.intent.action.VIEW -d "bookora://book/OL28695817W"
     ```

---

## Scripts & Verification

```bash
npm test            # Run all Jest unit tests (4 suites, 26 tests)
npm run typecheck   # Run TypeScript compiler check (tsc --noEmit)
npm run lint        # Run ESLint via Expo
```

---

## Architecture Overview

Bookora uses a **feature-based folder structure** that keeps UI components, state, API calls, theme tokens, and utilities cleanly decoupled:

```text
src/
├── components/
│   └── common/           # Reusable design-system primitives (Button, TextField, SearchBar, BookCard, BookCover, HeartIcon, SaveButton, CategoryChip, BookSkeletonCard, FeedbackCard, ToastBanner, ConfirmModal)
├── features/
│   ├── auth/
│   │   ├── screens/      # Splash, Onboarding, Login, Register, RegistrationSuccess, Account, Settings
│   │   └── services/     # Decoupled Zod validation schemas + Jest tests
│   ├── books/
│   │   ├── screens/      # Home, AllBooks, Search, BookDetails, ShareBook
│   │   └── services/     # Filter chips, mood presets, genre definitions, greeting helper
│   └── favourites/
│       └── screens/      # Library (3-column responsive bookshelf, search, sort, Manage mode)
├── hooks/                # Custom hooks (useDebounce)
├── navigation/           # AuthStack, MainTabs (custom Bookora tab bar), RootNavigator + deep linking
├── store/
│   ├── api/              # RTK Query APIs (dummyJsonApi, openLibraryApi with User-Agent & 5-min cache)
│   ├── slices/           # authSlice (SecureStore), favouritesSlice (AsyncStorage) + Jest tests
│   ├── hooks.ts          # Typed useAppDispatch & useAppSelector
│   └── index.ts          # Redux store configuration
├── theme/                # Gold & Paper Light/Dark tokens (color, typography, spacing, ThemeContext)
├── types/                # Domain & typed React Navigation param lists
└── utils/                # Pure helpers (openLibrary, deepLink) + Jest tests
```

---

## State Management Choice

Bookora uses **Redux Toolkit** combining **RTK Query** for server state and **Redux slices + async thunks** for client/persisted state:

- **RTK Query (`dummyJsonApi`, `openLibraryApi`):** Handles book discovery, unified browsing, debounced search, work details, author lookups, and auth mutations with automatic caching (`keepUnusedDataFor: 300`), deduplication, custom `User-Agent` headers, and loading/error/refetch states.
- **Redux Slices + `createAsyncThunk` (`authSlice`, `favouritesSlice`):** Manages local persisted state that requires synchronous UI reactivity alongside native storage (`expo-secure-store` for auth tokens; `AsyncStorage` for saved books and recent searches).

---

## Key Decisions

1. **Separating server state (RTK Query) from persisted device state (Redux slices + SecureStore/AsyncStorage):**
   Open Library book data is read-heavy remote data that benefits from RTK Query's built-in caching and refetching, whereas auth sessions and the user's saved bookshelf are device-owned state with distinct security requirements. Keeping auth tokens strictly in `expo-secure-store` (Keychain/Keystore) while persisting saved books, recent searches, and theme preference in `AsyncStorage` keeps security boundaries explicit and avoids coupling remote caches to local persistence.

2. **Passing only `workId` into `BookDetails` instead of serializing a book object:**
   Navigating with `{ workId }` guarantees a single source of truth regardless of whether the user reached Details from Home, All Books, Search, Library, or an external `bookora://book/<workId>` deep link. `BookDetailsScreen` normalizes the ID via `extractWorkId`, fetches fresh work data (`works/<id>.json`) and author details (`authors/<id>.json`), and falls back cleanly to loading skeletons or retryable error cards.

3. **Supporting both `bookora://` and Expo Go deep links plus logged-out queuing:**
   In development under Expo Go, custom URL schemes are wrapped as `exp://<host>:<port>/--/<path>`. Using `expo-linking` (`Linking.createURL('/')`) alongside `bookora://` in `RootNavigator`'s linking prefixes makes deep links work seamlessly in both Expo Go and standalone builds. `RootNavigator` also listens to `Linking.getInitialURL()` and `Linking.addEventListener('url', ...)` via a ref-backed queue so that if a shared link arrives before the user signs in, Bookora automatically routes to that book immediately after authentication completes.

4. **Resilient Open Library API integration:**
   Open Library's Search API returns HTTP 422 for queries shorter than 3 characters and rate-limits uncached requests. Bookora explicitly requests only needed `fields`, identifies itself with a `User-Agent` header, caches responses for 5 minutes via RTK Query (`keepUnusedDataFor: 300`), guards remote searches until 3+ characters are typed (using instant local filtering on `AllBooksScreen` and a friendly *"Keep typing…"* prompt on `SearchScreen`), and distinguishes real network errors (`FETCH_ERROR`) from API responses.

5. **Centralized Gold & Paper theme tokens with responsive `useWindowDimensions` grids:**
   All colors, `DM Sans` typography styles, 4 pt spacing steps, 12 pt radii, and 48 pt minimum touch targets live in `src/theme/` and are consumed through `useTheme()`. Fixed-pixel multi-column grids overflow on 360 dp Android devices, so `LibraryScreen` (3 columns), `SearchScreen` & `AllBooksScreen` (2 columns), and `OnboardingScreen` compute card widths dynamically from `useWindowDimensions()` while preserving a strict 2:3 book cover aspect ratio.
