# Cloud Android — Limrun standalone emulator

A standalone, single-line `data:text/html` player for a hosted Android emulator with F-Droid and Aurora Store preinstalled. The Limrun player is bundled directly into the page and connects over WebSocket + WebRTC. It uses no iframe and does not redirect the page. This project is separate from OneFileBrowser.

## Live setup

- Render service: `https://cloud-ios-limrun.onrender.com`
- Render deploys from this repository's `main` branch.
- `LIM_API_KEY` and `ACCESS_TOKEN` are configured as Render environment secrets.
- `dist/ios-emulator.txt` is generated locally with the live backend URL and client access token. Treat this file as private; do not commit or post its contents.

Opening the data URL automatically connects to one persistent Android session. The page shows only a loading state and the live Android phone. Reloading or leaving Chrome detaches the page but keeps the emulator and its app data so Aurora's sign-in can persist. Limrun can still end the device after 24 hours without activity.

To regenerate the one-line data URL after changing the frontend, run:

```sh
PUBLIC_BACKEND_URL=https://cloud-ios-limrun.onrender.com CLIENT_ACCESS_TOKEN="$ACCESS_TOKEN" npm run build:client
```

Open `dist/ios-emulator.txt` and copy its one full line into the browser address bar. Starting a session uses Limrun's free allowance when available. The backend sleeps on Render's free plan when idle, so its first wake-up may take a little while.

## Backend

`backend/server.mjs` exposes `GET /health`, `POST /sessions/start`, and `POST /sessions/:id/stop`. Session endpoints require the bearer token; `/health` is public for Render health checks. Keep both environment secrets out of source control. The start endpoint reuses the emulator with the stable `persistent-aurora` label; the stop endpoint detaches the browser without deleting that device.

Local backend setup uses `LIM_API_KEY` and `ACCESS_TOKEN`. The local player build also needs `CLIENT_ACCESS_TOKEN` set to the same value as `ACCESS_TOKEN` and `PUBLIC_BACKEND_URL` set to the backend origin.

## Short address

The backend serves the player at `GET /player`, built without any URL or token. To make a short `data:` address that loads it, run:

```sh
PUBLIC_BACKEND_URL=https://your-service.onrender.com CLIENT_ACCESS_TOKEN="$ACCESS_TOKEN" node short-url.mjs
```

Copy the line in `dist/short-url.txt`. Keep it private, because it contains the access token.
