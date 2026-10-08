import localforage from 'localforage';
import { ref } from 'vue';
import { Preferences } from '@capacitor/preferences';
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from 'pinia';;

import type { Topic, Card, SRSData } from '@/types/models';

// Use Vite glob import to fetch all json files in src/data/topics/
const topicFiles = import.meta.glob('../data/topics/*.json', { eager: true });

// Convert the imported modules into an array of topic objects, flattening any nested arrays
const defaultData: Topic[] = Object.values(topicFiles).flatMap((mod: any) => {
  const data = mod.default || mod;
  return Array.isArray(data) ? data : [data];
});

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

const processWidgetViews = async () => {
  try {
    const { value } = await Preferences.get({ key: 'widget_view_queue' });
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
        await Preferences.set({ key: 'widget_view_queue', value: '[]' });
        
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
    const dataToSeed = JSON.parse(JSON.stringify(defaultData));
    
    if (dbLength === 0) {
      console.log('Seeding database from topics folder...');
      const promises = dataToSeed.map((topic: Topic) => localforage.setItem(String(topic.id), topic));
      await Promise.all(promises);
    } else {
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
    }
    
    // Load all items into reactive state
    const loadedTopics: Topic[] = [];
    const keysToDelete: string[] = [];
    
    await localforage.iterate((value: any, key: string) => {
      if (key === 'undefined' || !value || Array.isArray(value)) {
        keysToDelete.push(key);
      } else {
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
  }
};

const updateCard = async (topicId: string, updatedCard: Card) => {
  try {
    const topicIndex = topics.value.findIndex(t => t.id === topicId);
    if (topicIndex === -1) return;

    // Clone topic to mutate
    const topic = JSON.parse(JSON.stringify(topics.value[topicIndex])) as Topic;
    const cardIndex = topic.cards.findIndex((c: Card) => c.id === updatedCard.id);
    
    if (cardIndex !== -1) {
      topic.cards[cardIndex] = JSON.parse(JSON.stringify(updatedCard));
      // Save back to IndexedDB
      await localforage.setItem(String(topic.id), topic);
      // Update local reactive state
      topics.value[topicIndex] = topic;
    }
  } catch (error) {
    console.error('Error updating card:', error);
  }
};

const deleteTopic = async (topicId: string) => {
  try {
    await localforage.removeItem(String(topicId));
    topics.value = topics.value.filter(t => t.id !== topicId);
  } catch (error) {
    console.error('Error deleting topic:', error);
  }
};

const updateTopic = async (updatedTopic: Topic) => {
  try {
    const index = topics.value.findIndex(t => t.id === updatedTopic.id);
    if (index === -1) return;
    
    await localforage.setItem(String(updatedTopic.id), JSON.parse(JSON.stringify(updatedTopic)));
    topics.value[index] = updatedTopic;
  } catch (error) {
    console.error('Error updating topic:', error);
  }
};

const deleteCard = async (topicId: string, cardId: string) => {
  try {
    const topicIndex = topics.value.findIndex(t => t.id === topicId);
    if (topicIndex === -1) return;

    const topic = JSON.parse(JSON.stringify(topics.value[topicIndex])) as Topic;
    topic.cards = topic.cards.filter((c: Card) => c.id !== cardId);
    
    await localforage.setItem(String(topic.id), topic);
    topics.value[topicIndex] = topic;
  } catch (error) {
    console.error('Error deleting card:', error);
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
      topics.value[topicIndex] = JSON.parse(JSON.stringify(topic));
    }
  } catch (error) {
    console.error('Error adding card to topic:', error);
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
    throw error;
  }
};

const saveRawTopic = async (topic: Topic) => {
  try {
    // If ID is missing, generate one
    if (!topic.id) {
      topic.id = 'topic_' + Date.now() + Math.random().toString(36).substring(7);
    }
    await localforage.setItem(String(topic.id), topic);
    
    const index = topics.value.findIndex((t: Topic) => t.id === topic.id);
    if (index !== -1) {
      topics.value[index] = topic;
    } else {
      topics.value.push(topic);
    }
    return topic;
  } catch (error) {
    console.error('Error saving raw topic:', error);
    throw error;
  }
};

const exportDatabase = async () => {
  try {
    const data: any[] = [];
    await localforage.iterate((value) => {
      data.push(value);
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
    throw error;
  }
};

const gradeCardSRS = async (topicId: string, card: Card, quality: number) => {
  // Quality: 1 = Forgot, 3 = Hard, 5 = Easy
  
  if (!card.srs) {
    card.srs = {
      interval: 0,
      repetition: 0,
      easeFactor: 2.5,
      dueDate: Date.now()
    };
  }

  const srs = card.srs as SRSData;

  // SM-2 Math
  if (quality < 3) {
    srs.repetition = 0;
    srs.interval = 1;
  } else {
    if (srs.repetition === 0) {
      srs.interval = 1;
    } else if (srs.repetition === 1) {
      srs.interval = 6;
    } else {
      srs.interval = Math.round(srs.interval * srs.easeFactor);
    }
    srs.repetition += 1;
  }

  srs.easeFactor = srs.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (srs.easeFactor < 1.3) {
    srs.easeFactor = 1.3;
  }

  // Calculate next due date
  srs.dueDate = Date.now() + (srs.interval * 24 * 60 * 60 * 1000);

  await updateCard(topicId, card);
};

const importDatabase = async (file: File) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (Array.isArray(data)) {
          await localforage.clear();
          const promises = data.map((topic: Topic) => localforage.setItem(String(topic.id), topic));
          await Promise.all(promises);
          await loadDatabase(); // reload state
          resolve(true);
        } else {
          reject(new Error('Invalid format: Expected an array of topics'));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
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
    await Preferences.set({ key: 'widget_current_index', value: '0' });
    await Preferences.set({ key: 'widget_word', value: String(getFront(currentCard)) });
    await Preferences.set({ key: 'widget_definition', value: String(getBack(currentCard)) });
    await Preferences.set({ key: 'widget_views', value: String(currentCard.learnedCount || 0) });
    await Preferences.set({ key: 'widget_pool', value: JSON.stringify(widgetPool) });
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
    gradeCardSRS,
    importDatabase,
    resetDatabase,
    getCardsByTopic,
    updateNativeWidget
  };
});
