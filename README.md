# TraceRight — Poddar Pipes (Phase 2)

QR code traceability for CPVC pipes, fittings boxes and Agri pipes, aligned with the TraceRight handbook v2.

**Live app (GitHub Pages):** https://jaidevjk.github.io/traceright-prototype-main/

**Phase 2 modules (handbook):** Login · Lookup · Primary Pack · Transfer · Receive Transfer · Sales · Returns · Unpack · Repack · Location Correction · Approvals · Dashboard · Labels · Location QRs · Lost in Transit (nightly sweep on the backend)

| Path | Purpose |
|---|---|
| `index.html`, `app.js` | App shell: login with location, lookup, primary pack, authorisation |
| `modules.js` | Transfer, Receive, Sales, Returns, Unpack, Repack, Location Correction, Inbox, Dashboard |
| `locqr.html` | Print location QR codes |
| `labels.html` | Demo QR sheets (P1/B1/F1/A1/R1) on A4 |
| `qrparse.js`, `api.js`, `scanner.js`, `config.js`, `styles.css` | Shared code |
| `backend/Code.gs` | Apps Script API (bound to **destination** sheet) |
| `backend/Seed.gs` | One-time **read-only** copy from colleague source sheet |
| `backend/DEPLOY.md` | Seed + deploy steps |
| `.github/workflows/pages.yml` | Publish site to GitHub Pages |

## Sheets

- Destination DB (writable): `1-8IsJEiqic7Ru5f2OPWHUTi6xUpZcJa8Saqyg9-sipE`
- Source (seed only, never write): `16xXpgZybYOijfmOCCjbF-inQQyziryx1XGNzEWbSUF8`

`TR_CONFIG.PHASE` in `config.js` is `2` (all handbook UI tiles). Set to `1` to hide Phase-2-only tiles again.

## Local testing

```bash
npx --yes serve -l 5173 .
```

Open `http://localhost:5173` (camera needs localhost or HTTPS).

## Later roadmap

- Phase 3: harden (remove seed admin actions, ops runbook)
- Phase 4: PostgreSQL on AWS behind the same API actions
- Phase 5: Android client
