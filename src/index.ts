#!/usr/bin/env node
import inquirer from 'inquirer';
const { prompt } = inquirer;
import { copyTemplate } from './utils/template.js';
import { initGit } from './utils/git.js';
import { installDeps } from './utils/install.js';
import { Answers } from './types.js';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import { existsSync } from 'fs';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATES_DIR = join(__dirname, '..', 'templates');

const questions = [
  {
    type: 'input',
    name: 'projectName',
    message: 'What is your project name?',
    validate: (input: string) => {
      if (!input.trim()) return 'Project name is required';
      if (input !== '.' && !/^[a-z0-9-_.]+$/i.test(input)) return 'Use only letters, numbers, hyphens, underscores';
      return true;
    },
  },
  {
    type: 'list',
    name: 'language',
    message: 'Choose your language:',
    choices: [
      { name: 'TypeScript', value: 'typescript' },
      { name: 'JavaScript', value: 'javascript' },
    ],
    default: 'typescript',
  },
  {
    type: 'list',
    name: 'packageManager',
    message: 'Choose your package manager:',
    choices: [
      { name: 'npm', value: 'npm' },
      { name: 'pnpm', value: 'pnpm' },
      { name: 'yarn', value: 'yarn' },
      { name: 'bun', value: 'bun' },
    ],
    default: 'npm',
  },
  {
    type: 'confirm',
    name: 'initGit',
    message: 'Initialize Git repository?',
    default: true,
  },
  {
    type: 'confirm',
    name: 'autoInstall',
    message: 'Install dependencies automatically?',
    default: true,
  },
] as const;

async function main(): Promise<void> {
  console.log(chalk.cyan.bold('\nExpress Backend Generator\n'));

  const cwd = process.cwd();
  let targetDir: string;
  let answers: Answers;

  while (true) {
    answers = await prompt(questions) as Answers;
    if (answers.projectName !== ".") {
      targetDir = resolve(cwd, answers.projectName);
    }
    else { 
      targetDir = resolve(cwd);
    }

    if (existsSync(targetDir) && answers.projectName !== ".") {
      const { overwrite } = await prompt([
        {
          type: 'confirm',
          name: 'overwrite',
          message: `Directory "${answers.projectName}" exists. Overwrite?`,
          default: false,
        },
      ]);
      if (!overwrite) {
        console.log(chalk.yellow('Aborted.'));
        process.exit(0);
      }
      const { promises: fs } = await import('fs');
      await fs.rm(targetDir, { recursive: true, force: true });
    }
    break;
  }

  const templateDir = join(TEMPLATES_DIR, answers.language);
  const placeholders = {
    projectName: answers.projectName,
    packageManager: answers.packageManager,
    language: answers.language,
  };

  console.log(chalk.gray(`\nGenerating project in ${targetDir}...`));
  await copyTemplate({ sourceDir: templateDir, targetDir, placeholders });
  console.log(chalk.green('[OK] Project structure generated successfully!'));

  if (answers.initGit) {
    try {
      await initGit(targetDir);
      console.log(chalk.green('[OK] Git repository initialized!'));
    } catch {
      console.log(chalk.yellow('[WARN] Git init failed (git not installed or not a repo). Skipping.'));
    }
  }

  if (answers.autoInstall) {
    try {
      console.log(chalk.gray(`\nInstalling dependencies with ${answers.packageManager}...`));
      await installDeps(targetDir, answers.packageManager);
      console.log(chalk.green('[OK] Dependencies installed!'));
    } catch {
      console.log(chalk.yellow(`\n[WARN] Auto-install failed. Run manually:`));
      console.log(chalk.cyan(`  cd ${answers.projectName} && ${answers.packageManager} install`));
    }
  }

  console.log(chalk.cyan.bold('\n[SUCCESS] Project ready!\n'));
  console.log('Next steps:');
  console.log(chalk.gray(`  cd ${answers.projectName}`));
  if (!answers.autoInstall) {
    console.log(chalk.gray(`  ${answers.packageManager} install`));
  }
  console.log(chalk.gray(`  ${answers.packageManager} run dev\n`));
}

main().catch((err) => {
  console.error(chalk.red('[ERROR] Fatal error:'), err);
  process.exit(1);
});