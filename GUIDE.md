# TraceRight – beginner's guide (from zero)

## 1. What we built, in plain words

```
 Phone / laptop browser                Google Apps Script               Google Sheet
 (the HTML app on GitHub Pages)  --->  (Code.gs, "the backend")   --->  (the database)
 index.html, app.js, labels.html       one web address (the /exec URL)   tabs = tables
```

* **The app** (what operators see) is just web pages. It is hosted free on GitHub Pages:
  https://jaidevjk.github.io/traceright-prototype-main/
* **The backend** is one script (`Code.gs`) living inside your Google Sheet (*Extensions → Apps Script*).
  The app sends it requests ("log me in", "close this package", "transfer these"). It checks the rules from the handbook and writes the result into the sheet.
* **The database** is the Google Sheet. Each tab is a table. The app never opens the sheet directly; only the script does.
* The link between app and backend is `API_URL` in `config.js`.

## 2. The tabs in the sheet

| Tab | Kind | What it holds | Edit by hand? |
|---|---|---|---|
| `SKU_Master` | master | Products. `ERP_Part` is the 8-digit part number printed in the QR (e.g. `00000001`). `PKG_Check` 1 = Pipe bundle, 2 = Fittings box, 3 = Agri pipe | Yes (carefully) |
| `MAC_Master` | master | Machines (MAC-1-01 …). `MAC_Sides` 2 = left/right bundles, 1 = one side | Yes |
| `WHS_Master` | master | Yards, warehouses, WIP store. `Loc_No` is printed in repack labels and location QRs | Yes |
| `CST_Master` | master | Customers for Sales | Yes |
| `USR_Master` | master | Users, `USR_PIN`, `USR_Access` 1 operator / 2 supervisor / 3 manager | Yes |
| `CONFIG` | settings | Pipes per bundle (6), counters, daily serials (`SER|…` rows) | Rarely |
| `PIP_Identity` | transactions | One row per pipe ever packed | **No** |
| `PIP_Membership` | transactions | Which pipe is in which bundle, from/to time | **No** |
| `BUN_Package` | transactions | One row per package: where it is, status | **No** |
| `BUN_Event` | transactions | The history log (Produced, Transferred, Received, Sold …) | **No** |
| `QR_Labels` | transactions | Every label printed from *Print demo labels* | **No** |
| `AUTH_Requests` | transactions | Approval requests | **No** |
| `TRF_Header`, `TRF_Line` | transactions | Transfer Notes and their packages | **No** |

Rule of thumb: **change master tabs, never touch transaction tabs** (except to wipe them while testing, see 5).

## 3. Why you saw "SKU part 00000001 is not in SKU_Master"

Google Sheets silently turns the text `00000001` into the number `1` (it drops leading zeros). The label said `00000001`, the sheet said `1`, so they never matched.

Fixed in backend v5 (`0.4.0-ppspl-p2`):
* The backend now always pads `ERP_Part` to 8 digits when it reads the sheet.
* `setup()` rewrites the column as plain text and formats the code columns of the transaction tabs as text.
* Demo labels now produce valid 24-digit codes (checked end to end: label → Primary Pack → saved at WIP01).

**Tip:** if you ever type a code starting with zero into the sheet, first set the column format to *Format → Number → Plain text*.

## 4. Create your OWN new Google Sheet (step by step)

You do not need the colleague's source sheet any more.

1. Go to https://sheets.new → name it `TraceRight DB`. Copy the long ID from the address bar:
   `https://docs.google.com/spreadsheets/d/ THIS-PART /edit`
2. In the sheet: **Extensions → Apps Script**. A project opens. Rename it `TraceRight Backend`.
3. Delete the sample code. Create files and paste from this repo's `backend/` folder:
   * `Code.gs`  ← paste the whole file, then change line `var SHEET_ID = '...'` to **your new ID**. Save.
   * `Bootstrap.gs` (click **+ → Script**, name it Bootstrap) ← paste the whole file. Save.
   * Do **not** paste `Seed.gs` (only used for copying the colleague's data).
   * Click the gear **Project Settings** → tick **Show "appsscript.json"**. Open it and set `"timeZone": "Asia/Kolkata"`.
4. Top bar: choose the function **`bootstrapNewSheet`** and press **Run**. Allow permissions: *Review permissions → your account → Advanced → Go to TraceRight Backend (unsafe) → Allow*.
5. Open the sheet: you now have all tabs with demo masters (18 SKUs, 8 machines, 6 locations, 5 users) and empty transaction tabs.
6. **Deploy → New deployment → ⚙ Web app**. Execute as **Me**, Who has access **Anyone** → Deploy. Copy the **Web app URL** (ends with `/exec`). Open it once in a browser: you should see `{"ok":true,"app":"TraceRight backend"...}`.
7. In this repo edit `config.js` → set `API_URL` to that URL. Commit + push; GitHub Pages republishes in about a minute.
8. Test: open the app, log in with `USR001` / PIN `1111` at machine `MAC-1-01`.

Demo users: USR001 Ramesh (operator, 1111), USR002 Imran (operator, 2222), USR003 Kavitha (supervisor, 3333), USR004 Anil (manager Production, 4444), USR005 Vinay (manager Supply Chain, 5555). **Change the PINs before real use.**

After changing `Code.gs` later: paste it, Save, then **Deploy → Manage deployments → ✏ → Version: New version → Deploy**. The URL stays the same.

## 5. Reset to a clean slate while testing

Apps Script editor → choose **`clearTransactions`** → Run. It empties every pipe, package, event, label, approval and transfer, and resets counters. Masters stay. After that, print a **new** test kit (old labels no longer match anything).

Do not delete rows by hand in the transaction tabs; if you do, run **`setup`** afterwards so the text formats come back.

## 6. Get used to it – 10 guided exercises

Open *Print demo labels* (log in first), press **Complete test kit** and keep the page open on a laptop (or print it). Scan with the phone.

1. **Look first.** Open the sheet, look at each master tab. Change nothing.
2. **Login.** USR001 / 1111 at *MAC-1-01*. Note the header shows user and machine.
3. **Primary Pack.** Scan the 6 pipes of row 1, then its QR-24, then QR-15. Close package. In the sheet check `BUN_Package` (new row, status Produced, location WIP01), `PIP_Membership` (6 rows), `BUN_Event` (1 row).
4. **Mistakes.** Scan a pipe of another bundle (different SKU) → red message. Scan the same QR-24 again → "already used".
5. **Wrong machine.** Still at MAC-1-01, pack a machine 02 bundle → asks for supervisor approval.
6. **Fittings and Agri.** Log in at MAC-1-10 / MAC-1-20; scan one QR-24 each.
7. **Transfer + Receive.** At WIP01 (storage) → Transfer to WH001. Log in at WH001 → Receive Transfer. Watch `TRF_Header`/`TRF_Line`.
8. **Lost in Transit.** Transfer but do not receive. It is flagged after the midnight following the next day; the Manager sees a Return to Source request.
9. **Sales, Returns, Location Correction** (USR003 / USR004).
10. **Unpack and Repack.** Unpack a bundle (its pipes become loose), then Repack with an R1 label page (same SKU, location must match where you logged in).

## 7. Where things live in this repo

| File | Purpose |
|---|---|
| `index.html`, `app.js`, `modules.js` | The app screens |
| `labels.html` | Demo label generator (now has **Complete test kit**) |
| `samples.html` | Fixed sample QR codes (formats only, no real data) |
| `config.js` | `API_URL` and phase switch |
| `backend/Code.gs` | The whole backend |
| `backend/Bootstrap.gs` | Builds a new empty database in a new sheet |
| `backend/Seed.gs` | One-time copy from the colleague sheet (not needed for a new sheet) |
