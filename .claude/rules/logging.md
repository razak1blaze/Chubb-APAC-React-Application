# Logging Rules

## Rule

- All logging goes through `loggingService` — never call `console.log`, `console.error`, `console.warn`, etc. directly in components, hooks, or services
- `loggingService` is the single place where console methods are allowed

---

## loggingService (`src/services/loggingService.ts`)

```ts
const isDev = import.meta.env.MODE === 'development';

export const loggingService = {
  log(message: string, ...args: unknown[]): void {
    if (isDev) console.log(`[LOG] ${message}`, ...args);
  },

  info(message: string, ...args: unknown[]): void {
    if (isDev) console.info(`[INFO] ${message}`, ...args);
  },

  warn(message: string, ...args: unknown[]): void {
    console.warn(`[WARN] ${message}`, ...args);
  },

  error(message: string, error?: unknown): void {
    console.error(`[ERROR] ${message}`, error ?? '');
  },

  debug(message: string, ...args: unknown[]): void {
    if (isDev) console.debug(`[DEBUG] ${message}`, ...args);
  },
};
```

---

## Usage

```ts
// In a service or custom hook
import { loggingService } from '@/services/loggingService';

try {
  const data = await fetchUsers();
  loggingService.log('Users fetched', data);
} catch (err) {
  loggingService.error('Failed to fetch users', err);
  throw err;
}
```

---

## Rules Summary

| Rule | Detail |
|---|---|
| `console.*` in components | Not allowed |
| `console.*` in hooks | Not allowed |
| `console.*` in services | Not allowed — use `loggingService` |
| `console.*` allowed | Only inside `loggingService` itself |
| `log` / `info` / `debug` | Dev only — silenced in production |
| `warn` / `error` | Always logged in all environments |
