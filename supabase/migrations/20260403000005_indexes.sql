-- SRV-012: Database indexes for frequently queried fields

CREATE INDEX idx_risk_events_user_created ON public.risk_events (user_id, created_at DESC);
CREATE INDEX idx_risk_events_risk_level ON public.risk_events (risk_level);
CREATE INDEX idx_alerts_caregiver_status ON public.alerts (caregiver_id, status);
CREATE INDEX idx_alerts_elder_created ON public.alerts (elder_id, created_at DESC);
CREATE INDEX idx_guardian_pairs_elder ON public.guardian_pairs (elder_id);
CREATE INDEX idx_guardian_pairs_caregiver ON public.guardian_pairs (caregiver_id);
CREATE INDEX idx_guardian_pairs_status ON public.guardian_pairs (status);
CREATE INDEX idx_devices_user ON public.devices (user_id);
CREATE INDEX idx_profiles_phone ON public.profiles (phone);
CREATE INDEX idx_pairing_tokens_token ON public.pairing_tokens (token);
CREATE INDEX idx_pairing_tokens_elder ON public.pairing_tokens (elder_id);
