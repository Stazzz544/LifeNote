import { ScrollView, StyleSheet, Text, View, KeyboardAvoidingView, Platform } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { useTheme } from '@app/shared/theme';
import { todayKey, formatHumanDate } from '@app/shared/lib';
import { profileStore } from '@app/entities/user-profile';
import { DailySummary } from '@app/widgets/daily-summary';
import { ChatHistory } from '@app/widgets/chat-history';
import { ChatInput } from '@app/features/nutrition-chat';

export default function TodayScreen(): JSX.Element {
  const { colors } = useTheme();
  const { profile } = useUnit({ profile: profileStore.$profile });

  const today = todayKey();
  const dateLine = formatHumanDate(today);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bgPrimary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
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
        <ChatHistory dayKey={today} />
        <ChatInput />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  header: { gap: 4 },
  greeting: { fontSize: 22, fontWeight: '700' },
  date: { fontSize: 14, textTransform: 'capitalize' },
});
