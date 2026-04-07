# Guardian for Elderly — React Native Demo App

## Project Structure
- `frontend/` - React Native (TypeScript) mobile app — Expo SDK 54
- `supabase/` - Supabase migrations, Edge Functions, seed data
- `docs/` - SRS documents and task registries

## Tech Stack

### Frontend (Mobile)
- React Native 0.81 + Expo ~54 (TypeScript)
- React Navigation v7 (native-stack + bottom-tabs)
- Zustand (state management)
- TanStack Query (data fetching + caching)
- NativeWind / Tailwind (styling)
- react-native-reanimated (animations)
- expo-image, expo-notifications, expo-camera, expo-image-picker
- react-native-qrcode-svg (QR code generation)

### Backend (BaaS — No custom server)
- **Supabase** — Database (PostgreSQL), Auth (Email OTP), Realtime, Storage, Edge Functions
- **Gemini API** — AI risk analysis via Edge Function
- **Expo Push API** — Push notifications (thay Firebase cho demo)

### Why BaaS?
Demo app ~100 users. Supabase handles DB + Auth + Realtime + Storage + Edge Functions. No custom servers needed.

## Commands

### Frontend
```bash
cd frontend && npx expo start          # Start Expo dev server
cd frontend && npx expo start --clear  # Start with cache cleared
```

### Supabase
```bash
npx supabase start                     # Start local (Docker)
npx supabase db reset                  # Reset local DB
npx supabase functions deploy          # Deploy Edge Functions
npx supabase functions deploy --no-verify-jwt  # Deploy (ES256 JWT)
```

## Supabase Schema

### Tables
```sql
profiles (id, phone, name, avatar_url, role, created_at)
guardian_pairs (id, elder_id, caregiver_id, status, paired_at, created_at)
risk_events (id, user_id, type, content, risk_level, ai_analysis, device_id, created_at)
alerts (id, risk_event_id, elder_id, caregiver_id, status, acknowledged_at, created_at)
devices (id, user_id, fcm_token, platform, created_at)
pairing_tokens (id, elder_id, token, expires_at, used, created_at)
posts (id, user_id, content, image_url, group_tag, risk_level, visibility, likes_count, comments_count, created_at)
comments (id, post_id, user_id, content, created_at)
likes (id, post_id, user_id, reaction, created_at)
friendships (id, requester_id, receiver_id, status, created_at)
```

### Key Features
- Realtime on: risk_events, alerts, guardian_pairs, posts, comments, friendships
- RLS: users read/write own data, caregivers read paired elders, posts filtered by visibility (public/friends/private)
- DB Triggers: auto-update likes_count/comments_count, auto-create profile on signup
- Storage buckets: avatars (public), media (private)

## Auth Flow (Email OTP)
1. User enters email → `signInWithOtp({ email })`
2. Supabase sends 6-digit OTP code via email (template with `{{ .Token }}`)
3. User enters OTP → `verifyOtp({ email, token, type: 'email' })`
4. Auto-create profile with name = email prefix (SQL trigger)
5. Session managed by Supabase client SDK (auto refresh)
6. Deep link callback for email confirmation links

## Edge Functions (deployed with --no-verify-jwt)
- `create-pairing` — Generate 6-char pairing code (10 min TTL)
- `accept-pairing` — Accept pairing code, create guardian_pair
- `analyze-risk` — Gemini AI analysis of SMS/URL/content, create alerts
- `send-push` — Send push via Expo Push API
- `weekly-summary` — Aggregate weekly risk events (pg_cron)

All Edge Functions called via direct `fetch()` with `Authorization: Bearer <jwt>` + `apikey` headers.

## Navigation Structure
```
RootNavigator
  |--- AuthStack (no session)
  |     |--- Welcome → PhoneInput (Email) → OTPVerify → ProfileSetup
  |
  |--- AppStack (has session)
        |--- MainTabs
        |     |--- Giám sát (GuardianScreen)
        |     |--- Cộng đồng (CommunityScreen)
        |     |--- Kiểm tra (ScamCheckScreen)
        |     |--- Thông báo (NotificationsScreen)
        |     |--- Cài đặt (SettingsScreen)
        |
        |--- QRPairing (modal) — QR code + scanner + manual code
        |--- AlertDetail (push)
        |--- CreatePost (modal) — with image picker + AI moderation
        |--- EditProfile (modal) — avatar upload + name edit
        |--- Friends — search users, friend requests, friend list
        |--- UserProfile — view other user's profile + add friend
        |--- GuardianDetail — view guardian stats + remove guardian
```

## Key Features Implemented
- Email OTP login (no SMS/phone needed)
- QR code pairing (generate QR + scan camera + manual code entry)
- AI risk analysis (Gemini) on ScamCheck and post creation
- Community feed (posts with visibility: public/friends/private, comments, reactions with 6 Facebook-style emojis)
- Friend system (search users, send/accept/reject requests, view profiles)
- Realtime in-app notifications (friend requests, accepted, alerts via Supabase Realtime)
- Guardian detail screen (view stats, remove guardian)
- Image upload (avatar + post images) via Supabase Storage REST API
- Risk level badge on posts (AI: An toàn / Đáng ngờ / Nguy hiểm)
- Real-time data via TanStack Query + Supabase Realtime
- Keyboard handling (InputAccessoryView, KeyboardAvoidingView)
- Vietnamese UI throughout

## Frontend Architecture
- `shared/lib/supabase.ts` — Supabase client
- `shared/lib/api.ts` — All API functions (DB + Edge Functions via fetch)
- `shared/hooks/useImagePicker.ts` — Camera + gallery + upload to Storage
- `shared/hooks/usePushNotifications.ts` — Expo push token registration
- `shared/hooks/useRealtimeNotifications.ts` — Supabase Realtime (friend requests, alerts, pairs)
- `shared/ui/` — Reusable components (Button, Card, Avatar, Badge, Input, SafeScreen, KeyboardDoneBar, Typography)
- `entities/*/hooks.ts` — TanStack Query hooks per entity (user, alert, risk-event, post, friendship)

## Task Registry
- `docs/tasks-mobile.md` — 15 mobile tasks (MOB-001 → MOB-015)
- `docs/tasks-server.md` — 18 server tasks (SRV-001 → SRV-018)

## React Native Best Practices
Auto-applied rules in `.claude/rules/`:
- `rn-list-performance.md` — FlashList, memoization (CRITICAL)
- `rn-animation.md` — GPU-only animations (HIGH)
- `rn-ui-patterns.md` — expo-image, Pressable, native nav (HIGH)
- `rn-rendering-state.md` — Rendering safety, state (MEDIUM)
