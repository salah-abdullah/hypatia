import { ref } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { toastController } from '@ionic/vue';
import { useSettingsStore } from '@/store/settings';
import { DB_KEYS } from '@/constants';
import { normalizeTopic } from '@/services/topicValidation';
import {
  saveTopic,
  removeTopic,
  clearAllTopics,
  seedDatabaseIfNeeded,
  loadStoredTopics
} from '@/services/topicStorage';
import { downloadBackup, restoreBackup } from '@/services/topicBackup';
import { readQueuedViews, clearQueuedViews, publishWidgetPool } from '@/services/widgetSync';
import { uid } from '@/utils/id';
import { clonePlain } from '@/utils/clone';
import type { Topic, Card } from '@/types/models';

const CUSTOM_DECK_ID = 'custom_deck';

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
    await saveTopic(topic);
    const index = topics.value.findIndex(t => t.id === topic.id);
    if (index !== -1) topics.value[index] = topic;
    else topics.value.push(topic);
  };

  // ---- Android widget ----

  const updateNativeWidget = (specificCard?: Card) =>
    publishWidgetPool(
      topics.value,
      quickReviewTopics.value,
      { frontLanguage: frontLanguage.value, backLanguages: backLanguages.value },
      specificCard
    );

  // Adds views recorded by the widget while the app was closed to each card's learnedCount.
  const processWidgetViews = async () => {
    try {
      const viewsByTopic = await readQueuedViews();
      if (!viewsByTopic) return;

      let viewedSomething = false;
      let allSaved = true;
      for (const [topicId, cardViews] of viewsByTopic) {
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
      if (allSaved) await clearQueuedViews();
      if (viewedSomething) {
        import('./stats').then(({ useStatsStore }) => {
          useStatsStore().updateStreak();
        });
      }
    } catch (e) {
      console.warn('Failed to process widget views', e);
    }
  };

  // ---- Loading ----

  const runLoadDatabase = async () => {
    try {
      isDbReady.value = false;
      loadError.value = false;

      await seedDatabaseIfNeeded();
      topics.value = await loadStoredTopics();
      isDbReady.value = true;

      await processWidgetViews();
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

  // ---- Cards ----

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

  const getCardsByTopic = (topicId: string): Card[] => {
    const topic = topics.value.find(t => t.id === topicId);
    return topic ? topic.cards : [];
  };

  // ---- Topics ----

  const deleteTopic = async (topicId: string) => {
    try {
      await removeTopic(topicId);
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

  const addTopic = async (title: string, icon: string, tags: string[] = []): Promise<Topic> => {
    try {
      const newTopic: Topic = { id: uid(), title, icon, description: '', tags, cards: [] };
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

  // ---- Backup & reset ----

  const exportDatabase = async () => {
    try {
      await downloadBackup();
    } catch (error) {
      console.error('Error exporting database:', error);
      showToast('Failed to export database.');
      throw error;
    }
  };

  const importDatabase = async (file: File) => {
    try {
      await restoreBackup(file);
      await loadDatabase();
      return true;
    } catch (err) {
      console.error('Error importing database:', err);
      showToast('Failed to import database file.');
      throw err;
    }
  };

  const resetDatabase = async () => {
    await clearAllTopics();
    await loadDatabase(); // re-seeds from the bundled topic files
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
