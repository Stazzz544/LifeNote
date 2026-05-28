import { ScrollView, View, Text, StyleSheet, Alert } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Card, Button, TextInput } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { STORAGE_KEYS } from '@app/shared/config';
import { profileStore, GOAL_LABELS, type Goal } from '@app/entities/user-profile';
import { AiSettingsForm } from '@app/features/ai-settings';

const GOALS: Goal[] = [
  'gain-muscle',
  'gain-weight',
  'lose-weight-keep-muscle',
  'lose-weight-gain-muscle',
  'lose-muscle',
];

export default function SettingsScreen(): JSX.Element {
  const { colors } = useTheme();
  const { profile, targets, updateProfile } = useUnit({
    profile: profileStore.$profile,
    targets: profileStore.$targets,
    updateProfile: profileStore.profileUpdated,
  });

  if (!profile) {
    return (
      <ScrollView contentContainerStyle={styles.scroll} style={{ backgroundColor: colors.bgPrimary }}>
        <Text style={{ color: colors.textSecondary }}>Профиль не заполнен.</Text>
      </ScrollView>
    );
  }

  const handleReset = (): void => {
    Alert.alert(
      'Сбросить все данные?',
      'Профиль, история и AI-настройки будут удалены. Действие необратимо.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Сбросить',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.multiRemove([
              STORAGE_KEYS.PROFILE,
              STORAGE_KEYS.DAYS,
              STORAGE_KEYS.AI_PROVIDER,
              STORAGE_KEYS.AI_API_KEY,
            ]);
            Alert.alert('Готово', 'Перезапусти приложение, чтобы пройти онбординг заново.');
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      style={{ backgroundColor: colors.bgPrimary }}
    >
      <Card>
        <Text style={[styles.section, { color: colors.textPrimary }]}>Профиль</Text>
        <TextInput
          label="Имя"
          value={profile.name}
          onChangeText={(name) => updateProfile({ name })}
        />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TextInput
              label="Вес (кг)"
              value={String(profile.weightKg)}
              onChangeText={(raw) => {
                const v = parseFloat(raw.replace(',', '.'));
                if (Number.isFinite(v) && v > 0) {
                  updateProfile({ weightKg: v });
                }
              }}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              label="Рост (см)"
              value={String(profile.heightCm)}
              onChangeText={(raw) => {
                const v = parseInt(raw, 10);
                if (Number.isFinite(v) && v > 0) {
                  updateProfile({ heightCm: v });
                }
              }}
              keyboardType="number-pad"
            />
          </View>
        </View>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Цель</Text>
        {GOALS.map((g) => {
          const active = profile.goal === g;
          return (
            <Button
              key={g}
              label={GOAL_LABELS[g]}
              onPress={() => updateProfile({ goal: g })}
              variant={active ? 'fill' : 'outline'}
              style={{ marginBottom: 6 }}
            />
          );
        })}
      </Card>

      {targets ? (
        <Card>
          <Text style={[styles.section, { color: colors.textPrimary }]}>Дневная цель</Text>
          <Text style={{ color: colors.textPrimary, fontSize: 14, lineHeight: 22 }}>
            {targets.kcal} ккал · Б {targets.proteinG} г · Ж {targets.fatG} г · У {targets.carbsG} г
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
            Пересчитывается автоматически при изменении профиля.
          </Text>
        </Card>
      ) : null}

      <Card>
        <Text style={[styles.section, { color: colors.textPrimary }]}>AI-провайдер</Text>
        <AiSettingsForm />
      </Card>

      <Card>
        <Text style={[styles.section, { color: colors.textPrimary }]}>Управление данными</Text>
        <Button
          label="Сбросить все данные"
          appearance="danger"
          variant="outline"
          onPress={handleReset}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
  },
  section: {
    fontSize: 16,
    fontWeight: '700',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
});
