/**
 * File utility functions for handling file operations
 */

/**
 * Convert a file to base64 string
 */
export function toBase64String(
  file: File,
  successFn: (file: File, body: string) => void
): void {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => successFn(file, reader.result as string);
}

/**
 * Get DOM element by ID
 */
export function getElementById(id: string): HTMLElement | null {
  return document.getElementById(id);
}
