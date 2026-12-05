import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type ThemePreference, useTheme } from '@/theme';
import type { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
}[] = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'smartphone' },
];

export function SettingsScreen({ navigation }: Props) {
  const { colors, typography, spacing, radius, layout, preference, setPreference } = useTheme();

  const handleOpenDeviceSettings = () => {
    Linking.openSettings().catch(() => {
      // Ignore if device settings cannot be opened
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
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
        <View style={[styles.topBar, { gap: spacing.sm }]}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Back to Account"
            style={[
              styles.backTarget,
              { width: layout.minTouchTarget, height: layout.minTouchTarget },
            ]}
          >
            <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
          </Pressable>
          <Text style={[typography.screenTitle, styles.flex, { color: colors.textPrimary }]}>
            Settings
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>APPEARANCE</Text>
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Your books, in the best light.
          </Text>

          <View style={[styles.themeGrid, { gap: spacing.md }]}>
            {THEME_OPTIONS.map((option) => {
              const isSelected = preference === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setPreference(option.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.label} appearance`}
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.themeCard,
                    {
                      backgroundColor: isSelected ? colors.selected : colors.surface,
                      borderColor: isSelected ? colors.accent : colors.border,
                      borderWidth: layout.borderWidth,
                      borderRadius: radius.control,
                      paddingVertical: spacing.xl,
                      paddingHorizontal: spacing.sm,
                      gap: spacing.md,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Feather
                    name={option.icon}
                    size={layout.iconSizeLg}
                    color={isSelected ? colors.accentText : colors.textPrimary}
                  />
                  <Text
                    style={[
                      typography.description,
                      { color: isSelected ? colors.accentText : colors.textPrimary },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[typography.description, { color: colors.textSecondary }]}>
            Choose a theme, or follow your device setting.
          </Text>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            READING COMFORT
          </Text>

          <Pressable
            onPress={handleOpenDeviceSettings}
            accessibilityRole="button"
            accessibilityLabel="Text size, Device setting"
            style={({ pressed }) => [
              styles.settingRow,
              { gap: spacing.md },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[typography.body, styles.flex, { color: colors.textPrimary }]}>
              Text size
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              Device setting
            </Text>
            <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={handleOpenDeviceSettings}
            accessibilityRole="button"
            accessibilityLabel="Reduce motion, Device setting"
            style={({ pressed }) => [
              styles.settingRow,
              { gap: spacing.md },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[typography.body, styles.flex, { color: colors.textPrimary }]}>
              Reduce motion
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              Device setting
            </Text>
            <Feather name="chevron-right" size={layout.iconSizeSm} color={colors.textMuted} />
          </Pressable>

          <Text style={[typography.description, { color: colors.textSecondary }]}>
            Bookora respects larger text, safe areas and reduced-motion preferences.
          </Text>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>ABOUT</Text>
          <Text style={[typography.description, { color: colors.textSecondary }]}>
            {'Book information provided by Open Library.\nYour saved collection stays on this device.'}
          </Text>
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
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -12,
  },
  backTarget: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  themeGrid: {
    flexDirection: 'row',
    width: '100%',
  },
  themeCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    width: '100%',
  },
  pressed: {
    opacity: 0.78,
  },
});
