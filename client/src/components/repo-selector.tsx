import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  GitBranch, 
  Github, 
  Star, 
  Clock,
  Check,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import type { GitHubRepo } from "@shared/schema";

interface RepoSelectorProps {
  selectedRepo: GitHubRepo | null;
  onRepoSelect: (repo: GitHubRepo) => void;
}

interface RepoItem {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  default_branch: string;
  stargazers_count: number;
  updated_at: string;
  private: boolean;
}

export function RepoSelector({ selectedRepo, onRepoSelect }: RepoSelectorProps) {
  const [open, setOpen] = useState(false);
  const [customUrl, setCustomUrl] = useState("https://github.com/Riffjordan12/guitar-tabs");

  const { data: repos, isLoading, error, refetch, isFetching } = useQuery<RepoItem[]>({
    queryKey: [`/api/github/repos`],
  });

  const handleRepoClick = (repo: RepoItem) => {
    onRepoSelect({
      owner: repo.owner.login,
      name: repo.name,
      fullName: repo.full_name,
      defaultBranch: repo.default_branch,
      lastSync: new Date().toISOString(),
    });
    setOpen(false);
  };

  const handleCustomUrl = () => {
    const match = customUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (match) {
      onRepoSelect({
        owner: match[1],
        name: match[2].replace('.git', ''),
        fullName: `${match[1]}/${match[2].replace('.git', '')}`,
        defaultBranch: 'main',
        lastSync: new Date().toISOString(),
      });
      setOpen(false);
    }
  };

  return (
    <div className="p-4 border-b">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            className="w-full justify-start gap-2"
            data-testid="button-select-repo"
          >
            <Github className="h-4 w-4" />
            {selectedRepo ? (
              <span className="truncate">{selectedRepo.fullName}</span>
            ) : (
              <span className="text-muted-foreground">Select Repository</span>
            )}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Github className="h-5 w-5" />
              Select Repository
            </DialogTitle>
            <DialogDescription>
              Choose a repository containing your guitar tabs
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Custom Repository URL</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Input
                  placeholder="https://github.com/owner/repo"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  data-testid="input-custom-repo"
                />
                <Button 
                  onClick={handleCustomUrl} 
                  className="w-full"
                  data-testid="button-connect-custom"
                >
                  Connect Repository
                </Button>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Your Repositories</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => refetch()}
                disabled={isFetching}
              >
                <RefreshCw className={`h-4 w-4 mr-1 ${isFetching ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <ScrollArea className="h-64">
              {isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-md border">
                      <Skeleton className="h-8 w-8 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <AlertCircle className="h-10 w-10 mb-2" />
                  <p className="text-sm">Failed to load repositories</p>
                </div>
              ) : repos && repos.length > 0 ? (
                <div className="space-y-2">
                  {repos.map((repo) => (
                    <button
                      key={repo.id}
                      onClick={() => handleRepoClick(repo)}
                      className="w-full flex items-center gap-3 p-3 rounded-md border text-left hover-elevate active-elevate-2 transition-colors"
                      data-testid={`repo-item-${repo.name}`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">{repo.full_name}</span>
                          {repo.private && (
                            <Badge variant="secondary" className="text-xs">Private</Badge>
                          )}
                          {selectedRepo?.fullName === repo.full_name && (
                            <Check className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <GitBranch className="h-3 w-3" />
                            {repo.default_branch}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {repo.stargazers_count}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(repo.updated_at)}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <Github className="h-10 w-10 mb-2 opacity-50" />
                  <p className="text-sm">No repositories found</p>
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      {selectedRepo && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {selectedRepo.lastSync && (
            <span>Last synced {formatRelativeTime(selectedRepo.lastSync)}</span>
          )}
        </div>
      )}
    </div>
  );
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
