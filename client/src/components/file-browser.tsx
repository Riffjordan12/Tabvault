import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { FileIcon } from "./file-icon";
import { 
  ChevronRight, 
  ChevronDown, 
  Search, 
  FolderOpen,
  ArrowLeft,
  RefreshCw,
  Home
} from "lucide-react";
import type { GitHubItem } from "@shared/schema";
import { getFileExtension, isTabFile, getFileCategory } from "@shared/schema";

interface FileBrowserProps {
  owner: string;
  repo: string;
  onFileSelect: (file: GitHubItem) => void;
  selectedPath?: string;
}

export function FileBrowser({ owner, repo, onFileSelect, selectedPath }: FileBrowserProps) {
  const [currentPath, setCurrentPath] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  const { data, isLoading, refetch, isFetching } = useQuery<{ items: GitHubItem[] }>({
    queryKey: [`/api/github/contents/${owner}/${repo}?path=${encodeURIComponent(currentPath)}`],
    enabled: !!owner && !!repo,
  });

  const items = data?.items || [];

  const filteredItems = items.filter(item => {
    if (!searchQuery) return true;
    return item.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (a.type === 'dir' && b.type !== 'dir') return -1;
    if (a.type !== 'dir' && b.type === 'dir') return 1;
    return a.name.localeCompare(b.name);
  });

  const handleItemClick = (item: GitHubItem) => {
    if (item.type === 'dir') {
      setCurrentPath(item.path);
    } else {
      onFileSelect(item);
    }
  };

  const handleBack = () => {
    const parts = currentPath.split('/');
    parts.pop();
    setCurrentPath(parts.join('/'));
  };

  const handleHome = () => {
    setCurrentPath("");
  };

  const pathParts = currentPath.split('/').filter(Boolean);

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b space-y-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleHome}
            disabled={!currentPath}
            data-testid="button-home"
          >
            <Home className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            disabled={!currentPath}
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => refetch()}
            disabled={isFetching}
            data-testid="button-refresh"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>

        {pathParts.length > 0 && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground overflow-x-auto">
            <button
              onClick={handleHome}
              className="hover-elevate active-elevate-2 px-1 py-0.5 rounded"
              data-testid="breadcrumb-root"
            >
              {repo}
            </button>
            {pathParts.map((part, index) => (
              <span key={index} className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                <button
                  onClick={() => {
                    const newPath = pathParts.slice(0, index + 1).join('/');
                    setCurrentPath(newPath);
                  }}
                  className="hover-elevate active-elevate-2 px-1 py-0.5 rounded"
                  data-testid={`breadcrumb-${part}`}
                >
                  {part}
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {isLoading ? (
            <div className="space-y-2" data-testid="file-list-loading">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <Skeleton className="h-5 w-5" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
            </div>
          ) : sortedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground" data-testid="file-list-empty">
              <FolderOpen className="h-12 w-12 mb-3 opacity-50" />
              <p className="text-sm" data-testid="text-no-files">No files found</p>
            </div>
          ) : (
            <div className="space-y-0.5" data-testid="file-list">
              {sortedItems.map((item) => {
                const ext = getFileExtension(item.name);
                const isTab = isTabFile(item.name);
                const category = ext ? getFileCategory(ext) : '';
                const isSelected = selectedPath === item.path;

                return (
                  <button
                    key={item.path}
                    onClick={() => handleItemClick(item)}
                    className={`w-full flex items-center gap-3 p-2 rounded-md text-left transition-colors hover-elevate active-elevate-2 ${
                      isSelected ? 'bg-accent' : ''
                    }`}
                    data-testid={`file-item-${item.name}`}
                  >
                    <FileIcon 
                      extension={ext} 
                      isDirectory={item.type === 'dir'} 
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate" data-testid={`text-filename-${item.name}`}>{item.name}</p>
                      {item.type === 'file' && item.size && (
                        <p className="text-xs text-muted-foreground" data-testid={`text-filesize-${item.name}`}>
                          {formatFileSize(item.size)}
                        </p>
                      )}
                    </div>
                    {item.type === 'file' && isTab && category && (
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {category}
                      </Badge>
                    )}
                    {item.type === 'dir' && (
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
