import { Feather } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import {
  AccessibilityInfo,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';
import { Button } from './Button';

export interface ToastBannerProps {
  visible: boolean;
  title: string;
  message?: string;
  iconName?: React.ComponentProps<typeof Feather>['name'];
  actionLabel?: string;
  onActionPress?: () => void;
  onDismiss?: () => void;
  /** Auto-dismiss timeout in ms. Defaults to 3000 ms per Bookora Foundation. Pass 0 to disable. */
  durationMs?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ToastBanner({
  visible,
  title,
  message,
  iconName = 'check',
  actionLabel,
  onActionPress,
  onDismiss,
  durationMs,
  style,
  testID,
}: ToastBannerProps) {
  const { colors, typography, spacing, radius, layout, motion } = useTheme();
  const timeout = durationMs ?? motion.toastDurationMs;

  useEffect(() => {
    if (!visible) {
      return;
    }

    const announcement = message ? `${title}. ${message}` : title;
    AccessibilityInfo.announceForAccessibility(announcement);

    if (timeout > 0 && onDismiss) {
      const timer = setTimeout(onDismiss, timeout);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [visible, title, message, timeout, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
          borderWidth: layout.borderWidth,
          borderRadius: radius.control,
          padding: spacing.xl,
          gap: spacing.md,
        },
        style,
      ]}
    >
      <View style={[styles.header, { gap: spacing.sm }]}>
        <Feather name={iconName} size={layout.iconSizeLg} color={colors.textPrimary} />
        <Text style={[styles.title, typography.bookTitle, { color: colors.textPrimary }]}>
          {title}
        </Text>
      </View>

      {message ? (
        <Text style={[typography.description, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}

      {actionLabel && onActionPress ? (
        <Button label={actionLabel} variant="secondary" onPress={onActionPress} fullWidth />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  title: {
    flex: 1,
  },
});
