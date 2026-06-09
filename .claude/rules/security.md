# Security Rules

## Authentication & Tokens

- **Never store tokens in `localStorage` or `sessionStorage`** — XSS attacks can read and steal them. Store tokens in memory (Context/state) or `httpOnly` cookies set by the server.
- **Never hardcode auth tokens, API keys, or secrets** in any source file
- **Never expose API keys in frontend code** — all keys that must exist in the frontend go through environment variables via `config/env.ts` and are never committed to source control

```ts
// config/env.ts — typed, controlled access to env vars
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
  // API keys that MUST be public (e.g. map SDKs) go here — never secret keys
};
```

```ts
// Never do this
const token = 'eyJhbGci...'; // hardcoded token
fetch(url, { headers: { Authorization: `Bearer ${token}` } });
```

---

## Auth Header via Interceptor Only

- The `Authorization` header is **always attached by `apiClient`'s interceptor** — never set manually in a service or component
- The token is read from the auth context inside the interceptor, not passed as a parameter

```ts
// infrastructure/interceptors/apiClient.ts
function getAuthHeader(): Record<string, string> {
  const token = authStore.getToken(); // reads from memory/context — not localStorage
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function httpClient<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...options?.headers,
    },
  });
  // ...
}
```

---

## 401 Handling — Global via Interceptor

- **401 Unauthorized is handled once in `errorInterceptor.ts`** — never in individual components or services
- On 401: clear the in-memory token, log the event via `loggingService`, and redirect to the login page

```ts
// infrastructure/interceptors/errorInterceptor.ts
if (response.status === 401) {
  loggingService.warn('Session expired or unauthorized — redirecting to login');
  authStore.clearToken();
  window.location.replace('/login');
}
```

---

## No Sensitive Data in URL Params

- **Never put tokens, passwords, or PII in query strings or route params** — they appear in browser history, server logs, and referrer headers
- Sensitive data is sent in the request body (`POST`/`PUT`) or as headers

```ts
// Never do this
fetch(`/api/user?token=${token}&password=${pwd}`);

// Correct — body or header
fetch('/api/user', {
  method: 'POST',
  body: JSON.stringify({ password: pwd }),
});
```

---

## Environment Variables

- All environment-specific values live in `.env` files — never committed if they contain secrets
- `.env.local` and `.env.*.local` are git-ignored by default — keep secrets there
- Only `VITE_` prefixed variables are exposed to the browser — never prefix a secret key with `VITE_`
- Access env vars only through `config/env.ts` — never `import.meta.env` directly in components or services

```
# .env.local (never committed)
VITE_API_BASE_URL=https://api.example.com

# Never do this — secret exposed to browser bundle
VITE_STRIPE_SECRET_KEY=sk_live_...
```

---

## General Rules

- **No `dangerouslySetInnerHTML`** unless the content is explicitly sanitised — use a library like `DOMPurify` if rendering user-generated HTML is unavoidable
- **Validate all user input** at the point of submission — never trust data from the UI before sending to the API
- **Log security events** (failed auth, 401/403 responses, unexpected 500s) via `loggingService.warn` or `loggingService.error` — never silently ignore them

---

## Rules Summary

| Rule | Detail |
|---|---|
| Token storage | Memory / `httpOnly` cookie only — never `localStorage` |
| Hardcoded tokens/keys | Never — use `config/env.ts` + env files |
| Auth header | Set by `apiClient` interceptor only — never manually |
| 401 handling | Global in `errorInterceptor` — redirects to login |
| Sensitive data in URLs | Never — use request body or headers |
| `VITE_` prefix | Never on secret keys — they are exposed in the browser bundle |
| `dangerouslySetInnerHTML` | Forbidden unless content is sanitised with DOMPurify |
| Security events | Always logged via `loggingService` — never swallowed |
