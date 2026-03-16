import { api } from '../../../shared/lib/api/client';
import type { News, NewsListResponse } from '../model/types';

export const newsApi = {
  getList: (params?: { page?: number; limit?: number }) =>
    api.get<NewsListResponse>('/news', { params }).then((r) => r.data),

  getById: (id: number) =>
    api.get<News>(`/news/${id}`).then((r) => r.data),
};
