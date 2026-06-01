import simpleGit, { SimpleGit } from 'simple-git';
import { GitDiff } from './types';

export class GitHelper {
  private git: SimpleGit;

  constructor(cwd?: string) {
    this.git = simpleGit(cwd);
  }

  async isGitRepository(): Promise<boolean> {
    try {
      await this.git.status();
      return true;
    } catch {
      return false;
    }
  }

  async getStagedDiff(): Promise<GitDiff[]> {
    const diff = await this.git.diff(['--cached', '--no-color']);
    return this.parseDiff(diff);
  }

  async getUnstagedDiff(): Promise<GitDiff[]> {
    const diff = await this.git.diff(['--no-color']);
    return this.parseDiff(diff);
  }

  async getDiffBetweenRefs(fromRef: string, toRef?: string): Promise<GitDiff[]> {
    const args = toRef ? [`${fromRef}...${toRef}`, '--no-color'] : [fromRef, '--no-color'];
    const diff = await this.git.diff(args);
    return this.parseDiff(diff);
  }

  async getBranchDiff(baseBranch: string, headBranch?: string): Promise<GitDiff[]> {
    const currentBranch = headBranch || (await this.git.revparse(['--abbrev-ref', 'HEAD']));
    const diff = await this.git.diff([`${baseBranch}...${currentBranch}`, '--no-color']);
    return this.parseDiff(diff);
  }

  async getStagedFiles(): Promise<string[]> {
    const status = await this.git.status();
    return status.staged;
  }

  async getCurrentBranch(): Promise<string> {
    return await this.git.revparse(['--abbrev-ref', 'HEAD']);
  }

  private parseDiff(diffOutput: string): GitDiff[] {
    if (!diffOutput.trim()) {
      return [];
    }

    const files: GitDiff[] = [];
    const fileDiffs = diffOutput.split('diff --git ').filter(Boolean);

    for (const fileDiff of fileDiffs) {
      const lines = fileDiff.split('\n');
      const firstLine = lines[0];

      // Extract file paths
      const match = firstLine.match(/a\/(.+) b\/(.+)/);
      if (!match) continue;

      const [, oldPath, newPath] = match;
      const isNewFile = lines.some(l => l.startsWith('new file mode'));
      const isDeleted = lines.some(l => l.startsWith('deleted file mode'));

      // Count additions and deletions
      let additions = 0;
      let deletions = 0;
      for (const line of lines) {
        if (line.startsWith('+') && !line.startsWith('+++')) additions++;
        if (line.startsWith('-') && !line.startsWith('---')) deletions++;
      }

      files.push({
        fileName: newPath || oldPath,
        oldPath,
        newPath,
        additions,
        deletions,
        diff: 'diff --git ' + fileDiff,
        isNewFile,
        isDeleted,
      });
    }

    return files;
  }

  async getFileContent(filePath: string, ref?: string): Promise<string | null> {
    try {
      if (ref) {
        return await this.git.show([`${ref}:${filePath}`]);
      }
      const fs = await import('fs');
      return fs.readFileSync(filePath, 'utf-8');
    } catch {
      return null;
    }
  }
}
