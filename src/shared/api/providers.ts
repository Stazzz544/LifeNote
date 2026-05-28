export type AiProviderId = 'groq' | 'deepseek' | 'openai' | 'anthropic' | 'gigachat' | 'yandexgpt';

export type AiProviderConfig = {
  id: AiProviderId;
  name: string;
  baseUrl: string;
  defaultModel: string;
  authStyle: 'bearer' | 'x-api-key' | 'none';
  supportsJsonMode: boolean;
  apiKeyHint?: string;
  getAccessToken?: (credentials: string) => Promise<string>;
  formatRequest: (params: {
    model: string;
    systemPrompt: string;
    userMessage: string;
    credentials?: string;
    jsonMode?: boolean;
  }) => { path: string; body: Record<string, unknown>; headers: Record<string, string> };
  parseResponse: (data: unknown) => string;
};

const parseOpenAiResponse = (data: unknown): string => {
  const response = data as { choices?: Array<{ message?: { content?: string } }> };
  return response.choices?.[0]?.message?.content ?? '';
};

const parseAnthropicResponse = (data: unknown): string => {
  const response = data as { content?: Array<{ type?: string; text?: string }> };
  const textBlock = response.content?.find((block) => block.type === 'text');
  return textBlock?.text ?? '';
};

const parseYandexGptResponse = (data: unknown): string => {
  const response = data as {
    result?: {
      alternatives?: Array<{ message?: { text?: string }; status?: string }>;
    };
  };
  const alternatives = response.result?.alternatives ?? [];
  const final = alternatives.find((a) => a.status === 'ALTERNATIVE_STATUS_FINAL');
  return final?.message?.text ?? alternatives[0]?.message?.text ?? '';
};

const formatOpenAiRequest = (params: {
  model: string;
  systemPrompt: string;
  userMessage: string;
  jsonMode?: boolean;
}): { path: string; body: Record<string, unknown>; headers: Record<string, string> } => {
  const body: Record<string, unknown> = {
    model: params.model,
    messages: [
      { role: 'system', content: params.systemPrompt },
      { role: 'user', content: params.userMessage },
    ],
    temperature: 0.2,
  };
  if (params.jsonMode) {
    body['response_format'] = { type: 'json_object' };
  }
  return {
    path: '/v1/chat/completions',
    body,
    headers: {},
  };
};

const generateUuid = (): string =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

export const AI_PROVIDERS: Record<AiProviderId, AiProviderConfig> = {
  groq: {
    id: 'groq',
    name: 'Groq (Llama 3.3 — рекомендуем)',
    baseUrl: 'https://api.groq.com/openai',
    defaultModel: 'llama-3.3-70b-versatile',
    authStyle: 'bearer',
    supportsJsonMode: true,
    apiKeyHint: 'Получите бесплатный ключ на console.groq.com/keys',
    formatRequest: formatOpenAiRequest,
    parseResponse: parseOpenAiResponse,
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
    authStyle: 'bearer',
    supportsJsonMode: true,
    formatRequest: formatOpenAiRequest,
    parseResponse: parseOpenAiResponse,
  },
  openai: {
    id: 'openai',
    name: 'OpenAI (GPT)',
    baseUrl: 'https://api.openai.com',
    defaultModel: 'gpt-4o-mini',
    authStyle: 'bearer',
    supportsJsonMode: true,
    formatRequest: formatOpenAiRequest,
    parseResponse: parseOpenAiResponse,
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    baseUrl: 'https://api.anthropic.com',
    defaultModel: 'claude-sonnet-4-5-20250929',
    authStyle: 'x-api-key',
    supportsJsonMode: false,
    formatRequest: (params) => ({
      path: '/v1/messages',
      body: {
        model: params.model,
        max_tokens: 2048,
        system: params.systemPrompt,
        messages: [{ role: 'user', content: params.userMessage }],
        temperature: 0.2,
      },
      headers: { 'anthropic-version': '2023-06-01' },
    }),
    parseResponse: parseAnthropicResponse,
  },
  gigachat: {
    id: 'gigachat',
    name: 'GigaChat (Сбер)',
    baseUrl: 'https://gigachat.devices.sberbank.ru/api/v1',
    defaultModel: 'GigaChat',
    authStyle: 'bearer',
    supportsJsonMode: false,
    apiKeyHint: 'Вставьте «Авторизационные данные» из личного кабинета developers.sber.ru/gigachat',
    getAccessToken: async (credentials: string): Promise<string> => {
      const response = await fetch('https://ngw.devices.sberbank.ru:9443/api/v2/oauth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          Authorization: `Basic ${credentials}`,
          RqUID: generateUuid(),
        },
        body: 'scope=GIGACHAT_API_PERS',
      });
      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw {
          message: `Ошибка авторизации GigaChat (${response.status})`,
          status: response.status,
          code: body,
        };
      }
      const data = (await response.json()) as { access_token: string };
      return data.access_token;
    },
    formatRequest: formatOpenAiRequest,
    parseResponse: parseOpenAiResponse,
  },
  yandexgpt: {
    id: 'yandexgpt',
    name: 'YandexGPT',
    baseUrl: 'https://llm.api.cloud.yandex.net',
    defaultModel: 'yandexgpt-lite',
    authStyle: 'none',
    supportsJsonMode: false,
    apiKeyHint: 'Формат: api-ключ:id-каталога (оба значения из консоли console.yandex.cloud)',
    formatRequest: (params) => {
      const [apiKey = '', folderId = ''] = (params.credentials ?? '').split(':');
      return {
        path: '/foundationModels/v1/completion',
        body: {
          modelUri: `gpt://${folderId}/yandexgpt-lite/latest`,
          completionOptions: { stream: false, temperature: 0.2, maxTokens: '2000' },
          messages: [
            { role: 'system', text: params.systemPrompt },
            { role: 'user', text: params.userMessage },
          ],
        },
        headers: {
          Authorization: `Api-Key ${apiKey}`,
          'x-folder-id': folderId,
        },
      };
    },
    parseResponse: parseYandexGptResponse,
  },
};

export const DEFAULT_PROVIDER: AiProviderId = 'groq';

export const PROVIDER_LIST: Array<{ id: AiProviderId; name: string }> = [
  { id: 'groq', name: 'Groq (Llama 3.3 — рекомендуем)' },
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'openai', name: 'OpenAI (GPT)' },
  { id: 'anthropic', name: 'Anthropic (Claude)' },
  { id: 'gigachat', name: 'GigaChat (Сбер)' },
  { id: 'yandexgpt', name: 'YandexGPT' },
];
