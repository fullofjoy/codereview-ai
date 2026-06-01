import { OutputFormatter } from '../src/formatter';
import { ReviewResult } from '../src/types';

describe('OutputFormatter', () => {
  const mockResult: ReviewResult = {
    summary: 'Test summary',
    issues: [
      {
        severity: 'critical',
        category: 'security',
        message: 'Critical security issue',
        line: 10,
        file: 'test.ts',
      },
      {
        severity: 'warning',
        category: 'performance',
        message: 'Performance warning',
      },
      {
        severity: 'info',
        category: 'style',
        message: 'Style suggestion',
      },
    ],
    suggestions: ['Suggestion 1', 'Suggestion 2'],
    score: 75,
  };

  describe('JSON format', () => {
    it('should format as JSON', () => {
      const output = OutputFormatter.format(mockResult, 'json');
      const parsed = JSON.parse(output);

      expect(parsed.summary).toBe('Test summary');
      expect(parsed.score).toBe(75);
      expect(parsed.issues).toHaveLength(3);
    });
  });

  describe('Markdown format', () => {
    it('should format as Markdown', () => {
      const output = OutputFormatter.format(mockResult, 'markdown');

      expect(output).toContain('# AI Code Review Report');
      expect(output).toContain('**Overall Score:** 75/100');
      expect(output).toContain('### 🔴 Critical');
      expect(output).toContain('### 🟡 Warnings');
      expect(output).toContain('### 🔵 Info');
    });

    it('should show no issues message when empty', () => {
      const emptyResult: ReviewResult = {
        summary: 'All good',
        issues: [],
        suggestions: [],
        score: 100,
      };

      const output = OutputFormatter.format(emptyResult, 'markdown');
      expect(output).toContain('## ✅ No Issues Found');
    });
  });

  describe('Text format', () => {
    it('should format as text with colors', () => {
      const output = OutputFormatter.format(mockResult, 'text');

      expect(output).toContain('AI Code Review Report');
      expect(output).toContain('Test summary');
      expect(output).toContain('Critical');
      expect(output).toContain('security');
    });

    it('should show no issues message when empty', () => {
      const emptyResult: ReviewResult = {
        summary: 'All good',
        issues: [],
        suggestions: [],
        score: 100,
      };

      const output = OutputFormatter.format(emptyResult, 'text');
      expect(output).toContain('No issues found');
    });
  });
});
