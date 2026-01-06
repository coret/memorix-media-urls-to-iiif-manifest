/**
 * Advanced section component - collapsible section for advanced features
 */

import { STORAGE_KEYS } from '../utils/config.js';

const ADVANCED_SECTION_KEY = 'memorix_advanced_section_open';

/**
 * Initialize advanced section component
 * @param {HTMLElement} container - Container element
 * @returns {Object} Advanced section API
 */
export function initAdvancedSection(container) {
  const wrapper = document.createElement('div');
  wrapper.className = 'advanced-section-wrapper';

  // Create header
  const header = document.createElement('div');
  header.className = 'advanced-section-header';
  header.setAttribute('role', 'button');
  header.setAttribute('tabindex', '0');
  header.setAttribute('aria-expanded', 'false');

  const title = document.createElement('h2');
  title.textContent = 'Advanced';

  const icon = document.createElement('span');
  icon.className = 'advanced-section-icon';
  icon.textContent = '▶';

  header.appendChild(icon);
  header.appendChild(title);

  // Create content container
  const content = document.createElement('div');
  content.className = 'advanced-section-content';
  content.setAttribute('aria-hidden', 'true');

  // Create subsections
  const metadataContainer = document.createElement('div');
  metadataContainer.id = 'advanced-metadata-container';
  metadataContainer.className = 'advanced-subsection';

  const statusContainer = document.createElement('div');
  statusContainer.id = 'advanced-status-container';
  statusContainer.className = 'advanced-subsection';

  const cacheContainer = document.createElement('div');
  cacheContainer.id = 'advanced-cache-container';
  cacheContainer.className = 'advanced-subsection';

  content.appendChild(metadataContainer);
  content.appendChild(statusContainer);
  content.appendChild(cacheContainer);

  wrapper.appendChild(header);
  wrapper.appendChild(content);
  container.appendChild(wrapper);

  // Load saved state from localStorage
  const savedState = localStorage.getItem(ADVANCED_SECTION_KEY);
  const isOpen = savedState === 'true';

  // Toggle function
  const toggle = (open) => {
    const shouldOpen = open !== undefined ? open : !content.classList.contains('open');

    if (shouldOpen) {
      content.classList.add('open');
      header.setAttribute('aria-expanded', 'true');
      content.setAttribute('aria-hidden', 'false');
      icon.textContent = '▼';
      localStorage.setItem(ADVANCED_SECTION_KEY, 'true');
    } else {
      content.classList.remove('open');
      header.setAttribute('aria-expanded', 'false');
      content.setAttribute('aria-hidden', 'true');
      icon.textContent = '▶';
      localStorage.setItem(ADVANCED_SECTION_KEY, 'false');
    }
  };

  // Event listeners
  header.addEventListener('click', () => toggle());
  header.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });

  // Apply saved state
  if (isOpen) {
    toggle(true);
  }

  return {
    toggle,
    getMetadataContainer: () => metadataContainer,
    getStatusContainer: () => statusContainer,
    getCacheContainer: () => cacheContainer
  };
}
