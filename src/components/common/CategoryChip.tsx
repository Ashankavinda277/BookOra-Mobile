import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export interface CategoryChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function CategoryChip({
  label,
  selected = false,
  onPress,
  style,
  testID,
}: CategoryChipProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          minHeight: layout.chipHeight,
          borderRadius: radius.chip,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          backgroundColor: selected ? colors.selected : colors.background,
          borderWidth: selected ? 0 : layout.borderWidth,
          borderColor: selected ? colors.transparent : colors.border,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          typography.description,
          { color: selected ? colors.accentText : colors.textPrimary },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.84,
  },
});
