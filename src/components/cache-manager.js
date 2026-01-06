/**
 * Cache manager component
 */

import { getAllManifests, deleteManifest, clearCache, getCacheStats } from '../storage/cache.js';

let cacheListElement = null;
let statsElement = null;

/**
 * Initialize cache manager component
 * @param {HTMLElement} container - Container element
 * @returns {{refresh: Function}}
 */
export function initCacheManager(container) {
  const wrapper = document.createElement('div');
  wrapper.className = 'cache-manager-wrapper';

  const heading = document.createElement('h3');
  heading.textContent = 'Cached IIIF image info.json files';

  // Stats display
  statsElement = document.createElement('div');
  statsElement.className = 'cache-stats';

  // Cache list
  cacheListElement = document.createElement('div');
  cacheListElement.className = 'cache-list';

  // Action buttons
  const actionsWrapper = document.createElement('div');
  actionsWrapper.className = 'cache-actions';

  const deleteSelectedButton = document.createElement('button');
  deleteSelectedButton.className = 'cache-action-button';
  deleteSelectedButton.textContent = 'Delete Selected';
  deleteSelectedButton.addEventListener('click', handleDeleteSelected);

  const clearAllButton = document.createElement('button');
  clearAllButton.className = 'cache-action-button danger';
  clearAllButton.textContent = 'Clear All';
  clearAllButton.addEventListener('click', handleClearAll);

  actionsWrapper.appendChild(deleteSelectedButton);
  actionsWrapper.appendChild(clearAllButton);

  wrapper.appendChild(heading);
  wrapper.appendChild(statsElement);
  wrapper.appendChild(cacheListElement);
  wrapper.appendChild(actionsWrapper);
  container.appendChild(wrapper);

  // Initial render
  refresh();

  /**
   * Refresh the cache list display
   */
  function refresh() {
    renderCacheList();
    renderStats();
  }

  return {
    refresh
  };
}

/**
 * Render the cache list
 */
function renderCacheList() {
  const manifests = getAllManifests();

  if (manifests.length === 0) {
    cacheListElement.innerHTML = '<p class="empty-message">No cached IIIF image info.json files</p>';
    return;
  }

  cacheListElement.innerHTML = '';

  manifests.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'cache-item';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `cache-item-${index}`;
    checkbox.value = item.url;
    checkbox.className = 'cache-item-checkbox';

    const label = document.createElement('label');
    label.setAttribute('for', `cache-item-${index}`);
    label.className = 'cache-item-label';

    const urlSpan = document.createElement('span');
    urlSpan.className = 'cache-item-url';
    urlSpan.textContent = truncateUrl(item.url, 80);
    urlSpan.title = item.url;

    const timestampSpan = document.createElement('span');
    timestampSpan.className = 'cache-item-timestamp';
    timestampSpan.textContent = formatTimestamp(item.timestamp);

    label.appendChild(urlSpan);
    label.appendChild(timestampSpan);

    row.appendChild(checkbox);
    row.appendChild(label);

    cacheListElement.appendChild(row);
  });
}

/**
 * Render cache statistics
 */
function renderStats() {
  const stats = getCacheStats();
  const sizeKB = (stats.estimatedSize * 2 / 1024).toFixed(2); // UTF-16, so * 2 for bytes
  statsElement.textContent = `${stats.count} cached IIIF image info.json files (≈${sizeKB} KB)`;
}

/**
 * Handle delete selected
 */
function handleDeleteSelected() {
  const checkboxes = cacheListElement.querySelectorAll('.cache-item-checkbox:checked');
  const urls = Array.from(checkboxes).map(cb => cb.value);

  if (urls.length === 0) {
    alert('Please select at least one manifest to delete.');
    return;
  }

  if (!confirm(`Delete ${urls.length} cached manifest(s)?`)) {
    return;
  }

  urls.forEach(url => deleteManifest(url));
  renderCacheList();
  renderStats();
}

/**
 * Handle clear all
 */
function handleClearAll() {
  const stats = getCacheStats();

  if (stats.count === 0) {
    alert('Cache is already empty.');
    return;
  }

  if (!confirm(`Clear all ${stats.count} cached IIIF image info.json files?`)) {
    return;
  }

  clearCache();
  renderCacheList();
  renderStats();
}

/**
 * Truncate URL for display
 * @param {string} url - URL to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated URL
 */
function truncateUrl(url, maxLength) {
  if (url.length <= maxLength) {
    return url;
  }
  return url.substring(0, maxLength - 3) + '...';
}

/**
 * Format timestamp for display
 * @param {string} timestamp - ISO timestamp
 * @returns {string} Formatted timestamp
 */
function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString();
}
