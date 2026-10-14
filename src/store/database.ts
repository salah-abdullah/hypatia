import localforage from 'localforage';
import { ref } from 'vue';
import { Preferences } from '@capacitor/preferences';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { toastController } from '@ionic/vue';
import { WIDGET_KEYS, DB_KEYS } from '@/constants';

import { normalizeTopic, normalizeTopics } from '@/services/topicValidation';
import { uid } from '@/utils/id';
import { clonePlain } from '@/utils/clone';
import { buildWidgetPool } from '@/services/widgetPool';
import type { Topic, Card } from '@/types/models';

// Use Vite glob import to fetch all json files in src/data/topics/
const topicFiles = import.meta.glob<{ default?: Topic | Topic[] }>('../data/topics/*.json', { eager: true });

// Convert the imported modules into an array of topic objects, flattening any nested arrays
const defaultData: Topic[] = Object.values(topicFiles).flatMap(mod => {
  const data = mod.default || (mod as unknown as Topic | Topic[]);
  return Array.isArray(data) ? data : [data];
});

const CUSTOM_DECK_ID = 'custom_deck';

// Fingerprint of the bundled seed data: "<topicCount>-<totalCardCount>"
const seedVersion = `${defaultData.length}-${defaultData.reduce((acc, t) => acc + t.cards.length, 0)}`;

// Initialize localforage
localforage.config({
  name: 'FlashcardApp',
  storeName: 'topics'
});

import { defineStore } from 'pinia';

export const useDatabaseStore = defineStore('database', () => {
  const settingsStore = useSettingsStore();
  const { quickReviewTopics, frontLanguage, backLanguages } = storeToRefs(settingsStore);
  const topics = ref<Topic[]>([]);
  const isDbReady = ref(false);
  const loadError = ref(false);

  const showToast = async (message: string, color: 'danger' | 'success' | 'warning' = 'danger') => {
    const toast = await toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  };

  // Persists a topic, then publishes it to reactive state. Throws if the write fails,
  // so state never shows data that was not saved.
  const commitTopic = async (topic: Topic) => {
    await localforage.setItem(String(topic.id), topic);
    const index = topics.value.findIndex(t => t.id === topic.id);
    if (index !== -1) topics.value[index] = topic;
    else topics.value.push(topic);
  };

  // Counts the views the widget queued while the app was closed, per topic and card.
  const countQueuedViews = (queue: { tId: string; id: string }[]) => {
    const viewsByTopic = new Map<string, Map<string, number>>();
    for (const item of queue) {
      const cardViews = viewsByTopic.get(item.tId) ?? new Map<string, number>();
      cardViews.set(item.id, (cardViews.get(item.id) ?? 0) + 1);
      viewsByTopic.set(item.tId, cardViews);
    }
    return viewsByTopic;
  };

  const processWidgetViews = async () => {
    try {
      const { value } = await Preferences.get({ key: WIDGET_KEYS.VIEW_QUEUE });
      if (!value || value === '[]') return;
      const queue = JSON.parse(value);
      if (!Array.isArray(queue) || queue.length === 0) return;

      let viewedSomething = false;
      let allSaved = true;
      for (const [topicId, cardViews] of countQueuedViews(queue)) {
        const current = topics.value.find(t => t.id === topicId);
        if (!current) continue;

        const topic = clonePlain(current);
        let touched = false;
        for (const card of topic.cards) {
          const views = cardViews.get(card.id);
          if (!views) continue;
          card.learnedCount = (card.learnedCount || 0) + views;
          touched = true;
        }
        if (!touched) continue;

        try {
          await commitTopic(topic);
          viewedSomething = true;
        } catch (e) {
          allSaved = false;
          console.warn(`Failed to save widget views for topic ${topicId}`, e);
        }
      }

      // Keep the queue if anything failed to save so the views aren't lost.
      if (allSaved) {
        await Preferences.set({ key: WIDGET_KEYS.VIEW_QUEUE, value: '[]' });
      }
      if (viewedSomething) {
        import('./stats').then(({ useStatsStore }) => {
          useStatsStore().updateStreak();
        });
      }
    } catch (e) {
      console.warn("Failed to process widget views", e);
    }
  };

  const runLoadDatabase = async () => {
    try {
      isDbReady.value = false;
      loadError.value = false;

      const dbLength = await localforage.length();
      const dataToSeed = structuredClone(defaultData);
      const syncVersion = await localforage.getItem(DB_KEYS.SYNC_VERSION);
      const currentVersion = seedVersion;

      if (dbLength === 0) {
        const promises = dataToSeed.map((topic: Topic) => localforage.setItem(String(topic.id), topic));
        await Promise.all(promises);
        await localforage.setItem(DB_KEYS.SYNC_VERSION, currentVersion);
      } else if (syncVersion !== currentVersion) {

        const syncPromises = dataToSeed.map(async (sourceTopic: Topic) => {
          const existingTopic: Topic | null = await localforage.getItem(String(sourceTopic.id));
          
          if (!existingTopic) {
            // Brand new topic file found
            await localforage.setItem(String(sourceTopic.id), sourceTopic);
          } else {
            // Topic exists, let's append any missing cards
            let modified = false;
            // Use a Set for O(1) lookups instead of O(N^2) Array.some()
            const existingCardIds = new Set(existingTopic.cards.map((c: Card) => c.id));
            
            for (const sourceCard of sourceTopic.cards) {
              if (!existingCardIds.has(sourceCard.id)) {
                existingTopic.cards.push(sourceCard);
                modified = true;
              }
            }
            
            if (modified) {
              await localforage.setItem(String(existingTopic.id), existingTopic);
            }
          }
        });
        
        // Run all topic synchronizations in parallel
        await Promise.all(syncPromises);
        await localforage.setItem(DB_KEYS.SYNC_VERSION, currentVersion);
      }
      
      // Load all items into reactive state
      const loadedTopics: Topic[] = [];
      const keysToDelete: string[] = [];
      
      await localforage.iterate((value: Topic | unknown, key: string) => {
        if (key === 'undefined' || !value || Array.isArray(value)) {
          keysToDelete.push(key);
        } else if (key !== DB_KEYS.SYNC_VERSION) {
          loadedTopics.push(value as Topic);
        }
      });
      
      for (const key of keysToDelete) {
        console.warn(`Purging corrupted database key: ${key}`);
        await localforage.removeItem(key);
      }
      
      // Sort by ID to maintain order
      loadedTopics.sort((a, b) => String(a.id).localeCompare(String(b.id)));
      topics.value = loadedTopics;
      
      isDbReady.value = true;
      
      // Process queued widget views
      await processWidgetViews();
      
      // Update the native widget whenever the database loads
      await updateNativeWidget();
    } catch (error) {
      console.error('Error loading database:', error);
      loadError.value = true;
      showToast('Error loading database. Some data might be missing.');
    }
  };

  // Several views call loadDatabase() on mount; share one in-flight load between them.
  let loadPromise: Promise<void> | null = null;
  const loadDatabase = () => {
    loadPromise ??= runLoadDatabase().finally(() => {
      loadPromise = null;
    });
    return loadPromise;
  };

  const updateCard = async (topicId: string, updatedCard: Card) => {
    try {
      const current = topics.value.find(t => t.id === topicId);
      if (!current) return;

      const topic = clonePlain(current);
      const cardIndex = topic.cards.findIndex((c: Card) => c.id === updatedCard.id);
      if (cardIndex === -1) return;

      topic.cards[cardIndex] = clonePlain(updatedCard);
      await commitTopic(topic);
    } catch (error) {
      console.error('Error updating card:', error);
      showToast('Failed to update flashcard. Please check storage.');
    }
  };

  const deleteTopic = async (topicId: string) => {
    try {
      await localforage.removeItem(String(topicId));
      topics.value = topics.value.filter(t => t.id !== topicId);
    } catch (error) {
      console.error('Error deleting topic:', error);
      showToast('Failed to delete topic. Please check storage.');
    }
  };

  const updateTopic = async (updatedTopic: Topic) => {
    try {
      if (!topics.value.some(t => t.id === updatedTopic.id)) return;
      await commitTopic(clonePlain(updatedTopic));
    } catch (error) {
      console.error('Error updating topic:', error);
      showToast('Failed to update topic. Please check storage.');
    }
  };

  const deleteCard = async (topicId: string, cardId: string) => {
    try {
      const current = topics.value.find(t => t.id === topicId);
      if (!current) return;

      const topic = clonePlain(current);
      topic.cards = topic.cards.filter((c: Card) => c.id !== cardId);
      await commitTopic(topic);
    } catch (error) {
      console.error('Error deleting card:', error);
      showToast('Failed to delete flashcard. Please check storage.');
    }
  };

  const addCardToTopic = async (topicId: string, newCard: Card) => {
    try {
      const existing = topics.value.find(t => String(t.id) === topicId);
      if (!existing && topicId !== CUSTOM_DECK_ID) return;

      // Build the new state off to the side; commitTopic publishes it only after the write succeeds.
      const topic: Topic = existing ? clonePlain(existing) : {
        id: CUSTOM_DECK_ID,
        title: 'My Custom Deck',
        icon: '✍️',
        description: 'Your manually added custom flashcards.',
        cards: []
      };
      topic.cards.push({ ...clonePlain(newCard), id: newCard.id || uid() });
      await commitTopic(topic);
    } catch (error) {
      console.error('Error adding card to topic:', error);
      showToast('Failed to add flashcard. Please check storage.');
    }
  };

  const addTopic = async (title: string, icon: string, tags: string[] = []): Promise<Topic> => {
    try {
      const newTopic: Topic = {
        id: uid(),
        title,
        icon,
        description: '',
        tags: tags,
        cards: []
      };
      
      await commitTopic(newTopic);
      return newTopic;
    } catch (error) {
      console.error('Error adding topic:', error);
      showToast('Failed to create topic. Please check storage.');
      throw error;
    }
  };

  // Saves an untrusted topic (e.g. LLM output) as a new topic; never overwrites an existing one.
  const saveRawTopic = async (rawTopic: unknown) => {
    try {
      const topic = normalizeTopic(rawTopic);
      if (!topic) throw new Error('Invalid topic: expected an object with a cards array');
      if (topics.value.some(t => t.id === topic.id) || topic.id === DB_KEYS.SYNC_VERSION) {
        topic.id = uid();
      }

      await commitTopic(topic);
      return topic;
    } catch (error) {
      console.error('Error saving raw topic:', error);
      showToast('Failed to save topic. Please check storage.');
      throw error;
    }
  };

  const exportDatabase = async () => {
    try {
      const data: unknown[] = [];
      await localforage.iterate((value, key) => {
        if (key !== DB_KEYS.SYNC_VERSION) {
          data.push(value);
        }
      });
      
      const dataStr = JSON.stringify(data, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const exportFileDefaultName = 'flashcard-database-backup.json';
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      linkElement.remove();
    } catch (error) {
      console.error('Error exporting database:', error);
      showToast('Failed to export database.');
      throw error;
    }
  };

  const importDatabase = async (file: File) => {
    try {
      // Validate everything before touching the existing data.
      const imported = normalizeTopics(JSON.parse(await file.text()));
      const importedKeys = new Set(imported.map(t => String(t.id)));

      await Promise.all(imported.map(t => localforage.setItem(String(t.id), t)));
      const staleKeys = (await localforage.keys()).filter(k => k !== DB_KEYS.SYNC_VERSION && !importedKeys.has(k));
      await Promise.all(staleKeys.map(k => localforage.removeItem(k)));
      // Mark seeds as synced so loadDatabase doesn't re-add seed content the backup removed.
      await localforage.setItem(DB_KEYS.SYNC_VERSION, seedVersion);
      await loadDatabase();
      return true;
    } catch (err) {
      console.error('Error importing database:', err);
      showToast('Failed to import database file.');
      throw err;
    }
  };

  const resetDatabase = async () => {
    await localforage.clear();
    await loadDatabase(); // will trigger re-seeding from topics.json
  };

  const getCardsByTopic = (topicId: string): Card[] => {
    const topic = topics.value.find(t => t.id === topicId);
    return topic ? topic.cards : [];
  };

  const updateNativeWidget = async (specificCard?: Card) => {
    if (topics.value.length === 0) return;
    
    const targetTopics = quickReviewTopics.value.length > 0 
      ? quickReviewTopics.value.map(id => topics.value.find(t => t.id === id)).filter(t => t)
      : topics.value;
      
    const allCards: Card[] = (targetTopics as Topic[]).flatMap(t => {
      return (t?.cards || []).map((c: Card) => ({ ...c, topicId: t.id }));
    });
    if (allCards.length === 0) return;

    const widgetPool = buildWidgetPool(
      allCards,
      { frontLanguage: frontLanguage.value, backLanguages: backLanguages.value },
      specificCard
    );
    // The widget starts at index 0, so the displayed word always comes from pool[0].
    const current = widgetPool[0];

    try {
      await Preferences.set({ key: WIDGET_KEYS.CURRENT_INDEX, value: '0' });
      await Preferences.set({ key: WIDGET_KEYS.WORD, value: current.f });
      await Preferences.set({ key: WIDGET_KEYS.DEFINITION, value: current.b });
      await Preferences.set({ key: WIDGET_KEYS.VIEWS, value: String(current.v) });
      await Preferences.set({ key: WIDGET_KEYS.POOL, value: JSON.stringify(widgetPool) });
    } catch (e) {
      console.warn("Failed to update widget preferences:", e);
    }
  };

  return {
    topics,
    isDbReady,
    loadError,
    processWidgetViews,
    loadDatabase,
    updateCard,
    deleteTopic,
    updateTopic,
    deleteCard,
    addCardToTopic,
    addTopic,
    saveRawTopic,
    exportDatabase,
    importDatabase,
    resetDatabase,
    getCardsByTopic,
    updateNativeWidget
  };
});
