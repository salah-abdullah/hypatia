import localforage from 'localforage';
import { ref } from 'vue';
import { Preferences } from '@capacitor/preferences';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';
import { toastController } from '@ionic/vue';
import { WIDGET_KEYS, DB_KEYS } from '@/constants';

import { normalizeTopic, normalizeTopics } from '@/services/topicValidation';
import { uid } from '@/utils/id';
import type { Topic, Card } from '@/types/models';

// Use Vite glob import to fetch all json files in src/data/topics/
const topicFiles = import.meta.glob('../data/topics/*.json', { eager: true });

// Convert the imported modules into an array of topic objects, flattening any nested arrays
const defaultData: Topic[] = Object.values(topicFiles).flatMap((mod: any) => {
  const data = mod.default || mod;
  return Array.isArray(data) ? data : [data];
});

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

  const showToast = async (message: string, color: 'danger' | 'success' | 'warning' = 'danger') => {
    const toast = await toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  };

  const processWidgetViews = async () => {
    try {
      const { value } = await Preferences.get({ key: WIDGET_KEYS.VIEW_QUEUE });
      if (value && value !== '[]') {
        const queue = JSON.parse(value);
        if (queue.length > 0) {
          let viewedSomething = false;
          for (const item of queue) {
            const topic = topics.value.find(t => t.id === item.tId);
            if (topic) {
              const card = topic.cards.find((c: Card) => c.id === item.id);
              if (card) {
                card.learnedCount = (card.learnedCount || 0) + 1;
                await updateCard(item.tId, card);
                viewedSomething = true;
              }
            }
          }
          await Preferences.set({ key: WIDGET_KEYS.VIEW_QUEUE, value: '[]' });
          
          if (viewedSomething) {
            import('./stats').then(({ useStatsStore }) => {
              useStatsStore().updateStreak();
            });
          }
        }
      }
    } catch (e) {
      console.warn("Failed to process widget views", e);
    }
  };

  const loadDatabase = async () => {
    try {
      isDbReady.value = false;
      
      const dbLength = await localforage.length();
      const dataToSeed = structuredClone(defaultData);
      const syncVersion = await localforage.getItem(DB_KEYS.SYNC_VERSION);
      const currentVersion = seedVersion;

      if (dbLength === 0) {
        console.log('Seeding database from topics folder...');
        const promises = dataToSeed.map((topic: Topic) => localforage.setItem(String(topic.id), topic));
        await Promise.all(promises);
        await localforage.setItem(DB_KEYS.SYNC_VERSION, currentVersion);
      } else if (syncVersion !== currentVersion) {
        console.log('Syncing database with topics folder...');
        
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
      showToast('Error loading database. Some data might be missing.');
    }
  };

  const updateCard = async (topicId: string, updatedCard: Card) => {
    try {
      const topicIndex = topics.value.findIndex(t => t.id === topicId);
      if (topicIndex === -1) return;

      // Clone topic to mutate
      const topic = structuredClone(topics.value[topicIndex]) as Topic;
      const cardIndex = topic.cards.findIndex((c: Card) => c.id === updatedCard.id);
      
      if (cardIndex !== -1) {
        topic.cards[cardIndex] = structuredClone(updatedCard);
        // Save back to IndexedDB
        await localforage.setItem(String(topic.id), topic);
        // Update local reactive state
        topics.value[topicIndex] = topic;
      }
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
      const index = topics.value.findIndex(t => t.id === updatedTopic.id);
      if (index === -1) return;
      
      await localforage.setItem(String(updatedTopic.id), structuredClone(updatedTopic));
      topics.value[index] = updatedTopic;
    } catch (error) {
      console.error('Error updating topic:', error);
      showToast('Failed to update topic. Please check storage.');
    }
  };

  const deleteCard = async (topicId: string, cardId: string) => {
    try {
      const topicIndex = topics.value.findIndex(t => t.id === topicId);
      if (topicIndex === -1) return;

      const topic = structuredClone(topics.value[topicIndex]) as Topic;
      topic.cards = topic.cards.filter((c: Card) => c.id !== cardId);
      
      await localforage.setItem(String(topic.id), topic);
      topics.value[topicIndex] = topic;
    } catch (error) {
      console.error('Error deleting card:', error);
      showToast('Failed to delete flashcard. Please check storage.');
    }
  };

  const addCardToTopic = async (topicId: string, newCard: Card) => {
    try {
      let topic = topics.value.find(t => String(t.id) === topicId);
      
      if (!topic && topicId === 'custom_deck') {
        topic = {
          id: 'custom_deck',
          title: 'My Custom Deck',
          icon: '✍️',
          description: 'Your manually added custom flashcards.',
          cards: []
        };
        topics.value.push(topic);
      } else if (!topic) {
        return;
      }
      
      if (!newCard.id) {
        newCard.id = 'custom_' + Date.now();
      }
      
      topic.cards.push(newCard);
      
      await localforage.setItem(String(topic.id), topic);
      
      const topicIndex = topics.value.findIndex(t => String(t.id) === String(topic?.id));
      if (topicIndex !== -1) {
        topics.value[topicIndex] = structuredClone(topic);
      }
    } catch (error) {
      console.error('Error adding card to topic:', error);
      showToast('Failed to add flashcard. Please check storage.');
    }
  };

  const addTopic = async (title: string, icon: string, tags: string[] = []): Promise<Topic> => {
    try {
      const newTopic: Topic = {
        id: 'topic_' + Date.now(),
        title,
        icon,
        description: '',
        tags: tags,
        cards: []
      };
      
      await localforage.setItem(newTopic.id, newTopic);
      topics.value.push(newTopic);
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

      await localforage.setItem(String(topic.id), structuredClone(topic));
      topics.value.push(topic);
      return topic;
    } catch (error) {
      console.error('Error saving raw topic:', error);
      showToast('Failed to save topic. Please check storage.');
      throw error;
    }
  };

  const exportDatabase = async () => {
    try {
      const data: any[] = [];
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
    
    const getFront = (card: Card) => {
      if (card.front) return card.front;
      if (card.words && card.words[frontLanguage.value]) return card.words[frontLanguage.value];
      if (card.words) return Object.values(card.words)[0];
      return '';
    };

    const getBack = (card: Card) => {
      const result: string[] = [];
      if (card.back) {
        result.push(Array.isArray(card.back) ? card.back.join('\n') : card.back);
      } else if (card.words) {
        if (backLanguages.value.length > 0) {
          for (const langCode of backLanguages.value) {
            if (card.words[langCode]) {
              let line = card.words[langCode];
              if (card.examples && card.examples[langCode]) {
                line += '\n"' + card.examples[langCode] + '"';
              }
              result.push(line);
            }
          }
        }
        if (result.length === 0) {
          const vals = Object.values(card.words);
          result.push(String(vals.length > 1 ? vals[1] : vals[0]));
        }
      }
      return result.join('\n\n') || '';
    };

    const poolSize = Math.min(allCards.length, 50);
    const shuffled = [...allCards].sort(() => 0.5 - Math.random());
    const widgetPool = shuffled.slice(0, poolSize).map(card => ({
      f: String(getFront(card)),
      b: String(getBack(card)),
      id: card.id,
      tId: card.topicId,
      v: card.learnedCount || 0
    }));
    
    const currentCard = specificCard ? specificCard : shuffled[0];
    
    try {
      await Preferences.set({ key: WIDGET_KEYS.CURRENT_INDEX, value: '0' });
      await Preferences.set({ key: WIDGET_KEYS.WORD, value: String(getFront(currentCard)) });
      await Preferences.set({ key: WIDGET_KEYS.DEFINITION, value: String(getBack(currentCard)) });
      await Preferences.set({ key: WIDGET_KEYS.VIEWS, value: String(currentCard.learnedCount || 0) });
      await Preferences.set({ key: WIDGET_KEYS.POOL, value: JSON.stringify(widgetPool) });
    } catch (e) {
      console.warn("Failed to update widget preferences:", e);
    }
  };

  return {
    topics,
    isDbReady,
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
