import { describe, expect, it } from 'vite-plus/test';
import { hasEntered, rememberEntered } from './gateMemory';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

const blockedStorage = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
};

describe('gate memory', () => {
  it('shows the gate on a first visit', () => {
    expect(hasEntered(memoryStorage())).toBe(false);
  });

  it('skips the gate after the visitor entered', () => {
    const storage = memoryStorage();
    rememberEntered(storage);
    expect(hasEntered(storage)).toBe(true);
  });

  it('shows the gate when storage is blocked or missing', () => {
    expect(() => rememberEntered(blockedStorage)).not.toThrow();
    expect(hasEntered(blockedStorage)).toBe(false);
    expect(hasEntered(undefined)).toBe(false);
  });
});
