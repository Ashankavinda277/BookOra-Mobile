import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export type BookCoverSize = 'compact' | 'standard' | 'thumbnail';

export interface BookCoverProps {
  coverUrl?: string;
  title?: string;
  size?: BookCoverSize;
  width?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BookCover({
  coverUrl,
  title,
  size = 'compact',
  width,
  style,
  testID,
}: BookCoverProps) {
  const { colors, typography, spacing, radius, layout, coverDimensions } = useTheme();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const preset = coverDimensions[size];
  const resolvedWidth = width ?? preset.width;
  const resolvedHeight = Math.round(resolvedWidth / coverDimensions.aspectRatio);

  const showFallback = !coverUrl || failedUrl === coverUrl;

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          width: resolvedWidth,
          height: resolvedHeight,
          borderRadius: radius.cover,
          backgroundColor: colors.selected,
        },
        style,
      ]}
    >
      {showFallback ? (
        <View
          style={[
            styles.fallback,
            {
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.md,
              gap: spacing.md,
            },
          ]}
        >
          <Feather name="book-open" size={layout.iconSizeLg} color={colors.textPrimary} />
          <Text
            style={[typography.caption, { color: colors.textPrimary }]}
            numberOfLines={3}
          >
            {title || 'Your book'}
          </Text>
        </View>
      ) : (
        <Image
          source={{ uri: coverUrl }}
          onError={() => setFailedUrl(coverUrl ?? null)}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          style={styles.image}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
});
