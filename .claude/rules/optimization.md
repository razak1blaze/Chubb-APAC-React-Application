# Optimization Rules

## Core Web Vitals Targets

Every page must meet or exceed these thresholds:

| Metric | Target | What it measures |
|---|---|---|
| LCP (Largest Contentful Paint) | < 2.5s | Load time of the main content |
| FCP (First Contentful Paint) | < 2.0s | Time to first visible content |
| CLS (Cumulative Layout Shift) | < 0.1 | Visual stability — no unexpected layout jumps |
| FID / INP (Interaction to Next Paint) | < 200ms | Responsiveness to user input |
| TTFB (Time to First Byte) | < 600ms | Server/API response speed |

---

## Memoization

- Use `useMemo` to memoize **expensive computed values** that derive from props or state
- Use `useCallback` to memoize **event handlers and functions** passed as props to child components
- Wrap **pure presentational components** with `React.memo` when they receive stable props but re-render frequently due to a parent update
- Do **not** apply these by default on every function — only where profiling or clear logic shows a benefit

```tsx
// Memoize expensive derived value
const sortedUsers = useMemo(
  () => [...users].sort((a, b) => a.name.localeCompare(b.name)),
  [users]
);

// Memoize handler passed to child to prevent child re-render
const handleDelete = useCallback((id: string) => {
  setUsers((prev) => prev.filter((u) => u.id !== id));
}, []);

// Wrap pure child with React.memo
export const UserCard = React.memo(function UserCard({ user }: UserCardProps) {
  return <div>{user.name}</div>;
});
```

---

## Code Splitting & Lazy Loading

- All **page-level components** must be lazy loaded via `React.lazy` + `Suspense`
- Heavy third-party components (rich text editors, charts, maps) must also be lazy loaded
- Each lazy boundary must have a meaningful `fallback` — not a blank screen

```tsx
// routes.tsx
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('@/features/dashboard/Dashboard'));
const Auth      = lazy(() => import('@/features/auth/Auth'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login"     element={<Auth />} />
      </Routes>
    </Suspense>
  );
}
```

---

## Virtualization — Large Lists

- Any list that may render **50+ items** must use a virtualization library (`react-virtual` or `@tanstack/react-virtual`)
- Never render the full dataset into the DOM when pagination or virtualization can be used instead

```tsx
import { useVirtualizer } from '@tanstack/react-virtual';

// Renders only the rows visible in the viewport
const rowVirtualizer = useVirtualizer({
  count: users.length,
  getScrollElement: () => containerRef.current,
  estimateSize: () => 56,
});
```

---

## Pagination

- Every API call that returns a list must use **server-side pagination** with explicit `page` and `pageSize` values
- Default `pageSize` is defined in `config/appConfig.ts` — never hardcoded inline
- Never fetch the entire dataset and paginate client-side unless the dataset is provably small (< 100 items, rarely changes)

```ts
// config/appConfig.ts
export const appConfig = {
  defaultPageSize: 20,
};

// service
export async function fetchUsers(page: number, pageSize: number): Promise<PagedResult<User>> {
  return httpClient(`/api/users?page=${page}&pageSize=${pageSize}`);
}
```

---

## Debounce & Throttle

- **Debounce** — use for search inputs, filter inputs, and any field that triggers an API call on change. Default delay: **300ms**
- **Throttle** — use for scroll handlers, resize handlers, and rapid repeated events. Default interval: **100ms**
- Use the `useDebounce` hook from `shared/hooks/useDebounce.ts` — never implement ad-hoc `setTimeout` inside a component

```tsx
// Debounced search input — API is not called on every keystroke
const debouncedQuery = useDebounce(searchQuery, 300);

useEffect(() => {
  if (debouncedQuery) fetchResults(debouncedQuery);
}, [debouncedQuery]);
```

---

## Avoid Expensive Re-renders

- Never create new objects, arrays, or functions **inline in JSX** — they produce a new reference on every render and break memoization

```tsx
// Bad — new object reference every render
<Component style={{ margin: 8 }} onClick={() => handleClick(id)} />

// Good — stable references
const cardStyle = { margin: 8 }; // outside component, or use CSS class
const handleCardClick = useCallback(() => handleClick(id), [id]);
<Component style={cardStyle} onClick={handleCardClick} />
```

- Avoid putting large objects or arrays directly in Context value — split context by concern so consumers only re-render when their slice changes

---

## useTransition — Non-Urgent Updates

- Use `useTransition` to mark **non-critical state updates** (filtering, sorting, tab switches) as interruptible so urgent updates (typing, button clicks) stay responsive

```tsx
const [isPending, startTransition] = useTransition();

const handleFilterChange = (value: string) => {
  startTransition(() => {
    setFilter(value); // deferred — won't block urgent interactions
  });
};

{isPending && <Spinner aria-label="Updating results" />}
```

---

## Bundle Optimization

- Import only what is needed — no full library imports when tree-shaking is available

```ts
// Bad — imports entire library
import _ from 'lodash';

// Good — imports only the function needed
import debounce from 'lodash/debounce';
```

- Ant Design components are imported individually — never `import * from 'antd'`
- Run `vite build --report` periodically to inspect bundle size and catch regressions

---

## SEO & Core Web Vitals for React

- Update `document.title` on every route change — use a `useDocumentTitle` hook or a head management library
- Always set `alt` text on images — empty `alt=""` for decorative, descriptive text for meaningful images
- Avoid layout shift: reserve space for images and async content with fixed dimensions or skeleton loaders before the real content arrives
- Preload critical assets (hero image, primary font) via `<link rel="preload">` in `index.html`
- Use `<link rel="preconnect">` for API and CDN origins

```html
<!-- index.html -->
<link rel="preconnect" href="https://api.example.com" />
<link rel="preload" as="image" href="/hero.webp" />
```

---

## Rules Summary

| Rule | Detail |
|---|---|
| LCP | < 2.5s |
| FCP | < 2.0s |
| CLS | < 0.1 |
| INP | < 200ms |
| `useMemo` / `useCallback` | Where computation is expensive or props passed to memoised children |
| `React.memo` | Pure presentational components with stable props |
| Page components | Always lazy loaded via `React.lazy` + `Suspense` |
| Lists 50+ items | Must use virtualization |
| Pagination | Server-side, `pageSize` from `appConfig` |
| Debounce | Search/filter inputs — 300ms default |
| Throttle | Scroll/resize handlers — 100ms default |
| Inline objects/functions in JSX | Never — breaks memoization |
| `useTransition` | Non-critical state updates (filter, sort, tab) |
| Library imports | Tree-shaken, individual imports only |
