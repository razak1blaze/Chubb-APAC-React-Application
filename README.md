# Chubb APAC Policy Management

A policy management dashboard for Chubb APAC, built with React 19 and TypeScript. The application displays a paginated list of insurance policies with filtering, bulk actions, summary statistics, and light/dark theme support.

**Repository:** [https://github.com/razak1blaze/Chubb-APAC-React-Application/tree/dev](https://github.com/razak1blaze/Chubb-APAC-React-Application/tree/dev)

---

## Features

- **Policy Table** — paginated list of policies with server-side filtering by status, line of business, region, and date range
- **Search** — debounced free-text search across policy number, policyholder name, and underwriter
- **Bulk Actions** — multi-select rows and flag policies for review
- **Summary Panel** — live stats showing counts by status, total premium by line of business, and policies expiring within 30 days; toggles between cards and charts
- **Theme Toggle** — switch between light and dark theme at runtime

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| UI Library | Ant Design 5 |
| Styling | SCSS (design tokens) + Tailwind CSS |
| Charts | Recharts |
| State | Context API |
| Mock API | json-server v1 |
| Testing | Vitest + React Testing Library |

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/razak1blaze/Chubb-APAC-React-Application
cd Chubb-APAC-React-Application
```

### 2. Install dependencies

```bash
npm install
```

### 3. Seed mock data (first time only)

Generates `db.json` with 220 policy records:

```bash
npm run seed
```

### 4. Start the mock API server

The mock server must be running before the dev server:

```bash
npm run mock
```

This starts json-server on **http://localhost:3001**.

### 5. Start the development server

In a separate terminal:

```bash
npm run dev
```

This starts Vite on **http://localhost:3000** and opens the browser automatically.

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite development server on port 3000 |
| `npm run mock` | Start the json-server mock API on port 3001 |
| `npm run seed` | Regenerate `db.json` with 220 fresh policy records |
| `npm run build` | Run TypeScript check → ESLint → tests → Vite build |
| `npm run typecheck` | TypeScript type check with no output (`tsc --noEmit`) |
| `npm run lint` | Run ESLint with zero warnings allowed |
| `npm run test` | Run Vitest in watch mode |
| `npm run test:run` | Run all tests once |
| `npm run test:coverage` | Run tests with coverage report (75% threshold) |
| `npm run preview` | Preview the production build locally |

---

## Project Structure

```
src/
├── app/core/
│   ├── models/          # TypeScript interfaces (Policy, PolicyFilters, etc.)
│   └── services/        # Domain service layer (policyService)
├── features/
│   └── dashboard/       # Dashboard page, components, and hooks
├── infrastructure/
│   ├── error/           # ErrorBoundary, errorTypes
│   ├── i18n/            # STRINGS constants (no hardcoded strings in components)
│   ├── interceptors/    # apiClient, HTTP interceptors
│   └── logging/         # loggingService
├── shared/
│   ├── components/      # Reusable UI components (Header)
│   ├── contexts/        # ThemeContext
│   └── hooks/           # useDebounce
└── config/              # env.ts — typed environment variable access

styles/
├── tokens/              # _primitives, _semantics, _components, _themes, _mixins
└── index.scss           # Global imports and base reset
```

---

## Architecture

The project follows a layered architecture enforced by [CLAUDE.md](CLAUDE.md):

```
features/  →  app/core/  →  infrastructure/
shared/    →  infrastructure/
```

- **`infrastructure/`** — logging, HTTP client, error boundary, i18n. Never imports from features.
- **`app/core/`** — domain models and services. Returns data only, no UI logic.
- **`features/`** — one folder per product feature. Features do not import from each other.
- **`shared/`** — reusable, feature-agnostic components, hooks, and utilities.

---

## Development Notes

- Start the mock server (`npm run mock`) **before** the dev server (`npm run dev`) to avoid a port conflict on 3001.
- All user-facing strings are sourced from `src/infrastructure/i18n/strings.ts` — no hardcoded strings in components.
- All logging goes through `loggingService` — no `console.*` in application code.
- Tokens are never stored in `localStorage` — Context API is the only storage mechanism.
