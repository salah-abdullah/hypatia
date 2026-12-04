// Prompts that ask an LLM to generate a flashcard topic as JSON.

export interface PromptOptions {
  topic: string;
  description: string;
  count: number;
}

const DEFAULT_CARD_COUNT = 100;

const topicPhrase = (topic: string) => (topic.trim() ? `the topic "${topic.trim()}"` : 'a topic of my choice');

const extraInstructions = (description: string) =>
  description.trim() ? `\n\nAdditional Instructions:\n${description.trim()}` : '';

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
