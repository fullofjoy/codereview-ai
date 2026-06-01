import OpenAI from 'openai';
import { ReviewConfig, ReviewResult, GitDiff, CodeIssue } from './types';

export class CodeReviewer {
  private openai: OpenAI;
  private config: ReviewConfig;

  constructor(config: ReviewConfig) {
    this.config = config;
    
    if (!config.openaiApiKey) {
      throw new Error('OpenAI API key is required. Set OPENAI_API_KEY environment variable or provide in config.');
    }

    this.openai = new OpenAI({
      apiKey: config.openaiApiKey,
      baseURL: config.baseURL,
    });
  }

  async reviewDiff(diff: GitDiff[]): Promise<ReviewResult> {
    if (diff.length === 0) {
      return {
        summary: 'No changes to review.',
        issues: [],
        suggestions: [],
        score: 100,
      };
    }

    const prompt = this.buildReviewPrompt(diff);
    
    try {
      const response = await this.openai.chat.completions.create({
        model: this.config.model || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(),
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from AI');
      }

      return this.parseReviewResponse(content);
    } catch (error) {
      throw new Error(`Review failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async reviewFile(fileName: string, content: string): Promise<ReviewResult> {
    const prompt = `Please review the following code file and provide structured feedback in JSON format.

File: ${fileName}

\`\`\`
${content}
\`\`\`

Respond with a JSON object containing:
- summary: A brief summary of the code quality
- issues: Array of issues found (each with severity, category, message, line if applicable)
- suggestions: Array of improvement suggestions
- score: Overall code quality score (0-100)`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.config.model || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(),
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        response_format: { type: 'json_object' },
      });

      const result = response.choices[0]?.message?.content;
      if (!result) {
        throw new Error('Empty response from AI');
      }

      return this.parseReviewResponse(result);
    } catch (error) {
      throw new Error(`File review failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getSystemPrompt(): string {
    const focusAreas = this.config.reviewFocus || ['security', 'performance', 'maintainability', 'best-practices'];
    
    return `You are an expert code reviewer with deep knowledge of software engineering best practices.
Your task is to analyze code changes and provide structured, actionable feedback.

Focus areas: ${focusAreas.join(', ')}

Provide your review in the following JSON format:
{
  "summary": "Brief overall assessment",
  "issues": [
    {
      "severity": "critical|warning|info",
      "category": "security|performance|maintainability|style|logic",
      "message": "Description of the issue",
      "line": 42  // optional
    }
  ],
  "suggestions": ["Suggestion 1", "Suggestion 2"],
  "score": 85  // 0-100 overall quality score
}

Guidelines:
- Be specific and actionable in your feedback
- Prioritize critical issues (security, bugs) over style preferences
- Consider the context - not all suggestions need to be implemented
- Acknowledge good practices when you see them`;
  }

  private buildReviewPrompt(diff: GitDiff[]): string {
    const diffText = diff.map(d => {
      const stats = `+${d.additions}/-${d.deletions}`;
      const status = d.isNewFile ? ' (new)' : d.isDeleted ? ' (deleted)' : '';
      return `## ${d.fileName}${status} [${stats}]\n\n\`\`\`diff\n${d.diff}\n\`\`\``;
    }).join('\n\n');

    return `Please review the following code changes and provide structured feedback in JSON format.

${diffText}

Respond with a JSON object containing:
- summary: A brief summary of the changes and overall assessment
- issues: Array of issues found (each with severity, category, message, file, line if applicable)
- suggestions: Array of improvement suggestions
- score: Overall code quality score (0-100)`;
  }

  private parseReviewResponse(content: string): ReviewResult {
    try {
      const parsed = JSON.parse(content);
      
      return {
        summary: parsed.summary || 'No summary provided',
        issues: (parsed.issues || []).map((issue: Partial<CodeIssue>) => ({
          severity: issue.severity || 'info',
          category: issue.category || 'general',
          message: issue.message || 'Unknown issue',
          line: issue.line,
          file: issue.file,
        })),
        suggestions: parsed.suggestions || [],
        score: Math.min(100, Math.max(0, parsed.score || 70)),
      };
    } catch {
      // Fallback if JSON parsing fails
      return {
        summary: content.slice(0, 200) + '...',
        issues: [],
        suggestions: ['Unable to parse structured review. Please check the raw output.'],
        score: 70,
      };
    }
  }
}
