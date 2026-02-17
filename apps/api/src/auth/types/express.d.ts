declare namespace Express {
  export interface User {
    id: string;
    email: string | null;
    name: string;
    provider?: string;
    avatarUrl: string | null;
  }

  export interface Request {
    user?: User;
  }
}
