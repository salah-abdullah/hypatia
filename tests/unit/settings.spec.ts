import { describe, expect, it, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useSettingsStore } from '@/store/settings';

describe('Settings & App State Management', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('provides a comprehensive list of available ISO languages', () => {
    const store = useSettingsStore();
    expect(store.availableLanguages.length).toBeGreaterThan(50);
    const german = store.availableLanguages.find(l => l.code === 'de');
    expect(german).toBeDefined();
    expect(german?.name).toBe('German');
  });

  it('updates theme mode and computes isDarkMode appropriately', () => {
    const store = useSettingsStore();
    store.setThemeMode('dark');
    expect(store.themeMode).toBe('dark');
    expect(store.isDarkMode).toBe(true);

    store.setThemeMode('light');
    expect(store.themeMode).toBe('light');
    expect(store.isDarkMode).toBe(false);
  });

  it('allows switching between cloud, local WebGPU, and Chrome AI modes', () => {
    const store = useSettingsStore();
    store.setAiMode('local');
    expect(store.aiMode).toBe('local');

    store.setAiMode('cloud');
    expect(store.aiMode).toBe('cloud');

    store.setAiMode('chrome');
    expect(store.aiMode).toBe('chrome');
  });

  it('updates global card filtering preferences', () => {
    const store = useSettingsStore();
    store.setGlobalCardFilter('not_learned');
    expect(store.globalCardFilter).toBe('not_learned');

    store.setGlobalCardFilter('all');
    expect(store.globalCardFilter).toBe('all');
  });

  it('migrates the legacy dashboardLayout key into left and right columns', () => {
    localStorage.removeItem('dashboardLayoutLeft');
    localStorage.removeItem('dashboardLayoutRight');
    localStorage.setItem('dashboardLayout', JSON.stringify(['hero-stats', 'a', 'b', 'c']));

    const store = useSettingsStore();

    expect(store.dashboardLayoutLeft).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(store.dashboardLayoutRight).toEqual([{ id: 'c' }]);
    expect(localStorage.getItem('dashboardLayout')).toBeNull();
  });
});
