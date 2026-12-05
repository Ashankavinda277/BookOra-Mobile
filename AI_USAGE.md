# AI Usage Disclosure (`AI_USAGE.md`)

This document explains how I used AI coding tools while building **Bookora** (IN3210 Assignment 2, Index `234031`), how I verified every change on my physical device and in tests, and specific places where I caught problems in the AI's output and directed corrections.

---

## Tools Used

- **Antigravity (AI coding assistant)** with the **Figma MCP plugin** — used to inspect my Bookora Figma Foundation tokens/screens, scaffold TypeScript screens and reusable components, configure Jest, and speed up refactoring.
- **Manual Testing & Verification** — I tested every screen live on my iPhone via **Expo Go** (including Safari deep-link handoff, Light/Dark switching, search queries, and library persistence) and reviewed all Pull Requests on GitHub before merging into `dev` and `main`.

---

## How I Used AI

- Translating my Figma **Gold & Paper** Light/Dark design tokens (`src/theme/`) and reusable controls (`src/components/common/`) into React Native StyleSheet code.
- Wiring Redux Toolkit slices (`authSlice`, `favouritesSlice`), RTK Query APIs (`dummyJsonApi`, `openLibraryApi`), and typed React Navigation stacks (`src/navigation/`).
- Generating initial unit test suites (`npm test`) and running `tsc --noEmit`, `eslint`, and `expo-doctor` checks.

I organized the work into feature branches and separate Pull Requests (`feat/design-system-foundation`, `feat/phase-2-app-flows`, `fix/runtime-visual-polish`, `feat/rubric-polish`, `feat/docs&test`, `feat/ui-modern-toast-heart`, `feat/openlibrary-live-home`, `feat/elevate-details-account-ui`, `feat/elevate-search-ui`, `docs/update-readme-latest`) rather than accepting a single bulk dump.

---

## Specific Cases Where I Caught Issues and Corrected AI Output

### 1. Fixing Misleading "Connection Error" on Short Search Queries (HTTP 422)
- **What the AI generated:** `SearchScreen` fired `openLibraryApi`'s `search.json` query on any non-empty input and displayed *"A little interruption. Check your connection"* for every error.
- **What I caught while testing:** While testing search on my iPhone, typing `"fi"` triggered the offline/connection error even though my internet was working normally.
- **How I corrected it:** I pointed out it was not a connection issue, which led us to test the Open Library endpoint directly and discover that Open Library returns **HTTP 422 Unprocessable Entity** for queries shorter than 3 characters (and HTTP 500 on long `OR` queries). I had `SearchScreen` enforce a 3-character minimum (`MIN_SEARCH_LENGTH = 3`) with a friendly *"Keep typing…"* prompt, distinguish real network errors (`FETCH_ERROR`) from API errors, and switch `browseAllBooks` to a verified `'bestsellers'` query with local client-side filtering for 1–2 characters.

### 2. Rejecting Checkmark & Red Heart Styling and Redesigning Inline Alerts
- **What the AI generated:** Tapping favourite turned the heart icon into a checkmark (`✓`), and when I asked for a coloured heart instead, the AI styled the whole button with a red/pink border and blush fill. Additionally, the save/remove toast rendered inline inside the `ScrollView`, pushing *"About the book"* downward whenever toggled.
- **What I caught while testing:** On my iPhone, the checkmark felt unintuitive, the red palette clashed with Bookora's **Gold & Paper** theme, and the inline white alert box caused noticeable layout jumps.
- **How I corrected it:** I guided the AI to keep the button surface clean white (`colors.surface` + neutral border) and colour **only the heart shape itself** in Bookora Gold (`#A96C08` light / `#D69A27` dark) via `HeartIcon.tsx`, and to redesign `ToastBanner.tsx` into a modern animated floating bottom snackbar with an inline **Undo** pill and zero layout shift.

### 3. Fixing Shared Deep Links Opening the Open Library Website Instead of Bookora
- **What the AI generated:** The first version of `ShareBookScreen` included a fallback `https://openlibrary.org/works/<id>` URL inside the share message and only configured the `bookora://` prefix.
- **What I caught while testing:** When I shared a book on my iPhone and tapped the link, iOS opened the Open Library website in the browser instead of launching Bookora.
- **How I corrected it:** I removed the external `openlibrary.org` URL from the share payload, added `expo-linking` (`Linking.createURL('/')`) so Expo Go generates and resolves `exp://<host>:<port>/--/book/<workId>` links alongside `bookora://book/<workId>`, and verified the link launches straight from Safari into `BookDetailsScreen`.

### 4. Refining Navigation Flow ("See all"), Removing Unused Pages, and Fixing Branding
- **What the AI generated:** Tapping **See all** opened a separated `Categories` text list (also linked from a top-right grid icon on Search), Home used two static sample picks (`EDITORS_PICK` / `SHELF_RECOMMENDATION`), the Login header showed lowercase `"bookora"`, and registration placeholders used generic Western names (`Jules Morgan`).
- **What I caught while reviewing:** I wanted **See all** to display all types of books together in one unified catalog without separating by genre, wanted Home to be 100% live Open Library data, and did not need the extra `Categories` page.
- **How I corrected it:** I replaced the static Home picks with live Open Library results (adding a proper `User-Agent` header and 5-minute RTK Query cache), created a unified `AllBooksScreen` wired to **See all**, deleted the unused `CategoriesScreen` and grid button, capitalized `"Bookora"` across Auth screens, and localized registration placeholders to Sri Lankan details (`Ashan Kavinda`, `ashan.kavinda@example.lk`).

### 5. Enforcing Rubric Constraints, React 19 Lint Rules, and Mobile Responsiveness
- **What the AI generated:** Early scaffolding passed an optional `initialBook` object to `BookDetailsScreen`, used fixed `106 pt` widths for the 3-column Library shelf (overflowing `360 dp` phones), kept an empty `src/app/` directory that made Metro treat the project as Expo Router, accessed `useRef` during render in `BookSkeletonCard`, and failed Jest on `@reduxjs/toolkit`'s ESM `immer` dependency.
- **How I corrected it:** I narrowed `BookDetails` params strictly to `{ workId }` so it loads its own data from the ID, added `POST /users/add` to `dummyJsonApi.ts`, updated multi-column grids to compute dynamic widths via `useWindowDimensions()`, removed the empty `src/app/` directory, refactored hook patterns to pass React 19 ESLint rules with zero warnings, and configured `jest.config.js` `transformIgnorePatterns` so all 4 test suites (26 tests) pass.
