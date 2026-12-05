import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { OnboardingScreen } from '@/features/auth/screens/OnboardingScreen';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { RegistrationSuccessScreen } from '@/features/auth/screens/RegistrationSuccessScreen';
import { useAppSelector } from '@/store/hooks';
import type { AuthStackParamList } from '@/types/navigation';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  const hasSeenOnboarding = useAppSelector((state) => state.auth.hasSeenOnboarding);

  return (
    <Stack.Navigator
      initialRouteName={hasSeenOnboarding ? 'Login' : 'Onboarding'}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="RegistrationSuccess" component={RegistrationSuccessScreen} />
    </Stack.Navigator>
  );
}
