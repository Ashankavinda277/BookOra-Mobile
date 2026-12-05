import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';
import { Button } from './Button';

export interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  testID?: string;
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  loading = false,
  testID,
}: ConfirmModalProps) {
  const { colors, typography, spacing, radius, layout } = useTheme();

  return (
    <Modal
      testID={testID}
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View
        style={[
          styles.backdrop,
          {
            backgroundColor: colors.overlay,
            paddingHorizontal: layout.screenGutter,
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityLabel="Close dialog"
          accessibilityRole="button"
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderWidth: layout.borderWidth,
              borderRadius: radius.control,
              padding: spacing.xl,
              gap: spacing.md,
            },
          ]}
        >
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[typography.description, { color: colors.textSecondary }]}>{message}</Text>

          <View style={[styles.actions, { gap: spacing.md, marginTop: spacing.xs }]}>
            <Button
              label={cancelLabel}
              variant="secondary"
              onPress={onCancel}
              disabled={loading}
              style={styles.actionButton}
            />
            <Button
              label={confirmLabel}
              variant="primary"
              onPress={onConfirm}
              loading={loading}
              style={styles.actionButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  actionButton: {
    flex: 1,
  },
});
