---
description: "Add a new Supabase table with RLS policies. Pass table name and fields."
---

# Add Database Model: $ARGUMENTS

## Parse Arguments
- Table name (e.g., "risk_events", "alerts")
- Optional field definitions

If only a name is given, ask: **"What fields should this table have?"**

## Implementation

1. Create Supabase migration:
```bash
npx supabase migration new add_{table_name}
```

2. Write SQL in the new migration file:
   - Always include: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
   - Always include: `created_at TIMESTAMPTZ DEFAULT now()`
   - Foreign keys to `profiles(id)` where needed
   - Proper column types

3. Add Row Level Security (RLS) policies:
```sql
ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users read own" ON {table}
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own data
CREATE POLICY "Users insert own" ON {table}
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

4. Enable Realtime if needed:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE {table};
```

## Verify
- Run `npx supabase db reset` to apply migration
- Check table exists in Supabase Studio
- Report the full schema
