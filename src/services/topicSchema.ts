// JSON Schemas that constrain WebLLM's topic generation (response_format: json_object).
// The model can only emit tokens that keep the output valid against the schema, so the
// result always parses and has the shape normalizeTopics expects.

export interface TopicSchemaOptions {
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

const CARD_SCHEMA: JsonSchema = strictObject({
  id: STRING,
  type: { type: 'string', enum: ['standard'] },
  front: STRING,
  back: STRING,
});

/** Schema for the generator's output: an array holding exactly one topic object. */
export const buildTopicSchema = (options: TopicSchemaOptions = {}): JsonSchema => {
  const cards: JsonSchema = {
    type: 'array',
    items: CARD_SCHEMA,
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
