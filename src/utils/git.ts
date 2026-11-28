import { execa } from 'execa';

export async function initGit(targetDir: string): Promise<void> {
  await execa('git', ['init'], { cwd: targetDir, stdio: 'ignore' });
  await execa('git', ['add', '.'], { cwd: targetDir, stdio: 'ignore' });
  await execa('git', ['commit', '-m', 'chore: initial commit'], { cwd: targetDir, stdio: 'ignore' });
}