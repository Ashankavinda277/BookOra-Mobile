export type CoverSize = 'S' | 'M' | 'L';

/**
 * Normalizes an Open Library work key (e.g. "/works/OL45804W" or "OL45804W")
 * to a bare work ID ("OL45804W").
 */
export function extractWorkId(key: string): string {
  return key.replace(/^\/?works\//i, '').replace(/\.json$/i, '').trim();
}

/**
 * Builds an Open Library cover URL from a numeric cover ID.
 */
export function getBookCoverUrl(coverId?: number | null, size: CoverSize = 'M'): string | undefined {
  if (!coverId || coverId <= 0) {
    return undefined;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

/**
 * Extracts a plain string from Open Library's description field,
 * which may be either a string or `{ value: string }`.
 */
export function formatBookDescription(description?: string | { value: string } | null): string | undefined {
  if (!description) {
    return undefined;
  }
  const text = typeof description === 'string' ? description : description.value;
  const trimmed = text?.trim();
  return trimmed ? trimmed : undefined;
}
