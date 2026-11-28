# Create Express Backend Generator - Design Document

**Date:** 2026-11-28
**Status:** Approved

---

## Intent & Why

Build a reusable CLI tool (`create-express-backend`) that scaffolds a production-ready Express.js backend with interactive prompts. Developers should get a clean, typed, structured project in seconds — not minutes of manual setup.

---

## Goals

- Interactive CLI with Inquirer.js (project name, language, package manager, git, install)
- Generate TypeScript **or** JavaScript projects from templates
- Express configured with Helmet, CORS, Morgan, cookie-parser, JSON/URL-encoded parsing
- Clean architecture: config, controllers, services, routes, middlewares, utils
- Centralized error handling with `AppError` class + 404 handler
- Environment validation via dotenv + `.env.example`
- Dev scripts with hot reload (`tsx watch` / `nodemon`), production build for TS
- Git init + auto-install options with graceful failure handling
- Zero-runtime-dependency templates (only dev deps for tooling)

---

## Non-Goals

- Database integration (Prisma, Mongoose, etc.) — out of scope
- Authentication scaffolding — out of scope
- Testing setup — out of scope
- Docker / deployment configs — out of scope
- Monorepo support — out of scope

---

## Anti-Goals

- Bloated generated projects with unused files
- Hardcoded values that should be env-driven
- CommonJS in generated output (ESM only)
- Template engines adding runtime deps

---

## Approaches Considered

| Approach | Verdict | Reason |
|----------|---------|--------|
| Embedded template strings in CLI | ❌ | Unmaintainable, hard to read/edit |
| **Template directory (fs copy + placeholder replace)** | ✅ | Clean, editable, no extra deps, version-controllable |
| Handlebars/EJS template engine | ❌ | Adds dependency, overkill for simple placeholders |

---

## Constraints

- Node.js ≥ 18 (for native `fetch`, `glob`, etc.)
- ESM only (`"type": "module"`)
- Inquirer v9+ (ESM API)
- Generated projects must work standalone after `npm install`

---

## Template Structure

```
templates/
├── typescript/
│   ├── src/
│   │   ├── config/env.ts
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/index.ts
│   │   ├── middlewares/error.middleware.ts
│   │   ├── middlewares/not-found.middleware.ts
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json.hbs
│   ├── tsconfig.json
│   └── README.md.hbs
└── javascript/
    ├── src/
    │   ├── config/env.js
    │   ├── controllers/
    │   ├── services/
    │   ├── routes/index.js
    │   ├── middlewares/error.middleware.js
    │   ├── middlewares/not-found.middleware.js
    │   ├── utils/
    │   ├── app.js
    │   └── server.js
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── package.json.hbs
    └── README.md.hbs
```

Placeholders: `{{projectName}}`, `{{packageManager}}`, `{{language}}`

---

## CLI Flow

1. Parse argv (optional: `--yes` for defaults)
2. Prompt questions via Inquirer:
   - projectName (input, required, validate dir doesn't exist or confirm overwrite)
   - language (list: TypeScript | JavaScript)
   - packageManager (list: npm | pnpm | yarn | bun)
   - initGit (confirm)
   - autoInstall (confirm)
3. Copy template dir → target dir, replacing placeholders
4. If `initGit`: `git init` + `git add .` + `git commit -m "chore: initial commit"`
5. If `autoInstall`: run `{{packageManager}} install` with stdio inherit
6. Print success + next steps

---

## Generated Project Scripts

**TypeScript:**
```json
"dev": "tsx watch src/server.ts",
"build": "tsc",
"start": "node dist/server.js"
```

**JavaScript:**
```json
"dev": "nodemon src/server.js",
"start": "node src/server.js"
```

---

## Key Generated Code Patterns

- `app.ts`/`app.js`: Creates Express, registers middlewares in order, mounts `/api/v1`, exports app
- `server.ts`/`server.js`: Imports app, listens on PORT, graceful shutdown (SIGINT/SIGTERM)
- `config/env.ts`: Loads dotenv, validates required vars, exports typed config object
- `middlewares/error.middleware.ts`: Centralized error handler, distinguishes `AppError` vs unknown
- `middlewares/not-found.middleware.ts`: 404 for unmatched routes
- `utils/AppError.ts`: Custom error class with statusCode, isOperational flag

---

## Builder Decisions (My Calls)

- Placeholder syntax: `{{var}}` (simple string replace, no engine needed)
- Template files use `.hbs` extension only for `package.json` and `README.md` (need dynamic scripts)
- CLI entry point: `bin/create-express-backend.js` (shebang + ESM)
- Package name: `create-express-backend` (npx-friendly)
- No telemetry, no update checks — keep it simple

---

## Open Questions (None — all resolved above)