export type ResourceType = 'link' | 'file' | 'course';

export interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: ResourceType;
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
