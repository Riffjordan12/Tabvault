# Guitar Tab Viewer — Project Walkthrough

## What Is This App?

The Guitar Tab Viewer is a full-stack web application that connects to any GitHub repository and lets you browse, search, and view guitar tab files directly in your browser. It auto-connects to `Riffjordan12/guitar-tabs` on startup and supports every common tab format — from plain text and ChordPro to Guitar Pro, MuseScore, LilyPond, Power Tab, and compressed archives.

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React + TypeScript | UI components and state |
| Routing | Wouter | Client-side page routing |
| Data fetching | TanStack Query v5 | API calls, caching, loading states |
| UI components | Shadcn UI + Radix | Accessible, composable primitives |
| Styling | Tailwind CSS | Utility-first styling |
| Backend | Express.js | API server |
| GitHub API | @octokit/rest | GitHub repository access |
| Auth | Replit GitHub Integration | OAuth token management |
| Build tool | Vite | Dev server + bundling |

---

## Project Structure

```
guitar-tab-viewer/
├── client/
│   ├── index.html                    # HTML entry point
│   └── src/
│       ├── App.tsx                   # Root component, routing
│       ├── index.css                 # Tailwind + CSS variables
│       ├── components/
│       │   ├── app-sidebar.tsx       # Sidebar shell: repo badge + file browser
│       │   ├── file-browser.tsx      # File tree: navigation, search, breadcrumbs
│       │   ├── file-icon.tsx         # File-type icons by extension
│       │   ├── repo-selector.tsx     # Repo picker dialog
│       │   ├── tab-viewer.tsx        # Content viewer / download prompts
│       │   ├── theme-toggle.tsx      # Light/dark mode button
│       │   └── ui/                   # Shadcn UI primitives
│       ├── lib/
│       │   ├── queryClient.ts        # TanStack Query setup + apiRequest helper
│       │   ├── theme.tsx             # ThemeProvider context
│       │   └── utils.ts             # cn() class utility
│       └── pages/
│           ├── home.tsx              # Main page layout
│           └── not-found.tsx         # 404 fallback
├── server/
│   ├── index.ts                      # Express entry, middleware setup
│   ├── routes.ts                     # API route definitions
│   ├── github.ts                     # Octokit client + GitHub API helpers
│   ├── storage.ts                    # In-memory storage interface
│   ├── static.ts                     # Static file serving
│   └── vite.ts                       # Vite dev-server integration
├── shared/
│   └── schema.ts                     # Shared TypeScript types + helpers
├── design_guidelines.md              # UI/UX design reference
├── replit.md                         # Project README
└── project-walkthrough.md            # This document
```

---

## How It Works — End to End

### 1. Authentication (server/github.ts)

The app uses Replit's built-in GitHub integration to obtain OAuth access tokens — no manual API key setup needed. On every GitHub API call:

1. The server calls the Replit Connectors service with the repl's identity token.
2. Replit returns a short-lived GitHub access token.
3. A new `Octokit` client is created with that token (never cached, because tokens expire).

```ts
// server/github.ts — simplified
async function getAccessToken() {
  const response = await fetch(
    'https://' + process.env.REPLIT_CONNECTORS_HOSTNAME + '/api/v2/connection?...',
    { headers: { 'X_REPLIT_TOKEN': xReplitToken } }
  );
  return response.settings.access_token;
}

export async function getUncachableGitHubClient() {
  const token = await getAccessToken();
  return new Octokit({ auth: token });
}
```

### 2. API Routes (server/routes.ts)

Four REST endpoints proxy GitHub API calls and normalize the response shape:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/github/repos` | List the authenticated user's repos (sorted by last updated) |
| GET | `/api/github/repo/:owner/:repo` | Fetch metadata for a specific repo |
| GET | `/api/github/contents/:owner/:repo?path=` | List directory contents at a path |
| GET | `/api/github/file/:owner/:repo?path=` | Fetch a file's base64-encoded content |

The contents endpoint maps GitHub's raw response into clean `GitHubItem` objects and sorts/filters using helpers from `shared/schema.ts`.

### 3. Shared Types (shared/schema.ts)

All data models are defined once and shared between frontend and backend:

```ts
// The canonical list of supported file extensions
export const TAB_FILE_EXTENSIONS = [
  'gp3','gp4','gp5','gp6','gpx','gp',   // Guitar Pro
  'pdf', 'txt', 'tab',                    // Text / PDF
  'ptb','pbt','pwt',                      // Power Tab
  'mscz','mscx','musicxml','mxl','xml',  // MuseScore
  'ly',                                   // LilyPond
  'cho','crd','chopro','chordpro',        // ChordPro
  'tux', 'tef',                           // TuxGuitar, Tabledit
  'zip','rar','tar','gz','7z'             // Archives
] as const;

// Interfaces used by both server routes and frontend components
export interface GitHubRepo { owner, name, fullName, defaultBranch }
export interface GitHubItem { name, path, sha, size, type, downloadUrl, extension }

// Helper functions
export function isTabFile(filename: string): boolean { ... }
export function getFileExtension(filename: string): string { ... }
export function getFileCategory(extension: string): string { ... }
```

### 4. Frontend Data Flow

TanStack Query handles all data fetching. The query key encodes the URL, so switching repos or navigating folders automatically re-fetches the correct data and keeps everything cached.

```
User opens app
  → home.tsx auto-fetches Riffjordan12/guitar-tabs repo info
  → RepoSelector shows the connected repo
  → FileBrowser queries /api/github/contents/{owner}/{repo}
  → User clicks a folder → FileBrowser updates currentPath → new query fires
  → User clicks a file  → TabViewer receives the GitHubItem
    → if text-based: queries /api/github/file/{owner}/{repo}?path=...
    → if binary/PDF/archive: shows download prompt (no API call made)
```

### 5. File Type Handling (tab-viewer.tsx)

The viewer distinguishes five categories of files and handles each differently:

| Category | Detection | Behaviour |
|----------|-----------|-----------|
| **Text tabs** | `.txt`, `.tab`, `.cho`, `.crd`, `.chopro`, `.chordpro`, `.ly` | Fetch content, decode base64, render in `<pre>` with monospace font |
| **Guitar Pro** | `.gp3`–`.gp6`, `.gpx`, `.gp` | Show download prompt with Guitar Pro icon |
| **Power Tab** | `.ptb`, `.pbt`, `.pwt` | Show download prompt |
| **MuseScore / XML** | `.mscz`, `.mscx`, `.musicxml`, `.mxl`, `.xml` | Show download prompt |
| **PDF** | `.pdf` | Show download prompt |
| **Archives** | `.zip`, `.rar`, `.tar`, `.gz`, `.7z` | Show download prompt |

The `needsContent` flag controls whether the file content query is enabled:
```ts
const needsContent = isTextBased && !isBinary && !isPDF && !isArchive;
// Prevents unnecessary API calls for binary files
```

---

## Key Components in Detail

### AppSidebar (app-sidebar.tsx)
The outer sidebar shell. Renders the app branding at the top, delegates repo selection to `RepoSelector`, and file navigation to `FileBrowser`. No logic of its own — purely composition.

### FileBrowser (file-browser.tsx)
Manages the navigation state:
- `currentPath` — the directory currently being viewed
- `searchQuery` — filters the displayed items by name
- Breadcrumb trail — click any segment to jump back to that folder
- Home/Back/Refresh buttons
- Items sorted: directories first, then files alphabetically
- Each item shows a type badge (Guitar Pro, ChordPro, etc.) if it is a recognized tab format

### RepoSelector (repo-selector.tsx)
A dialog that:
1. Lists the authenticated user's GitHub repositories
2. Lets the user type a custom `owner/repo` path
3. Validates the repo is accessible before connecting
4. Stores the selected repo in parent state in `home.tsx`

### TabViewer (tab-viewer.tsx)
The main content area. Given a `GitHubItem`:
- Shows file name, path, and format badge in the header
- For text files: renders content with adjustable font size (zoom in/out/reset) and a copy-to-clipboard button
- For binary/PDF/archive files: renders a prompt explaining the format and offering a download link
- Always shows a download button and an "open in GitHub" external link button

### ThemeToggle (theme-toggle.tsx)
A sun/moon icon button that toggles the `dark` class on `<html>`, persisted to `localStorage`. Works automatically with Tailwind's `darkMode: ["class"]` configuration.

---

## Supported File Formats

### Text-Based (viewed in browser)
| Extension | Format |
|-----------|--------|
| `.txt`, `.tab` | Plain text tabs |
| `.cho`, `.crd`, `.chopro`, `.chordpro` | ChordPro format |
| `.ly` | LilyPond music notation |

### Binary (download only)
| Extension | Format | App to open |
|-----------|--------|-------------|
| `.gp3`–`.gp6`, `.gpx`, `.gp` | Guitar Pro | Guitar Pro, TuxGuitar |
| `.ptb`, `.pbt`, `.pwt` | Power Tab | Power Tab Editor |
| `.mscz`, `.mscx` | MuseScore | MuseScore |
| `.musicxml`, `.mxl`, `.xml` | MusicXML | MuseScore, Finale, Sibelius |
| `.tux` | TuxGuitar native | TuxGuitar |
| `.tef` | Tabledit | Tabledit |
| `.pdf` | PDF | Any PDF reader |
| `.zip`, `.rar`, `.tar`, `.gz`, `.7z` | Archives | 7-Zip, WinRAR, macOS Archive Utility |

---

## Running the App Locally (on Replit)

1. Make sure the **GitHub integration** is connected in your Replit account.
2. Click **Run** — the `npm run dev` workflow starts both the Vite dev server and Express backend on port 5000.
3. The app auto-connects to `Riffjordan12/guitar-tabs`. You can switch repos using the repository selector at the top of the sidebar.

---

## API Reference

### GET /api/github/repos
Returns the authenticated user's repositories, sorted by last updated date.

**Response:**
```json
[
  { "id": 123, "name": "guitar-tabs", "full_name": "user/guitar-tabs", ... }
]
```

### GET /api/github/repo/:owner/:repo
Returns info for a specific repository.

**Response:**
```json
{ "owner": "Riffjordan12", "name": "guitar-tabs", "fullName": "Riffjordan12/guitar-tabs", "defaultBranch": "main" }
```

### GET /api/github/contents/:owner/:repo?path=
Lists files and directories at the given path.

**Query params:** `path` (optional, default: root)

**Response:**
```json
{
  "items": [
    { "name": "Hotel California.gp5", "path": "_alex mirko/Hotel California.gp5", "type": "file", "size": 24500, "downloadUrl": "https://..." }
  ],
  "path": "_alex mirko",
  "repo": { "owner": "Riffjordan12", "name": "guitar-tabs" }
}
```

### GET /api/github/file/:owner/:repo?path=
Returns the base64-encoded content of a text file.

**Query params:** `path` (required)

**Response:**
```json
{ "name": "tabs.txt", "path": "tabs.txt", "content": "base64string...", "encoding": "base64", "size": 1234, "sha": "abc123" }
```

---

## Testing Attributes

Every interactive element has a `data-testid` attribute for automated testing:

| Element | Test ID |
|---------|---------|
| File list container | `file-list` |
| Loading skeleton | `file-list-loading` |
| Search input | `input-search` |
| Individual file row | `file-item-{filename}` |
| Home button | `button-home` |
| Back button | `button-back` |
| Refresh button | `button-refresh` |
| Zoom in | `button-zoom-in` |
| Zoom out | `button-zoom-out` |
| Reset zoom | `button-zoom-reset` |
| Copy button | `button-copy` |
| Download button | `button-download` |
| Open in GitHub | `button-external` |
| Binary file prompt | `binary-file-prompt` |
| PDF file prompt | `pdf-file-prompt` |
| Archive file prompt | `archive-file-prompt` |
| Rendered tab text | `text-tab-content` |
| Empty state | `empty-state` |
| Error state | `error-state` |

---

## Design Decisions

**Why auto-connect to `Riffjordan12/guitar-tabs`?**
The app's primary user is the repo owner. Pre-connecting removes the friction of manually typing the repo on every visit.

**Why not render PDFs in the browser?**
PDF rendering requires large libraries (pdf.js). A download prompt is more lightweight and opens the PDF in the user's preferred reader, which usually has better rendering than a browser embed.

**Why not fetch content for binary files?**
Binary files served via the GitHub API's contents endpoint are base64-encoded blobs. Fetching them would waste API quota and bandwidth just to show a garbled download prompt. The `needsContent` flag disables the query entirely for any non-text format.

**Why not cache the Octokit client?**
GitHub OAuth tokens have a short expiry. Reusing an Octokit instance created with a stale token would cause 401 errors. A fresh client is created per request to guarantee the token is valid.

**Why are types in shared/schema.ts?**
Placing shared interfaces in one place ensures the server's API response shape and the frontend's expected type are always in sync. TypeScript will catch any mismatch at compile time.
