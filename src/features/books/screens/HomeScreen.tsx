import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BookCard,
  BookCover,
  BookSkeletonCard,
  CategoryChip,
  FeedbackCard,
  SaveButton,
  SearchBar,
} from '@/components/common';
import {
  getTimeOfDayGreeting,
  HOME_FILTER_CHIPS,
} from '@/features/books/services/catalog';
import {
  type BookSearchResult,
  useSearchBooksQuery,
} from '@/store/api/openLibraryApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleSavedBook } from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';
import { extractWorkId, getBookCoverUrl } from '@/utils/openLibrary';

type HomeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const dispatch = useAppDispatch();
  const { colors, typography, spacing, radius, layout } = useTheme();
  const user = useAppSelector((state) => state.auth.user);
  const savedBooks = useAppSelector((state) => state.favourites.items);
  const [selectedChipId, setSelectedChipId] = useState<string>(HOME_FILTER_CHIPS[0].id);

  const activeChip =
    HOME_FILTER_CHIPS.find((chip) => chip.id === selectedChipId) ?? HOME_FILTER_CHIPS[0];

  const { data, isLoading, isFetching, isError, refetch } = useSearchBooksQuery(activeChip.query);

  const { editorsPick, popularBooks, shelfPick } = useMemo(() => {
    const docs = data?.docs ?? [];
    if (docs.length === 0) {
      return {
        editorsPick: undefined as BookSearchResult | undefined,
        popularBooks: [] as BookSearchResult[],
        shelfPick: undefined as BookSearchResult | undefined,
      };
    }

    const featured = docs.find((doc) => Boolean(doc.cover_i)) ?? docs[0];
    const remaining = docs.filter((doc) => doc.key !== featured.key);
    const popular = remaining.slice(0, 8);
    const recommended = remaining[8] ?? remaining[remaining.length - 1];

    return {
      editorsPick: featured,
      popularBooks: popular,
      shelfPick: recommended && recommended.key !== featured.key ? recommended : undefined,
    };
  }, [data]);

  const greetingName = user?.firstName ? `, ${user.firstName}` : '';
  const isWorkSaved = (workId: string) => savedBooks.some((item) => item.workId === workId);

  const handleToggleBook = (book: BookSearchResult) => {
    const workId = extractWorkId(book.key);
    dispatch(
      toggleSavedBook({
        workId,
        title: book.title,
        author: book.author_name?.[0] ?? 'Unknown author',
        coverId: book.cover_i,
        coverUrl: getBookCoverUrl(book.cover_i, 'L'),
        firstPublishYear: book.first_publish_year,
      }),
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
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
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.accent}
          />
        }
      >
        <View style={[styles.headerRow, { gap: spacing.sm }]}>
          <View style={[styles.flex, { gap: spacing.xs }]}>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              {`${getTimeOfDayGreeting()}${greetingName}`}
            </Text>
            <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>Discover</Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Account')}
            accessibilityRole="button"
            accessibilityLabel="Open account"
            style={({ pressed }) => [
              styles.accountButton,
              {
                width: layout.minTouchTarget,
                height: layout.minTouchTarget,
                borderRadius: radius.chip,
                backgroundColor: colors.surface,
                borderWidth: layout.borderWidth,
                borderColor: colors.border,
              },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="user" size={layout.iconSizeMd} color={colors.textPrimary} />
          </Pressable>
        </View>

        <SearchBar
          placeholder="Title, author or keyword"
          onPress={() => navigation.navigate('Search')}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipsRow, { gap: spacing.sm }]}
        >
          {HOME_FILTER_CHIPS.map((chip) => (
            <CategoryChip
              key={chip.id}
              label={chip.label}
              selected={selectedChipId === chip.id}
              onPress={() => setSelectedChipId(chip.id)}
            />
          ))}
        </ScrollView>

        {isLoading ? (
          <BookSkeletonCard />
        ) : isError ? (
          <FeedbackCard
            iconName="wifi-off"
            title="A little interruption."
            message="I can’t connect right now. Check your connection, then try again."
            actionLabel="Try again"
            onActionPress={() => {
              refetch();
            }}
          />
        ) : !editorsPick ? (
          <FeedbackCard
            iconName="book-open"
            title="No books found in this shelf."
            message="Try another category filter or search by title and author."
            actionLabel="Search books"
            onActionPress={() => navigation.navigate('Search')}
          />
        ) : (
          <>
            <Pressable
              onPress={() =>
                navigation.navigate('BookDetails', {
                  workId: extractWorkId(editorsPick.key),
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`The Editor's Pick: ${editorsPick.title} by ${editorsPick.author_name?.[0] ?? 'Unknown author'}`}
              style={({ pressed }) => [
                styles.editorsPickCard,
                {
                  backgroundColor: colors.surface,
                  borderRadius: radius.control,
                  borderWidth: layout.borderWidth,
                  borderColor: colors.border,
                  padding: spacing.lg,
                  gap: spacing.lg,
                },
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.flex, { gap: spacing.sm }]}>
                <Text style={[typography.caption, { color: colors.accentText }]}>
                  THE EDITOR’S PICK
                </Text>
                <Text
                  style={[typography.sectionHeading, { color: colors.textPrimary }]}
                  numberOfLines={2}
                >
                  {editorsPick.title}
                </Text>
                <Text
                  style={[typography.description, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {[editorsPick.author_name?.[0] ?? 'Unknown author', editorsPick.first_publish_year]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
                <Text style={[typography.description, { color: colors.accentText }]}>
                  Discover book →
                </Text>
              </View>

              <BookCover
                coverUrl={getBookCoverUrl(editorsPick.cover_i, 'M')}
                title={editorsPick.title}
                width={80}
              />
            </Pressable>

            {popularBooks.length > 0 ? (
              <View style={{ gap: spacing.md }}>
                <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
                  <Text
                    style={[typography.sectionHeading, styles.flex, { color: colors.textPrimary }]}
                  >
                    Popular right now
                  </Text>
                  <Pressable
                    onPress={() => navigation.navigate('Categories')}
                    accessibilityRole="button"
                    accessibilityLabel="See all categories"
                    style={[styles.seeAllButton, { minHeight: layout.minTouchTarget }]}
                  >
                    <Text style={[typography.description, { color: colors.accentText }]}>
                      See all
                    </Text>
                  </Pressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: spacing.xl }}
                >
                  {popularBooks.map((book) => {
                    const workId = extractWorkId(book.key);
                    const author = book.author_name?.[0] ?? 'Unknown author';
                    const coverUrl = getBookCoverUrl(book.cover_i, 'M');

                    return (
                      <BookCard
                        key={workId}
                        title={book.title}
                        author={author}
                        coverUrl={coverUrl}
                        variant="standard"
                        saved={isWorkSaved(workId)}
                        onToggleSave={() => handleToggleBook(book)}
                        onPress={() =>
                          navigation.navigate('BookDetails', {
                            workId,
                          })
                        }
                      />
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            {shelfPick ? (
              <View style={{ gap: spacing.md }}>
                <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
                  Picked for your shelf
                </Text>

                <View style={[styles.recommendationRow, { gap: spacing.md }]}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate('BookDetails', {
                        workId: extractWorkId(shelfPick.key),
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`${shelfPick.title} by ${shelfPick.author_name?.[0] ?? 'Unknown author'}`}
                    style={({ pressed }) => [
                      styles.recommendationPress,
                      {
                        gap: spacing.lg,
                        minHeight: layout.minTouchTarget,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <BookCover
                      coverUrl={getBookCoverUrl(shelfPick.cover_i, 'M')}
                      title={shelfPick.title}
                      width={56}
                    />
                    <View style={[styles.flex, { gap: spacing.xs }]}>
                      <Text
                        style={[typography.bookTitle, { color: colors.textPrimary }]}
                        numberOfLines={2}
                      >
                        {shelfPick.title}
                      </Text>
                      <Text
                        style={[typography.description, { color: colors.textSecondary }]}
                        numberOfLines={1}
                      >
                        {shelfPick.author_name?.[0] ?? 'Unknown author'}
                      </Text>
                      <Text
                        style={[typography.caption, { color: colors.accentText }]}
                        numberOfLines={1}
                      >
                        {shelfPick.subject?.slice(0, 2).join(' · ') ||
                          (shelfPick.first_publish_year
                            ? `Published ${shelfPick.first_publish_year}`
                            : activeChip.label)}
                      </Text>
                    </View>
                  </Pressable>

                  <SaveButton
                    saved={isWorkSaved(extractWorkId(shelfPick.key))}
                    onPress={() => handleToggleBook(shelfPick)}
                  />
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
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
  flex: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorsPickCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipsRow: {
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllButton: {
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  recommendationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendationPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
