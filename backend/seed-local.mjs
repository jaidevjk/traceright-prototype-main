/**
 * One-time local seed: copy TraceRight tabs from source sheet → destination.
 * READS source only; WRITES destination only.
 *
 * Usage (from this folder):
 *   npm install googleapis open
 *   node seed-local.mjs
 */

import { google } from 'googleapis';
import { createServer } from 'http';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { homedir } from 'os';
import open from 'open';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TOKEN_PATH = join(__dirname, '.seed-token.json');
const CLASPRC = join(homedir(), '.clasprc.json');

const SOURCE_ID = '16xXpgZybYOijfmOCCjbF-inQQyziryx1XGNzEWbSUF8';
const DEST_ID = '1-8IsJEiqic7Ru5f2OPWHUTi6xUpZcJa8Saqyg9-sipE';

const TABS = [
  'SKU_Master', 'MAC_Master', 'WHS_Master', 'CST_Master', 'USR_Master', 'CONFIG',
  'PIP_Identity', 'PIP_Membership', 'BUN_Package', 'BUN_Event', 'QR_Labels',
  'AUTH_Requests', 'TRF_Header', 'TRF_Line'
];

const REDIRECT = 'http://localhost:53682/oauth2callback';
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

function loadClaspClient() {
  if (!existsSync(CLASPRC)) throw new Error('Missing ~/.clasprc.json — run: clasp login');
  const rc = JSON.parse(readFileSync(CLASPRC, 'utf8'));
  const s = rc.oauth2ClientSettings;
  if (!s?.clientId || !s?.clientSecret) throw new Error('clasprc missing oauth2ClientSettings');
  return s;
}

async function getAuth() {
  const { clientId, clientSecret } = loadClaspClient();
  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, REDIRECT);
  if (existsSync(TOKEN_PATH)) {
    oauth2.setCredentials(JSON.parse(readFileSync(TOKEN_PATH, 'utf8')));
    return oauth2;
  }
  const url = oauth2.generateAuthUrl({ access_type: 'offline', scope: SCOPES, prompt: 'consent' });
  console.log('Opening browser for Sheets access…');
  const code = await new Promise((resolve, reject) => {
    const server = createServer(async (req, res) => {
      try {
        const u = new URL(req.url, REDIRECT);
        if (u.pathname !== '/oauth2callback') { res.end('ok'); return; }
        const c = u.searchParams.get('code');
        res.end('Authorization OK — close this tab and return to the terminal.');
        server.close();
        resolve(c);
      } catch (e) { reject(e); }
    }).listen(53682, () => open(url));
  });
  const { tokens } = await oauth2.getToken(code);
  writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  oauth2.setCredentials(tokens);
  return oauth2;
}

function colLetter(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

async function ensureSheet(sheets, spreadsheetId, title) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties' });
  const found = (meta.data.sheets || []).find((s) => s.properties.title === title);
  if (found) return found.properties.sheetId;
  const res = await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: { requests: [{ addSheet: { properties: { title } } }] }
  });
  return res.data.replies[0].addSheet.properties.sheetId;
}

async function clearSheet(sheets, spreadsheetId, title) {
  try {
    await sheets.spreadsheets.values.clear({ spreadsheetId, range: `'${title}'` });
  } catch (_) { /* ok */ }
}

async function copyTab(sheets, title) {
  const src = await sheets.spreadsheets.values.get({
    spreadsheetId: SOURCE_ID,
    range: `'${title}'`,
    valueRenderOption: 'FORMATTED_VALUE'
  });
  const values = src.data.values || [];
  await ensureSheet(sheets, DEST_ID, title);
  await clearSheet(sheets, DEST_ID, title);
  if (!values.length) {
    console.log(`${title}: 0 rows (empty)`);
    return;
  }
  const cols = Math.max(...values.map((r) => r.length));
  const end = colLetter(cols);
  await sheets.spreadsheets.values.update({
    spreadsheetId: DEST_ID,
    range: `'${title}'!A1:${end}${values.length}`,
    valueInputOption: 'RAW',
    requestBody: { values }
  });
  console.log(`${title}: copied ${values.length} row(s) × ${cols} col(s)`);
}

async function removeDefaultSheet1(sheets) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId: DEST_ID, fields: 'sheets.properties' });
  const sheet1 = (meta.data.sheets || []).find((s) => s.properties.title === 'Sheet1');
  if (!sheet1 || (meta.data.sheets || []).length <= 1) return;
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: DEST_ID,
    requestBody: { requests: [{ deleteSheet: { sheetId: sheet1.properties.sheetId } }] }
  });
  console.log('Removed empty Sheet1');
}

async function main() {
  if (SOURCE_ID === DEST_ID) throw new Error('Refusing: source and destination IDs are the same');
  console.log('Source (read-only):', SOURCE_ID);
  console.log('Destination (write):', DEST_ID);
  const auth = await getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  for (const tab of TABS) {
    try {
      await copyTab(sheets, tab);
    } catch (e) {
      console.error(`${tab}: FAILED —`, e.message);
    }
  }
  await removeDefaultSheet1(sheets);
  console.log('Seed complete. Source was not modified.');
}

main().catch((e) => { console.error(e); process.exit(1); });
