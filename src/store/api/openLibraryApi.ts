
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { extractWorkId } from '@/utils/openLibrary';

export interface BookSearchResult {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
}

export interface BookSearchResponse {
  numFound: number;
  docs: BookSearchResult[];
}

export interface BookDetails {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
  authors?: {
    author: {
      key: string;
    };
  }[];
}

export const openLibraryApi = createApi({
  reducerPath: 'openLibraryApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org/',
  }),

  endpoints: (builder) => ({
    searchBooks: builder.query<BookSearchResponse, string>({
      query: (searchTerm) =>
        `search.json?q=${encodeURIComponent(searchTerm)}&limit=20`,
    }),

    getBookDetails: builder.query<BookDetails, string>({
      query: (workId) => `works/${extractWorkId(workId)}.json`,
    }),
  }),
});

export const {
  useSearchBooksQuery,
  useGetBookDetailsQuery,
} = openLibraryApi;
