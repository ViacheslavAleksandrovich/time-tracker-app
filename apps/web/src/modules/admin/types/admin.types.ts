export type AdminUserRole = 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ACCOUNTANT' | 'ADMIN';
export type AdminUserStatus = 'ACTIVE' | 'INACTIVE';
export type AdminUserWorkFormat = 'FULL_TIME' | 'PART_TIME';
export type AdminAuthProvider = 'GOOGLE' | 'GITHUB';

export type AdminUserSortField =
  | 'isActive'
  | 'realName'
  | 'email'
  | 'role'
  | 'status'
  | 'workFormat'
  | 'createdAt';

export type SortOrder = 'asc' | 'desc';

export interface AdminUser {
  id: string;
  email: string | null;
  realName: string | null;
  username: string | null;
  discordId: string | null;
  avatarUrl: string | null;
  authProvider: AdminAuthProvider | null;
  providerId: string | null;
  role: AdminUserRole;
  isActive: boolean;
  hasRefreshToken: boolean;
  status: AdminUserStatus;
  createdAt: string;
  updatedAt: string;
  workFormat: AdminUserWorkFormat;
}

export interface GetUsersParams {
  search?: string;
  name?: string;
  username?: string;
  discordId?: string;
  email?: string;
  role?: AdminUserRole;
  status?: AdminUserStatus;
  workFormat?: AdminUserWorkFormat;
  isActive?: boolean;
  authProvider?: AdminAuthProvider;
  sortBy?: AdminUserSortField;
  sortOrder?: SortOrder;
  page?: number;
  pageSize?: number;
}

export interface GetUsersResponse {
  success: boolean;
  data: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UpdateUserDto {
  realName?: string;
  username?: string;
  discordId?: string;
  role?: AdminUserRole;
  isActive?: boolean;
  status?: AdminUserStatus;
  workFormat?: AdminUserWorkFormat;
}

export interface GetUserByIdResponse {
  success: boolean;
  data: AdminUser;
}

export interface ForceLogoutResponse {
  success: boolean;
  message: string;
}
