Add a new Supabase Edge Function.

Arguments: $ARGUMENTS (e.g. "analyze-sms" or "send-push-notification")

Steps:
1. Parse function name from arguments. If not provided, ask.
2. Create Edge Function:
```bash
npx supabase functions new {name}
```
3. Implement in Deno TypeScript (`supabase/functions/{name}/index.ts`):
   - Import Supabase client from environment
   - Verify auth token from request header
   - Implement business logic
   - Return proper JSON response with status codes
4. Add corresponding frontend service function to call the Edge Function:
```typescript
const { data, error } = await supabase.functions.invoke('{name}', {
  body: { ... }
})
```
5. Report what was added and how to test locally with `npx supabase functions serve`.
