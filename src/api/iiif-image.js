/**
 * IIIF Image API integration
 */

import { IIIF_IMAGE_BASE } from '../utils/config.js';

/**
 * Fetch IIIF image info.json files.json
 * @param {string} clientCode - Client code (e.g., 'sahm')
 * @param {string} mediaUuid - Media UUID
 * @returns {Promise<Object>} IIIF image info.json files.json data
 * @throws {Error} If API request fails
 */
export async function fetchImageInfo(clientCode, mediaUuid) {
  const url = `${IIIF_IMAGE_BASE}/${clientCode}/iiif/${mediaUuid}/info.json`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`IIIF Image API returned ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Validate that it looks like a valid IIIF image info.json files.json
    if (!data['@id'] && !data.id) {
      throw new Error('Invalid IIIF image info.json files.json response');
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Network error: Unable to reach IIIF Image API');
    }
    throw error;
  }
}

/**
 * Build IIIF Image service URL
 * @param {string} clientCode - Client code
 * @param {string} mediaUuid - Media UUID
 * @returns {string} IIIF Image service base URL
 */
export function buildImageServiceUrl(clientCode, mediaUuid) {
  return `${IIIF_IMAGE_BASE}/${clientCode}/iiif/${mediaUuid}`;
}
