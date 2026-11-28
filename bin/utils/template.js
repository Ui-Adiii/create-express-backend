import { promises as fs } from 'fs';
import { join, relative } from 'path';
export async function copyTemplate(config) {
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
        }
        else {
            let content = await fs.readFile(srcPath, 'utf-8');
            content = replacePlaceholders(content, placeholders);
            await fs.writeFile(destPath, content, 'utf-8');
        }
    }
}
function replacePlaceholders(str, placeholders) {
    return str.replace(/\{\{(\w+)\}\}/g, (_, key) => placeholders[key] ?? `{{${key}}}`);
}
//# sourceMappingURL=template.js.map