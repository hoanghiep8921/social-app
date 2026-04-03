---
description: "Add Supabase phone OTP authentication for Guardian for Elderly. No custom backend needed."
---

# Add Authentication: $ARGUMENTS

## Step 1: Supabase Auth Setup

1. Enable Phone Auth in Supabase Dashboard → Authentication → Providers → Phone
2. Configure SMS provider (Twilio or Supabase built-in for demo)

## Step 2: Frontend — Supabase Client

Create `frontend/src/shared/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true }
})
```

Install: `cd frontend && npm install @supabase/supabase-js @react-native-async-storage/async-storage`

## Step 3: Auth Service

Create `frontend/src/shared/services/auth.ts`:
- `sendOtp(phone)` → `supabase.auth.signInWithOtp({ phone })`
- `verifyOtp(phone, token)` → `supabase.auth.verifyOtp({ phone, token, type: 'sms' })`
- `logout()` → `supabase.auth.signOut()`
- `getSession()` → `supabase.auth.getSession()`
- `onAuthStateChange(callback)` → `supabase.auth.onAuthStateChange(callback)`

## Step 4: Auth Screens (Beautiful + Elderly-friendly)

- `PhoneInputScreen.tsx` — Large phone input (20sp), Vietnamese labels, warm gradient background, smooth entry animation
- `OtpVerifyScreen.tsx` — 6-digit OTP, auto-submit, countdown timer, resend button
- Font 20sp inputs, 48dp+ touch targets, WCAG AA contrast
- NativeWind styling, Reanimated transitions

## Step 5: Auth Flow Navigation

- Zustand auth store with Supabase session listener
- Not authenticated → Auth stack
- Authenticated → Main stack
- Auto redirect on session change

## Step 6: Profile Table

Create migration:
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  phone TEXT UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  role TEXT DEFAULT 'elder',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Auto-create profile on signup
CREATE FUNCTION handle_new_user() RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, phone) VALUES (NEW.id, NEW.phone);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```
