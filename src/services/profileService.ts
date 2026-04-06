import { apiService } from '@/services';

export type ProfileUpdatePayload = {
  name?: string;
  phone?: string;
  bio?: string;
  facebook_url?: string;
  twitter_url?: string;
  linkedin_url?: string;
  github_url?: string;
  avatar?: File | null;
};

class ProfileService {
  async updateProfile(payload: ProfileUpdatePayload): Promise<any> {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (key === 'avatar' && value instanceof File) {
        formData.append('avatar', value);
        return;
      }

      formData.append(key, String(value));
    });

    return apiService.post('/profile', formData);
  }
}

export const profileService = new ProfileService();
