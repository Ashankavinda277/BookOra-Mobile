import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

export function BookDetailsScreen({ navigation, route }: Props) {
  const { colors, typography, spacing, radius, layout } = useTheme();
  const dispatch = useAppDispatch();

  const normalizedWorkId = extractWorkId(route.params.workId);
  const savedBooks = useAppSelector((state) => state.favourites.items);
  const existingSaved = savedBooks.find((item) => item.workId === normalizedWorkId);
  const isSaved = Boolean(existingSaved);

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
            paddingTop: spacing.lg,
            paddingBottom: spacing.xxxl,
            gap: spacing.xl,
          },
        ]}
      >
        <View style={[styles.topNav, { gap: spacing.sm }]}>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={[
              styles.iconTarget,
              { width: layout.minTouchTarget, height: layout.minTouchTarget },
            ]}
          >
            <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
          </Pressable>

          <Text style={[typography.description, styles.flex, { color: colors.textPrimary }]}>
            Book details
          </Text>

          <Pressable
            onPress={handleOpenShare}
            accessibilityRole="button"
            accessibilityLabel="Share book"
            style={[
              styles.iconTarget,
              { width: layout.minTouchTarget, height: layout.minTouchTarget },
            ]}
          >
            <Feather name="share-2" size={layout.iconSizeMd} color={colors.textPrimary} />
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
            <View style={[styles.coverContainer, { paddingVertical: spacing.xs }]}>
              <BookCover coverUrl={coverUrl} title={title} width={152} />
            </View>

            <View style={{ gap: spacing.sm }}>
              <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>{title}</Text>
              {subtitle ? (
                <Text style={[typography.body, { color: colors.textSecondary }]}>{subtitle}</Text>
              ) : null}
              <Text style={[typography.bookTitle, { color: colors.accentText }]}>{author}</Text>
            </View>

            {publishYear || primaryCategory ? (
              <View style={[styles.metaRow, { gap: spacing.md }]}>
                {publishYear ? (
                  <Text
                    style={[typography.description, styles.flex, { color: colors.textSecondary }]}
                  >
                    {publishYear}
                  </Text>
                ) : null}
                {primaryCategory ? (
                  <Text
                    style={[typography.description, styles.flex, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {primaryCategory}
                  </Text>
                ) : null}
              </View>
            ) : null}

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

            <View style={{ gap: spacing.md }}>
              <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
                About the book
              </Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>{description}</Text>
            </View>

            {subjects.length > 0 ? (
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
            ) : null}

            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Cover via Open Library · Editorial summary
            </Text>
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
    marginHorizontal: -12,
  },
  iconTarget: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  coverContainer: {
    alignItems: 'center',
    width: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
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
  subjectsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  pressed: {
    opacity: 0.84,
  },
});
