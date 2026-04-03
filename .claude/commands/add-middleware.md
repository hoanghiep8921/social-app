---
description: "Add Supabase RLS policy or Edge Function middleware. Pass type (e.g., 'rls profiles', 'edge-auth')."
---

# Add Middleware: $ARGUMENTS

## For RLS Policies
If `$ARGUMENTS` mentions a table name:
1. Read current RLS policies for the table
2. Add new policy based on requirements:
   - SELECT: Who can read?
   - INSERT: Who can create?
   - UPDATE: Who can modify?
   - DELETE: Who can remove?
3. Create migration with the policy

## For Edge Function Auth
If `$ARGUMENTS` mentions edge function:
1. Add auth verification to Edge Function:
```typescript
const authHeader = req.headers.get('Authorization')!
const { data: { user } } = await supabase.auth.getUser(
  authHeader.replace('Bearer ', '')
)
if (!user) return new Response('Unauthorized', { status: 401 })
```

## For Rate Limiting (simple)
Use Supabase Edge Function with in-memory counter (sufficient for ~100 users demo).

Keep it simple — this is a demo app.
