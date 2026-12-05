import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/common';
import { useTheme } from '@/theme';
import type { AuthStackParamList } from '@/types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'RegistrationSuccess'>;

export function RegistrationSuccessScreen({ navigation, route }: Props) {
  const { colors, typography, spacing, layout } = useTheme();
  const { firstName, username } = route.params;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.content,
          {
            paddingHorizontal: layout.screenGutter,
            gap: spacing.xxl,
          },
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: colors.selected,
            },
          ]}
        >
          <Feather name="check" size={32} color={colors.accentText} />
        </View>

        <Text style={[typography.display, styles.centered, { color: colors.textPrimary }]}>
          {'Your next chapter\nstarts now.'}
        </Text>

        <Text style={[typography.body, styles.centered, { color: colors.textSecondary }]}>
          {`Your account is ready, ${firstName}. Log in to start building a shelf of your own.`}
        </Text>

        <Button
          label="Log in to Bookora"
          onPress={() => navigation.replace('Login', { prefillUsername: username })}
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centered: {
    textAlign: 'center',
  },
});
