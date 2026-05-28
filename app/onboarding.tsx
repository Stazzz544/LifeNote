import { SafeAreaView, StyleSheet } from 'react-native';
import { JSX } from 'react';

import { useTheme } from '@app/shared/theme';
import { OnboardingForm } from '@app/features/onboarding';

export default function OnboardingScreen(): JSX.Element {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <OnboardingForm />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
