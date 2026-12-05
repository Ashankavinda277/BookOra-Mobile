export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface RegisteredLocalAccount {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}
