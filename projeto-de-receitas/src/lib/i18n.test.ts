import { describe, expect, it } from 'vitest';
import { messages } from './i18n';

describe('i18n', () => {
  it('todos os idiomas têm exatamente as mesmas chaves', () => {
    const base = Object.keys(messages.pt).sort();
    expect(Object.keys(messages.en).sort()).toEqual(base);
    expect(Object.keys(messages.es).sort()).toEqual(base);
  });

  it('nenhuma tradução está vazia', () => {
    for (const locale of Object.values(messages)) {
      for (const [key, value] of Object.entries(locale)) expect(value.trim(), key).not.toBe('');
    }
  });
});
