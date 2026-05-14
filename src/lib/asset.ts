const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const STORAGE_BASE_URL = import.meta.env.VITE_STORAGE_BASE_URL || API_BASE_URL.replace(/\/api\/?$/, '');

const getApiOrigin = () => API_BASE_URL.replace(/\/api\/?$/, '');

export const resolveAssetUrl = (src?: string | null) => {
  if (!src) return undefined;

  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }

  return `${STORAGE_BASE_URL}/storage/${src}`;
};