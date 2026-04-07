-- SRV-013: Seed data for development/testing
-- 5 elders + 3 caregivers, pairs, risk events, alerts

-- ============================================================
-- 1. Create auth users (Supabase local dev uses auth.users directly)
-- ============================================================

-- Elder 1: Bà Nguyễn Thị Mai
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84901000001', '', now(), now(), now(), now(),
  '{"name": "Nguyễn Thị Mai", "role": "elder"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Elder 2: Ông Trần Văn Hùng
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '11111111-1111-1111-1111-222222222222',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84901000002', '', now(), now(), now(), now(),
  '{"name": "Trần Văn Hùng", "role": "elder"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Elder 3: Bà Lê Thị Lan
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '11111111-1111-1111-1111-333333333333',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84901000003', '', now(), now(), now(), now(),
  '{"name": "Lê Thị Lan", "role": "elder"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Elder 4: Ông Phạm Đức Thắng
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '11111111-1111-1111-1111-444444444444',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84901000004', '', now(), now(), now(), now(),
  '{"name": "Phạm Đức Thắng", "role": "elder"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Elder 5: Bà Hoàng Thị Hoa
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '11111111-1111-1111-1111-555555555555',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84901000005', '', now(), now(), now(), now(),
  '{"name": "Hoàng Thị Hoa", "role": "elder"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Caregiver 1: Nguyễn Minh Tuấn
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '22222222-2222-2222-2222-111111111111',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84902000001', '', now(), now(), now(), now(),
  '{"name": "Nguyễn Minh Tuấn", "role": "caregiver"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Caregiver 2: Trần Thị Hương
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84902000002', '', now(), now(), now(), now(),
  '{"name": "Trần Thị Hương", "role": "caregiver"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Caregiver 3: Lê Văn Nam
INSERT INTO auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, created_at, updated_at, raw_user_meta_data, confirmation_token)
VALUES (
  '22222222-2222-2222-2222-333333333333',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  NULL, '+84902000003', '', now(), now(), now(), now(),
  '{"name": "Lê Văn Nam", "role": "caregiver"}'::jsonb, ''
) ON CONFLICT (id) DO NOTHING;

-- Note: profiles are auto-created by the trigger on auth.users insert

-- ============================================================
-- 2. Guardian Pairs (3 active pairs)
-- ============================================================
INSERT INTO public.guardian_pairs (elder_id, caregiver_id, status, paired_at) VALUES
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-111111111111', 'active', now() - interval '30 days'),
  ('11111111-1111-1111-1111-222222222222', '22222222-2222-2222-2222-111111111111', 'active', now() - interval '20 days'),
  ('11111111-1111-1111-1111-333333333333', '22222222-2222-2222-2222-222222222222', 'active', now() - interval '15 days')
ON CONFLICT (elder_id, caregiver_id) DO NOTHING;

-- ============================================================
-- 3. Risk Events (20 events, mixed types and levels)
-- ============================================================
INSERT INTO public.risk_events (user_id, type, content, risk_level, ai_analysis, device_id, created_at) VALUES
-- Elder 1 events
('11111111-1111-1111-1111-111111111111', 'sms_scam', 'Vietcombank thông báo: Tài khoản của bạn bị khóa. Truy cập link để mở khóa: http://vietcombank-unlock.xyz/verify', 'critical',
  '{"summary": "SMS giả mạo ngân hàng Vietcombank, chứa link phishing", "confidence": 0.95, "indicators": ["banking_scam"], "recommendation": "Không truy cập link, báo ngân hàng"}'::jsonb,
  'device_001', now() - interval '6 days'),

('11111111-1111-1111-1111-111111111111', 'phishing_url', 'http://vietcombank-unlock.xyz/verify', 'critical',
  '{"summary": "URL giả mạo trang đăng nhập Vietcombank", "confidence": 0.98, "indicators": ["fake_banking"], "recommendation": "URL lừa đảo, không nhập thông tin"}'::jsonb,
  'device_001', now() - interval '6 days'),

('11111111-1111-1111-1111-111111111111', 'sms_scam', 'Chúc mừng bạn trúng giải đặc biệt 500 triệu từ Viettel. Gọi 1900xxxx để nhận thưởng', 'high',
  '{"summary": "SMS lừa đảo trúng thưởng giả", "confidence": 0.92, "indicators": ["lottery_scam"], "recommendation": "Lừa đảo trúng thưởng, bỏ qua tin nhắn"}'::jsonb,
  'device_001', now() - interval '5 days'),

('11111111-1111-1111-1111-111111111111', 'suspicious_content', 'Con ơi, mẹ bị tai nạn cần chuyển gấp 50 triệu vào số tài khoản 123456789', 'high',
  '{"summary": "Nội dung giả mạo người thân yêu cầu chuyển tiền gấp", "confidence": 0.88, "indicators": ["social_engineering"], "recommendation": "Gọi điện xác nhận trước khi chuyển tiền"}'::jsonb,
  'device_001', now() - interval '4 days'),

('11111111-1111-1111-1111-111111111111', 'sms_scam', 'Tin nhắn từ bạn bè: Hôm nay thời tiết đẹp quá, đi cafe không?', 'safe',
  '{"summary": "Tin nhắn bình thường từ bạn bè", "confidence": 0.95, "indicators": ["safe"], "recommendation": "Nội dung an toàn"}'::jsonb,
  'device_001', now() - interval '3 days'),

('11111111-1111-1111-1111-111111111111', 'sms_scam', 'BIDV: Giao dịch thành công 2.000.000 VND. Số dư: 15.350.000 VND', 'safe',
  '{"summary": "SMS thông báo giao dịch ngân hàng bình thường", "confidence": 0.90, "indicators": ["safe"], "recommendation": "Nội dung an toàn"}'::jsonb,
  'device_001', now() - interval '2 days'),

-- Elder 2 events
('11111111-1111-1111-1111-222222222222', 'sms_scam', 'Bạn có đơn hàng Shopee chưa thanh toán. Click link để hoàn tất: http://shopee-pay.info/order', 'high',
  '{"summary": "SMS giả mạo Shopee để lừa thanh toán", "confidence": 0.91, "indicators": ["phishing"], "recommendation": "Không click link, kiểm tra trực tiếp trên app Shopee"}'::jsonb,
  'device_002', now() - interval '5 days'),

('11111111-1111-1111-1111-222222222222', 'phishing_url', 'http://shopee-pay.info/order', 'high',
  '{"summary": "URL giả mạo trang thanh toán Shopee", "confidence": 0.93, "indicators": ["phishing"], "recommendation": "URL lừa đảo"}'::jsonb,
  'device_002', now() - interval '5 days'),

('11111111-1111-1111-1111-222222222222', 'suspicious_content', 'Cài app này để kiếm tiền online mỗi ngày 500k: http://earn-money-vn.apk', 'medium',
  '{"summary": "Quảng cáo app kiếm tiền lừa đảo", "confidence": 0.85, "indicators": ["fake_app"], "recommendation": "Không cài app từ nguồn không rõ"}'::jsonb,
  'device_002', now() - interval '4 days'),

('11111111-1111-1111-1111-222222222222', 'sms_scam', 'Nhà thuốc An Khang: Thuốc đặc trị tiểu đường, cam kết khỏi 100%. Gọi 0909xxxx', 'medium',
  '{"summary": "Quảng cáo thuốc giả, cam kết sai sự thật", "confidence": 0.80, "indicators": ["health_scam"], "recommendation": "Không mua thuốc từ quảng cáo, tham khảo bác sĩ"}'::jsonb,
  'device_002', now() - interval '3 days'),

('11111111-1111-1111-1111-222222222222', 'sms_scam', 'Grab: Chuyến xe của bạn đã hoàn tất. Phí: 35.000 VND', 'safe',
  '{"summary": "SMS thông báo Grab bình thường", "confidence": 0.92, "indicators": ["safe"], "recommendation": "Nội dung an toàn"}'::jsonb,
  'device_002', now() - interval '2 days'),

('11111111-1111-1111-1111-222222222222', 'sms_scam', 'Bưu điện VN: Bạn có bưu phẩm chưa nhận. Truy cập http://vnpost-track.com để xem', 'medium',
  '{"summary": "SMS giả mạo bưu điện, link đáng ngờ", "confidence": 0.82, "indicators": ["phishing"], "recommendation": "Kiểm tra trực tiếp trên website chính thức vnpost.vn"}'::jsonb,
  'device_002', now() - interval '1 day'),

-- Elder 3 events
('11111111-1111-1111-1111-333333333333', 'sms_scam', 'Công an TPHCM: Bạn có lệnh triệu tập. Liên hệ 028.xxxx để biết chi tiết', 'high',
  '{"summary": "SMS giả mạo cơ quan công an đe dọa", "confidence": 0.93, "indicators": ["impersonation"], "recommendation": "Công an không gửi lệnh triệu tập qua SMS"}'::jsonb,
  'device_003', now() - interval '4 days'),

('11111111-1111-1111-1111-333333333333', 'suspicious_content', 'Đầu tư Bitcoin lãi 300%/tháng, cam kết hoàn vốn. Liên hệ Zalo 0912xxxx', 'high',
  '{"summary": "Quảng cáo đầu tư lừa đảo, lợi nhuận phi thực tế", "confidence": 0.95, "indicators": ["investment_scam"], "recommendation": "Đây là lừa đảo đầu tư, không liên hệ"}'::jsonb,
  'device_003', now() - interval '3 days'),

('11111111-1111-1111-1111-333333333333', 'sms_scam', 'Mẹ ơi con đổi số mới, lưu số này nhé: 0987xxxx. Con cần mượn 5 triệu gấp', 'high',
  '{"summary": "SMS giả mạo con cái mượn tiền", "confidence": 0.90, "indicators": ["social_engineering"], "recommendation": "Gọi xác nhận số cũ trước khi chuyển tiền"}'::jsonb,
  'device_003', now() - interval '2 days'),

('11111111-1111-1111-1111-333333333333', 'sms_scam', 'EVN: Hóa đơn điện tháng 3 của bạn: 450.000 VND. Thanh toán tại quầy hoặc app', 'safe',
  '{"summary": "SMS thông báo tiền điện bình thường", "confidence": 0.88, "indicators": ["safe"], "recommendation": "Nội dung an toàn"}'::jsonb,
  'device_003', now() - interval '1 day'),

-- Elder 4 events
('11111111-1111-1111-1111-444444444444', 'phishing_url', 'http://tpbank-login.net/secure/verify', 'critical',
  '{"summary": "URL giả mạo trang đăng nhập TPBank", "confidence": 0.97, "indicators": ["fake_banking"], "recommendation": "URL lừa đảo, không nhập thông tin"}'::jsonb,
  'device_004', now() - interval '3 days'),

('11111111-1111-1111-1111-444444444444', 'sms_scam', 'TPBank xác nhận: Đã cấp khoản vay 50 triệu. Nhận tại http://tpbank-login.net/secure/verify', 'critical',
  '{"summary": "SMS giả mạo TPBank để lừa truy cập link phishing", "confidence": 0.96, "indicators": ["banking_scam"], "recommendation": "Ngân hàng không gửi link xác nhận khoản vay qua SMS"}'::jsonb,
  'device_004', now() - interval '3 days'),

-- Elder 5 events
('11111111-1111-1111-1111-555555555555', 'sms_scam', 'Chào bà, tôi là bác sĩ Nguyễn. Thuốc bổ gan nhập khẩu Mỹ, chữa khỏi xơ gan. Chỉ 2 triệu/hộp', 'medium',
  '{"summary": "Quảng cáo thuốc giả mạo bác sĩ", "confidence": 0.83, "indicators": ["health_scam"], "recommendation": "Không mua thuốc qua điện thoại"}'::jsonb,
  'device_005', now() - interval '2 days'),

('11111111-1111-1111-1111-555555555555', 'sms_scam', 'Nhắc nhở: Lịch khám định kỳ tại BV Bạch Mai ngày 10/4. Phòng 305, tầng 3', 'safe',
  '{"summary": "SMS nhắc lịch khám bệnh bình thường", "confidence": 0.91, "indicators": ["safe"], "recommendation": "Nội dung an toàn"}'::jsonb,
  'device_005', now() - interval '1 day');

-- ============================================================
-- 4. Alerts (10 alerts for risk events >= medium)
-- ============================================================

-- Alerts for Elder 1 → Caregiver 1
INSERT INTO public.alerts (risk_event_id, elder_id, caregiver_id, status, acknowledged_at, created_at)
SELECT re.id, re.user_id, '22222222-2222-2222-2222-111111111111', 'acknowledged', now() - interval '5 days', re.created_at + interval '1 minute'
FROM public.risk_events re
WHERE re.user_id = '11111111-1111-1111-1111-111111111111' AND re.risk_level = 'critical'
LIMIT 2;

INSERT INTO public.alerts (risk_event_id, elder_id, caregiver_id, status, created_at)
SELECT re.id, re.user_id, '22222222-2222-2222-2222-111111111111', 'sent', re.created_at + interval '1 minute'
FROM public.risk_events re
WHERE re.user_id = '11111111-1111-1111-1111-111111111111' AND re.risk_level = 'high'
LIMIT 2;

-- Alerts for Elder 2 → Caregiver 1
INSERT INTO public.alerts (risk_event_id, elder_id, caregiver_id, status, created_at)
SELECT re.id, re.user_id, '22222222-2222-2222-2222-111111111111', 'sent', re.created_at + interval '1 minute'
FROM public.risk_events re
WHERE re.user_id = '11111111-1111-1111-1111-222222222222' AND re.risk_level IN ('high', 'medium')
LIMIT 3;

-- Alerts for Elder 3 → Caregiver 2
INSERT INTO public.alerts (risk_event_id, elder_id, caregiver_id, status, acknowledged_at, created_at)
SELECT re.id, re.user_id, '22222222-2222-2222-2222-222222222222', 'acknowledged', now() - interval '2 days', re.created_at + interval '1 minute'
FROM public.risk_events re
WHERE re.user_id = '11111111-1111-1111-1111-333333333333' AND re.risk_level = 'high'
LIMIT 1;

INSERT INTO public.alerts (risk_event_id, elder_id, caregiver_id, status, created_at)
SELECT re.id, re.user_id, '22222222-2222-2222-2222-222222222222', 'pending', re.created_at + interval '1 minute'
FROM public.risk_events re
WHERE re.user_id = '11111111-1111-1111-1111-333333333333' AND re.risk_level = 'high'
OFFSET 1 LIMIT 2;

-- ============================================================
-- 5. Devices (FCM tokens — dummy tokens for testing)
-- ============================================================
INSERT INTO public.devices (user_id, fcm_token, platform) VALUES
  ('11111111-1111-1111-1111-111111111111', 'fcm_token_elder_1_ios', 'ios'),
  ('11111111-1111-1111-1111-222222222222', 'fcm_token_elder_2_android', 'android'),
  ('11111111-1111-1111-1111-333333333333', 'fcm_token_elder_3_ios', 'ios'),
  ('11111111-1111-1111-1111-444444444444', 'fcm_token_elder_4_android', 'android'),
  ('11111111-1111-1111-1111-555555555555', 'fcm_token_elder_5_ios', 'ios'),
  ('22222222-2222-2222-2222-111111111111', 'fcm_token_caregiver_1_ios', 'ios'),
  ('22222222-2222-2222-2222-222222222222', 'fcm_token_caregiver_2_android', 'android'),
  ('22222222-2222-2222-2222-333333333333', 'fcm_token_caregiver_3_ios', 'ios')
ON CONFLICT (user_id, fcm_token) DO NOTHING;
