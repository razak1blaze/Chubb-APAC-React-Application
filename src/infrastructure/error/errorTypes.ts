// Shared error type definitions used across error handling layers
export interface AppError {
  message: string;
  status?: number;
  originalError?: unknown;
}
