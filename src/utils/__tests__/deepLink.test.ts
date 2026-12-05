import { buildBookDeepLink, parseBookWorkIdFromUrl } from '@/utils/deepLink';

describe('deepLink utilities', () => {
  describe('buildBookDeepLink', () => {
    it('builds canonical bookora:// link from a bare work ID', () => {
      expect(buildBookDeepLink('OL28695817W')).toBe('bookora://book/OL28695817W');
    });

    it('normalizes Open Library /works/ keys when building deep links', () => {
      expect(buildBookDeepLink('/works/OL17352669W')).toBe('bookora://book/OL17352669W');
    });
  });

  describe('parseBookWorkIdFromUrl', () => {
    it('parses custom scheme bookora://book/<workId> links', () => {
      expect(parseBookWorkIdFromUrl('bookora://book/OL28695817W')).toBe('OL28695817W');
    });

    it('parses Expo Go deep links containing /--/book/<workId>', () => {
      expect(
        parseBookWorkIdFromUrl('exp://192.168.1.12:8081/--/book/OL17352669W'),
      ).toBe('OL17352669W');
    });

    it('parses Open Library web work URLs', () => {
      expect(
        parseBookWorkIdFromUrl('https://openlibrary.org/works/OL45804W'),
      ).toBe('OL45804W');
    });

    it('returns null for unrelated or empty URLs', () => {
      expect(parseBookWorkIdFromUrl(null)).toBeNull();
      expect(parseBookWorkIdFromUrl('')).toBeNull();
      expect(parseBookWorkIdFromUrl('bookora://home')).toBeNull();
      expect(parseBookWorkIdFromUrl('https://example.com/about')).toBeNull();
    });
  });
});
