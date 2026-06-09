# AI Journal — Chubb APAC React Application

This file records every significant prompt and decision made during this project setup conversation, in chronological order.

---

## Session 1 — 2026-06-09 — Project Rules & Standards Setup

---

### 1. Tech Stack

**Prompt:**
> Add ReactJS v19 basic setup with TypeScript and Mock Server as default server and use Context API for state Management and default testing library / Vitest, other packages for UI like AntDesign and tailwind, and keep the structure simple, let's add other things later.

**Decision / Output:**
Created `.claude/context/tech-stack.md` with the following stack:
- **React v19** + **TypeScript** + **Vite**
- **Context API** for state management
- **Mock Server** as the default local dev server
- **Ant Design** + **Tailwind CSS** for UI
- **Vitest** + **React Testing Library** for testing
- Simple initial folder structure: `components/`, `context/`, `pages/`, `services/`, `types/`

---

### 2. Component & API Patterns

**Prompt:**
> Use only standalone components no inline css and When JSX becomes too long, divide it into reusable components. Service files should return only data, no UI logic or state inside them. All HTTP calls go through fetch or axios in the service layer, never inline in components. Never swallow errors — always throw a clean descriptive error. Use React hooks like useState, useReducer, useContext for state. use Redux only the scale of the project is more. Use typescript interfaces for props with proper name exports. Use clear event handler names. Handle loading, error, and empty states. If a component crosses 300–400 lines, review it and split it. If JSX crosses around 20–30 lines, move parts into smaller components. If logic is repeated twice, move it into a custom hook or helper. Create a custom hook for all the API calls and it should handle data, loading, error, and empty states. Avoid unnecessary re-rendering by use useMemo, useCallback, and React.memo only when needed.

**Decision / Output:**
Created `.claude/rules/components-api-pattern.md` with:
- Standalone components only, no inline CSS
- JSX split threshold: 20–30 lines
- Component split threshold: 300–400 lines
- Duplicate logic threshold: 2 occurrences → extract to hook or helper
- Service files return data only — no state, no UI
- All HTTP through `fetch`/`axios` in service layer
- Custom hook pattern for every API call managing `data`, `loading`, `error`, `isEmpty`
- `useMemo`, `useCallback`, `React.memo` only when measurably needed

---

### 3. Storage Rules

**Prompt:**
> For now use only Context API across all the application as a single storageService for the storage including the error handling as well, do not use local storage or session storage. If the application is more scalable let's introduce the redux in future.

**Decision / Output:**
Created `.claude/rules/storage.md` with:
- Context API is the **only** storage mechanism across the entire application
- All state including errors managed inside Context providers
- `localStorage` and `sessionStorage` are banned
- Redux is deferred — only introduced if the app explicitly outgrows Context
- Example `AppProvider` pattern with `data`, `loading`, `error` state and typed `useAppContext` hook with guard

---

### 4. Styling Rules

**Prompt:**
> Use SCSS for styling. Integrate styles tailwind. Use modern design token practice like declaring Primitives, Semantics and themes. Keeping colors, spacing, typography, shadows, radius, breakpoints, and theme values in one controlled system instead of hardcoding them everywhere. Classes or the tokens should have meaningful names. Don't use primitives raw values directly in components. Semantic purpose-driven aliases. Component for component-specific tokens. Single token file. It should be able to support the theme like light and dark mode and brand base theme. Should contain token like primary, secondary, danger, success, sm, md, lg, xl which would be commonly used for styling and for responsive as well, use media and mixin for large screen and mobile screen, and those should reusable classes and adjust to it's responsive screen.

**Decision / Output:**
Created `.claude/rules/styling.md` with:
- **Three-layer token system**: Primitives → Semantics → Component tokens
- Primitives (`_primitives.scss`): raw values — colors, spacing, typography, radius, shadows, breakpoints
- Semantics (`_semantics.scss`): purpose aliases — `$color-primary`, `$color-danger`, `$spacing-md`, etc.
- Component tokens (`_components.scss`): component-specific variables mapping to semantics
- **Theme support** via CSS custom properties on `data-theme` attribute — light, dark, brand
- Components consume `var(--token)` only — never raw SCSS primitives
- Responsive mixins: `@include mobile`, `@include tablet`, `@include desktop`, `@include large-screen`
- Reusable utility classes: `.p-sm`, `.text-danger`, `.shadow-md`, `.rounded-lg`, `.hide-mobile`, etc.
- Single entry: `global.scss` imports all token files

---

### 5. Logging Rules

**Prompt:**
> Create a loggingService that has log, error, warn etc. which could be used across the application. Use of various console methods should not be allowed in components.

**Decision / Output:**
Created `.claude/rules/logging.md` with:
- `loggingService` at `src/services/loggingService.ts` with methods: `log`, `info`, `warn`, `error`, `debug`
- `log`, `info`, `debug` — dev only (silenced in production via `import.meta.env.MODE`)
- `warn`, `error` — always logged in all environments
- `console.*` banned everywhere except inside `loggingService` itself
- Single import pattern: `import { loggingService } from '@/services/loggingService'`

---

### 6. Accessibility (WCAG 2.1 AA)

**Prompt:**
> Add information related to WCAG 2.1 AA, add the keyboard navigation as well using tab for forward and shift tab for backward. Follow this standard across all the application in all the HTML elements, also add the aria attributes to all UI elements (aria-label, aria-role, aria-describedby, etc.). Also proper IDs should be present for all the components.

**Decision / Output:**
Created `.claude/rules/accessibility.md` with:
- Full WCAG 2.1 Level AA compliance required on all elements
- Every interactive and landmark element must have a unique descriptive `id`
- ARIA attribute reference table: `aria-label`, `aria-describedby`, `aria-labelledby`, `aria-required`, `aria-invalid`, `aria-expanded`, `aria-hidden`, `aria-live`, `aria-disabled`
- Keyboard navigation: `Tab` forward, `Shift+Tab` backward, `Enter`/`Space` activate, `Escape` close, arrow keys for composite widgets
- Custom interactive elements need `tabIndex={0}` + `onKeyDown`
- Focus outlines never removed without a visible replacement
- Modals must trap focus and restore it to the trigger on close
- Semantic HTML preference table (use `<button>` not `<div role="button">`)
- Contrast ratios: 4.5:1 normal text, 3:1 large text
- Form rules: `<label>` + `htmlFor`, `aria-required`, `role="alert"` for errors, `<fieldset>`/`<legend>` for groups
- Dynamic regions: `aria-live="polite"` for non-critical, `aria-live="assertive"` for critical

---

### 7. Testing Rules

**Prompt:**
> There should be test cases for all the functional and logic components, which should have proper mocking data and updating the mock data according the test criteria. And the component should at least pass 75% of the test cases. Add some default test validation for no logic components.

**Decision / Output:**
Created `.claude/rules/testing.md` with:
- **75% pass rate** required for all functional and logic components
- Functional/logic components must test: happy path, loading state, error state, empty state, user interactions, conditional rendering, prop variations
- Mock data defined at top of each test file, updated per test case — never one shared object for all tests
- Custom hooks tested via `renderHook` + `waitFor` covering `data`, `error`, `loading`, `isEmpty`
- **Presentational (no-logic) components** baseline: renders without crashing, correct content, ARIA attributes, snapshot
- Mocking via `vi.spyOn` — reset with `vi.restoreAllMocks()` after each test
- Mock data must match real TypeScript interface — no `any`
- Test files live next to source files in the same folder

---

### 8. Internationalisation (i18n)

**Prompt:**
> Initially it should support English. No hardcoded string across the application should be used directly. Create a common constant file and refer it across the application.

**Decision / Output:**
Created `.claude/rules/i18n.md` with:
- English only for now, structure ready for additional locales
- **Zero hardcoded strings** in JSX, components, hooks, or services
- Single source of truth: `src/constants/strings.ts` exporting `STRINGS` object
- Grouped by domain: `common`, `nav`, `auth`, `user`, `validation`, `errors`
- Dynamic strings implemented as functions inside constants: `minLength(n) => string`
- Only exceptions: `loggingService` messages, test descriptions, TypeScript type names
- Future multi-language path: replace `strings.ts` with a locale map — components stay unchanged

---

### 9. Error Handling

**Prompt:**
> Create an error Boundary at the root level of the application to catch the errors at the entry level and which would support the child components as well. Every component should have proper error handling mechanism for logically and UI as well. Create HTTP interceptors to handle all errors for API calls. Use the common loggingService for the errors and it should return the meaningful error message.

**Decision / Output:**
Created `.claude/rules/error-handling.md` with four defined layers:

1. **ErrorBoundary** (`src/components/ErrorBoundary.tsx`) — class component wrapping the full app in `main.tsx`. Catches render errors, logs via `loggingService`, shows fallback UI. Child subtrees can add their own `<ErrorBoundary fallback={...}>`.

2. **HTTP Interceptor** (`src/services/httpClient.ts`) — single entry point for all API calls. Maps status codes (400, 401, 403, 404, 500, 502, 503) to meaningful messages from `STRINGS`. Logs every failure via `loggingService`. Throws a clean `Error`. Raw `fetch`/`axios` never used in services directly.

3. **Custom hooks** — catch thrown errors, log via `loggingService`, store `error.message` as string in state. Never rethrow. Never expose raw `Error` object to components.

4. **Components** — read error from hook state, render with `role="alert"` and `aria-live`, all messages from `STRINGS`. Never catch or log inside a component.

Error flow documented: API fail → `httpClient` → hook → component UI / ErrorBoundary.

---

### 10. Architecture

**Prompt:**
> Follow this default architecture [full folder structure provided]. In future the structure might change a little bit, but this is the main structure it should follow.

**Decision / Output:**
Created `.claude/rules/architecture.md` with full annotated folder tree:

```
src/
  config/               — env.ts, env.prod.ts
  app/core/
    models/             — domain TypeScript interfaces
    services/           — domain service layer
  features/             — one folder per product feature (dashboard, auth)
  infrastructure/
    logging/            — loggingService
    storage/            — storageService
    error/              — errorService, ErrorBoundary, errorTypes
    i18n/               — en.ts, strings.ts
    config/             — appConfig.ts
    interceptors/       — errorInterceptor, loggingInterceptor, apiClient
  shared/
    components/         — Button, Modal, Badge
    hooks/              — useLocalStorage, useDebounce
    utils/              — formatDate, cn
  App.tsx, routes.tsx, main.tsx

styles/
  _tokens.primitives.scss
  _tokens.semantic.scss
  _themes.scss
  index.scss
```

Dependency direction: `features/` → `app/core/` → `infrastructure/` (never reversed). Features do not import from each other. Shared needs move to `shared/`.

---

### 11. Coding Standards

**Prompt:**
> Component naming PascalCase. Constants UPPER_SNAKE_CASE. File naming PascalCase for components, camelCase for rest. Props always typed with interface. Use unknown or proper types. Imports absolute paths with @/ alias. Services should contain pure data, no UI logic. Always type props with interface. Accessibility aria attributes on all interactive elements. State mutation always immutable. API calls service layer only, never inline. Use arrow functions only where they need to be used. Avoid memory leakages. Add conditional rendering. Use common storageService. Limit the file size to 300–400 lines and for SCSS 200. Proper naming convention for components and its methods. Code should be readable. Use reusable components instead of writing the logic again and again. Follow the proper structure in file creation of data declaration, state, props, hooks, functions followed by return. Have the test file tag along with the original file. Avoid unnecessary renders in the components, keep it clean. Add a single line comment for every function and component. Have proper loader before loading every state or props dependent component. Have a validation check as well where it's required. Do not use `any` in TypeScript. Do not swallow errors — every caught error must be logged or re-thrown.

**Decision / Output:**
Created `.claude/rules/coding-standards.md` with:
- Naming table: PascalCase (components/files), UPPER_SNAKE_CASE (constants), camelCase (functions/hooks/non-component files), kebab-case (SCSS)
- TypeScript: no `any`, named prop interfaces, always immutable state updates
- Imports: `@/` absolute paths only, grouped (external → internal → styles)
- File structure order: imports → types → constants → state → context → hooks → handlers → return
- File size: `.tsx/.ts` 300–400 lines, `.scss` 200 lines
- Comments: one line per function/component (what/why only)
- Arrow functions: callbacks and handlers only — components and services use named declarations
- Reusability: extract at 2 occurrences, use `shared/` first
- Rendering: loader before dependent content, empty states, conditional guards, no inline object creation
- Memory leaks: `AbortController` with `useEffect` cleanup
- Errors: never swallow — log via `loggingService` or rethrow

---

### 12. Security Rules

**Prompt:**
> No Sensitive Data in URL Params. Authentication & Tokens — never store tokens in localStorage — XSS can steal them. Always send auth header via interceptor — never hardcode. Auth Handle 401 globally via interceptor. Never expose API keys in frontend code.

**Decision / Output:**
Created `.claude/rules/security.md` with:
- Tokens stored in memory (Context/state) or `httpOnly` cookies — never `localStorage`/`sessionStorage`
- `Authorization` header set only by `apiClient` interceptor — never manually in services or components
- Token read from auth context/store inside the interceptor
- **401 handling** in `errorInterceptor.ts` only — clears token, logs via `loggingService`, redirects to `/login`
- No sensitive data in URL query strings — use request body or headers
- Env vars accessed only through `config/env.ts` — never `import.meta.env` directly in components/services
- Secret keys never prefixed with `VITE_` (would expose them to the browser bundle)
- `dangerouslySetInnerHTML` banned unless content is sanitised with DOMPurify
- All user input validated at submission
- Security events always logged — never silently ignored

---

### 13. Optimization Rules

**Prompt:**
> Memoization, Code Splitting & Lazy Loading, Virtualization — Large Lists, Avoid Expensive Re-renders, useTransition — Non-Urgent Updates, Bundle Optimization. Use hooks like useMemo and useCallback where ever possible to avoid re-renders. Use proper pagination with exact values to avoid burden on the API data. Use debounce and throttling as well in the application where required. Should follow SEO & Core Web Vitals for React. Some criteria like LCP under 2.5s, CLS under 0.1, FCP under 2s, etc. Keep the performance of the application in check.

**Decision / Output:**
Created `.claude/rules/optimization.md` with:
- **Core Web Vitals targets**: LCP < 2.5s, FCP < 2.0s, CLS < 0.1, INP < 200ms, TTFB < 600ms
- `useMemo` for expensive derived values, `useCallback` for handlers passed to memoised children, `React.memo` for pure presentational components
- All page-level components lazy loaded via `React.lazy` + `Suspense` with meaningful fallback
- Lists of 50+ items must use `@tanstack/react-virtual`
- Server-side pagination with explicit `page` and `pageSize` from `appConfig.ts`
- Debounce (300ms default) for search/filter inputs via `useDebounce` hook
- Throttle (100ms default) for scroll/resize handlers
- No inline objects/arrays/functions in JSX — breaks memoization
- `useTransition` for non-critical state updates (filter, sort, tab switches)
- Tree-shaken imports only — individual Ant Design imports, no `import * from 'antd'`
- SEO: document title updated per route, `alt` text, no layout shift, preload/preconnect in `index.html`

---

### 14. Config & Build Rules

**Prompt:**
> Use rollup configuration. TypeScript configuration (enable strict mode along with checks for unused variables, unused parameters, and implicit returns. This catches bugs at compile time rather than runtime.) For configuration of the bundle like TypeScript and Vite. Zero TypeScript errors before build starts. All tests pass before build. Zero ESLint errors before build starts.

**Decision / Output:**
Created `.claude/rules/config-build.md` with:
- **Build script enforces gates in order**: `tsc --noEmit` → `eslint src` → `vitest run` → `vite build`
- **TypeScript strict config**: `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`
- **Vite config**: `@/` alias, esbuild minification, source maps, 500kb chunk warning limit, jsdom test environment
- **Coverage thresholds**: 75% lines, functions, branches, statements
- **Rollup manual chunks**: React ecosystem, Ant Design, and vendor libs in separate cache-friendly chunks
- **ESLint rules**: `no-console` as error, `no-explicit-any` as error, `jsx-a11y` plugin, `react-hooks/exhaustive-deps` as warning
- Named `package.json` scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `test:run`, `test:coverage`

---

### 15. CLAUDE.md Setup

**Prompt:**
> Add the information that all the rule files have to be referred to whenever you are generating code.

**Decision / Output:**
Created `CLAUDE.md` at the project root with:
- Mandatory instruction to read and apply all rule files before any code generation
- Linked table of all 3 context files and 13 rule files with one-line descriptions
- Four non-negotiable build gates
- Quick-reference list of 10 most critical rules (no `any`, no hardcoded strings, no `console.*`, etc.)
