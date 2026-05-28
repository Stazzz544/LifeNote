import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { Button, TextInput, ErrorMessage, Card } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { $todaysWeight } from '@app/entities/nutrition-day';

import { weightInputModel } from '../model/weight-input-model';

export const WeightInput = (): JSX.Element => {
  const { colors } = useTheme();
  const { draft, error, todaysWeight, draftChanged, submitted } = useUnit({
    draft: weightInputModel.$draft,
    error: weightInputModel.$error,
    todaysWeight: $todaysWeight,
    draftChanged: weightInputModel.draftChanged,
    submitted: weightInputModel.submitted,
  });

  return (
    <Card>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Сегодняшний вес</Text>
        {typeof todaysWeight === 'number' ? (
          <Text style={[styles.current, { color: colors.primary }]}>{todaysWeight} кг</Text>
        ) : null}
      </View>
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        Взвешивайся утром натощак — так данные будут стабильнее.
      </Text>
      {error ? <ErrorMessage message={error} /> : null}
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <TextInput
            value={draft}
            onChangeText={draftChanged}
            placeholder={typeof todaysWeight === 'number' ? `Изменить (${todaysWeight} кг)` : 'Например, 78.3'}
            keyboardType="decimal-pad"
          />
        </View>
        <Button label="Сохранить" onPress={submitted} disabled={draft.trim().length === 0} />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: { fontSize: 16, fontWeight: '700' },
  current: { fontSize: 18, fontWeight: '700' },
  hint: { fontSize: 13, lineHeight: 18 },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
  },
});
