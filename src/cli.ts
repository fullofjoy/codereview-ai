#!/usr/bin/env node

import { Command } from 'commander';
import ora from 'ora';
import { loadConfig } from './config';
import { GitHelper } from './git';
import { CodeReviewer } from './reviewer';
import { OutputFormatter } from './formatter';
import { ReviewOptions } from './types';

const program = new Command();

program
  .name('codereview')
  .description('AI-powered code review CLI tool')
  .version('0.1.0');

program
  .command('staged')
  .description('Review staged changes')
  .option('-c, --config <path>', 'Path to config file')
  .option('-m, --model <model>', 'AI model to use')
  .option('-o, --output <format>', 'Output format: text, json, markdown', 'text')
  .option('-f, --focus <areas...>', 'Focus areas: security, performance, maintainability, style')
  .option('-v, --verbose', 'Verbose output')
  .action(async (options: ReviewOptions) => {
    const spinner = ora('Loading configuration...').start();
    
    try {
      const config = loadConfig(options.config);
      if (options.model) config.model = options.model;
      if (options.output) config.outputFormat = options.output;
      if (options.focus) config.reviewFocus = options.focus;
      
      spinner.text = 'Analyzing staged changes...';
      
      const git = new GitHelper();
      const isGitRepo = await git.isGitRepository();
      
      if (!isGitRepo) {
        spinner.fail('Not a git repository');
        process.exit(1);
      }
      
      const diff = await git.getStagedDiff();
      
      if (diff.length === 0) {
        spinner.fail('No staged changes found. Run "git add" first.');
        process.exit(1);
      }
      
      spinner.text = `Reviewing ${diff.length} file(s) with AI...`;
      
      const reviewer = new CodeReviewer(config);
      const result = await reviewer.reviewDiff(diff);
      
      spinner.succeed('Review complete!');
      
      const output = OutputFormatter.format(result, config.outputFormat || 'text');
      console.log('\n' + output);
      
      // Exit with error code if critical issues found
      const hasCritical = result.issues.some(i => i.severity === 'critical');
      if (hasCritical) {
        process.exit(1);
      }
    } catch (error) {
      spinner.fail(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('diff')
  .description('Review unstaged changes')
  .option('-c, --config <path>', 'Path to config file')
  .option('-m, --model <model>', 'AI model to use')
  .option('-o, --output <format>', 'Output format: text, json, markdown', 'text')
  .option('-f, --focus <areas...>', 'Focus areas')
  .action(async (options: ReviewOptions) => {
    const spinner = ora('Analyzing changes...').start();
    
    try {
      const config = loadConfig(options.config);
      if (options.model) config.model = options.model;
      if (options.output) config.outputFormat = options.output;
      if (options.focus) config.reviewFocus = options.focus;
      
      const git = new GitHelper();
      const diff = await git.getUnstagedDiff();
      
      if (diff.length === 0) {
        spinner.fail('No changes found.');
        process.exit(1);
      }
      
      spinner.text = `Reviewing ${diff.length} file(s)...`;
      
      const reviewer = new CodeReviewer(config);
      const result = await reviewer.reviewDiff(diff);
      
      spinner.succeed('Review complete!');
      console.log('\n' + OutputFormatter.format(result, config.outputFormat || 'text'));
    } catch (error) {
      spinner.fail(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('pr')
  .description('Review changes between branches (for PR review)')
  .argument('<base>', 'Base branch to compare against')
  .argument('[head]', 'Head branch (defaults to current branch)')
  .option('-c, --config <path>', 'Path to config file')
  .option('-m, --model <model>', 'AI model to use')
  .option('-o, --output <format>', 'Output format', 'text')
  .action(async (base: string, head: string | undefined, options: ReviewOptions) => {
    const spinner = ora(`Comparing ${base}...${head || 'current branch'}...`).start();
    
    try {
      const config = loadConfig(options.config);
      if (options.model) config.model = options.model;
      if (options.output) config.outputFormat = options.output;
      
      const git = new GitHelper();
      const diff = await git.getBranchDiff(base, head);
      
      if (diff.length === 0) {
        spinner.fail('No changes found between branches.');
        process.exit(1);
      }
      
      spinner.text = `Reviewing ${diff.length} file(s)...`;
      
      const reviewer = new CodeReviewer(config);
      const result = await reviewer.reviewDiff(diff);
      
      spinner.succeed('Review complete!');
      console.log('\n' + OutputFormatter.format(result, config.outputFormat || 'text'));
    } catch (error) {
      spinner.fail(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('file')
  .description('Review a specific file')
  .argument('<path>', 'Path to file')
  .option('-c, --config <path>', 'Path to config file')
  .option('-m, --model <model>', 'AI model to use')
  .option('-o, --output <format>', 'Output format', 'text')
  .action(async (filePath: string, options: ReviewOptions) => {
    const spinner = ora('Reading file...').start();
    
    try {
      const config = loadConfig(options.config);
      if (options.model) config.model = options.model;
      if (options.output) config.outputFormat = options.output;
      
      const fs = await import('fs');
      const content = fs.readFileSync(filePath, 'utf-8');
      
      spinner.text = 'Reviewing file...';
      
      const reviewer = new CodeReviewer(config);
      const result = await reviewer.reviewFile(filePath, content);
      
      spinner.succeed('Review complete!');
      console.log('\n' + OutputFormatter.format(result, config.outputFormat || 'text'));
    } catch (error) {
      spinner.fail(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('init')
  .description('Initialize configuration file')
  .action(async () => {
    const spinner = ora('Creating configuration file...').start();
    
    try {
      const fs = await import('fs');
      const path = await import('path');
      
      const configPath = path.resolve('.codereviewrc.json');
      
      if (fs.existsSync(configPath)) {
        spinner.fail('Configuration file already exists');
        return;
      }
      
      const defaultConfig = {
        model: 'gpt-4o-mini',
        maxTokens: 4000,
        temperature: 0.3,
        reviewFocus: ['security', 'performance', 'maintainability', 'best-practices'],
        ignorePatterns: ['node_modules/**', 'dist/**', '*.lock'],
        outputFormat: 'text',
      };
      
      fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
      spinner.succeed('Created .codereviewrc.json');
      
      console.log('\n' + 'Next steps:');
      console.log('  1. Set your OpenAI API key: export OPENAI_API_KEY=your_key');
      console.log('  2. Run "codereview staged" to review staged changes');
      console.log('  3. Edit .codereviewrc.json to customize settings');
    } catch (error) {
      spinner.fail(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program.parse();
