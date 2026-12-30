import { expect, test } from 'vitest';
import { chooseModel } from './model';

test('uses gpt-oss-120b on Groq by default', () => {
  expect(chooseModel({ GROQ_API_KEY: 'key' })?.name).toBe('openai/gpt-oss-120b');
});

test('changes the model with one variable', () => {
  const chosen = chooseModel({ AI_MODEL: 'google/gemini-3.8-flash', GOOGLE_GENERATIVE_AI_API_KEY: 'key' });

  expect(chosen?.name).toBe('gemini-3.8-flash');
});

test('has no model without a key', () => {
  expect(chooseModel({})).toBeNull();
});

test('rejects an unknown provider', () => {
  expect(() => chooseModel({ AI_MODEL: 'other/model' })).toThrow('AI_MODEL must start with groq or google');
});
