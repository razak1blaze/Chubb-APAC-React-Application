# Error Handling Rules

## Layers

1. **Error Boundary** — catches unexpected render errors at the root and propagates to children
2. **HTTP Interceptor** — catches all API errors before they reach components
3. **Custom Hooks** — manage `error` state for data-fetching logic
4. **Components** — render error UI from state, never catch errors inline

---

## 1. Root Error Boundary (`src/components/ErrorBoundary.tsx`)

- Wraps the entire application in `main.tsx`
- Catches any unhandled render error from any child component
- Logs the error via `loggingService`
- Displays a fallback UI — never a blank screen

```tsx
// src/components/ErrorBoundary.tsx
import { Component, ReactNode } from 'react';
import { loggingService } from '@/services/loggingService';
import { STRINGS } from '@/constants/strings';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    loggingService.error('ErrorBoundary caught an error', { error, info });
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div role="alert" aria-live="assertive" id="root-error-boundary">
          <h2>{STRINGS.errors.generic}</h2>
          <p>{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
```

```tsx
// main.tsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

Subtrees that need isolated error handling can wrap their own `<ErrorBoundary>` with a custom `fallback` prop.

---

## 2. HTTP Interceptor (`src/services/httpClient.ts`)

- All API calls go through `httpClient` — never raw `fetch` or `axios` in services
- The interceptor catches HTTP errors, maps them to meaningful messages, and logs via `loggingService`
- Throws a clean `Error` so the calling hook can store it in state

```ts
// src/services/httpClient.ts
import { loggingService } from '@/services/loggingService';
import { STRINGS } from '@/constants/strings';

function getErrorMessage(status: number): string {
  const map: Record<number, string> = {
    400: 'Bad request. Please check the submitted data.',
    401: STRINGS.errors.unauthorized,
    403: STRINGS.errors.unauthorized,
    404: STRINGS.errors.notFound,
    500: STRINGS.errors.serverError,
    502: STRINGS.errors.serverError,
    503: STRINGS.errors.serverError,
  };
  return map[status] ?? STRINGS.errors.generic;
}

export async function httpClient<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, options);
  } catch {
    loggingService.error('Network error — could not reach server', { url });
    throw new Error(STRINGS.errors.networkError);
  }

  if (!response.ok) {
    const message = getErrorMessage(response.status);
    loggingService.error(`HTTP ${response.status} on ${url}`, { status: response.status, url });
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}
```

Services use `httpClient` instead of raw `fetch`:

```ts
// src/services/userService.ts
import { httpClient } from './httpClient';

export async function fetchUsers(): Promise<User[]> {
  return httpClient<User[]>('/api/users');
}
```

---

## 3. Error State in Custom Hooks

- Each custom hook catches errors from the service, stores them in `error` state, and logs via `loggingService`
- Never rethrow from a hook — the error is surfaced through state to the component

```ts
// src/hooks/useUsers.ts
import { loggingService } from '@/services/loggingService';

export function useUsers() {
  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchUsers()
      .then(setData)
      .catch((err: Error) => {
        loggingService.error('useUsers: failed to fetch users', err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error, isEmpty: data.length === 0 };
}
```

---

## 4. Error UI in Components

- Components read `error` from the hook and render an error state — they do not catch or log anything themselves
- Error messages shown in UI always come from `STRINGS` — never hardcoded
- Use `role="alert"` and `aria-live="polite"` on error elements

```tsx
// src/components/UserList.tsx
import { STRINGS } from '@/constants/strings';

export function UserList() {
  const { data, loading, error, isEmpty } = useUsers();

  if (loading) return <p aria-live="polite">{STRINGS.common.loading}</p>;

  if (error) return (
    <p role="alert" aria-live="assertive" id="user-list-error">
      {error}
    </p>
  );

  if (isEmpty) return <p id="user-list-empty">{STRINGS.user.emptyList}</p>;

  return <ul id="user-list">{data.map(/* ... */)}</ul>;
}
```

---

## Error Flow Summary

```
API call fails
  → httpClient catches HTTP/network error
  → logs via loggingService
  → throws descriptive Error

Custom hook catches the Error
  → logs via loggingService
  → stores error.message in state

Component reads error state
  → renders error UI using STRINGS
  → uses role="alert" + aria-live

Unexpected render crash
  → ErrorBoundary catches it
  → logs via loggingService
  → renders fallback UI
```

---

## Rules Summary

| Rule | Detail |
|---|---|
| Root `ErrorBoundary` | Wraps entire app in `main.tsx` |
| Child boundaries | Wrap isolated subtrees with custom `fallback` prop |
| HTTP errors | All caught in `httpClient` interceptor — never in components |
| Error messages | Mapped to meaningful strings via `STRINGS` constants |
| Logging | Always via `loggingService.error` — never raw `console.error` |
| Hook error state | Stored as `string \| null`, not the raw Error object |
| Component error UI | Read from hook state, `role="alert"`, `aria-live` set |
| Never swallow errors | Every catch must log and either rethrow or store in state |
