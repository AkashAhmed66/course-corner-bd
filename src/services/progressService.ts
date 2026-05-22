import apiService from './api';
import { Certificate } from '@/types/certificate';

export interface ProgressData {
    enrollment: {
        id: number;
        user_id: number;
        course_id: number;
        progress: number;
        completed_at: string | null;
    };
    total_lessons: number;
    completed_lessons: number;
    progress_percentage: number;
    completed_lesson_ids: number[];
}

export interface CompleteLessonResponse {
    message: string;
    progress: unknown;
    course_progress: number;
    certificate: Certificate | null;
}

export interface UserProgress {
    course: {
        id: number;
        title: string;
        thumbnail: string;
        category?: {
            name: string;
        };
    };
    enrollment: {
        id: number;
        progress: number;
        updated_at: string;
    };
}

class ProgressService {
    /**
     * Mark a lesson as complete
     */
    async completeLesson(lessonId: number): Promise<CompleteLessonResponse> {
        const response = await apiService.post('/progress/complete-lesson', {
            lesson_id: lessonId
        });
        return response as CompleteLessonResponse;
    }

    /**
     * Get progress for a specific course
     */
    async getCourseProgress(courseId: string | number): Promise<ProgressData> {
        const response = await apiService.get(`/progress/course/${courseId}`);
        return response as unknown as ProgressData;
    }

    /**
     * Get all progress for the current user
     */
    async getAllMyProgress(): Promise<UserProgress[]> {
        const response = await apiService.get('/progress/my-progress');
        return response as unknown as UserProgress[];
    }
}

export const progressService = new ProgressService();
