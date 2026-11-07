// Tap-to-translate helpers for example sentences.
import { registerPlugin } from '@capacitor/core';

interface TranslateIntentPlugin {
  processText(options: { text: string }): Promise<void>;
}

// Custom Android plugin (TranslateIntentPlugin.java) that opens a floating translation window.
const TranslateIntent = registerPlugin<TranslateIntentPlugin>('TranslateIntent');

const PUNCTUATION = /[.,!?()[\]{}"'؛،؟]/g;

// Splits a sentence into tappable words, keeping the original text (with trailing space)
// for display and a punctuation-free version for translation.
export const tokenizeSentence = (sentence: string) => {
  if (!sentence) return [];
  return sentence.split(' ').map(word => ({
    original: word + ' ',
    cleanWord: word.replace(PUNCTUATION, '').trim()
  }));
};

export const translateWord = async (word: string, sourceLang: string, targetLang: string) => {
  if (!word.trim()) return;

  try {
    await TranslateIntent.processText({ text: word });
  } catch {
    // Not on Android (or the plugin failed): fall back to the web translator.
    const url = `https://translate.google.com/m?sl=${sourceLang}&tl=${targetLang}&q=${encodeURIComponent(word)}`;
    window.open(url, '_blank');
  }
};
