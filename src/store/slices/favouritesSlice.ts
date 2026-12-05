import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SavedBook } from '@/types/book';

const SAVED_BOOKS_KEY = '@bookora/saved_books';
const RECENT_SEARCHES_KEY = '@bookora/recent_searches';
const MAX_RECENT_SEARCHES = 8;

export interface FavouritesState {
  items: SavedBook[];
  recentSearches: string[];
  isHydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  recentSearches: ['Atomic Habits', 'Rick Rubin', 'Nature writing'],
  isHydrated: false,
};

function persistSavedBooks(items: SavedBook[]) {
  AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(items)).catch(() => {
    // Ignore storage write errors
  });
}

function persistRecentSearches(searches: string[]) {
  AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches)).catch(() => {
    // Ignore storage write errors
  });
}

export const hydrateFavourites = createAsyncThunk('favourites/hydrate', async () => {
  const [booksRaw, searchesRaw] = await Promise.all([
    AsyncStorage.getItem(SAVED_BOOKS_KEY).catch(() => null),
    AsyncStorage.getItem(RECENT_SEARCHES_KEY).catch(() => null),
  ]);

  let items: SavedBook[] = [];
  if (booksRaw) {
    try {
      items = JSON.parse(booksRaw) as SavedBook[];
    } catch {
      items = [];
    }
  }

  let recentSearches: string[] | null = null;
  if (searchesRaw) {
    try {
      recentSearches = JSON.parse(searchesRaw) as string[];
    } catch {
      recentSearches = null;
    }
  }

  return { items, recentSearches };
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    saveBook(state, action: PayloadAction<Omit<SavedBook, 'savedAt'> & { savedAt?: string }>) {
      const exists = state.items.some((item) => item.workId === action.payload.workId);
      if (!exists) {
        const entry: SavedBook = {
          ...action.payload,
          savedAt: action.payload.savedAt ?? new Date().toISOString(),
        };
        state.items.unshift(entry);
        persistSavedBooks(state.items);
      }
    },
    removeSavedBook(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.workId !== action.payload);
      persistSavedBooks(state.items);
    },
    toggleSavedBook(state, action: PayloadAction<Omit<SavedBook, 'savedAt'>>) {
      const existingIndex = state.items.findIndex((item) => item.workId === action.payload.workId);
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.unshift({
          ...action.payload,
          savedAt: new Date().toISOString(),
        });
      }
      persistSavedBooks(state.items);
    },
    addRecentSearch(state, action: PayloadAction<string>) {
      const cleaned = action.payload.trim();
      if (!cleaned) return;
      const filtered = state.recentSearches.filter(
        (term) => term.toLowerCase() !== cleaned.toLowerCase(),
      );
      state.recentSearches = [cleaned, ...filtered].slice(0, MAX_RECENT_SEARCHES);
      persistRecentSearches(state.recentSearches);
    },
    clearRecentSearches(state) {
      state.recentSearches = [];
      persistRecentSearches([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload.items;
        if (action.payload.recentSearches !== null) {
          state.recentSearches = action.payload.recentSearches;
        }
        state.isHydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.isHydrated = true;
      });
  },
});

export const {
  saveBook,
  removeSavedBook,
  toggleSavedBook,
  addRecentSearch,
  clearRecentSearches,
} = favouritesSlice.actions;

export const favouritesReducer = favouritesSlice.reducer;
