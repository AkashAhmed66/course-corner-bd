import { apiService } from './index';
import { Certificate, CertificateVerificationResult } from '@/types/certificate';

class CertificateService {
  async getMyCertificates(): Promise<Certificate[]> {
    const response = await apiService.get<{ data?: Certificate[] } | Certificate[]>('/certificates');
    return Array.isArray(response) ? response : (response?.data || []);
  }

  /**
   * Publicly verify a certificate by its number (no authentication required).
   * Used by both the QR-code landing page and the manual lookup form.
   */
  async verifyCertificate(certificateNumber: string): Promise<CertificateVerificationResult> {
    const trimmed = certificateNumber.trim();
    if (!trimmed) {
      return { valid: false, message: 'Please enter a certificate number.' };
    }

    try {
      return await apiService.get<CertificateVerificationResult>(
        `/certificates/verify/${encodeURIComponent(trimmed)}`
      );
    } catch (error) {
      return {
        valid: false,
        message: (error as { message?: string })?.message || 'No certificate was found with this number.',
      };
    }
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

  /**
   * Public inline-PDF URL for a verified certificate (no auth required).
   * Used by the embedded preview on the verification page.
   */
  getVerifyPdfUrl(certificateNumber: string): string {
    const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    return `${base}/certificates/verify/${encodeURIComponent(certificateNumber)}/pdf`;
  }

  /**
   * Download a verified certificate's PDF (public — no auth header needed).
   */
  async downloadVerifiedCertificate(certificateNumber: string, fileName?: string): Promise<void> {
    const response = await fetch(this.getVerifyPdfUrl(certificateNumber));
    if (!response.ok) {
      throw new Error('Failed to download certificate.');
    }
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName || `certificate-${certificateNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(objectUrl);
  }

  async getCertificateBlob(courseId: string | number): Promise<Blob> {
    const token = apiService.getToken();
    if (!token) {
      throw new Error('You are not logged in.');
    }

    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/certificates/${courseId}/preview`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to load certificate preview.');
    }

    const contentType = response.headers.get('content-type') || 'application/pdf';
    const buffer = await response.arrayBuffer();
    return new Blob([buffer], { type: contentType });
  }

  async downloadCertificate(courseId: string | number, fileName?: string): Promise<void> {
    const token = apiService.getToken();
    if (!token) {
      throw new Error('You are not logged in.');
    }

    const url = await this.getDownloadUrl(courseId);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to download certificate.');
    }

    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName || `certificate-${courseId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(objectUrl);
  }
}

export const certificateService = new CertificateService();