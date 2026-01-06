/**
 * Tify IIIF viewer component
 */

import Tify from 'tify';
import 'tify/dist/tify.css';

let tifyInstance = null;
let modalElement = null;
let tifyContainer = null;

/**
 * Initialize Tify viewer component
 * @param {HTMLElement} container - Container element for modal
 */
export function initTifyViewer(container) {
  // Create modal overlay
  modalElement = document.createElement('div');
  modalElement.className = 'tify-modal';
  modalElement.style.display = 'none';

  // Close button
  const closeButton = document.createElement('button');
  closeButton.className = 'tify-close-button';
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', 'Close viewer');
  closeButton.addEventListener('click', closeTifyViewer);

  // Tify container
  tifyContainer = document.createElement('div');
  tifyContainer.id = 'tify';
  tifyContainer.className = 'tify-container';

  modalElement.appendChild(closeButton);
  modalElement.appendChild(tifyContainer);
  container.appendChild(modalElement);

  // Add keyboard support (ESC key)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalElement && modalElement.style.display === 'flex') {
      closeTifyViewer();
    }
  });

  // Close on background click (optional)
  modalElement.addEventListener('click', (e) => {
    if (e.target === modalElement) {
      closeTifyViewer();
    }
  });
}

/**
 * Open Tify viewer with a collection URL
 * @param {string} collectionUrl - URL to IIIF collection (can be blob URL)
 */
export function openTifyViewer(collectionUrl) {
  if (!modalElement || !tifyContainer) {
    console.error('Tify viewer not initialized');
    return;
  }

  // Show modal
  modalElement.style.display = 'flex';

  // Destroy previous instance if exists
  if (tifyInstance) {
    tifyInstance.destroy();
  }

  // Initialize Tify with the collection
  try {
    tifyInstance = new Tify({
      container: '#tify',
      manifestUrl: collectionUrl,
    });
  } catch (error) {
    console.error('Failed to initialize Tify viewer:', error);
    closeTifyViewer();
  }
}

/**
 * Close Tify viewer
 */
export function closeTifyViewer() {
  if (modalElement) {
    modalElement.style.display = 'none';
  }

  if (tifyInstance) {
    try {
      tifyInstance.destroy();
    } catch (error) {
      console.error('Error destroying Tify instance:', error);
    }
    tifyInstance = null;
  }
}
