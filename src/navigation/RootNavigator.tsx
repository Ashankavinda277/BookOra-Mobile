import {
  createNavigationContainerRef,
  DarkTheme,
  DefaultTheme,
  type LinkingOptions,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { SettingsScreen } from '@/features/auth/screens/SettingsScreen';
import { SplashScreen } from '@/features/auth/screens/SplashScreen';
import { AllBooksScreen } from '@/features/books/screens/AllBooksScreen';
import { BookDetailsScreen } from '@/features/books/screens/BookDetailsScreen';
import { CategoriesScreen } from '@/features/books/screens/CategoriesScreen';
import { ShareBookScreen } from '@/features/books/screens/ShareBookScreen';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hydrateAuth } from '@/store/slices/authSlice';
import { hydrateFavourites } from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/types/navigation';
import { parseBookWorkIdFromUrl } from '@/utils/deepLink';

import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

const expoPrefix = Linking.createURL('/');

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['bookora://', expoPrefix],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Home: 'home',
          Search: 'search',
          Library: 'library',
          Account: 'account',
        },
      },
      BookDetails: 'book/:workId',
      AllBooks: 'books',
      Categories: 'categories',
      Settings: 'settings',
    },
  },
};

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { colors, isDark } = useTheme();
  const { user, isHydrated: isAuthHydrated } = useAppSelector((state) => state.auth);
  const isFavouritesHydrated = useAppSelector((state) => state.favourites.isHydrated);

  const pendingWorkIdRef = useRef<string | null>(null);
  const [isNavReady, setIsNavReady] = useState(false);

  const flushPendingDeepLink = useCallback(() => {
    const targetWorkId = pendingWorkIdRef.current;
    if (user && targetWorkId && navigationRef.isReady()) {
      pendingWorkIdRef.current = null;
      navigationRef.navigate('BookDetails', { workId: targetWorkId });
    }
  }, [user]);

  useEffect(() => {
    dispatch(hydrateAuth());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  useEffect(() => {
    const handleIncomingUrl = (url?: string | null) => {
      const workId = parseBookWorkIdFromUrl(url);
      if (!workId) return;
      pendingWorkIdRef.current = workId;
      flushPendingDeepLink();
    };

    Linking.getInitialURL()
      .then(handleIncomingUrl)
      .catch(() => {
        // Ignore initial URL lookup failures
      });

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleIncomingUrl(url);
    });

    return () => {
      subscription.remove();
    };
  }, [flushPendingDeepLink]);

  useEffect(() => {
    if (isNavReady) {
      flushPendingDeepLink();
    }
  }, [isNavReady, flushPendingDeepLink]);

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accent,
      },
    };
  }, [colors, isDark]);

  if (!isAuthHydrated || !isFavouritesHydrated) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <SplashScreen />
      </>
    );
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navTheme}
      linking={linking}
      onReady={() => setIsNavReady(true)}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="AllBooks" component={AllBooksScreen} />
            <Stack.Screen name="Categories" component={CategoriesScreen} />
            <Stack.Screen name="BookDetails" component={BookDetailsScreen} />
            <Stack.Screen name="ShareBook" component={ShareBookScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
