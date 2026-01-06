/**
 * Configuration for Memorix domains and IIIF settings
 */

/**
 * Memorix client configurations organized by domain
 */
export const MEMORIX_CLIENTS = {
  'samh.nl': {
    name: 'Streekarchief Midden-Holland',
    apiKey: '192a1d7b-4a05-45c3-bd2c-366cbb8ec880',
    clientCode: 'sahm',
    viewerUrlPrefix: 'https://samh.nl/bronnen/beeldbank/detail/',
    logoUrl: 'https://www.openarchieven.nl/img/archives/smh.png'
  },
  'bhic.nl': {
    name: 'Brabants Historisch Informatie Centrum',
    apiKey: '24c66d08-da4a-4d60-917f-5942681dcaa1',
    clientCode: 'bhic',
    viewerUrlPrefix: 'https://bhic.nl/memorix/images/search/detail/',
    logoUrl: 'https://www.openarchieven.nl/img/archives/bhi.png'
  },
  'noord-hollandsarchief.nl': {
    name: 'Noord-Hollands Archief',
    apiKey: '81749016-5b7f-4e2f-a7b7-bba1be25f33f',
    clientCode: 'ranh',
    viewerUrlPrefix: 'https://noord-hollandsarchief.nl/beelden/beeldbank/detail/',
    logoUrl: 'https://www.openarchieven.nl/img/archives/nha.png'
  },
  'beeldbank.cultureelerfgoed.nl': {
    name: 'Rijksdienst voor het Cultureel Erfgoed',
    apiKey: '50cc410d-09d5-4874-ad11-edf41a0e8064',
    clientCode: 'rce',
    viewerUrlPrefix: 'https://beeldbank.cultureelerfgoed.nl/rce-mediabank/detail/',
    logoUrl: 'https://www.openarchieven.nl/img/archives/nha.png'
  },
  // Future clients can be added here:
  // 'example.nl': {
  //   apiKey: 'xxx-xxx-xxx',
  //   clientCode: 'example',
  //   viewerUrlPrefix: 'https://example.nl/viewer/',
  // },
};

// Example URLs for demonstration
export const EXAMPLE_URLS = [
  'https://samh.nl/bronnen/beeldbank/detail/5164bf10-54a0-8353-6b3e-c014ee3fd03c/media/a1196500-f7db-3a25-9c59-795766fdfde3',
  'https://samh.nl/bronnen/beeldbank/detail/0cd50166-4f82-c231-ab0d-2e8332dc73a8/media/09c523ca-1350-c9f7-c278-e7858380e848',
  'https://bhic.nl/memorix/images/search/detail/b5870e5e-45f9-11e3-a9ff-5bc7ce1245c3/media/36d652b2-5705-d577-970d-6ac600f8acad',
  'https://bhic.nl/memorix/images/search/detail/83db3434-45f9-11e3-82fb-03e834f6ae20/media/7f46bcf7-6580-eaee-819d-295698dc1f9e',
  'https://noord-hollandsarchief.nl/beelden/beeldbank/detail/2724E47CFB8F11DF9E4D523BC2E286E2/media/e762990b-56e8-7e20-bfb1-31ecb49c6373',
  'https://noord-hollandsarchief.nl/beelden/beeldbank/detail/84921D43230F419DBBA67B66702ACA4F/media/e887c9b4-42d7-b810-6f76-53f53646bf11',
  'https://beeldbank.cultureelerfgoed.nl/rce-mediabank/detail/fa614e4a-1b5a-c63f-819e-7c868bbebddc/media/2915247e-1bb3-ca85-19bb-6f773107adfb'
];

// Memorix API base URL
export const MEMORIX_API_BASE = 'https://webservices.memorix.nl/mediabank/media';

// IIIF Image API base URL
export const IIIF_IMAGE_BASE = 'https://images.memorix.nl';

// Default metadata fields to extract
export const DEFAULT_METADATA_FIELDS = [
  'beschrijving',
  'oorspronkelijke_titel',
  'datering',
  'vervaardiger',
];

// LocalStorage keys
export const STORAGE_KEYS = {
  MANIFEST_PREFIX: 'memorix_manifest_',
  METADATA_FIELDS: 'memorix_metadata_fields',
};

/**
 * Get API key for a domain
 * @param {string} domain - Domain name
 * @returns {string|null} API key or null if not found
 */
export function getApiKey(domain) {
  return MEMORIX_CLIENTS[domain]?.apiKey || null;
}

/**
 * Get client code for a domain
 * @param {string} domain - Domain name
 * @returns {string|null} Client code or null if not found
 */
export function getClientCode(domain) {
  return MEMORIX_CLIENTS[domain]?.clientCode || null;
}

/**
 * Get viewer URL prefix for a domain
 * @param {string} domain - Domain name
 * @returns {string|null} URL prefix or null if not found
 */
export function getViewerUrlPrefix(domain) {
  return MEMORIX_CLIENTS[domain]?.viewerUrlPrefix || null;
}

/**
 * Get all configuration for a domain
 * @param {string} domain - Domain name
 * @returns {Object|null} Client configuration or null if not found
 */
export function getClientConfig(domain) {
  return MEMORIX_CLIENTS[domain] || null;
}
