import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Tab file types supported
export const TAB_FILE_EXTENSIONS = [
  'gp3', 'gp4', 'gp5', 'gp6', 'gp7', 'gpx', 'gp',
  'pdf', 'txt', 'tab', 'tux', 'tef',
  'pbt', 'pwt', 'ptb',
  'mscz', 'mscx', 'musicxml', 'mxl', 'xml',
  'ly',
  'cho', 'crd', 'chopro', 'chordpro',
  'zip', 'rar', 'tar', 'gz', '7z'
] as const;

export type TabFileExtension = typeof TAB_FILE_EXTENSIONS[number];

// GitHub repository info
export interface GitHubRepo {
  owner: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  lastSync?: string;
}

// GitHub file/directory item
export interface GitHubItem {
  name: string;
  path: string;
  sha: string;
  size: number;
  type: 'file' | 'dir';
  downloadUrl?: string;
  extension?: string;
}

// Tab file with metadata
export interface TabFile {
  id: string;
  name: string;
  path: string;
  extension: string;
  size: number;
  sha: string;
  downloadUrl?: string;
  content?: string;
  lastModified?: string;
}

// File content response
export interface FileContent {
  name: string;
  path: string;
  content: string;
  encoding: 'base64' | 'utf-8';
  size: number;
  sha: string;
  type: string;
}

// API response types
export interface GitHubContentsResponse {
  items: GitHubItem[];
  path: string;
  repo: GitHubRepo;
}

export interface GitHubFileResponse {
  file: TabFile;
  content: string;
  encoding: string;
}

// Helper to check if file is a tab file
export function isTabFile(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase();
  return ext ? TAB_FILE_EXTENSIONS.includes(ext as TabFileExtension) : false;
}

// Helper to get file extension
export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

// Helper to get file type category
export function getFileCategory(extension: string): string {
  const ext = extension.toLowerCase();
  if (['gp3', 'gp4', 'gp5', 'gp6', 'gp7', 'gpx', 'gp'].includes(ext)) return 'Guitar Pro';
  if (['ptb', 'pbt', 'pwt'].includes(ext)) return 'Power Tab';
  if (['mscz', 'mscx', 'musicxml', 'mxl', 'xml'].includes(ext)) return 'MuseScore';
  if (['ly'].includes(ext)) return 'LilyPond';
  if (['cho', 'crd', 'chopro', 'chordpro'].includes(ext)) return 'ChordPro';
  if (['tux'].includes(ext)) return 'TuxGuitar';
  if (['tef'].includes(ext)) return 'Tabledit';
  if (['tab', 'txt'].includes(ext)) return 'Text Tab';
  if (['pdf'].includes(ext)) return 'PDF';
  if (['zip', 'rar', 'tar', 'gz', '7z'].includes(ext)) return 'Archive';
  return 'Other';
}
