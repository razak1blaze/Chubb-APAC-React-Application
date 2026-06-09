# Storage Rules

## Current Strategy

- Use **Context API only** as the single storage solution across the entire application
- All shared state — including data, loading, error, and empty states — lives in Context
- Do **not** use `localStorage` or `sessionStorage`
- Do **not** introduce Redux unless the project explicitly scales to a point where Context becomes a bottleneck

## Error Handling in Context

- Error state must be managed inside the Context provider, not in individual components
- Components read error state from Context and render accordingly — they do not own or catch errors themselves

```ts
// context/AppContext.tsx
interface AppState {
  data: SomeData | null;
  loading: boolean;
  error: string | null;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SomeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // fetch logic lives here, errors are caught and stored in state
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchSomeData();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{ data, loading, error }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
```

## Future Scaling

- If the application grows significantly in complexity or team size, introduce **Redux Toolkit** as a replacement
- That decision should be made explicitly — do not pre-emptively add Redux
