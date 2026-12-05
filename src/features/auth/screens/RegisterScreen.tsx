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

import { Button, FeedbackCard, TextField } from '@/components/common';
import { type RegisterFormValues, registerSchema } from '@/features/auth/services/validation';
import { useRegisterMutation } from '@/store/api/dummyJsonApi';
import { useAppDispatch } from '@/store/hooks';
import { registerLocalAccount } from '@/store/slices/authSlice';
import { useTheme } from '@/theme';
import type { AuthStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { colors, typography, spacing, layout } = useTheme();
  const dispatch = useAppDispatch();
  const [registerApi, { isLoading: isRegistering }] = useRegisterMutation();
  const [registerError, setRegisterError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setRegisterError(null);

    try {
      await registerApi({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        username: values.username,
        password: values.password,
      }).unwrap();
    } catch {
      setRegisterError(
        'We couldn’t reach the registration service right now. Check your connection and try again.',
      );
      return;
    }

    await dispatch(
      registerLocalAccount({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        username: values.username,
        password: values.password,
      }),
    );

    navigation.replace('RegistrationSuccess', {
      firstName: values.firstName,
      username: values.username,
    });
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
          <Pressable
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            accessibilityLabel="Back to Log in"
            style={[styles.backRow, { minHeight: layout.minTouchTarget, gap: spacing.sm }]}
          >
            <Feather name="chevron-left" size={layout.iconSizeLg} color={colors.textPrimary} />
            <Text style={[typography.description, { color: colors.textPrimary }]}>Log in</Text>
          </Pressable>

          <View style={{ gap: spacing.sm }}>
            <Text style={[typography.screenTitle, { color: colors.textPrimary }]}>
              {'Make room for\nyour next favourite.'}
            </Text>
            <Text style={[typography.description, { color: colors.textSecondary }]}>
              Create your free Bookora account.
            </Text>
          </View>

          {registerError ? (
            <FeedbackCard
              iconName="wifi-off"
              title="A little interruption."
              message={registerError}
              actionLabel="Dismiss"
              onActionPress={() => setRegisterError(null)}
            />
          ) : null}

          <View style={{ gap: spacing.lg, width: '100%' }}>
            <View style={[styles.nameRow, { gap: spacing.md }]}>
              <View style={styles.flex}>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextField
                      label="First name"
                      placeholder="Ashan"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize="words"
                      error={errors.firstName?.message}
                    />
                  )}
                />
              </View>
              <View style={styles.flex}>
                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextField
                      label="Last name"
                      placeholder="Kavinda"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize="words"
                      error={errors.lastName?.message}
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Email"
                  placeholder="ashan.kavinda@example.lk"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoCorrect={false}
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Username"
                  placeholder="ashankavinda"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  autoCorrect={false}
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
                  placeholder="Create a password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  isPassword
                  helperText="Use at least 8 characters."
                  error={errors.password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Confirm password"
                  placeholder="Repeat your password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  isPassword
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    void handleSubmit(onSubmit)();
                  }}
                  error={errors.confirmPassword?.message}
                />
              )}
            />

            <Button
              label={isRegistering ? 'Creating account…' : 'Create account'}
              loading={isSubmitting || isRegistering}
              onPress={handleSubmit(onSubmit)}
              fullWidth
            />
          </View>

          <Pressable
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="button"
            accessibilityLabel="Already have an account? Log in"
            style={[styles.loginLink, { minHeight: layout.minTouchTarget }]}
          >
            <Text style={[typography.description, { color: colors.accentText }]}>
              Already have an account? Log in
            </Text>
          </Pressable>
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  loginLink: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
});
