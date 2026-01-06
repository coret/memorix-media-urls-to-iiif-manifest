# Memorix to IIIF Manifest Generator

This handy tool for converting Memorix Media URLs into a IIIF manifests was created because I wanted to have show a curated list of historic images of trams in the city of Gouda for the [Gouda Timemachine](https://www.goudatijdmachine.nl/omeka/s/data/page/transport). The Memorix system does support the IIIF Image API  and can also - with additional licensin - support the IIIF Presentation API. By leveraging the Memorix API and its IIIF Image API support, this tools generated a IIIF manifest. The resulting [IIIF manifest](https://www.goudatijdmachine.nl/omeka/files/iiif/tramwegen.json) can be viewed in for example the [IIIF viewer Glycerine](https://demo.viewer.glycerine.io/viewer?iiif-content=https://www.goudatijdmachine.nl/omeka/files/iiif/tramwegen.json). With [this tool](https://memorix-media-urls-to-iiif-manifest.vercel.app/) many more manifests can be generated.

## Features

- **IIIF Compliance**: Full IIIF Presentation API v3 support with canvas-level logos
- **Batch Processing**: Process multiple Memorix Media URLs at once from different institutions
- **Automatic Deduplication**: Removes duplicate URLs automatically
- **Smart Caching**: Caches generated manifests in browser localStorage for faster repeat processing
- **Configurable Metadata**: Select which metadata fields to extract from Memorix
- **Multi-Institution Support**: Supports samh.nl, bhic.nl, and noord-hollandsarchief.nl
- **Institutional Branding**: Each canvas displays its source institution's logo
- **Integrated IIIF Viewer**: Built-in Tify viewer for instant manifest preview
- **Cache Management**: View, select, and delete cached manifests
- **Example URLs**: Quick-start button to load example URLs from all supported institutions
- **Modern UI**: Clean, responsive design with progress tracking
- **Light/Dark Theme**: Smooth theme switching with preference persistence

## Quick Start

### Installation

```bash
npm install
```

### Development

Start the development server with hot module replacement:

```bash
npm run dev
```

The application will open at `http://localhost:3000`.

### Build

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Linting

Run ESLint to check code quality:

```bash
npm run lint
```

### Testing

Run unit tests with Vitest:

```bash
npm test
```

## Usage

### Basic Workflow

1. **Enter URLs**:
   - Paste Memorix Media URLs into the textarea (one per line)
   - Or click the "Use examples" button to load sample URLs from all supported institutions
   - Supported formats:
     - `https://samh.nl/bronnen/beeldbank/detail/{uuid}/media/{uuid}`
     - `https://bhic.nl/memorix/images/search/detail/{uuid}/media/{uuid}`
     - `https://noord-hollandsarchief.nl/beelden/beeldbank/detail/{uuid}/media/{uuid}`

2. **Configure Metadata**: Select which metadata fields to extract
   - Default fields: `beschrijving`, `oorspronkelijke_titel`, `datering`, `vervaardiger`
   - Add custom fields as needed using the metadata field selector

3. **Set Manifest Label**: Enter a descriptive label for your manifest

4. **Generate**: Click "Generate Manifest"
   - The application will fetch metadata and images from each institution
   - Progress is shown in real-time with status updates
   - Each canvas is built with institution-specific metadata and logos
   - Manifests are automatically cached for future use

5. **Preview**: Click "Preview Manifest"
   - Opens the manifest in the integrated Tify IIIF viewer
   - View all canvases with their respective institutional logos
   - Navigate between images using Tify's controls
   - Access canvas metadata including clickable links to original sources

6. **Download**: Click "Download Manifest"
   - Downloads the complete IIIF Presentation API v3 manifest as JSON
   - Ready for deployment to your own IIIF infrastructure

7. **Manage Cache** (optional): Use the cache manager to view and delete cached manifests

### Multi-Institution Collections

You can create manifests combining images from multiple institutions:
- Each canvas displays its source institution's logo
- Metadata includes clickable links back to the original image viewer
- All IIIF Presentation API v3 specifications are maintained per canvas

## Architecture

### Project Structure

```
src/
├── main.js                    # Application entry point
├── styles.css                 # Global styles with light/dark theme
├── api/
│   ├── memorix.js            # Memorix API interactions
│   └── iiif-image.js         # IIIF Image API fetching
├── iiif/
│   ├── manifest-builder.js   # IIIF Presentation Manifest builder
│   └── collection-builder.js # IIIF Collection builder (unused)
├── storage/
│   └── cache.js              # LocalStorage management for manifests
├── utils/
│   ├── url-parser.js         # URL parsing and validation
│   └── config.js             # Client configurations and example URLs
└── components/
    ├── url-input.js          # URL textarea with example button
    ├── status-display.js     # Processing status display with progress
    ├── manifest-actions.js   # Manifest generation and action buttons
    ├── cache-manager.js      # LocalStorage manager UI
    ├── theme-toggle.js       # Light/dark theme switcher
    ├── metadata-selector.js  # Metadata field selector
    └── tify-viewer.js        # Integrated Tify IIIF viewer
```

### Key Technologies

- **Vite**: Fast build tool and dev server
- **Tify**: IIIF viewer for manifest preview
- **IIIF Image API**: For fetching image dimensions and service info
- **Vitest**: Unit testing framework
- **ESLint**: Code linting and quality assurance

## Configuration

### Supported Institutions

Currently configured institutions in [src/utils/config.js](src/utils/config.js):

| Institution | Domain | Logo |
|------------|--------|------|
| Streekarchief Midden-Holland | samh.nl | ![](https://www.openarchieven.nl/img/archives/smh.png) |
| Brabants Historisch Informatie Centrum | bhic.nl | ![](https://www.openarchieven.nl/img/archives/bhi.png) |
| Noord-Hollands Archief | noord-hollandsarchief.nl | ![](https://www.openarchieven.nl/img/archives/nha.png) |
| Rijksdienst Cultureel Erfgoed | cultureelerfgoed.nl |  |

### Adding New Institutions

To add support for additional Memorix institutions, edit [src/utils/config.js](src/utils/config.js):

```javascript
export const MEMORIX_CLIENTS = {
  'newdomain.nl': {
    apiKey: 'your-api-key-here',
    clientCode: 'clientcode',
    viewerUrlPrefix: 'https://newdomain.nl/path/to/viewer/',
    logoUrl: 'https://example.com/path/to/logo.png' // Optional
  },
};
```

### Adding Example URLs

Update the `EXAMPLE_URLS` array in [src/utils/config.js](src/utils/config.js):

```javascript
export const EXAMPLE_URLS = [
  'https://samh.nl/bronnen/beeldbank/detail/{uuid}/media/{uuid}',
  'https://newdomain.nl/viewer/{uuid}/media/{uuid}',
];
```

### Customizing Default Metadata Fields

Edit [src/utils/config.js](src/utils/config.js):

```javascript
export const DEFAULT_METADATA_FIELDS = [
  'beschrijving',
  'oorspronkelijke_titel',
  'datering',
  'vervaardiger',
  // Add more fields here
];
```

## APIs Used

### Memorix API

- **Endpoint**: `https://webservices.memorix.nl/mediabank/media/{descriptionUuid}?apiKey={apiKey}`
- **Purpose**: Fetch metadata and asset information for each image

**Note**: the Memorix API also has search functionality. But as the initial goal was to make a manifest of a curated list, which was made by hand using several searches, it was decided not to use the search, but provide an interface where the user just pastes URLs.

### IIIF Image API

- **Endpoint**: `https://images.memorix.nl/{clientCode}/iiif/{mediaUuid}/info.json`
- **Purpose**: Fetch image dimensions and IIIF service information

## IIIF Compliance

This application generates IIIF Presentation API v3 Manifests with:

- **Multi-canvas manifests**: One manifest containing all processed images
- **Canvas-level logos**: Each canvas displays its source institution's logo
- **Canvas-level metadata**: Including clickable links to original sources
- **Canvas-level homepage**: Direct links back to institutional viewers
- **IIIF Image Service**: Full integration with IIIF Image API level 2

**Note**: as not many Memorix implementations have the IIIF Presentation API enabled, but all have IIIF Image API support, it was decided not to make a IIIF Collection of manifest, but one IIIF manifest.

### Manifest Structure

```json
{
  "@context": "http://iiif.io/api/presentation/3/context.json",
  "id": "...",
  "type": "Manifest",
  "label": { "nl": ["Your Collection Label"] },
  "items": [
    {
      "id": ".../canvas/1",
      "type": "Canvas",
      "label": { "nl": ["Image Title"] },
      "logo": [
        {
          "id": "https://www.openarchieven.nl/img/archives/smh.png",
          "type": "Image",
          "format": "image/jpeg",
          "height": 150,
          "width": 150
        }
      ],
      "metadata": [...],
      "homepage": [...],
      "items": [...]
    }
  ]
}
```

All output conforms to the IIIF Presentation API 3.0 specification.

**Note**: unfortunately, the logo isn't visible (yet) is most IIIF viewers.

## Features in Detail

### Canvas-Level Institutional Logos

Each canvas in the manifest includes a logo property that displays the source institution's branding:
- Automatically retrieved from client configuration
- Displayed by IIIF viewers that support canvas-level logos
- Ensures proper attribution for multi-institution collections

### Integrated Tify Viewer

The built-in Tify viewer provides:
- Full-screen modal display
- Customized header with reduced whitespace
- Wider page selector dropdown for long titles
- Close button for easy exit
- Support for all IIIF Presentation API v3 features

### Metadata Display

Each canvas includes:
- **Extracted Metadata**: User-selected fields from Memorix
- **Clickable Links**: "Beeldbank adres" metadata entry with URL to original source
- **Homepage Property**: Standard IIIF link to institutional viewer

**Note**: unfortunately, the homepage isn't visible (yet) is most IIIF viewers, an additional metadata item with a HTML link was added to have a link visible in most IIIF viewers.

## Development

### Code Style

- ES6+ modules
- Functional programming patterns
- Component-based architecture
- Clear separation of concerns (API, UI, storage, IIIF building)

### Testing

Run the test suite:

```bash
npm test
```

### Linting

Check code quality:

```bash
npm run lint
```

Fix auto-fixable issues:

```bash
npm run lint:fix
```

## License

EPL2.0

## Contributing

Contributions welcome! Please ensure:
- Code passes ESLint checks (`npm run lint`)
- Tests pass (`npm test`)
- Follow existing code style and architecture
- Update README.md for new features

## Support

For issues and questions, please use the GitHub Issues page.

## Acknowledgments

- **[IIIF Community](https://iiif.io)**: For the IIIF Image API and IIIF Presentation API specification
- **[Tify](https://tify.rocks/)**: For the excellent IIIF viewer

