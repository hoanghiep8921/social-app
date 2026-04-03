import { describe, it, expect } from 'vitest';
import type { RiskLevel, EventType } from '../types/index.js';
import { KafkaTopics } from '../types/index.js';

describe('RiskLevel type', () => {
  it('accepts valid risk level values', () => {
    const safe: RiskLevel = 'safe';
    const low: RiskLevel = 'low';
    const medium: RiskLevel = 'medium';
    const high: RiskLevel = 'high';
    const critical: RiskLevel = 'critical';

    expect(safe).toBe('safe');
    expect(low).toBe('low');
    expect(medium).toBe('medium');
    expect(high).toBe('high');
    expect(critical).toBe('critical');
  });
});

describe('EventType type', () => {
  it('accepts valid event type values', () => {
    const smsScam: EventType = 'sms_scam';
    const phishingUrl: EventType = 'phishing_url';
    const suspiciousContent: EventType = 'suspicious_content';

    expect(smsScam).toBe('sms_scam');
    expect(phishingUrl).toBe('phishing_url');
    expect(suspiciousContent).toBe('suspicious_content');
  });
});

describe('KafkaTopics', () => {
  it('has expected topic values', () => {
    expect(KafkaTopics).toBeDefined();
    expect(typeof KafkaTopics).toBe('object');

    expect(KafkaTopics).toHaveProperty('RISK_EVENTS');
    expect(KafkaTopics).toHaveProperty('ALERTS');
    expect(KafkaTopics).toHaveProperty('USER_EVENTS');

    expect(typeof KafkaTopics.RISK_EVENTS).toBe('string');
    expect(typeof KafkaTopics.ALERTS).toBe('string');
    expect(typeof KafkaTopics.USER_EVENTS).toBe('string');
    expect(KafkaTopics.RISK_EVENTS.length).toBeGreaterThan(0);
    expect(KafkaTopics.ALERTS.length).toBeGreaterThan(0);
    expect(KafkaTopics.USER_EVENTS.length).toBeGreaterThan(0);
  });
});
