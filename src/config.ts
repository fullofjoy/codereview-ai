import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { ReviewConfig } from './types';

const DEFAULT_CONFIG: ReviewConfig = {
  model: 'gpt-4o-mini',
  maxTokens: 4000,
  temperature: 0.3,
  reviewFocus: ['security', 'performance', 'maintainability', 'best-practices'],
  ignorePatterns: ['node_modules/**', 'dist/**', '*.lock', '*.min.js', '*.min.css'],
  outputFormat: 'text',
};

export function loadConfig(configPath?: string): ReviewConfig {
  const configFiles = [
    configPath,
    '.codereviewrc.json',
    '.codereviewrc',
    'codereview.config.json',
  ].filter(Boolean) as string[];

  for (const file of configFiles) {
    const fullPath = resolve(file);
    if (existsSync(fullPath)) {
      try {
        const content = readFileSync(fullPath, 'utf-8');
        const userConfig = JSON.parse(content);
        return { ...DEFAULT_CONFIG, ...userConfig };
      } catch (error) {
        console.warn(`Warning: Failed to parse config file ${file}`);
      }
    }
  }

  // Try to load from environment variables
  const envConfig: Partial<ReviewConfig> = {};
  if (process.env.OPENAI_API_KEY) {
    envConfig.openaiApiKey = process.env.OPENAI_API_KEY;
  }
  if (process.env.CODEREVIEW_MODEL) {
    envConfig.model = process.env.CODEREVIEW_MODEL;
  }
  if (process.env.CODEREVIEW_BASE_URL) {
    envConfig.baseURL = process.env.CODEREVIEW_BASE_URL;
  }

  return { ...DEFAULT_CONFIG, ...envConfig };
}

export function getConfig(): ReviewConfig {
  return loadConfig();
}
