import apiService from "./api";

export interface InstructorApplication {
    id: number;
    name: string;
    email: string;
    phone?: string;
    expertise: string;
    bio?: string;
    cv_file_url?: string;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
}

export interface SubmitApplicationPayload {
    name: string;
    email: string;
    phone?: string;
    expertise: string;
    bio?: string;
    cv_file?: File;
}

class InstructorApplicationService {
    /**
     * Submit a new instructor application (with CV file upload)
     */
    async submitApplication(payload: SubmitApplicationPayload): Promise<void> {
        const formData = new FormData();
        formData.append('name', payload.name);
        formData.append('email', payload.email);
        if (payload.phone) formData.append('phone', payload.phone);
        formData.append('expertise', payload.expertise);
        if (payload.bio) formData.append('bio', payload.bio);
        if (payload.cv_file) formData.append('cv_file', payload.cv_file);

        await apiService.post('/instructor-applications', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    }

    /**
     * Get all instructor applications (admin only)
     */
    async getAllApplications(): Promise<InstructorApplication[]> {
        const response = await apiService.get<any>('/instructor-applications');
        return response.data || response;
    }

    /**
     * Update application status (admin only)
     */
    async updateStatus(id: number, status: 'approved' | 'rejected'): Promise<void> {
        await apiService.patch(`/instructor-applications/${id}`, { status });
    }
}

export const instructorApplicationService = new InstructorApplicationService();
