import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export interface BookSkeletonCardProps {
  heading?: string;
  caption?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BookSkeletonCard({
  heading = 'Finding your next chapter…',
  caption = 'Loading book information…',
  style,
  testID,
}: BookSkeletonCardProps) {
  const { colors, typography, spacing, radius, layout, coverDimensions } = useTheme();
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let isMounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!isMounted || reduceMotion) {
          return;
        }
        animation = Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, {
              toValue: 0.55,
              duration: 750,
              useNativeDriver: true,
            }),
            Animated.timing(pulse, {
              toValue: 1,
              duration: 750,
              useNativeDriver: true,
            }),
          ]),
        );
        animation.start();
      })
      .catch(() => {
        // Ignore accessibility query error
      });

    return () => {
      isMounted = false;
      animation?.stop();
    };
  }, [pulse]);

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={caption}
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
      <Text style={[typography.bookTitle, { color: colors.textPrimary }]}>{heading}</Text>

      <Animated.View style={[styles.row, { gap: spacing.lg, opacity: pulse }]}>
        <View
          style={{
            width: coverDimensions.skeleton.width,
            height: coverDimensions.skeleton.height,
            borderRadius: radius.cover,
            backgroundColor: colors.selected,
          }}
        />
        <View style={[styles.lines, { gap: spacing.md }]}>
          <View
            style={[
              styles.line,
              {
                width: '90%',
                borderRadius: radius.skeleton,
                backgroundColor: colors.selected,
              },
            ]}
          />
          <View
            style={[
              styles.line,
              {
                width: '70%',
                borderRadius: radius.skeleton,
                backgroundColor: colors.selected,
              },
            ]}
          />
          <View
            style={[
              styles.line,
              {
                width: '80%',
                borderRadius: radius.skeleton,
                backgroundColor: colors.selected,
              },
            ]}
          />
        </View>
      </Animated.View>

      <Text style={[typography.caption, { color: colors.textSecondary }]}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  lines: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  line: {
    height: 12,
  },
});
