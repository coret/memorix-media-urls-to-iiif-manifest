/**
 * Main application entry point
 */

import './styles.css';
import { initUrlInput } from './components/url-input.js';
import { initMetadataSelector } from './components/metadata-selector.js';
import { initStatusDisplay } from './components/status-display.js';
import { initManifestActions, downloadJson } from './components/manifest-actions.js';
import { initCacheManager } from './components/cache-manager.js';
import { initTifyViewer, openTifyViewer } from './components/tify-viewer.js';
import { initAdvancedSection } from './components/advanced-section.js';
import { parseUrlsFromText, deduplicateUrls, validateAndParseUrls } from './utils/url-parser.js';
import { getApiKey, getClientCode } from './utils/config.js';
import { fetchMetadata, extractMetadataFields, getFirstAsset, getMetadataArray } from './api/memorix.js';
import { fetchImageInfo } from './api/iiif-image.js';
import { createCanvas, createMultiCanvasManifest } from './iiif/manifest-builder.js';
import { getManifest, saveManifest } from './storage/cache.js';

// Global references to components
let urlTextarea;
let metadataSelector;
let statusDisplay;
let manifestActions;
let cacheManager;

// Global state for generated manifest
let generatedManifest = null;
let manifestBlobUrl = null;

/**
 * Initialize application
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize URL input
  urlTextarea = initUrlInput(document.getElementById('url-input-container'));

  // Initialize manifest actions
  manifestActions = initManifestActions(
    document.getElementById('manifest-actions-container'),
    {
      onGenerate: handleGenerateManifest,
      onPreview: handlePreviewManifest,
      onDownload: handleDownloadManifest
    }
  );

  // Initialize advanced section
  const advancedSection = initAdvancedSection(document.getElementById('advanced-section-container'));

  // Initialize components inside advanced section
  metadataSelector = initMetadataSelector(advancedSection.getMetadataContainer());
  statusDisplay = initStatusDisplay(advancedSection.getStatusContainer());
  cacheManager = initCacheManager(advancedSection.getCacheContainer());

  // Initialize Tify viewer
  initTifyViewer(document.getElementById('tify-viewer-container'));
});

/**
 * Main handler for generating manifest
 * @param {string} manifestLabel - Label for the manifest
 */
async function handleGenerateManifest(manifestLabel) {
  try {
    // Clear previous status
    statusDisplay.clear();
    manifestActions.setGenerating(true);
    manifestActions.enableActions(false);

    // Get URLs from textarea
    const rawText = urlTextarea.value;
    if (!rawText.trim()) {
      statusDisplay.updateStatus('Please enter at least one URL.', 'error');
      manifestActions.setGenerating(false);
      return;
    }

    // Parse and deduplicate URLs
    const urls = parseUrlsFromText(rawText);
    const uniqueUrls = deduplicateUrls(urls);
    statusDisplay.updateStatus(`Found ${uniqueUrls.length} unique URL(s).`, 'info');

    // Validate URLs
    const { valid, invalid } = validateAndParseUrls(uniqueUrls);

    if (invalid.length > 0) {
      statusDisplay.updateStatus(`${invalid.length} invalid URL(s) skipped.`, 'warning');
      invalid.forEach(url => {
        statusDisplay.updateStatus(`Invalid: ${url}`, 'error');
      });
    }

    if (valid.length === 0) {
      statusDisplay.updateStatus('No valid URLs to process.', 'error');
      manifestActions.setGenerating(false);
      return;
    }

    statusDisplay.updateStatus(`Processing ${valid.length} valid URL(s)...`, 'info');
    statusDisplay.setProgress(0, valid.length);

    // Get selected metadata fields
    const metadataFields = metadataSelector.getSelectedFields();
    statusDisplay.updateStatus(`Extracting fields: ${metadataFields.join(', ')}`, 'info');

    // Process each URL to build canvases
    const canvases = [];
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < valid.length; i++) {
      const parsedUrl = valid[i];
      const url = parsedUrl.originalUrl;

      statusDisplay.updateStatus(`[${i + 1}/${valid.length}] Processing: ${url}`, 'info');

      try {
        // Check cache first
        let cachedData = getManifest(url);

        if (cachedData) {
          statusDisplay.updateStatus('  ✓ Retrieved from cache', 'success');
          // Extract canvas data from cached manifest
          // For now, we'll re-fetch to build the canvas properly
          // TODO: Consider caching canvas data directly
        }

        // Fetch metadata
        const apiKey = getApiKey(parsedUrl.domain);
        if (!apiKey) {
          throw new Error(`No API key configured for domain: ${parsedUrl.domain}`);
        }

        const clientCode = getClientCode(parsedUrl.domain);
        if (!clientCode) {
          throw new Error(`No client code configured for domain: ${parsedUrl.domain}`);
        }

        statusDisplay.updateStatus('  Fetching metadata...', 'info');
        const memorixData = await fetchMetadata(parsedUrl.descriptionUuid, apiKey);

        // Extract metadata fields
        const metadataArray = getMetadataArray(memorixData);
        const extractedMetadata = extractMetadataFields(metadataArray, metadataFields);

        // Get asset info for media UUID
        const asset = getFirstAsset(memorixData);
        if (!asset) {
          throw new Error('No asset found in Memorix data');
        }

        // Use the media UUID from the parsed URL (which should match the asset UUID)
        const mediaUuid = parsedUrl.mediaUuid;

        // Fetch IIIF image info.json files
        statusDisplay.updateStatus('  Fetching IIIF image info.json files...', 'info');
        const imageInfo = await fetchImageInfo(clientCode, mediaUuid);

        // Create canvas
        statusDisplay.updateStatus('  Creating canvas...', 'info');
        const canvas = createCanvas(url, { ...parsedUrl, clientCode }, memorixData, imageInfo, extractedMetadata, i + 1);

        // Cache the canvas data (still using manifest cache key for now)
        saveManifest(url, canvas);
        statusDisplay.updateStatus('  ✓ Canvas created and cached', 'success');

        canvases.push(canvas);
        successCount++;
      } catch (error) {
        errorCount++;
        statusDisplay.updateStatus(`  ✗ Error: ${error.message}`, 'error');
        console.error(`Error processing ${url}:`, error);
      }

      // Update progress
      statusDisplay.setProgress(i + 1, valid.length);
    }

    // Summary
    statusDisplay.updateStatus(
      `\nCompleted: ${successCount} successful, ${errorCount} failed`,
      successCount > 0 ? 'success' : 'error'
    );

    if (canvases.length === 0) {
      statusDisplay.updateStatus('No canvases to include in manifest.', 'error');
      manifestActions.setGenerating(false);
      return;
    }

    // Create manifest from canvases
    statusDisplay.updateStatus('Creating IIIF Manifest...', 'info');
    const manifest = createMultiCanvasManifest(canvases, manifestLabel);

    // Store manifest
    generatedManifest = manifest;

    // Create blob URL for Tify
    if (manifestBlobUrl) {
      URL.revokeObjectURL(manifestBlobUrl);
    }
    const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    manifestBlobUrl = URL.createObjectURL(manifestBlob);

    // Update manifest ID to use blob URL
    manifest.id = manifestBlobUrl;

    statusDisplay.updateStatus('✓ Manifest generated successfully!', 'success');

    // Enable preview and download buttons
    manifestActions.enableActions(true);

    // Refresh cache manager
    cacheManager.refresh();

  } catch (error) {
    statusDisplay.updateStatus(`Fatal error: ${error.message}`, 'error');
    console.error('Fatal error:', error);
  } finally {
    manifestActions.setGenerating(false);
  }
}

/**
 * Handler for downloading manifest
 */
function handleDownloadManifest() {
  if (!generatedManifest) {
    statusDisplay.updateStatus('No manifest to download. Generate first.', 'error');
    return;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  const filename = `iiif-manifest-${timestamp}.json`;
  downloadJson(generatedManifest, filename);

  statusDisplay.updateStatus(`✓ Manifest downloaded: ${filename}`, 'success');
}

/**
 * Handler for previewing manifest
 */
function handlePreviewManifest() {
  if (!manifestBlobUrl) {
    statusDisplay.updateStatus('No manifest to preview. Generate first.', 'error');
    return;
  }

  openTifyViewer(manifestBlobUrl);
}
