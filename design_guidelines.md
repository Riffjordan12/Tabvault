# Design Guidelines: Guitar Tab Manager & Viewer

## Design Approach
**System-Based Design** using Material Design principles, optimized for document management and viewing. This utility-focused application prioritizes clarity, efficient navigation, and content readability over visual embellishment.

## Core Design Principles
- **Content-First**: Tab content is the star; UI recedes to support viewing and navigation
- **Scannable Hierarchy**: Clear visual distinction between file lists, metadata, and content
- **Efficient Navigation**: Quick access to search, filters, and GitHub sync

## Typography
- **Headings**: Inter or Roboto - 600 weight
  - H1: text-2xl (file/section titles)
  - H2: text-xl (panel headers)
  - H3: text-lg (metadata labels)
- **Body**: Inter or Roboto - 400 weight, text-base for lists and metadata
- **Tab Content**: JetBrains Mono or Courier New - monospace for authentic tab display, text-sm to text-base

## Layout System
**Spacing Units**: Consistently use Tailwind spacing of 2, 3, 4, 6, 8, 12, 16
- Component padding: p-4 to p-6
- Section gaps: gap-4 to gap-8
- Margins: m-2 to m-4 for tight spacing, m-8 for section separation

**Application Structure**:
- **Three-Panel Layout** (Desktop):
  - Left Sidebar (w-64 to w-80): File browser with search, filters, GitHub repo selector
  - Center Panel (flex-1): Primary tab viewer with toolbar
  - Right Sidebar (w-64, collapsible): File metadata, tags, recent files
- **Responsive**: Stack to single column on mobile with bottom navigation

## Component Library

### Navigation & File Management
- **Top Bar**: Search input with keyboard shortcut display (⌘K), GitHub sync button with status indicator, view mode toggles
- **File Browser**: Tree view with file type icons, expandable folders, file size/date metadata, drag-to-reorder support
- **Filters**: Checkbox groups for file types (GP3-6, PDF, TAB, etc.), tag filtering, date range picker

### Document Viewer
- **Viewer Toolbar**: Zoom controls, page navigation (for multi-page), download, print, favorite star
- **Tab Renderer**: 
  - Monospace text display with syntax highlighting for .tab files
  - PDF/Image viewer with pan/zoom
  - Specialized renderers for Guitar Pro, PowerTab (display as formatted tab)
- **Split View Option**: Compare two tabs side-by-side

### GitHub Integration
- **Repo Connection Card**: Repository URL input, branch selector, sync status badge, last sync timestamp
- **Commit List**: Recent commits affecting tabs with clickable file changes
- **Pull/Push Actions**: Clear buttons with confirmation modals for destructive actions

### Data Display
- **File Cards** (Grid View): Thumbnail preview, filename, file type badge, star rating, tags
- **List View**: Compact rows with sortable columns (name, type, date, size)
- **Empty States**: Friendly illustrations with CTA to add first tab or connect GitHub

## Visual Hierarchy
- **Z-Index Layers**: Modals (50) > Dropdowns (40) > Sticky headers (30) > Sidebars (20) > Content (10)
- **Elevation**: Subtle shadows on cards (shadow-sm), panels (shadow-md), modals (shadow-xl)
- **Borders**: Use border-gray-200 (light mode) for subtle separation between panels

## Interactions
- **Hover States**: Slight background change on file list items, scale-105 on action buttons
- **Active States**: Border highlight on selected file
- **Loading**: Skeleton screens for file lists, spinner for document loading
- **Animations**: Minimal - smooth transitions (transition-all duration-200) for panel expansions only

## No Images Required
This is a utility application where imagery would distract from content. No hero section or decorative images needed. Focus on clean, functional UI with icon-based visual communication.

## Accessibility
- Keyboard navigation for entire file tree (arrow keys, Enter to open)
- Focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Screen reader announcements for file operations and sync status