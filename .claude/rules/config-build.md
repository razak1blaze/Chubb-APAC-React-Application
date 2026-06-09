# Config & Build Rules

## Build Gates

The following must all be true before a build is allowed to succeed:

| Gate | Requirement |
|---|---|
| TypeScript | Zero errors — `tsc --noEmit` exits clean |
| ESLint | Zero errors — warnings are reviewed, errors block the build |
| Tests | All test suites pass — `vitest run` exits clean |

These gates run in CI and must also pass locally before pushing.

---

## TypeScript Configuration (`tsconfig.json`)

Strict mode is enabled with additional checks to catch bugs at compile time.

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    /* Strict mode */
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    /* Unused variable & parameter checks */
    "noUnusedLocals": true,
    "noUnusedParameters": true,

    /* Implicit return checks */
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,

    /* Module integrity */
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,

    /* Path aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },

    "outDir": "dist",
    "sourceMap": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Vite Configuration (`vite.config.ts`)

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  build: {
    target: 'es2020',
    sourcemap: true,
    minify: 'esbuild',

    rollupOptions: {
      output: {
        // Split vendor libraries into a separate chunk to improve caching
        manualChunks: {
          react:    ['react', 'react-dom', 'react-router-dom'],
          antd:     ['antd'],
          vendor:   ['axios'],
        },
      },
    },

    // Warn when any chunk exceeds 500kb
    chunkSizeWarningLimit: 500,
  },

  server: {
    port: 3000,
    open: true,
  },

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      thresholds: {
        lines: 75,
        functions: 75,
        branches: 75,
        statements: 75,
      },
    },
  },
});
```

---

## Rollup Configuration

Rollup is used through Vite's `rollupOptions`. Key rules:

- **Manual chunks** — React ecosystem, Ant Design, and other vendors are split into separate chunks so browsers can cache them independently of application code
- **No side-effect imports** — all imports must be explicit; tree-shaking relies on clean ES module boundaries
- **External dependencies** — never bundle Node.js built-ins or server-only packages into the client build
- **Chunk size limit** — 500kb warning threshold; anything over 200kb should be evaluated for lazy loading

```ts
// Chunk strategy
manualChunks: {
  react:  ['react', 'react-dom', 'react-router-dom'],   // framework — rarely changes
  antd:   ['antd'],                                      // UI library — large, cache separately
  vendor: ['axios'],                                     // other third-party libs
  // application code stays in its own auto-generated chunk
}
```

---

## ESLint Configuration (`.eslintrc.json`)

```json
{
  "root": true,
  "env": { "browser": true, "es2020": true },
  "extends": [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react/jsx-runtime",
    "plugin:react-hooks/recommended",
    "plugin:@typescript-eslint/recommended-type-checked",
    "plugin:jsx-a11y/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module",
    "project": ["./tsconfig.json"]
  },
  "plugins": ["react-refresh", "@typescript-eslint", "jsx-a11y"],
  "rules": {
    "no-console": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-unused-expressions": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "react-hooks/exhaustive-deps": "warn",
    "react-refresh/only-export-components": "warn",
    "jsx-a11y/interactive-supports-focus": "error",
    "jsx-a11y/aria-props": "error"
  }
}
```

Key rules enforced:

| ESLint Rule | Level | Reason |
|---|---|---|
| `no-console` | error | All logging goes through `loggingService` |
| `@typescript-eslint/no-explicit-any` | error | No `any` in TypeScript |
| `@typescript-eslint/no-unused-vars` | error | Matches `noUnusedLocals` in tsconfig |
| `jsx-a11y/interactive-supports-focus` | error | Keyboard accessibility enforcement |
| `react-hooks/exhaustive-deps` | warn | Prevents stale closure bugs |

---

## Scripts (`package.json`)

```json
{
  "scripts": {
    "dev":        "vite",
    "build":      "tsc --noEmit && eslint src && vitest run && vite build",
    "preview":    "vite preview",
    "typecheck":  "tsc --noEmit",
    "lint":       "eslint src --max-warnings 0",
    "test":       "vitest",
    "test:run":   "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

The `build` script enforces all three gates in order:
1. `tsc --noEmit` — TypeScript must be clean
2. `eslint src` — ESLint must be clean
3. `vitest run` — all tests must pass
4. `vite build` — bundle is only produced if all gates pass

---

## Rules Summary

| Rule | Detail |
|---|---|
| TypeScript strict mode | Fully enabled — `strict: true` + extra checks |
| Unused locals/params | Error at compile time — `noUnusedLocals`, `noUnusedParameters` |
| Implicit returns | Blocked — `noImplicitReturns: true` |
| Zero TS errors before build | `tsc --noEmit` must exit clean |
| Zero ESLint errors before build | `eslint src --max-warnings 0` must exit clean |
| All tests pass before build | `vitest run` must exit clean |
| Coverage threshold | 75% across lines, functions, branches, statements |
| Chunk size warning | 500kb per chunk |
| Vendor splitting | React, Ant Design, and other vendors in separate chunks |
| `@/` alias | Configured in both `tsconfig.json` and `vite.config.ts` |
