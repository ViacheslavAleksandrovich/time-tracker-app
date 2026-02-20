declare namespace Express {
  export interface User {
    id: string;
    email: string | null;
    name: string;
    provider?: string;
    avatarUrl: string | null;
    isActive?: boolean;
    role?: string;
    refreshToken?: string;
  }

  export interface Request {
    user?: User;
  }
}
