import { createI18n } from 'vue-i18n';
import en from './locales/en.json';
import de from './locales/de.json';

export const i18n = createI18n({
  legacy: false, // you must set `false`, to use Composition API
  globalInjection: true,
  locale: localStorage.getItem('appLanguage') || 'en',
  fallbackLocale: 'en',
  messages: {
    en,
    de
  }
});
