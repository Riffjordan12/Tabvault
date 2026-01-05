import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { RepoSelector } from "./repo-selector";
import { FileBrowser } from "./file-browser";
import { Badge } from "@/components/ui/badge";
import { Music } from "lucide-react";
import type { GitHubRepo, GitHubItem } from "@shared/schema";

interface AppSidebarProps {
  selectedRepo: GitHubRepo | null;
  onRepoSelect: (repo: GitHubRepo) => void;
  onFileSelect: (file: GitHubItem) => void;
  selectedFile: GitHubItem | null;
}

export function AppSidebar({ 
  selectedRepo, 
  onRepoSelect, 
  onFileSelect,
  selectedFile 
}: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="border-b">
        <div className="flex items-center gap-2 px-4 py-3">
          <Music className="h-6 w-6 text-primary" />
          <div>
            <h1 className="font-semibold text-sm">Tab Viewer</h1>
            <p className="text-xs text-muted-foreground">Guitar tabs from GitHub</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="flex flex-col">
        <SidebarGroup className="p-0">
          <RepoSelector 
            selectedRepo={selectedRepo} 
            onRepoSelect={onRepoSelect} 
          />
        </SidebarGroup>

        {selectedRepo && (
          <SidebarGroup className="flex-1 overflow-hidden p-0">
            <SidebarGroupLabel className="px-4">
              <span>Files</span>
            </SidebarGroupLabel>
            <SidebarGroupContent className="flex-1 overflow-hidden">
              <FileBrowser
                owner={selectedRepo.owner}
                repo={selectedRepo.name}
                onFileSelect={onFileSelect}
                selectedPath={selectedFile?.path}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {!selectedRepo && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-muted-foreground">
            <Music className="h-12 w-12 mb-3 opacity-30" />
            <p className="text-sm text-center">
              Connect a GitHub repository to browse your guitar tabs
            </p>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
