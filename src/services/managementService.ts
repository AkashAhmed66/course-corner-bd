import api from './api';
import { DataTableResponse, User, RoleData, PermissionData } from '@/types/dataTable';

// User Management
export const userService = {
  getAll: async (page = 1, perPage = 10) => {
    return api.getPaginated<DataTableResponse<User>>(`/users?page=${page}&per_page=${perPage}`);
  },

  getById: async (id: number) => {
    return api.get<User>(`/users/${id}`);
  },

  create: async (data: Partial<User>) => {
    return api.post<User>('/users', data);
  },

  update: async (id: number, data: Partial<User>) => {
    return api.put<User>(`/users/${id}`, data);
  },

  delete: async (id: number) => {
    return api.delete(`/users/${id}`);
  },
};

// Role Management
export const roleService = {
  getAll: async (page = 1, perPage = 10) => {
    return api.getPaginated<DataTableResponse<RoleData>>(`/roles?page=${page}&per_page=${perPage}`);
  },

  getById: async (id: number) => {
    return api.get<RoleData>(`/roles/${id}`);
  },

  create: async (data: Partial<RoleData>) => {
    return api.post<RoleData>('/roles', data);
  },

  update: async (id: number, data: Partial<RoleData>) => {
    return api.put<RoleData>(`/roles/${id}`, data);
  },

  delete: async (id: number) => {
    return api.delete(`/roles/${id}`);
  },
};

// Permission Management
export const permissionService = {
  getAll: async (page = 1, perPage = 10) => {
    return api.getPaginated<DataTableResponse<PermissionData>>(`/permissions?page=${page}&per_page=${perPage}`);
  },

  getById: async (id: number) => {
    return api.get<PermissionData>(`/permissions/${id}`);
  },

  create: async (data: Partial<PermissionData>) => {
    return api.post<PermissionData>('/permissions', data);
  },

  update: async (id: number, data: Partial<PermissionData>) => {
    return api.put<PermissionData>(`/permissions/${id}`, data);
  },

  delete: async (id: number) => {
    return api.delete(`/permissions/${id}`);
  },
};
