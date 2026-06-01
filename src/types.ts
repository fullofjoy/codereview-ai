export interface ReviewConfig {
  openaiApiKey?: string;
  model?: string;
  baseURL?: string;
  maxTokens?: number;
  temperature?: number;
  reviewFocus?: string[];
  ignorePatterns?: string[];
  outputFormat?: 'text' | 'json' | 'markdown';
}

export interface ReviewResult {
  summary: string;
  issues: CodeIssue[];
  suggestions: string[];
  score: number;
}

export interface CodeIssue {
  severity: 'critical' | 'warning' | 'info';
  category: string;
  message: string;
  line?: number;
  file?: string;
}

export interface GitDiff {
  fileName: string;
  oldPath?: string;
  newPath?: string;
  additions: number;
  deletions: number;
  diff: string;
  isNewFile: boolean;
  isDeleted: boolean;
}

export interface ReviewOptions {
  config?: string;
  model?: string;
  output?: 'text' | 'json' | 'markdown';
  focus?: string[];
  verbose?: boolean;
}
