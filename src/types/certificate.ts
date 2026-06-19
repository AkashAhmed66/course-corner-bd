import { Course } from '@/types/course';

export interface CertificateUser {
  id: number;
  name: string;
  email: string;
}

export interface Certificate {
  id: number;
  user_id: number;
  course_id: number;
  certificate_number: string;
  issued_at: string | null;
  pdf_path: string | null;
  pdf_url: string | null;
  download_url: string | null;
  verification_url?: string | null;
  user: CertificateUser;
  course: Pick<Course, 'id' | 'title' | 'slug'> & {
    instructor?: {
      id?: number;
      name?: string;
    } | null;
  };
}

export interface CertificateVerificationData {
  certificate_number: string;
  recipient_name: string;
  course_title: string;
  instructor_name?: string | null;
  issued_at: string | null;
  verification_url?: string | null;
  has_pdf?: boolean;
}

export interface CertificateVerificationResult {
  valid: boolean;
  message?: string;
  data?: CertificateVerificationData;
}