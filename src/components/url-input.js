/**
 * URL input component
 */

import { MEMORIX_CLIENTS, EXAMPLE_URLS } from '../utils/config.js';

/**
 * Initialize URL input component
 * @param {HTMLElement} container - Container element
 * @returns {HTMLTextAreaElement} Textarea element
 */
export function initUrlInput(container) {
  const wrapper = document.createElement('div');
  wrapper.className = 'url-input-wrapper';

  const label = document.createElement('label');
  label.setAttribute('for', 'url-textarea');
  label.textContent = 'Memorix URLs (one per line):';

  // Get supported viewer URL prefixes from config
  const supportedPrefixes = Object.values(MEMORIX_CLIENTS)
    .map(client => client.viewerUrlPrefix)
    .join('\n- ');

  const textarea = document.createElement('textarea');
  textarea.id = 'url-textarea';
  textarea.className = 'url-textarea';
  textarea.rows = 10;
  textarea.placeholder = `Paste Memorix Media URLs here, one per line.

Supported URL prefixes:
- ${supportedPrefixes}
`;

  const examplesButton = document.createElement('button');
  examplesButton.type = 'button';
  examplesButton.className = 'use-examples-button';
  examplesButton.textContent = 'Use examples';
  examplesButton.addEventListener('click', () => {
    textarea.value = EXAMPLE_URLS.join('\n');
  });

  const helpText = document.createElement('p');
  helpText.className = 'help-text';
  helpText.textContent = 'URLs will be automatically deduplicated.';

  wrapper.appendChild(label);
  wrapper.appendChild(textarea);
  wrapper.appendChild(examplesButton);
  wrapper.appendChild(helpText);
  container.appendChild(wrapper);

  return textarea;
}
