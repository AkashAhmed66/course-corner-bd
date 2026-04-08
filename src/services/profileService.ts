import { apiService } from '@/services';

export type ProfileUpdatePayload = {
  name?: string;
  phone?: string;
  bio?: string;
  facebook_url?: string;
  twitter_url?: string;
  linkedin_url?: string;
  github_url?: string;
  public_profile_enabled?: boolean;
  show_certificates_public?: boolean;
  show_enrollments_public?: boolean;
  show_courses_public?: boolean;
  show_social_links_public?: boolean;
  show_cv_public?: boolean;
  avatar?: File | null;
  cv_file?: File | null;
};

export type PublicProfileCourse = {
  id: number;
  title: string;
  slug: string;
  thumbnail: string | null;
  category?: { id: number; name: string } | null;
  total_students: number;
  price: string;
  level: string;
};

export type PublicProfileCertificate = {
  id: number;
  certificate_number: string;
  issued_at: string;
  course?: { id: number; title: string; slug: string; thumbnail: string | null } | null;
};

export type PublicProfileEnrollment = {
  id: number;
  enrolled_at: string;
  completed_at: string | null;
  progress: number;
  course?: { id: number; title: string; slug: string; thumbnail: string | null } | null;
};

export type PublicProfile = {
  id: number;
  name: string;
  email: string;
  created_at?: string;
  phone?: string | null;
  bio?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  cv_file_path?: string | null;
  cv_file_url?: string | null;
  facebook_url?: string | null;
  twitter_url?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  roles?: string[];
  public_profile_enabled: boolean;
  show_certificates_public: boolean;
  show_enrollments_public: boolean;
  show_courses_public: boolean;
  show_social_links_public: boolean;
  show_cv_public: boolean;
  published_courses: PublicProfileCourse[];
  certificates: PublicProfileCertificate[];
  enrollments: PublicProfileEnrollment[];
  stats: {
    published_courses: number;
    certificates: number;
    enrollments: number;
  };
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

      if (key === 'cv_file' && value instanceof File) {
        formData.append('cv_file', value);
        return;
      }

      if (typeof value === 'boolean') {
        formData.append(key, value ? '1' : '0');
        return;
      }

      formData.append(key, String(value));
    });

    return apiService.post('/profile', formData);
  }

  async getPublicProfile(userId: string | number): Promise<PublicProfile> {
    return apiService.get<PublicProfile>(`/public-profiles/${userId}`);
  }
}

export const profileService = new ProfileService();
