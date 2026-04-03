# Guardian for Elderly — React Native Demo App

## Project Structure
- `frontend/` - React Native (TypeScript) mobile app — Expo SDK 54
- `docs/` - SRS documents and task registries

## Tech Stack

### Frontend (Mobile)
- React Native 0.81 + Expo ~54 (TypeScript)
- React Navigation v7 (native-stack)
- Zustand (state management)
- TanStack Query (data fetching + caching)
- NativeWind / Tailwind (styling) — focus on beautiful UI
- react-native-reanimated (animations)
- expo-image, expo-notifications

### Backend (BaaS — No custom server)
- **Supabase** — Database (PostgreSQL), Auth (OTP/phone), Realtime subscriptions, Storage (files/images), Edge Functions
- **Firebase** — Push notifications (FCM/APNs)

### Why BaaS?
Demo app ~100 users. No need for custom servers, microservices, Kafka, Redis, or Docker. Supabase handles DB + Auth + Realtime. Firebase handles push.

## Commands

### Frontend
```bash
cd frontend && npx expo start          # Start Expo dev server
cd frontend && npx expo start --ios    # Run on iOS simulator
cd frontend && npx expo start --android # Run on Android
```

### Supabase
```bash
npx supabase start                     # Start local Supabase (Docker)
npx supabase db reset                  # Reset local DB
npx supabase migration new <name>      # Create migration
npx supabase functions serve           # Run Edge Functions locally
```

## Supabase Schema

### Tables
```sql
-- Users (extends Supabase auth.users)
profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  phone TEXT UNIQUE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT DEFAULT 'elder',  -- elder | caregiver
  created_at TIMESTAMPTZ DEFAULT now()
)

-- Elder ↔ Caregiver pairing
guardian_pairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elder_id UUID REFERENCES profiles(id),
  caregiver_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending',  -- pending | active | inactive
  paired_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
)

-- Risk events from device monitoring
risk_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  type TEXT NOT NULL,             -- sms_scam | phishing_url | suspicious_content
  content TEXT NOT NULL,
  risk_level TEXT DEFAULT 'low',  -- safe | low | medium | high | critical
  ai_analysis JSONB,
  device_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
)

-- Alerts sent to caregivers
alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_event_id UUID REFERENCES risk_events(id),
  elder_id UUID REFERENCES profiles(id),
  caregiver_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending',  -- pending | sent | acknowledged
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
)

-- Device FCM tokens
devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  fcm_token TEXT NOT NULL,
  platform TEXT,  -- ios | android
  created_at TIMESTAMPTZ DEFAULT now()
)
```

### Realtime
Enable Realtime on: `risk_events`, `alerts`, `guardian_pairs`

### Row Level Security (RLS)
- Users can only read/write their own data
- Caregivers can read their paired elders' risk_events and alerts

## Key Flows

### Auth (Supabase Auth)
- Phone OTP login via Supabase `signInWithOtp({ phone })`
- Session managed by Supabase client SDK (auto refresh)

### Risk Detection
1. Device detects suspicious SMS/URL
2. Frontend calls Supabase Edge Function → AI analysis (Gemini API)
3. Edge Function inserts `risk_events` + `alerts`
4. Supabase Realtime pushes to caregiver devices
5. Firebase FCM sends push notification

### QR Pairing
1. Elder generates QR code (contains `elder_id` + temp token)
2. Caregiver scans → calls Edge Function to create `guardian_pairs`
3. Both devices get Realtime update

## Task Registry
- `docs/tasks-mobile.md` — 15 mobile tasks (MOB-001 → MOB-015)
- `docs/tasks-server.md` — 17 server tasks (SRV-001 → SRV-017)

## Conventions
- Frontend: `frontend/src/` with features/, shared/, entities/
- Styling: NativeWind (Tailwind CSS for RN) — prioritize beautiful, polished UI
- All UI text in Vietnamese
- UUID for all entity IDs
- Supabase client initialized in `frontend/src/shared/lib/supabase.ts`
- Firebase initialized in `frontend/src/shared/lib/firebase.ts`

## UI/UX Focus (Priority #1)
- Beautiful, modern design with smooth animations
- Elderly-friendly: font 16-24sp, touch target ≥ 48dp, high contrast
- Vietnamese language throughout
- Skeleton loading, smooth transitions
- Reanimated for animations (transform + opacity only)
- NativeWind for consistent, maintainable styling

## React Native Best Practices
Auto-applied rules in `.claude/rules/`:
- `rn-list-performance.md` — FlashList, memoization (CRITICAL)
- `rn-animation.md` — GPU-only animations (HIGH)
- `rn-ui-patterns.md` — expo-image, Pressable, native nav (HIGH)
- `rn-rendering-state.md` — Rendering safety, state (MEDIUM)
