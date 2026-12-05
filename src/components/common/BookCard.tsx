import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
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
  saved?: boolean;
  onToggleSave?: () => void;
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
  saved = false,
  onToggleSave,
  onPress,
  style,
  testID,
}: BookCardProps) {
  const { colors, typography, spacing, radius, layout, coverDimensions } = useTheme();
  const isCompact = variant === 'compact';
  const cardWidth =
    width ?? (isCompact ? coverDimensions.compact.width : coverDimensions.standard.width);

  const accessibilityLabel = author ? `${title} by ${author}` : title;

  return (
    <View style={[styles.wrapper, { width: cardWidth }, style]}>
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

      {onToggleSave ? (
        <Pressable
          onPress={onToggleSave}
          accessibilityRole="button"
          accessibilityLabel={
            saved ? `Remove ${title} from library` : `Save ${title} to library`
          }
          accessibilityState={{ selected: saved }}
          hitSlop={4}
          style={({ pressed }) => [
            styles.saveOverlay,
            {
              backgroundColor: saved ? colors.selected : colors.surface,
              borderColor: saved ? colors.accent : colors.border,
              borderWidth: layout.borderWidth,
              borderRadius: radius.control,
            },
            pressed && styles.pressed,
          ]}
        >
          <Feather
            name={saved ? 'check' : 'heart'}
            size={18}
            color={saved ? colors.accentText : colors.textPrimary}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  card: {
    alignItems: 'flex-start',
  },
  saveOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.84,
  },
});
