-- SRV-001: Create all tables for Guardian for Elderly
-- profiles, guardian_pairs, risk_events, alerts, devices

-- ============================================================
-- 1. profiles (extends auth.users)
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'elder' CHECK (role IN ('elder', 'caregiver')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS 'User profiles — extends Supabase auth.users';

-- ============================================================
-- 2. guardian_pairs (Elder ↔ Caregiver pairing)
-- ============================================================
CREATE TABLE public.guardian_pairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  caregiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive')),
  paired_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (elder_id, caregiver_id)
);

COMMENT ON TABLE public.guardian_pairs IS 'Elder ↔ Caregiver pairing relationships';

-- ============================================================
-- 3. risk_events (from device monitoring)
-- ============================================================
CREATE TABLE public.risk_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('sms_scam', 'phishing_url', 'suspicious_content')),
  content TEXT NOT NULL,
  risk_level TEXT NOT NULL DEFAULT 'low' CHECK (risk_level IN ('safe', 'low', 'medium', 'high', 'critical')),
  ai_analysis JSONB,
  device_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.risk_events IS 'Risk events detected from device monitoring';

-- ============================================================
-- 4. alerts (sent to caregivers)
-- ============================================================
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_event_id UUID NOT NULL REFERENCES public.risk_events(id) ON DELETE CASCADE,
  elder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  caregiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'acknowledged')),
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.alerts IS 'Alerts sent to caregivers about risk events';

-- ============================================================
-- 5. devices (FCM tokens for push notifications)
-- ============================================================
CREATE TABLE public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fcm_token TEXT NOT NULL,
  platform TEXT CHECK (platform IN ('ios', 'android')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, fcm_token)
);

COMMENT ON TABLE public.devices IS 'Device FCM tokens for push notifications';

-- ============================================================
-- 6. pairing_tokens (temporary tokens for QR pairing)
-- ============================================================
CREATE TABLE public.pairing_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.pairing_tokens IS 'Temporary tokens for QR code pairing';
