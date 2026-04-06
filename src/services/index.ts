// Single unified API service for all requests
export { default as apiService } from "./api";
export type { ApiResponse, ApiError } from "./api";
export { progressService } from "./progressService";
export type { ProgressData, UserProgress } from "./progressService";
export { certificateService } from "./certificateService";
