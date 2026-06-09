# Testing Rules

## Stack

- **Vitest** — test runner
- **React Testing Library** — component rendering and interaction
- **@testing-library/user-event** — realistic user interaction simulation

---

## Coverage Requirement

- All functional and logic components must pass **at least 75% of test cases**
- Every component that contains logic, state, or API interaction must have a corresponding test file

---

## Test File Location

```
src/
  components/
    UserCard/
      UserCard.tsx
      UserCard.test.tsx
  hooks/
    useUsers.ts
    useUsers.test.ts
  services/
    userService.ts
    userService.test.ts
```

---

## Functional & Logic Components

These components contain state, conditionals, API calls, or user interactions. They require full test coverage.

### What to test

- Renders correctly with valid data (happy path)
- Renders loading state
- Renders error state
- Renders empty/no-data state
- User interactions (click, input, submit)
- Conditional rendering logic
- Props variations that change output

### Mock Data

- Define mock data at the top of each test file
- Mock data must reflect realistic shapes matching the TypeScript interface
- Update mock data per test case to match the specific scenario being tested — do not reuse the same object for every case

```tsx
// UserCard.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import UserCard from './UserCard';

const mockUser: User = {
  id: '1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'admin',
};

const mockUserInactive: User = {
  ...mockUser,
  id: '2',
  role: 'viewer',
  isActive: false,
};

describe('UserCard', () => {
  it('renders user name and email', () => {
    render(<UserCard user={mockUser} />);
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('renders inactive badge when user is not active', () => {
    render(<UserCard user={mockUserInactive} />);
    expect(screen.getByText(/inactive/i)).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', async () => {
    const handleEdit = vi.fn();
    render(<UserCard user={mockUser} onEdit={handleEdit} />);
    await userEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(handleEdit).toHaveBeenCalledWith(mockUser.id);
  });
});
```

---

## Custom Hooks

All custom hooks must be tested via `renderHook`.

```ts
// useUsers.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { useUsers } from './useUsers';
import * as userService from '@/services/userService';

const mockUsers: User[] = [
  { id: '1', name: 'Jane Doe', email: 'jane@example.com', role: 'admin' },
];

describe('useUsers', () => {
  it('returns data on successful fetch', async () => {
    vi.spyOn(userService, 'fetchUsers').mockResolvedValue(mockUsers);
    const { result } = renderHook(() => useUsers());

    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toEqual(mockUsers);
    expect(result.current.error).toBeNull();
  });

  it('sets error on failed fetch', async () => {
    vi.spyOn(userService, 'fetchUsers').mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe('Network error');
    expect(result.current.data).toEqual([]);
  });

  it('reflects isEmpty when no data is returned', async () => {
    vi.spyOn(userService, 'fetchUsers').mockResolvedValue([]);
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.isEmpty).toBe(true);
  });
});
```

---

## No-Logic (Presentational) Components

Components that only render props with no state or conditions still require a baseline set of tests.

### Default validations for presentational components

1. Renders without crashing
2. Displays the correct text/content from props
3. Applies the correct accessibility attributes (`aria-label`, `role`, `id`)
4. Matches a snapshot (optional but recommended for layout-sensitive components)

```tsx
// Badge.test.tsx
import { render, screen } from '@testing-library/react';
import Badge from './Badge';

describe('Badge', () => {
  it('renders without crashing', () => {
    render(<Badge label="Active" />);
  });

  it('displays the correct label', () => {
    render(<Badge label="Active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('has correct aria-label', () => {
    render(<Badge label="Active" aria-label="User status: Active" />);
    expect(screen.getByLabelText('User status: Active')).toBeInTheDocument();
  });

  it('matches snapshot', () => {
    const { asFragment } = render(<Badge label="Active" />);
    expect(asFragment()).toMatchSnapshot();
  });
});
```

---

## Mocking Rules

- Mock service functions with `vi.spyOn` — do not mock the module entirely unless necessary
- Always reset mocks between tests using `afterEach(() => vi.restoreAllMocks())`
- Mock data must use the real TypeScript interface shape — no `any` or partial guesses
- Update mock return values per test to match the scenario, not one shared mock for all cases

```ts
afterEach(() => {
  vi.restoreAllMocks();
});
```

---

## Rules Summary

| Rule | Detail |
|---|---|
| Coverage threshold | 75% of test cases must pass per component |
| Logic components | Must test: happy path, loading, error, empty, interactions |
| Presentational components | Must test: renders, content, aria, snapshot |
| Mock data | Defined per test file, updated per scenario |
| Hook testing | Use `renderHook` + `waitFor` |
| Mock method | `vi.spyOn` — restore after each test |
| No `any` in mocks | Mock data must match the TypeScript interface |
