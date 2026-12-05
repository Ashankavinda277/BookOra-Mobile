import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  useFonts,
} from '@expo-google-fonts/dm-sans';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import {
  BookCard,
  BookSkeletonCard,
  Button,
  CategoryChip,
  ConfirmModal,
  FeedbackCard,
  SaveButton,
  SearchBar,
  TextField,
  ToastBanner,
} from '@/components/common';
import { store } from '@/store';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore if splash screen is already hidden
});

const SAMPLE_CATEGORIES = ['For you', 'Fiction', 'Mindful living'] as const;

function DesignSystemPreview() {
  const { colors, typography, spacing, layout, isDark, toggleTheme } = useTheme();
  const [search, setSearch] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('For you');
  const [saved, setSaved] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            paddingVertical: spacing.xxl,
            gap: layout.sectionGap,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.accentText }]}>
            BOOKORA / GOLD &amp; PAPER · PHASE 1
          </Text>
          <Text style={[typography.display, { color: colors.textPrimary }]}>
            A little discovery. A whole new world.
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            Design system tokens, DM Sans typography, and reusable controls ready for Phase 2.
          </Text>
          <View style={{ marginTop: spacing.sm }}>
            <Button
              label={isDark ? 'Switch to Light Paper' : 'Switch to Dark Bookshelf'}
              variant="secondary"
              onPress={toggleTheme}
              fullWidth
            />
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Buttons &amp; Save Controls
          </Text>
          <Button
            label="Explore books"
            onPress={() => setShowLogoutModal(true)}
            fullWidth
          />
          <Button label="Create account" variant="secondary" onPress={() => {}} fullWidth />
          <Button label="Loading…" loading fullWidth />
          <Button label="Continue" disabled fullWidth />

          <View style={[styles.row, { gap: spacing.md }]}>
            <SaveButton
              saved={saved}
              onPress={() => {
                setSaved((prev) => !prev);
                setShowToast(true);
              }}
            />
            <SaveButton
              saved={saved}
              showLabel
              onPress={() => {
                setSaved((prev) => !prev);
                setShowToast(true);
              }}
            />
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Inputs, Search &amp; Chips
          </Text>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Title, author or keyword"
          />
          <View style={[styles.row, { gap: spacing.sm, flexWrap: 'wrap' }]}>
            {SAMPLE_CATEGORIES.map((category) => (
              <CategoryChip
                key={category}
                label={category}
                selected={selectedCategory === category}
                onPress={() => setSelectedCategory(category)}
              />
            ))}
          </View>
          <TextField
            label="Username"
            placeholder="Your username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextField
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            isPassword
          />
          <TextField
            label="Email"
            value="jules@"
            error="Enter a valid email address."
            editable={false}
          />
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Book Presentation
          </Text>
          <View style={[styles.row, { gap: spacing.lg }]}>
            <BookCard
              title="The Creative Act"
              author="Rick Rubin"
              variant="compact"
            />
            <BookCard
              title="The Midnight Library"
              author="Matt Haig"
              variant="compact"
            />
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>
            Feedback &amp; Loading States
          </Text>
          <ToastBanner
            visible={showToast}
            title={saved ? 'Added to Library' : 'Removed from Library'}
            message={
              saved
                ? 'Find it in Library whenever you’re ready.'
                : 'Changed your mind? Undo the removal.'
            }
            actionLabel={saved ? undefined : 'Undo'}
            onActionPress={
              saved
                ? undefined
                : () => {
                    setSaved(true);
                    setShowToast(false);
                  }
            }
            onDismiss={() => setShowToast(false)}
          />
          <BookSkeletonCard />
          <FeedbackCard
            iconName="heart"
            title="Your next favourite is out there."
            message="Save the books that speak to you. Find them here, whenever you’re ready."
            actionLabel="Explore books"
            onActionPress={() => {}}
          />
        </View>
      </ScrollView>

      <ConfirmModal
        visible={showLogoutModal}
        title="Until the next chapter."
        message="Log out of Bookora? Your saved books will be here when you return."
        confirmLabel="Log out"
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={() => setShowLogoutModal(false)}
      />
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        // Ignore if already hidden
      });
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <ThemeProvider>
          <DesignSystemPreview />
        </ThemeProvider>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
