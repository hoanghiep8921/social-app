export type UserRole = 'elder' | 'caregiver';

export type PairStatus = 'pending' | 'active' | 'inactive';

export type RiskEventType = 'sms_scam' | 'phishing_url' | 'suspicious_content';

export type RiskLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical';

export type AlertStatus = 'pending' | 'sent' | 'acknowledged';

export type DevicePlatform = 'ios' | 'android';

export interface Profile {
  id: string;
  phone: string | null;
  name: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface GuardianPair {
  id: string;
  elder_id: string;
  caregiver_id: string;
  status: PairStatus;
  paired_at: string | null;
  created_at: string;
}

export interface AiAnalysis {
  summary: string;
  confidence: number;
  indicators: string[];
  recommendation: string;
}

export interface RiskEvent {
  id: string;
  user_id: string;
  type: RiskEventType;
  content: string;
  risk_level: RiskLevel;
  ai_analysis: AiAnalysis | null;
  device_id: string | null;
  created_at: string;
}

export interface Alert {
  id: string;
  risk_event_id: string;
  elder_id: string;
  caregiver_id: string;
  status: AlertStatus;
  acknowledged_at: string | null;
  created_at: string;
}

export interface Device {
  id: string;
  user_id: string;
  fcm_token: string;
  platform: DevicePlatform | null;
  created_at: string;
}

export interface PairingToken {
  id: string;
  elder_id: string;
  token: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

// Supabase Database type helper
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
      };
      guardian_pairs: {
        Row: GuardianPair;
        Insert: Partial<GuardianPair> & { elder_id: string; caregiver_id: string };
        Update: Partial<Omit<GuardianPair, 'id' | 'created_at'>>;
      };
      risk_events: {
        Row: RiskEvent;
        Insert: Partial<RiskEvent> & { user_id: string; type: string; content: string };
        Update: Partial<Omit<RiskEvent, 'id' | 'created_at'>>;
      };
      alerts: {
        Row: Alert;
        Insert: Partial<Alert> & { risk_event_id: string; elder_id: string; caregiver_id: string };
        Update: Partial<Omit<Alert, 'id' | 'created_at'>>;
      };
      devices: {
        Row: Device;
        Insert: Partial<Device> & { user_id: string; fcm_token: string };
        Update: Partial<Omit<Device, 'id' | 'created_at'>>;
      };
      pairing_tokens: {
        Row: PairingToken;
        Insert: Partial<PairingToken> & { elder_id: string; token: string; expires_at: string };
        Update: Partial<Omit<PairingToken, 'id' | 'created_at'>>;
      };
    };
  };
}
