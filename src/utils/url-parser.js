/**
 * URL parsing and validation utilities for Memorix URLs
 */

// Regex pattern: https://{domain}/.*?/{description uuid}/media/{media uuid}
const MEMORIX_URL_PATTERN = /^https:\/\/([^/]+)\/.*?\/([0-9a-f-]+)\/media\/([0-9a-f-]+)/i;

/**
 * Parse a Memorix URL and extract components
 * @param {string} url - Memorix URL to parse
 * @returns {{domain: string, descriptionUuid: string, mediaUuid: string, originalUrl: string}|null}
 */
export function parseMemorixUrl(url) {
  const trimmedUrl = url.trim();
  const match = trimmedUrl.match(MEMORIX_URL_PATTERN);

  if (!match) {
    return null;
  }

  return {
    domain: match[1],
    descriptionUuid: match[2],
    mediaUuid: match[3],
    originalUrl: trimmedUrl,
  };
}

/**
 * Validate if a URL matches the Memorix pattern
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid Memorix URL
 */
export function validateUrl(url) {
  return MEMORIX_URL_PATTERN.test(url.trim());
}

/**
 * Parse multiple URLs from text input (one per line)
 * @param {string} text - Text containing URLs
 * @returns {Array<string>} Array of trimmed, non-empty URLs
 */
export function parseUrlsFromText(text) {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);
}

/**
 * Deduplicate URLs based on the full URL string
 * @param {Array<string>} urls - Array of URLs
 * @returns {Array<string>} Deduplicated array of URLs
 */
export function deduplicateUrls(urls) {
  return [...new Set(urls)];
}

/**
 * Validate and parse multiple URLs, returning both valid and invalid
 * @param {Array<string>} urls - Array of URLs to validate
 * @returns {{valid: Array<Object>, invalid: Array<string>}}
 */
export function validateAndParseUrls(urls) {
  const valid = [];
  const invalid = [];

  for (const url of urls) {
    const parsed = parseMemorixUrl(url);
    if (parsed) {
      valid.push(parsed);
    } else {
      invalid.push(url);
    }
  }

  return { valid, invalid };
}
