import { Feather } from '@expo/vector-icons';
import {
  type BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountScreen } from '@/features/auth/screens/AccountScreen';
import { HomeScreen } from '@/features/books/screens/HomeScreen';
import { SearchScreen } from '@/features/books/screens/SearchScreen';
import { LibraryScreen } from '@/features/favourites/screens/LibraryScreen';
import { useTheme } from '@/theme';
import type { MainTabParamList } from '@/types/navigation';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_META: Record<
  keyof MainTabParamList,
  { label: string; icon: React.ComponentProps<typeof Feather>['name'] }
> = {
  Home: { label: 'Home', icon: 'home' },
  Search: { label: 'Search', icon: 'search' },
  Library: { label: 'Library', icon: 'book-open' },
  Account: { label: 'Account', icon: 'user' },
};

function BookoraTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, typography, spacing, layout } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: layout.borderWidth,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.sm,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const routeName = route.name as keyof MainTabParamList;
        const meta = TAB_META[routeName];
        const { options } = descriptors[route.key];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const color = isFocused ? colors.accentText : colors.textSecondary;

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? meta.label}
            style={[styles.tabItem, { minHeight: layout.minTouchTarget, gap: spacing.xs }]}
          >
            <Feather name={meta.icon} size={layout.iconSizeTab} color={color} />
            <Text style={[typography.caption, { color }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BookoraTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
