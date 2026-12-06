# Deploying TraceRight on the Poddar destination sheet

Destination (writable DB):  
https://docs.google.com/spreadsheets/d/1-8IsJEiqic7Ru5f2OPWHUTi6xUpZcJa8Saqyg9-sipE/

Source (read-only seed — do not edit, do not bind Apps Script here):  
https://docs.google.com/spreadsheets/d/16xXpgZybYOijfmOCCjbF-inQQyziryx1XGNzEWbSUF8/

## 1. One-time seed

1. Open the **destination** sheet in a desktop browser.
2. Menu **Extensions → Apps Script**.
3. Create / keep a project bound to that sheet.
4. Paste `Code.gs` into `Code.gs`, and paste `Seed.gs` into a second file named `Seed.gs`.
5. Save. In the function list choose **seedFromSource**, click **Run**.
   - Authorise: **Review permissions → your account → Advanced → Go to (project) → Allow**.
   - The log should list each tab with row counts. Source is read only.
6. In the function list choose **setup**, click **Run**. Log should say tabs are ready / backend ready.

## 2. Deploy the web app

Current Phase-1 deployment (already live):

`https://script.google.com/macros/s/AKfycby6YrXmfSOlix-WCE0todp_EyYgTMI5j3yfNi2DaMLgCTNRaGmQNkRIabcwhsDvudvVNQ/exec`

Bound script project: Extensions → Apps Script on the destination sheet (or open  
`https://script.google.com/d/1icftROhDwlhqPN1KErf5pnCUqAA8WdbUDkGm6IZ9MdhY7-KetzbeK5oI/edit`).

To redeploy after code changes: `clasp push` from this folder, then  
**Deploy → Manage deployments → pencil → New version → Deploy**.

First open of the `/exec` URL in a browser must **Review permissions** (Advanced → Go to TraceRight Backend) once.

## 3. Updating later

Paste the new `Code.gs`, Save, then **Deploy → Manage deployments → pencil → Version: New version → Deploy**.  
The web app URL stays the same. Do **not** re-run `seedFromSource` unless you intend to overwrite destination data from source again.

## Why "Anyone"

Phones are not logged in to Google. Every call except `masters` and `login` needs a valid login token (USR_Code + PIN + location, signed by the backend, valid 12 hours). PINs are never sent to the phone except when the user types them for login or on-device approval.
