import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { useTheme } from '@app/shared/theme';
import { CARD_BORDER_RADIUS } from '@app/shared/config';
import { dayStore, type ChatMessage, type DayKey } from '@app/entities/nutrition-day';

import { MealTable } from './meal-table';

type ChatHistoryProps = {
  dayKey: DayKey;
};

const formatTime = (iso: string): string => {
  const date = new Date(iso);
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
};

export const ChatHistory = ({ dayKey }: ChatHistoryProps): JSX.Element => {
  const { colors } = useTheme();
  const { days } = useUnit({ days: dayStore.$days });

  const messages = days[dayKey]?.messages ?? [];

  if (messages.length === 0) {
    return (
      <View style={[styles.empty, { borderColor: colors.border }]}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          За этот день пока ничего не записано.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {messages.map((msg) => (
        <ChatMessageItem key={msg.id} message={msg} time={formatTime(msg.createdAt)} />
      ))}
    </View>
  );
};

type ChatMessageItemProps = {
  message: ChatMessage;
  time: string;
};

const ChatMessageItem = ({ message, time }: ChatMessageItemProps): JSX.Element => {
  const { colors } = useTheme();

  if (message.role === 'user') {
    return (
      <View
        style={[
          styles.bubbleUser,
          { backgroundColor: colors.primary },
        ]}
      >
        <Text style={[styles.textUser, { color: colors.textInverse }]}>{message.content}</Text>
        <Text style={[styles.time, { color: `${colors.textInverse}99` }]}>{time}</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.bubbleAssistant,
        { backgroundColor: colors.bgCard, borderColor: colors.border },
      ]}
    >
      <MealTable meals={message.meals} totalsDelta={message.totalsDelta} />
      {message.content ? (
        <Text style={[styles.advice, { color: colors.textPrimary }]}>{message.content}</Text>
      ) : null}
      <Text style={[styles.time, { color: colors.textSecondary }]}>{time}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: CARD_BORDER_RADIUS,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  bubbleUser: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    padding: 12,
    borderRadius: CARD_BORDER_RADIUS,
    borderBottomRightRadius: 4,
    gap: 4,
  },
  bubbleAssistant: {
    alignSelf: 'stretch',
    padding: 12,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 1,
    gap: 10,
  },
  textUser: { fontSize: 15, lineHeight: 21 },
  advice: { fontSize: 14, lineHeight: 20 },
  time: { fontSize: 11 },
});
