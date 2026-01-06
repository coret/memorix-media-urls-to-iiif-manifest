/**
 * Metadata field selector component
 */

import { DEFAULT_METADATA_FIELDS, STORAGE_KEYS } from '../utils/config.js';

/**
 * Initialize metadata selector component
 * @param {HTMLElement} container - Container element
 * @returns {{getSelectedFields: Function, element: HTMLElement}}
 */
export function initMetadataSelector(container) {
  const wrapper = document.createElement('div');
  wrapper.className = 'metadata-selector-wrapper';

  const heading = document.createElement('h3');
  heading.textContent = 'Metadata Fields to Extract:';

  const fieldsList = document.createElement('div');
  fieldsList.className = 'metadata-fields-list';

  // Load saved fields or use defaults
  const savedFields = loadSavedFields();
  const fieldsToShow = savedFields.length > 0 ? savedFields : DEFAULT_METADATA_FIELDS;

  // Create checkboxes for default fields
  fieldsToShow.forEach(field => {
    const checkbox = createFieldCheckbox(field, true);
    fieldsList.appendChild(checkbox);
  });

  // Add custom field input
  const customFieldWrapper = document.createElement('div');
  customFieldWrapper.className = 'custom-field-wrapper';

  const customInput = document.createElement('input');
  customInput.type = 'text';
  customInput.className = 'custom-field-input';
  customInput.placeholder = 'Add custom field name...';

  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'add-field-button';
  addButton.textContent = '+ Add Field';

  addButton.addEventListener('click', () => {
    const fieldName = customInput.value.trim();
    if (fieldName && !fieldExists(fieldsList, fieldName)) {
      const checkbox = createFieldCheckbox(fieldName, true);
      fieldsList.appendChild(checkbox);
      customInput.value = '';
      saveFields(fieldsList);
    }
  });

  customInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addButton.click();
    }
  });

  customFieldWrapper.appendChild(customInput);
  customFieldWrapper.appendChild(addButton);

  wrapper.appendChild(heading);
  wrapper.appendChild(fieldsList);
  wrapper.appendChild(customFieldWrapper);
  container.appendChild(wrapper);

  /**
   * Get currently selected fields
   * @returns {Array<string>} Array of selected field names
   */
  function getSelectedFields() {
    const checkboxes = fieldsList.querySelectorAll('input[type="checkbox"]:checked');
    const fields = Array.from(checkboxes).map(cb => cb.value);
    saveFields(fieldsList);
    return fields;
  }

  return {
    getSelectedFields,
    element: wrapper
  };
}

/**
 * Create a checkbox for a metadata field
 * @param {string} fieldName - Field name
 * @param {boolean} checked - Initial checked state
 * @returns {HTMLElement} Checkbox wrapper element
 */
function createFieldCheckbox(fieldName, checked = false) {
  const label = document.createElement('label');
  label.className = 'field-checkbox-label';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.value = fieldName;
  checkbox.checked = checked;

  const span = document.createElement('span');
  span.textContent = fieldName;

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'remove-field-button';
  removeButton.textContent = '×';
  removeButton.setAttribute('aria-label', `Remove ${fieldName}`);

  removeButton.addEventListener('click', (e) => {
    e.preventDefault();
    label.remove();
  });

  label.appendChild(checkbox);
  label.appendChild(span);
  label.appendChild(removeButton);

  return label;
}

/**
 * Check if a field already exists in the list
 * @param {HTMLElement} fieldsList - Fields list container
 * @param {string} fieldName - Field name to check
 * @returns {boolean} True if field exists
 */
function fieldExists(fieldsList, fieldName) {
  const checkboxes = fieldsList.querySelectorAll('input[type="checkbox"]');
  return Array.from(checkboxes).some(cb => cb.value === fieldName);
}

/**
 * Save fields to localStorage
 * @param {HTMLElement} fieldsList - Fields list container
 */
function saveFields(fieldsList) {
  const checkboxes = fieldsList.querySelectorAll('input[type="checkbox"]');
  const fields = Array.from(checkboxes).map(cb => ({
    name: cb.value,
    checked: cb.checked
  }));
  localStorage.setItem(STORAGE_KEYS.METADATA_FIELDS, JSON.stringify(fields));
}

/**
 * Load saved fields from localStorage
 * @returns {Array<string>} Array of field names
 */
function loadSavedFields() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.METADATA_FIELDS);
    if (saved) {
      const fields = JSON.parse(saved);
      return fields.filter(f => f.checked).map(f => f.name);
    }
  } catch (error) {
    console.error('Error loading saved fields:', error);
  }
  return [];
}
