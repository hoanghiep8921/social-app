// ─── Enums / Union Types ────────────────────────────────────────────

export type RiskLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical';

export type EventType = 'sms_scam' | 'phishing_url' | 'suspicious_content';

export type PairStatus = 'pending' | 'active' | 'inactive';

export type AlertStatus = 'pending' | 'sent' | 'acknowledged';

export type UserRole = 'elder' | 'caregiver';

export type DevicePlatform = 'ios' | 'android';

// ─── Entity Types ───────────────────────────────────────────────────

export interface Profile {
  id: string;
  phone: string;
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

export interface RiskEvent {
  id: string;
  user_id: string;
  type: EventType;
  content: string;
  risk_level: RiskLevel;
  ai_analysis: AiAnalysis | null;
  device_id: string | null;
  created_at: string;
}

export interface AiAnalysis {
  confidence: number;
  category: string;
  explanation: string;
  indicators: string[];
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
  platform: DevicePlatform;
  created_at: string;
}

// ─── Kafka Topics ───────────────────────────────────────────────────

export const KafkaTopics = {
  // Granular topics
  RISK_EVENT_CREATED: 'risk.event.created',
  RISK_EVENT_ANALYZED: 'risk.event.analyzed',
  ALERT_CREATED: 'alert.created',
  ALERT_SENT: 'alert.sent',
  ALERT_ACKNOWLEDGED: 'alert.acknowledged',
  USER_PAIRED: 'user.paired',
  USER_UNPAIRED: 'user.unpaired',
  NOTIFICATION_SEND: 'notification.send',

  // Aggregate topics (used by tests and for broader subscriptions)
  RISK_EVENTS: 'risk.events',
  ALERTS: 'alerts',
  USER_EVENTS: 'user.events',
} as const;

export type KafkaTopic = (typeof KafkaTopics)[keyof typeof KafkaTopics];

// ─── API Response Types ─────────────────────────────────────────────

export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// ─── Service Health ─────────────────────────────────────────────────

export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'down';
  service: string;
  timestamp: string;
  uptime: number;
  version: string;
}
