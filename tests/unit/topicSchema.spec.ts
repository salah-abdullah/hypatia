import { describe, expect, it } from 'vitest';
import { buildTopicSchema } from '@/services/topicSchema';
import { buildGenerationParams } from '@/services/ai';

type Schema = Record<string, any>;

const cardSchemaOf = (schema: Schema) => schema.items.properties.cards.items;

describe('Topic JSON schema for constrained generation', () => {
  it('requires exactly one topic with all topic fields and no extras', () => {
    const schema = buildTopicSchema({ deckType: 'general' });

    expect(schema).toMatchObject({ type: 'array', minItems: 1, maxItems: 1 });
    expect(schema.items.required).toEqual(['id', 'title', 'icon', 'cards']);
    expect(schema.items.additionalProperties).toBe(false);
  });

  it('builds standard Q&A cards for a general deck', () => {
    const card = cardSchemaOf(buildTopicSchema({ deckType: 'general' }));

    expect(card.required).toEqual(['id', 'type', 'front', 'back']);
    expect(card.properties.type.enum).toEqual(['standard']);
  });

  it('requires every configured language in words and examples, without duplicates', () => {
    const card = cardSchemaOf(buildTopicSchema({ deckType: 'language', languages: ['de', 'en', 'es', 'en'] }));

    expect(card.properties.type.enum).toEqual(['language']);
    expect(card.properties.words.required).toEqual(['de', 'en', 'es']);
    expect(card.properties.examples.required).toEqual(['de', 'en', 'es']);
    expect(card.properties.words.additionalProperties).toBe(false);
  });

  it('caps the card count only when a positive maximum is given', () => {
    const cardsOf = (schema: Schema) => schema.items.properties.cards;

    expect(cardsOf(buildTopicSchema({ deckType: 'general', maxCards: 15 }))).toMatchObject({ minItems: 1, maxItems: 15 });
    expect(cardsOf(buildTopicSchema({ deckType: 'general' }))).not.toHaveProperty('maxItems');
    expect(cardsOf(buildTopicSchema({ deckType: 'general', maxCards: 0 }))).not.toHaveProperty('maxItems');
  });

  it('rejects a language deck without languages', () => {
    expect(() => buildTopicSchema({ deckType: 'language', languages: [] })).toThrow();
  });

  it('is passed to WebLLM as a json_object response_format with a stringified schema', () => {
    const schema = buildTopicSchema({ deckType: 'general' });
    const params = buildGenerationParams({ jsonSchema: schema });

    expect(params.response_format).toEqual({ type: 'json_object', schema: JSON.stringify(schema) });
  });
});
