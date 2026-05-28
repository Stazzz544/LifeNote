import { ScrollView, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useRouter } from 'expo-router';

import { useTheme } from '@app/shared/theme';
import { MonthCalendar } from '@app/widgets/month-calendar';
import { todayKey } from '@app/shared/lib';

export default function CalendarScreen(): JSX.Element {
  const { colors } = useTheme();
  const router = useRouter();

  const handleDayPress = (date: string): void => {
    if (date === todayKey()) {
      router.replace('/(tabs)');
      return;
    }
    router.push(`/day/${date}`);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.bgPrimary }}
      contentContainerStyle={styles.scroll}
    >
      <MonthCalendar onDayPress={handleDayPress} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
  },
});
