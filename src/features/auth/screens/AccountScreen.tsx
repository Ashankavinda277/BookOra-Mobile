import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmModal } from '@/components/common';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { signOutAndClear } from '@/store/slices/authSlice';
import { useTheme } from '@/theme';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';

type AccountNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Account'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function AccountScreen() {
  const navigation = useNavigation<AccountNavProp>();
  const dispatch = useAppDispatch();
  const { colors, typography, spacing, radius, layout } = useTheme();

  const user = useAppSelector((state) => state.auth.user);
  const savedCount = useAppSelector((state) => state.favourites.items.length);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Bookora Reader';
  const username = user?.username ?? 'reader';
  const email = user?.email ?? 'reader@bookora.app';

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
            gap: spacing.xxl,
          },
        ]}
      >
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>Account</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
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
              borderRadius: radius.control,
              paddingHorizontal: spacing.xl,
              paddingVertical: spacing.xxl,
              gap: spacing.sm,
            },
          ]}
        >
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            {fullName}
          </Text>
          <Text style={[typography.description, { color: colors.accentText }]}>
            {`@${username}`}
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>{email}</Text>
        </View>

        <View style={[styles.summaryRow, { gap: spacing.md, paddingVertical: spacing.sm }]}>
          <Text style={[typography.display, { color: colors.accentText }]}>{savedCount}</Text>
          <View style={styles.flex}>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              {savedCount === 1 ? 'book saved' : 'books saved'}
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              {savedCount > 0
                ? 'A good start to a great shelf.'
                : 'Start saving books that speak to you.'}
            </Text>
          </View>
        </View>

        <View style={styles.menuList}>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings and appearance"
            style={({ pressed }) => [
              styles.menuRow,
              { gap: spacing.md },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="sun" size={layout.iconSizeMd} color={colors.textPrimary} />
            <Text style={[typography.body, styles.flex, { color: colors.textPrimary }]}>
              Settings &amp; appearance
            </Text>
            <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Library')}
            accessibilityRole="button"
            accessibilityLabel={`Your library, ${savedCount} books`}
            style={({ pressed }) => [
              styles.menuRow,
              { gap: spacing.md },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="book-open" size={layout.iconSizeMd} color={colors.textPrimary} />
            <Text style={[typography.body, styles.flex, { color: colors.textPrimary }]}>
              Your library
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              {savedCount === 1 ? '1 book' : `${savedCount} books`}
            </Text>
            <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>YOUR ACCOUNT</Text>
          <Text style={[typography.description, { color: colors.textSecondary }]}>
            {`Signed in as ${username}\nYour library is stored on this device.`}
          </Text>
        </View>

        <Pressable
          onPress={() => setShowLogoutModal(true)}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          style={({ pressed }) => [
            styles.logoutRow,
            { minHeight: layout.controlHeight, gap: spacing.md },
            pressed && styles.pressed,
          ]}
        >
          <Feather name="log-out" size={layout.iconSizeMd} color={colors.error} />
          <Text style={[typography.button, styles.flex, { color: colors.error }]}>Log out</Text>
        </Pressable>

        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Bookora · Made for your next chapter.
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
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  menuList: {
    width: '100%',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    width: '100%',
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  flex: {
    flex: 1,
  },
  pressed: {
    opacity: 0.78,
  },
});
