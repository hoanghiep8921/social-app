# Task Registry — Guardian for Elderly (Server Node.js)

## Status Legend
- `planned` — Chưa bắt đầu
- `in-progress` — Đang làm
- `review` — Đang review
- `testing` — Đang test
- `done` — Hoàn thành

---

### SRV-001: Project Init & Monorepo Setup
- **Status**: in-progress
- **SRS**: Section 2 — Architecture, Section 6 — Deployment
- **Figma**: none
- **Branch**: feature/SRV-001-project-init
- **Dependencies**: none
- **Priority**: P0
- **Description**: Khởi tạo Node.js TypeScript project với Turborepo monorepo structure. Setup Fastify API Gateway (port 3000). Cấu hình ESLint, Prettier, Vitest. Docker Compose cho development environment (PostgreSQL, MongoDB, Redis, MinIO).
- **Requirements**: Section 2, Section 6
- **Acceptance Criteria**:
  - [ ] Turborepo monorepo với packages: api-gateway, user-service, guardian-service, ai-service, alert-service, community-service, shared
  - [ ] TypeScript strict mode toàn project
  - [ ] Fastify API Gateway chạy trên port 3000
  - [ ] Docker Compose: PostgreSQL, MongoDB, Redis, MinIO, OpenSearch
  - [ ] ESLint + Prettier configured
  - [ ] Vitest test runner configured
  - [ ] Health check endpoint: GET /health
  - [ ] Shared package: types, utils, errors, logger

---

### SRV-002: User Service — Auth & OTP
- **Status**: planned
- **SRS**: Section 3 — User Service
- **Figma**: none
- **Branch**: feature/SRV-002-user-auth-otp
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Implement User Service (port 3001) với auth flow: OTP gửi SMS, verify OTP, JWT token generation (access + refresh), token refresh, logout. Prisma + PostgreSQL. Bcrypt rounds=12 cho password hashing.
- **Requirements**: User Service — Auth, OTP
- **Acceptance Criteria**:
  - [ ] POST /api/v1/auth/otp/send — Gửi OTP qua SMS (6 số, TTL 5 phút)
  - [ ] POST /api/v1/auth/otp/verify — Verify OTP → JWT tokens
  - [ ] POST /api/v1/auth/refresh — Refresh access token
  - [ ] POST /api/v1/auth/logout — Invalidate refresh token
  - [ ] JWT access token TTL: 15 phút
  - [ ] JWT refresh token TTL: 30 ngày
  - [ ] Rate limit OTP: max 5 lần/số/giờ
  - [ ] Prisma schema: users, otp_codes, refresh_tokens
  - [ ] Bcrypt rounds=12
  - [ ] Zod validation cho tất cả input
  - [ ] Unit tests ≥ 80% coverage

---

### SRV-003: User Service — Guardian Pairing
- **Status**: planned
- **SRS**: Section 3 — User Service (Pairing)
- **Figma**: none
- **Branch**: feature/SRV-003-guardian-pairing
- **Dependencies**: SRV-002
- **Priority**: P0
- **Description**: Implement luồng ghép cặp Elder ↔ Caregiver. QR code generation, pairing request/accept/reject, unpair. Publish event user.paired lên Kafka.
- **Requirements**: User Service — Pairing
- **Acceptance Criteria**:
  - [ ] POST /api/v1/users/pairing/qr — Generate QR code (chứa pairing token, TTL 10 phút)
  - [ ] POST /api/v1/users/pairing/request — Caregiver gửi request sau khi scan QR
  - [ ] POST /api/v1/users/pairing/accept — Elder accept pairing
  - [ ] POST /api/v1/users/pairing/reject — Elder reject pairing
  - [ ] DELETE /api/v1/users/pairing — Unpair
  - [ ] GET /api/v1/users/pairing/status — Trạng thái pairing hiện tại
  - [ ] Prisma schema: guardian_pairs (elder_id, caregiver_id, status, paired_at)
  - [ ] 1 Elder → N Caregiver, 1 Caregiver → N Elder
  - [ ] Publish user.paired event lên Kafka sau khi pair thành công
  - [ ] Notification cho cả 2 bên khi pair/unpair

---

### SRV-004: Guardian Service — Risk Event Ingestion
- **Status**: planned
- **SRS**: Section 3 — Guardian Service
- **Figma**: none
- **Branch**: feature/SRV-004-guardian-risk-events
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Implement Guardian Service (port 3002) nhận risk events từ mobile devices. Idempotency key để tránh duplicate. Outbox Pattern cho reliable Kafka publishing. MongoDB storage.
- **Requirements**: Guardian Service — Risk events
- **Acceptance Criteria**:
  - [ ] POST /api/v1/guardian/events — Nhận risk event từ device
  - [ ] Request body: { type, content, deviceId, userId, metadata, idempotencyKey }
  - [ ] Event types: sms_scam, phishing_url, suspicious_content
  - [ ] Idempotency: duplicate idempotencyKey → return existing result, không process lại
  - [ ] Outbox Pattern: lưu event vào outbox collection → background job publish lên Kafka
  - [ ] Kafka topic: risk.detected
  - [ ] MongoDB schema: risk_events, risk_outbox
  - [ ] P95 latency < 400ms tại 1000 RPS
  - [ ] Validation: Zod schema cho mọi event type
  - [ ] GET /api/v1/guardian/events?userId=X — Lịch sử events của user

---

### SRV-005: Guardian Service — Risk Event Processing
- **Status**: planned
- **SRS**: Section 3 — Guardian Service (Processing)
- **Figma**: none
- **Branch**: feature/SRV-005-risk-processing
- **Dependencies**: SRV-004, SRV-006
- **Priority**: P0
- **Description**: Consume risk.detected từ Kafka, gọi AI Service để phân tích, cập nhật risk level, publish risk.acknowledged. Orchestrate flow: receive → AI analysis → store result → notify.
- **Requirements**: Guardian Service — Processing pipeline
- **Acceptance Criteria**:
  - [ ] Kafka consumer cho topic risk.detected
  - [ ] Gọi AI Service để phân tích nội dung
  - [ ] Cập nhật risk_events với AI analysis result
  - [ ] Risk levels: safe, low, medium, high, critical
  - [ ] Publish risk.acknowledged lên Kafka (với analysis result)
  - [ ] Manual commit cho at-least-once delivery
  - [ ] Retry logic: max 3 lần, exponential backoff
  - [ ] DLQ cho events fail sau max retry
  - [ ] Metrics: processing time, success/fail rate

---

### SRV-006: AI Service — LLM Orchestration
- **Status**: planned
- **SRS**: Section 3 — AI Service
- **Figma**: none
- **Branch**: feature/SRV-006-ai-service
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Implement AI Service (port 3003) orchestrate LLM calls. Gemini là primary, Claude là fallback. Redis caching cho kết quả phân tích. Circuit breaker cho external API calls.
- **Requirements**: AI Service
- **Acceptance Criteria**:
  - [ ] POST /api/v1/ai/analyze — Phân tích nội dung (SMS, URL, text)
  - [ ] Request: { type, content, context }
  - [ ] Response: { riskLevel, confidence, explanation, category }
  - [ ] Primary LLM: Gemini API
  - [ ] Fallback LLM: Claude API (khi Gemini fail/timeout)
  - [ ] Circuit breaker: open sau 5 failures trong 60s, half-open sau 30s
  - [ ] Redis cache: hash(content) → result, TTL 24h
  - [ ] Cache hit → return cached, không gọi LLM
  - [ ] Timeout: 5s cho mỗi LLM call
  - [ ] Rate limiting: max 100 requests/min cho LLM APIs
  - [ ] Structured prompt templates cho mỗi content type

---

### SRV-007: Alert Service — Push Notification Delivery
- **Status**: planned
- **SRS**: Section 3 — Alert Service
- **Figma**: none
- **Branch**: feature/SRV-007-alert-push
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Implement Alert Service (port 3004) gửi push notification qua FCM/APNs. BullMQ job queue cho reliable delivery. Retry với exponential backoff. Dead Letter Queue cho failed notifications.
- **Requirements**: Alert Service — Push notification
- **Acceptance Criteria**:
  - [ ] Kafka consumer cho topic risk.acknowledged
  - [ ] Lookup caregivers của Elder bị alert
  - [ ] BullMQ job: gửi FCM notification cho mỗi caregiver device
  - [ ] FCM payload: { title, body, data: { alertId, type, elderId } }
  - [ ] APNs support cho iOS devices
  - [ ] Retry: max 3 lần, exponential backoff (1s, 4s, 16s)
  - [ ] DLQ cho notifications fail sau max retry
  - [ ] FCM delivery < 5s (P95)
  - [ ] POST /api/v1/alerts — Tạo alert thủ công (admin)
  - [ ] GET /api/v1/alerts?userId=X — Lịch sử alerts
  - [ ] PATCH /api/v1/alerts/:id/acknowledge — Caregiver xác nhận đã xem
  - [ ] Publish alert.sent lên Kafka

---

### SRV-008: Alert Service — Weekly Summary
- **Status**: planned
- **SRS**: Section 3 — Alert Service (Summary)
- **Figma**: none
- **Branch**: feature/SRV-008-weekly-summary
- **Dependencies**: SRV-007
- **Priority**: P1
- **Description**: Cron job hàng tuần tổng hợp risk events → tạo weekly summary report cho mỗi Caregiver. Gửi push notification với summary. Lưu report cho xem lại.
- **Requirements**: Alert Service — Weekly summaries
- **Acceptance Criteria**:
  - [ ] Cron job chạy Chủ nhật 9:00 AM (timezone user)
  - [ ] Aggregate risk_events 7 ngày gần nhất per Elder
  - [ ] Summary: total alerts, by category (sms/url/content), by severity
  - [ ] Lưu summary report vào DB
  - [ ] Push notification cho Caregiver: "Báo cáo tuần cho [Elder name]"
  - [ ] GET /api/v1/summaries?userId=X — Lịch sử reports
  - [ ] GET /api/v1/summaries/:id — Chi tiết 1 report
  - [ ] Skip summary nếu 0 events trong tuần

---

### SRV-009: Kafka — Event Streaming Setup
- **Status**: planned
- **SRS**: Section 4 — Kafka
- **Figma**: none
- **Branch**: feature/SRV-009-kafka-setup
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Setup Kafka infrastructure và event streaming. Tạo topics, configure producers/consumers, implement DLQ strategy. Manual commit cho at-least-once delivery.
- **Requirements**: Section 4 — Kafka
- **Acceptance Criteria**:
  - [ ] Kafka broker trong Docker Compose
  - [ ] Topics: risk.detected, risk.acknowledged, alert.sent, user.paired, community.moderation
  - [ ] Shared Kafka producer/consumer utilities
  - [ ] Manual commit consumer (at-least-once delivery)
  - [ ] DLQ topics: *.dlq cho mỗi topic chính
  - [ ] DLQ retention: 30 ngày
  - [ ] Schema registry hoặc Zod validation cho event payloads
  - [ ] Admin endpoint: GET /api/v1/kafka/health — Kafka connection status
  - [ ] Consumer group management

---

### SRV-010: API Gateway — Routing & Middleware
- **Status**: planned
- **SRS**: Section 2 — API Gateway
- **Figma**: none
- **Branch**: feature/SRV-010-api-gateway
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Fastify API Gateway (port 3000) làm entry point. Routing requests đến services. Middleware: JWT verification, rate limiting, CORS, request logging, error handling.
- **Requirements**: Section 2 — API Gateway
- **Acceptance Criteria**:
  - [ ] Route /api/v1/auth/* → User Service (3001)
  - [ ] Route /api/v1/users/* → User Service (3001)
  - [ ] Route /api/v1/guardian/* → Guardian Service (3002)
  - [ ] Route /api/v1/ai/* → AI Service (3003)
  - [ ] Route /api/v1/alerts/* → Alert Service (3004)
  - [ ] Route /api/v1/community/* → Community Service (3005)
  - [ ] JWT verification middleware (skip cho auth routes)
  - [ ] Rate limiting: 100 req/min per IP (configurable)
  - [ ] CORS configuration
  - [ ] Request/response logging (structured JSON)
  - [ ] Global error handler với error codes
  - [ ] Request ID tracking (X-Request-Id)

---

### SRV-011: WebSocket — Realtime Communication
- **Status**: planned
- **SRS**: Section 3 — Alert Engine (Realtime)
- **Figma**: none
- **Branch**: feature/SRV-011-websocket
- **Dependencies**: SRV-010
- **Priority**: P1
- **Description**: WebSocket server cho realtime communication. Push alerts đến Elder/Caregiver ngay lập tức. Chat messages giữa Elder ↔ Caregiver. Connection management với Redis pub/sub.
- **Requirements**: Realtime communication
- **Acceptance Criteria**:
  - [ ] WebSocket endpoint: ws://gateway/ws
  - [ ] JWT authentication trên WebSocket handshake
  - [ ] Channel: alerts:{userId} — realtime alerts
  - [ ] Channel: chat:{pairId} — chat messages
  - [ ] Redis pub/sub cho multi-instance broadcasting
  - [ ] Heartbeat/ping-pong (30s interval)
  - [ ] Auto reconnect handling (client-side guidance)
  - [ ] Connection tracking: online/offline status per user
  - [ ] Graceful disconnect cleanup

---

### SRV-012: Community Service (Phase 3)
- **Status**: planned
- **SRS**: Section 3 — Community Service
- **Figma**: none
- **Branch**: feature/SRV-012-community-service
- **Dependencies**: SRV-010
- **Priority**: P2
- **Description**: Implement Community Service (port 3005) cho feed, posts, comments, groups. Content moderation với Kafka event. Phase 3 feature.
- **Requirements**: Community Service
- **Acceptance Criteria**:
  - [ ] CRUD posts: POST/GET/PUT/DELETE /api/v1/community/posts
  - [ ] CRUD comments: POST/GET /api/v1/community/posts/:id/comments
  - [ ] Like/unlike: POST/DELETE /api/v1/community/posts/:id/like
  - [ ] Groups: CRUD /api/v1/community/groups
  - [ ] Join/leave group: POST/DELETE /api/v1/community/groups/:id/members
  - [ ] Feed: GET /api/v1/community/feed (paginated, sorted by created_at)
  - [ ] Report: POST /api/v1/community/posts/:id/report
  - [ ] Publish community.moderation event cho reported content
  - [ ] MongoDB storage: posts, comments, groups, memberships
  - [ ] Image upload → MinIO

---

### SRV-013: Database Schemas & Migrations
- **Status**: planned
- **SRS**: Section 3 — DB Schemas
- **Figma**: none
- **Branch**: feature/SRV-013-db-schemas
- **Dependencies**: SRV-001
- **Priority**: P0
- **Description**: Define và migrate tất cả database schemas. Prisma cho PostgreSQL (User Service), Mongoose cho MongoDB (Guardian, Community). Redis key patterns.
- **Requirements**: Section 3 — All DB schemas
- **Acceptance Criteria**:
  - [ ] Prisma schema: users, otp_codes, refresh_tokens, guardian_pairs, devices, notification_preferences
  - [ ] Mongoose schema: risk_events, risk_outbox, alerts, weekly_summaries
  - [ ] Mongoose schema (Community): posts, comments, groups, memberships, reports
  - [ ] Redis key patterns documented: cache:*, session:*, ratelimit:*, circuit:*
  - [ ] Migration scripts cho PostgreSQL (Prisma migrate)
  - [ ] Seed scripts cho development data
  - [ ] Indexes defined cho frequently queried fields

---

### SRV-014: CI/CD & Deployment
- **Status**: planned
- **SRS**: Section 6 — Deployment
- **Figma**: none
- **Branch**: feature/SRV-014-cicd
- **Dependencies**: SRV-001
- **Priority**: P1
- **Description**: GitHub Actions CI/CD pipeline: lint, test, security scan, Docker build, deploy. Docker Compose cho dev, GKE cho staging/production.
- **Requirements**: Section 6 — Deployment
- **Acceptance Criteria**:
  - [ ] GitHub Actions workflow: lint → test → build → deploy
  - [ ] Lint: ESLint + Prettier check
  - [ ] Test: Vitest + coverage report
  - [ ] Security: npm audit, OWASP ZAP scan
  - [ ] Docker: Multi-stage Dockerfile per service
  - [ ] Docker Compose: full stack local development
  - [ ] GKE deployment manifests (staging + production)
  - [ ] Environment variable management (secrets)
  - [ ] Blue-green deployment strategy

---

### SRV-015: Monitoring & Observability
- **Status**: planned
- **SRS**: Section 6 — Monitoring
- **Figma**: none
- **Branch**: feature/SRV-015-monitoring
- **Dependencies**: SRV-001
- **Priority**: P1
- **Description**: Setup Prometheus + Grafana monitoring. Structured logging. PagerDuty/Slack alerting cho critical issues. SLA tracking: 99.5% uptime.
- **Requirements**: Section 6 — Monitoring
- **Acceptance Criteria**:
  - [ ] Prometheus metrics endpoint per service (/metrics)
  - [ ] Grafana dashboards: request rate, latency, error rate, Kafka lag
  - [ ] Structured JSON logging (Winston/Pino)
  - [ ] Log aggregation (OpenSearch/ELK)
  - [ ] Alerting rules: error rate > 1%, latency P95 > 1s, Kafka consumer lag > 1000
  - [ ] PagerDuty integration cho P0 alerts
  - [ ] Slack webhook cho P1 alerts
  - [ ] SLA dashboard: uptime tracking
  - [ ] Distributed tracing (OpenTelemetry)

---

### SRV-016: Security — OWASP & Encryption
- **Status**: planned
- **SRS**: Section 5 — Non-functional (Security)
- **Figma**: none
- **Branch**: feature/SRV-016-security
- **Dependencies**: SRV-002
- **Priority**: P1
- **Description**: Implement OWASP Top 10 compliance. AES-256-GCM encryption cho sensitive data. Input validation (Zod). SQL injection prevention. Helmet headers.
- **Requirements**: Section 5 — Security
- **Acceptance Criteria**:
  - [ ] AES-256-GCM encryption cho PII fields trong DB
  - [ ] Bcrypt rounds=12 cho password/token hashing
  - [ ] Zod validation cho 100% API inputs
  - [ ] Parameterized queries (Prisma handles this)
  - [ ] Helmet security headers
  - [ ] CORS whitelist (chỉ mobile app domains)
  - [ ] Rate limiting per endpoint (stricter cho auth)
  - [ ] No sensitive data in logs (PII masking)
  - [ ] Dependency audit (npm audit) trong CI
  - [ ] OWASP ZAP scan pass

---

### SRV-017: Testing — Unit, Integration & Load
- **Status**: planned
- **SRS**: Section 7 — Testing
- **Figma**: none
- **Branch**: feature/SRV-017-testing
- **Dependencies**: SRV-001
- **Priority**: P1
- **Description**: Test infrastructure: Vitest unit tests, Testcontainers cho integration tests, Supertest cho API tests, k6 load testing, Pact contract testing.
- **Requirements**: Section 7 — Testing
- **Acceptance Criteria**:
  - [ ] Vitest unit tests cho business logic (≥ 80% coverage)
  - [ ] Testcontainers: PostgreSQL, MongoDB, Redis, Kafka cho integration tests
  - [ ] Supertest: API endpoint tests cho mỗi service
  - [ ] k6 load test scripts: POST /guardian/events tại 1000 RPS
  - [ ] Pact contract tests: Mobile ↔ API Gateway
  - [ ] Test data factories (faker)
  - [ ] CI pipeline chạy tất cả tests
  - [ ] Coverage report publish lên PR

---

*Tổng: 17 tasks | Tất cả status: planned*
*Được bóc tách từ docs/SRS_Server_NodeJS.docx — Guardian for Elderly Server v1.0*
