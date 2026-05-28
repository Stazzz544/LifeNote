import { View, Text, Pressable, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { TextInput } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { BORDER_RADIUS } from '@app/shared/config';
import type { Sex } from '@app/entities/user-profile';

import { onboardingModel } from '../model/onboarding-model';

const SEX_OPTIONS: Array<{ value: Sex; label: string }> = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
];

export const StepSexAge = (): JSX.Element => {
  const { colors } = useTheme();
  const { draft, sexChanged, ageChanged } = useUnit({
    draft: onboardingModel.$draft,
    sexChanged: onboardingModel.sexChanged,
    ageChanged: onboardingModel.ageChanged,
  });

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Пол и возраст</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Нужно для расчёта базового обмена веществ.
      </Text>

      <View style={styles.row}>
        {SEX_OPTIONS.map((opt) => {
          const active = opt.value === draft.sex;
          return (
            <Pressable
              key={opt.value}
              onPress={() => sexChanged(opt.value)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.bgSecondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.textInverse : colors.textPrimary },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextInput
        label="Возраст"
        value={draft.age}
        onChangeText={ageChanged}
        placeholder="например, 30"
        keyboardType="number-pad"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 16 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS,
    borderWidth: 1,
  },
  chipText: { fontSize: 15, fontWeight: '600' },
});
