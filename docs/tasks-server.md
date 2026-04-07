# Task Registry — Guardian for Elderly (Backend — Supabase + Firebase)

## Status Legend
- `planned` — Chua bat dau
- `in-progress` — Dang lam
- `review` — Dang review
- `testing` — Dang test
- `done` — Hoan thanh

## Tech Stack
- **Supabase** — PostgreSQL, Auth (Email OTP), Realtime, Edge Functions, Storage
- **Expo Push API** — Push notifications (thay Firebase cho demo)
- **Gemini API** — AI analysis (goi tu Edge Function)

---

### SRV-001: Supabase Project Setup
- **Status**: done
- **Branch**: feature/SRV-001-supabase-setup
- **Dependencies**: none
- **Priority**: P0
- **Description**: Khoi tao Supabase project (local + hosted). Tao database schema, enable Realtime, cau hinh RLS policies co ban. Setup Supabase client SDK trong frontend.
- **Acceptance Criteria**:
  - [x] Supabase local chay duoc (`npx supabase start`)
  - [x] Tao bang: `profiles`, `guardian_pairs`, `risk_events`, `alerts`, `devices`
  - [x] Enable Realtime tren: `risk_events`, `alerts`, `guardian_pairs`
  - [x] RLS policies co ban cho moi bang (user chi doc/ghi data cua minh)
  - [x] Supabase client khoi tao trong `frontend/src/shared/lib/supabase.ts`
  - [x] Seed script voi du lieu mau de test
  - [x] Migration files trong `supabase/migrations/`

---

### SRV-002: Supabase Auth — Email OTP
- **Status**: done
- **Branch**: feature/SRV-002-supabase-auth
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Cau hinh Supabase Auth voi Email OTP. Tao trigger tu dong tao profile khi user dang ky. Session tu dong refresh boi Supabase client SDK.
- **Acceptance Criteria**:
  - [x] Enable Email OTP provider trong Supabase Auth
  - [x] `signInWithOtp({ email })` hoat dong
  - [x] `verifyOtp({ email, token, type: 'email' })` tra ve session
  - [x] Email template chua `{{ .Token }}` (ma OTP 6 so)
  - [x] Trigger SQL: tu dong tao row trong `profiles` khi co user moi trong `auth.users`
  - [x] Profile mac dinh role = 'elder'
  - [x] Supabase client tu dong refresh session (khong can code them)
  - [x] Sign out xoa session
  - [x] Deep link callback cho email confirmation

---

### SRV-003: RLS Policies — Row Level Security
- **Status**: done
- **Branch**: feature/SRV-003-rls-policies
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Dinh nghia RLS policies day du cho moi bang. Dam bao user chi truy cap data cua minh, caregiver doc duoc data cua elder da pair.
- **Acceptance Criteria**:
  - [x] `profiles`: user doc/sua profile cua minh, caregiver doc profile elder da pair
  - [x] `guardian_pairs`: chi elder va caregiver lien quan moi doc/sua
  - [x] `risk_events`: elder doc event cua minh, caregiver doc event cua elder da pair
  - [x] `alerts`: elder va caregiver lien quan moi doc, caregiver co the acknowledge
  - [x] `devices`: user chi doc/ghi device cua minh
  - [x] Test RLS bang cach goi API voi user khac nhau
  - [x] Migration file cho tat ca policies

---

### SRV-004: Guardian Pairing — Edge Function
- **Status**: done
- **Branch**: feature/SRV-004-guardian-pairing
- **Dependencies**: SRV-002
- **Priority**: P0
- **Description**: Edge Function xu ly luong ghep cap Elder - Caregiver qua QR code. Generate pairing token, verify va tao guardian_pair.
- **Acceptance Criteria**:
  - [x] Edge Function: `create-pairing` — Elder tao pairing token (TTL 10 phut)
  - [x] Edge Function: `accept-pairing` — Caregiver scan QR, gui token de pair
  - [x] Tao row trong `guardian_pairs` voi status = 'active'
  - [x] 1 Elder co the pair voi nhieu Caregiver
  - [x] 1 Caregiver co the pair voi nhieu Elder
  - [x] Realtime update khi pair thanh cong (ca 2 ben nhan duoc)
  - [x] Unpair: update status = 'inactive'

---

### SRV-005: Risk Event — Edge Function + AI Analysis
- **Status**: done
- **Branch**: feature/SRV-005-risk-events
- **Dependencies**: SRV-001, SRV-006
- **Priority**: P0
- **Description**: Edge Function nhan risk event tu mobile, goi Gemini API phan tich, luu ket qua vao `risk_events`, tu dong tao `alerts` cho caregiver.
- **Acceptance Criteria**:
  - [x] Edge Function: `analyze-risk` — nhan { type, content, deviceId }
  - [x] Goi Gemini API phan tich noi dung (SMS, URL, text)
  - [x] Luu vao `risk_events` voi `ai_analysis` JSONB
  - [x] Risk levels: safe, low, medium, high, critical
  - [x] Neu risk >= medium: tu dong tao row trong `alerts` cho moi caregiver da pair
  - [x] Realtime tu dong push alert den caregiver (Supabase Realtime)
  - [x] Goi Edge Function `send-push` de gui FCM notification
  - [x] Idempotency: check duplicate content trong 5 phut gan nhat

---

### SRV-006: AI Analysis — Gemini Integration
- **Status**: done
- **Branch**: feature/SRV-006-ai-gemini
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Module goi Gemini API de phan tich noi dung nghi ngo. Structured prompt template cho tung loai content (SMS, URL, text). Duoc goi tu Edge Function.
- **Acceptance Criteria**:
  - [x] Gemini API client trong Edge Function (deno)
  - [x] Prompt template cho SMS scam detection (tieng Viet)
  - [x] Prompt template cho phishing URL detection
  - [x] Prompt template cho suspicious content analysis
  - [x] Response format: { riskLevel, confidence, explanation, category }
  - [x] Timeout: 10s cho moi LLM call
  - [x] Error handling: tra ve risk_level = 'low' neu AI fail (safe default)

---

### SRV-007: Firebase Push Notification — Edge Function
- **Status**: done
- **Branch**: feature/SRV-007-firebase-push
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Edge Function gui push notification qua Firebase Cloud Messaging (FCM). Duoc goi khi co alert moi hoac event quan trong.
- **Acceptance Criteria**:
  - [x] Edge Function: `send-push` — gui FCM notification
  - [x] Input: { userId, title, body, data }
  - [x] Lookup FCM token tu bang `devices`
  - [x] Gui FCM message voi payload: { notification: { title, body }, data }
  - [x] Ho tro gui cho nhieu devices cua 1 user
  - [x] Firebase Admin SDK init trong Edge Function
  - [x] Luu notification log (optional, trong `alerts.status`)

---

### SRV-008: Device Registration — FCM Token
- **Status**: done
- **Branch**: feature/SRV-008-device-registration
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: API luu/cap nhat FCM token cua device. Frontend goi khi app khoi dong hoac token thay doi.
- **Acceptance Criteria**:
  - [x] Supabase client insert/upsert vao bang `devices`
  - [x] Fields: user_id, fcm_token, platform (ios/android)
  - [x] Upsert: neu device da ton tai thi update token
  - [x] Xoa token khi user logout
  - [x] RLS: user chi doc/ghi device cua minh

---

### SRV-009: Alert Acknowledge & History
- **Status**: done
- **Branch**: feature/SRV-009-alert-management
- **Dependencies**: SRV-005
- **Priority**: P1
- **Description**: Caregiver co the acknowledge alert (da xem). API lay lich su alerts va risk events co pagination.
- **Acceptance Criteria**:
  - [x] Update `alerts.status` = 'acknowledged', set `acknowledged_at`
  - [x] RLS cho phep caregiver update alert cua minh
  - [x] Query risk_events theo user_id, co pagination (cursor-based)
  - [x] Query alerts theo caregiver_id, co pagination
  - [x] Filter theo: status, risk_level, date range
  - [x] Realtime update khi alert duoc acknowledge

---

### SRV-010: Weekly Summary — Edge Function (Cron)
- **Status**: done
- **Branch**: feature/SRV-010-weekly-summary
- **Dependencies**: SRV-005
- **Priority**: P2
- **Description**: Edge Function chay theo lich (cron) tong hop risk events hang tuan, gui push notification summary cho caregiver.
- **Acceptance Criteria**:
  - [x] Edge Function: `weekly-summary` — chay moi Chu nhat 9:00 AM
  - [x] Supabase Cron (pg_cron) trigger Edge Function
  - [x] Aggregate risk_events 7 ngay gan nhat per Elder
  - [x] Summary: total alerts, theo category, theo severity
  - [x] Gui push notification cho Caregiver voi summary
  - [x] Skip neu 0 events trong tuan
  - [x] Luu summary vao bang `weekly_summaries` (optional)

---

### SRV-011: Supabase Storage — Avatar & Media
- **Status**: done
- **Branch**: feature/SRV-011-storage
- **Dependencies**: SRV-001
- **Priority**: P2
- **Description**: Cau hinh Supabase Storage cho upload avatar va media. RLS policies cho storage buckets.
- **Acceptance Criteria**:
  - [x] Bucket `avatars` — profile pictures
  - [x] Bucket `media` — screenshots, evidence images
  - [x] RLS: user chi upload/doc file cua minh
  - [x] Caregiver doc duoc media cua elder da pair
  - [x] Max file size: 5MB
  - [x] Accepted types: image/jpeg, image/png, image/webp
  - [x] Auto-generate public URL sau khi upload

---

### SRV-012: Database Indexes & Optimization
- **Status**: done
- **Branch**: feature/SRV-012-db-optimization
- **Dependencies**: SRV-001
- **Priority**: P2
- **Description**: Tao indexes cho cac truong thuong query. Dam bao performance tot cho ~100 users.
- **Acceptance Criteria**:
  - [x] Index: `risk_events(user_id, created_at)`
  - [x] Index: `alerts(caregiver_id, status)`
  - [x] Index: `guardian_pairs(elder_id)`, `guardian_pairs(caregiver_id)`
  - [x] Index: `devices(user_id)`
  - [x] Index: `profiles(phone)`
  - [x] Migration file cho tat ca indexes

---

### SRV-013: Seed Data & Testing
- **Status**: done
- **Branch**: feature/SRV-013-seed-testing
- **Dependencies**: SRV-003
- **Priority**: P1
- **Description**: Tao seed data de test app. Bao gom users, pairs, risk events, alerts. Script chay duoc lap lai.
- **Acceptance Criteria**:
  - [x] Seed script: 5 elders + 3 caregivers
  - [x] 3 guardian_pairs (active)
  - [x] 20 risk_events (mix cac loai va muc do)
  - [x] 10 alerts (mix pending/sent/acknowledged)
  - [x] Script idempotent: chay lai khong bi duplicate
  - [x] `npx supabase db reset` chay seed tu dong
  - [x] Documented trong README

---

### SRV-014: Community — Posts, Comments, Likes
- **Status**: done
- **Branch**: feature/SRV-014-community
- **Dependencies**: SRV-001
- **Priority**: P1
- **Description**: Tao bang posts, comments, likes cho tinh nang cong dong. RLS cho phep tat ca user doc, chi owner ghi. DB triggers tu dong cap nhat likes_count va comments_count.
- **Acceptance Criteria**:
  - [x] Bang `posts` voi user_id, content, image_url, group_tag, likes_count, comments_count
  - [x] Bang `comments` voi post_id, user_id, content
  - [x] Bang `likes` voi post_id, user_id (UNIQUE)
  - [x] RLS: tat ca doc duoc, owner insert/update/delete
  - [x] Trigger tu dong cap nhat likes_count khi like/unlike
  - [x] Trigger tu dong cap nhat comments_count khi comment/delete
  - [x] Indexes cho cac truong thuong query
  - [x] Enable Realtime tren posts, comments
  - [x] Migration file: `20260406000001_community_tables.sql`

---

### SRV-015: Community Enhancements — Reactions, Risk Badge
- **Status**: done
- **Branch**: feature/SRV-015-community-enhance
- **Dependencies**: SRV-014
- **Priority**: P1
- **Description**: Them reaction da dang (6 loai kieu Facebook), AI risk badge tren bai viet, hien thi so luong tung reaction rieng biet.
- **Acceptance Criteria**:
  - [x] Column `likes.reaction` (like|love|haha|wow|sad|angry)
  - [x] Column `posts.risk_level` (AI moderation khi dang bai)
  - [x] Toggle like voi reaction: cung reaction = unlike, khac reaction = update
  - [x] Query posts voi join likes de lay tat ca reactions
  - [x] Hien thi tung reaction rieng: 👍3 ❤️2 😡1

---

### SRV-016: Auth Trigger Update — Email Name
- **Status**: done
- **Branch**: feature/SRV-016-auth-email
- **Dependencies**: SRV-002
- **Priority**: P0
- **Description**: Sua auth trigger de lay ten tu email khi dang ky. Doi tu Phone OTP sang Email OTP. Push notification doi sang Expo Push API.
- **Acceptance Criteria**:
  - [x] Trigger `handle_new_user`: name = SPLIT_PART(email, '@', 1)
  - [x] Trigger luu email vao profiles.phone (backward compat)
  - [x] Edge Functions deploy voi --no-verify-jwt (ES256 JWT)
  - [x] Push notification dung Expo Push API thay Firebase
  - [x] Frontend goi Edge Functions bang fetch() voi JWT + apikey headers

---

### SRV-017: Friendships — Search, Add, Accept/Reject
- **Status**: done
- **Branch**: feature/SRV-017-friendships
- **Dependencies**: SRV-001
- **Priority**: P1
- **Description**: He thong ket ban: tim kiem user theo ten, gui/nhan loi moi ket ban, chap nhan/tu choi, huy ket ban. Xem ho so nguoi khac.
- **Acceptance Criteria**:
  - [x] Bang `friendships` (requester_id, receiver_id, status: pending|accepted|rejected)
  - [x] RLS: ca 2 phia doc duoc, requester insert, ca 2 update/delete
  - [x] Policy `profiles_search`: tat ca user co the tim kiem profiles
  - [x] API: searchUsers, sendFriendRequest, respondFriendRequest, removeFriend
  - [x] API: getMyFriends, getPendingRequests, getFriendshipStatus
  - [x] FriendsScreen: 3 tab (Ban be, Loi moi voi badge, Tim kiem)
  - [x] UserProfileScreen: xem ho so + nut ket ban + trang thai
  - [x] Truy cap tu GuardianScreen header + CommunityScreen author tap
  - [x] Realtime tren bang friendships

---

### SRV-018: Post Visibility + Realtime Notifications + Guardian Detail
- **Status**: done
- **Branch**: feature/SRV-018-visibility-realtime
- **Dependencies**: SRV-014, SRV-017
- **Priority**: P1
- **Description**: Them 3 che do hien thi bai viet (public/friends/private) voi RLS loc theo friendship. Them realtime in-app notifications qua Supabase Realtime. Them man hinh chi tiet nguoi giam ho voi chuc nang xoa. Them ngay sinh + tu dong tinh role theo tuoi.
- **Acceptance Criteria**:
  - [x] Column `posts.visibility` (public|friends|private)
  - [x] Column `profiles.date_of_birth` (DATE)
  - [x] RLS policy `posts_select_visible`: loc theo visibility + friendship
  - [x] UI chon visibility khi tao bai (toggle: Cong khai → Ban be → Rieng tu)
  - [x] Hien icon visibility tren moi post
  - [x] Supabase Realtime listener: friendships, alerts, guardian_pairs
  - [x] In-app Alert khi nhan loi moi ket ban / chap nhan
  - [x] GuardianDetailScreen: thong tin + thong ke + xoa nguoi giam ho
  - [x] EditProfile: chon ngay sinh, tu dong role (>= 60 = elder)

---

*Tong: 18 tasks | Tat ca: done*
*Kien truc: Supabase BaaS + Expo Push + Gemini AI — khong custom server, phu hop demo ~100 users*
