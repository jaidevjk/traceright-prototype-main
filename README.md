# TraceRight — Poddar Pipes (Phase 1)

QR code traceability for CPVC pipes, fittings boxes and Agri pipes.

**Phase 1 modules:** Login · Lookup · Primary Pack · Transfer · Receive Transfer · Approvals helpers

| Path | Purpose |
|---|---|
| `index.html`, `app.js` | App shell: login with location, lookup, primary pack, authorisation |
| `modules.js` | Transfer, Receive Transfer (+ Phase-2 modules kept but hidden) |
| `locqr.html` | Print location QR codes |
| `labels.html` | Demo QR sheets (Phase 2 tile; file kept) |
| `qrparse.js`, `api.js`, `scanner.js`, `config.js`, `styles.css` | Shared code |
| `backend/Code.gs` | Apps Script API (bound to **destination** sheet) |
| `backend/Seed.gs` | One-time **read-only** copy from colleague source sheet |
| `backend/DEPLOY.md` | Seed + deploy steps |

## Sheets

- Destination DB (writable): `1-8IsJEiqic7Ru5f2OPWHUTi6xUpZcJa8Saqyg9-sipE`
- Source (seed only, never write): `16xXpgZybYOijfmOCCjbF-inQQyziryx1XGNzEWbSUF8`

See `backend/DEPLOY.md` for seed + web-app deployment. After deploy, set `API_URL` in `config.js`.

## Local phone testing

Serve this folder over HTTPS (or localhost) so the camera works, e.g.:

```bash
npx --yes serve -l 5173 .
```

Open the URL on the phone (same Wi‑Fi) or use a tunnel. Phase is controlled by `TR_CONFIG.PHASE` in `config.js` (set to `1`).
