import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  type RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BookCard,
  BookSkeletonCard,
  CategoryChip,
  FeedbackCard,
  SearchBar,
  ToastBanner,
} from '@/components/common';
import { BOOK_CATEGORIES, MOOD_CHIPS } from '@/features/books/services/catalog';
import { useDebounce } from '@/hooks/useDebounce';
import { type BookSearchResult, useSearchBooksQuery } from '@/store/api/openLibraryApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  addRecentSearch,
  clearRecentSearches,
  toggleSavedBook,
} from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';
import { extractWorkId, getBookCoverUrl } from '@/utils/openLibrary';

type SearchNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Search'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type SearchRouteProp = RouteProp<MainTabParamList, 'Search'>;
type ResultFilter = 'all' | 'with-cover' | 'recent';

const MIN_SEARCH_LENGTH = 3;

const CATEGORY_ICONS: Record<string, React.ComponentProps<typeof Feather>['name']> = {
  fiction: 'book-open',
  'personal-growth': 'compass',
  biography: 'user',
  nature: 'sun',
  'art-creativity': 'feather',
  history: 'clock',
};

export function SearchScreen() {
  const navigation = useNavigation<SearchNavProp>();
  const route = useRoute<SearchRouteProp>();
  const dispatch = useAppDispatch();
  const { colors, typography, spacing, radius, layout } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const recentSearches = useAppSelector((state) => state.favourites.recentSearches);
  const savedBooks = useAppSelector((state) => state.favourites.items);

  const resultCardWidth = Math.floor(
    (screenWidth - layout.screenGutter * 2 - spacing.lg) / 2,
  );
  const genreTileWidth = Math.floor(
    (screenWidth - layout.screenGutter * 2 - spacing.md) / 2,
  );

  const initialQueryParam = route.params?.initialQuery;
  const [prevInitialQuery, setPrevInitialQuery] = useState<string | undefined>(initialQueryParam);
  const [query, setQuery] = useState(initialQueryParam ?? '');
  const [selectedMood, setSelectedMood] = useState<string>(MOOD_CHIPS[0].id);
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');
  const [toastState, setToastState] = useState<{
    visible: boolean;
    saved: boolean;
    bookTitle: string;
  }>({ visible: false, saved: true, bookTitle: '' });

  if (initialQueryParam !== prevInitialQuery) {
    setPrevInitialQuery(initialQueryParam);
    if (initialQueryParam) {
      setQuery(initialQueryParam);
      setResultFilter('all');
    }
  }

  useEffect(() => {
    if (initialQueryParam) {
      dispatch(addRecentSearch(initialQueryParam));
    }
  }, [initialQueryParam, dispatch]);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebounce(trimmedQuery, 400);
  const isTooShort = trimmedQuery.length > 0 && trimmedQuery.length < MIN_SEARCH_LENGTH;
  const isSearching = debouncedQuery.length >= MIN_SEARCH_LENGTH;

  const { data, isLoading, isFetching, isError, error, refetch } = useSearchBooksQuery(
    debouncedQuery,
    {
      skip: !isSearching,
    },
  );

  const isNetworkError =
    Boolean(error) &&
    typeof error === 'object' &&
    'status' in error &&
    error.status === 'FETCH_ERROR';

  const filteredResults = useMemo(() => {
    const docs = data?.docs ?? [];
    if (resultFilter === 'with-cover') {
      return docs.filter((item) => Boolean(item.cover_i));
    }
    if (resultFilter === 'recent') {
      return [...docs].sort(
        (a, b) => (b.first_publish_year ?? 0) - (a.first_publish_year ?? 0),
      );
    }
    return docs;
  }, [data, resultFilter]);

  const handleSubmitSearch = () => {
    const trimmed = query.trim();
    if (trimmed) {
      dispatch(addRecentSearch(trimmed));
    }
  };

  const handlePickTerm = (term: string) => {
    setQuery(term);
    setResultFilter('all');
    dispatch(addRecentSearch(term));
  };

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
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.headerContainer,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.lg,
            paddingBottom: spacing.sm,
            gap: spacing.lg,
          },
        ]}
      >
        <View style={[styles.topHeaderRow, { gap: spacing.sm }]}>
          <View style={[styles.flex, { gap: spacing.xs }]}>
            <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
              {isSearching || isTooShort ? 'Search results' : 'Explore'}
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              {isSearching
                ? `Matching books for “${debouncedQuery}”`
                : isTooShort
                  ? 'Type at least 3 characters to search Open Library.'
                  : 'Search titles, authors, or browse by topic.'}
            </Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Categories')}
            accessibilityRole="button"
            accessibilityLabel="Explore all categories"
            style={({ pressed }) => [
              styles.headerCircle,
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
            <Feather name="grid" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <SearchBar
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            if (!text.trim()) {
              setResultFilter('all');
            }
          }}
          onSubmit={handleSubmitSearch}
          onClear={() => {
            setQuery('');
            setResultFilter('all');
          }}
          placeholder="Title, author or keyword"
        />
      </View>

      {isTooShort ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
          }}
        >
          <FeedbackCard
            iconName="search"
            title="Keep typing…"
            message="Enter at least 3 characters to search across titles, authors, and topics."
          />
        </View>
      ) : !isSearching ? (
        <ScrollView
          contentContainerStyle={[
            styles.idleContent,
            {
              paddingHorizontal: layout.screenGutter,
              paddingTop: spacing.lg,
              paddingBottom: spacing.xxxxl,
              gap: spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {recentSearches.length > 0 ? (
            <View style={{ gap: spacing.md }}>
              <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
                <Text style={[typography.caption, styles.flex, { color: colors.textSecondary }]}>
                  RECENT SEARCHES
                </Text>
                <Pressable
                  onPress={() => dispatch(clearRecentSearches())}
                  accessibilityRole="button"
                  accessibilityLabel="Clear recent searches"
                  style={styles.inlineLink}
                >
                  <Text style={[typography.description, { color: colors.accentText }]}>Clear</Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.groupedCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: layout.borderWidth,
                    borderRadius: radius.control + 4,
                  },
                ]}
              >
                {recentSearches.map((term, index) => (
                  <React.Fragment key={term}>
                    <Pressable
                      onPress={() => handlePickTerm(term)}
                      accessibilityRole="button"
                      accessibilityLabel={`Search again for ${term}`}
                      style={({ pressed }) => [
                        styles.recentRow,
                        {
                          paddingHorizontal: spacing.lg,
                          minHeight: 54,
                          gap: spacing.md,
                        },
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: colors.selected }]}>
                        <Feather name="clock" size={16} color={colors.accentText} />
                      </View>
                      <Text
                        style={[typography.body, styles.flex, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {term}
                      </Text>
                      <Feather
                        name="arrow-up-left"
                        size={layout.iconSizeSm}
                        color={colors.textMuted}
                      />
                    </Pressable>
                    {index < recentSearches.length - 1 ? (
                      <View
                        style={[
                          styles.insetDivider,
                          { backgroundColor: colors.border, marginLeft: 64 },
                        ]}
                      />
                    ) : null}
                  </React.Fragment>
                ))}
              </View>
            </View>
          ) : null}

          <View style={{ gap: spacing.md }}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              BROWSE BY MOOD
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.sm }}
            >
              {MOOD_CHIPS.map((mood) => (
                <CategoryChip
                  key={mood.id}
                  label={mood.label}
                  selected={selectedMood === mood.id}
                  onPress={() => {
                    setSelectedMood(mood.id);
                    handlePickTerm(mood.query);
                  }}
                />
              ))}
            </ScrollView>
          </View>

          <View style={{ gap: spacing.md }}>
            <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
              <Text style={[typography.caption, styles.flex, { color: colors.textSecondary }]}>
                EXPLORE GENRES
              </Text>
              <Pressable
                onPress={() => navigation.navigate('AllBooks')}
                accessibilityRole="button"
                accessibilityLabel="See all books"
                style={styles.inlineLink}
              >
                <Text style={[typography.description, { color: colors.accentText }]}>See all</Text>
              </Pressable>
            </View>

            <View style={[styles.genreGrid, { gap: spacing.md }]}>
              {BOOK_CATEGORIES.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() => handlePickTerm(category.label)}
                  accessibilityRole="button"
                  accessibilityLabel={`Browse ${category.label}: ${category.subtitle}`}
                  style={({ pressed }) => [
                    styles.genreTile,
                    {
                      width: genreTileWidth,
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderWidth: layout.borderWidth,
                      borderRadius: radius.control + 4,
                      padding: spacing.lg,
                      gap: spacing.sm,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.iconBadge, { backgroundColor: colors.selected }]}>
                    <Feather
                      name={CATEGORY_ICONS[category.id] ?? 'book-open'}
                      size={16}
                      color={colors.accentText}
                    />
                  </View>
                  <Text
                    style={[typography.bookTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {category.label}
                  </Text>
                  <Text
                    style={[typography.caption, { color: colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {category.subtitle}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      ) : isLoading || isFetching ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
            gap: spacing.lg,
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
            iconName={isNetworkError ? 'wifi-off' : 'alert-circle'}
            title={isNetworkError ? 'A little interruption.' : 'Search couldn’t complete.'}
            message={
              isNetworkError
                ? 'I can’t connect right now. Check your connection, then try again.'
                : 'Open Library didn’t return results for that query. Try a different title or author.'
            }
            actionLabel="Try again"
            onActionPress={() => {
              refetch();
            }}
          />
        </View>
      ) : filteredResults.length === 0 ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
          }}
        >
          <FeedbackCard
            iconName="search"
            title="No books matched that search."
            message={`We couldn’t find results for “${debouncedQuery}”. Try another title, author, or browse genres.`}
            actionLabel={resultFilter !== 'all' ? 'Show all results' : 'Browse categories'}
            onActionPress={() => {
              if (resultFilter !== 'all') {
                setResultFilter('all');
              } else {
                navigation.navigate('Categories');
              }
            }}
          />
        </View>
      ) : (
        <FlatList
          data={filteredResults}
          keyExtractor={(item) => extractWorkId(item.key)}
          numColumns={2}
          keyboardShouldPersistTaps="handled"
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
            <View style={{ gap: spacing.md }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: spacing.sm }}
              >
                <CategoryChip
                  label="All results"
                  selected={resultFilter === 'all'}
                  onPress={() => setResultFilter('all')}
                />
                <CategoryChip
                  label="With cover"
                  selected={resultFilter === 'with-cover'}
                  onPress={() => setResultFilter('with-cover')}
                />
                <CategoryChip
                  label="Newest first"
                  selected={resultFilter === 'recent'}
                  onPress={() => setResultFilter('recent')}
                />
              </ScrollView>

              <View
                style={[
                  styles.resultsMetaBar,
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
                  {`${filteredResults.length} ${filteredResults.length === 1 ? 'BOOK' : 'BOOKS'} FOUND`}
                </Text>
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setResultFilter('all');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Reset search"
                >
                  <Text style={[typography.caption, { color: colors.accentText }]}>Reset</Text>
                </Pressable>
              </View>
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
                width={resultCardWidth}
                saved={isSaved}
                onToggleSave={() => handleToggleBook(item)}
                onPress={() => {
                  dispatch(addRecentSearch(debouncedQuery));
                  navigation.navigate('BookDetails', {
                    workId,
                  });
                }}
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
  headerContainer: {
    width: '100%',
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  idleContent: {
    flexGrow: 1,
  },
  flex: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineLink: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  groupedCard: {
    width: '100%',
    overflow: 'hidden',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insetDivider: {
    height: 1,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  genreTile: {
    alignItems: 'flex-start',
  },
  resultsMetaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  pressed: {
    opacity: 0.78,
  },
});
