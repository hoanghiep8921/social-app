# Task Registry — Guardian for Elderly (Mobile React Native)

## Status Legend
- `planned` — Chưa bắt đầu
- `in-progress` — Đang làm
- `review` — Đang review
- `testing` — Đang test
- `done` — Hoàn thành

---

### MOB-001: Khởi tạo project & Architecture Setup
- **Status**: done
- **SRS**: Section 4 — Architecture
- **Figma**: none
- **Branch**: feature/MOB-001-project-init
- **Dependencies**: none
- **Priority**: P0
- **Description**: Khởi tạo React Native (TypeScript) project với Expo/bare workflow. Cấu hình Feature-Sliced Design + Clean Architecture, Zustand state management, TanStack Query, React Navigation v7. Setup ESLint, Prettier, test config (Jest + RNTL).
- **Requirements**: Section 4
- **Acceptance Criteria**:
  - [ ] Project RN TypeScript chạy được trên Android 8.0+ và iOS 14+
  - [ ] Cấu trúc thư mục theo Feature-Sliced Design (app, features, shared, entities)
  - [ ] Zustand store setup với persist middleware
  - [ ] TanStack Query provider configured
  - [ ] React Navigation v7 với native-stack
  - [ ] ESLint + Prettier + Jest + RNTL configured
  - [ ] CI build pass trên cả iOS và Android

---

### MOB-002: Auth — OTP Login & JWT Token Management
- **Status**: done
- **SRS**: Section 3 — Functional Requirements (Auth)
- **Figma**:
  - `projects/15601888398234446712/screens/e4556d608dd9496891d8f365f3e7e0e4` — Chào mừng (Welcome)
  - `projects/15601888398234446712/screens/2f42b945d72a4cdb8a61297e59caa220` — Nhập Số điện thoại (Phone Input)
  - `projects/15601888398234446712/screens/1d1e87f3c4fc4c11b97942f8e2713c7d` — Xác thực OTP (OTP Verification)
  - `projects/15601888398234446712/screens/0a6efe512c9344bdbe369fa5af1cbeb7` — Thiết lập Hồ sơ (Profile Setup)
- **Branch**: feature/MOB-002-auth-otp-jwt
- **Dependencies**: MOB-001
- **Priority**: P0
- **Description**: Implement luồng đăng nhập bằng OTP (SMS). Quản lý JWT access token + refresh token. Lưu token an toàn (Keychain/Keystore). Auto refresh khi hết hạn. Logout khi refresh token invalid.
- **Requirements**: Auth — OTP, JWT
- **Acceptance Criteria**:
  - [ ] Màn hình nhập số điện thoại → Gửi OTP
  - [ ] Màn hình nhập OTP (6 số) → Verify → Nhận JWT tokens
  - [ ] Access token lưu trong Keychain (iOS) / Keystore (Android)
  - [ ] Refresh token lưu an toàn, httpOnly equivalent
  - [ ] Auto refresh token khi access token hết hạn (interceptor)
  - [ ] Refresh token invalid → Logout + redirect Login
  - [ ] Loading state + error handling cho mỗi bước

---

### MOB-003: Auth — Biometrics & QR Code Pairing
- **Status**: done
- **SRS**: Section 3 — Auth (Biometrics, QR Pairing)
- **Figma**:
  - `projects/15601888398234446712/screens/c06d78383b3b4a42b9297a6a8cd6c6bd` — Kết nối Người thân (Guardian Link)
- **Branch**: feature/MOB-003-biometrics-qr-pairing
- **Dependencies**: MOB-002
- **Priority**: P1
- **Description**: Hỗ trợ đăng nhập bằng sinh trắc học (Face ID / Touch ID / Fingerprint). Implement QR code pairing flow để liên kết Elder device với Caregiver device.
- **Requirements**: Auth — Biometrics, QR-code pairing
- **Acceptance Criteria**:
  - [ ] Đăng nhập bằng Face ID / Touch ID (iOS) và Fingerprint / Face Unlock (Android)
  - [ ] Option bật/tắt biometrics trong Settings
  - [ ] Fallback về OTP khi biometrics fail
  - [ ] QR code generation cho Elder device
  - [ ] QR code scanner cho Caregiver device
  - [ ] Pairing confirmation flow (cả 2 bên xác nhận)
  - [ ] Paired status hiển thị trong Settings
  - [ ] Unpair flow

---

### MOB-004: Guardian Mode — Android Background Monitoring
- **Status**: done
- **SRS**: Section 3 — Guardian Mode (Android)
- **Figma**:
  - `projects/15601888398234446712/screens/60846f62989a4b899c65d2cdddbb970f` — Chế độ Người giám hộ (Guardian Mode)
- **Branch**: feature/MOB-004-guardian-android
- **Dependencies**: MOB-002
- **Priority**: P0
- **Description**: Implement Guardian Mode trên Android sử dụng Accessibility Service + VpnService cho background monitoring. Giám sát SMS, URL, nội dung đáng ngờ trong background. NativeModule (Kotlin) bridge sang React Native.
- **Requirements**: Guardian Mode — Android
- **Acceptance Criteria**:
  - [ ] NativeModule Kotlin cho Accessibility Service
  - [ ] NativeModule Kotlin cho VpnService (local traffic inspection)
  - [ ] Permission request flow với hướng dẫn rõ ràng cho người cao tuổi
  - [ ] Background SMS monitoring (đọc SMS mới)
  - [ ] URL interception và kiểm tra
  - [ ] Foreground notification hiển thị trạng thái Guardian đang chạy
  - [ ] Service tự restart sau khi bị kill
  - [ ] Battery optimization: < 3%/hr

---

### MOB-005: Guardian Mode — iOS Network Extension
- **Status**: done
- **SRS**: Section 3 — Guardian Mode (iOS)
- **Figma**:
  - `projects/15601888398234446712/screens/60846f62989a4b899c65d2cdddbb970f` — Chế độ Người giám hộ (Guardian Mode)
- **Branch**: feature/MOB-005-guardian-ios
- **Dependencies**: MOB-002
- **Priority**: P0
- **Description**: Implement Guardian Mode trên iOS sử dụng Network Extension cho content filtering. Giới hạn hơn Android do iOS restrictions.
- **Requirements**: Guardian Mode — iOS
- **Acceptance Criteria**:
  - [ ] Network Extension configuration
  - [ ] Content filter cho URLs
  - [ ] VPN configuration profile
  - [ ] Permission flow phù hợp iOS guidelines
  - [ ] Background execution trong giới hạn iOS cho phép
  - [ ] Tích hợp với SMS filtering (Message Filter Extension)

---

### MOB-006: AI Detection — On-device SMS Classification
- **Status**: done
- **SRS**: Section 3 — AI Detection (TFLite SMS)
- **Figma**:
  - `projects/15601888398234446712/screens/d96073e6cd6143c195490a2fead562f2` — Kiểm tra Lừa đảo (Scam Check)
- **Branch**: feature/MOB-006-ai-sms-tflite
- **Dependencies**: MOB-004, MOB-005
- **Priority**: P0
- **Description**: Tích hợp TensorFlow Lite model cho SMS classification trên device. Phân loại SMS thành: safe, suspicious, scam. Inference time < 100ms. Không cần internet.
- **Requirements**: AI Detection — TFLite
- **Acceptance Criteria**:
  - [ ] TFLite model bundled trong app
  - [ ] SMS text preprocessing (tokenization, Vietnamese NLP)
  - [ ] Inference time < 100ms
  - [ ] Classification output: safe / suspicious / scam với confidence score
  - [ ] Hoạt động offline (on-device)
  - [ ] Model update mechanism (download new model từ server)
  - [ ] Memory footprint < 20MB cho model

---

### MOB-007: AI Detection — URL Blacklist & LLM Fallback
- **Status**: done
- **SRS**: Section 3 — AI Detection (URL, LLM)
- **Figma**:
  - `projects/15601888398234446712/screens/d96073e6cd6143c195490a2fead562f2` — Kiểm tra Lừa đảo (Scam Check)
- **Branch**: feature/MOB-007-url-check-llm
- **Dependencies**: MOB-006
- **Priority**: P1
- **Description**: Implement URL checking against blacklist (local + server). Khi on-device model không chắc chắn (confidence thấp), fallback lên server LLM (Gemini/Claude) để phân tích.
- **Requirements**: AI Detection — URL blacklist, LLM fallback
- **Acceptance Criteria**:
  - [ ] Local URL blacklist cache (update periodic từ server)
  - [ ] URL extraction từ SMS/messages
  - [ ] URL check: local blacklist → server API → LLM analysis
  - [ ] Fallback logic: TFLite confidence < threshold → gọi server LLM
  - [ ] Timeout handling cho LLM calls (< 5s)
  - [ ] Cache LLM results để tránh gọi lại
  - [ ] Hiển thị kết quả phân tích cho user

---

### MOB-008: Alert — Real-time Overlay cho Elder
- **Status**: done
- **SRS**: Section 3 — Alert Engine (Overlay)
- **Figma**:
  - `projects/15601888398234446712/screens/aebdcf256d8e4b7eb9e5ac2b625be495` — Giải thích Rủi ro (Risk Explanation)
- **Branch**: feature/MOB-008-alert-overlay
- **Dependencies**: MOB-006
- **Priority**: P0
- **Description**: Hiển thị alert overlay trực tiếp trên màn hình Elder khi phát hiện nội dung nguy hiểm. Alert rõ ràng, font lớn, dễ hiểu cho người cao tuổi. Có nút "Bỏ qua" và "Chặn".
- **Requirements**: Alert Engine — Elder overlay
- **Acceptance Criteria**:
  - [ ] Full-screen overlay khi phát hiện scam SMS
  - [ ] Cảnh báo khi truy cập URL nguy hiểm
  - [ ] Font lớn (20-24sp), contrast cao, tiếng Việt
  - [ ] Nút "Chặn" (block sender/URL) và "Bỏ qua" (dismiss)
  - [ ] Overlay hiển thị cả khi app ở background (Android)
  - [ ] Âm thanh/rung cảnh báo (configurable)
  - [ ] Lưu lịch sử cảnh báo

---

### MOB-009: Alert — Push Notification cho Caregiver
- **Status**: done
- **SRS**: Section 3 — Alert Engine (FCM Push)
- **Figma**:
  - `projects/15601888398234446712/screens/099240334db84b4d8839f701b8b26f7a` — Thông báo Cảnh báo (Alerts)
- **Branch**: feature/MOB-009-push-notification
- **Dependencies**: MOB-002
- **Priority**: P0
- **Description**: Nhận push notification (FCM/APNs) cho Caregiver khi Elder gặp nguy hiểm. Bao gồm notification setup, handling foreground/background, deep link đến chi tiết alert.
- **Requirements**: Alert Engine — FCM push to caregivers
- **Acceptance Criteria**:
  - [ ] FCM token registration lên server sau login
  - [ ] Nhận push notification khi Elder bị scam/phishing
  - [ ] Notification hiển thị: loại nguy hiểm, thời gian, tóm tắt nội dung
  - [ ] Foreground notification handling (in-app banner)
  - [ ] Background notification handling
  - [ ] Deep link từ notification → màn hình chi tiết alert
  - [ ] Notification preferences (bật/tắt từng loại)

---

### MOB-010: Alert — In-app Chat & Weekly Summary
- **Status**: done
- **SRS**: Section 3 — Alert Engine (Chat, Summary)
- **Figma**:
  - `projects/15601888398234446712/screens/26809ce5b7e14092a356ac4375a8d591` — Trò chuyện & Báo cáo tuần
- **Branch**: feature/MOB-010-chat-summary
- **Dependencies**: MOB-009
- **Priority**: P1
- **Description**: Implement in-app chat giữa Elder và Caregiver. Weekly summary report tổng hợp các mối nguy hiểm trong tuần cho Caregiver.
- **Requirements**: Alert Engine — Chat, Weekly summaries
- **Acceptance Criteria**:
  - [ ] Màn hình chat 1-1 (Elder ↔ Caregiver)
  - [ ] Gửi/nhận tin nhắn text realtime (WebSocket)
  - [ ] Notification cho tin nhắn mới
  - [ ] Weekly summary: tổng số alert, phân loại (SMS/URL/content)
  - [ ] Summary push notification vào Chủ nhật hàng tuần
  - [ ] Xem lịch sử summary trong app
  - [ ] Chart/visualization đơn giản cho summary data

---

### MOB-011: UX — Elderly-friendly Design System
- **Status**: done
- **SRS**: Section 5 — UX/Accessibility
- **Figma**:
  - `projects/15601888398234446712/screens/eacbdcc6faf84ef1bb8b366b1fb12c5b` — Cài đặt Trợ năng (Accessibility)
  - `projects/15601888398234446712/screens/e4556d608dd9496891d8f365f3e7e0e4` — Chào mừng (Welcome)
- **Branch**: feature/MOB-011-elderly-ux
- **Dependencies**: MOB-001
- **Priority**: P0
- **Description**: Xây dựng design system tối ưu cho người cao tuổi. Font lớn (16-24sp), contrast cao (WCAG AA), tiếng Việt toàn bộ, TTS support, navigation đơn giản.
- **Requirements**: Section 5 — UX/Accessibility
- **Acceptance Criteria**:
  - [ ] Base font size 16sp, heading 20-24sp
  - [ ] Color palette đạt WCAG AA contrast ratio (≥ 4.5:1)
  - [ ] Toàn bộ UI tiếng Việt
  - [ ] Touch target tối thiểu 48x48dp
  - [ ] TTS (Text-to-Speech) cho các cảnh báo quan trọng
  - [ ] Simple navigation (max 2 level deep)
  - [ ] Large, clear icons
  - [ ] Haptic feedback cho actions quan trọng
  - [ ] High contrast mode option

---

### MOB-012: Community — Feed & Groups (Phase 3)
- **Status**: done
- **SRS**: Section 3 — Community Platform
- **Figma**:
  - `projects/15601888398234446712/screens/7a7b39e2030e44ac9e18c1b6080b26c9` — Màn hình Bảng tin (Home Feed)
- **Branch**: feature/MOB-012-community
- **Dependencies**: MOB-002, MOB-011
- **Priority**: P2
- **Description**: Implement community platform: moderated feed, groups cho Caregiver chia sẻ kinh nghiệm bảo vệ người thân. Phase 3 feature.
- **Requirements**: Community — Feed, Groups
- **Acceptance Criteria**:
  - [ ] Feed hiển thị bài viết từ community
  - [ ] Tạo bài viết (text + ảnh)
  - [ ] Like, comment bài viết
  - [ ] Danh sách groups
  - [ ] Tham gia / rời group
  - [ ] Group feed riêng
  - [ ] Content moderation (report bài viết)
  - [ ] Infinite scroll + pull to refresh

---

### MOB-013: Security — App Hardening
- **Status**: done
- **SRS**: Section 6 — Non-functional (Security)
- **Figma**: none
- **Branch**: feature/MOB-013-security
- **Dependencies**: MOB-002
- **Priority**: P1
- **Description**: Implement các biện pháp bảo mật: SQLCipher cho local DB, certificate pinning, root/jailbreak detection, code obfuscation.
- **Requirements**: Section 6 — Security
- **Acceptance Criteria**:
  - [ ] SQLCipher encryption cho local database
  - [ ] Certificate pinning cho API calls
  - [ ] Root detection (Android) / Jailbreak detection (iOS)
  - [ ] Cảnh báo user khi device bị root/jailbreak
  - [ ] ProGuard / R8 obfuscation (Android)
  - [ ] Không log sensitive data trong production
  - [ ] Secure storage cho tất cả credentials

---

### MOB-014: Performance & Monitoring
- **Status**: done
- **SRS**: Section 6 — Non-functional (Performance)
- **Figma**: none
- **Branch**: feature/MOB-014-performance
- **Dependencies**: MOB-001
- **Priority**: P1
- **Description**: Đảm bảo performance targets: cold start < 2s, SMS detection < 2s, TFLite inference < 100ms, memory < 80MB, battery < 3%/hr. Setup crash reporting và performance monitoring.
- **Requirements**: Section 6 — Performance
- **Acceptance Criteria**:
  - [ ] Cold start < 2s
  - [ ] SMS detection pipeline < 2s end-to-end
  - [ ] TFLite inference < 100ms
  - [ ] Memory usage < 80MB baseline
  - [ ] Battery consumption < 3%/hr khi Guardian active
  - [ ] Crash reporting (Sentry / Firebase Crashlytics)
  - [ ] Performance monitoring dashboard
  - [ ] Bundle size optimization

---

### MOB-015: Testing — Unit, Integration & E2E
- **Status**: done
- **SRS**: Section 7 — Testing
- **Figma**: none
- **Branch**: feature/MOB-015-testing
- **Dependencies**: MOB-001
- **Priority**: P1
- **Description**: Setup test infrastructure và viết tests. Jest + RNTL cho unit/integration, Detox cho E2E, accessibility testing, usability test với người cao tuổi thật.
- **Requirements**: Section 7 — Testing
- **Acceptance Criteria**:
  - [ ] Jest + RNTL unit tests cho core logic
  - [ ] Integration tests cho API layer
  - [ ] Detox E2E tests cho critical flows (login, guardian setup, alert)
  - [ ] Accessibility tests (axe-core / RNTL a11y)
  - [ ] Test coverage ≥ 80% cho core modules
  - [ ] CI pipeline chạy tests tự động
  - [ ] Usability test plan cho người cao tuổi

---

*Tổng: 15 tasks | Tất cả status: done*
*Được bóc tách từ docs/SRS_Mobile_ReactNative.docx — Guardian for Elderly Mobile v1.0*
