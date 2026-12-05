import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { extractWorkId } from '@/utils/openLibrary';

export interface BookSearchResult {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  edition_count?: number;
  subject?: string[];
}

export interface BookSearchResponse {
  numFound: number;
  docs: BookSearchResult[];
}

export interface BookDetails {
  key: string;
  title: string;
  subtitle?: string;
  description?: string | { value: string };
  first_publish_date?: string;
  covers?: number[];
  subjects?: string[];
  authors?: {
    author: {
      key: string;
    };
  }[];
}

export interface AuthorDetails {
  key: string;
  name: string;
}

const BOOKORA_USER_AGENT =
  'Bookora/1.0 (IN3210 Mobile Discovery App; contact: bandaralamak.23@uom.lk)';

export const openLibraryApi = createApi({
  reducerPath: 'openLibraryApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org/',
    prepareHeaders: (headers) => {
      headers.set('User-Agent', BOOKORA_USER_AGENT);
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),

  keepUnusedDataFor: 300,

  endpoints: (builder) => ({
    searchBooks: builder.query<BookSearchResponse, string>({
      query: (searchTerm) =>
        `search.json?q=${encodeURIComponent(searchTerm)}&fields=key,title,author_name,cover_i,first_publish_year,edition_count,subject&limit=20`,
    }),

    browseAllBooks: builder.query<BookSearchResponse, string | void>({
      query: (searchTerm) => {
        const q =
          searchTerm && searchTerm.trim().length > 0
            ? searchTerm.trim()
            : 'fiction OR nonfiction OR science OR biography OR history OR creativity';
        return `search.json?q=${encodeURIComponent(q)}&fields=key,title,author_name,cover_i,first_publish_year,edition_count,subject&limit=40`;
      },
    }),

    getBookDetails: builder.query<BookDetails, string>({
      query: (workId) => `works/${extractWorkId(workId)}.json`,
    }),

    getAuthorDetails: builder.query<AuthorDetails, string>({
      query: (authorKey) => `${authorKey.replace(/^\//, '').replace(/\.json$/, '')}.json`,
    }),
  }),
});

export const {
  useSearchBooksQuery,
  useBrowseAllBooksQuery,
  useGetBookDetailsQuery,
  useGetAuthorDetailsQuery,
} = openLibraryApi;
