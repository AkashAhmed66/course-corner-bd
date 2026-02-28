import api from './api';
import { Enrollment } from '@/types/course';

export const enrollmentService = {
    // POST /enroll
    enroll: async (courseId: number) => {
        return api.post('/enroll', { course_id: courseId });
    },

    // GET /my-enrollments
    getMyEnrollments: async () => {
        return api.get<Enrollment[]>('/my-enrollments');
    },

    // GET /enrollments/{courseId}
    getEnrollmentDetails: async (courseId: number) => {
        return api.get<Enrollment>(`/enrollments/${courseId}`);
    }
};
