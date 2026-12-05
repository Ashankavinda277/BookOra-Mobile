import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';
import { BookCover } from './BookCover';

export type BookCardVariant = 'compact' | 'standard';

export interface BookCardProps {
  title: string;
  author?: string;
  coverUrl?: string;
  variant?: BookCardVariant;
  width?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BookCard({
  title,
  author,
  coverUrl,
  variant = 'compact',
  width,
  onPress,
  style,
  testID,
}: BookCardProps) {
  const { colors, typography, spacing, coverDimensions } = useTheme();
  const isCompact = variant === 'compact';
  const cardWidth =
    width ?? (isCompact ? coverDimensions.compact.width : coverDimensions.standard.width);

  const accessibilityLabel = author ? `${title} by ${author}` : title;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.card,
        {
          width: cardWidth,
          gap: spacing.sm,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <BookCover coverUrl={coverUrl} title={title} size={variant} width={cardWidth} />

      <Text
        style={[
          isCompact ? typography.description : typography.bookTitle,
          { color: colors.textPrimary },
        ]}
        numberOfLines={2}
      >
        {title}
      </Text>

      {author ? (
        <Text
          style={[
            isCompact ? typography.caption : typography.description,
            { color: colors.textSecondary },
          ]}
          numberOfLines={1}
        >
          {author}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
  },
  pressed: {
    opacity: 0.84,
  },
});
