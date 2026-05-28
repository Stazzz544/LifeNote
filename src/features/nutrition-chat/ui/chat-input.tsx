import { View, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';
import { Ionicons } from '@expo/vector-icons';

import { Button, TextInput, ErrorMessage } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';

import { chatModel } from '../model/chat-model';

export const ChatInput = (): JSX.Element => {
  const { colors } = useTheme();
  const { input, error, isSending, inputChanged, sendPressed } = useUnit({
    input: chatModel.$input,
    error: chatModel.$error,
    isSending: chatModel.$isSending,
    inputChanged: chatModel.inputChanged,
    sendPressed: chatModel.sendPressed,
  });

  return (
    <View style={styles.wrapper}>
      {error ? <ErrorMessage message={error} /> : null}
      <TextInput
        value={input}
        onChangeText={inputChanged}
        multiline
        placeholder="Что съел сегодня? Например: «на завтрак 2 яйца и 50г овсянки»"
      />
      <Button
        label={isSending ? 'AI считает...' : 'Отправить'}
        onPress={sendPressed}
        loading={isSending}
        disabled={input.trim().length === 0}
        icon={<Ionicons name="send" size={18} color={colors.textInverse} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: 12 },
});
