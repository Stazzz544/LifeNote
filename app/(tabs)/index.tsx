import { ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { JSX, useRef, useEffect } from 'react';
import { useUnit } from 'effector-react';

import { useTheme } from '@app/shared/theme';
import { todayKey, formatHumanDate, useKeyboardHeight } from '@app/shared/lib';
import { profileStore } from '@app/entities/user-profile';
import { dayStore } from '@app/entities/nutrition-day';
import { DailySummary } from '@app/widgets/daily-summary';
import { DailyMealsList } from '@app/widgets/daily-meals-list';
import { ChatHistory } from '@app/widgets/chat-history';
import { ChatInput } from '@app/features/nutrition-chat';

export default function TodayScreen(): JSX.Element {
  const { colors } = useTheme();
  const { profile, days } = useUnit({
    profile: profileStore.$profile,
    days: dayStore.$days,
  });

  const today = todayKey();
  const dateLine = formatHumanDate(today);
  const scrollRef = useRef<ScrollView>(null);
  const messagesCount = days[today]?.messages.length ?? 0;
  const prevCountRef = useRef<number>(messagesCount);
  const keyboardHeight = useKeyboardHeight();

  useEffect(() => {
    if (messagesCount > prevCountRef.current) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 80);
      prevCountRef.current = messagesCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = messagesCount;
  }, [messagesCount]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.textPrimary }]}>
            Привет{profile ? `, ${profile.name}` : ''}!
          </Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>{dateLine}</Text>
        </View>

        <DailySummary dayKey={today} />
        <DailyMealsList dayKey={today} />
        <ChatHistory dayKey={today} />
      </ScrollView>

      <View
        style={[
          styles.inputBar,
          {
            borderTopColor: colors.border,
            backgroundColor: colors.bgPrimary,
            paddingBottom: keyboardHeight > 0 ? 12 : Platform.OS === 'ios' ? 20 : 12,
            marginBottom: keyboardHeight,
          },
        ]}
      >
        <ChatInput />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 24,
  },
  header: { gap: 4 },
  greeting: { fontSize: 22, fontWeight: '700' },
  date: { fontSize: 14, textTransform: 'capitalize' },
  inputBar: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
});
