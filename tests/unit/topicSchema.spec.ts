import { describe, expect, it } from 'vitest';
import { buildTopicSchema } from '@/services/topicSchema';
import { buildGenerationParams } from '@/services/ai';

type Schema = Record<string, any>;

const cardSchemaOf = (schema: Schema) => schema.items.properties.cards.items;

describe('Topic JSON schema for constrained generation', () => {
  it('requires exactly one topic with all topic fields and no extras', () => {
    const schema = buildTopicSchema();

    expect(schema).toMatchObject({ type: 'array', minItems: 1, maxItems: 1 });
    expect(schema.items.required).toEqual(['id', 'title', 'icon', 'cards']);
    expect(schema.items.additionalProperties).toBe(false);
  });

  it('builds standard Q&A cards', () => {
    const card = cardSchemaOf(buildTopicSchema());

    expect(card.required).toEqual(['id', 'type', 'front', 'back']);
    expect(card.properties.type.enum).toEqual(['standard']);
  });

  it('caps the card count only when a positive maximum is given', () => {
    const cardsOf = (schema: Schema) => schema.items.properties.cards;

    expect(cardsOf(buildTopicSchema({ maxCards: 15 }))).toMatchObject({ minItems: 1, maxItems: 15 });
    expect(cardsOf(buildTopicSchema())).not.toHaveProperty('maxItems');
    expect(cardsOf(buildTopicSchema({ maxCards: 0 }))).not.toHaveProperty('maxItems');
  });

  it('is passed to WebLLM as a json_object response_format with a stringified schema', () => {
    const schema = buildTopicSchema();
    const params = buildGenerationParams({ jsonSchema: schema });

    expect(params.response_format).toEqual({ type: 'json_object', schema: JSON.stringify(schema) });
  });
});
