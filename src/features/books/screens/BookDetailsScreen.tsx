import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BookCover,
  BookSkeletonCard,
  Button,
  CategoryChip,
  FeedbackCard,
  HeartIcon,
  ToastBanner,
} from '@/components/common';
import {
  useGetAuthorDetailsQuery,
  useGetBookDetailsQuery,
} from '@/store/api/openLibraryApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { removeSavedBook, saveBook } from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { SavedBook } from '@/types/book';
import type { RootStackParamList } from '@/types/navigation';
import {
  extractWorkId,
  formatBookDescription,
  getBookCoverUrl,
} from '@/utils/openLibrary';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetails'>;

const DESCRIPTION_COLLAPSE_THRESHOLD = 260;

export function BookDetailsScreen({ navigation, route }: Props) {
  const { colors, typography, spacing, radius, layout } = useTheme();
  const dispatch = useAppDispatch();

  const normalizedWorkId = extractWorkId(route.params.workId);
  const savedBooks = useAppSelector((state) => state.favourites.items);
  const existingSaved = savedBooks.find((item) => item.workId === normalizedWorkId);
  const isSaved = Boolean(existingSaved);

  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [toastState, setToastState] = useState<{
    visible: boolean;
    type: 'saved' | 'removed';
    removedSnapshot?: SavedBook;
  }>({ visible: false, type: 'saved' });

  const {
    data: details,
    isLoading,
    isError,
    refetch,
  } = useGetBookDetailsQuery(normalizedWorkId);

  const firstAuthorKey = details?.authors?.[0]?.author?.key;
  const { data: authorDetails } = useGetAuthorDetailsQuery(firstAuthorKey ?? '', {
    skip: !firstAuthorKey,
  });

  const title = details?.title ?? existingSaved?.title ?? 'Untitled book';
  const subtitle = details?.subtitle;
  const author =
    authorDetails?.name ?? existingSaved?.author ?? 'Author via Open Library';

  const coverId = details?.covers?.[0] ?? existingSaved?.coverId;
  const coverUrl = getBookCoverUrl(coverId, 'L') ?? existingSaved?.coverUrl;

  const publishYear =
    details?.first_publish_date ?? existingSaved?.firstPublishYear?.toString();

  const subjects = (details?.subjects ?? existingSaved?.subjects ?? []).slice(0, 6);
  const primaryCategory = subjects[0];
  const description =
    formatBookDescription(details?.description) ??
    existingSaved?.description ??
    'An editorial summary for this edition is not available on Open Library yet. Save it to your shelf to keep track of it.';

  const isLongDescription = description.length > DESCRIPTION_COLLAPSE_THRESHOLD;
  const openLibraryUrl = `https://openlibrary.org/works/${normalizedWorkId}`;

  const handleToggleSave = () => {
    if (isSaved && existingSaved) {
      dispatch(removeSavedBook(normalizedWorkId));
      setToastState({
        visible: true,
        type: 'removed',
        removedSnapshot: existingSaved,
      });
    } else {
      const parsedYear = publishYear ? Number.parseInt(publishYear.slice(0, 4), 10) : undefined;
      dispatch(
        saveBook({
          workId: normalizedWorkId,
          title,
          author,
          coverId,
          coverUrl,
          firstPublishYear: Number.isNaN(parsedYear) ? undefined : parsedYear,
          subjects,
          description,
        }),
      );
      setToastState({ visible: true, type: 'saved' });
    }
  };

  const handleUndoRemove = () => {
    if (toastState.removedSnapshot) {
      dispatch(saveBook(toastState.removedSnapshot));
    }
    setToastState((prev) => ({ ...prev, visible: false }));
  };

  const handleOpenShare = () => {
    navigation.navigate('ShareBook', {
      workId: normalizedWorkId,
      title,
      author,
      coverUrl,
    });
  };

  const handleOpenExternal = () => {
    Linking.openURL(openLibraryUrl).catch(() => {
      // Ignore browser open error
    });
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { screen: 'Home' });
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.md,
            paddingBottom: spacing.xxxxl + spacing.xxl,
            gap: spacing.xl,
          },
        ]}
      >
        <View style={[styles.topNav, { gap: spacing.sm }]}>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [
              styles.navCircle,
              {
                width: 44,
                height: 44,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: layout.borderWidth,
              },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
          </Pressable>

          <Text
            style={[
              typography.description,
              styles.topNavTitle,
              { color: colors.textSecondary },
            ]}
          >
            Book details
          </Text>

          <Pressable
            onPress={handleOpenShare}
            accessibilityRole="button"
            accessibilityLabel="Share book"
            style={({ pressed }) => [
              styles.navCircle,
              {
                width: 44,
                height: 44,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: layout.borderWidth,
              },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="share-2" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        {isLoading && !existingSaved ? (
          <BookSkeletonCard />
        ) : isError && !existingSaved ? (
          <FeedbackCard
            iconName="book-open"
            title="This book isn’t available right now."
            message="We couldn’t load details for this edition. Check your connection or try searching again."
            actionLabel="Try again"
            onActionPress={() => {
              refetch();
            }}
          />
        ) : (
          <>
            <View
              style={[
                styles.heroStage,
                {
                  backgroundColor: colors.selected,
                  borderColor: colors.border,
                  borderWidth: layout.borderWidth,
                  borderRadius: 20,
                  paddingVertical: spacing.xxl,
                  paddingHorizontal: spacing.xl,
                },
              ]}
            >
              <View style={styles.coverShadow}>
                <BookCover coverUrl={coverUrl} title={title} width={160} />
              </View>
            </View>

            <View style={[styles.identityBlock, { gap: spacing.xs }]}>
              <Text
                style={[typography.screenTitle, styles.centered, { color: colors.textPrimary }]}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text style={[typography.body, styles.centered, { color: colors.textSecondary }]}>
                  {subtitle}
                </Text>
              ) : null}
              <Text
                style={[
                  typography.bookTitle,
                  styles.centered,
                  { color: colors.accentText, marginTop: spacing.xs },
                ]}
              >
                {author}
              </Text>
            </View>

            <View
              style={[
                styles.metaCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: layout.borderWidth,
                  borderRadius: radius.control + 2,
                  paddingVertical: spacing.md,
                  paddingHorizontal: spacing.sm,
                },
              ]}
            >
              <View style={styles.metaCell}>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>PUBLISHED</Text>
                <Text
                  style={[typography.description, styles.metaValue, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {publishYear ? publishYear.slice(0, 4) : '—'}
                </Text>
              </View>

              <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />

              <View style={styles.metaCell}>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>GENRE</Text>
                <Text
                  style={[typography.description, styles.metaValue, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {primaryCategory ?? 'General'}
                </Text>
              </View>

              <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />

              <View style={styles.metaCell}>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>SOURCE</Text>
                <Text
                  style={[typography.description, styles.metaValue, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  Open Library
                </Text>
              </View>
            </View>

            <View style={[styles.actionsRow, { gap: spacing.md }]}>
              <Button
                label={isSaved ? 'Saved in Library' : 'Save to Library'}
                variant={isSaved ? 'secondary' : 'primary'}
                leftIcon={
                  <HeartIcon
                    filled={isSaved}
                    size={18}
                    color={isSaved ? colors.favorite : colors.textOnAccent}
                  />
                }
                onPress={handleToggleSave}
                accessibilityLabel={isSaved ? 'Remove from library' : 'Save to library'}
                style={styles.flex}
              />

              <Pressable
                onPress={handleOpenShare}
                accessibilityRole="button"
                accessibilityLabel="Share book"
                style={({ pressed }) => [
                  styles.shareSquare,
                  {
                    width: layout.controlHeight,
                    height: layout.controlHeight,
                    borderRadius: radius.control,
                    backgroundColor: colors.surface,
                    borderWidth: layout.borderWidth,
                    borderColor: colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Feather name="share-2" size={layout.iconSizeMd} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View
              style={[
                styles.aboutCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: layout.borderWidth,
                  borderRadius: radius.control + 4,
                  padding: spacing.xl,
                  gap: spacing.md,
                },
              ]}
            >
              <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
                About the book
              </Text>
              <Text
                style={[typography.body, { color: colors.textSecondary }]}
                numberOfLines={isLongDescription && !isDescriptionExpanded ? 5 : undefined}
              >
                {description}
              </Text>

              {isLongDescription ? (
                <Pressable
                  onPress={() => setIsDescriptionExpanded((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={isDescriptionExpanded ? 'Show less' : 'Read more'}
                  style={styles.readMoreButton}
                >
                  <Text style={[typography.description, { color: colors.accentText }]}>
                    {isDescriptionExpanded ? 'Show less' : 'Read more'}
                  </Text>
                </Pressable>
              ) : null}

              <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />

              <Pressable
                onPress={handleOpenExternal}
                accessibilityRole="link"
                accessibilityLabel="View edition on Open Library"
                style={({ pressed }) => [
                  styles.externalRow,
                  { gap: spacing.sm },
                  pressed && styles.pressed,
                ]}
              >
                <Feather name="external-link" size={16} color={colors.accentText} />
                <Text style={[typography.description, styles.flex, { color: colors.accentText }]}>
                  View on Open Library
                </Text>
                <Feather name="chevron-right" size={16} color={colors.textMuted} />
              </Pressable>
            </View>

            {subjects.length > 0 ? (
              <View style={{ gap: spacing.md }}>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  EXPLORE TOPICS
                </Text>
                <View style={[styles.subjectsRow, { gap: spacing.sm }]}>
                  {subjects.map((subject) => (
                    <CategoryChip
                      key={subject}
                      label={subject}
                      onPress={() =>
                        navigation.navigate('MainTabs', {
                          screen: 'Search',
                          params: { initialQuery: subject },
                        })
                      }
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <ToastBanner
        visible={toastState.visible}
        title={toastState.type === 'saved' ? 'Saved to Library' : 'Removed from Library'}
        message={
          toastState.type === 'saved'
            ? 'Find it on your shelf anytime.'
            : 'Changed your mind?'
        }
        iconName="heart"
        tone={toastState.type === 'saved' ? 'favorite' : 'neutral'}
        actionLabel={toastState.type === 'removed' ? 'Undo' : undefined}
        onActionPress={toastState.type === 'removed' ? handleUndoRemove : undefined}
        onDismiss={() => setToastState((prev) => ({ ...prev, visible: false }))}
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
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topNavTitle: {
    flex: 1,
    textAlign: 'center',
  },
  flex: {
    flex: 1,
  },
  heroStage: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  coverShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 10,
  },
  identityBlock: {
    alignItems: 'center',
    width: '100%',
  },
  centered: {
    textAlign: 'center',
  },
  metaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  metaCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 4,
  },
  metaValue: {
    fontWeight: '600',
  },
  metaDivider: {
    width: 1,
    height: 28,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  shareSquare: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutCard: {
    width: '100%',
  },
  readMoreButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  cardDivider: {
    height: 1,
    width: '100%',
  },
  externalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
  },
  subjectsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  pressed: {
    opacity: 0.82,
  },
});
