# Guitar Tab Viewer

A web application for viewing and managing guitar tabs from GitHub repositories. Supports various tab file formats including Guitar Pro (GP3-GP7), PDF, TXT, ChordPro, MuseScore, LilyPond, Power Tab, and more. Guitar Pro files render and play directly in the browser via AlphaTab.

## Overview

This application allows users to:
- Connect to any GitHub repository containing guitar tabs
- Browse files and folders in a tree-style file browser
- View text-based tab files (.txt, .tab, .chordpro, etc.) with syntax highlighting
- **Render and play Guitar Pro files in the browser** (interactive notation + audio playback via AlphaTab)
- Download other binary tab files (Power Tab, PDF, archives) for use with dedicated applications
- Switch between light and dark themes
- Search and filter files within the repository

### Practice & Discovery Tools
- **AlphaTab player**: renders Guitar Pro (.gp3–.gp7, .gpx, .gp) and MusicXML files as
  interactive notation with playback — play/pause/stop, metronome, count-in, speed control,
  looping, per-track selection, page/horizontal layout, zoom, and print.
- **Tools dialog** (header): in-browser chromatic Guitar Tuner (mic), Metronome (tap tempo +
  time signatures), Chord Library (SVG diagrams), Scale/Fretboard Visualizer, and a Capo &
  Transpose helper.
- **Find Tabs dialog** (header): searches the Songsterr database via a backend proxy, with
  quick links to Ultimate Guitar, Songsterr, GuitarProTabs, and 911Tabs.
- **Library** (header): favorites, recently viewed, and user-built setlists — all persisted in
  the browser via localStorage. Favorite and add-to-setlist controls live in the viewer header.

## Project Structure

```
├── client/                  # Frontend React application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ui/          # Shadcn UI components
│   │   │   ├── app-sidebar.tsx    # Main sidebar with repo selector and file browser
│   │   │   ├── file-browser.tsx   # File tree navigation component
│   │   │   ├── file-icon.tsx      # File type icons
│   │   │   ├── repo-selector.tsx  # GitHub repository selection dialog
│   │   │   ├── tab-viewer.tsx     # Tab content viewer
│   │   │   └── theme-toggle.tsx   # Light/dark mode toggle
│   │   ├── lib/
│   │   │   ├── theme.tsx          # Theme provider and context
│   │   │   ├── queryClient.ts     # TanStack Query configuration
│   │   │   └── utils.ts           # Utility functions
│   │   ├── pages/
│   │   │   ├── home.tsx           # Main application page
│   │   │   └── not-found.tsx      # 404 page
│   │   ├── App.tsx          # Root application component
│   │   └── index.css        # Tailwind CSS styles
│   └── index.html           # HTML entry point
├── server/                  # Backend Express server
│   ├── github.ts            # GitHub API integration using Octokit
│   ├── routes.ts            # API route handlers
│   ├── storage.ts           # In-memory storage interface
│   └── index.ts             # Server entry point
├── shared/
│   └── schema.ts            # Shared TypeScript types and schemas
├── design_guidelines.md     # UI/UX design guidelines
└── tailwind.config.ts       # Tailwind CSS configuration
```

## Architecture

### Frontend
- **React** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query** for data fetching and caching
- **Shadcn UI** components with Radix primitives
- **Tailwind CSS** for styling

### Backend
- **Express.js** server
- **@octokit/rest** for GitHub API integration via Replit GitHub connection
- RESTful API endpoints for repository access

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/github/repos` | List authenticated user's repositories |
| GET | `/api/github/repo/:owner/:repo` | Get repository information |
| GET | `/api/github/contents/:owner/:repo?path=` | Get directory contents |
| GET | `/api/github/file/:owner/:repo?path=` | Get file content (text) |
| GET | `/api/github/raw/:owner/:repo?path=` | Get raw file bytes (for AlphaTab rendering) |
| GET | `/api/songsterr/search?pattern=` | Proxy search of the Songsterr song database |

## Supported File Types

### Text-based (Viewable in browser)
- `.txt`, `.tab` - Plain text tabs
- `.cho`, `.crd`, `.chopro`, `.chordpro` - ChordPro format
- `.ly` - LilyPond notation

### Binary (Download only)
- `.gp3`, `.gp4`, `.gp5`, `.gp6`, `.gpx`, `.gp` - Guitar Pro
- `.ptb`, `.pbt`, `.pwt` - Power Tab
- `.mscz`, `.mscx`, `.musicxml`, `.mxl`, `.xml` - MuseScore
- `.tux` - TuxGuitar
- `.tef` - Tabledit
- `.pdf` - PDF documents
- `.zip`, `.rar`, `.tar`, `.gz`, `.7z` - Archives

## User Preferences

- **Theme**: Supports light and dark mode with system preference detection
- **Default Repository**: Auto-connects to `Riffjordan12/guitar-tabs`

## Recent Changes

- Initial implementation with GitHub integration
- File browser with search and navigation
- Tab viewer with text display and download prompts
- Dark/light theme support
- Repository selector dialog
- AlphaTab integration: in-browser Guitar Pro rendering + playback (transport, metronome,
  count-in, speed, loop, track selection, layout, zoom, print)
- Practice tools: guitar tuner, metronome, chord library, scale visualizer, capo/transpose
- Songsterr search (proxied) + quick links to other tab sites
- Library utilities: favorites, recently viewed, and setlists (localStorage)

## Development

The application runs on port 5000 with:
- Vite dev server for the frontend
- Express server for the backend API
- Hot module replacement for development

Run with: `npm run dev`
