/**
 * Formatting utility functions
 */

/**
 * Format file size in bytes to human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Parse error messages and provide user-friendly descriptions
 */
export function parseError(error: unknown): string {
  if (typeof error === 'string') return error;

  if (error instanceof Error) {
    // Parse common D365 errors
    if (error.message.includes('Maximum file size')) {
      return 'File size exceeds limit';
    }
    if (error.message.includes('permission') || error.message.includes('privilege')) {
      return 'Permission denied';
    }
    if (error.message.includes('network') || error.message.includes('timeout')) {
      return 'Network error';
    }
    return error.message;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return 'Upload failed';
}
