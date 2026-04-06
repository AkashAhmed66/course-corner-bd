import { apiService } from './index';
import { Course } from '@/types/course';

class FavoriteService {
  async getFavorites(): Promise<Course[]> {
    return await apiService.get<Course[]>('/favorites');
  }

  async addToFavorites(courseId: number): Promise<{ message: string; is_favorited: boolean }> {
    return await apiService.post<{ message: string; is_favorited: boolean }>(`/favorites/${courseId}`);
  }

  async removeFromFavorites(courseId: number): Promise<{ message: string; is_favorited: boolean }> {
    return await apiService.delete<{ message: string; is_favorited: boolean }>(`/favorites/${courseId}`);
  }
}

export const favoriteService = new FavoriteService();
