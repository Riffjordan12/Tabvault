// GitHub Integration - Using Replit GitHub Connection
import { Octokit } from '@octokit/rest';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
export async function getUncachableGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

// Get repository contents at a specific path
export async function getRepoContents(owner: string, repo: string, path: string = '') {
  const octokit = await getUncachableGitHubClient();
  
  const response = await octokit.repos.getContent({
    owner,
    repo,
    path: path || '',
  });
  
  return response.data;
}

// Get a specific file's content
export async function getFileContent(owner: string, repo: string, path: string) {
  const octokit = await getUncachableGitHubClient();
  
  const response = await octokit.repos.getContent({
    owner,
    repo,
    path,
  });
  
  return response.data;
}

// Get the raw bytes of a file (for binary formats like Guitar Pro)
export async function getRawFileBytes(
  owner: string,
  repo: string,
  path: string,
): Promise<Buffer> {
  const octokit = await getUncachableGitHubClient();

  const response = await octokit.repos.getContent({ owner, repo, path });
  const data = response.data;

  if (Array.isArray(data) || data.type !== "file") {
    throw new Error("Path is not a file");
  }

  // Small files (<1MB) include base64 content directly
  if (data.content) {
    return Buffer.from(data.content, "base64");
  }

  // Larger files: fetch the blob by sha (supports up to 100MB)
  const blob = await octokit.git.getBlob({
    owner,
    repo,
    file_sha: data.sha,
  });
  return Buffer.from(blob.data.content, blob.data.encoding as BufferEncoding);
}

// Get repository info
export async function getRepoInfo(owner: string, repo: string) {
  const octokit = await getUncachableGitHubClient();
  
  const response = await octokit.repos.get({
    owner,
    repo,
  });
  
  return response.data;
}

// List user's repositories
export async function listUserRepos() {
  const octokit = await getUncachableGitHubClient();
  
  const response = await octokit.repos.listForAuthenticatedUser({
    sort: 'updated',
    per_page: 100,
  });
  
  return response.data;
}

// Search for files in a repository
export async function searchRepoFiles(owner: string, repo: string, query: string) {
  const octokit = await getUncachableGitHubClient();
  
  const response = await octokit.search.code({
    q: `${query} repo:${owner}/${repo}`,
    per_page: 50,
  });
  
  return response.data;
}
