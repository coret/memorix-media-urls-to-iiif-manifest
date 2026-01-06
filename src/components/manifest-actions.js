/**
 * Manifest actions component (Generate, Preview, Download)
 */

/**
 * Initialize manifest actions component
 * @param {HTMLElement} container - Container element
 * @param {Object} callbacks - Callback functions
 * @param {Function} callbacks.onGenerate - Callback when generate is triggered
 * @param {Function} callbacks.onPreview - Callback when preview is triggered
 * @param {Function} callbacks.onDownload - Callback when download is triggered
 * @returns {{setGenerating: Function, enableActions: Function}}
 */
export function initManifestActions(container, callbacks) {
  const wrapper = document.createElement('div');
  wrapper.className = 'manifest-actions-wrapper';

  // Manifest label input
  const labelWrapper = document.createElement('div');
  labelWrapper.className = 'manifest-label-wrapper';

  const labelLabel = document.createElement('label');
  labelLabel.setAttribute('for', 'manifest-label');
  labelLabel.textContent = 'Manifest Label:';

  const labelInput = document.createElement('input');
  labelInput.type = 'text';
  labelInput.id = 'manifest-label';
  labelInput.className = 'manifest-label-input';
  labelInput.placeholder = 'Enter manifest name...';
  labelInput.value = `Memorix Manifest ${new Date().toLocaleDateString()}`;

  labelWrapper.appendChild(labelLabel);
  labelWrapper.appendChild(labelInput);

  // Button group
  const buttonGroup = document.createElement('div');
  buttonGroup.className = 'button-group';

  // Generate button
  const generateButton = document.createElement('button');
  generateButton.className = 'action-button primary';
  generateButton.textContent = 'Generate Manifest';
  generateButton.addEventListener('click', async () => {
    const manifestLabel = labelInput.value.trim() || 'Memorix IIIF Manifest';
    await callbacks.onGenerate(manifestLabel);
  });

  // Preview button (initially disabled)
  const previewButton = document.createElement('button');
  previewButton.className = 'action-button secondary';
  previewButton.textContent = 'Preview Manifest';
  previewButton.disabled = true;
  previewButton.addEventListener('click', callbacks.onPreview);

  // Download button (initially disabled)
  const downloadButton = document.createElement('button');
  downloadButton.className = 'action-button secondary';
  downloadButton.textContent = 'Download Manifest';
  downloadButton.disabled = true;
  downloadButton.addEventListener('click', callbacks.onDownload);

  buttonGroup.appendChild(generateButton);
  buttonGroup.appendChild(previewButton);
  buttonGroup.appendChild(downloadButton);

  wrapper.appendChild(labelWrapper);
  wrapper.appendChild(buttonGroup);
  container.appendChild(wrapper);

  /**
   * Set generating state for generate button
   * @param {boolean} generating - Generating state
   */
  function setGenerating(generating) {
    generateButton.disabled = generating;
    generateButton.textContent = generating ? 'Generating...' : 'Generate Manifest';
  }

  /**
   * Enable or disable preview and download buttons
   * @param {boolean} enable - Enable state
   */
  function enableActions(enable) {
    previewButton.disabled = !enable;
    downloadButton.disabled = !enable;
  }

  return {
    setGenerating,
    enableActions
  };
}

/**
 * Download a JSON file
 * @param {Object} data - Data to download
 * @param {string} filename - Filename for download
 */
export function downloadJson(data, filename) {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
