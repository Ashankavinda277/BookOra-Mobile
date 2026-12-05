import { Feather } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BookCard,
  FeedbackCard,
  SearchBar,
  ToastBanner,
} from '@/components/common';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { removeSavedBook, saveBook } from '@/store/slices/favouritesSlice';
import { useTheme } from '@/theme';
import type { SavedBook } from '@/types/book';
import type { MainTabParamList, RootStackParamList } from '@/types/navigation';

type LibraryNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Library'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type SortMode = 'recent' | 'title';

export function LibraryScreen() {
  const navigation = useNavigation<LibraryNavProp>();
  const dispatch = useAppDispatch();
  const { colors, typography, spacing, radius, layout } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const savedBooks = useAppSelector((state) => state.favourites.items);

  const shelfCardWidth = Math.floor(
    (screenWidth - layout.screenGutter * 2 - spacing.md * 2) / 3,
  );

  const [collectionQuery, setCollectionQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [isManaging, setIsManaging] = useState(false);
  const [removedBook, setRemovedBook] = useState<SavedBook | null>(null);

  const visibleBooks = useMemo(() => {
    const q = collectionQuery.trim().toLowerCase();
    const filtered = q
      ? savedBooks.filter(
          (book) =>
            book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q),
        )
      : [...savedBooks];

    if (sortMode === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      filtered.sort(
        (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
      );
    }

    return filtered;
  }, [savedBooks, collectionQuery, sortMode]);

  const handleRemove = (book: SavedBook) => {
    dispatch(removeSavedBook(book.workId));
    setRemovedBook(book);
  };

  const handleUndo = () => {
    if (removedBook) {
      dispatch(saveBook(removedBook));
      setRemovedBook(null);
    }
  };

  const countLabel =
    savedBooks.length === 1 ? '1 SAVED BOOK' : `${savedBooks.length} SAVED BOOKS`;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.lg,
            gap: spacing.lg,
          },
        ]}
      >
        <View style={[styles.titleRow, { gap: spacing.md }]}>
          <Text style={[typography.display, styles.flex, { color: colors.textPrimary }]}>
            Library
          </Text>
          {savedBooks.length > 0 ? (
            <Pressable
              onPress={() => setIsManaging((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={isManaging ? 'Done managing library' : 'Manage saved books'}
              style={[styles.headerAction, { minHeight: layout.minTouchTarget }]}
            >
              <Text style={[typography.description, { color: colors.accentText }]}>
                {isManaging ? 'Done' : 'Manage'}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {savedBooks.length > 0 ? (
          <>
            <SearchBar
              value={collectionQuery}
              onChangeText={setCollectionQuery}
              onClear={() => setCollectionQuery('')}
              placeholder="Search this collection"
            />

            <View style={[styles.summaryRow, { gap: spacing.md }]}>
              <Text style={[typography.caption, styles.flex, { color: colors.textSecondary }]}>
                {countLabel}
              </Text>
              <Pressable
                onPress={() =>
                  setSortMode((prev) => (prev === 'recent' ? 'title' : 'recent'))
                }
                accessibilityRole="button"
                accessibilityLabel="Toggle sort order"
                style={[styles.headerAction, { minHeight: layout.minTouchTarget }]}
              >
                <Text style={[typography.description, { color: colors.accentText }]}>
                  {sortMode === 'recent' ? 'Recently added ↓' : 'Title A–Z ↑'}
                </Text>
              </Pressable>
            </View>
          </>
        ) : null}

        <ToastBanner
          visible={Boolean(removedBook)}
          title="Removed from Library"
          message="Changed your mind? Undo the removal."
          actionLabel="Undo"
          onActionPress={handleUndo}
          onDismiss={() => setRemovedBook(null)}
        />
      </View>

      {savedBooks.length === 0 ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xxl,
          }}
        >
          <FeedbackCard
            iconName="heart"
            title="Your next favourite is out there."
            message="Save the books that speak to you. Find them here, whenever you’re ready."
            actionLabel="Explore books"
            onActionPress={() => navigation.navigate('Home')}
          />
        </View>
      ) : visibleBooks.length === 0 ? (
        <View
          style={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.xxl,
          }}
        >
          <FeedbackCard
            iconName="search"
            title="No saved books match that."
            message="Try another title or author, or clear your search filter."
            actionLabel="Clear filter"
            onActionPress={() => setCollectionQuery('')}
          />
        </View>
      ) : (
        <FlatList
          data={visibleBooks}
          keyExtractor={(item) => item.workId}
          numColumns={3}
          contentContainerStyle={{
            paddingHorizontal: layout.screenGutter,
            paddingTop: spacing.md,
            paddingBottom: spacing.xxxl,
            gap: spacing.xl,
          }}
          columnWrapperStyle={{
            gap: spacing.md,
          }}
          ListFooterComponent={
            <Text
              style={[
                typography.description,
                { color: colors.textSecondary, marginTop: spacing.sm },
              ]}
            >
              {'A shelf full of possibilities.\nTap a cover to revisit the details.'}
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <BookCard
                title={item.title}
                author={item.author}
                coverUrl={item.coverUrl}
                variant="compact"
                width={shelfCardWidth}
                onPress={() =>
                  navigation.navigate('BookDetails', {
                    workId: item.workId,
                    initialBook: {
                      workId: item.workId,
                      title: item.title,
                      author: item.author,
                      coverId: item.coverId,
                      coverUrl: item.coverUrl,
                      firstPublishYear: item.firstPublishYear,
                    },
                  })
                }
              />

              {isManaging ? (
                <Pressable
                  onPress={() => handleRemove(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.title} from library`}
                  style={[
                    styles.removeBadge,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.border,
                      borderWidth: layout.borderWidth,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <Feather name="x" size={14} color={colors.error} />
                </Pressable>
              ) : null}
            </View>
          )}
        />
      )}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAction: {
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  flex: {
    flex: 1,
  },
  gridItem: {
    position: 'relative',
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
