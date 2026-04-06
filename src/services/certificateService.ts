import { apiService } from './index';
import { Certificate } from '@/types/certificate';

class CertificateService {
  async getMyCertificates(): Promise<Certificate[]> {
    const response = await apiService.get<{ data?: Certificate[] } | Certificate[]>('/certificates');
    return Array.isArray(response) ? response : (response?.data || []);
  }

  async getCertificateByCourseId(courseId: string | number): Promise<Certificate | null> {
    try {
      const response = await apiService.get<{ data?: Certificate } | Certificate>(`/certificates/${courseId}`);
      return (response as any)?.data || (response as Certificate);
    } catch {
      return null;
    }
  }

  async getDownloadUrl(courseId: string | number): Promise<string> {
    return `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/certificates/${courseId}/download`;
  }
}

export const certificateService = new CertificateService();