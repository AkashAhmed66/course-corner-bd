import api from './api';
import { Category } from '@/types/course';

export interface CategoryListResponse {
  current_page: number;
  data: Array<Category & { courses_count?: number }>;
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: { url: string | null; label: string; active: boolean }[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface CategoryPayload {
  name: string;
  description?: string;
  is_active?: boolean;
}

export const categoryService = {
  getAll: async (page = 1, perPage = 10) => {
    return api.getPaginated<CategoryListResponse>(`/categories?page=${page}&per_page=${perPage}`);
  },

  create: async (data: CategoryPayload) => {
    return api.post<Category>('/categories', data);
  },

  update: async (id: number, data: CategoryPayload) => {
    return api.put<Category>(`/categories/${id}`, data);
  },

  delete: async (id: number) => {
    return api.delete(`/categories/${id}`);
  },
};