/**
 * TraceRight one-time seed (READ SOURCE ONLY — never write to source).
 *
 * Run this from the Apps Script project bound to YOUR destination sheet:
 *   1. Extensions → Apps Script on sheet 1-8IsJEiqic7Ru5f2OPWHUTi6xUpZcJa8Saqyg9-sipE
 *   2. Add this file (or paste into a second .gs file)
 *   3. Select seedFromSource → Run → authorize
 *   4. Check Execution log for per-tab row counts
 *   5. Then run setup() from Code.gs
 *
 * SOURCE_SHEET_ID is opened with get* only. All writes go to SpreadsheetApp.getActiveSpreadsheet()
 * (the destination). Do not change SOURCE_SHEET_ID to the destination.
 */

var SOURCE_SHEET_ID = '16xXpgZybYOijfmOCCjbF-inQQyziryx1XGNzEWbSUF8';

var SEED_TABS = [
  'SKU_Master', 'MAC_Master', 'WHS_Master', 'CST_Master', 'USR_Master', 'CONFIG',
  'PIP_Identity', 'PIP_Membership', 'BUN_Package', 'BUN_Event', 'QR_Labels',
  'AUTH_Requests', 'TRF_Header', 'TRF_Line'
];

/**
 * One-time copy of all TraceRight tabs from the colleague source sheet into this spreadsheet.
 * Safe to re-run: each destination tab is cleared and replaced with a fresh copy of source values.
 */
function seedFromSource() {
  var dest = SpreadsheetApp.getActiveSpreadsheet();
  if (!dest) throw new Error('Open this script from your destination sheet (Extensions → Apps Script).');

  var destId = dest.getId();
  if (destId === SOURCE_SHEET_ID) {
    throw new Error('Refusing to run: active spreadsheet IS the source. Bind this script to your destination sheet only.');
  }

  var source = SpreadsheetApp.openById(SOURCE_SHEET_ID);
  var report = [];

  SEED_TABS.forEach(function (name) {
    var srcSh = source.getSheetByName(name);
    if (!srcSh) {
      report.push(name + ': MISSING on source — skipped');
      return;
    }

    var range = srcSh.getDataRange();
    var values = range.getValues();
    var rows = values.length;
    var cols = rows ? values[0].length : 0;

    var dstSh = dest.getSheetByName(name);
    if (!dstSh) {
      dstSh = dest.insertSheet(name);
    }

    dstSh.clearContents();
    if (rows && cols) {
      // Ensure enough columns on a brand-new / undersized sheet
      var maxCols = dstSh.getMaxColumns();
      if (maxCols < cols) dstSh.insertColumnsAfter(maxCols, cols - maxCols);
      dstSh.getRange(1, 1, rows, cols).setValues(values);
    }

    report.push(name + ': copied ' + rows + ' row(s) × ' + cols + ' col(s)');
  });

  // Remove default "Sheet1" if empty and we now have real tabs
  var sheet1 = dest.getSheetByName('Sheet1');
  if (sheet1 && dest.getSheets().length > 1 && sheet1.getLastRow() === 0) {
    dest.deleteSheet(sheet1);
  }

  Logger.log('Seed complete into ' + dest.getName() + ' (' + destId + '). Source was READ ONLY: ' + SOURCE_SHEET_ID);
  Logger.log(report.join('\n'));
  return report.join('\n');
}
