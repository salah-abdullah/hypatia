// JSON Schemas that constrain WebLLM's topic generation (response_format: json_object).
// The model can only emit tokens that keep the output valid against the schema, so the
// result always parses and has the shape normalizeTopics expects.

export type TopicDeckType = 'language' | 'general';

export interface TopicSchemaOptions {
  deckType: TopicDeckType;
  /** Language codes every language card must contain (front language first). */
  languages?: string[];
  /** Upper bound for the number of cards; omit for no limit. */
  maxCards?: number;
}

type JsonSchema = Record<string, unknown>;

const STRING: JsonSchema = { type: 'string' };

const strictObject = (properties: Record<string, JsonSchema>): JsonSchema => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const languageRecord = (languages: string[]): JsonSchema =>
  strictObject(Object.fromEntries(languages.map(code => [code, STRING])));

const buildCardSchema = ({ deckType, languages = [] }: TopicSchemaOptions): JsonSchema => {
  if (deckType === 'general') {
    return strictObject({
      id: STRING,
      type: { type: 'string', enum: ['standard'] },
      front: STRING,
      back: STRING,
    });
  }
  return strictObject({
    id: STRING,
    type: { type: 'string', enum: ['language'] },
    words: languageRecord(languages),
    examples: languageRecord(languages),
  });
};

/** Schema for the generator's output: an array holding exactly one topic object. */
export const buildTopicSchema = (options: TopicSchemaOptions): JsonSchema => {
  const languages = [...new Set(options.languages ?? [])];
  if (options.deckType === 'language' && languages.length === 0) {
    throw new Error('A language deck schema needs at least one language');
  }

  const cards: JsonSchema = {
    type: 'array',
    items: buildCardSchema({ ...options, languages }),
    minItems: 1,
    ...(options.maxCards !== undefined && options.maxCards > 0 && { maxItems: Math.floor(options.maxCards) }),
  };

  return {
    type: 'array',
    items: strictObject({ id: STRING, title: STRING, icon: STRING, cards }),
    minItems: 1,
    maxItems: 1,
  };
};
