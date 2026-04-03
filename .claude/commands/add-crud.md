---
description: "Generate full CRUD for a new entity: Supabase table + RLS + frontend service + TanStack Query hooks + screens. Pass entity name."
---

# Full CRUD Generator: $ARGUMENTS

## Step 1: Parse Entity
Extract entity name. Determine table name (pluralized), screen names.
Ask: **"What fields should this entity have?"** if not specified.

## Step 2: Supabase — Table + RLS

Create migration with:
- Table with UUID id, timestamps, user foreign keys
- RLS policies (users read/write own data)
- Enable Realtime if needed

## Step 3: Frontend — Supabase Service

Create `frontend/src/shared/services/{entity}Service.ts`:
```typescript
export const {entity}Service = {
  getAll: () => supabase.from('{table}').select('*').order('created_at', { ascending: false }),
  getById: (id) => supabase.from('{table}').select('*').eq('id', id).single(),
  create: (data) => supabase.from('{table}').insert(data).select().single(),
  update: (id, data) => supabase.from('{table}').update(data).eq('id', id).select().single(),
  delete: (id) => supabase.from('{table}').delete().eq('id', id),
}
```

## Step 4: Frontend — TanStack Query Hooks

Create `frontend/src/features/{entity}/hooks/use{Entity}.ts`:
- `useQuery` for list and detail
- `useMutation` for create, update, delete with optimistic updates

## Step 5: Frontend — Beautiful Screens

- `{Entity}ListScreen.tsx` — FlashList, pull-to-refresh, skeleton, empty state, NativeWind styling
- `Add{Entity}Screen.tsx` — Beautiful form, 20sp inputs, Vietnamese labels, smooth animations
- `Edit{Entity}Screen.tsx` — Pre-filled form, update + delete

All elderly-friendly: font 16-24sp, touch ≥ 48dp, WCAG AA.

## Step 6: Test
Verify CRUD operations work via Supabase Studio or curl.
