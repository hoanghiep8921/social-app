Review recent code changes for quality and potential issues in Guardian for Elderly project.

Steps:
1. Run `git diff` for unstaged and `git diff --cached` for staged changes.
2. If no changes, review the latest commit with `git show HEAD`.
3. Identify if changes are frontend (React Native) or backend (microservices).
4. Check for:

**Security** (critical for elderly protection app):
- Zod validation on all API inputs
- No sensitive data in logs (PII masking)
- JWT verification on protected routes
- Idempotency keys for risk events
- No exposed API keys or secrets

**Architecture**:
- Frontend: Feature-Sliced Design followed?
- Backend: Service boundaries respected? No cross-service DB access?
- Kafka events follow schema?

**Elderly UX** (if frontend changes):
- Font size ≥ 16sp, touch targets ≥ 48dp
- WCAG AA contrast
- Vietnamese text, no English-only strings
- TTS labels on critical alerts

**Performance**:
- RN: Follow `.claude/rules/rn-*.md` (FlashList, memoization, GPU animations)
- Backend: No N+1 queries, proper indexing, response caching

**Errors**: Missing error handling, uncaught exceptions, async error handling

**API contract**: Frontend calls match backend endpoint signatures?

5. Report findings organized by severity (Critical / Warning / Info).
