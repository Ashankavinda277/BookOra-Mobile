import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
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
  SearchBar,
} from '@/components/common';
import {
  EDITORS_PICK,
  getTimeOfDayGreeting,
  HOME_FILTER_CHIPS,
  SHELF_RECOMMENDATION,
} from '@/features/books/services/catalog';
import { useSearchBooksQuery } from '@/store/api/openLibraryApi';
import { useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';
import { extractWorkId, getBookCoverUrl } from '@/utils/openLibrary';

type HomeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const { colors, typography, spacing, radius, layout } = useTheme();
  const user = useAppSelector((state) => state.auth.user);
  const [selectedChipId, setSelectedChipId] = useState<string>(HOME_FILTER_CHIPS[0].id);

  const activeChip =
    HOME_FILTER_CHIPS.find((chip) => chip.id === selectedChipId) ?? HOME_FILTER_CHIPS[0];

  const { data, isLoading, isFetching, isError, refetch } = useSearchBooksQuery(activeChip.query);

  const books = (data?.docs ?? []).slice(0, 6);
  const greetingName = user?.firstName ? `, ${user.firstName}` : '';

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

        <Pressable
          onPress={() =>
            navigation.navigate('BookDetails', {
              workId: EDITORS_PICK.workId,
              initialBook: EDITORS_PICK,
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`The Editor's Pick: ${EDITORS_PICK.title} by ${EDITORS_PICK.author}`}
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
            <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
              {EDITORS_PICK.title}
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              {`${EDITORS_PICK.author} · ${EDITORS_PICK.firstPublishYear}`}
            </Text>
            <Text style={[typography.description, { color: colors.accentText }]}>
              Discover book →
            </Text>
          </View>

          <BookCover coverUrl={EDITORS_PICK.coverUrl} title={EDITORS_PICK.title} width={80} />
        </Pressable>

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

        <View style={{ gap: spacing.md }}>
          <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
            <Text style={[typography.sectionHeading, styles.flex, { color: colors.textPrimary }]}>
              Popular right now
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Categories')}
              accessibilityRole="button"
              accessibilityLabel="See all categories"
              style={[styles.seeAllButton, { minHeight: layout.minTouchTarget }]}
            >
              <Text style={[typography.description, { color: colors.accentText }]}>See all</Text>
            </Pressable>
          </View>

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
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.xl }}
            >
              {books.map((book) => {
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
                    onPress={() =>
                      navigation.navigate('BookDetails', {
                        workId,
                        initialBook: {
                          workId,
                          title: book.title,
                          author,
                          coverId: book.cover_i,
                          coverUrl: getBookCoverUrl(book.cover_i, 'L'),
                          firstPublishYear: book.first_publish_year,
                        },
                      })
                    }
                  />
                );
              })}
            </ScrollView>
          )}
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Picked for your shelf
          </Text>

          <Pressable
            onPress={() =>
              navigation.navigate('BookDetails', {
                workId: SHELF_RECOMMENDATION.workId,
                initialBook: SHELF_RECOMMENDATION,
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`${SHELF_RECOMMENDATION.title} by ${SHELF_RECOMMENDATION.author}`}
            style={({ pressed }) => [
              styles.recommendationRow,
              {
                gap: spacing.lg,
                minHeight: layout.minTouchTarget,
              },
              pressed && styles.pressed,
            ]}
          >
            <BookCover
              coverUrl={SHELF_RECOMMENDATION.coverUrl}
              title={SHELF_RECOMMENDATION.title}
              width={56}
            />
            <View style={[styles.flex, { gap: spacing.xs }]}>
              <Text style={[typography.bookTitle, { color: colors.textPrimary }]}>
                {SHELF_RECOMMENDATION.title}
              </Text>
              <Text style={[typography.description, { color: colors.textSecondary }]}>
                {SHELF_RECOMMENDATION.author}
              </Text>
              <Text style={[typography.caption, { color: colors.accentText }]}>
                {SHELF_RECOMMENDATION.primaryCategory}
              </Text>
            </View>
          </Pressable>
        </View>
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
  pressed: {
    opacity: 0.85,
  },
});
