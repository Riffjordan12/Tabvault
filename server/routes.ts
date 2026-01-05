import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  getRepoContents, 
  getFileContent, 
  getRepoInfo, 
  listUserRepos 
} from "./github";
import { isTabFile, getFileExtension } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // List user's repositories
  app.get('/api/github/repos', async (req, res) => {
    try {
      const repos = await listUserRepos();
      res.json(repos);
    } catch (error: any) {
      console.error('Error fetching repos:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch repositories' });
    }
  });

  // Get repository info
  app.get('/api/github/repo/:owner/:repo', async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const repoInfo = await getRepoInfo(owner, repo);
      res.json({
        owner: repoInfo.owner.login,
        name: repoInfo.name,
        fullName: repoInfo.full_name,
        defaultBranch: repoInfo.default_branch,
      });
    } catch (error: any) {
      console.error('Error fetching repo info:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch repository info' });
    }
  });

  // Get repository contents at a path
  app.get('/api/github/contents/:owner/:repo', async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const path = (req.query.path as string) || '';
      
      const contents = await getRepoContents(owner, repo, path);
      
      // Handle both array and single file response
      const items = Array.isArray(contents) ? contents : [contents];
      
      const mappedItems = items.map((item: any) => ({
        name: item.name,
        path: item.path,
        sha: item.sha,
        size: item.size || 0,
        type: item.type === 'dir' ? 'dir' : 'file',
        downloadUrl: item.download_url,
        extension: item.type === 'file' ? getFileExtension(item.name) : undefined,
      }));

      res.json({
        items: mappedItems,
        path,
        repo: { owner, name: repo, fullName: `${owner}/${repo}` },
      });
    } catch (error: any) {
      console.error('Error fetching contents:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch contents' });
    }
  });

  // Get file content
  app.get('/api/github/file/:owner/:repo', async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const path = req.query.path as string;
      
      if (!path) {
        return res.status(400).json({ error: 'Path is required' });
      }

      const fileData = await getFileContent(owner, repo, path);
      
      // Type guard for file content
      if (Array.isArray(fileData)) {
        return res.status(400).json({ error: 'Path is a directory, not a file' });
      }

      const content = (fileData as any).content || '';
      const encoding = (fileData as any).encoding || 'base64';

      res.json({
        name: (fileData as any).name,
        path: (fileData as any).path,
        sha: (fileData as any).sha,
        size: (fileData as any).size,
        content,
        encoding,
      });
    } catch (error: any) {
      console.error('Error fetching file:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch file' });
    }
  });

  return httpServer;
}
