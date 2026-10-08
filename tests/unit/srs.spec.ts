import { describe, expect, it, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useDatabaseStore } from '@/store/database';
import type { SRSData } from '@/types/models';

// Mock localforage to avoid filesystem/IndexedDB dependencies during unit tests
vi.mock('localforage', () => ({
  default: {
    config: vi.fn(),
    setItem: vi.fn().mockResolvedValue(true),
    getItem: vi.fn().mockResolvedValue(null),
    removeItem: vi.fn().mockResolvedValue(true),
    length: vi.fn().mockResolvedValue(0),
    iterate: vi.fn().mockResolvedValue([]),
    clear: vi.fn().mockResolvedValue(true),
  }
}));

// Mock @capacitor/preferences
vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn().mockResolvedValue({ value: null }),
    set: vi.fn().mockResolvedValue(true),
  }
}));

describe('Spaced Repetition System (SM-2 Algorithm)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
  });

  it('initializes default SRS data for a brand new card on first review', async () => {
    const store = useDatabaseStore();
    const card: { id: string; front: string; srs?: SRSData } = {
      id: 'card_1',
      front: 'die Hypothese',
    };

    // Grade with Easy (quality = 5)
    await store.gradeCardSRS('topic_1', card as any, 5);

    expect(card.srs).toBeDefined();
    expect(card.srs?.repetition).toBe(1);
    expect(card.srs?.interval).toBe(1); // First repetition interval is always 1 day
    expect(card.srs?.easeFactor).toBeGreaterThanOrEqual(2.5); // Ease factor should increase or stay high
    expect(card.srs?.dueDate).toBeGreaterThan(Date.now() - 1000);
  });

  it('schedules second successful review for 6 days (repetition = 2)', async () => {
    const store = useDatabaseStore();
    const card: { id: string; srs: SRSData } = {
      id: 'card_2',
      srs: {
        interval: 1,
        repetition: 1,
        easeFactor: 2.5,
        dueDate: Date.now(),
      }
    };

    await store.gradeCardSRS('topic_1', card as any, 4);

    expect(card.srs.repetition).toBe(2);
    expect(card.srs.interval).toBe(6); // Second repetition interval is 6 days in SM-2
  });

  it('multiplies interval by ease factor for third and subsequent successful reviews', async () => {
    const store = useDatabaseStore();
    const card: { id: string; srs: SRSData } = {
      id: 'card_3',
      srs: {
        interval: 6,
        repetition: 2,
        easeFactor: 2.5,
        dueDate: Date.now(),
      }
    };

    await store.gradeCardSRS('topic_1', card as any, 5);

    expect(card.srs.repetition).toBe(3);
    // In SM-2, new interval = round(previous_interval * easeFactor) = round(6 * 2.5) = 15
    expect(card.srs.interval).toBe(15);
    expect(card.srs.easeFactor).toBeGreaterThan(2.5); // Quality 5 increases EF
  });

  it('resets repetition and interval back to 1 upon lapse/failure (quality < 3)', async () => {
    const store = useDatabaseStore();
    const card: { id: string; srs: SRSData } = {
      id: 'card_4',
      srs: {
        interval: 30,
        repetition: 5,
        easeFactor: 2.5,
        dueDate: Date.now(),
      }
    };

    // User forgot the card (quality = 1)
    await store.gradeCardSRS('topic_1', card as any, 1);

    expect(card.srs.repetition).toBe(0);
    expect(card.srs.interval).toBe(1);
    expect(card.srs.easeFactor).toBeLessThan(2.5); // Ease factor penalised
  });

  it('never drops easeFactor below minimum floor of 1.3', async () => {
    const store = useDatabaseStore();
    const card: { id: string; srs: SRSData } = {
      id: 'card_5',
      srs: {
        interval: 1,
        repetition: 0,
        easeFactor: 1.35,
        dueDate: Date.now(),
      }
    };

    // Repeated failures with quality = 0
    await store.gradeCardSRS('topic_1', card as any, 0);
    expect(card.srs.easeFactor).toBe(1.3);

    await store.gradeCardSRS('topic_1', card as any, 0);
    expect(card.srs.easeFactor).toBe(1.3);
  });
});
