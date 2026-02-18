# Email Signature Generator for Capptoo

A web-based tool for generating standardized HTML email signatures for employees.

## Features
- **Real-time Editor**: Left column for data entry, right column for live preview.
- **Gmail-Compatible**: Generates HTML tables with inline CSS.
- **Client-Side Only**: accurate privacy; no data is sent to any server.
- **Image Support**: Uploads are processed locally (Base64) and embedded.
- **Instant Copy**: One-click copy to clipboard.

## Tech Stack
- **Frontend**: Next.js 16 (App Router), Tailwind CSS 4, React 19.
- **Architecture**: Static Site (no backend required).

## Setup & Installation

### Prerequisites
- Node.js v18+

### Development

```bash
npm install
# Run on default port (3000)
npm run dev

# Run on custom port (e.g. 3002)
npm run dev -- -p 3002
```
Visit http://localhost:3000 (or your custom port)

## Deployment
This app helps generate static usage and can be deployed anywhere (Vercel, Netlify, Cloud Run, or even an S3 bucket).

### Docker Build (Cloud Run)
```bash
docker build -t email-signature-app .
# Run locally
docker run -p 3000:3000 email-signature-app
```
