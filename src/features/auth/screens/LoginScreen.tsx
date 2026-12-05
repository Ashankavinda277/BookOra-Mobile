import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { Button, FeedbackCard, TextField } from '@/components/common';
import { useLoginMutation } from '@/store/api/dummyJsonApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { signInAndPersist } from '@/store/slices/authSlice';
import { useTheme } from '@/theme';
import type { AuthStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.'),
  password: z.string().min(1, 'Enter your password.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginScreen({ navigation, route }: Props) {
  const { colors, typography, spacing, layout } = useTheme();
  const dispatch = useAppDispatch();
  const localAccounts = useAppSelector((state) => state.auth.localAccounts);
  const [login, { isLoading }] = useLoginMutation();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: route.params?.prefillUsername ?? '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);

    const matchedLocal = localAccounts.find(
      (account) =>
        account.username.toLowerCase() === values.username.toLowerCase() &&
        account.password === values.password,
    );

    if (matchedLocal) {
      await dispatch(
        signInAndPersist({
          user: {
            id: matchedLocal.id,
            username: matchedLocal.username,
            email: matchedLocal.email,
            firstName: matchedLocal.firstName,
            lastName: matchedLocal.lastName,
          },
          accessToken: `local-token-${matchedLocal.id}`,
          refreshToken: `local-refresh-${matchedLocal.id}`,
        }),
      );
      return;
    }

    try {
      const response = await login({
        username: values.username,
        password: values.password,
        expiresInMins: 60,
      }).unwrap();

      await dispatch(
        signInAndPersist({
          user: {
            id: response.id,
            username: response.username,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            image: response.image,
          },
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        }),
      );
    } catch {
      setAuthError(
        'We couldn’t match that username and password. Double-check your details or try the demo account.',
      );
    }
  };

  const handleUseDemoAccount = () => {
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
    setAuthError(null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingHorizontal: layout.screenGutter,
              paddingTop: spacing.lg,
              paddingBottom: spacing.xxl,
              gap: spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {navigation.canGoBack() ? (
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={[styles.backRow, { minHeight: layout.minTouchTarget, gap: spacing.sm }]}
            >
              <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
              <Text style={[typography.description, { color: colors.textPrimary }]}>Back</Text>
            </Pressable>
          ) : (
            <View style={[styles.backRow, { minHeight: layout.minTouchTarget, gap: spacing.sm }]}>
              <Feather name="book-open" size={layout.iconSizeLg} color={colors.accent} />
              <Text style={[typography.sectionHeading, { color: colors.textPrimary }]}>bookora</Text>
            </View>
          )}

          <View style={{ gap: spacing.sm, paddingTop: spacing.md }}>
            <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
              Welcome back.
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Your next favourite is waiting.
            </Text>
          </View>

          {authError ? (
            <FeedbackCard
              iconName="alert-circle"
              title="That didn’t match."
              message={authError}
              actionLabel="Fill demo credentials"
              onActionPress={handleUseDemoAccount}
            />
          ) : null}

          <View style={{ gap: spacing.xl, width: '100%' }}>
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Username"
                  placeholder="Your username"
                  value={value}
                  onChangeText={(text) => {
                    setAuthError(null);
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="username"
                  returnKeyType="next"
                  error={errors.username?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Password"
                  placeholder="Enter your password"
                  value={value}
                  onChangeText={(text) => {
                    setAuthError(null);
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  isPassword
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    void handleSubmit(onSubmit)();
                  }}
                  error={errors.password?.message}
                />
              )}
            />

            <Text style={[typography.description, { color: colors.textSecondary }]}>
              Your account keeps your bookshelf personal.
            </Text>

            <Button
              label={isLoading ? 'Logging in…' : 'Log in'}
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
              fullWidth
            />
          </View>

          <View style={{ gap: spacing.md, width: '100%' }}>
            <Text
              style={[
                typography.description,
                styles.centered,
                { color: colors.textSecondary },
              ]}
            >
              New to Bookora?
            </Text>
            <Button
              label="Create an account"
              variant="secondary"
              onPress={() => navigation.navigate('Register')}
              fullWidth
            />
            <Pressable
              onPress={handleUseDemoAccount}
              accessibilityRole="button"
              accessibilityLabel="Use demo account credentials"
              style={[styles.demoButton, { minHeight: layout.minTouchTarget }]}
            >
              <Text style={[typography.caption, { color: colors.accentText }]}>
                Demo account: emilys / emilyspass (tap to fill)
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  demoButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
