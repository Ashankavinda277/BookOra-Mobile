import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export type ButtonVariant = 'primary' | 'secondary';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  leftIconName?: React.ComponentProps<typeof Feather>['name'];
  leftIconColor?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  leftIconName,
  leftIconColor,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();
  const isDisabled = disabled || loading;

  const backgroundColor = disabled
    ? colors.disabledBackground
    : variant === 'secondary'
      ? colors.background
      : colors.accent;

  const borderColor =
    !disabled && variant === 'secondary' ? colors.border : colors.transparent;

  const textColor = disabled
    ? colors.textDisabled
    : variant === 'secondary'
      ? colors.textPrimary
      : colors.textOnAccent;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: layout.controlHeight,
          borderRadius: radius.control,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          gap: spacing.sm,
          backgroundColor,
          borderColor,
          borderWidth: !disabled && variant === 'secondary' ? layout.borderWidth : 0,
        },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textColor}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ) : leftIcon ? (
        leftIcon
      ) : leftIconName ? (
        <Feather
          name={leftIconName}
          size={layout.iconSizeSm}
          color={leftIconColor ?? textColor}
        />
      ) : null}
      <Text
        style={[typography.button, { color: textColor }]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.4}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  pressed: {
    opacity: 0.84,
  },
});
