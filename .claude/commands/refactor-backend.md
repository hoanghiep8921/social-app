---
description: "Organize Supabase backend structure: migrations, Edge Functions, seed data, and RLS policies."
---

# Organize Supabase Backend: $ARGUMENTS

## Target Structure

```
supabase/
├── config.toml              ← Supabase local config
├── migrations/
│   ├── 001_profiles.sql     ← User profiles table + trigger
│   ├── 002_guardian_pairs.sql
│   ├── 003_risk_events.sql
│   ├── 004_alerts.sql
│   ├── 005_devices.sql
│   └── 006_rls_policies.sql ← All RLS policies
├── functions/
│   ├── analyze-sms/         ← AI analysis Edge Function
│   │   └── index.ts
│   ├── send-push/           ← FCM push notification
│   │   └── index.ts
│   └── shared/              ← Shared utilities
│       └── supabase.ts
└── seed.sql                 ← Test data
```

## Steps
1. Read current Supabase structure
2. Organize migrations in order (tables → RLS → triggers)
3. Group Edge Functions logically
4. Create seed.sql with Vietnamese test data
5. Verify: `npx supabase db reset` runs cleanly

Keep it simple — demo app, clear organization is enough.
