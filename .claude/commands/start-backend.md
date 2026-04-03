Start the Supabase local development environment.

Steps:
1. Run `npx supabase start` — starts local Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)
2. Wait for all services to be ready
3. Report:
   - Supabase Studio: http://localhost:54323
   - API URL: http://localhost:54321
   - Anon Key: (from output)
   - Service Role Key: (from output)
4. If Edge Functions exist, also run `npx supabase functions serve` in background

If Docker is not running, prompt user to start Docker first.
