import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  type RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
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
} from '@/components/common';
import { MOOD_CHIPS } from '@/features/books/services/catalog';
import { useDebounce } from '@/hooks/useDebounce';
import { useSearchBooksQuery } from '@/store/api/openLibraryApi';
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

export function SearchScreen() {
  const navigation = useNavigation<SearchNavProp>();
  const route = useRoute<SearchRouteProp>();
  const dispatch = useAppDispatch();
  const { colors, typography, spacing, layout } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const recentSearches = useAppSelector((state) => state.favourites.recentSearches);
  const savedBooks = useAppSelector((state) => state.favourites.items);

  const resultCardWidth = Math.floor(
    (screenWidth - layout.screenGutter * 2 - spacing.lg) / 2,
  );

  const initialQueryParam = route.params?.initialQuery;
  const [prevInitialQuery, setPrevInitialQuery] = useState<string | undefined>(initialQueryParam);
  const [query, setQuery] = useState(initialQueryParam ?? '');
  const [selectedMood, setSelectedMood] = useState<string>(MOOD_CHIPS[0].id);

  if (initialQueryParam !== prevInitialQuery) {
    setPrevInitialQuery(initialQueryParam);
    if (initialQueryParam) {
      setQuery(initialQueryParam);
    }
  }

  useEffect(() => {
    if (initialQueryParam) {
      dispatch(addRecentSearch(initialQueryParam));
    }
  }, [initialQueryParam, dispatch]);

  const debouncedQuery = useDebounce(query.trim(), 400);
  const isSearching = debouncedQuery.length > 0;

  const { data, isLoading, isFetching, isError, refetch } = useSearchBooksQuery(debouncedQuery, {
    skip: !isSearching,
  });

  const results = data?.docs ?? [];

  const handleSubmitSearch = () => {
    const trimmed = query.trim();
    if (trimmed) {
      dispatch(addRecentSearch(trimmed));
    }
  };

  const handlePickTerm = (term: string) => {
    setQuery(term);
    dispatch(addRecentSearch(term));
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
            gap: spacing.lg,
          },
        ]}
      >
        <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
          {isSearching ? 'Search results' : 'Find your next read.'}
        </Text>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSubmitSearch}
          onClear={() => setQuery('')}
          placeholder="Title, author or keyword"
        />
      </View>

      {!isSearching ? (
        <ScrollView
          contentContainerStyle={[
            styles.idleContent,
            {
              paddingHorizontal: layout.screenGutter,
              paddingTop: spacing.xxl,
              paddingBottom: spacing.xxxl,
              gap: spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {recentSearches.length > 0 ? (
            <View style={{ gap: spacing.sm }}>
              <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
                <Text
                  style={[typography.sectionHeading, styles.flex, { color: colors.textPrimary }]}
                >
                  Recent searches
                </Text>
                <Pressable
                  onPress={() => dispatch(clearRecentSearches())}
                  accessibilityRole="button"
                  accessibilityLabel="Clear recent searches"
                  style={[styles.clearButton, { minHeight: layout.minTouchTarget }]}
                >
                  <Text style={[typography.description, { color: colors.accentText }]}>Clear</Text>
                </Pressable>
              </View>

              {recentSearches.map((term) => (
                <Pressable
                  key={term}
                  onPress={() => handlePickTerm(term)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search again for ${term}`}
                  style={({ pressed }) => [
                    styles.recentRow,
                    {
                      minHeight: layout.controlHeight,
                      gap: spacing.md,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Feather name="clock" size={layout.iconSizeMd} color={colors.textMuted} />
                  <Text style={[typography.body, styles.flex, { color: colors.textPrimary }]}>
                    {term}
                  </Text>
                  <Feather name="arrow-up-left" size={layout.iconSizeSm} color={colors.textMuted} />
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={{ gap: spacing.md }}>
            <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
              <Text style={[typography.sectionHeading, styles.flex, { color: colors.textPrimary }]}>
                Browse by mood
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Categories')}
                accessibilityRole="button"
                accessibilityLabel="Explore all categories"
                style={[styles.clearButton, { minHeight: layout.minTouchTarget }]}
              >
                <Text style={[typography.description, { color: colors.accentText }]}>
                  Categories
                </Text>
              </Pressable>
            </View>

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

            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Try a title, an author or a topic. Your next good book can start anywhere.
            </Text>
          </View>
        </ScrollView>
      ) : isLoading || isFetching ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xxl,
            gap: spacing.lg,
          }}
        >
          <BookSkeletonCard />
        </View>
      ) : isError ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xxl,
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
      ) : results.length === 0 ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xxl,
          }}
        >
          <FeedbackCard
            iconName="search"
            title="No books matched that search."
            message={`We couldn’t find results for “${debouncedQuery}”. Try another title, author, or browse categories.`}
            actionLabel="Browse categories"
            onActionPress={() => navigation.navigate('Categories')}
          />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => extractWorkId(item.key)}
          numColumns={2}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xl,
            paddingBottom: spacing.xxxl,
            gap: spacing.xxl,
          }}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            gap: spacing.lg,
          }}
          ListHeaderComponent={
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {`${results.length} RESULTS FOR “${debouncedQuery.toUpperCase()}”`}
            </Text>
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
                onToggleSave={() =>
                  dispatch(
                    toggleSavedBook({
                      workId,
                      title: item.title,
                      author,
                      coverId: item.cover_i,
                      coverUrl: getBookCoverUrl(item.cover_i, 'L'),
                      firstPublishYear: item.first_publish_year,
                    }),
                  )
                }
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
  clearButton: {
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
