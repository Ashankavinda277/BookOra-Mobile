import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmModal } from '@/components/common';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { signOutAndClear } from '@/store/slices/authSlice';
import { type ThemePreference, useTheme } from '@/theme';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';

type AccountNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Account'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const APPEARANCE_OPTIONS: {
  id: ThemePreference;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}[] = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'smartphone' },
];

export function AccountScreen() {
  const navigation = useNavigation<AccountNavProp>();
  const dispatch = useAppDispatch();
  const {
    colors,
    typography,
    spacing,
    radius,
    layout,
    preference,
    setPreference,
  } = useTheme();

  const user = useAppSelector((state) => state.auth.user);
  const savedCount = useAppSelector((state) => state.favourites.items.length);
  const recentCount = useAppSelector((state) => state.favourites.recentSearches.length);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Bookora Reader';
  const username = user?.username ?? 'reader';
  const email = user?.email ?? 'reader@bookora.app';
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleConfirmLogout = async () => {
    setShowLogoutModal(false);
    await dispatch(signOutAndClear());
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xxxl,
            gap: spacing.xl,
          },
        ]}
      >
        <View style={{ gap: spacing.xs }}>
          <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>Account</Text>
          <Text style={[typography.description, { color: colors.textSecondary }]}>
            Your own little reading corner.
          </Text>
        </View>

        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: layout.borderWidth,
              borderRadius: radius.control + 6,
              padding: spacing.xl,
              gap: spacing.lg,
            },
          ]}
        >
          <View style={[styles.profileHeader, { gap: spacing.lg }]}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: colors.selected,
                  borderColor: colors.accent,
                  borderWidth: layout.borderWidth,
                },
              ]}
            >
              {user?.image ? (
                <Image source={{ uri: user.image }} style={styles.avatarImage} />
              ) : (
                <Text style={[typography.sectionHeading, { color: colors.accentText }]}>
                  {initials || 'BR'}
                </Text>
              )}
            </View>

            <View style={[styles.flex, { gap: 4 }]}>
              <Text
                style={[typography.sectionHeading, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {fullName}
              </Text>
              <View style={styles.handleRow}>
                <View
                  style={[
                    styles.handleBadge,
                    {
                      backgroundColor: colors.selected,
                      borderRadius: radius.full,
                      paddingHorizontal: spacing.sm + 2,
                      paddingVertical: 2,
                    },
                  ]}
                >
                  <Text style={[typography.caption, { color: colors.accentText }]}>
                    {`@${username}`}
                  </Text>
                </View>
              </View>
              <Text
                style={[typography.description, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {email}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={[styles.statsRow, { gap: spacing.md }]}>
            <Pressable
              onPress={() => navigation.navigate('Library')}
              accessibilityRole="button"
              accessibilityLabel={`Library, ${savedCount} saved books`}
              style={({ pressed }) => [
                styles.statTile,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderWidth: layout.borderWidth,
                  borderRadius: radius.control,
                  padding: spacing.md,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[typography.screenTitle, { color: colors.accentText }]}>
                {savedCount}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {savedCount === 1 ? 'Saved book' : 'Saved books'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('Search')}
              accessibilityRole="button"
              accessibilityLabel={`Recent searches, ${recentCount}`}
              style={({ pressed }) => [
                styles.statTile,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderWidth: layout.borderWidth,
                  borderRadius: radius.control,
                  padding: spacing.md,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
                {recentCount}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Recent searches
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>APPEARANCE</Text>
          <View
            style={[
              styles.appearanceCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: layout.borderWidth,
                borderRadius: radius.control + 4,
                padding: spacing.xs + 2,
                gap: spacing.xs,
              },
            ]}
          >
            {APPEARANCE_OPTIONS.map((option) => {
              const isSelected = preference === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setPreference(option.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.label} theme`}
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.appearanceSegment,
                    {
                      minHeight: layout.minTouchTarget,
                      borderRadius: radius.control,
                      backgroundColor: isSelected ? colors.selected : colors.transparent,
                      borderColor: isSelected ? colors.accent : colors.transparent,
                      borderWidth: isSelected ? layout.borderWidth : 0,
                      gap: spacing.xs,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Feather
                    name={option.icon}
                    size={16}
                    color={isSelected ? colors.accentText : colors.textSecondary}
                  />
                  <Text
                    style={[
                      typography.description,
                      {
                        color: isSelected ? colors.accentText : colors.textPrimary,
                        fontWeight: isSelected ? '600' : '400',
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>PREFERENCES</Text>
          <View
            style={[
              styles.menuCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: layout.borderWidth,
                borderRadius: radius.control + 4,
              },
            ]}
          >
            <Pressable
              onPress={() => navigation.navigate('Library')}
              accessibilityRole="button"
              accessibilityLabel={`Your library, ${savedCount} books`}
              style={({ pressed }) => [
                styles.menuRow,
                { paddingHorizontal: spacing.lg, gap: spacing.md },
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.iconPill, { backgroundColor: colors.selected }]}>
                <Feather name="book-open" size={18} color={colors.accentText} />
              </View>
              <View style={styles.flex}>
                <Text style={[typography.body, { color: colors.textPrimary }]}>Your library</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Stored locally on this device
                </Text>
              </View>
              <Text style={[typography.description, { color: colors.textSecondary }]}>
                {savedCount === 1 ? '1 book' : `${savedCount} books`}
              </Text>
              <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
            </Pressable>

            <View
              style={[
                styles.insetDivider,
                { backgroundColor: colors.border, marginLeft: 68 },
              ]}
            />

            <Pressable
              onPress={() => navigation.navigate('Settings')}
              accessibilityRole="button"
              accessibilityLabel="Settings and reading comfort"
              style={({ pressed }) => [
                styles.menuRow,
                { paddingHorizontal: spacing.lg, gap: spacing.md },
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.iconPill, { backgroundColor: colors.selected }]}>
                <Feather name="sliders" size={18} color={colors.accentText} />
              </View>
              <View style={styles.flex}>
                <Text style={[typography.body, { color: colors.textPrimary }]}>
                  Settings &amp; reading comfort
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Text scaling, reduced motion &amp; about
                </Text>
              </View>
              <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => setShowLogoutModal(true)}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          style={({ pressed }) => [
            styles.logoutCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: layout.borderWidth,
              borderRadius: radius.control + 4,
              paddingHorizontal: spacing.lg,
              minHeight: 56,
              gap: spacing.md,
            },
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.iconPill,
              { backgroundColor: 'rgba(174, 58, 50, 0.12)' },
            ]}
          >
            <Feather name="log-out" size={18} color={colors.error} />
          </View>
          <Text style={[typography.button, styles.flex, { color: colors.error }]}>Log out</Text>
          <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
        </Pressable>

        <Text style={[typography.caption, styles.footerText, { color: colors.textSecondary }]}>
          Bookora · Discover. Organize. Grow.
        </Text>
      </ScrollView>

      <ConfirmModal
        visible={showLogoutModal}
        title="Until the next chapter."
        message="Log out of Bookora? Your saved books will be here when you return."
        confirmLabel="Log out"
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  profileCard: {
    width: '100%',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  handleBadge: {
    alignSelf: 'flex-start',
  },
  divider: {
    height: 1,
    width: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
  },
  statTile: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 2,
  },
  appearanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  appearanceSegment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCard: {
    width: '100%',
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: 12,
    width: '100%',
  },
  insetDivider: {
    height: 1,
  },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  footerText: {
    textAlign: 'center',
  },
  flex: {
    flex: 1,
  },
  pressed: {
    opacity: 0.78,
  },
});
