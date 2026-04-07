-- SRV-003: Row Level Security policies for all tables

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_pairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pairing_tokens ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- profiles
-- ============================================================

-- Users can read their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Caregivers can read profiles of their paired elders
CREATE POLICY "profiles_select_paired_elder" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.guardian_pairs
      WHERE guardian_pairs.elder_id = profiles.id
        AND guardian_pairs.caregiver_id = auth.uid()
        AND guardian_pairs.status = 'active'
    )
  );

-- Elders can read profiles of their paired caregivers
CREATE POLICY "profiles_select_paired_caregiver" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.guardian_pairs
      WHERE guardian_pairs.caregiver_id = profiles.id
        AND guardian_pairs.elder_id = auth.uid()
        AND guardian_pairs.status = 'active'
    )
  );

-- Users can update their own profile
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- guardian_pairs
-- ============================================================

-- Elder and caregiver can read their own pairs
CREATE POLICY "guardian_pairs_select" ON public.guardian_pairs
  FOR SELECT USING (
    auth.uid() = elder_id OR auth.uid() = caregiver_id
  );

-- Only the elder or caregiver in the pair can update it
CREATE POLICY "guardian_pairs_update" ON public.guardian_pairs
  FOR UPDATE USING (
    auth.uid() = elder_id OR auth.uid() = caregiver_id
  );

-- Insert is handled by Edge Functions (service_role), but allow caregiver to insert
CREATE POLICY "guardian_pairs_insert" ON public.guardian_pairs
  FOR INSERT WITH CHECK (
    auth.uid() = caregiver_id OR auth.uid() = elder_id
  );

-- ============================================================
-- risk_events
-- ============================================================

-- Elder can read their own risk events
CREATE POLICY "risk_events_select_own" ON public.risk_events
  FOR SELECT USING (auth.uid() = user_id);

-- Caregiver can read risk events of their paired elders
CREATE POLICY "risk_events_select_caregiver" ON public.risk_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.guardian_pairs
      WHERE guardian_pairs.elder_id = risk_events.user_id
        AND guardian_pairs.caregiver_id = auth.uid()
        AND guardian_pairs.status = 'active'
    )
  );

-- Insert is handled by Edge Functions (service_role)
-- But allow user to insert their own events from device
CREATE POLICY "risk_events_insert_own" ON public.risk_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- alerts
-- ============================================================

-- Elder can read alerts about themselves
CREATE POLICY "alerts_select_elder" ON public.alerts
  FOR SELECT USING (auth.uid() = elder_id);

-- Caregiver can read their alerts
CREATE POLICY "alerts_select_caregiver" ON public.alerts
  FOR SELECT USING (auth.uid() = caregiver_id);

-- Caregiver can acknowledge their alerts
CREATE POLICY "alerts_update_caregiver" ON public.alerts
  FOR UPDATE USING (auth.uid() = caregiver_id)
  WITH CHECK (auth.uid() = caregiver_id);

-- Insert handled by Edge Functions (service_role)
CREATE POLICY "alerts_insert_service" ON public.alerts
  FOR INSERT WITH CHECK (
    auth.uid() = elder_id OR auth.uid() = caregiver_id
  );

-- ============================================================
-- devices
-- ============================================================

-- Users can read their own devices
CREATE POLICY "devices_select_own" ON public.devices
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own devices
CREATE POLICY "devices_insert_own" ON public.devices
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own devices
CREATE POLICY "devices_update_own" ON public.devices
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own devices
CREATE POLICY "devices_delete_own" ON public.devices
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- pairing_tokens
-- ============================================================

-- Elder can read their own pairing tokens
CREATE POLICY "pairing_tokens_select_own" ON public.pairing_tokens
  FOR SELECT USING (auth.uid() = elder_id);

-- Elder can insert their own pairing tokens
CREATE POLICY "pairing_tokens_insert_own" ON public.pairing_tokens
  FOR INSERT WITH CHECK (auth.uid() = elder_id);
