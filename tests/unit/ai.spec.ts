import { describe, expect, it } from 'vitest';
import { cleanAndParseTopicJSON } from '@/services/ai';

describe('AI Service - Topic Generation & Sanitization', () => {
  it('correctly extracts and parses JSON even when LLM wraps response in markdown backticks and notes', () => {
    const rawAiOutput = `
Here is your requested vocabulary list for German B2:
\`\`\`json
[
  {
    "id": "deck_b2",
    "title": "B2 Beruf",
    "icon": "💼",
    "cards": [
      {
        "id": "c1",
        "front": "die Verhandlung",
        "back": "the negotiation"
      }
    ]
  }
]
\`\`\`
Hope this helps your studies!
`;

    const result = cleanAndParseTopicJSON(rawAiOutput);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('B2 Beruf');
    expect(result[0].cards.length).toBe(1);
    expect(result[0].cards[0].front).toBe('die Verhandlung');
  });

  it('strips inline JavaScript comments and trailing commas inserted by LLMs before parsing', () => {
    const rawWithCommentsAndTrailingCommas = `
[
  {
    "id": "deck_tech",
    "title": "Software Engineering", // Deck title
    "cards": [
      { "id": "1", "front": "die Schnittstelle", "back": "interface", },
    ], // Trailing comma in array
  }
]
`;
    const result = cleanAndParseTopicJSON(rawWithCommentsAndTrailingCommas);
    expect(result[0].title).toBe('Software Engineering');
    expect(result[0].cards.length).toBe(1);
    expect(result[0].cards[0].front).toBe('die Schnittstelle');
  });

  it('throws an error gracefully if JSON format is completely invalid', () => {
    const invalidOutput = 'I am sorry, I cannot generate vocabulary at this moment.';
    expect(() => cleanAndParseTopicJSON(invalidOutput)).toThrow();
  });
});
