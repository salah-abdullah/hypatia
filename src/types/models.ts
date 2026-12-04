

export interface Card {
  id: string;
  type?: 'standard';

  front?: string;
  back?: string | string[];

  // Appended metadata (optional because it might be missing in raw JSON)
  topicId?: string;
  learnedCount?: number;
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
