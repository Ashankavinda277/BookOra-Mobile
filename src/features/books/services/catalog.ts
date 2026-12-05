import type { BookSummary } from '@/types/book';

export interface BookCategory {
  id: string;
  label: string;
  subtitle: string;
  query: string;
}

export const HOME_FILTER_CHIPS = [
  { id: 'for-you', label: 'For you', query: 'bestseller fiction mindfulness' },
  { id: 'fiction', label: 'Fiction', query: 'subject:fiction' },
  { id: 'non-fiction', label: 'Non-fiction', query: 'subject:nonfiction' },
  { id: 'nature', label: 'Nature', query: 'subject:nature' },
  { id: 'creativity', label: 'Creativity', query: 'subject:creativity' },
] as const;

export const MOOD_CHIPS = [
  { id: 'all', label: 'All books', query: 'classic literature' },
  { id: 'uplifting', label: 'Uplifting', query: 'inspiring fiction hope' },
  { id: 'curious', label: 'Curious', query: 'science essays curiosity' },
  { id: 'mindful', label: 'Mindful living', query: 'mindfulness calm habits' },
] as const;

export const BOOK_CATEGORIES: BookCategory[] = [
  {
    id: 'fiction',
    label: 'Fiction',
    subtitle: 'Stories to get lost in',
    query: 'subject:fiction',
  },
  {
    id: 'personal-growth',
    label: 'Personal growth',
    subtitle: 'Ideas for everyday life',
    query: 'personal growth habits',
  },
  {
    id: 'biography',
    label: 'Biography',
    subtitle: 'Remarkable lives, honestly told',
    query: 'subject:biography',
  },
  {
    id: 'nature',
    label: 'Nature',
    subtitle: 'A closer look at the world',
    query: 'subject:nature writing',
  },
  {
    id: 'art-creativity',
    label: 'Art & creativity',
    subtitle: 'A different way of seeing',
    query: 'art creativity design',
  },
  {
    id: 'history',
    label: 'History',
    subtitle: 'The stories behind today',
    query: 'subject:history',
  },
];

export const EDITORS_PICK: BookSummary = {
  workId: 'OL28695817W',
  title: 'The Creative Act',
  subtitle: 'A Way of Being',
  author: 'Rick Rubin',
  firstPublishYear: 2023,
  primaryCategory: 'Non-fiction',
  coverUrl: 'https://covers.openlibrary.org/b/isbn/9780593652886-L.jpg',
};

export const SHELF_RECOMMENDATION: BookSummary = {
  workId: 'OL17352669W',
  title: 'Braiding Sweetgrass',
  author: 'Robin Wall Kimmerer',
  firstPublishYear: 2013,
  primaryCategory: 'Nature · Essays',
  coverUrl: 'https://covers.openlibrary.org/b/isbn/9781571313560-M.jpg',
};

export function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
