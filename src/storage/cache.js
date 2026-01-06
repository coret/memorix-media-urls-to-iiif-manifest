/**
 * LocalStorage management for IIIF manifests
 */

import { STORAGE_KEYS } from '../utils/config.js';

/**
 * Generate storage key for a manifest URL
 * @param {string} url - Original Memorix URL
 * @returns {string} Storage key
 */
function getManifestKey(url) {
  return STORAGE_KEYS.MANIFEST_PREFIX + encodeURIComponent(url);
}

/**
 * Save a manifest to localStorage
 * @param {string} url - Original Memorix URL (used as key)
 * @param {Object} manifest - IIIF manifest object
 * @throws {Error} If localStorage quota is exceeded
 */
export function saveManifest(url, manifest) {
  try {
    const key = getManifestKey(url);
    const data = {
      manifest,
      url,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      throw new Error('LocalStorage quota exceeded. Please clear some cached manifests.');
    }
    throw error;
  }
}

/**
 * Get a manifest from localStorage
 * @param {string} url - Original Memorix URL
 * @returns {Object|null} Manifest object or null if not found
 */
export function getManifest(url) {
  try {
    const key = getManifestKey(url);
    const data = localStorage.getItem(key);
    if (!data) {
      return null;
    }
    const parsed = JSON.parse(data);
    return parsed.manifest;
  } catch (error) {
    console.error('Error retrieving manifest from cache:', error);
    return null;
  }
}

/**
 * Get all cached manifests with metadata
 * @returns {Array<{url: string, timestamp: string, manifest: Object}>}
 */
export function getAllManifests() {
  const manifests = [];
  const prefix = STORAGE_KEYS.MANIFEST_PREFIX;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        manifests.push({
          url: data.url,
          timestamp: data.timestamp,
          manifest: data.manifest,
        });
      } catch (error) {
        console.error('Error parsing cached manifest:', error);
      }
    }
  }

  // Sort by timestamp (newest first)
  return manifests.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Delete a specific manifest from cache
 * @param {string} url - Original Memorix URL
 * @returns {boolean} True if deleted, false if not found
 */
export function deleteManifest(url) {
  const key = getManifestKey(url);
  if (localStorage.getItem(key)) {
    localStorage.removeItem(key);
    return true;
  }
  return false;
}

/**
 * Clear all cached manifests
 * @returns {number} Number of manifests cleared
 */
export function clearCache() {
  const prefix = STORAGE_KEYS.MANIFEST_PREFIX;
  const keysToRemove = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach(key => localStorage.removeItem(key));
  return keysToRemove.length;
}

/**
 * Get cache statistics
 * @returns {{count: number, estimatedSize: number}}
 */
export function getCacheStats() {
  let count = 0;
  let estimatedSize = 0;
  const prefix = STORAGE_KEYS.MANIFEST_PREFIX;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      count++;
      const value = localStorage.getItem(key);
      if (value) {
        estimatedSize += key.length + value.length;
      }
    }
  }

  return {
    count,
    estimatedSize, // in characters (bytes ~ characters * 2 in UTF-16)
  };
}
