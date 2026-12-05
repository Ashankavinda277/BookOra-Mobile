import { Feather } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export function SplashScreen() {
  const { colors, typography, fontFamilies, spacing, layout } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            gap: spacing.xl,
          },
        ]}
      >
        <View style={[styles.identity, { gap: spacing.lg }]}>
          <Feather name="book-open" size={48} color={colors.accent} />
          <Text
            style={[
              styles.wordmark,
              {
                fontFamily: fontFamilies.bold,
                color: colors.textPrimary,
              },
            ]}
          >
            Bookora
          </Text>
          <Text style={[typography.body, styles.centered, { color: colors.textSecondary }]}>
            A world between the covers.
          </Text>
        </View>

        <View style={[styles.loadingBlock, { gap: spacing.md }]}>
          <ActivityIndicator size="small" color={colors.accent} />
          <Text style={[typography.caption, styles.centered, { color: colors.textSecondary }]}>
            Opening your next chapter
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: {
    alignItems: 'center',
    width: '100%',
  },
  wordmark: {
    fontSize: 44,
    lineHeight: 52,
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  loadingBlock: {
    alignItems: 'center',
    paddingTop: 48,
  },
});
