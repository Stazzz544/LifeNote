import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { useTheme } from '@app/shared/theme';
import { CARD_BORDER_RADIUS } from '@app/shared/config';
import { GOAL_HINTS, GOAL_LABELS, type Goal } from '@app/entities/user-profile';

import { onboardingModel } from '../model/onboarding-model';

const GOALS: Goal[] = [
  'gain-muscle',
  'gain-weight',
  'lose-weight-keep-muscle',
  'lose-weight-gain-muscle',
  'lose-muscle',
];

export const StepGoal = (): JSX.Element => {
  const { colors } = useTheme();
  const { draft, goalSelected } = useUnit({
    draft: onboardingModel.$draft,
    goalSelected: onboardingModel.goalSelected,
  });

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Чего хочешь добиться?</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Выбор влияет на дневную норму калорий и пропорции БЖУ.
      </Text>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {GOALS.map((g) => {
          const active = draft.goal === g;
          return (
            <Pressable
              key={g}
              onPress={() => goalSelected(g)}
              style={[
                styles.card,
                {
                  backgroundColor: active ? `${colors.primary}1a` : colors.bgCard,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                {GOAL_LABELS[g]}
              </Text>
              <Text style={[styles.cardHint, { color: colors.textSecondary }]}>
                {GOAL_HINTS[g]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  list: { flex: 1 },
  listContent: { gap: 10, paddingBottom: 16 },
  card: {
    borderWidth: 1,
    borderRadius: CARD_BORDER_RADIUS,
    padding: 14,
    gap: 4,
  },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardHint: { fontSize: 13, lineHeight: 20 },
});
