---
description: "Create a custom React hook for the frontend. Pass hook name and purpose (e.g., 'useTodos fetch and manage todos state')."
---

# Create Custom Hook: $ARGUMENTS

## Parse Arguments

Extract:
- Hook name (must start with `use`, e.g., `useTodos`, `useAuth`, `useForm`)
- Purpose description

If no name provided, ask the user.

## Implementation

1. Read existing hooks in `frontend/src/hooks/` (create directory if needed).
2. Read related services in `frontend/src/services/` to understand available API calls.
3. Create `frontend/src/hooks/{hookName}.js`:

Common hook patterns for this project:
- **Data fetching hook** (`useTodos`, `useCategories`):
  - State: `data`, `loading`, `error`
  - Functions: `fetch`, `create`, `update`, `delete`, `refresh`
  - Use `useEffect` for initial fetch, `useCallback` for actions
  
- **Form hook** (`useForm`):
  - State: `values`, `errors`, `isSubmitting`
  - Functions: `handleChange`, `handleSubmit`, `validate`, `reset`
  
- **Auth hook** (`useAuth`):
  - State: `user`, `isAuthenticated`, `loading`
  - Functions: `login`, `logout`, `register`

4. Export the hook as default and named export.

## Example Structure

```javascript
import { useState, useEffect, useCallback } from 'react';
import { entityApi } from '../services/api';

export function useEntity() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await entityApi.getAll();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
```

## Verify

- Check the hook follows Rules of Hooks.
- Show how to use it in a screen component.
