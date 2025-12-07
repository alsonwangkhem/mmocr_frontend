# Meitei Mayek OCR

A Next.js web application for OCR (Optical Character Recognition) of Meitei Mayek characters from images.

## Features

- 🖼️ Image upload with drag-and-drop support
- 🔍 OCR recognition of Meitei Mayek characters
- 🌓 Light and dark theme support
- 📱 Fully responsive design
- ⚡ Fast and user-friendly interface

## Getting Started

### Prerequisites

- Node.js 18+ installed
- FastAPI backend running (see configuration below)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure the FastAPI backend URL:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and set your FastAPI backend URL:
```
FASTAPI_URL=http://localhost:8000
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## FastAPI Backend

This application expects a FastAPI backend running at the URL specified in `FASTAPI_URL` environment variable.

The backend should have an endpoint at `/predict/` that:
- Accepts POST requests with a `file` field containing an image
- Returns JSON response with format:
  ```json
  {
    "index": 1,
    "character": "ꯀ"
  }
  ```

## Project Structure

```
mm_ocr/
├── app/
│   ├── api/
│   │   └── predict/
│   │       └── route.ts          # API route proxy to FastAPI
│   ├── components/
│   │   ├── ThemeProvider.tsx     # Theme context provider
│   │   └── ThemeToggle.tsx       # Theme toggle button
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Homepage
├── .env.local.example            # Environment variables example
└── package.json
```

## Build for Production

```bash
npm run build
npm start
```

## Technologies Used

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Dark mode support
# mmocr_frontend
# mmocr_frontend
