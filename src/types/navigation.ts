import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: { prefillUsername?: string } | undefined;
  Register: undefined;
  RegistrationSuccess: { firstName: string; username: string };
};

export type MainTabParamList = {
  Home: undefined;
  Search: { initialQuery?: string; initialCategory?: string } | undefined;
  Library: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  AllBooks: { initialQuery?: string } | undefined;
  Categories: undefined;
  BookDetails: {
    workId: string;
  };
  ShareBook: {
    workId: string;
    title: string;
    author: string;
    coverUrl?: string;
  };
  Settings: undefined;
};
