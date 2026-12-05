import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onClear?: () => void;
  /** When provided, renders as a tappable search button (e.g. on Home screen). */
  onPress?: () => void;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SearchBar({
  value = '',
  onChangeText,
  placeholder = 'Title, author or keyword',
  onSubmit,
  onClear,
  onPress,
  autoFocus = false,
  accessibilityLabel = 'Search books',
  style,
  testID,
}: SearchBarProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const sharedContainerStyle: ViewStyle = {
    minHeight: layout.controlHeight,
    borderRadius: radius.control,
    borderWidth: layout.borderWidth,
    borderColor: isFocused ? colors.accent : colors.border,
    backgroundColor: colors.surface,
    paddingLeft: spacing.lg,
    paddingRight: value.length > 0 && !onPress ? spacing.xs : spacing.lg,
    gap: spacing.md,
  };

  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [
          styles.container,
          sharedContainerStyle,
          pressed && styles.pressed,
          style,
        ]}
      >
        <Feather name="search" size={layout.iconSizeMd} color={colors.textPrimary} />
        <Text
          style={[styles.placeholderText, typography.body, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {placeholder}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.container, sharedContainerStyle, style]}>
      <Feather name="search" size={layout.iconSizeMd} color={colors.textPrimary} />
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        autoFocus={autoFocus}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={onSubmit}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.input,
          typography.body,
          {
            color: colors.textPrimary,
            paddingVertical: spacing.md,
          },
        ]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => {
            onChangeText?.('');
            onClear?.();
          }}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={4}
          style={[
            styles.clearButton,
            {
              minWidth: layout.minTouchTarget,
              minHeight: layout.minTouchTarget,
            },
          ]}
        >
          <Feather name="x" size={layout.iconSizeSm} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  input: {
    flex: 1,
    minWidth: 0,
  },
  placeholderText: {
    flex: 1,
  },
  clearButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
});
