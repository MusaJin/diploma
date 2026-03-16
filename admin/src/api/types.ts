export interface User {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
  createdAt: string;
}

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

export interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: 'link' | 'file' | 'course';
  urlOrPath: string;
  category: string | null;
  createdAt: string;
}

export interface ResourceListResponse {
  items: Resource[];
  total: number;
  page: number;
  limit: number;
}
