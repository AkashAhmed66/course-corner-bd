import api from './api';
import { Section, Lesson } from '@/types/course';
import { Course } from '@/types/course';
import { PaginationInfo } from '@/types/dataTable';

export interface MyCoursesResponse {
  data: Course[];
  pagination: PaginationInfo;
}

export interface CourseAnalyticsUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
}

export interface CourseAnalyticsEnrollment {
  enrollment_id: number;
  enrolled_at: string;
  progress: number;
  completed_at: string | null;
  user: CourseAnalyticsUser;
}

export interface CourseAnalyticsReview {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  user: CourseAnalyticsUser;
}

export interface CourseAnalyticsResponse {
  course: any;
  analytics: {
    total_sales: number;
    total_revenue: number;
    average_rating: number;
    total_reviews: number;
    completed_enrollments: number;
    in_progress_enrollments: number;
    average_progress: number;
  };
  enrolled_users: CourseAnalyticsEnrollment[];
  reviews: CourseAnalyticsReview[];
}

type LessonFormData = {
  title: string;
  type: string;
  resource_type?: string;
  duration: number;
  content?: string;
  video_url?: string;
  order?: number;
  is_preview?: boolean;
  video_file?: File | null;
  pdf_file?: File | null;
  attachment_file?: File | null;
  pptx_file?: File | null;
  quiz_questions?: unknown;
};

const appendLessonFormData = (data: LessonFormData, sectionId?: number) => {
  const formData = new FormData();

  if (sectionId !== undefined) {
    formData.append('section_id', String(sectionId));
  }

  formData.append('title', data.title);
  formData.append('type', data.type);
  formData.append('duration', String(data.duration));

  if (data.resource_type !== undefined) {
    formData.append('resource_type', data.resource_type);
  }

  if (data.content !== undefined) {
    formData.append('content', data.content);
  }

  if (data.video_url !== undefined) {
    formData.append('video_url', data.video_url);
  }

  if (data.order !== undefined) {
    formData.append('order', String(data.order));
  }

  if (data.is_preview !== undefined) {
    formData.append('is_preview', data.is_preview ? '1' : '0');
  }

  if (data.video_file) {
    formData.append('video_file', data.video_file);
  }

  if (data.pdf_file) {
    formData.append('pdf_file', data.pdf_file);
  }

  if (data.attachment_file) {
    formData.append('attachment_file', data.attachment_file);
  }

  if (data.pptx_file) {
    formData.append('pptx_file', data.pptx_file);
  }

  if (data.quiz_questions !== undefined) {
    formData.append('quiz_questions', JSON.stringify(data.quiz_questions));
  }

  return formData;
};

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
    data: LessonFormData
  ) => {
    return api.post<Lesson>(`/lessons`, appendLessonFormData(data, sectionId));
  },

  update: async (
    sectionId: number,
    lessonId: number,
    data: LessonFormData
  ) => {
    const formData = appendLessonFormData(data);
    formData.append('_method', 'PUT');

    return api.post<Lesson>(`/lessons/${lessonId}`, formData);
  },

  delete: async (sectionId: number, lessonId: number) => {
    return api.delete(`/lessons/${lessonId}`);
  },
};

type InstructorCourseFormData = {
  category_id: string | number;
  title: string;
  description: string;
  what_you_will_learn?: string;
  requirements?: string;
  price: string | number;
  level: 'beginner' | 'intermediate' | 'advanced';
  preview_video?: string;
  thumbnail?: File | null;
};

const appendCourseFormData = (data: InstructorCourseFormData) => {
  const formData = new FormData();
  formData.append('category_id', String(data.category_id));
  formData.append('title', data.title);
  formData.append('description', data.description);
  formData.append('price', String(data.price));
  formData.append('level', data.level);

  if (data.what_you_will_learn !== undefined) {
    formData.append('what_you_will_learn', data.what_you_will_learn);
  }

  if (data.requirements !== undefined) {
    formData.append('requirements', data.requirements);
  }

  if (data.preview_video !== undefined) {
    formData.append('preview_video', data.preview_video);
  }

  if (data.thumbnail) {
    formData.append('thumbnail', data.thumbnail);
  }

  return formData;
};

// Course Management (Instructor)
export const instructorCourseService = {
  getMyCourses: async (page = 1, perPage = 10) => {
    return api.get<MyCoursesResponse>(`/my-courses?page=${page}&per_page=${perPage}`);
  },
  getCourseAnalytics: async (courseId: number) => {
    return api.get<CourseAnalyticsResponse>(`/admin/courses/${courseId}/analytics`);
  },
  adminEnrollUser: async (payload: { user_id: number; course_id: number }) => {
    return api.post<any>(`/admin/enroll`, payload);
  },
  create: async (data: InstructorCourseFormData) => {
    return api.post<any>(`/courses`, appendCourseFormData(data));
  },
  submitForApproval: async (courseId: number) => {
    return api.post<any>(`/courses/${courseId}/submit`);
  },
  update: async (courseId: number, data: InstructorCourseFormData) => {
    const formData = appendCourseFormData(data);
    formData.append('_method', 'PUT');

    return api.post<any>(`/courses/${courseId}`, formData);
  },
  delete: async (courseId: number) => {
    return api.delete(`/courses/${courseId}`);
  }
};
