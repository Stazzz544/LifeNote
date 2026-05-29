import { View, Text, Pressable, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';
import { Ionicons } from '@expo/vector-icons';

import { TextInput, Button } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { BORDER_RADIUS } from '@app/shared/config';
import { AI_PROVIDERS, PROVIDER_LIST, type AiProviderId } from '@app/shared/api';

import { settingsModel } from '../model/settings-model';

export const AiSettingsForm = (): JSX.Element => {
  const { colors } = useTheme();
  const { provider, apiKey, providerChanged, apiKeyChanged } = useUnit({
    provider: settingsModel.$provider,
    apiKey: settingsModel.$apiKey,
    providerChanged: settingsModel.providerChanged,
    apiKeyChanged: settingsModel.apiKeyChanged,
  });

  const currentProvider = AI_PROVIDERS[provider];

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textPrimary }]}>AI-провайдер</Text>

      <View style={styles.providersColumn}>
        {PROVIDER_LIST.map((p) => {
          const active = p.id === provider;
          return (
            <Pressable
              key={p.id}
              onPress={() => providerChanged(p.id as AiProviderId)}
              style={[
                styles.row,
                {
                  backgroundColor: active ? `${colors.primary}1a` : colors.bgSecondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Ionicons
                name={active ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={active ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.rowText,
                  { color: colors.textPrimary, fontWeight: active ? '700' : '500' },
                ]}
              >
                {p.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.keyBlock}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>API-ключ</Text>
        <TextInput
          value={apiKey}
          onChangeText={apiKeyChanged}
          placeholder="Вставьте ключ от провайдера"
          autoCapitalize="none"
          hint={currentProvider.apiKeyHint ?? `Модель: ${currentProvider.defaultModel}`}
        />
        <Button
          label="Очистить ключ"
          variant="outline"
          appearance="danger"
          onPress={() => apiKeyChanged('')}
          disabled={apiKey.length === 0}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  providersColumn: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS,
    borderWidth: 1,
  },
  rowText: {
    fontSize: 15,
  },
  keyBlock: {
    gap: 8,
    marginTop: 4,
  },
});
