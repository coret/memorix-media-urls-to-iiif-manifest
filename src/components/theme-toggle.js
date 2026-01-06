/**
 * Theme toggle component
 */

import { STORAGE_KEYS } from '../utils/config.js';

/**
 * Initialize theme toggle component
 * @param {HTMLElement} container - Container element
 */
export function initThemeToggle(container) {
  // Get saved theme or default to light
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  applyTheme(savedTheme);

  // Create toggle button
  const button = document.createElement('button');
  button.className = 'theme-toggle';
  button.setAttribute('aria-label', 'Toggle theme');
  button.innerHTML = getThemeIcon(savedTheme);

  // Add click handler
  button.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
    button.innerHTML = getThemeIcon(newTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
  });

  container.appendChild(button);
}

/**
 * Apply theme to document
 * @param {string} theme - Theme name ('light' or 'dark')
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * Get icon HTML for theme
 * @param {string} theme - Current theme
 * @returns {string} HTML for icon
 */
function getThemeIcon(theme) {
  if (theme === 'dark') {
    // Sun icon for switching to light mode
    return `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="10" cy="10" r="4"/>
      <path d="M10 0v3M10 17v3M0 10h3M17 10h3M2.93 2.93l2.12 2.12M14.95 14.95l2.12 2.12M2.93 17.07l2.12-2.12M14.95 5.05l2.12-2.12"/>
    </svg>`;
  } else {
    // Moon icon for switching to dark mode
    return `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/>
    </svg>`;
  }
}
