import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { TextInput } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';

import { onboardingModel } from '../model/onboarding-model';

export const StepWeightHeight = (): JSX.Element => {
  const { colors } = useTheme();
  const { draft, heightChanged, weightChanged } = useUnit({
    draft: onboardingModel.$draft,
    heightChanged: onboardingModel.heightChanged,
    weightChanged: onboardingModel.weightChanged,
  });

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Рост и текущий вес</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        От этих чисел зависит дневная норма калорий и БЖУ.
      </Text>
      <TextInput
        label="Рост (см)"
        value={draft.heightCm}
        onChangeText={heightChanged}
        placeholder="например, 178"
        keyboardType="number-pad"
      />
      <TextInput
        label="Текущий вес (кг)"
        value={draft.weightKg}
        onChangeText={weightChanged}
        placeholder="например, 78.5"
        keyboardType="decimal-pad"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 16 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, lineHeight: 20 },
});
