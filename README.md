# Astafyan Hall & Tavern

An independent, multilingual hospitality website concept featuring venue presentation, an interactive 3D tour, a visual gallery, and an event inquiry experience.

> **Disclaimer:** This is an independent portfolio concept. It is not the official website of Astafyan Hall & Tavern and does not imply an affiliation, endorsement, or commission from the business.

## Project Overview

The project explores how a hospitality and event venue can present its spaces through an interactive digital experience.

It combines conventional website content with a Three.js-based 3D tour, allowing visitors to explore the venue presentation and interact with designated hotspots.

The website supports Armenian, English, and Russian.

## Features

### Venue Presentation

- Banquet hall presentation
- Pavilion presentation
- Image gallery
- Image lightbox

### Interactive 3D Experience

- Three.js-based 3D tour
- Interactive hotspots

### Inquiry Experience

- Inquiry form
- Frontend input validation
- Prepared WhatsApp message
- Armenian, English, and Russian language switching

Submitting an inquiry does not constitute a confirmed reservation or booking.

The inquiry experience prepares a WhatsApp message. Automated message delivery and a production reservation system have not been established.

## Technology Stack

| Technology | Version |
|---|---|
| React | 19 |
| TypeScript | 7 |
| Vite | 8 |
| Tailwind CSS | 4 |
| Three.js | As declared in package.json |
| Lucide React | As declared in package.json |

The project manifest also includes @types/three, Express, dotenv, and @google/genai.

The presence of Express, dotenv, and @google/genai does not establish that production backend services or AI functionality are operational.

## Getting Started

### Prerequisites

The following versions were used during local testing:

- Node.js 24.19.0
- npm 11.17.0

### Installation

From the project root, install the dependencies:

```bash
npm install --ignore-scripts --legacy-peer-deps
```

This installation method was used successfully during local testing of the portfolio projects.

It should be treated as a temporary compatibility workaround rather than a confirmed permanent dependency-management solution.

The repository also contains a `bun.lock` file. However, the reported local installation and testing were performed using npm.

Bun-based installation has not been verified.

### Development

Start the local development server:

```bash
npm run dev -- --host 127.0.0.1
```

Open the local address displayed in the terminal.

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript checks without emitting files |

The existing clean script uses `rm` and is not portable across standard Windows shell environments.

## Project Structure

```text
astafyan-hall-and-tavern/
├── public/
│   └── assets/
│       └── aistudio/
├── src/
├── bun.lock
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Testing and Validation

The following checks were completed during local development:

| Check | Result |
|---|---|
| TypeScript checks | Passed |
| Production build | Passed |
| Desktop homepage | Rendered in a limited smoke test |
| Language switch | HY to EN checked |
| Inquiry navigation | Checked |
| 3D tour | Opened; Stage hotspot checked |
| Gallery | One category and lightbox checked |
| Empty inquiry form validation | Checked |
| WhatsApp message delivery | Not tested |
| Production reservation system | Not established |
| Comprehensive testing | Not performed |
| Mobile testing | Not performed |

Limited desktop smoke testing was completed. No WhatsApp message was sent during testing.

## Known Technical Considerations

- Vite produced a configuration warning involving `__dirname`.
- The production build produced a warning indicating that the 3D-related JavaScript chunk exceeds 500 kB.
- Mobile performance and mobile interaction with the 3D tour have not been verified.
- Comprehensive performance and compatibility assessments have not been completed.

The size and configuration warnings remain unresolved.

## Deployment Status

A publicly accessible deployment URL has not been verified.

A live demonstration link will be added once the deployment has been confirmed.

## Security and Repository Hygiene

The `.gitignore` excludes environment files, installed dependencies, generated output, and Google AI Studio metadata.

A preliminary text search for common credential patterns and email addresses did not identify actual credentials. Only placeholders and identifiers were identified.

This search was not exhaustive and did not include binary assets. No comprehensive security audit has been performed.

## Branding, Assets, and Licensing

The project contains venue-related branding, images, and other visual resources whose publication rights have not yet been established.

Business information and venue representations should not be interpreted as independently verified descriptions of the business.

The site links to Google-hosted Cormorant Garamond, Noto Sans, Noto Sans Armenian and Noto Serif Armenian. Google Fonts lists these under the SIL Open Font License 1.1. These font licenses do not establish a license for the project as a whole.

No project-wide license is asserted in this README.

The repository is intended to remain private until publication is separately approved and outstanding asset and branding rights have been resolved.

## Author

**Narek Simonyan**

Web Design & Development

GitHub: https://github.com/nareksimonyan005

**Initial private repository status:** Venue photos, optimized derivatives, and the emblem are included based on the Project owner's reported permission from organizers for demo use. Terms have not been independently verified.