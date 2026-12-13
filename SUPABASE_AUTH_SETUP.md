# Supabase Auth Integration

Aura uses Supabase Auth for account registration, login, OAuth, password recovery, and API identity verification. The existing application database remains unchanged; this change does not migrate conversation data or rewrite database user IDs.

## Environment variables

### Frontend (Vercel)
Set these for Production, Preview, and Development:

- `NEXT_PUBLIC_SUPABASE_URL=https://kkabhwfduxijpftwdzou.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase publishable key>`

These two variables have already been added to the Vercel project. They are publishable client configuration, not service-role credentials.

### Backend (Render)
Set:

- `SUPABASE_URL=https://kkabhwfduxijpftwdzou.supabase.co`
- `SUPABASE_ANON_KEY=<same Supabase publishable key>`

These values have been saved on the Aura_AI Render service. No deploy was triggered.

## Supabase dashboard configuration

1. Open Authentication → URL Configuration.
2. Set the Site URL to the deployed Aura frontend origin.
3. Add the deployed frontend origin and `http://localhost:3000` to Redirect URLs.
4. Enable Email provider. Decide whether email confirmation is required; the UI handles both immediate sessions and confirmation-required signup.
5. For Google, enable the provider and enter the Google OAuth Client ID and Client Secret. Add this callback to the Google OAuth client's authorized redirect URIs:
   `https://kkabhwfduxijpftwdzou.supabase.co/auth/v1/callback`
6. For Facebook, enable the provider and enter the Facebook App ID and App Secret. Configure the same Supabase callback URL in the Facebook app.

OAuth client secrets belong only in Supabase provider settings. Never add them to frontend variables or source control.

## Authentication behavior

- Email/password signup and login
- Google and Facebook OAuth using PKCE
- Password recovery and password update
- Local session persistence and refresh-token rotation
- Supabase access-token validation by the FastAPI backend
- User-ID ownership checks on chat, analytics, and legacy persistence endpoints
- Required authentication for the live-chat WebSocket

The WebSocket sends its access token as a negotiated `bearer` subprotocol because browser WebSocket APIs do not allow arbitrary Authorization headers. The server validates the token before accepting the connection.

## Important deployment notes

- Deploy the backend after confirming Render environment variables are present.
- Deploy the frontend after confirming Vercel variables are present.
- Do not merge this branch until frontend build and backend tests pass.
- Existing Firebase accounts are not automatically imported into Supabase. Plan a user migration or re-registration process if existing Firebase users must retain their accounts.
- Existing database rows still use their old user identifiers. This integration uses the Supabase Auth user UUID for new sessions; historical records need an explicit, verified identity-mapping migration before they can be shown to those accounts.
- Configure database authorization/RLS separately if the application begins accessing Supabase tables directly. The current chat data store is still accessed through the FastAPI service.
