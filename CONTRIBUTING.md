# Contributing to CodeReview AI

Thank you for your interest in contributing to CodeReview AI! This document provides guidelines and instructions for contributing.

## Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/codereview-ai.git
   cd codereview-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the project:**
   ```bash
   npm run build
   ```

4. **Run tests:**
   ```bash
   npm test
   ```

## Project Structure

```
codereview-ai/
├── src/
│   ├── cli.ts          # CLI entry point and commands
│   ├── config.ts       # Configuration loading
│   ├── git.ts          # Git operations helper
│   ├── reviewer.ts     # AI review logic
│   ├── formatter.ts    # Output formatting
│   ├── types.ts        # TypeScript types
│   └── index.ts        # Public API exports
├── tests/              # Test files
├── package.json
├── tsconfig.json
└── README.md
```

## Development Workflow

### Making Changes

1. Create a new branch for your feature or fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes and ensure:
   - Code follows the existing style
   - All tests pass
   - New features include tests
   - Documentation is updated if needed

3. Build and test locally:
   ```bash
   npm run build
   npm test
   npm run lint
   ```

### Code Style

- Use TypeScript strict mode
- Follow ESLint rules
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Keep functions focused and small

### Testing

- Write tests for new features
- Ensure existing tests pass
- Aim for good test coverage
- Test edge cases and error conditions

### Commit Messages

Follow conventional commits format:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Test changes
- `chore:` Build process or auxiliary tool changes

Example:
```
feat: add support for custom review rules

- Add ReviewRule interface
- Implement rule engine in reviewer.ts
- Add tests for rule matching
```

## Pull Request Process

1. **Before submitting:**
   - Ensure all tests pass
   - Update documentation if needed
   - Add entry to CHANGELOG.md
   - Rebase on latest main branch

2. **PR Description should include:**
   - What changes were made
   - Why the changes were made
   - How to test the changes
   - Any breaking changes

3. **Review Process:**
   - Maintainers will review your PR
   - Address any requested changes
   - Once approved, a maintainer will merge

## Reporting Issues

### Bug Reports

Include:
- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Relevant code snippets or error messages

### Feature Requests

Include:
- Clear description of the feature
- Use cases and benefits
- Possible implementation approach
- Willingness to contribute implementation

## Areas for Contribution

### Good First Issues

- Documentation improvements
- Additional test coverage
- Bug fixes
- Small feature enhancements

### Advanced Contributions

- New AI provider support (Anthropic, Google, etc.)
- VS Code extension
- Custom review rules engine
- Performance optimizations
- Team collaboration features

## Questions?

Feel free to:
- Open an issue for questions
- Join discussions in existing issues
- Reach out to maintainers

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Assume good intentions

Thank you for contributing to CodeReview AI! 🎉
