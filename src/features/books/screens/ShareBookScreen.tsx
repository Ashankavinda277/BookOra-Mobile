import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import React, { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCover, Button, ToastBanner } from '@/components/common';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/types/navigation';
import { buildBookDeepLink } from '@/utils/deepLink';
import { extractWorkId } from '@/utils/openLibrary';

type Props = NativeStackScreenProps<RootStackParamList, 'ShareBook'>;

export function ShareBookScreen({ navigation, route }: Props) {
  const { colors, typography, spacing, layout } = useTheme();
  const { workId, title, author, coverUrl } = route.params;
  const normalizedId = extractWorkId(workId);
  const canonicalDeepLink = buildBookDeepLink(normalizedId);
  const runtimeDeepLink = Linking.createURL(`book/${normalizedId}`);
  const shareUrl = runtimeDeepLink.startsWith('exp://') ? runtimeDeepLink : canonicalDeepLink;

  const [copiedToastVisible, setCopiedToastVisible] = useState(false);

  const handleNativeShare = async () => {
    try {
      await Share.share({
        title,
        message: `${title} by ${author} — Open in Bookora: ${shareUrl}`,
        url: shareUrl,
      });
    } catch {
      // Cancelling the system share sheet is not an error or copy success
    }
  };

  const handleCopyLink = async () => {
    try {
      await Clipboard.setStringAsync(shareUrl);
      setCopiedToastVisible(true);
    } catch {
      // Do not show copy confirmation unless clipboard write succeeded
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xxxl,
            gap: spacing.xxl,
          },
        ]}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back to Book details"
          style={[styles.backRow, { minHeight: layout.minTouchTarget, gap: spacing.sm }]}
        >
          <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
          <Text style={[typography.description, { color: colors.textPrimary }]}>Book details</Text>
        </Pressable>

        <View
          style={[
            styles.previewBlock,
            { paddingTop: spacing.xxl, paddingBottom: spacing.xl, gap: spacing.md },
          ]}
        >
          <BookCover coverUrl={coverUrl} title={title} width={112} />
          <Text style={[typography.sectionHeading, styles.centered, { color: colors.textPrimary }]}>
            {title}
          </Text>
          <Text style={[typography.description, styles.centered, { color: colors.textSecondary }]}>
            {author}
          </Text>
        </View>

        <View
          style={[
            styles.sheetCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderWidth: layout.borderWidth,
              paddingHorizontal: spacing.xl,
              paddingVertical: spacing.xxl,
              gap: spacing.lg,
            },
          ]}
        >
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Good stories travel.
          </Text>
          <Text style={[typography.description, { color: colors.textSecondary }]}>
            Share this book with someone who’d love it.
          </Text>

          <View style={[styles.linkRow, { paddingVertical: spacing.md, gap: spacing.md }]}>
            <Feather name="link-2" size={layout.iconSizeMd} color={colors.textPrimary} />
            <Text style={[typography.caption, styles.flex, { color: colors.textSecondary }]}>
              {shareUrl}
            </Text>
          </View>

          <Button label="Share link" onPress={handleNativeShare} fullWidth />
          <Button label="Copy link" variant="secondary" onPress={handleCopyLink} fullWidth />
        </View>

        <Text style={[typography.caption, styles.centered, { color: colors.textSecondary }]}>
          The link opens this exact book in Bookora.
        </Text>
      </ScrollView>

      <ToastBanner
        visible={copiedToastVisible}
        title="Link copied"
        message="Ready to share your next good read."
        iconName="check"
        tone="default"
        onDismiss={() => setCopiedToastVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewBlock: {
    alignItems: 'center',
    width: '100%',
  },
  centered: {
    textAlign: 'center',
  },
  sheetCard: {
    borderRadius: 16,
    width: '100%',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  flex: {
    flex: 1,
  },
});
