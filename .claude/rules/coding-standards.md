# Coding Standards

## Naming Conventions

| Target | Convention | Example |
|---|---|---|
| Components | PascalCase | `UserCard`, `FilterBar` |
| Component files | PascalCase | `UserCard.tsx`, `FilterBar.tsx` |
| Non-component files | camelCase | `userService.ts`, `formatDate.ts` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT`, `API_BASE_URL` |
| Functions / methods | camelCase | `handleSubmit`, `fetchUsers` |
| Hooks | camelCase, `use` prefix | `useUsers`, `useDebounce` |
| Interfaces | PascalCase, no `I` prefix | `UserProps`, `CourseModel` |
| SCSS classes | kebab-case | `.user-card`, `.filter-bar` |

---

## TypeScript

- **Never use `any`** — use `unknown`, a specific type, or a proper interface
- **Always type props with an interface** — named export, not inline
- **State mutation is always immutable** — never mutate objects or arrays directly; spread or use functional updates

```ts
// Props interface — named export
export interface UserCardProps {
  user: User;
  onEdit: (id: string) => void;
}

// unknown instead of any
function parseError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Unexpected error';
}

// Immutable state update
setUsers((prev) => [...prev, newUser]);
setUser((prev) => ({ ...prev, name: 'Jane' }));
```

---

## Imports

- Use **absolute paths** with the `@/` alias — no relative `../../` chains
- Group imports: external libraries → internal modules → styles

```ts
// Correct
import { useUsers } from '@/hooks/useUsers';
import { STRINGS } from '@/constants/strings';
import { loggingService } from '@/infrastructure/logging/loggingService';
```

---

## File Structure Order

Every component file must follow this top-to-bottom order:

```
1. Imports
2. Interface / type declarations
3. Constants (local to file)
4. Component function
   a. Props destructuring
   b. State declarations (useState, useReducer)
   c. Context (useContext)
   d. Hooks (custom hooks, useEffect, useMemo, useCallback)
   e. Derived values / computed variables
   f. Event handlers / functions
   g. Return (JSX)
5. Export
```

```tsx
// Example structure
import { useState, useEffect } from 'react';
import { useUsers } from '@/hooks/useUsers';
import { STRINGS } from '@/constants/strings';

export interface UserListProps {
  title: string;
}

const VISIBLE_LIMIT = 10;

// Renders a paginated list of users with loading and error states
export function UserList({ title }: UserListProps) {
  const [page, setPage] = useState(1);
  const { data, loading, error, isEmpty } = useUsers();

  const visibleUsers = data.slice(0, VISIBLE_LIMIT * page);

  // Advances to the next page of results
  const handleLoadMore = () => setPage((p) => p + 1);

  if (loading) return <p>{STRINGS.common.loading}</p>;
  if (error)   return <p role="alert">{error}</p>;
  if (isEmpty) return <p>{STRINGS.user.emptyList}</p>;

  return (
    <section id="user-list-section" aria-label={title}>
      <h2>{title}</h2>
      <ul id="user-list">
        {visibleUsers.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
      <button onClick={handleLoadMore}>{STRINGS.common.next}</button>
    </section>
  );
}
```

---

## File Size Limits

| File type | Limit |
|---|---|
| `.tsx` / `.ts` | 300–400 lines |
| `.scss` | 200 lines |

If a file approaches the limit, review and split into smaller components, hooks, or partials.

---

## Comments

- Add **one single-line comment** above every function and component describing what it does
- Comments explain *why* or *what* the unit is for — not how it works line by line
- No multi-line comment blocks or JSDoc unless the function is a public utility used widely

```ts
// Formats a UTC date string to DD/MM/YYYY for display
export function formatDate(iso: string): string { ... }

// Fetches the current user's profile and stores it in context
export function useCurrentUser() { ... }
```

---

## Arrow Functions

- Use arrow functions for **callbacks and event handlers** inside components
- Use **named function declarations** for components and top-level service functions — not arrow function assignments

```ts
// Component — named declaration
export function UserCard({ user }: UserCardProps) { ... }

// Service — named declaration
export async function fetchUsers(): Promise<User[]> { ... }

// Event handler inside component — arrow function
const handleClick = () => setOpen(true);

// Array callback — arrow function
users.map((u) => <UserCard key={u.id} user={u} />)
```

---

## Reusability

- Never duplicate JSX or logic — if it appears twice, extract it into a component or custom hook
- Use components from `shared/components/` before writing a new one
- Use `storageService` for all state that needs to be shared — no local duplication of shared state

---

## Rendering

- Always show a **loading indicator** before rendering any state or props-dependent content
- Always show an **empty state** when a list or data set is empty
- Use **conditional rendering** to guard against undefined/null before accessing nested values
- Avoid unnecessary re-renders — do not create new objects, arrays, or functions inline in JSX unless memoised

```tsx
// Guard with conditional rendering
{user?.profile && <ProfileCard profile={user.profile} />}

// Avoid inline object creation in JSX (creates new ref every render)
// Bad:  <Component style={{ margin: 8 }} />
// Good: define outside or use a CSS class
```

---

## Memory Leaks

- Cancel async operations and clear subscriptions in `useEffect` cleanup
- Use `AbortController` for fetch calls inside `useEffect`

```ts
useEffect(() => {
  const controller = new AbortController();
  fetchData(controller.signal).then(setData).catch(...);
  return () => controller.abort();
}, []);
```

---

## Error Handling

- **Never swallow errors** — every `catch` block must either log via `loggingService` or rethrow
- Use `unknown` in catch blocks, not `any`

```ts
try {
  await submitForm(data);
} catch (err: unknown) {
  loggingService.error('Form submission failed', err);
  setError(parseError(err));
}
```

---

## Accessibility

- All interactive elements must have `aria-label`, `aria-describedby`, or visible label text
- All form inputs must have a linked `<label>` via `htmlFor`
- Error messages must use `role="alert"`
- Follow rules defined in `accessibility.md`

---

## Test Files

- Every component and hook must have a `.test.tsx` / `.test.ts` file in the same folder
- Test file is created at the same time as the source file — not added later

---

## Services

- Services contain **pure data logic only** — no state, no UI, no context access
- All HTTP calls go through `apiClient` — never raw `fetch`/`axios` in a service file
- Services always throw a descriptive error on failure — never return `null` silently

---

## Standards Summary

| Rule | Detail |
|---|---|
| `any` | Never — use `unknown` or a proper type |
| Props | Always typed with a named interface |
| State mutation | Always immutable |
| File order | Imports → types → constants → state → hooks → handlers → return |
| File size | `.tsx/.ts` max 300–400 lines, `.scss` max 200 lines |
| Comments | One line per function/component — the what/why |
| Arrow functions | Callbacks and handlers only — components/services use named declarations |
| Loader | Required before any state/props-dependent render |
| Empty state | Required for every list or data-driven section |
| Error swallowing | Never — log or rethrow |
| Imports | Absolute `@/` paths only |
| Shared state | Through `storageService` / Context — never duplicated locally |
| Test file | Created alongside source file in the same folder |
| Services | Pure data only — no UI, no state, no inline HTTP |
