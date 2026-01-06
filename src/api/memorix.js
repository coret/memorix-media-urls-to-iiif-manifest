/**
 * Memorix API integration
 */

import { MEMORIX_API_BASE } from '../utils/config.js';

/**
 * Fetch metadata from Memorix API
 * @param {string} descriptionUuid - Description UUID
 * @param {string} apiKey - API key for the domain
 * @returns {Promise<Object>} Memorix API response data
 * @throws {Error} If API request fails
 */
export async function fetchMetadata(descriptionUuid, apiKey) {
  const url = `${MEMORIX_API_BASE}/${descriptionUuid}?apiKey=${apiKey}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Memorix API returned ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.media || !Array.isArray(data.media) || data.media.length === 0) {
      throw new Error('No media data found in Memorix response');
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Network error: Unable to reach Memorix API');
    }
    throw error;
  }
}

/**
 * Extract specific metadata fields from Memorix metadata array
 * @param {Array<{field: string, label: string, value: any}>} metadata - Metadata array
 * @param {Array<string>} fieldsToExtract - Field names to extract
 * @returns {Object} Object with field names as keys and values
 */
export function extractMetadataFields(metadata, fieldsToExtract) {
  if (!Array.isArray(metadata)) {
    return {};
  }

  const extracted = {};

  for (const item of metadata) {
    if (fieldsToExtract.includes(item.field)) {
      extracted[item.field] = {
        label: item.label,
        value: item.value,
      };
    }
  }

  return extracted;
}

/**
 * Get the first media item's asset from Memorix data
 * @param {Object} memorixData - Memorix API response
 * @returns {Object|null} First asset object or null
 */
export function getFirstAsset(memorixData) {
  if (!memorixData.media || !memorixData.media[0] || !memorixData.media[0].asset) {
    return null;
  }

  const assets = memorixData.media[0].asset;
  return Array.isArray(assets) && assets.length > 0 ? assets[0] : null;
}

/**
 * Get metadata array from Memorix data
 * @param {Object} memorixData - Memorix API response
 * @returns {Array} Metadata array
 */
export function getMetadataArray(memorixData) {
  if (!memorixData.media || !memorixData.media[0] || !memorixData.media[0].metadata) {
    return [];
  }

  return memorixData.media[0].metadata;
}
