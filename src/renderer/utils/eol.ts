/**
 * EOL (End of Line) utilities
 */

export type EOLType = 'LF' | 'CRLF';

/**
 * Detect EOL type from file content
 * @param content File content
 * @returns Detected EOL type
 */
export function detectEOL(content: string): EOLType {
  // Check if content contains CRLF
  if (content.includes('\r\n')) {
    return 'CRLF';
  }
  // Default to LF
  return 'LF';
}

/**
 * Convert content to use specified EOL
 * @param content File content
 * @param targetEOL Target EOL type
 * @returns Content with target EOL
 */
export function convertEOL(content: string, targetEOL: EOLType): string {
  if (targetEOL === 'CRLF') {
    // Convert LF to CRLF (avoid double conversion)
    return content.replace(/\r?\n/g, '\r\n');
  } else {
    // Convert CRLF to LF
    return content.replace(/\r\n/g, '\n');
  }
}

/**
 * Toggle EOL type
 * @param currentEOL Current EOL type
 * @returns Opposite EOL type
 */
export function toggleEOL(currentEOL: EOLType): EOLType {
  return currentEOL === 'LF' ? 'CRLF' : 'LF';
}
