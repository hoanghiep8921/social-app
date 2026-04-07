# GUARDIAN FOR ELDERLY
## Software Requirements Specification — Backend (Supabase + Firebase)

**Version 3.0 | 2026**
**Classification: Internal | Status: Final**

---

## 1. Gioi thieu

### 1.1 Muc dich
Backend su dung **Supabase** (BaaS) va **Expo Push API** cho push notification. Khong can custom server.

### 1.2 Pham vi he thong
- **Supabase Database** (PostgreSQL) — 9 bang
- **Supabase Auth** — Email OTP, auto-create profile
- **Supabase Realtime** — push updates tuc thoi
- **Supabase Edge Functions** (Deno) — business logic, AI analysis
- **Supabase Storage** — avatar va media (public bucket)
- **Expo Push API** — push notification (thay Firebase cho demo)
- **Gemini API** — AI phan tich noi dung

---

## 2. Database Schema

### 2.1 Bang du lieu (10 bang)

```sql
-- Core
profiles (id, phone, name, avatar_url, role, created_at)
guardian_pairs (id, elder_id, caregiver_id, status, paired_at, created_at)
pairing_tokens (id, elder_id, token, expires_at, used, created_at)
devices (id, user_id, fcm_token, platform, created_at)

-- Risk Detection
risk_events (id, user_id, type, content, risk_level, ai_analysis, device_id, created_at)
alerts (id, risk_event_id, elder_id, caregiver_id, status, acknowledged_at, created_at)

-- Community
posts (id, user_id, content, image_url, group_tag, risk_level, visibility, likes_count, comments_count, created_at)
  -- visibility: public | friends | private
comments (id, post_id, user_id, content, created_at)
likes (id, post_id, user_id, reaction, created_at) -- reaction: like|love|haha|wow|sad|angry

-- Social
friendships (id, requester_id, receiver_id, status, created_at) -- status: pending|accepted|rejected
```

### 2.2 DB Triggers
- `on_auth_user_created` — Auto-create profile khi signup, name = email prefix
- `on_like_change` — Auto-update `posts.likes_count`
- `on_comment_change` — Auto-update `posts.comments_count`

### 2.3 Realtime
Enable tren: `risk_events`, `alerts`, `guardian_pairs`, `posts`, `comments`, `friendships`

### 2.4 Storage Buckets
- `avatars` — public, 5MB max, image/jpeg|png|webp
- `media` — private (can doi sang public cho demo)

### 2.5 Indexes
```
profiles(phone), guardian_pairs(elder_id), guardian_pairs(caregiver_id),
risk_events(user_id, created_at), alerts(caregiver_id, status),
devices(user_id), pairing_tokens(token),
posts(user_id), posts(created_at), posts(group_tag),
comments(post_id, created_at), likes(post_id), likes(user_id),
friendships(requester_id, status), friendships(receiver_id, status)
```

---

## 3. Row Level Security (RLS)

| Bang | SELECT | INSERT | UPDATE | DELETE |
|------|--------|--------|--------|--------|
| profiles | Own + paired | — | Own | — |
| guardian_pairs | Own (both sides) | Own | Own | — |
| risk_events | Own + caregiver paired | Own | — | — |
| alerts | Elder + caregiver | — | Caregiver (acknowledge) | — |
| devices | Own | Own | Own | Own |
| posts | Own + public + friends(if accepted) | Own | Own | Own |
| comments | All | Own | — | Own |
| likes | All | Own | — | Own |
| friendships | Own (both sides) | Own (requester) | Both sides | Both sides |

---

## 4. Auth (Email OTP)

- `signInWithOtp({ email })` — gui OTP 6 so qua email
- `verifyOtp({ email, token, type: 'email' })` — xac thuc
- Email template chua `{{ .Token }}` (OTP code)
- SQL Trigger auto-create profile: name = `SPLIT_PART(email, '@', 1)`
- Deep link callback: `guardian://auth/callback`

---

## 5. Edge Functions (deployed with --no-verify-jwt)

| Function | Trigger | Logic |
|----------|---------|-------|
| `create-pairing` | User bam "Tao ma" | Tao 6-char code, TTL 10 phut, luu vao pairing_tokens |
| `accept-pairing` | User nhap/scan ma | Validate token, tao guardian_pair, tra ve paired profile |
| `analyze-risk` | User kiem tra SMS/URL hoac dang bai | Goi Gemini AI, luu risk_event, tao alerts neu risk >= medium |
| `send-push` | Goi tu analyze-risk | Lookup devices, gui Expo Push API |
| `weekly-summary` | pg_cron Chu nhat 9AM | Aggregate 7 ngay, gui push summary |

### Edge Function Auth
- Frontend goi bang `fetch()` truc tiep (khong dung `supabase.functions.invoke`)
- Headers: `Authorization: Bearer <jwt>` + `apikey: <anon_key>`
- Function tu verify user bang `supabase.auth.getUser(token)`

---

## 6. AI Analysis (Gemini)

- Goi Gemini API `gemini-2.0-flash` voi structured JSON response
- 3 prompt templates (tieng Viet): SMS scam, phishing URL, suspicious content
- Response: `{ riskLevel, confidence, explanation, category }`
- Timeout 10s, fallback `risk_level = 'low'` neu AI fail
- Ket qua luu vao `risk_events.ai_analysis` (JSONB) va `posts.risk_level`

---

## 7. Push Notification (Expo Push API)

- Dung Expo Push API thay Firebase (don gian hon cho demo)
- Endpoint: `https://exp.host/--/api/v2/push/send`
- Token format: `ExponentPushToken[xxx]`
- Luu trong bang `devices.fcm_token`
- Chi hoat dong tren may that (khong phai Expo Go SDK 53+)

---

## 8. Migrations

| File | Noi dung |
|------|----------|
| `000001_create_tables.sql` | 6 bang core: profiles, guardian_pairs, risk_events, alerts, devices, pairing_tokens |
| `000002_auth_trigger.sql` | Auto-create profile on signup |
| `000003_rls_policies.sql` | RLS cho 6 bang core |
| `000004_realtime.sql` | Enable Realtime |
| `000005_indexes.sql` | Database indexes |
| `000006_storage.sql` | Storage buckets + policies |
| `20260406000001_community_tables.sql` | posts, comments, likes + RLS + triggers |

### Manual SQL (chay tren Dashboard)
```sql
-- Them reaction vao likes
ALTER TABLE public.likes ADD COLUMN reaction TEXT NOT NULL DEFAULT 'like';

-- Them risk_level vao posts
ALTER TABLE public.posts ADD COLUMN risk_level TEXT DEFAULT NULL;

-- Sua auth trigger lay ten tu email
CREATE OR REPLACE FUNCTION public.handle_new_user() ...
  name = SPLIT_PART(NEW.email, '@', 1)
```

---

## 9. Task Registry
Xem `docs/tasks-server.md` — 18 tasks (SRV-001 → SRV-018), tat ca done.

---

*Guardian for Elderly — Backend SRS v3.0 (Supabase + Expo Push + Gemini AI) | Demo ~100 users*
