import { useState, useEffect } from "react";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { TabViewer } from "@/components/tab-viewer";
import { ThemeToggle } from "@/components/theme-toggle";
import { ToolsDialog } from "@/components/tools-dialog";
import { SongsterrSearch } from "@/components/songsterr-search";
import { LibraryDialog } from "@/components/library-dialog";
import { Button } from "@/components/ui/button";
import { 
  Github, 
  ExternalLink
} from "lucide-react";
import type { GitHubRepo, GitHubItem } from "@shared/schema";
import { getFileExtension } from "@shared/schema";
import { useLibrary, type LibraryEntry } from "@/lib/library";

export default function Home() {
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [selectedFile, setSelectedFile] = useState<GitHubItem | null>(null);
  const { addRecent } = useLibrary();

  // Auto-connect to the default repository
  useEffect(() => {
    if (!selectedRepo) {
      setSelectedRepo({
        owner: "Riffjordan12",
        name: "guitar-tabs",
        fullName: "Riffjordan12/guitar-tabs",
        defaultBranch: "main",
        lastSync: new Date().toISOString(),
      });
    }
  }, []);

  // Track recently viewed files
  useEffect(() => {
    if (selectedFile && selectedFile.type === "file" && selectedRepo) {
      addRecent({
        owner: selectedRepo.owner,
        repo: selectedRepo.name,
        path: selectedFile.path,
        name: selectedFile.name,
        extension: getFileExtension(selectedFile.name),
      });
    }
  }, [selectedFile, selectedRepo, addRecent]);

  const handleRepoSelect = (repo: GitHubRepo) => {
    setSelectedRepo(repo);
    setSelectedFile(null);
  };

  const handleFileSelect = (file: GitHubItem) => {
    if (file.type === 'file') {
      setSelectedFile(file);
    }
  };

  const handleLibrarySelect = (entry: LibraryEntry) => {
    setSelectedRepo({
      owner: entry.owner,
      name: entry.repo,
      fullName: `${entry.owner}/${entry.repo}`,
      defaultBranch: "main",
    });
    setSelectedFile({
      name: entry.name,
      path: entry.path,
      sha: "",
      size: 0,
      type: "file",
      downloadUrl: `https://raw.githubusercontent.com/${entry.owner}/${entry.repo}/HEAD/${entry.path}`,
      extension: entry.extension,
    });
  };

  const sidebarStyle = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          selectedRepo={selectedRepo}
          onRepoSelect={handleRepoSelect}
          onFileSelect={handleFileSelect}
          selectedFile={selectedFile}
        />
        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              {selectedRepo && (
                <div className="flex items-center gap-2 text-sm">
                  <Github className="h-4 w-4" />
                  <span className="font-medium hidden sm:inline">{selectedRepo.fullName}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => window.open(`https://github.com/${selectedRepo.fullName}`, '_blank')}
                    data-testid="button-open-github"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <SongsterrSearch />
              <ToolsDialog />
              <LibraryDialog onSelectEntry={handleLibrarySelect} />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-hidden">
            <TabViewer 
              file={selectedFile} 
              owner={selectedRepo?.owner || ''} 
              repo={selectedRepo?.name || ''} 
            />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
