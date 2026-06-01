# CodeReview AI 🤖

AI-powered code review CLI tool that helps developers catch issues early and maintain code quality.

[![npm version](https://badge.fury.io/js/codereview-ai.svg)](https://www.npmjs.com/package/codereview-ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- 🔍 **Automated Code Review** - AI-powered analysis of your code changes
- 🚀 **Multiple Review Modes** - Review staged changes, unstaged changes, PR diffs, or specific files
- 🎯 **Customizable Focus Areas** - Security, performance, maintainability, best practices
- 📊 **Structured Output** - Text, JSON, or Markdown formats
- 🔧 **Easy Configuration** - Config file or environment variables
- 🌐 **Multi-Model Support** - Works with OpenAI GPT-4, GPT-4o, and compatible APIs

## Installation

```bash
npm install -g codereview-ai
```

Or use with npx (no installation):

```bash
npx codereview-ai --help
```

## Quick Start

1. **Set up your API key:**
   ```bash
   export OPENAI_API_KEY=your_api_key_here
   ```

2. **Initialize configuration (optional):**
   ```bash
   codereview init
   ```

3. **Review your staged changes:**
   ```bash
   codereview staged
   ```

## Usage

### Commands

#### `codereview staged`
Review staged changes (files added with `git add`):
```bash
codereview staged
codereview staged --output markdown --model gpt-4o
```

#### `codereview diff`
Review unstaged changes:
```bash
codereview diff
```

#### `codereview pr <base> [head]`
Review changes between branches (useful for PR review):
```bash
codereview pr main
codereview pr main feature-branch
```

#### `codereview file <path>`
Review a specific file:
```bash
codereview file src/index.ts
```

#### `codereview init`
Create a configuration file in the current directory.

### Options

| Option | Description |
|--------|-------------|
| `-c, --config <path>` | Path to config file |
| `-m, --model <model>` | AI model to use (gpt-4o-mini, gpt-4o, etc.) |
| `-o, --output <format>` | Output format: `text`, `json`, `markdown` |
| `-f, --focus <areas...>` | Focus areas: security, performance, maintainability, style |
| `-v, --verbose` | Verbose output |

## Configuration

Create a `.codereviewrc.json` file in your project root:

```json
{
  "model": "gpt-4o-mini",
  "maxTokens": 4000,
  "temperature": 0.3,
  "reviewFocus": ["security", "performance", "maintainability", "best-practices"],
  "ignorePatterns": ["node_modules/**", "dist/**", "*.lock"],
  "outputFormat": "text"
}
```

### Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required)
- `CODEREVIEW_MODEL` - Default model to use
- `CODEREVIEW_BASE_URL` - Custom API base URL (for OpenAI-compatible APIs)

## Git Hook Integration

Add to your pre-commit hook to review code before committing:

```bash
#!/bin/sh
# .git/hooks/pre-commit

codereview staged
```

Or use with [husky](https://typicode.github.io/husky/):

```bash
npx husky add .husky/pre-commit "codereview staged"
```

## GitHub Actions Integration

Create `.github/workflows/codereview.yml`:

```yaml
name: AI Code Review

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install CodeReview AI
        run: npm install -g codereview-ai

      - name: Run Code Review
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: codereview pr origin/${{ github.base_ref }} --output markdown
```

## Example Output

```
════════════════════════════════════════════════════════════
  AI Code Review Report
════════════════════════════════════════════════════════════

  Overall Score: 85/100

📋 Summary
  Good code quality with minor improvements suggested. The changes
  are well-structured and follow best practices.

🔍 Issues Found

  Warnings:
    🟡 [maintainability] Consider extracting this logic into a separate function
    🟡 [performance] Potential N+1 query pattern detected

💡 Suggestions
  1. Add unit tests for the new functionality
  2. Update documentation to reflect API changes

════════════════════════════════════════════════════════════
```

## API Usage

You can also use CodeReview AI programmatically:

```typescript
import { CodeReviewer, loadConfig } from 'codereview-ai';

const config = loadConfig();
const reviewer = new CodeReviewer(config);

const result = await reviewer.reviewFile('src/index.ts', fileContent);
console.log(result.score);
console.log(result.issues);
```

## Supported Models

- OpenAI: `gpt-4o`, `gpt-4o-mini`, `gpt-4-turbo`
- Any OpenAI-compatible API (via `baseURL` config)

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Roadmap

- [ ] VS Code extension
- [ ] Support for more AI providers (Anthropic, Google, etc.)
- [ ] Custom review rules and policies
- [ ] Team collaboration features
- [ ] Code review history and analytics

## License

MIT © [Your Name](https://github.com/yourusername)

## Acknowledgments

Built with:
- [OpenAI](https://openai.com/) - AI model provider
- [Commander.js](https://github.com/tj/commander.js/) - CLI framework
- [simple-git](https://github.com/steveukx/git-js) - Git integration
