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

export interface FeedbackCardProps {
  iconName: React.ComponentProps<typeof Feather>['name'];
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function FeedbackCard({
  iconName,
  title,
  message,
  actionLabel,
  onActionPress,
  style,
  testID,
}: FeedbackCardProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();

  return (
    <View
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: layout.borderWidth,
          borderRadius: radius.control,
          padding: spacing.xl,
          gap: spacing.md,
        },
        style,
      ]}
    >
      <Feather name={iconName} size={layout.iconSizeLg} color={colors.textPrimary} />

      <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>{title}</Text>

      <Text style={[typography.description, { color: colors.textSecondary }]}>{message}</Text>

      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [
            styles.actionButton,
            { minHeight: layout.minTouchTarget },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[typography.bookTitle, { color: colors.accentText }]}>
            {`${actionLabel} →`}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'flex-start',
  },
  actionButton: {
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
