#!/usr/bin/env node
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import chalk from 'chalk';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATES_DIR = join(__dirname, '..', 'templates');
async function main() {
    console.log(chalk.cyan.bold('\n🚀 Express Backend Generator\n'));
    // TODO: implement prompts, validation, template copy, git, install
}
main().catch((err) => {
    console.error(chalk.red('✖ Fatal error:'), err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map