import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@app/shared/theme';
import { CARD_BORDER_RADIUS } from '@app/shared/config';
import { dayStore, type ChatMessage, type DayKey } from '@app/entities/nutrition-day';
import { chatModel } from '@app/features/nutrition-chat';

import { MealTable } from './meal-table';

type ChatMessageItemProps = {
  message: ChatMessage;
  time: string;
  dayKey: DayKey;
  onRemoveMeal?: (messageId: string, mealIndex: number) => void;
  onRetry?: (messageId: string) => void;
};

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
  const { days, mealRemoved, retryPressed } = useUnit({
    days: dayStore.$days,
    mealRemoved: dayStore.mealRemoved,
    retryPressed: chatModel.retryPressed,
  });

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

  const handleRemove = (messageId: string, mealIndex: number): void => {
    mealRemoved({ date: dayKey, messageId, mealIndex });
  };

  const handleRetry = (messageId: string): void => {
    retryPressed({ date: dayKey, messageId });
  };

  return (
    <View style={styles.list}>
      {messages.map((msg) => (
        <ChatMessageItem
          key={msg.id}
          message={msg}
          time={formatTime(msg.createdAt)}
          dayKey={dayKey}
          onRemoveMeal={handleRemove}
          onRetry={handleRetry}
        />
      ))}
    </View>
  );
};

const ChatMessageItem = ({
  message,
  time,
  onRemoveMeal,
  onRetry,
}: ChatMessageItemProps): JSX.Element => {
  const { colors } = useTheme();

  if (message.role === 'user') {
    const isPending = message.status === 'pending';
    const isFailed = message.status === 'failed';
    return (
      <View style={styles.userWrap}>
        <View
          style={[
            styles.bubbleUser,
            {
              backgroundColor: colors.primary,
              opacity: isPending || isFailed ? 0.85 : 1,
            },
          ]}
        >
          <Text style={[styles.textUser, { color: colors.textInverse }]}>{message.content}</Text>
          <View style={styles.userMeta}>
            {isPending ? (
              <ActivityIndicator size="small" color={`${colors.textInverse}cc`} />
            ) : null}
            <Text style={[styles.time, { color: `${colors.textInverse}99` }]}>{time}</Text>
          </View>
        </View>
        {isFailed && onRetry ? (
          <Pressable
            onPress={() => onRetry(message.id)}
            style={styles.retryRow}
            hitSlop={6}
          >
            <Ionicons name="alert-circle-outline" size={14} color={colors.danger} />
            <Text style={[styles.retryText, { color: colors.danger }]}>Не отправлено.</Text>
            <Ionicons name="refresh" size={14} color={colors.primary} />
            <Text style={[styles.retryAction, { color: colors.primary }]}>Повторить</Text>
          </Pressable>
        ) : null}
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
      <MealTable
        meals={message.meals}
        totalsDelta={message.totalsDelta}
        onRemove={onRemoveMeal ? (idx) => onRemoveMeal(message.id, idx) : undefined}
      />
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
  userWrap: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    gap: 4,
  },
  bubbleUser: {
    padding: 12,
    borderRadius: CARD_BORDER_RADIUS,
    borderBottomRightRadius: 4,
    gap: 4,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  retryText: {
    fontSize: 12,
  },
  retryAction: {
    fontSize: 12,
    fontWeight: '700',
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
