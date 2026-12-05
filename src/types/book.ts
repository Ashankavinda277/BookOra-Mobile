export interface SavedBook {
  workId: string;
  title: string;
  author: string;
  coverId?: number;
  coverUrl?: string;
  firstPublishYear?: number;
  subjects?: string[];
  description?: string;
  savedAt: string;
}

export interface BookSummary {
  workId: string;
  title: string;
  author: string;
  coverId?: number;
  coverUrl?: string;
  firstPublishYear?: number;
  subtitle?: string;
  primaryCategory?: string;
}
