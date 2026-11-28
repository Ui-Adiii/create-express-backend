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
//# sourceMappingURL=types.d.ts.map