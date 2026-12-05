
import { configureStore } from '@reduxjs/toolkit';

import { dummyJsonApi } from './api/dummyJsonApi';
import { openLibraryApi } from './api/openLibraryApi';

export const store = configureStore({
  reducer: {
    [dummyJsonApi.reducerPath]: dummyJsonApi.reducer,
    [openLibraryApi.reducerPath]: openLibraryApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      dummyJsonApi.middleware,
      openLibraryApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
