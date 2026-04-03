Check the health of Guardian for Elderly demo app.

Steps:
1. **Supabase health:**
   - Run `npx supabase status` — check all services running
   - Verify PostgreSQL, Auth, Realtime, Storage are healthy

2. **Frontend health:**
   - Check `frontend/package.json` dependencies installed
   - TypeScript check: `cd frontend && npx tsc --noEmit`
   - Verify Supabase config in `frontend/src/shared/lib/supabase.ts`

3. **Edge Functions (if any):**
   - Check `supabase/functions/` directory
   - Verify functions compile

4. **Report** summary table: what's working, what needs attention.
