# Create Express Backend Generator - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reusable CLI tool (`create-express-backend`) that scaffolds a production-ready Express.js backend with interactive prompts, generating either TypeScript or JavaScript projects from templates.

**Architecture:** Template-directory approach — copy template files from `templates/typescript/` or `templates/javascript/`, replace `{{placeholders}}`, write to target directory. CLI uses Inquirer.js for prompts, child_process for package manager/git commands. All generated code is ESM.

**Tech Stack:** Node.js ≥18, TypeScript (for CLI source), Inquirer.js v9+, dotenv, commander (optional for CLI args), standard fs/promises, child_process.

**Spec:** `docs/superpowers/specs/2026-11-28-create-express-backend-design.md`

## Global Constraints

- Node.js ≥ 18, ESM only (`"type": "module"`)
- Inquirer v9+ ESM API (`import { prompt } from 'inquirer'`)
- Generated projects must work standalone after `npm install`
- No template engine — simple `{{var}}` string replacement
- Placeholder syntax: `{{projectName}}`, `{{packageManager}}`, `{{language}}`
- CLI entry point: `bin/create-express-backend.js` (shebang + ESM)
- Package name: `create-express-backend`

## Review Focus

| Input / Condition | Expected Behavior | Test Pinned To |
|-------------------|-------------------|----------------|
| Target directory already exists | Prompt to overwrite or abort | Task 3 (CLI prompts) |
| Invalid project name (empty, special chars) | Re-prompt with validation error | Task 3 |
| Package manager install fails | Print error, continue (don't crash), show manual command | Task 6 |
| Git init fails (not a repo, no git) | Print warning, continue | Task 5 |
| TypeScript template generates valid `tsconfig.json` | `tsc --noEmit` passes on generated project | Task 4 |
| JavaScript template runs with `nodemon` | `npm run dev` starts without error | Task 4 |

---

### Task 1: Initialize CLI Package Structure

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `bin/create-express-backend.js` (compiled output)
- Create: `src/index.ts` (CLI entry point)
- Create: `src/types.ts` (shared types)
- Create: `src/utils/template.ts` (template copying logic)

**Interfaces:**
- Consumes: —
- Produces: `TemplateConfig` type, `copyTemplate()` function, `main()` entry point

- [ ] **Step 1: Write `package.json` with name, version, bin, scripts, dependencies, devDependencies**

```json
{
  "name": "create-express-backend",
  "version": "1.0.0",
  "type": "module",
  "bin": { "create-express-backend": "bin/create-express-backend.js" },
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "test": "vitest run"
  },
  "dependencies": {
    "inquirer": "^9.2.0",
    "chalk": "^5.3.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "tsx": "^4.7.0",
    "vitest": "^1.0.0",
    "@types/node": "^20.10.0"
  },
  "engines": { "node": ">=18" }
}
```

- [ ] **Step 2: Write `tsconfig.json` for CLI source**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "bin",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceUtf8": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "bin", "templates"]
}
```

- [ ] **Step 3: Write `src/types.ts` — shared interfaces**

```ts
export interface Answers {
  projectName: string;
  language: 'typescript' | 'javascript';
  packageManager: 'npm' | 'pnpm' | 'yarn' | 'bun';
  initGit: boolean;
  autoInstall: boolean;
}

export interface TemplateConfig {
  sourceDir: string;
  targetDir: string;
  placeholders: Record<string, string>;
}
```

- [ ] **Step 4: Write `src/utils/template.ts` — template copy with placeholder replacement**

```ts
import { promises as fs } from 'fs';
import { join, relative } from 'path';

export async function copyTemplate(config: TemplateConfig): Promise<void> {
  const { sourceDir, targetDir, placeholders } = config;
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = join(sourceDir, entry.name);
    const relPath = relative(sourceDir, srcPath);
    let destName = entry.name.replace(/\.hbs$/, '');
    destName = replacePlaceholders(destName, placeholders);
    const destPath = join(targetDir, destName);

    if (entry.isDirectory()) {
      await fs.mkdir(destPath, { recursive: true });
      await copyTemplate({ sourceDir: srcPath, targetDir: destPath, placeholders });
    } else {
      let content = await fs.readFile(srcPath, 'utf-8');
      content = replacePlaceholders(content, placeholders);
      await fs.writeFile(destPath, content, 'utf-8');
    }
  }
}

function replacePlaceholders(str: string, placeholders: Record<string, string>): string {
  return str.replace(/\{\{(\w+)\}\}/g, (_, key) => placeholders[key] ?? `{{${key}}}`);
}
```

- [ ] **Step 5: Write `src/index.ts` — skeleton CLI entry point**

```ts
#!/usr/bin/env node
import { prompt } from 'inquirer';
import { copyTemplate } from './utils/template.js';
import { Answers } from './types.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import { execa } from 'execa';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATES_DIR = join(__dirname, '..', 'templates');

async function main(): Promise<void> {
  console.log(chalk.cyan.bold('\n🚀 Express Backend Generator\n'));

  // TODO: implement prompts, validation, template copy, git, install
}

main().catch((err) => {
  console.error(chalk.red('✖ Fatal error:'), err);
  process.exit(1);
});
```

- [ ] **Step 6: Run build to verify compiles**

Run: `npm run build`
Expected: PASS — `bin/create-express-backend.js` and `.d.ts` files created

- [ ] **Step 7: Commit**

```bash
git add package.json tsconfig.json src/
git commit -m "chore: init CLI package structure with types and template utils"
```

---

### Task 2: Create Template Directories and Files

**Files:**
- Create: `templates/typescript/` (full structure per spec)
- Create: `templates/javascript/` (full structure per spec)

**Interfaces:**
- Consumes: `TemplateConfig` from Task 1
- Produces: Template files with `{{projectName}}`, `{{packageManager}}` placeholders

- [ ] **Step 1: Create TypeScript template files**

Create all files under `templates/typescript/`:
- `src/config/env.ts` — dotenv config with validation, exports `config` object
- `src/controllers/` — empty directory (`.gitkeep`)
- `src/services/` — empty directory (`.gitkeep`)
- `src/routes/index.ts` — router with `/api/v1` placeholder, exports router
- `src/middlewares/error.middleware.ts` — centralized error handler, `AppError` import
- `src/middlewares/not-found.middleware.ts` — 404 handler
- `src/utils/AppError.ts` — custom error class with `statusCode`, `isOperational`
- `src/app.ts` — Express app factory, middleware order, route mounting, exports `app`
- `src/server.ts` — imports app, listens on PORT, graceful shutdown
- `.env` — `PORT=3000\nNODE_ENV=development\nCLIENT_URL=http://localhost:5173`
- `.env.example` — same as .env but with comments
- `.gitignore` — node_modules, dist, .env, *.log, coverage
- `package.json.hbs` — with `{{projectName}}`, scripts, deps (express, helmet, cors, morgan, cookie-parser, dotenv), devDeps (typescript, tsx, @types/node, @types/express, @types/cors, @types/morgan, @types/cookie-parser)
- `tsconfig.json` — ES2022, NodeNext, strict, outDir dist, rootDir src
- `README.md.hbs` — project name, install/run commands with `{{packageManager}}`

- [ ] **Step 2: Create JavaScript template files**

Mirror TypeScript structure under `templates/javascript/` with `.js` extensions:
- Same files but `.js`, no `tsconfig.json`
- `package.json.hbs` — devDeps: `nodemon` instead of `tsx`/`typescript`
- Scripts: `"dev": "nodemon src/server.js"`, `"start": "node src/server.js"`

- [ ] **Step 3: Verify template files exist and have correct placeholders**

Run: `find templates -type f -name "*.hbs" -o -name "*.ts" -o -name "*.js" | head -30`
Expected: All template files listed, placeholders present in `.hbs` files

- [ ] **Step 4: Commit**

```bash
git add templates/
git commit -m "feat: add TypeScript and JavaScript template directories"
```

---

### Task 3: Implement Interactive CLI Prompts

**Files:**
- Modify: `src/index.ts` (add prompt logic, validation)
- Create: `src/utils/prompts.ts` (prompt definitions)

**Interfaces:**
- Consumes: `Answers` type, `chalk`, `inquirer`
- Produces: Validated `Answers` object

- [ ] **Step 1: Write `src/utils/prompts.ts` — Inquirer question definitions**

```ts
import { Answers } from '../types.js';

export const questions = [
  {
    type: 'input',
    name: 'projectName',
    message: 'What is your project name?',
    validate: (input: string) => {
      if (!input.trim()) return 'Project name is required';
      if (!/^[a-z0-9-_]+$/i.test(input)) return 'Use only letters, numbers, hyphens, underscores';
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
] as const satisfies readonly import('inquirer').QuestionCollection<Answers>[];
```

- [ ] **Step 2: Update `src/index.ts` — prompt handling, directory validation, overwrite confirmation**

```ts
// Add imports
import { questions } from './utils/prompts.js';
import { promises as fs } from 'fs';
import { resolve } from 'path';

// Inside main(), after banner:
const cwd = process.cwd();
let targetDir: string;

while (true) {
  const answers = await prompt(questions);
  targetDir = resolve(cwd, answers.projectName);

  if (existsSync(targetDir)) {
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
    await fs.rm(targetDir, { recursive: true, force: true });
  }
  break;
}

// Store answers for next steps
```

- [ ] **Step 3: Test prompts manually**

Run: `npm run dev`
Expected: Interactive prompts appear, validation works, creates target dir

- [ ] **Step 4: Commit**

```bash
git add src/utils/prompts.ts src/index.ts
git commit -m "feat: add interactive CLI prompts with validation"
```

---

### Task 4: Wire Template Copying and Placeholder Replacement

**Files:**
- Modify: `src/index.ts` (call `copyTemplate` with answers)

**Interfaces:**
- Consumes: `copyTemplate()`, `Answers`, `TEMPLATES_DIR`
- Produces: Generated project files in target directory

- [ ] **Step 1: Complete `src/index.ts` template copy logic**

```ts
// After prompts, before git/install:
const templateDir = join(TEMPLATES_DIR, answers.language);
const placeholders = {
  projectName: answers.projectName,
  packageManager: answers.packageManager,
  language: answers.language,
};

console.log(chalk.gray(`\nGenerating project in ${targetDir}...`));
await copyTemplate({ sourceDir: templateDir, targetDir, placeholders });
console.log(chalk.green('✔ Project structure generated successfully!'));
```

- [ ] **Step 2: Test template generation for both languages**

Run: `npm run dev` → choose TypeScript → verify `my-project/` has `.ts` files, `tsconfig.json`, correct `package.json`
Run: `npm run dev` → choose JavaScript → verify `.js` files, no `tsconfig.json`, correct scripts

- [ ] **Step 3: Verify generated TypeScript project compiles**

Run: `cd /tmp/test-ts-project && npx tsc --noEmit`
Expected: PASS (no type errors)

- [ ] **Step 4: Commit**

```bash
git add src/index.ts
git commit -m "feat: wire template copying with placeholder replacement"
```

---

### Task 5: Implement Git Initialization

**Files:**
- Modify: `src/index.ts` (add git init logic)

**Interfaces:**
- Consumes: `answers.initGit`, `targetDir`, `chalk`, `child_process`
- Produces: Initialized git repo with initial commit

- [ ] **Step 1: Add git init function in `src/utils/git.ts`**

```ts
import { execa } from 'execa';

export async function initGit(targetDir: string): Promise<void> {
  await execa('git', ['init'], { cwd: targetDir, stdio: 'ignore' });
  await execa('git', ['add', '.'], { cwd: targetDir, stdio: 'ignore' });
  await execa('git', ['commit', '-m', 'chore: initial commit'], { cwd: targetDir, stdio: 'ignore' });
}
```

- [ ] **Step 2: Call git init in `src/index.ts` after template copy**

```ts
if (answers.initGit) {
  try {
    await initGit(targetDir);
    console.log(chalk.green('✔ Git repository initialized!'));
  } catch {
    console.log(chalk.yellow('⚠ Git init failed (git not installed or not a repo). Skipping.'));
  }
}
```

- [ ] **Step 3: Test git init**

Run: `npm run dev` → choose Yes for git → verify `.git/` exists, `git log` shows commit

- [ ] **Step 4: Commit**

```bash
git add src/utils/git.ts src/index.ts
git commit -m "feat: add git initialization with initial commit"
```

---

### Task 6: Implement Auto-Install Dependencies

**Files:**
- Modify: `src/index.ts` (add install logic)

**Interfaces:**
- Consumes: `answers.autoInstall`, `answers.packageManager`, `targetDir`
- Produces: Installed `node_modules`, prints success or manual command on failure

- [ ] **Step 1: Add install function in `src/utils/install.ts`**

```ts
import { spawn } from 'child_process';

export async function installDeps(targetDir: string, packageManager: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cmd = packageManager === 'yarn' ? 'yarn' : packageManager;
    const args = packageManager === 'yarn' ? ['install'] : ['install'];
    const child = spawn(cmd, args, { cwd: targetDir, stdio: 'inherit', shell: true });
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} install exited with code ${code}`));
    });
    child.on('error', reject);
  });
}
```

- [ ] **Step 2: Call install in `src/index.ts` after git**

```ts
if (answers.autoInstall) {
  try {
    console.log(chalk.gray(`\nInstalling dependencies with ${answers.packageManager}...`));
    await installDeps(targetDir, answers.packageManager);
    console.log(chalk.green('✔ Dependencies installed!'));
  } catch {
    console.log(chalk.yellow(`\n⚠ Auto-install failed. Run manually:`));
    console.log(chalk.cyan(`  cd ${answers.projectName} && ${answers.packageManager} install`));
  }
}
```

- [ ] **Step 3: Test auto-install (may be slow — use small test)**

Run: `npm run dev` → choose Yes for install → verify `node_modules/` created

- [ ] **Step 4: Commit**

```bash
git add src/utils/install.ts src/index.ts
git commit -m "feat: add auto-install with graceful failure handling"
```

---

### Task 7: Final Polish — Success Message and Next Steps

**Files:**
- Modify: `src/index.ts` (print final instructions)

**Interfaces:**
- Consumes: `answers`, `targetDir`, `chalk`
- Produces: Formatted success output with next steps

- [ ] **Step 1: Add success message with next steps in `src/index.ts`**

```ts
console.log(chalk.cyan.bold('\n🎉 Project ready!\n'));
console.log('Next steps:');
console.log(chalk.gray(`  cd ${answers.projectName}`));
if (!answers.autoInstall) {
  console.log(chalk.gray(`  ${answers.packageManager} install`));
}
console.log(chalk.gray(`  ${answers.packageManager} run dev\n`));
```

- [ ] **Step 2: Test full CLI flow end-to-end**

Run: `npm run build && node bin/create-express-backend.js`
Test both TypeScript and JavaScript, with/without git, with/without install

- [ ] **Step 3: Verify generated project runs**

```bash
cd /tmp/test-project && npm run dev
# Should start Express server on PORT 3000
```

- [ ] **Step 4: Commit**

```bash
git add src/index.ts
git commit -m "feat: add success message with next steps"
```

---

### Task 8: Add README and Publish Config

**Files:**
- Create: `README.md` (for the CLI tool itself)
- Modify: `package.json` (add `files`, `repository`, `keywords`, `license`)

**Interfaces:**
- Consumes: —
- Produces: Documentation for npm publish

- [ ] **Step 1: Write `README.md` for CLI tool**

```md
# create-express-backend

Interactive CLI to scaffold a production-ready Express.js backend.

## Usage

```bash
npx create-express-backend
```

## Features

- TypeScript or JavaScript
- Express + Helmet + CORS + Morgan + cookie-parser
- Clean architecture (config, controllers, services, routes, middlewares, utils)
- Centralized error handling
- Environment validation
- Hot reload dev scripts
- Git init + auto-install
```

- [ ] **Step 2: Update `package.json` with publish config**

```json
"files": ["bin", "templates"],
"repository": { "type": "git", "url": "https://github.com/your/repo" },
"keywords": ["express", "backend", "boilerplate", "generator", "scaffold", "cli"],
"license": "MIT"
```

- [ ] **Step 3: Test `npm pack` dry run**

Run: `npm pack --dry-run`
Expected: Lists `bin/`, `templates/`, `package.json`, `README.md`

- [ ] **Step 4: Commit**

```bash
git add README.md package.json
git commit -m "docs: add CLI README and publish configuration"
```

---

## Execution Order

1. Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6 → Task 7 → Task 8

Each task produces a working increment. Tasks 3-7 build on `src/index.ts` incrementally.

---

**Plan complete.** Ready for review and execution method selection.