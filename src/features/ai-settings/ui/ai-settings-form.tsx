import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { TextInput } from '@app/shared/ui';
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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.providersRow}
      >
        {PROVIDER_LIST.map((p) => {
          const active = p.id === provider;
          return (
            <Pressable
              key={p.id}
              onPress={() => providerChanged(p.id as AiProviderId)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.bgSecondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.textInverse : colors.textPrimary },
                ]}
              >
                {p.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <TextInput
        label="API-ключ"
        value={apiKey}
        onChangeText={apiKeyChanged}
        placeholder="Вставьте ключ от провайдера"
        autoCapitalize="none"
        secureTextEntry
        hint={currentProvider.apiKeyHint ?? `Модель: ${currentProvider.defaultModel}`}
      />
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
  providersRow: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
