import { useQuery } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FileIcon } from "./file-icon";
import { AlphaTabPlayer } from "./alphatab-player";
import {
  Download,
  ExternalLink,
  FileText,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Copy,
  Check,
  AlertCircle,
  Music,
  Star,
  ListPlus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import type { GitHubItem } from "@shared/schema";
import { getFileExtension, getFileCategory } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useLibrary, type LibraryEntry } from "@/lib/library";
import { cn } from "@/lib/utils";

interface TabViewerProps {
  file: GitHubItem | null;
  owner: string;
  repo: string;
}

export function TabViewer({ file, owner, repo }: TabViewerProps) {
  const [fontSize, setFontSize] = useState(14);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { isFavorite, toggleFavorite, setlists, addToSetlist } = useLibrary();

  const ext = file ? getFileExtension(file.name) : '';
  const category = ext ? getFileCategory(ext) : '';
  const isTextBased = ['txt', 'tab', 'cho', 'crd', 'chopro', 'chordpro', 'ly'].includes(ext);
  const isPDF = ext === 'pdf';
  const isAlphaTab = ['gp3', 'gp4', 'gp5', 'gp6', 'gp7', 'gpx', 'gp', 'musicxml', 'mxl'].includes(ext);
  const isBinary = ['gp3', 'gp4', 'gp5', 'gp6', 'gpx', 'gp', 'ptb', 'pbt', 'pwt', 'mscz', 'mscx', 'tux', 'tef'].includes(ext);
  const isArchive = ['zip', 'rar', 'tar', 'gz', '7z'].includes(ext);
  const needsContent = isTextBased && !isBinary && !isPDF && !isArchive;

  const { data, isLoading, error } = useQuery<{ content: string; encoding: string }>({
    queryKey: [`/api/github/file/${owner}/${repo}?path=${encodeURIComponent(file?.path || '')}`],
    enabled: !!file && !!owner && !!repo && needsContent,
  });

  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground" data-testid="empty-state">
        <Music className="h-16 w-16 mb-4 opacity-30" />
        <h3 className="text-lg font-medium mb-2">No Tab Selected</h3>
        <p className="text-sm text-center max-w-xs">
          Select a tab file from the file browser to view its contents
        </p>
      </div>
    );
  }

  const handleDownload = () => {
    if (file.downloadUrl) {
      window.open(file.downloadUrl, '_blank');
    }
  };

  const handleCopy = async () => {
    if (data?.content && isTextBased) {
      try {
        const content = data.encoding === 'base64' 
          ? atob(data.content) 
          : data.content;
        await navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast({
          title: "Copied to clipboard",
          description: "Tab content has been copied",
        });
      } catch (err) {
        toast({
          title: "Failed to copy",
          description: "Could not copy content to clipboard",
          variant: "destructive",
        });
      }
    }
  };

  const handleZoomIn = () => setFontSize(prev => Math.min(prev + 2, 24));
  const handleZoomOut = () => setFontSize(prev => Math.max(prev - 2, 10));
  const handleResetZoom = () => setFontSize(14);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="p-6 space-y-4">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground" data-testid="error-state">
          <AlertCircle className="h-12 w-12 mb-3 text-destructive" />
          <p className="text-sm" data-testid="text-error">Failed to load file content</p>
        </div>
      );
    }

    if (isAlphaTab) {
      return (
        <AlphaTabPlayer
          key={`${owner}/${repo}:${file.path}`}
          owner={owner}
          repo={repo}
          path={file.path}
          fileName={file.name}
        />
      );
    }

    if (isBinary) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground p-6" data-testid="binary-file-prompt">
          <FileIcon extension={ext} className="h-16 w-16 mb-4" />
          <h3 className="text-lg font-medium mb-2" data-testid="text-file-type">{category} File</h3>
          <p className="text-sm text-center max-w-md mb-4" data-testid="text-download-hint">
            This is a binary {category} file. Download it to open with a compatible application like Guitar Pro, TuxGuitar, or MuseScore.
          </p>
          <Button onClick={handleDownload} data-testid="button-download-binary">
            <Download className="h-4 w-4 mr-2" />
            Download File
          </Button>
        </div>
      );
    }

    if (isArchive) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground p-6" data-testid="archive-file-prompt">
          <FileIcon extension={ext} className="h-16 w-16 mb-4" />
          <h3 className="text-lg font-medium mb-2" data-testid="text-file-type">Archive File</h3>
          <p className="text-sm text-center max-w-md mb-4" data-testid="text-download-hint">
            This is a compressed archive. Download it to extract and view the contents.
          </p>
          <Button onClick={handleDownload} data-testid="button-download-archive">
            <Download className="h-4 w-4 mr-2" />
            Download Archive
          </Button>
        </div>
      );
    }

    if (isPDF) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground p-6" data-testid="pdf-file-prompt">
          <FileIcon extension={ext} className="h-16 w-16 mb-4" />
          <h3 className="text-lg font-medium mb-2" data-testid="text-file-type">PDF Document</h3>
          <p className="text-sm text-center max-w-md mb-4" data-testid="text-download-hint">
            Download the PDF to view it in your preferred PDF reader.
          </p>
          <Button onClick={handleDownload} data-testid="button-download-pdf">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      );
    }

    if (isTextBased && data?.content) {
      const content = data.encoding === 'base64' 
        ? atob(data.content) 
        : data.content;

      return (
        <ScrollArea className="h-full">
          <pre 
            className="p-6 font-mono whitespace-pre overflow-x-auto"
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.6 }}
            data-testid="text-tab-content"
          >
            {content}
          </pre>
        </ScrollArea>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground" data-testid="no-preview-state">
        <FileText className="h-12 w-12 mb-3 opacity-50" />
        <p className="text-sm" data-testid="text-no-preview">No preview available</p>
        {file.downloadUrl && (
          <Button onClick={handleDownload} className="mt-4" data-testid="button-download-fallback">
            <Download className="h-4 w-4 mr-2" />
            Download File
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 p-4 border-b flex-wrap">
        <div className="flex items-center gap-3 min-w-0" data-testid="viewer-header-info">
          <FileIcon extension={ext} className="h-6 w-6 shrink-0" />
          <div className="min-w-0">
            <h2 className="font-medium truncate" data-testid="text-filename">{file.name}</h2>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-filepath">{file.path}</p>
          </div>
          <Badge variant="secondary" className="shrink-0" data-testid="badge-file-category">{category}</Badge>
        </div>

        <div className="flex items-center gap-1">
          {(() => {
            const entry: LibraryEntry = {
              owner,
              repo,
              path: file.path,
              name: file.name,
              extension: ext,
            };
            const favorited = isFavorite(entry);
            return (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleFavorite(entry)}
                  data-testid="button-favorite"
                  title={favorited ? "Remove from favorites" : "Add to favorites"}
                >
                  <Star className={cn("h-4 w-4", favorited && "fill-yellow-400 text-yellow-400")} />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid="button-add-setlist" title="Add to setlist">
                      <ListPlus className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Add to setlist</DropdownMenuLabel>
                    {setlists.length === 0 ? (
                      <DropdownMenuItem disabled data-testid="menu-no-setlists">
                        Create one in Library first
                      </DropdownMenuItem>
                    ) : (
                      setlists.map((s) => (
                        <DropdownMenuItem
                          key={s.id}
                          onClick={() => {
                            addToSetlist(s.id, entry);
                            toast({ title: "Added to setlist", description: s.name });
                          }}
                          data-testid={`menu-setlist-${s.id}`}
                        >
                          {s.name}
                        </DropdownMenuItem>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="w-px h-6 bg-border mx-1" />
              </>
            );
          })()}
          {isTextBased && (
            <>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleZoomOut}
                data-testid="button-zoom-out"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleResetZoom}
                data-testid="button-zoom-reset"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleZoomIn}
                data-testid="button-zoom-in"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-border mx-1" />
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleCopy}
                data-testid="button-copy"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleDownload}
            data-testid="button-download"
          >
            <Download className="h-4 w-4" />
          </Button>
          {file.downloadUrl && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => window.open(file.downloadUrl, '_blank')}
              data-testid="button-external"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-muted/30">
        {renderContent()}
      </div>
    </div>
  );
}
