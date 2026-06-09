# Component & API Patterns

## Components

- Use only standalone components — no inline CSS
- When JSX exceeds ~20–30 lines, extract parts into smaller components
- If a component crosses 300–400 lines, review and split it
- If logic is repeated twice, move it into a custom hook or helper
- Use TypeScript interfaces for props with named exports
- Use clear, descriptive event handler names (e.g., `handleSubmit`, `handleUserSelect`)
- Always handle loading, error, and empty states explicitly

## State Management

- Use `useState`, `useReducer`, and `useContext` for local and shared state
- Use Redux only if the project grows to a scale where Context API becomes insufficient
- Avoid unnecessary re-renders — use `useMemo`, `useCallback`, and `React.memo` only when there is a measurable need, not by default

## Service Layer

- All HTTP calls go through `fetch` or `axios` in the service layer — never inline inside components
- Service files return only data — no UI logic, no state, no side effects
- Never swallow errors — always throw a clean, descriptive error

```ts
// services/userService.ts
export async function fetchUsers(): Promise<User[]> {
  const res = await fetch('/api/users');
  if (!res.ok) throw new Error(`Failed to fetch users: ${res.status}`);
  return res.json();
}
```

## Custom Hooks for API Calls

- Create a custom hook for every API call
- Each hook must manage: `data`, `loading`, `error`, and empty state

```ts
// hooks/useUsers.ts
export function useUsers() {
  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchUsers()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error, isEmpty: data.length === 0 };
}
```

## Summary Checklist

| Rule | Threshold |
|---|---|
| Split component | > 300–400 lines |
| Extract JSX | > 20–30 lines of JSX |
| Extract to hook/helper | Logic repeated 2+ times |
| Inline HTTP call | Never |
| Swallow errors | Never |
| Redux | Only at scale |
| `useMemo` / `useCallback` / `React.memo` | Only when needed |
