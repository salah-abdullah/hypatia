const LEARNER_SPEECH_RATE = 0.85; // slightly slower than normal for learners

export const speak = (text: string, lang: string) => {
  if (!text) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = LEARNER_SPEECH_RATE;
  window.speechSynthesis.speak(utterance);
};
