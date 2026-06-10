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

---

## Session 2 — 2026-06-09 — Application Scaffold & Dashboard Build

---

### 16. Basic React Application Scaffold

**Prompt:**
> Scaffold basic react application v19

**Initial Response (rejected):**
Claude attempted to scaffold the full enterprise architecture (65+ files including infrastructure, features, SCSS token system, MSW mock server, etc.) following all rule files from Session 1. User interrupted and clarified they only wanted a minimal Hello World.

**Correction Prompt:**
> just the default react application with hello world not the whole coding scenario

**Decision / Output:**
Scaffolded a minimal Vite + React 19 + TypeScript Hello World application:
- `package.json` — React 19, react-dom, TypeScript, Vite, @vitejs/plugin-react
- `tsconfig.json` — references tsconfig.app.json and tsconfig.node.json
- `tsconfig.app.json` — strict TypeScript config for src/
- `tsconfig.node.json` — TypeScript config for vite.config.ts
- `vite.config.ts` — minimal Vite config with React plugin
- `index.html` — standard Vite entry
- `.gitignore` — standard Node/Vite ignores
- `src/main.tsx` — mounts App with StrictMode
- `src/App.tsx` — Hello World component

All extra files (styles/, src/infrastructure/, etc.) that were accidentally created were cleaned up via `rm -rf`.

---

### 17. Mock Data Seed Script

**Prompt:**
> Generate a seed script to populate 200 records of this data. Need a mock data in db.json file

**Schema provided:**
- `id` UUID, `policyNumber` String (POL-XXXXXX), `policyholderName` String (APAC names), `lineOfBusiness` Enum (Property, Casualty, A&H, Marine), `status` Enum (Active, Expired, Pending, Cancelled), `premiumAmount` Decimal (1,000–5,000,000), `currency` (USD, SGD, HKD, AUD, JPY, THB), `effectiveDate` Date, `expiryDate` Date, `region` (8 APAC regions), `underwriter` String, `flaggedForReview` Boolean (default false)

**Decision / Output:**
Created `scripts/seed.js` — a standalone Node.js ES module script that generates 220 policy records with:
- Realistic APAC names pooled by region (20 names × 8 regions)
- Region-matched currencies (Singapore→SGD, Japan→JPY, etc.)
- Random premium amounts between 1,000 and 5,000,000
- 1-year policy periods with effectiveDate spanning 2020–2024
- 10% flagged-for-review rate, 20 rotating underwriters
- Sequential policy numbers: POL-000001 through POL-000220

Added `json-server ^1.0.0-beta.3` to devDependencies and two new npm scripts:
- `npm run seed` — regenerates db.json with fresh random data
- `npm run mock` — starts json-server on port 3001

Generated and committed `db.json` with 220 records. Verified json-server returns the correct paginated response shape: `{ first, prev, next, last, pages, items, data[] }`.

---

### 18. Dashboard Page — Pre-Development Clarifications

**Prompt:**
> Now let's write the code and develop our application step by step. Don't assume things just ask me before developing anything.
> First there should be a header which would have a toggle button to top right corner for changing the theme from dark to light. Let's have a default theme for our application as light blue gradient horizontally background for light theme. Next the default page dashboardPage which shows the table list of our policies from our mock server, and have pagination of size limit to 10 records with table header like status, line of business, date range, and region.

**Clarification questions asked:**
1. Besides the theme toggle, what else goes in the header? (logo, nav links, user avatar?)
2. For dark theme, colour preference — dark grey/charcoal, navy, or other?
3. Should the table also show policy number and policyholder name?
4. "Date range" — single column combining effectiveDate → expiryDate?
5. Should clicking a row do anything (detail view), or list-only?

**User answers:**
1. Header: app name at centre, toggle at far right
2. Dark theme: dark grey for now
3. Yes — policy number and policyholder name should also be shown
4. Yes — date range as a single column: effectiveDate → expiryDate
5. Scope for future bulk actions: multi-select via checkboxes, "Flag for Review" bulk action, clear visual feedback on success/failure. Server-side filtering by status, LOB, date range, region to be added. Free-text search across policy number, policyholder name, underwriter. Configurable page size. Summary panel showing counts by status, total premium by LOB, policies expiring within 30 days — updates when filters applied.

**Focus for this step:** Dashboard with list in default state (no active filters).

---

### 19. Dashboard Implementation

**Decision / Output:**
Installed `antd ^5.24.0`, `@ant-design/icons ^5.6.0`, `dayjs ^1.11.13`.

Created the following files:

**`src/types/policy.ts`**
- `Policy` interface matching the full schema
- `PoliciesPageResponse` matching json-server v1 paginated shape
- `PolicyFilters` interface (status, lineOfBusiness, region, search, dateFrom, dateTo)
- `PolicySummary` interface (countByStatus, premiumByLOB, expiringWithin30Days)
- Exported constants: `POLICY_STATUSES`, `LINES_OF_BUSINESS`, `REGIONS`, `DEFAULT_FILTERS`

**`src/contexts/ThemeContext.tsx`**
- `AppTheme` type: `'light' | 'dark'`
- `ThemeProvider` with `useState` defaulting to `'light'`
- `useTheme()` hook with guard

**`src/hooks/usePolicies.ts`**
- Accepts `{ page, pageSize, filters }`
- Builds URL params for json-server v1 (`_page`, `_per_page`)
- Wires status, lineOfBusiness, region filters natively (json-server exact-match)
- TODO comments for search and date range (next step)
- `AbortController` for cleanup on unmount/re-render
- Returns `{ policies, total, loading, error, refetch }`

**`src/hooks/usePolicySummary.ts`**
- Fetches all matching records without pagination
- `computeSummary()` calculates countByStatus, premiumByLOB, expiringWithin30Days
- Returns `{ summary, loading, refetch }`

**`src/components/Header/Header.tsx`**
- App name centred using flex spacers (true centre independent of right section width)
- Sun/moon icons flanking an antd Switch
- Background: white (light) / dark grey (dark)

**`src/components/SummaryPanel/SummaryPanel.tsx`**
- Row 1: 4 status count cards with colour-coded icons
- Row 2: 4 LOB premium cards + 1 expiring-within-30-days card
- Skeleton loading state

**`src/components/FilterBar/FilterBar.tsx`**
- Search input, Status select, Line of Business select, Region select, Date range picker
- Status/LOB/Region onChange wired to filter state (affects API calls)
- Search and date range: state and UI ready, API wiring deferred to next step
- "Clear filters" button appears only when any filter is active

**`src/components/PolicyTable/PolicyTable.tsx`**
- Ant Design Table with `rowSelection` checkboxes
- Columns: Policy Number (fixed left), Policyholder Name, Status (Tag), Line of Business (Tag), Date Range, Region
- Bulk action toolbar: visible when rows selected, shows "Flag for Review" + "Clear Selection"
- Flag for Review: PATCH `/policies/:id` with `{ flaggedForReview: true }` for each selected ID
- antd `App.useApp()` notification on success/failure
- Configurable page size via `showSizeChanger` (options: 10, 20, 50)

**`src/pages/Dashboard.tsx`**
- Manages filter state, page, pageSize
- `handleFilterChange` resets page to 1 on filter change
- Calls `usePolicies` (table) and `usePolicySummary` (stats) with same filter params
- `handleBulkActionSuccess` triggers table refetch

**`src/App.tsx`**
- `ThemeProvider` wraps `AppContent`
- `AppContent` uses `useTheme()` to configure antd `ConfigProvider` (dark/default algorithm)
- antd `App` wrapper for notification context
- Page background: light blue gradient (light) / `#111827` (dark)
- Header sticky at top, Dashboard in padded `<main>` up to 1440px

---

### 20. Visual Refinements — Header & Background

**Prompt:**
> Header in dark blue background and the dashboard with much brighter blue than existing and there should be a button for summary to show the information in graph format

**Decision / Output:**
Installed `recharts ^3.x`.

**Header** (`src/components/Header/Header.tsx`):
- Background changed from conditional white/dark-grey to fixed `#0a2751` (dark navy) in both themes
- App name and icons set to white/light colours for contrast on dark background
- Theme toggle still functional; only the page and antd components respond to the theme switch

**Dashboard background** (`src/App.tsx`):
- Light theme: `linear-gradient(to right, #3b82f6, #2563eb, #1d4ed8)` — vivid saturated blue
- Dark theme: `#0c1a2e` — deep navy

**SummaryPanel** (`src/components/SummaryPanel/SummaryPanel.tsx`):
- Added `viewMode` state (`'cards' | 'chart'`)
- "View as Chart" / "View as Cards" toggle button in panel header using `BarChartOutlined` / `AppstoreOutlined` icons
- **Cards view**: unchanged stat tiles
- **Chart view**:
  - Donut/Pie chart (`PieChart` + `Pie` innerRadius=68 outerRadius=100) showing policy counts by status with % labels and `Legend`
  - Bar chart (`BarChart` + `Bar`) showing total premium by LOB with colour-coded bars, Y-axis using `formatPremium` formatter
  - Expiring ≤ 30 days alert strip always visible in chart mode
- Fixed recharts TypeScript issues: used `PieLabelRenderProps` for Pie label, `unknown` for Tooltip formatter value

---

### 21. Revert Dashboard Background

**Prompt:**
> Change the light color code to previous existing color, please remove the brighter blue and keep the existing light blue gradient

**Decision / Output:**
Reverted `src/App.tsx` light theme background from `linear-gradient(to right, #3b82f6, #2563eb, #1d4ed8)` back to the original `linear-gradient(to right, #dbeafe, #e0f2fe, #eff6ff)`.
Dark theme background unchanged (`#0c1a2e`). Header dark navy unchanged (`#0a2751`).

---

### 22. Canonical Architecture Refactor

**Prompt:**
> (Implicit — codebase was brought in line with the folder structure defined in `.claude/rules/architecture.md` before continuing with further features.)

**Decision / Output:**
Reorganised the entire `src/` tree from the initial ad-hoc layout to the canonical architecture defined in the rules. All files were moved and imports updated. No logic changed — pure structural refactor.

| Before | After |
|---|---|
| `src/types/policy.ts` | `src/app/core/models/policy.model.ts` |
| `src/services/loggingService.ts` | `src/infrastructure/logging/loggingService.ts` |
| `src/services/httpClient.ts` | `src/infrastructure/interceptors/apiClient.ts` |
| `src/constants/strings.ts` | `src/infrastructure/i18n/strings.ts` |
| `src/components/ErrorBoundary.tsx` | `src/infrastructure/error/ErrorBoundary.tsx` |
| `src/contexts/ThemeContext.tsx` | `src/shared/contexts/ThemeContext.tsx` |
| `src/hooks/useDebounce.ts` | `src/shared/hooks/useDebounce.ts` |
| `src/components/Header/` | `src/shared/components/Header/` |
| `src/hooks/usePolicies.ts` + `usePolicySummary.ts` | `src/features/dashboard/hooks/` |
| `src/components/SummaryPanel/`, `FilterBar/`, `PolicyTable/` | `src/features/dashboard/components/` |
| `src/pages/Dashboard.tsx` | `src/features/dashboard/Dashboard.tsx` |

New file added as part of this: `src/app/core/services/policyService.ts` — extracted HTTP-call logic from the hooks into the domain service layer. Service exposes three functions: `fetchPoliciesPage`, `fetchAllPolicies`, `flagPolicyForReview`. All funnel through `apiClient.get` / `apiClient.patch` — never raw `fetch`.

`apiClient.ts` updated to export a named object `{ get, patch }` (previously a default function). Abort signal propagated correctly from hooks through the service to the HTTP call.

---

### 23. Full Test Suite

**Prompt:**
> (Test files were created alongside each source file to comply with the `.claude/rules/testing.md` requirement.)

**Decision / Output:**
Test files created at the same location as each source file. All tests run via `vitest run` and pass.

| Test file | Coverage focus |
|---|---|
| `src/infrastructure/logging/loggingService.test.ts` | Spy on `console.*` — confirms log/info/debug are dev-only and warn/error always fire |
| `src/infrastructure/interceptors/apiClient.test.ts` | Happy path, non-ok response (maps status → message), network error, AbortError passthrough |
| `src/app/core/services/policyService.test.ts` | `fetchPoliciesPage` pagination params, status filter, search `_where` OR param, `fetchAllPolicies` no pagination, `flagPolicyForReview` PATCH body |
| `src/features/dashboard/hooks/usePolicies.test.ts` | Loading state, data on success, error on failure, network throw, filter URL params, search URL params, `refetch()` |
| `src/features/dashboard/hooks/usePolicySummary.test.ts` | Loading, summary computation, filter propagation |
| `src/shared/hooks/useDebounce.test.ts` | Returns initial value, debounces after delay, updates on change |
| `src/shared/contexts/ThemeContext.test.tsx` | Defaults to light, `toggleTheme` switches between light/dark, guard throws outside provider |
| `src/infrastructure/error/ErrorBoundary.test.tsx` | Renders children normally, catches render error and shows fallback, custom fallback prop |
| `src/shared/components/Header/Header.test.tsx` | Renders app name, toggle switch present, clicking toggle calls `toggleTheme` |
| `src/features/dashboard/components/SummaryPanel/SummaryPanel.test.tsx` | Skeleton in loading, count tiles rendered, premiums rendered, chart toggle switch |
| `src/features/dashboard/components/FilterBar/FilterBar.test.tsx` | Renders all inputs, status select calls `onChange`, clear button visible with active filter |
| `src/features/dashboard/components/PolicyTable/PolicyTable.test.tsx` | Table renders rows, pagination present, bulk action toolbar visible on selection, flag action calls service |
| `src/features/dashboard/Dashboard.test.tsx` | Integration: loads with mocked hook data, filters propagated, page resets on filter change |
| `src/App.test.tsx` | Renders without crash, ThemeProvider wraps content, ConfigProvider receives correct algorithm |

---

## Session 3 — 2026-06-09 — README, Presentation & Screenshots

---

### 24. README.md

**Prompt:**
> Create a README with the project description, how to start the project and the GitHub link: `https://github.com/razak1blaze/Chubb-APAC-React-Application.git`

**Decision / Output:**
Created `README.md` at project root with:
- One-paragraph project description (policy management dashboard for Chubb APAC)
- Features list: policy table, search, bulk actions, summary panel (cards + charts), theme toggle
- Tech stack table (React 19, TypeScript, Vite 6, Ant Design 5, SCSS + Tailwind, Recharts, Context API, json-server v1, Vitest)
- Prerequisites (Node.js v18+, npm v9+)
- Step-by-step getting started: clone → install → `npm run seed` → `npm run mock` → `npm run dev`
- Full npm scripts table
- Project structure diagram (canonical architecture)
- Architecture layer diagram and responsibilities
- Development notes (mock server must start before dev server, STRINGS, loggingService, Context-only storage)

Repository link pointed to the `dev` branch: `https://github.com/razak1blaze/Chubb-APAC-React-Application/tree/dev`

---

### 25. PowerPoint Presentation

**Prompt:**
> Create a presentation for our project with some working project screenshots and the architecture flow and my structure created for AI like .claude folder, its rules and CLAUDE.md files. Add all the required things from the images — 1st and last slides should match image 1 and 3, image 2's data should be on the other slides. Also add our working flow of the live application from the browser. Generate me a PPT.

*(Three HCLTech branded slide images were provided as reference for colour palette and layout.)*

**Key decisions:**
- **No external packages** — user rejected python-pptx ("why do we need this package, can't we just generate a normal PPT file?"). Switched to **PowerShell COM automation** using the installed PowerPoint 16.0 (`New-Object -ComObject PowerPoint.Application`).
- **HCLTech brand palette**: Purple `#6B21A8` (rgb 107 33 168) and Blue `#38BDF8` (rgb 56 189 248) from the reference images.
- **Gradient backgrounds**: Title and Closing slides use `TwoColorGradient(3, 1)` (DiagonalUp, variant 1) with purple → blue gradient. Required `slide.FollowMasterBackground = 0` before the gradient call.
- **PowerPoint colour encoding**: integers are in BGR format — `r + g*256 + b*65536`.
- **Dimensions**: 13.333 × 7.5 inches = 960 × 540 points (1 inch = 72 points, 16:9 widescreen).
- **UTF-8 encoding issue**: PowerShell 5.1 reads `.ps1` files without BOM as Windows-1252, garbling characters like `→` (U+2192). Fix: re-saved the script using `[System.IO.File]::WriteAllText(path, content, [System.Text.UTF8Encoding]::new($true))` with a UTF-8 BOM.

**Output — `Chubb_Project_Radical_Presentation.pptx` (12 slides):**

| # | Title |
|---|---|
| 1 | Title slide — HCLTech purple-to-blue diagonal gradient |
| 2 | Agenda — 5 items matching reference image 2 |
| 3 | Architecture Design & Decisions |
| 4 | Project Folder Structure (.claude rules & CLAUDE.md) |
| 5 | GIT Details & Working Platform |
| 6 | API Specification (json-server v1 endpoint table) |
| 7 | AI Working Journal |
| 8 | App Flow: Dashboard Overview |
| 9 | App Flow: Summary Panel |
| 10 | App Flow: Filters, Search & Bulk Actions |
| 11 | Testing Strategy |
| 12 | Closing slide — HCLTech gradient, razak1blaze branding |

---

### 26. Application Screenshots Added to PPTX

**Prompt:**
> Can you add these images as well in the PPTX?

*(Four browser screenshots of the running application at `http://localhost:3000` were provided.)*

**Prompt (follow-up):**
> Added the images in the folder.

*(User saved the 4 screenshots to `c:\...\Chubb-APAC-React-Application\screenshots\` with timestamp-based names.)*

**Decision / Output:**
Used a second PowerShell COM script to open the existing PPTX and insert **2 new slides at position 8** (after the AI Journal slide, before the text-based App Flow slides). Each new slide shows two screenshots side-by-side in a 2-up layout for direct theme comparison.

| Slide | Title | Left image | Right image |
|---|---|---|---|
| 8 | Application Screenshots — Light Theme | Cards view | Charts view |
| 9 | Application Screenshots — Dark Theme | Cards view | Charts view |

Image scaling: each column is 6.25" × 6.0". Images are scaled maintaining aspect ratio (`Min(availW/imgW, availH/imgH)`) and centred within the column. Aspect ratio for all 4 screenshots was portrait (~377–380 pts wide × 432 pts tall).

After insertion the PPTX has **14 slides** total. Temporary helper scripts (`gen_ppt.ps1`, `add_screenshots.ps1`) were deleted after use.

Screenshots saved in `screenshots/` folder (git-ignored):
- `Screenshot 2026-06-09 184305.png` — Light theme, cards view (145 KB)
- `Screenshot 2026-06-09 184338.png` — Light theme, charts view (126 KB)
- `Screenshot 2026-06-09 184403.png` — Dark theme, cards view (88 KB)
- `Screenshot 2026-06-09 184428.png` — Dark theme, charts view (84 KB)
