# Architecture Rules

## Folder Structure

This is the canonical project structure. Features and files are added within this skeleton — the top-level layout does not change without a deliberate architectural decision.

```
src/
├── config/
│   ├── env.ts                        # environment variable access (typed)
│   └── env.prod.ts                   # production env overrides
│
├── app/
│   ├── core/
│   │   ├── models/
│   │   │   ├── course.model.ts       # shared domain types/interfaces
│   │   │   └── user.model.ts
│   │   └── services/
│   │       ├── courseService.ts      # domain service layer (data only, no UI)
│   │       └── userService.ts
│
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── CourseTable/
│   │   │   │   ├── CourseTable.tsx
│   │   │   │   └── CourseTable.test.tsx
│   │   │   ├── FilterBar/
│   │   │   │   ├── FilterBar.tsx
│   │   │   │   └── FilterBar.test.tsx
│   │   │   └── SummaryPanel/
│   │   │       ├── SummaryPanel.tsx
│   │   │       └── SummaryPanel.test.tsx
│   │   ├── Dashboard.tsx             # feature entry point / page component
│   │   └── Dashboard.test.tsx
│   │
│   └── auth/
│       ├── components/
│       │   ├── LoginForm/
│       │   └── SignupForm/
│       ├── Auth.tsx
│       └── Auth.test.tsx
│
├── infrastructure/
│   ├── logging/
│   │   ├── loggingService.ts         # central logger (log, info, warn, error, debug)
│   │   └── loggingService.test.ts
│   ├── storage/
│   │   ├── storageService.ts         # Context API storage wrapper
│   │   └── storageService.test.ts
│   ├── error/
│   │   ├── errorService.ts           # error parsing and formatting
│   │   ├── ErrorBoundary.tsx         # root error boundary component
│   │   └── errorTypes.ts             # shared error type definitions
│   ├── i18n/
│   │   ├── en.ts                     # English string values
│   │   └── strings.ts                # exported STRINGS constant (active locale)
│   ├── config/
│   │   └── appConfig.ts              # app-wide config values
│   └── interceptors/
│       ├── errorInterceptor.ts       # maps HTTP errors to clean messages
│       ├── loggingInterceptor.ts     # logs all requests/responses
│       └── apiClient.ts              # single HTTP client (wraps fetch/axios)
│
├── shared/
│   ├── components/
│   │   ├── Button/
│   │   ├── Modal/
│   │   └── Badge/
│   ├── hooks/
│   │   ├── useLocalStorage.ts
│   │   └── useDebounce.ts
│   └── utils/
│       ├── formatDate.ts
│       └── cn.ts                     # class name utility (tailwind helper)
│
├── App.tsx                           # root component, context providers
├── routes.tsx                        # all application routes
└── main.tsx                          # entry point, mounts ErrorBoundary + App

styles/
├── _tokens.primitives.scss           # raw design values (colors, spacing, etc.)
├── _tokens.semantic.scss             # purpose-driven aliases (primary, danger, etc.)
├── _themes.scss                      # light / dark / brand CSS custom properties
└── index.scss                        # global imports and base reset
```

---

## Layer Responsibilities

### `config/`
Typed access to environment variables. Nothing outside this folder reads `import.meta.env` directly.

### `app/core/`
Domain models (TypeScript interfaces) and domain services. Services return data only — no state, no UI, no side effects beyond the API call.

### `features/`
One folder per product feature (e.g. `dashboard`, `auth`). Each feature owns its page component, sub-components, and tests. Features do not import from each other — shared needs move to `shared/`.

### `infrastructure/`
Cross-cutting concerns: logging, storage, error handling, i18n, HTTP client, interceptors. No UI logic lives here. All other layers depend inward on infrastructure — infrastructure never imports from `features/`.

### `shared/`
Reusable, feature-agnostic components, hooks, and utilities. No business logic — if it references a domain model it belongs in `app/core/` or a feature.

### `styles/`
Global token files and base styles only. Component-level SCSS lives alongside the component file.

---

## Rules

- **One component per folder** — each component gets its own folder with `Component.tsx` and `Component.test.tsx` at minimum
- **Features are isolated** — a feature folder must not import from another feature folder
- **Shared needs move up** — if two features need the same thing, it moves to `shared/`
- **Infrastructure is a foundation** — `features/` and `shared/` import from `infrastructure/`, never the reverse
- **No barrel re-exports by default** — import from the specific file, not an `index.ts` barrel, unless the barrel is intentional and maintained
- **Models stay in `app/core/models/`** — TypeScript interfaces for domain entities are not defined inside feature folders
- **`apiClient.ts` is the only HTTP entry point** — services never call `fetch` or `axios` directly
- **`loggingService.ts` is the only logger** — no `console.*` anywhere else
- **`strings.ts` is the only string source** — no hardcoded user-facing strings outside `i18n/`
- **Test files live next to the file they test** — not in a separate `__tests__` folder

---

## Dependency Direction

```
features/  →  app/core/  →  infrastructure/
shared/    →  infrastructure/
                ↓
           (never reversed)
```
