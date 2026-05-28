import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { Button, ErrorMessage } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';

import { onboardingModel } from '../model/onboarding-model';
import { StepName } from './step-name';
import { StepSexAge } from './step-sex-age';
import { StepWeightHeight } from './step-weight-height';
import { StepGoal } from './step-goal';

const TOTAL_STEPS = 4;

export const OnboardingForm = (): JSX.Element => {
  const { colors } = useTheme();
  const { step, error, nextPressed, backPressed, submitted } = useUnit({
    step: onboardingModel.$step,
    error: onboardingModel.$error,
    nextPressed: onboardingModel.nextPressed,
    backPressed: onboardingModel.backPressed,
    submitted: onboardingModel.submitted,
  });

  const isLast = step === 3;

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bgPrimary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.progress}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              {
                backgroundColor: i <= step ? colors.primary : colors.border,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.stepContent}>
        {step === 0 ? <StepName /> : null}
        {step === 1 ? <StepSexAge /> : null}
        {step === 2 ? <StepWeightHeight /> : null}
        {step === 3 ? <StepGoal /> : null}
      </View>

      {error ? <ErrorMessage message={error} /> : null}

      <View style={styles.actions}>
        {step > 0 ? (
          <Button label="Назад" variant="outline" onPress={backPressed} style={{ flex: 1 }} />
        ) : null}
        <Button
          label={isLast ? 'Готово' : 'Дальше'}
          onPress={isLast ? submitted : nextPressed}
          style={{ flex: 1 }}
        />
      </View>

      <Text style={[styles.footer, { color: colors.textSecondary }]}>
        Шаг {step + 1} из {TOTAL_STEPS}
      </Text>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 16,
  },
  progress: {
    flexDirection: 'row',
    gap: 6,
  },
  progressDot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  stepContent: {
    flex: 1,
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  footer: {
    fontSize: 12,
    textAlign: 'center',
  },
});
