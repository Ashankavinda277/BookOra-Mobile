import { extractWorkId } from './openLibrary';

export const BOOKORA_SCHEME = 'bookora';

/**
 * Builds the canonical shareable deep link for a book work ID.
 * Example: "bookora://book/OL28695817W"
 */
export function buildBookDeepLink(workId: string): string {
  const normalized = extractWorkId(workId);
  return `${BOOKORA_SCHEME}://book/${normalized}`;
}

/**
 * Extracts a normalized Open Library work ID from an incoming deep link URL.
 * Supports:
 * - bookora://book/OL28695817W
 * - exp://192.168.1.10:8081/--/book/OL28695817W
 * - https://openlibrary.org/works/OL28695817W
 */
export function parseBookWorkIdFromUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const bookMatch = trimmed.match(/\/book\/([A-Za-z0-9_-]+)/i);
  if (bookMatch?.[1]) {
    return extractWorkId(bookMatch[1]);
  }

  const schemeBookMatch = trimmed.match(/^bookora:\/\/book\/([A-Za-z0-9_-]+)/i);
  if (schemeBookMatch?.[1]) {
    return extractWorkId(schemeBookMatch[1]);
  }

  const openLibraryMatch = trimmed.match(/openlibrary\.org\/works\/([A-Za-z0-9_-]+)/i);
  if (openLibraryMatch?.[1]) {
    return extractWorkId(openLibraryMatch[1]);
  }

  return null;
}
