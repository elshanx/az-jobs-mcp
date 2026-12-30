import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import type { LanguageModel } from 'ai';

const DEFAULT_MODEL = 'groq/openai/gpt-oss-120b';

const PROVIDERS = {
  groq: { key: 'GROQ_API_KEY', create: (apiKey: string, name: string): LanguageModel => createGroq({ apiKey })(name) },
  google: {
    key: 'GOOGLE_GENERATIVE_AI_API_KEY',
    create: (apiKey: string, name: string): LanguageModel => createGoogleGenerativeAI({ apiKey })(name),
  },
};

export interface ChosenModel {
  name: string;
  model: LanguageModel;
}

export function chooseModel(env: Record<string, string | undefined> = process.env): ChosenModel | null {
  const [providerName = '', ...rest] = (env.AI_MODEL || DEFAULT_MODEL).split('/');
  const name = rest.join('/');
  const provider = Object.entries(PROVIDERS).find(([key]) => key === providerName)?.[1];
  if (!provider || !name) throw new Error(`AI_MODEL must start with ${Object.keys(PROVIDERS).join(' or ')}`);
  const apiKey = env[provider.key];
  return apiKey ? { name, model: provider.create(apiKey, name) } : null;
}
