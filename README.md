# AI Stylist (Expo)

Mobile client for the NestJS backend in `../aipersonalsylist`.

## Run

1. Backend: `npm run db:up && npm run prisma:seed && npm run start:dev` (in `../aipersonalsylist`).
2. App: set `EXPO_PUBLIC_API_URL` in `.env` (see `.env.example`), then `npx expo start`.
   A phone needs your computer's LAN IP, not `localhost`. Release builds need an `https` URL.

`npm run typecheck` checks types. Targets Android and iOS; there is no web build.

## Layout

- `app/` routes (Expo Router), `src/api/` one module per backend controller, `src/hooks/` TanStack
  Query, `src/stores/` Zustand, `src/constants/strings.ts` all UI copy (Arabic, French,
  English; enum labels are in `categories.ts`). `languages/` holds the iOS permission prompts.

## Backend behaviour the app is built around

- Requests send `Accept-Language`; outfit text and error messages come back in that language. The
  app matches errors on the English `error` field.
- Outfit generation returns 422 until height, face shape, skin tone and body shape are set.
- "Today's outfits" are DAILY on-demand generations, so they use the daily quota.
- Registration has no name field: the display name is stored on the device.
- No OAuth, logout, notification or account-deletion endpoints exist yet.
