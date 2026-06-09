# CLAUDE.md

## Mandatory Rule Reference

Before generating, editing, or reviewing any code in this project, you must read and apply every rule file listed below. No file is optional — all rules are active at all times.

---

## Context Files

These describe what the project is and what stack it uses.

| File | Purpose |
|---|---|
| [.claude/context/tech-stack.md](.claude/context/tech-stack.md) | Core stack — React 19, TypeScript, Vite, Context API, Mock Server, Ant Design, Tailwind, Vitest |
| [.claude/context/requirements.md](.claude/context/requirements.md) | Project requirements and goals |
| [.claude/context/ai-journal.md](.claude/context/ai-journal.md) | Ongoing decisions and context log |

---

## Rule Files

These define how all code must be written. Every rule applies to every file generated or modified.

| File | What it governs |
|---|---|
| [.claude/rules/architecture.md](.claude/rules/architecture.md) | Folder structure, layer responsibilities, dependency direction |
| [.claude/rules/coding-standards.md](.claude/rules/coding-standards.md) | Naming, file structure order, size limits, comments, arrow functions, TS strictness |
| [.claude/rules/components-api-pattern.md](.claude/rules/components-api-pattern.md) | Component rules, custom hooks, service layer, API call patterns |
| [.claude/rules/storage.md](.claude/rules/storage.md) | Context API as single storage — no localStorage, no sessionStorage |
| [.claude/rules/error-handling.md](.claude/rules/error-handling.md) | ErrorBoundary, HTTP interceptor, hook error state, component error UI |
| [.claude/rules/logging.md](.claude/rules/logging.md) | loggingService only — no console.* in components, hooks, or services |
| [.claude/rules/styling.md](.claude/rules/styling.md) | SCSS + Tailwind, design token layers (primitives → semantics → components), themes, responsive mixins |
| [.claude/rules/accessibility.md](.claude/rules/accessibility.md) | WCAG 2.1 AA, ARIA attributes, keyboard navigation, semantic HTML |
| [.claude/rules/i18n.md](.claude/rules/i18n.md) | No hardcoded strings — all text from STRINGS constants |
| [.claude/rules/testing.md](.claude/rules/testing.md) | Test coverage, mock data rules, custom hook testing, presentational component baseline tests |
| [.claude/rules/security.md](.claude/rules/security.md) | Token storage, auth interceptor, no sensitive data in URLs, env var access |
| [.claude/rules/optimization.md](.claude/rules/optimization.md) | Core Web Vitals targets, memoization, lazy loading, pagination, debounce/throttle, bundle splitting |
| [.claude/rules/config-build.md](.claude/rules/config-build.md) | TypeScript strict config, Vite/Rollup config, ESLint rules, build gates |

---

## Non-Negotiable Build Gates

Every piece of code generated must keep these passing:

- `tsc --noEmit` — zero TypeScript errors
- `eslint src` — zero ESLint errors
- `vitest run` — all tests pass
- Coverage threshold — 75% across lines, functions, branches, statements

---

## Quick Reference — Key Rules

- No `any` in TypeScript — use `unknown` or a proper type
- No hardcoded strings — use `STRINGS` from `src/infrastructure/i18n/strings.ts`
- No `console.*` — use `loggingService`
- No inline HTTP calls — use `apiClient` through the service layer
- No `localStorage` or `sessionStorage` — use Context via `storageService`
- No tokens in URLs — sensitive data goes in headers or request body
- No inline styles — use SCSS with design tokens
- All interactive elements need ARIA attributes and keyboard support
- Every component needs a `.test.tsx` file in the same folder
- File size limits: `.tsx/.ts` max 300–400 lines, `.scss` max 200 lines
