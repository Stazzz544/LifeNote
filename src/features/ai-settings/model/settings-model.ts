import { createStore, createEvent, createEffect, sample } from 'effector';

import { storage } from '@app/shared/lib';
import { STORAGE_KEYS } from '@app/shared/config';
import { DEFAULT_PROVIDER, type AiProviderId } from '@app/shared/api';

const loadSettingsFx = createEffect(async (): Promise<{
  provider: AiProviderId;
  apiKey: string;
}> => {
  const provider = await storage.get<AiProviderId>(STORAGE_KEYS.AI_PROVIDER);
  const apiKey = await storage.get<string>(STORAGE_KEYS.AI_API_KEY);
  return {
    provider: provider ?? DEFAULT_PROVIDER,
    apiKey: apiKey ?? '',
  };
});

const saveProviderFx = createEffect(async (provider: AiProviderId): Promise<void> => {
  await storage.set(STORAGE_KEYS.AI_PROVIDER, provider);
});

const saveApiKeyFx = createEffect(async (apiKey: string): Promise<void> => {
  await storage.set(STORAGE_KEYS.AI_API_KEY, apiKey);
});

const $provider = createStore<AiProviderId>(DEFAULT_PROVIDER);
const $apiKey = createStore<string>('');
const $isConfigured = $apiKey.map((key) => key.trim().length > 0, { skipVoid: false });

const providerChanged = createEvent<AiProviderId>();
const apiKeyChanged = createEvent<string>();
const settingsLoaded = createEvent();

sample({
  clock: settingsLoaded,
  target: loadSettingsFx,
});

sample({
  clock: loadSettingsFx.doneData,
  fn: ({ provider }) => provider,
  target: $provider,
});

sample({
  clock: loadSettingsFx.doneData,
  fn: ({ apiKey }) => apiKey,
  target: $apiKey,
});

sample({
  clock: providerChanged,
  target: [$provider, saveProviderFx],
});

sample({
  clock: apiKeyChanged,
  target: [$apiKey, saveApiKeyFx],
});

export const settingsModel = {
  $provider,
  $apiKey,
  $isConfigured,
  providerChanged,
  apiKeyChanged,
  settingsLoaded,
};
