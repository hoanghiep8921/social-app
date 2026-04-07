# GUARDIAN FOR ELDERLY
## Software Requirements Specification — Mobile Client (React Native)

**Version 3.0 | 2026**
**Classification: Internal | Status: Final**

---

## 1. Gioi thieu

### 1.1 Muc dich
Mobile client xay dung bang React Native (TypeScript) voi Expo SDK 54. Ket noi truc tiep voi Supabase (BaaS). Khong can custom server.

### 1.2 Pham vi
- React Native (TypeScript) — Android 8.0+ va iOS 14+
- Supabase client SDK — Auth, Database, Realtime, Storage, Edge Functions
- Expo Push API — push notifications
- Gemini AI — risk analysis

---

## 2. Kien truc

### 2.1 Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | React Native 0.81 + Expo SDK 54 |
| Navigation | React Navigation v7 (native-stack + bottom-tabs) |
| State | Zustand 5.x + TanStack Query 5.x |
| Styling | NativeWind (Tailwind) 4.x |
| Animations | react-native-reanimated 4.x |
| Images | expo-image + expo-image-picker |
| Camera | expo-camera (QR scanner) |
| QR Code | react-native-qrcode-svg |
| Backend | Supabase JS Client 2.x |
| Push | expo-notifications + Expo Push API |

### 2.2 Cau truc thu muc
```
frontend/src/
  core/
    navigation/        # RootNavigator, AuthStack, AppStack, MainTabs, types
    providers/         # AuthProvider, QueryProvider
  features/
    auth/screens/      # Welcome, PhoneInput(Email), OTPVerify, ProfileSetup, QRPairing, Settings, EditProfile
    guardian/screens/   # GuardianScreen, ScamCheckScreen
    alerts/screens/     # NotificationsScreen, AlertDetailScreen
    chat/screens/       # ChatScreen
    community/screens/  # CommunityScreen, CreatePostScreen
  entities/
    user/hooks.ts      # usePairedProfiles, useMyPairs, useUpdateProfile
    alert/hooks.ts     # useAlerts, useAcknowledgeAlert
    risk-event/hooks.ts # useRiskEvents, useAnalyzeRisk, useRiskEventStats
    post/hooks.ts      # usePosts, useCreatePost, useToggleLike, useMyLikes, useComments, useCreateComment
    friendship/hooks.ts # useSearchUsers, useMyFriends, usePendingRequests, useSendFriendRequest, useRespondFriendRequest
  shared/
    lib/supabase.ts    # Supabase client
    lib/api.ts         # All API functions (DB queries + Edge Function calls via fetch)
    hooks/useImagePicker.ts     # Camera + gallery + upload to Supabase Storage
    hooks/usePushNotifications.ts # Expo push token registration
    ui/                # Button, Card, Avatar, Badge, Input, SafeScreen, KeyboardDoneBar, Typography, LoadingSkeleton
```

---

## 3. Navigation

```
RootNavigator
  |--- AuthStack (no session)
  |     |--- Welcome
  |     |--- PhoneInput (Email input)
  |     |--- OTPVerify (6-digit OTP from email)
  |     |--- ProfileSetup (name, role, avatar)
  |
  |--- AppStack (has session)
        |--- MainTabs (5 tabs)
        |     |--- Giam sat (GuardianScreen) — dashboard, stats, paired person, quick actions
        |     |--- Cong dong (CommunityScreen) — posts, reactions, comments, images
        |     |--- Kiem tra (ScamCheckScreen) — AI scam check via Gemini
        |     |--- Thong bao (NotificationsScreen) — alerts with filters
        |     |--- Cai dat (SettingsScreen) — profile, connections, security, accessibility
        |
        |--- QRPairing (modal) — QR code gen + camera scan + manual code
        |--- AlertDetail (push) — risk detail with AI analysis
        |--- CreatePost (modal) — text + image + group tag + visibility + AI moderation
        |--- EditProfile (modal) — avatar upload + name + date of birth (auto role)
        |--- Friends — search users, friend requests, friend list (3 tabs)
        |--- UserProfile — view profile + add friend button
        |--- GuardianDetail — view guardian stats + remove guardian
```

---

## 4. Chuc nang chi tiet

### 4.1 Auth (Email OTP)
- Nhap email → `signInWithOtp({ email })` → OTP 6 so gui qua email
- Nhap OTP → verify → session
- Auto-create profile voi name = email prefix
- Deep link callback cho email confirmation

### 4.2 Guardian Pairing (QR Code)
- **Tab "Tao ma"**: Generate 6-char code + hien QR code that (`react-native-qrcode-svg`)
- **Tab "Quet / Nhap ma"**: Camera scanner (`expo-camera` CameraView) + manual input
- Chia se ma qua Share API
- Hien danh sach nguoi da ket noi
- Query ca 2 phia (elder_id + caregiver_id) — khong phu thuoc role

### 4.3 Giam sat (Guardian Dashboard)
- Shield hero voi pulse animation (bat/tat giam sat)
- Stats: da quet, link kiem tra, da chan (7 ngay)
- Card nguoi ket noi (bam → QRPairing)
- 3 nut thao tac nhanh: Kiem tra tin nhan, Ket noi nguoi than, Xem canh bao
- Hoat dong gan day (risk events) — bam → Alert chi tiet
- Pull-to-refresh

### 4.4 Kiem tra Lua dao (ScamCheck)
- Nhap SMS/URL → goi Edge Function `analyze-risk` → Gemini AI
- Hien ket qua: risk level badge, confidence bar, giai thich tieng Viet
- Lich su kiem tra tu `risk_events`
- InputAccessoryView "Xong" tren keyboard

### 4.5 Cong dong (Community)
- **Feed**: Posts voi author avatar, role badge, thoi gian, anh, risk badge AI
- **Reactions**: 6 loai Facebook-style (👍❤️😆😮😢😡) — bam nhanh = Like, giu lau = chon reaction
- **Reaction display**: Tung loai hien rieng voi so luong (`👍 3` `😡 1`)
- **Reactions luu DB**: Column `likes.reaction` — user khac thay dung emoji
- **Comments**: Expand section duoi post, input voi nut Send
- **Tao bai viet**: Modal voi text + image picker (camera/gallery) + group tag + AI moderation
- **AI Risk Badge**: Moi post hien badge AI (An toan / Dang ngo / Nguy hiem)
- **Visibility**: 3 che do — Cong khai (globe), Ban be (people), Rieng tu (lock)
  - Chon khi tao bai: bam badge duoi ten → chuyen vong public → friends → private
  - RLS: Supabase tu dong loc, user khong phai ban be khong thay bai "friends"
  - Hien icon + text visibility ben canh thoi gian tren moi post
- **Image upload**: Supabase Storage REST API voi FormData
- Loading states, optimistic updates, pull-to-refresh

### 4.6 Ban be (Friends)
- **Tim kiem**: Nhap ten (>= 2 ky tu) → query `profiles.name ILIKE %query%`
- **Gui loi moi**: Bam "Ket ban" → insert `friendships` status 'pending'
- **Loi moi den**: Tab "Loi moi" voi badge so, bam Chap nhan / Tu choi
- **Danh sach ban be**: Tab "Ban be" hien tat ca `friendships.status = 'accepted'`
- **Huy ket ban**: Bam nut Huy → delete friendship
- **Xem ho so**: UserProfileScreen — avatar, ten, role, email, ngay tham gia, nut ket ban
- **Truy cap**: Nut 👥 tren GuardianScreen, bam avatar trong CommunityScreen
- **Trang thai ket ban**: Hien "Da la ban be" / "Da gui loi moi" / nut "Ket ban" tren UserProfile

### 4.7 Realtime Notifications (In-app)
- Supabase Realtime WebSocket listener (`useRealtimeNotifications` hook)
- Loi moi ket ban: Alert "👋 X muốn kết bạn với bạn"
- Chap nhan ket ban: Alert "🎉 X đã chấp nhận lời mời"
- Alert moi (risk): tu dong refresh danh sach
- Guardian pair thay doi: tu dong refresh
- Hoat dong khi app dang mo (Expo Go + dev build)

### 4.8 Thong bao (Notifications)
- Alerts voi join risk_events + elder profile
- Filter: tat ca / chua doc / quan trong
- Acknowledge alert (long press)
- Danh dau tat ca da doc

### 4.7 Cai dat (Settings)
- Ho so: avatar, ten, email (from user.email), role
- Chinh sua ho so (EditProfile modal): doi avatar + ten
- Ket noi: paired persons, nut ket noi → QRPairing, huy ket noi
- Bao mat: sinh trac hoc, thong bao day, tuong phan cao
- Giam sat: SMS, URL, noi dung dang ngo (toggles)
- Tro nang: co chu, doc giong noi, rung
- Dang xuat

### 4.8 Image Upload
- `useImagePicker` hook: camera + gallery permissions
- Upload qua Supabase Storage REST API (`fetch` + `FormData`)
- File URI truc tiep tu ImagePicker — khong can base64
- Cache busting: `?t=timestamp` tren public URL

### 4.9 Push Notifications
- `usePushNotifications` hook: dang ky Expo push token on login
- Luu token vao bang `devices`
- Expo Go SDK 53+: khong ho tro push (can dev build)
- Foreground notification handler

---

## 5. UX / Accessibility

- Font: Lexend 16-24sp, elderly-friendly
- Touch target: >= 48dp
- Vietnamese UI throughout
- Keyboard: InputAccessoryView "Xong" (iOS), KeyboardAvoidingView, Keyboard.dismiss on tap
- SafeScreen: auto safe area insets, keyboard-aware paddingBottom
- Tab bar: responsive bottom padding voi safe area insets
- Animations: Reanimated (transform + opacity only), spring for reactions

---

## 6. API Layer

### 6.1 Supabase Client (direct queries)
- `getProfile`, `updateProfile`, `getMyPairs`, `getPairedProfiles`
- `getRiskEvents`, `getRiskEventStats`, `getAlerts`, `acknowledgeAlert`
- `getPosts`, `createPost`, `getComments`, `createComment`, `toggleLike`, `getMyLikes`
- `registerDevice`, `removeDevice`, `uploadAvatar`

### 6.2 Edge Functions (via fetch with JWT + apikey headers)
- `invokeEdgeFunction(name, body)` — shared helper
- `createPairingToken()`, `acceptPairing(token)`, `analyzeRisk(params)`

---

## 7. Task Registry
Xem `docs/tasks-mobile.md` — 15 tasks (MOB-001 → MOB-015).

---

*Guardian for Elderly — Mobile SRS v3.0 (React Native + Supabase + Gemini AI) | Demo ~100 users*
