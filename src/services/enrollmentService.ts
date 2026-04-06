import api from './api';
import { Enrollment } from '@/types/course';

export const enrollmentService = {
    // POST /enroll
    enroll: async (courseId: number) => {
        return api.post('/enroll', { course_id: courseId });
    },

    // GET /my-enrollments
    getMyEnrollments: async () => {
        const response = await api.get<any>('/my-enrollments');
        if (Array.isArray(response)) {
            return response as Enrollment[];
        }
        return (response?.data || []) as Enrollment[];
    },

    // GET /enrollments/{courseId}
    getEnrollmentDetails: async (courseId: number) => {
        return api.get<Enrollment>(`/enrollments/${courseId}`);
    }
};
