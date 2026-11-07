// Prompts that ask an LLM to generate a flashcard topic as JSON.

export interface PromptOptions {
  topic: string;
  description: string;
  count: number;
}

export interface LanguagePromptOptions extends PromptOptions {
  languages: { code: string; name: string }[]; // front language first, then back languages
}

const DEFAULT_CARD_COUNT = 100;

const topicPhrase = (topic: string) => (topic.trim() ? `the topic "${topic.trim()}"` : 'a topic of my choice');

const extraInstructions = (description: string) =>
  description.trim() ? `\n\nAdditional Instructions:\n${description.trim()}` : '';

export const buildLanguagePrompt = ({ topic, description, count, languages }: LanguagePromptOptions) => {
  const words: Record<string, string> = {};
  const examples: Record<string, string> = {};
  for (const { code, name } of languages) {
    words[code] = `${name} word`;
    examples[code] = `${name} example sentence`;
  }

  const exampleJson = [{
    id: 'topic_unique_id',
    title: 'Topic Title',
    icon: '👋',
    cards: [{ id: 'card_1', type: 'language', words, examples }]
  }];

  return `Generate a flashcard topic in JSON format. The JSON should be an array containing a single topic object.

Please generate ${count || DEFAULT_CARD_COUNT} cards for ${topicPhrase(topic)} using the following languages: ${languages.map(l => l.name).join(', ')}.${extraInstructions(description)}

CRITICAL INSTRUCTION:
1. For every single card, the example sentences across all languages MUST be exact translations of the exact same sentence. This allows the user to see how the same sentence is constructed in all the different languages.
2. However, across the different cards in the deck, the example sentences should be highly unique, diverse, and practical. Do not use repetitive sentence structures across different cards.
3. The output MUST be strictly valid JSON. Do NOT include any comments (like // or /* */) inside the JSON. Every single property key MUST be wrapped in double quotes. Do not use single quotes.

Ensure the structure exactly matches this example:

${JSON.stringify(exampleJson, null, 2)}`;
};

export const buildGeneralPrompt = ({ topic, description, count }: PromptOptions) =>
  `Generate a flashcard topic in JSON format. The JSON should be an array containing a single topic object.

Please generate ${count || DEFAULT_CARD_COUNT} general Q&A cards for ${topicPhrase(topic)}.${extraInstructions(description)}

CRITICAL INSTRUCTION:
The output MUST be strictly valid JSON. Do NOT include any comments (like // or /* */) inside the JSON. Every single property key MUST be wrapped in double quotes. Do not use single quotes.

Ensure the structure exactly matches this example:

[
  {
    "id": "topic_unique_id",
    "title": "Topic Title",
    "icon": "🧠",
    "cards": [
      {
        "id": "card_1",
        "type": "standard",
        "front": "Question here?",
        "back": "Answer here."
      }
    ]
  }
]`;
