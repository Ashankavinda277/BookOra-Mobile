import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';

import type { AuthUser, RegisteredLocalAccount } from '@/types/auth';

const SECURE_SESSION_KEY = 'bookora_auth_session';
const ONBOARDING_KEY = '@bookora/has_seen_onboarding';
const LOCAL_ACCOUNTS_KEY = '@bookora/local_accounts';

interface PersistedSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  hasSeenOnboarding: boolean;
  isHydrated: boolean;
  localAccounts: RegisteredLocalAccount[];
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  hasSeenOnboarding: false,
  isHydrated: false,
  localAccounts: [],
};

async function readSecureSession(): Promise<PersistedSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(SECURE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedSession;
  } catch {
    return null;
  }
}

async function writeSecureSession(session: PersistedSession): Promise<void> {
  try {
    await SecureStore.setItemAsync(SECURE_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Fallback silently if SecureStore is unavailable (e.g. web)
  }
}

async function deleteSecureSession(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SECURE_SESSION_KEY);
  } catch {
    // Ignore delete errors
  }
}

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const [session, onboardingRaw, accountsRaw] = await Promise.all([
    readSecureSession(),
    AsyncStorage.getItem(ONBOARDING_KEY).catch(() => null),
    AsyncStorage.getItem(LOCAL_ACCOUNTS_KEY).catch(() => null),
  ]);

  let localAccounts: RegisteredLocalAccount[] = [];
  if (accountsRaw) {
    try {
      localAccounts = JSON.parse(accountsRaw) as RegisteredLocalAccount[];
    } catch {
      localAccounts = [];
    }
  }

  return {
    session,
    hasSeenOnboarding: onboardingRaw === 'true',
    localAccounts,
  };
});

export const signInAndPersist = createAsyncThunk(
  'auth/signInAndPersist',
  async (payload: PersistedSession) => {
    await Promise.all([
      writeSecureSession(payload),
      AsyncStorage.setItem(ONBOARDING_KEY, 'true').catch(() => {}),
    ]);
    return payload;
  },
);

export const registerLocalAccount = createAsyncThunk(
  'auth/registerLocalAccount',
  async (
    account: Omit<RegisteredLocalAccount, 'id'>,
    { getState },
  ): Promise<RegisteredLocalAccount> => {
    const state = getState() as { auth: AuthState };
    const created: RegisteredLocalAccount = {
      ...account,
      id: Date.now(),
    };
    const nextAccounts = [
      ...state.auth.localAccounts.filter(
        (existing) => existing.username.toLowerCase() !== account.username.toLowerCase(),
      ),
      created,
    ];
    await AsyncStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(nextAccounts)).catch(() => {});
    return created;
  },
);

export const completeOnboarding = createAsyncThunk('auth/completeOnboarding', async () => {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true').catch(() => {});
  return true;
});

export const signOutAndClear = createAsyncThunk('auth/signOutAndClear', async () => {
  await deleteSecureSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<PersistedSession>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.hasSeenOnboarding = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload.session?.user ?? null;
        state.accessToken = action.payload.session?.accessToken ?? null;
        state.refreshToken = action.payload.session?.refreshToken ?? null;
        state.hasSeenOnboarding = action.payload.hasSeenOnboarding;
        state.localAccounts = action.payload.localAccounts;
        state.isHydrated = true;
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.isHydrated = true;
      })
      .addCase(signInAndPersist.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.hasSeenOnboarding = true;
      })
      .addCase(registerLocalAccount.fulfilled, (state, action) => {
        state.localAccounts = [
          ...state.localAccounts.filter(
            (item) => item.username.toLowerCase() !== action.payload.username.toLowerCase(),
          ),
          action.payload,
        ];
        state.hasSeenOnboarding = true;
      })
      .addCase(completeOnboarding.fulfilled, (state) => {
        state.hasSeenOnboarding = true;
      })
      .addCase(signOutAndClear.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
      });
  },
});

export const { setCredentials } = authSlice.actions;
export const authReducer = authSlice.reducer;
