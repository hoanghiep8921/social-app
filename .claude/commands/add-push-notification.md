---
description: "Add push notifications for Guardian for Elderly. Firebase FCM via Supabase Edge Function + Expo Notifications on frontend."
---

# Add Push Notifications: $ARGUMENTS

## Step 1: Firebase Setup
1. Create Firebase project, download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
2. Get FCM Server Key for Edge Function

## Step 2: Frontend — Expo Notifications
1. Install: `cd frontend && npx expo install expo-notifications expo-device`
2. Create `frontend/src/shared/lib/firebase.ts`:
   - Register for push notifications
   - Get FCM token
   - Save token to Supabase `devices` table
3. Create `frontend/src/shared/hooks/useNotifications.ts`:
   - Register on login
   - Handle foreground/background notifications
   - Deep link from notification → alert detail screen

## Step 3: Supabase Edge Function — Send Push
Create `supabase/functions/send-push/index.ts`:
- Receive: `{ userId, title, body, data }`
- Lookup FCM tokens from `devices` table
- Send via Firebase Admin SDK
- Log result

## Step 4: Trigger Push on Risk Event
Use Supabase Database Webhook or Edge Function:
- On INSERT into `alerts` → call `send-push` function
- Vietnamese notification text:
  - SMS Scam: "Cảnh báo: Tin nhắn lừa đảo phát hiện"
  - Phishing: "Cảnh báo: Đường link nguy hiểm"

## Verify
- Test FCM token registration
- Test sending notification via Edge Function
- Test notification tap → deep link
