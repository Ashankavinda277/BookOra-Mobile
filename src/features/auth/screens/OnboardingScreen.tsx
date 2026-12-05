import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCover, Button } from '@/components/common';
import { useAppDispatch } from '@/store/hooks';
import { completeOnboarding } from '@/store/slices/authSlice';
import { useTheme } from '@/theme';
import type { AuthStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

const ONBOARDING_COVERS = [
  {
    title: 'The Midnight Library',
    url: 'https://covers.openlibrary.org/b/isbn/9780525559474-M.jpg',
  },
  {
    title: 'The Creative Act',
    url: 'https://covers.openlibrary.org/b/isbn/9780593652886-M.jpg',
  },
  {
    title: 'Braiding Sweetgrass',
    url: 'https://covers.openlibrary.org/b/isbn/9781571313560-M.jpg',
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { colors, typography, spacing, layout } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const dispatch = useAppDispatch();

  const coverWidth = Math.min(
    96,
    Math.floor((screenWidth - layout.screenGutter * 2 - spacing.md * 2) / 3),
  );

  const handleGoToLogin = () => {
    dispatch(completeOnboarding());
    navigation.navigate('Login');
  };

  const handleGoToRegister = () => {
    dispatch(completeOnboarding());
    navigation.navigate('Register');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xxl,
            gap: spacing.xxl,
          },
        ]}
      >
        <View style={[styles.topBar, { gap: spacing.md }]}>
          <Text style={[typography.sectionHeading, styles.brand, { color: colors.textPrimary }]}>
            Bookora
          </Text>
          <Pressable
            onPress={handleGoToLogin}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            style={[styles.skipButton, { minHeight: layout.minTouchTarget }]}
          >
            <Text style={[typography.description, { color: colors.textSecondary }]}>Skip</Text>
          </Pressable>
        </View>

        <View style={[styles.coversRow, { gap: spacing.md, paddingVertical: spacing.xxxl }]}>
          {ONBOARDING_COVERS.map((book) => (
            <BookCover
              key={book.title}
              coverUrl={book.url}
              title={book.title}
              width={coverWidth}
            />
          ))}
        </View>

        <View style={{ gap: spacing.lg }}>
          <Text style={[typography.display, { color: colors.textPrimary }]}>
            {'A whole world.\nYour next chapter.'}
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Discover books worth your time. Keep the ones you love on a shelf that feels like you.
          </Text>
        </View>

        <View style={styles.indicatorRow}>
          <View style={[styles.indicator, { backgroundColor: colors.accent }]} />
        </View>

        <View style={{ gap: spacing.md, width: '100%' }}>
          <Button label="Find my next book" onPress={handleGoToRegister} fullWidth />
          <Button
            label="I already have an account"
            variant="secondary"
            onPress={handleGoToLogin}
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  brand: {
    flex: 1,
  },
  skipButton: {
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  coversRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  indicatorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  indicator: {
    width: 24,
    height: 4,
    borderRadius: 2,
  },
});
