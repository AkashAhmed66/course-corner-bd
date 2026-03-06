import api from './api';
import { Section, Lesson } from '@/types/course';

// Section Management (Instructor)
export const instructorSectionService = {
  // GET works on /courses/{courseId}/sections
  getAll: async (courseId: number) => {
    return api.get<Section[]>(`/courses/${courseId}/sections`);
  },

  // POST/PUT/DELETE use /sections directly (course_id in body for create)
  create: async (courseId: number, data: { title: string; order?: number }) => {
    return api.post<Section>(`/sections`, { ...data, course_id: courseId });
  },

  update: async (courseId: number, sectionId: number, data: { title?: string; order?: number }) => {
    return api.put<Section>(`/sections/${sectionId}`, data);
  },

  delete: async (courseId: number, sectionId: number) => {
    return api.delete(`/sections/${sectionId}`);
  },
};


// Lesson Management (Instructor)
// GET works on /sections/{sectionId}/lessons
// POST/PUT/DELETE use /lessons directly
export const instructorLessonService = {
  getAll: async (sectionId: number) => {
    return api.get<Lesson[]>(`/sections/${sectionId}/lessons`);
  },

  create: async (
    sectionId: number,
    data: { title: string; type: string; duration: number; content?: string; video_url?: string; order?: number; is_preview?: boolean }
  ) => {
    return api.post<Lesson>(`/lessons`, { ...data, section_id: sectionId });
  },

  update: async (
    sectionId: number,
    lessonId: number,
    data: { title?: string; type?: string; duration?: number; content?: string; video_url?: string; order?: number; is_preview?: boolean }
  ) => {
    return api.put<Lesson>(`/lessons/${lessonId}`, data);
  },

  delete: async (sectionId: number, lessonId: number) => {
    return api.delete(`/lessons/${lessonId}`);
  },
};
// Course Management (Instructor)
export const instructorCourseService = {
  getMyCourses: async () => {
    return api.get<any>(`/my-courses`);
  },
  create: async (data: any) => {
    return api.post<any>(`/courses`, data);
  },
  submitForApproval: async (courseId: number) => {
    return api.post<any>(`/courses/${courseId}/submit`);
  },
  update: async (courseId: number, data: any) => {
    return api.put<any>(`/courses/${courseId}`, data);
  },
  delete: async (courseId: number) => {
    return api.delete(`/courses/${courseId}`);
  }
};
