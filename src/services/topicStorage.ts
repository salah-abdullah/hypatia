// IndexedDB access for topics (via localforage) plus first-run seeding.
// Each topic lives under its own key (String(topic.id)); DB_KEYS.SYNC_VERSION is not a topic.
import localforage from 'localforage';
import { DB_KEYS } from '@/constants';
import type { Topic, Card } from '@/types/models';

localforage.config({
  name: 'FlashcardApp',
  storeName: 'topics'
});

// Every JSON file in src/data/topics/ is a seed topic (or an array of topics).
const topicFiles = import.meta.glob<{ default?: Topic | Topic[] }>('../data/topics/*.json', { eager: true });

const defaultData: Topic[] = Object.values(topicFiles).flatMap(mod => {
  const data = mod.default || (mod as unknown as Topic | Topic[]);
  return Array.isArray(data) ? data : [data];
});

// Fingerprint of the bundled seed data: "<topicCount>-<totalCardCount>"
export const seedVersion = `${defaultData.length}-${defaultData.reduce((acc, t) => acc + t.cards.length, 0)}`;

export const saveTopic = (topic: Topic) => localforage.setItem(String(topic.id), topic);

export const removeTopic = (topicId: string) => localforage.removeItem(String(topicId));

export const clearAllTopics = () => localforage.clear();

// Adds a seed topic if it is new, or appends cards the user does not have yet.
// Existing user edits are never overwritten.
const syncSeedTopic = async (sourceTopic: Topic) => {
  const existing: Topic | null = await localforage.getItem(String(sourceTopic.id));
  if (!existing) {
    await saveTopic(sourceTopic);
    return;
  }

  const existingCardIds = new Set(existing.cards.map((c: Card) => c.id));
  const missingCards = sourceTopic.cards.filter(card => !existingCardIds.has(card.id));
  if (missingCards.length === 0) return;

  existing.cards.push(...missingCards);
  await saveTopic(existing);
};

// Seeds an empty database, or merges new seed content when the bundled seed version changed.
export const seedDatabaseIfNeeded = async () => {
  const dbLength = await localforage.length();
  const syncVersion = await localforage.getItem(DB_KEYS.SYNC_VERSION);
  if (dbLength !== 0 && syncVersion === seedVersion) return;

  const dataToSeed = structuredClone(defaultData);
  if (dbLength === 0) {
    await Promise.all(dataToSeed.map(saveTopic));
  } else {
    await Promise.all(dataToSeed.map(syncSeedTopic));
  }
  await localforage.setItem(DB_KEYS.SYNC_VERSION, seedVersion);
};

// Reads every stored topic, purging corrupted entries, sorted by id.
export const loadStoredTopics = async (): Promise<Topic[]> => {
  const loaded: Topic[] = [];
  const corruptedKeys: string[] = [];

  await localforage.iterate((value: unknown, key: string) => {
    if (key === 'undefined' || !value || Array.isArray(value)) {
      corruptedKeys.push(key);
    } else if (key !== DB_KEYS.SYNC_VERSION) {
      loaded.push(value as Topic);
    }
  });

  for (const key of corruptedKeys) {
    console.warn(`Purging corrupted database key: ${key}`);
    await localforage.removeItem(key);
  }

  return loaded.sort((a, b) => String(a.id).localeCompare(String(b.id)));
};

// Replaces the stored topics with the given ones (already validated by the caller).
export const replaceAllTopics = async (topics: Topic[]) => {
  const keptKeys = new Set(topics.map(t => String(t.id)));

  await Promise.all(topics.map(saveTopic));
  const staleKeys = (await localforage.keys()).filter(k => k !== DB_KEYS.SYNC_VERSION && !keptKeys.has(k));
  await Promise.all(staleKeys.map(k => localforage.removeItem(k)));
  // Mark seeds as synced so a reload doesn't re-add seed content the backup removed.
  await localforage.setItem(DB_KEYS.SYNC_VERSION, seedVersion);
};

export const readAllTopicsForBackup = async (): Promise<unknown[]> => {
  const data: unknown[] = [];
  await localforage.iterate((value, key) => {
    if (key !== DB_KEYS.SYNC_VERSION) data.push(value);
  });
  return data;
};
