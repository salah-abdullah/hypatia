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

  it('only marks a model as user-chosen when the user selects it, not when one is recommended', () => {
    const store = useSettingsStore();
    store.isModelChosenByUser = false;

    store.setRecommendedModel('recommended-q4f16_1-MLC');
    expect(store.localModelId).toBe('recommended-q4f16_1-MLC');
    expect(store.isModelChosenByUser).toBe(false);

    store.setLocalModelId('picked-by-user');
    expect(store.localModelId).toBe('picked-by-user');
    expect(store.isModelChosenByUser).toBe(true);
  });

  it('lets RAG be switched on and off', () => {
    const store = useSettingsStore();
    store.setRagEnabled(true);
    expect(store.ragEnabled).toBe(true);
    store.setRagEnabled(false);
    expect(store.ragEnabled).toBe(false);
  });

  it('removes leftover cloud/Chrome AI settings, including a stored Gemini key', () => {
    localStorage.setItem('aiMode', 'cloud');
    localStorage.setItem('geminiApiKey', 'secret');

    useSettingsStore();

    expect(localStorage.getItem('aiMode')).toBeNull();
    expect(localStorage.getItem('geminiApiKey')).toBeNull();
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
