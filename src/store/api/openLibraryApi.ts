import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { extractWorkId } from '@/utils/openLibrary';

export interface BookSearchResult {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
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

export const openLibraryApi = createApi({
  reducerPath: 'openLibraryApi',

  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org/',
  }),

  endpoints: (builder) => ({
    searchBooks: builder.query<BookSearchResponse, string>({
      query: (searchTerm) =>
        `search.json?q=${encodeURIComponent(searchTerm)}&limit=20&fields=key,title,author_name,cover_i,first_publish_year,subject`,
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
  useGetBookDetailsQuery,
  useGetAuthorDetailsQuery,
} = openLibraryApi;
