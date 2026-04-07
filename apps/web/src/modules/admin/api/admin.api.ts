import { privateApiClient } from '@/shared/api';
import { apiEndpoints } from '@/shared/constants/api';

import type {
  ForceLogoutResponse,
  GetUserByIdResponse,
  GetUsersParams,
  GetUsersResponse,
  UpdateUserDto,
} from '../types/admin.types';

export const adminApi = {
  async getUsers(params: GetUsersParams): Promise<GetUsersResponse> {
    const { data } = await privateApiClient.get<GetUsersResponse>(apiEndpoints.admin.users, {
      params,
    });
    return data;
  },

  async getUserById(id: string): Promise<GetUserByIdResponse> {
    const { data } = await privateApiClient.get<GetUserByIdResponse>(
      apiEndpoints.admin.userById(id)
    );
    return data;
  },

  async updateUser(id: string, dto: UpdateUserDto): Promise<GetUserByIdResponse> {
    const { data } = await privateApiClient.patch<GetUserByIdResponse>(
      apiEndpoints.admin.updateUser(id),
      dto
    );
    return data;
  },

  async forceLogout(id: string): Promise<ForceLogoutResponse> {
    const { data } = await privateApiClient.post<ForceLogoutResponse>(
      apiEndpoints.admin.forceLogout(id)
    );
    return data;
  },
};
