import { spawn } from 'child_process';

export async function installDeps(targetDir: string, packageManager: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cmd = packageManager === 'yarn' ? 'yarn' : packageManager;
    const args = ['install'];
    const child = spawn(cmd, args, { cwd: targetDir, stdio: 'inherit', shell: true });
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} install exited with code ${code}`));
    });
    child.on('error', reject);
  });
}