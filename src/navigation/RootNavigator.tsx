import {
  DarkTheme,
  DefaultTheme,
  type LinkingOptions,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo } from 'react';

import { SettingsScreen } from '@/features/auth/screens/SettingsScreen';
import { SplashScreen } from '@/features/auth/screens/SplashScreen';
import { BookDetailsScreen } from '@/features/books/screens/BookDetailsScreen';
import { CategoriesScreen } from '@/features/books/screens/CategoriesScreen';
import { ShareBookScreen } from '@/features/books/screens/ShareBookScreen';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hydrateAuth } from '@/store/slices/authSlice';
import { hydrateFavourites } from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/types/navigation';

import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['bookora://'],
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

  useEffect(() => {
    dispatch(hydrateAuth());
    dispatch(hydrateFavourites());
  }, [dispatch]);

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
    <NavigationContainer theme={navTheme} linking={linking}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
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
