# Cloud iOS — Limrun standalone simulator

A separate project from OneFileBrowser. `client-built.html` is bundled into `outputs/cloud-emulator-project.txt` as one `data:text/html;charset=utf-8;base64,...` URL. The page uses Limrun `@limrun/ui` directly in its content area over WebSocket + WebRTC: no iframe and no top-level redirect.

## Limrun account setup

1. Sign in at https://console.limrun.com.
2. Open **Settings → API keys** and create a key authorized to create and delete instances. The free trial is an account-level 2,000 minute one-time credit; an API key is an authentication credential, not a paid-plan key.
3. Put the key in the backend host’s secret environment variable named `LIM_API_KEY`. Do not put it into the data URL.
4. Deploy this folder's Node backend to a service with outbound HTTPS/WebSocket access. Set its `LIM_API_KEY` and `PORT` environment values. The browser client needs the public HTTPS backend URL at build time:

   `PUBLIC_BACKEND_URL=https://YOUR-BACKEND-HOST npm run build:client`

5. Regenerate the output data URL from `client-built.html` (the build script can be extended to automate this last copy step).
6. Open `outputs/cloud-emulator-project.txt` and copy the full one-line data URL into the browser address bar.

## Backend

`backend/server.mjs` exposes `GET /health`, `POST /sessions/start`, and `POST /sessions/:id/stop`. API credentials remain server-side; only the one-instance stream token and WebSocket URL are returned to the page. The backend currently keeps a small in-memory map of sessions it started, so use a single backend process for this personal prototype.

Run locally after exporting `LIM_API_KEY`:

```sh
npm install
npm run build:client
npm start
```

The built client defaults to `http://127.0.0.1:8787`; local browser private-network/CORS behavior can vary for `data:` origins. For reliable use from the standalone page, deploy the backend over HTTPS and build with `PUBLIC_BACKEND_URL` set to that origin.
