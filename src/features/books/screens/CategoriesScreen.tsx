import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FeedbackCard, SearchBar } from '@/components/common';
import { BOOK_CATEGORIES } from '@/features/books/services/catalog';
import { useTheme } from '@/theme';
import type { RootStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Categories'>;

export function CategoriesScreen({ navigation }: Props) {
  const { colors, typography, spacing, layout } = useTheme();
  const [filterText, setFilterText] = useState('');

  const filteredCategories = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return BOOK_CATEGORIES;
    return BOOK_CATEGORIES.filter(
      (cat) =>
        cat.label.toLowerCase().includes(q) || cat.subtitle.toLowerCase().includes(q),
    );
  }, [filterText]);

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
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[styles.backRow, { minHeight: layout.minTouchTarget, gap: spacing.sm }]}
        >
          <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
          <Text style={[typography.description, { color: colors.textPrimary }]}>Back</Text>
        </Pressable>

        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
            Explore categories
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Follow your curiosity.
          </Text>
        </View>

        <SearchBar
          value={filterText}
          onChangeText={setFilterText}
          onClear={() => setFilterText('')}
          placeholder="Search categories"
        />

        {filteredCategories.length === 0 ? (
          <FeedbackCard
            iconName="search"
            title="No matching categories."
            message="Try another keyword or clear your filter to browse all book subjects."
            actionLabel="Show all categories"
            onActionPress={() => setFilterText('')}
          />
        ) : (
          <View style={styles.list}>
            {filteredCategories.map((category) => (
              <React.Fragment key={category.id}>
                <Pressable
                  onPress={() =>
                    navigation.navigate('MainTabs', {
                      screen: 'Search',
                      params: { initialQuery: category.label },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${category.label}: ${category.subtitle}`}
                  style={({ pressed }) => [
                    styles.categoryRow,
                    {
                      paddingVertical: spacing.lg,
                      gap: spacing.md,
                      minHeight: layout.minTouchTarget,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.flex, { gap: spacing.xs }]}>
                    <Text style={[typography.bookTitle, { color: colors.textPrimary }]}>
                      {category.label}
                    </Text>
                    <Text style={[typography.description, { color: colors.textSecondary }]}>
                      {category.subtitle}
                    </Text>
                  </View>
                  <Feather
                    name="chevron-right"
                    size={layout.iconSizeMd}
                    color={colors.textMuted}
                  />
                </Pressable>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
              </React.Fragment>
            ))}
          </View>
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
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  list: {
    width: '100%',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  flex: {
    flex: 1,
  },
  divider: {
    height: 1,
    width: '100%',
  },
  pressed: {
    opacity: 0.78,
  },
});
