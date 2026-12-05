import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BookCard,
  BookSkeletonCard,
  FeedbackCard,
  SearchBar,
  ToastBanner,
} from '@/components/common';
import { useDebounce } from '@/hooks/useDebounce';
import {
  type BookSearchResult,
  useBrowseAllBooksQuery,
} from '@/store/api/openLibraryApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleSavedBook } from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/types/navigation';
import { extractWorkId, getBookCoverUrl } from '@/utils/openLibrary';

type Props = NativeStackScreenProps<RootStackParamList, 'AllBooks'>;

export function AllBooksScreen({ navigation, route }: Props) {
  const dispatch = useAppDispatch();
  const { colors, typography, spacing, radius, layout } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const savedBooks = useAppSelector((state) => state.favourites.items);

  const [filterText, setFilterText] = useState(route.params?.initialQuery ?? '');
  const trimmedFilter = filterText.trim();
  const debouncedFilter = useDebounce(trimmedFilter, 400);
  const remoteQuery = debouncedFilter.length >= 3 ? debouncedFilter : undefined;

  const [toastState, setToastState] = useState<{
    visible: boolean;
    saved: boolean;
    bookTitle: string;
  }>({ visible: false, saved: true, bookTitle: '' });

  const cardWidth = Math.floor(
    (screenWidth - layout.screenGutter * 2 - spacing.lg) / 2,
  );

  const { data, isLoading, isFetching, isError, refetch } = useBrowseAllBooksQuery(remoteQuery);

  const books = useMemo(() => {
    const docs = data?.docs ?? [];
    if (trimmedFilter.length > 0 && trimmedFilter.length < 3) {
      const lower = trimmedFilter.toLowerCase();
      return docs.filter(
        (doc) =>
          doc.title.toLowerCase().includes(lower) ||
          (doc.author_name?.[0]?.toLowerCase().includes(lower) ?? false),
      );
    }
    return docs;
  }, [data, trimmedFilter]);

  const handleToggleBook = (item: BookSearchResult) => {
    const workId = extractWorkId(item.key);
    const wasSaved = savedBooks.some((saved) => saved.workId === workId);
    const author = item.author_name?.[0] ?? 'Unknown author';

    dispatch(
      toggleSavedBook({
        workId,
        title: item.title,
        author,
        coverId: item.cover_i,
        coverUrl: getBookCoverUrl(item.cover_i, 'L'),
        firstPublishYear: item.first_publish_year,
      }),
    );

    setToastState({
      visible: true,
      saved: !wasSaved,
      bookTitle: item.title,
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.md,
            paddingBottom: spacing.sm,
            gap: spacing.lg,
          },
        ]}
      >
        <View style={[styles.topNav, { gap: spacing.sm }]}>
          <Pressable
            onPress={() => navigation.goBack()}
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

          <View style={styles.flex}>
            <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>All books</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Every genre, together in one collection.
            </Text>
          </View>
        </View>

        <SearchBar
          value={filterText}
          onChangeText={setFilterText}
          onClear={() => setFilterText('')}
          placeholder="Filter all books by title or author"
        />
      </View>

      {isLoading ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
          }}
        >
          <BookSkeletonCard />
        </View>
      ) : isError ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
          }}
        >
          <FeedbackCard
            iconName="wifi-off"
            title="A little interruption."
            message="I can’t connect right now. Check your connection, then try again."
            actionLabel="Try again"
            onActionPress={() => {
              refetch();
            }}
          />
        </View>
      ) : books.length === 0 ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
          }}
        >
          <FeedbackCard
            iconName="book-open"
            title="No books matched that filter."
            message="Try another title or clear your filter to browse all books."
            actionLabel="Show all books"
            onActionPress={() => setFilterText('')}
          />
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => extractWorkId(item.key)}
          numColumns={2}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                refetch();
              }}
              tintColor={colors.accent}
            />
          }
          contentContainerStyle={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.md,
            paddingBottom: spacing.xxxxl + spacing.xxl,
            gap: spacing.xl,
          }}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            gap: spacing.lg,
          }}
          ListHeaderComponent={
            <View
              style={[
                styles.countBar,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: layout.borderWidth,
                  borderRadius: radius.control,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm + 2,
                },
              ]}
            >
              <Text style={[typography.caption, styles.flex, { color: colors.textSecondary }]}>
                {`${books.length} BOOKS ACROSS ALL GENRES`}
              </Text>
              {filterText.trim().length > 0 ? (
                <Pressable
                  onPress={() => setFilterText('')}
                  accessibilityRole="button"
                  accessibilityLabel="Clear filter"
                >
                  <Text style={[typography.caption, { color: colors.accentText }]}>Clear</Text>
                </Pressable>
              ) : null}
            </View>
          }
          renderItem={({ item }) => {
            const workId = extractWorkId(item.key);
            const author = item.author_name?.[0] ?? 'Unknown author';
            const coverUrl = getBookCoverUrl(item.cover_i, 'M');
            const isSaved = savedBooks.some((saved) => saved.workId === workId);

            return (
              <BookCard
                title={item.title}
                author={author}
                coverUrl={coverUrl}
                variant="standard"
                width={cardWidth}
                saved={isSaved}
                onToggleSave={() => handleToggleBook(item)}
                onPress={() =>
                  navigation.navigate('BookDetails', {
                    workId,
                  })
                }
              />
            );
          }}
        />
      )}

      <ToastBanner
        visible={toastState.visible}
        title={toastState.saved ? 'Saved to Library' : 'Removed from Library'}
        message={toastState.bookTitle}
        iconName="heart"
        tone={toastState.saved ? 'favorite' : 'neutral'}
        onDismiss={() => setToastState((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    width: '100%',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  countBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  pressed: {
    opacity: 0.8,
  },
});
