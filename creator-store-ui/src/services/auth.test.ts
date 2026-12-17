import { describe, expect, it, beforeEach } from 'vitest';
import { clearAuthToken, getAuthToken, saveAuthToken } from './auth';

const createMemoryStorage = () => {
  const store = new Map<string, string>();

  return {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  };
};

describe('auth token helpers', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: createMemoryStorage() },
      configurable: true,
    });

    clearAuthToken();
  });

  it('stores and reads the JWT from localStorage', () => {
    saveAuthToken('abc123');

    expect(getAuthToken()).toBe('abc123');
  });
});
