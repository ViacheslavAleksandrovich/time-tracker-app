export const ADMIN_ERRORS = {
  USER_NOT_FOUND: 'User not found',
  CANNOT_DEACTIVATE_SELF: 'You cannot deactivate your own account',
  CANNOT_REMOVE_OWN_ADMIN_ROLE: 'You cannot remove your own admin role',
} as const;

export const ADMIN_SEARCH_MAX_LENGTH = 100;

export const USER_TABLE_SELECT = {
  id: true,
  email: true,
  realName: true,
  username: true,
  discordId: true,
  avatarUrl: true,
  authProvider: true,
  providerId: true,
  role: true,
  isActive: true,
  refreshToken: true, // mapped to hasRefreshToken boolean in service — hash is never sent to client
  status: true,
  createdAt: true,
  updatedAt: true,
  workFormat: true,
} as const;
