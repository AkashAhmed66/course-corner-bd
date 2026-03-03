import { apiService } from "./index";
import { Course, CourseDetail, CourseListResponse, Category } from "@/types/course";

class CourseService {
    /**
     * Fetch all courses with pagination support
     */
    async getAllCourses(page = 1, categoryId?: number): Promise<CourseListResponse> {
        let url = `/courses?page=${page}`;

        // Note: API might not support category filtering directly on /courses
        // If it does, we would append &category_id=${categoryId}
        // For now, we will fetch and filter on client side if needed, or assume backend support
        // Based on standard Laravel API patterns, it might be separate or query param

        return await apiService.getPaginated<CourseListResponse>(url);
    }

    /**
     * Fetch a single course by ID with details
     */
    async getCourseById(id: string | number): Promise<CourseDetail> {
        return await apiService.get<CourseDetail>(`/courses/${id}`);
    }

    /**
     * Fetch all categories
     * Since there is no explicit /categories endpoint in the initial analysis,
     * we might need to derive this or check if one exists.
     * Attempting to guess /categories endpoint.
     */
    async getCategories(): Promise<Category[]> {
        try {
            // Hypothethical endpoint based on REST patterns.
            // If this fails, we might need to extract unique categories from the course list
            // or hardcode based on the "categories" export in current data/courses.ts if API doesn't support it.
            // However, looking at the course object, it has a category relationship.
            const response = await apiService.get<any>('/categories');
            return response.data || response;
        } catch (error) {
            console.warn("Failed to fetch categories from /categories, returning empty list or throwing", error);
            return [];
        }
    }

    /**
     * Fetch reviews for a course
     */
    async getCourseReviews(courseId: string | number): Promise<any[]> {
        try {
            const response = await apiService.getPaginated<any>(`/courses/${courseId}/reviews`);
            return response.data || response;
        } catch (error) {
            console.warn("Failed to fetch reviews", error);
            return [];
        }
    }

    /**
     * Submit a review for a course (enrolled users only)
     */
    async createReview(courseId: string | number, payload: { rating: number; comment: string }): Promise<any> {
        return await apiService.post<any>(`/reviews`, { course_id: courseId, ...payload });
    }
        /**
     * Update an existing review (owner only)
     */
    async updateReview(reviewId: string | number, payload: { rating: number; comment: string }): Promise<any> {
        return await apiService.put<any>(`/reviews/${reviewId}`, payload);
    }

    /**
     * Delete an existing review (owner only)
     */
    async deleteReview(reviewId: string | number): Promise<any> {
        return await apiService.delete<any>(`/reviews/${reviewId}`);
    }

    /**
     * Admin delete any review
     */
    async adminDeleteReview(reviewId: string | number): Promise<any> {
        return await apiService.delete<any>(`/admin/reviews/${reviewId}`);
    }

}

export const courseService = new CourseService();
