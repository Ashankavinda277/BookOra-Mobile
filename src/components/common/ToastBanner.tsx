import { Feather } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';
import { HeartIcon } from './HeartIcon';

export type ToastTone = 'default' | 'favorite' | 'neutral';

export interface ToastBannerProps {
  visible: boolean;
  title: string;
  message?: string;
  iconName?: React.ComponentProps<typeof Feather>['name'];
  tone?: ToastTone;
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
  tone = 'default',
  actionLabel,
  onActionPress,
  onDismiss,
  durationMs,
  style,
  testID,
}: ToastBannerProps) {
  const { colors, typography, spacing, radius, layout, motion } = useTheme();
  const insets = useSafeAreaInsets();
  const timeout = durationMs ?? motion.toastDurationMs;

  const [translateY] = useState(() => new Animated.Value(24));
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      translateY.setValue(24);
      return;
    }

    const announcement = message ? `${title}. ${message}` : title;
    AccessibilityInfo.announceForAccessibility(announcement);

    let isMounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!isMounted) return;
        if (reduceMotion) {
          opacity.setValue(1);
          translateY.setValue(0);
          return;
        }
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.spring(translateY, {
            toValue: 0,
            damping: 20,
            stiffness: 240,
            useNativeDriver: true,
          }),
        ]).start();
      })
      .catch(() => {
        opacity.setValue(1);
        translateY.setValue(0);
      });

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (timeout > 0 && onDismiss) {
      timer = setTimeout(onDismiss, timeout);
    }

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, [visible, title, message, timeout, onDismiss, opacity, translateY]);

  if (!visible) {
    return null;
  }

  const badgeBg =
    tone === 'neutral'
      ? 'rgba(255, 255, 255, 0.12)'
      : 'rgba(214, 154, 39, 0.22)';

  const iconColor =
    tone === 'neutral' ? colors.toastText : colors.toastAction;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.overlayWrapper,
        {
          bottom: Math.max(insets.bottom, spacing.md) + spacing.sm,
          paddingHorizontal: spacing.lg,
        },
        style,
      ]}
    >
      <Animated.View
        testID={testID}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[
          styles.snackbar,
          {
            backgroundColor: colors.toastBackground,
            borderColor: colors.border,
            borderWidth: Platform.OS === 'android' ? 0 : StyleSheet.hairlineWidth,
            borderRadius: radius.control + 4,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.lg,
            gap: spacing.md,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
          {tone === 'favorite' ? (
            <HeartIcon filled size={16} color={iconColor} />
          ) : (
            <Feather name={iconName} size={16} color={iconColor} />
          )}
        </View>

        <View style={styles.textBlock}>
          <Text
            style={[typography.description, styles.titleText, { color: colors.toastText }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {message ? (
            <Text
              style={[typography.caption, { color: colors.toastSubtext }]}
              numberOfLines={1}
            >
              {message}
            </Text>
          ) : null}
        </View>

        {actionLabel && onActionPress ? (
          <Pressable
            onPress={onActionPress}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            hitSlop={8}
            style={({ pressed }) => [
              styles.actionButton,
              {
                minHeight: layout.minTouchTarget - 8,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                backgroundColor: pressed ? 'rgba(240, 185, 78, 0.18)' : 'transparent',
              },
            ]}
          >
            <Text style={[typography.description, styles.actionText, { color: colors.toastAction }]}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 50,
    alignItems: 'center',
  },
  snackbar: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  titleText: {
    fontWeight: '600',
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontWeight: '600',
  },
});
