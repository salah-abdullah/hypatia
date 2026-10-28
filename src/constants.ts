/**
 * Keys for the SharedPreferences values shared between this app and the Android widget.
 *
 * @capacitor/preferences writes to "CapacitorStorage" SharedPreferences on Android,
 * which the Java widget classes read directly. The string values here must stay in sync
 * with the literals used in VocabularyWidgetProvider, VocabularyWidgetFactory, and
 * VocabularyWidgetService — rename one side and you must rename the other.
 *
 *   POOL          – JSON array of card objects { id, tId, f, b, v } for the widget to cycle through
 *   CURRENT_INDEX – Index of the card currently shown in the widget
 *   WORD          – Front (term) of the current card
 *   DEFINITION    – Back of the current card; paragraphs separated by "\n\n"
 *   VIEWS         – Times the current card has been seen, shown as "👁 N"
 *   VIEW_QUEUE    – JSON array of { id, tId } events written by the widget while the app
 *                   is closed; drained by processWidgetViews() in database.ts on next launch
 *                   to update learnedCount and the study streak
 */
export const WIDGET_KEYS = {
  VIEW_QUEUE: 'widget_view_queue',
  CURRENT_INDEX: 'widget_current_index',
  WORD: 'widget_word',
  DEFINITION: 'widget_definition',
  VIEWS: 'widget_views',
  POOL: 'widget_pool'
} as const;

/**
 * Special LocalForage keys stored alongside topic records in IndexedDB.
 * These are not topics and must be skipped when iterating over the topics store.
 */
export const DB_KEYS = {
  // Format: "<topicCount>-<totalCardCount>" — compared on startup to detect seed data changes.
  SYNC_VERSION: 'db_sync_version'
} as const;
