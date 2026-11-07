// JSON backup of the topic database: download a file, or validate and restore one.
import { normalizeTopics } from '@/services/topicValidation';
import { readAllTopicsForBackup, replaceAllTopics } from '@/services/topicStorage';

const BACKUP_FILE_NAME = 'flashcard-database-backup.json';

export const downloadBackup = async () => {
  const data = await readAllTopicsForBackup();
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));

  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', BACKUP_FILE_NAME);
  linkElement.click();
  linkElement.remove();
};

// Validates the whole file before touching existing data, then replaces the database.
export const restoreBackup = async (file: File) => {
  const imported = normalizeTopics(JSON.parse(await file.text()));
  await replaceAllTopics(imported);
};
