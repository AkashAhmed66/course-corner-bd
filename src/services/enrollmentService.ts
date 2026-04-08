import api from './api';
import { Enrollment } from '@/types/course';

export type EnrollmentRequestStatus = 'pending' | 'approved' | 'rejected';

export interface EnrollmentRequest {
    id: number;
    user_id: number;
    course_id: number;
    requested_email: string;
    country_code: string;
    contact_number: string;
    status: EnrollmentRequestStatus;
    admin_note?: string | null;
    reviewed_by?: number | null;
    reviewed_at?: string | null;
    created_at: string;
    updated_at: string;
    user?: { id: number; name: string; email: string };
    course?: { id: number; title: string };
    reviewer?: { id: number; name: string };
}

interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number | null;
    to: number | null;
}

export const enrollmentService = {
    // POST /enroll-requests
    enroll: async (payload: {
        course_id: number;
        requested_email: string;
        country_code: string;
        contact_number: string;
    }) => {
        return api.post('/enroll-requests', payload);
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
    },

    // GET /enroll-requests/my
    getMyEnrollmentRequests: async (page = 1, perPage = 10) => {
        return api.getPaginated<PaginatedResponse<EnrollmentRequest>>(
            `/enroll-requests/my?page=${page}&per_page=${perPage}`
        );
    },

    // GET /admin/enroll-requests
    getAdminEnrollmentRequests: async (params?: {
        page?: number;
        per_page?: number;
        status?: EnrollmentRequestStatus | 'all';
        search?: string;
    }) => {
        const query = new URLSearchParams();

        if (params?.page) query.append('page', String(params.page));
        if (params?.per_page) query.append('per_page', String(params.per_page));
        if (params?.status && params.status !== 'all') query.append('status', params.status);
        if (params?.search) query.append('search', params.search);

        return api.getPaginated<PaginatedResponse<EnrollmentRequest>>(`/admin/enroll-requests?${query.toString()}`);
    },

    // PATCH /admin/enroll-requests/{id}
    reviewEnrollmentRequest: async (
        requestId: number,
        payload: { action: 'approve' | 'reject'; admin_note?: string }
    ) => {
        return api.patch(`/admin/enroll-requests/${requestId}`, payload);
    },
};
