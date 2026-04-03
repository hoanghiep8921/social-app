Test Supabase backend for Guardian for Elderly.

Steps:
1. Check if local Supabase is running (`npx supabase status`). If not, start it.
2. Get API URL and keys from Supabase status output.
3. Test these operations:

### Auth
- Send OTP to test phone number
- Verify OTP, get session token

### Database (via REST API)
- INSERT into profiles — create test user
- SELECT from profiles — verify user exists
- INSERT into risk_events — create test risk event
- SELECT from risk_events — verify RLS (user can only see own)
- INSERT into guardian_pairs — create pairing
- INSERT into alerts — create alert

### Realtime
- Subscribe to risk_events channel
- Insert a new risk_event
- Verify realtime notification received

### Edge Functions (if any)
- Call analyze-sms function with test SMS content
- Call send-push function with test payload

4. Summarize: which operations passed, which failed.
