export interface News {
  id: number;
  title: string;
  date: string;
  text: string | null;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NewsListResponse {
  items: News[];
  total: number;
  page: number;
  limit: number;
}
