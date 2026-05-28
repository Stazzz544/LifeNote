import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { TextInput } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';

import { onboardingModel } from '../model/onboarding-model';

export const StepName = (): JSX.Element => {
  const { colors } = useTheme();
  const { draft, nameChanged } = useUnit({
    draft: onboardingModel.$draft,
    nameChanged: onboardingModel.nameChanged,
  });

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Как тебя зовут?</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Имя нужно, чтобы советы выглядели по-человечески.
      </Text>
      <TextInput
        value={draft.name}
        onChangeText={nameChanged}
        placeholder="Например, Алексей"
        autoCapitalize="words"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, lineHeight: 20 },
});
