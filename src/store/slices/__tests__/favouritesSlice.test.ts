import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  addRecentSearch,
  clearRecentSearches,
  favouritesReducer,
  type FavouritesState,
  removeSavedBook,
  saveBook,
  toggleSavedBook,
} from '@/store/slices/favouritesSlice';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

describe('favouritesSlice reducer', () => {
  const baseState: FavouritesState = {
    items: [],
    recentSearches: ['Atomic Habits'],
    isHydrated: true,
  };

  const sampleBook = {
    workId: 'OL28695817W',
    title: 'The Creative Act',
    author: 'Rick Rubin',
    firstPublishYear: 2023,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves a book and prevents duplicates by workId', () => {
    const afterFirstSave = favouritesReducer(baseState, saveBook(sampleBook));
    expect(afterFirstSave.items).toHaveLength(1);
    expect(afterFirstSave.items[0].workId).toBe('OL28695817W');
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);

    const afterDuplicate = favouritesReducer(afterFirstSave, saveBook(sampleBook));
    expect(afterDuplicate.items).toHaveLength(1);
  });

  it('removes a saved book by workId', () => {
    const withBook = favouritesReducer(baseState, saveBook(sampleBook));
    const afterRemove = favouritesReducer(withBook, removeSavedBook('OL28695817W'));

    expect(afterRemove.items).toHaveLength(0);
  });

  it('toggles a book in and out of favourites', () => {
    const added = favouritesReducer(baseState, toggleSavedBook(sampleBook));
    expect(added.items).toHaveLength(1);

    const removed = favouritesReducer(added, toggleSavedBook(sampleBook));
    expect(removed.items).toHaveLength(0);
  });

  it('adds recent searches without case-insensitive duplicates and clears history', () => {
    const afterNew = favouritesReducer(baseState, addRecentSearch('Rick Rubin'));
    expect(afterNew.recentSearches).toEqual(['Rick Rubin', 'Atomic Habits']);

    const afterDuplicateCase = favouritesReducer(afterNew, addRecentSearch('atomic habits'));
    expect(afterDuplicateCase.recentSearches).toEqual(['atomic habits', 'Rick Rubin']);

    const afterClear = favouritesReducer(afterDuplicateCase, clearRecentSearches());
    expect(afterClear.recentSearches).toEqual([]);
  });
});
