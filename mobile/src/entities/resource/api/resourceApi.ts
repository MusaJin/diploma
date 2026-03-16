import { api } from '../../../shared/lib/api/client';
import type { Resource, ResourceListResponse } from '../model/types';

export const resourceApi = {
  getList: (params?: { page?: number; limit?: number }) =>
    api.get<ResourceListResponse>('/resources', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Resource>(`/resources/${id}`).then((r) => r.data),
};
