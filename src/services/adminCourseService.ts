import api from './api';
import { Course } from '@/types/course';

export const adminCourseService = {
    // GET /courses/pending
    getPendingCourses: async () => {
        return api.get<Course[]>('/courses?status=pending');
    },

    // POST /courses/{id}/approve
    approveCourse: async (courseId: number) => {
        return api.post(`/courses/${courseId}/approve`);
    },

    // POST /courses/{id}/reject
    rejectCourse: async (courseId: number) => {
        return api.post(`/courses/${courseId}/reject`);
    }
};