import {
  extractWorkId,
  formatBookDescription,
  getBookCoverUrl,
} from '@/utils/openLibrary';

describe('openLibrary utilities', () => {
  describe('extractWorkId', () => {
    it('strips leading /works/ prefix', () => {
      expect(extractWorkId('/works/OL28695817W')).toBe('OL28695817W');
    });

    it('strips works/ prefix without leading slash and .json suffix', () => {
      expect(extractWorkId('works/OL17352669W.json')).toBe('OL17352669W');
    });

    it('returns bare work ID trimmed', () => {
      expect(extractWorkId('  OL45804W  ')).toBe('OL45804W');
    });
  });

  describe('getBookCoverUrl', () => {
    it('builds medium cover URL by default', () => {
      expect(getBookCoverUrl(123456)).toBe(
        'https://covers.openlibrary.org/b/id/123456-M.jpg',
      );
    });

    it('supports large and small cover sizes', () => {
      expect(getBookCoverUrl(98765, 'L')).toBe(
        'https://covers.openlibrary.org/b/id/98765-L.jpg',
      );
      expect(getBookCoverUrl(98765, 'S')).toBe(
        'https://covers.openlibrary.org/b/id/98765-S.jpg',
      );
    });

    it('returns undefined for missing or invalid cover IDs', () => {
      expect(getBookCoverUrl(undefined)).toBeUndefined();
      expect(getBookCoverUrl(null)).toBeUndefined();
      expect(getBookCoverUrl(0)).toBeUndefined();
      expect(getBookCoverUrl(-5)).toBeUndefined();
    });
  });

  describe('formatBookDescription', () => {
    it('returns trimmed plain string descriptions', () => {
      expect(formatBookDescription('  A quiet story about creativity.  ')).toBe(
        'A quiet story about creativity.',
      );
    });

    it('extracts value from Open Library object descriptions', () => {
      expect(
        formatBookDescription({ value: '  Indigenous wisdom and scientific knowledge. ' }),
      ).toBe('Indigenous wisdom and scientific knowledge.');
    });

    it('returns undefined for empty or null descriptions', () => {
      expect(formatBookDescription(undefined)).toBeUndefined();
      expect(formatBookDescription(null)).toBeUndefined();
      expect(formatBookDescription('   ')).toBeUndefined();
      expect(formatBookDescription({ value: '' })).toBeUndefined();
    });
  });
});
