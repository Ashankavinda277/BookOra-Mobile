import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';
import { HeartIcon } from './HeartIcon';

export interface SaveButtonProps {
  saved: boolean;
  onPress?: () => void;
  /** Displays "Save" / "Saved" text beside the icon for non-colour-only feedback. */
  showLabel?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SaveButton({
  saved,
  onPress,
  showLabel = false,
  style,
  testID,
}: SaveButtonProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from library' : 'Save to library'}
      accessibilityState={{ selected: saved }}
      style={({ pressed }) => [
        styles.base,
        {
          minWidth: layout.minTouchTarget,
          minHeight: layout.minTouchTarget,
          borderRadius: radius.control,
          backgroundColor: colors.surface,
          borderWidth: layout.borderWidth,
          borderColor: colors.border,
          paddingHorizontal: showLabel ? spacing.lg : 0,
          gap: spacing.sm,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <HeartIcon
        filled={saved}
        size={layout.iconSizeMd}
        color={saved ? colors.favorite : colors.textPrimary}
      />
      {showLabel ? (
        <Text
          style={[
            typography.button,
            { color: saved ? colors.accentText : colors.textPrimary },
          ]}
        >
          {saved ? 'Saved' : 'Save'}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.84,
  },
});
