/**
 * Validation utility functions
 */

/**
 * Validate if file list is not empty
 */
export function validateFileList(files: FileList | null): boolean {
  return files !== null && files.length > 0;
}

/**
 * Validate file size
 */
export function validateFileSize(file: File, maxSizeInMB: number = 32): boolean {
  const maxBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxBytes;
}
