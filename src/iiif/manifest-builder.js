/**
 * IIIF Presentation API v3 Manifest and Canvas builders
 */

import { buildImageServiceUrl } from '../api/iiif-image.js';
import { getClientConfig } from '../utils/config.js';

/**
 * Create a IIIF Canvas from a Memorix image
 * @param {string} url - Original Memorix URL
 * @param {Object} parsedUrl - Parsed URL components with clientCode
 * @param {Object} memorixData - Memorix API response
 * @param {Object} imageInfo - IIIF image info.json files.json
 * @param {Object} extractedMetadata - Extracted metadata fields
 * @param {number} canvasIndex - Canvas index number (1-based)
 * @returns {Object} IIIF Canvas object
 */
export function createCanvas(url, parsedUrl, memorixData, imageInfo, extractedMetadata, canvasIndex) {
  const { mediaUuid, clientCode } = parsedUrl;

  // Get client configuration for institution name and logo
  const clientConfig = getClientConfig(parsedUrl.domain);

  // Get label from metadata
  const label = getLabel(extractedMetadata);

  // Get image dimensions from imageInfo
  const width = imageInfo.width || 1000;
  const height = imageInfo.height || 1000;

  // Build the image service ID
  const imageServiceId = imageInfo.id || imageInfo['@id'] || buildImageServiceUrl(clientCode, mediaUuid);

  // Create canvas ID (placeholder, will be updated by manifest builder)
  const canvasId = `canvas-${canvasIndex}`;

  // Create annotation page ID
  const annotationPageId = `${canvasId}/page/1`;

  // Create annotation ID
  const annotationId = `${annotationPageId}/annotation/1`;

  // Build metadata array
  const metadata = buildMetadataArray(extractedMetadata);

  // Add link to Memorix viewer as HTML anchor with institution name
  const institutionName = clientConfig?.name || 'Beeldbank';
  metadata.push({
    'label': {
      'nl': ['Beeldbank']
    },
    'value': {
      'nl': [`<a target='_blank' href='${url}'>${institutionName}</a>`]
    }
  });

  // Construct the canvas
  const canvas = {
    'id': canvasId,
    'type': 'Canvas',
    'label': {
      'nl': [label]
    },
    'height': height,
    'width': width,
    'metadata': metadata,
    'homepage': [
      {
        'id': url,
        'type': 'Text',
        'label': {
          'nl': ['Bekijk in beeldbank']
        },
        'format': 'text/html',
        'language': ['nl']
      }
    ],
    'items': [
      {
        'id': annotationPageId,
        'type': 'AnnotationPage',
        'items': [
          {
            'id': annotationId,
            'type': 'Annotation',
            'motivation': 'painting',
            'body': {
              'id': `${imageServiceId}/full/max/0/default.jpg`,
              'type': 'Image',
              'format': 'image/jpeg',
              'height': height,
              'width': width,
              'service': [
                {
                  'id': imageServiceId,
                  'type': 'ImageService3',
                  'profile': 'level2'
                }
              ]
            },
            'target': canvasId
          }
        ]
      }
    ]
  };

  // Add logo from client configuration
  if (clientConfig?.logoUrl) {
    canvas.logo = [
      {
        'id': clientConfig.logoUrl,
        'type': 'Image',
        'format': 'image/jpeg',
        'height': 150,
        'width': 150
      }
    ];
  }

  return canvas;
}

/**
 * Create a IIIF Manifest from multiple canvases
 * @param {Array<Object>} canvases - Array of canvas objects
 * @param {string} manifestLabel - Label for the manifest
 * @returns {Object} IIIF Presentation API v3 Manifest
 */
export function createMultiCanvasManifest(canvases, manifestLabel) {
  // Generate manifest ID (will be replaced with blob URL in main.js)
  const manifestId = `urn:uuid:manifest-${Date.now()}`;

  // Update all canvas IDs and related references to use manifest ID
  const updatedCanvases = canvases.map((canvas, index) => {
    const canvasId = `${manifestId}/canvas/${index + 1}`;
    const annotationPageId = `${canvasId}/page/1`;
    const annotationId = `${annotationPageId}/annotation/1`;

    // Create updated canvas with correct IDs
    return {
      ...canvas,
      'id': canvasId,
      'items': canvas.items.map(annotationPage => ({
        ...annotationPage,
        'id': annotationPageId,
        'items': annotationPage.items.map(annotation => ({
          ...annotation,
          'id': annotationId,
          'target': canvasId
        }))
      }))
    };
  });

  // Construct the manifest
  const manifest = {
    '@context': 'http://iiif.io/api/presentation/3/context.json',
    'id': manifestId,
    'type': 'Manifest',
    'label': {
      'nl': [manifestLabel || 'Memorix IIIF Manifest']
    },
    'items': updatedCanvases
  };

  return manifest;
}

/**
 * Get label from extracted metadata
 * @param {Object} extractedMetadata - Extracted metadata
 * @returns {string} Label for the canvas
 */
function getLabel(extractedMetadata) {
  if (extractedMetadata.oorspronkelijke_titel && extractedMetadata.oorspronkelijke_titel.value) {
    return String(extractedMetadata.oorspronkelijke_titel.value);
  }

  if (extractedMetadata.beschrijving && extractedMetadata.beschrijving.value) {
    return String(extractedMetadata.beschrijving.value);
  }

  return 'Untitled';
}

/**
 * Build IIIF metadata array from extracted metadata
 * @param {Object} extractedMetadata - Extracted metadata fields
 * @returns {Array} IIIF metadata array
 */
function buildMetadataArray(extractedMetadata) {
  const metadata = [];

  for (const [field, data] of Object.entries(extractedMetadata)) {
    if (data && data.value) {
      metadata.push({
        'label': {
          'nl': [data.label || field]
        },
        'value': {
          'nl': [String(data.value)]
        }
      });
    }
  }

  return metadata;
}
