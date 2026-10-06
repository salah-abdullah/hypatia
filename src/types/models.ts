export interface SRSData {
  interval: number; // days
  repetition: number;
  easeFactor: number;
  dueDate: number; // timestamp in ms
}

export interface Card {
  id: string;
  type?: 'standard' | 'vocabulary' | string;
  
  // Standard card fields
  front?: string;
  back?: string | string[];
  
  // Vocabulary/Language card fields (keyed by language code)
  words?: Record<string, string>;
  examples?: Record<string, string>;
  
  // Appended metadata (optional because it might be missing in raw JSON)
  topicId?: string;
  learnedCount?: number;
  srs?: SRSData;
  tags?: string[];
}

export interface Topic {
  id: string;
  title: string;
  icon: string;
  description: string;
  tags?: string[];
  cards: Card[];
}
