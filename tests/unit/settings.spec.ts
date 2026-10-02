import { describe, expect, it } from 'vitest';
import { 
  availableLanguages, 
  themeMode, 
  setThemeMode, 
  isDarkMode, 
  aiMode, 
  setAiMode,
  globalCardFilter,
  setGlobalCardFilter 
} from '@/store/settings';

describe('Settings & App State Management', () => {
  it('provides a comprehensive list of available ISO languages', () => {
    expect(availableLanguages.length).toBeGreaterThan(50);
    const german = availableLanguages.find(l => l.code === 'de');
    expect(german).toBeDefined();
    expect(german?.name).toBe('German');
  });

  it('updates theme mode and computes isDarkMode appropriately', () => {
    setThemeMode('dark');
    expect(themeMode.value).toBe('dark');
    expect(isDarkMode.value).toBe(true);

    setThemeMode('light');
    expect(themeMode.value).toBe('light');
    expect(isDarkMode.value).toBe(false);
  });

  it('allows switching between cloud, local WebGPU, and Chrome AI modes', () => {
    setAiMode('local');
    expect(aiMode.value).toBe('local');

    setAiMode('cloud');
    expect(aiMode.value).toBe('cloud');

    setAiMode('chrome');
    expect(aiMode.value).toBe('chrome');
  });

  it('updates global card filtering preferences', () => {
    setGlobalCardFilter('not_learned');
    expect(globalCardFilter.value).toBe('not_learned');

    setGlobalCardFilter('all');
    expect(globalCardFilter.value).toBe('all');
  });
});
