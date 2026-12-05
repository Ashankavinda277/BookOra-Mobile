import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  isPassword?: boolean;
  rightIconName?: React.ComponentProps<typeof Feather>['name'];
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

export function TextField({
  label,
  error,
  helperText,
  isPassword = false,
  rightIconName,
  secureTextEntry,
  containerStyle,
  editable = true,
  onFocus,
  onBlur,
  testID,
  ...inputProps
}: TextFieldProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const shouldMask = isPassword ? !isPasswordVisible : Boolean(secureTextEntry);
  const hasError = Boolean(error);

  const borderColor = hasError
    ? colors.error
    : isFocused
      ? colors.accent
      : colors.border;

  return (
    <View style={[styles.wrapper, { gap: spacing.sm }, containerStyle]}>
      {label ? (
        <Text style={[typography.description, { color: colors.textPrimary }]}>{label}</Text>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            minHeight: layout.controlHeight,
            borderRadius: radius.control,
            borderWidth: layout.borderWidth,
            borderColor,
            backgroundColor: colors.surface,
            paddingLeft: spacing.lg,
            paddingRight: isPassword ? spacing.xs : spacing.lg,
            gap: spacing.md,
          },
          !editable && styles.disabled,
        ]}
      >
        <TextInput
          testID={testID}
          editable={editable}
          secureTextEntry={shouldMask}
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            typography.body,
            {
              color: colors.textPrimary,
              paddingVertical: spacing.md,
            },
          ]}
          {...inputProps}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            hitSlop={4}
            style={[
              styles.iconButton,
              {
                minWidth: layout.minTouchTarget,
                minHeight: layout.minTouchTarget,
              },
            ]}
          >
            <Feather
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={layout.iconSizeMd}
              color={colors.textPrimary}
            />
          </Pressable>
        ) : rightIconName ? (
          <Feather
            name={rightIconName}
            size={layout.iconSizeMd}
            color={hasError ? colors.error : colors.textPrimary}
          />
        ) : hasError ? (
          <Feather
            name="alert-circle"
            size={layout.iconSizeMd}
            color={colors.error}
          />
        ) : null}
      </View>

      {hasError ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[typography.caption, { color: colors.error }]}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minWidth: 0,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.6,
  },
});
