/**
 * TraceRight - build a COMPLETE, EMPTY database in a brand-new Google Sheet.
 * No source sheet is needed. Paste this file next to Code.gs in the Apps Script project
 * that is bound to the new sheet, then run  bootstrapNewSheet  once.
 *
 * What it creates:
 *   - Master tabs filled with demo data: SKU_Master, MAC_Master, WHS_Master, CST_Master, USR_Master, CONFIG
 *   - Empty transaction tabs with headers: PIP_Identity, PIP_Membership, BUN_Package, BUN_Event,
 *     QR_Labels, AUTH_Requests, TRF_Header, TRF_Line
 *   - Plain-text formatting on the columns that hold long codes (so Sheets never turns them into numbers)
 *
 * Safe to run again: it only adds what is missing and never deletes a tab.
 * (To reset the transactions while testing, use  clearTransactions  - masters stay untouched.)
 */

var BOOT_MASTERS = {
  SKU_Master: {
    head: ['SKU_Code', 'ERP_Part', 'SKU_Category', 'PKG_Check', 'SKU_Material', 'SKU_Nominal', 'STD_Length_m', 'STD_Qty', 'SKU_Description', 'SKU_Active'],
    textCols: [2],
    rows: [
      ['SKU0001', '00000001', 'Pipe', '1', 'CPVC', '1/2 in (15 mm) SDR 11', '3', '6', 'CPVC Pipe 1/2 in SDR 11, 3 m', 'YES'],
      ['SKU0002', '00000002', 'Pipe', '1', 'CPVC', '3/4 in (20 mm) SDR 11', '3', '6', 'CPVC Pipe 3/4 in SDR 11, 3 m', 'YES'],
      ['SKU0003', '00000003', 'Pipe', '1', 'CPVC', '1 in (25 mm) SDR 11', '3', '6', 'CPVC Pipe 1 in SDR 11, 3 m', 'YES'],
      ['SKU0004', '00000004', 'Pipe', '1', 'CPVC', '1-1/4 in (32 mm) SDR 11', '3', '6', 'CPVC Pipe 1-1/4 in SDR 11, 3 m', 'YES'],
      ['SKU0005', '00000005', 'Pipe', '1', 'CPVC', '1-1/2 in (40 mm) SDR 11', '3', '6', 'CPVC Pipe 1-1/2 in SDR 11, 3 m', 'YES'],
      ['SKU0006', '00000006', 'Pipe', '1', 'CPVC', '2 in (50 mm) SDR 11', '3', '6', 'CPVC Pipe 2 in SDR 11, 3 m', 'YES'],
      ['SKU0007', '00000007', 'Pipe', '1', 'CPVC', '1/2 in (15 mm) SDR 13.5', '3', '6', 'CPVC Pipe 1/2 in SDR 13.5, 3 m', 'YES'],
      ['SKU0008', '00000008', 'Pipe', '1', 'CPVC', '3/4 in (20 mm) SDR 13.5', '3', '6', 'CPVC Pipe 3/4 in SDR 13.5, 3 m', 'YES'],
      ['SKU0009', '00000009', 'Pipe', '1', 'CPVC', '1 in (25 mm) SDR 13.5', '3', '6', 'CPVC Pipe 1 in SDR 13.5, 3 m', 'YES'],
      ['SKU0010', '00000010', 'Pipe', '1', 'CPVC', '1-1/4 in (32 mm) SDR 13.5', '3', '6', 'CPVC Pipe 1-1/4 in SDR 13.5, 3 m', 'YES'],
      ['SKU0021', '00000021', 'Fittings', '2', 'CPVC', '1/2 in (15 mm)', '', '50', 'CPVC Elbow 90 deg 1/2 in, box of 50', 'YES'],
      ['SKU0022', '00000022', 'Fittings', '2', 'CPVC', '1/2 in (15 mm)', '', '40', 'CPVC Tee 1/2 in, box of 40', 'YES'],
      ['SKU0023', '00000023', 'Fittings', '2', 'CPVC', '1/2 in (15 mm)', '', '60', 'CPVC Coupler 1/2 in, box of 60', 'YES'],
      ['SKU0024', '00000024', 'Fittings', '2', 'CPVC', '3/4 in (20 mm)', '', '40', 'CPVC Elbow 90 deg 3/4 in, box of 40', 'YES'],
      ['SKU0025', '00000025', 'Fittings', '2', 'CPVC', '3/4 in (20 mm)', '', '30', 'CPVC Tee 3/4 in, box of 30', 'YES'],
      ['SKU0031', '00000031', 'Agri', '3', 'uPVC', '63 mm, 6 kgf/cm2', '6', '1', 'uPVC Agri Pipe 63 mm 6 kgf/cm2, 6 m (single item)', 'YES'],
      ['SKU0032', '00000032', 'Agri', '3', 'uPVC', '75 mm, 6 kgf/cm2', '6', '1', 'uPVC Agri Pipe 75 mm 6 kgf/cm2, 6 m (single item)', 'YES'],
      ['SKU0033', '00000033', 'Agri', '3', 'uPVC', '90 mm, 6 kgf/cm2', '6', '1', 'uPVC Agri Pipe 90 mm 6 kgf/cm2, 6 m (single item)', 'YES']
    ]
  },
  MAC_Master: {
    head: ['FTY_Code', 'MAC_Code', 'MAC_Name', 'MAC_Type', 'SKU_Category', 'MAC_Active', 'MAC_Sides'],
    textCols: [1, 2],
    rows: [
      ['1', '01', 'MAC-1-01', 'CPVC Pipe Extruder', 'Pipe', 'YES', '2'],
      ['1', '02', 'MAC-1-02', 'CPVC Pipe Extruder', 'Pipe', 'YES', '1'],
      ['1', '03', 'MAC-1-03', 'CPVC Pipe Extruder', 'Pipe', 'YES', '2'],
      ['1', '04', 'MAC-1-04', 'CPVC Pipe Extruder', 'Pipe', 'YES', '1'],
      ['1', '05', 'MAC-1-05', 'CPVC Pipe Extruder', 'Pipe', 'YES', '2'],
      ['1', '06', 'MAC-1-06', 'CPVC Pipe Extruder', 'Pipe', 'YES', '1'],
      ['1', '10', 'MAC-1-10', 'Fittings Injection Moulding', 'Fittings', 'YES', '1'],
      ['1', '20', 'MAC-1-20', 'uPVC Agri Pipe Extruder', 'Agri', 'YES', '1']
    ]
  },
  WHS_Master: {
    head: ['WHS_Code', 'Loc_No', 'WHS_Name', 'WHS_Type', 'City', 'District', 'State', 'WHS_Active', 'FTY_Code', 'WHS_Dept'],
    textCols: [2, 9],
    rows: [
      ['YD001', '01', 'Plant Yard A', 'Yard', 'Kolar', 'Kolar', 'Karnataka', 'YES', '', 'Supply Chain'],
      ['YD002', '02', 'Plant Yard B', 'Yard', 'Kolar', 'Kolar', 'Karnataka', 'YES', '', 'Supply Chain'],
      ['WH001', '03', 'Plant FG Warehouse', 'Warehouse', 'Kolar', 'Kolar', 'Karnataka', 'YES', '', 'Supply Chain'],
      ['WH002', '04', 'Bengaluru Depot', 'Warehouse', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'YES', '', 'Supply Chain'],
      ['WH003', '05', 'Hubballi Depot', 'Warehouse', 'Hubballi', 'Dharwad', 'Karnataka', 'YES', '', 'Supply Chain'],
      ['WIP01', '06', 'Kolar WIP Store', 'WIP Store', 'Kolar', 'Kolar', 'Karnataka', 'YES', '1', 'Production']
    ]
  },
  CST_Master: {
    head: ['CST_Code', 'CST_Name', 'City', 'State', 'CST_Active'],
    textCols: [],
    rows: [
      ['CST0001', 'Sri Ganesh Sanitary Stores', 'Bengaluru', 'Karnataka', 'YES'],
      ['CST0002', 'Lakshmi Pipes and Fittings', 'Mysuru', 'Karnataka', 'YES'],
      ['CST0003', 'Navadurga Hardware', 'Hubballi', 'Karnataka', 'YES'],
      ['CST0004', 'Om Sai Plumbing Mart', 'Tumakuru', 'Karnataka', 'YES'],
      ['CST0005', 'Kaveri Traders', 'Mandya', 'Karnataka', 'YES']
    ]
  },
  USR_Master: {
    head: ['USR_Code', 'USR_Name', 'USR_Role', 'USR_Access', 'USR_PIN', 'USR_Active', 'USR_Dept'],
    textCols: [4, 5],
    rows: [
      ['USR001', 'Ramesh Naik', 'Operator', '01', '1111', 'YES', ''],
      ['USR002', 'Imran Pasha', 'Operator', '01', '2222', 'YES', ''],
      ['USR003', 'Kavitha Rao', 'Supervisor', '02', '3333', 'YES', ''],
      ['USR004', 'Anil Shetty', 'Manager', '03', '4444', 'YES', 'Production'],
      ['USR005', 'Vinay Bhat', 'Manager', '03', '5555', 'YES', 'Supply Chain']
    ]
  }
};

var BOOT_CONFIG = [
  ['Key', 'Value', 'What it is'],
  ['FTY_Code', 1, 'Factory digit printed on labels (digit 7)'],
  ['Pipe_Bundle_Qty', 6, 'Pipes in one bundle'],
  ['QR15_Prefix', 'T', 'First character of a QR-15 roll label'],
  ['QR15_Year', 2026, 'Year in a QR-15 roll label'],
  ['Next_QR15_Serial', 1, 'Next QR-15 serial'],
  ['Next_EVT_ID', 1, 'Next event number'],
  ['Next_MEM_ID', 1, 'Next pipe membership number'],
  ['Next_AUTH_ID', 1, 'Next approval request number'],
  ['Next_TRN_ID', 1, 'Next Transfer Note number'],
  ['Auth_Expiry_Hours', 24, 'Hours before an approval request expires']
];

var BOOT_TX = ['PIP_Identity', 'PIP_Membership', 'BUN_Package', 'BUN_Event', 'QR_Labels', 'AUTH_Requests', 'TRF_Header', 'TRF_Line'];

function bootstrapNewSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Run this from the Apps Script project bound to your sheet (Extensions > Apps Script).');
  if (typeof SHEET_ID !== 'undefined' && SHEET_ID !== ss.getId()) {
    throw new Error('Code.gs line "var SHEET_ID" must be your NEW sheet id: ' + ss.getId() + ' (currently ' + SHEET_ID + '). Edit it, save, run again.');
  }
  var made = [];

  Object.keys(BOOT_MASTERS).forEach(function (name) {
    var def = BOOT_MASTERS[name], sh = ss.getSheetByName(name);
    if (sh && sh.getLastRow() > 1) { made.push(name + ': already has data, left alone'); return; }
    if (!sh) sh = ss.insertSheet(name);
    sh.clear();
    var cols = def.head.length;
    def.textCols.forEach(function (c) { sh.getRange(1, c, Math.max(sh.getMaxRows(), 1), 1).setNumberFormat('@'); });
    sh.getRange(1, 1, 1, cols).setValues([def.head]).setFontWeight('bold');
    sh.getRange(2, 1, def.rows.length, cols).setValues(def.rows);
    sh.setFrozenRows(1);
    made.push(name + ': ' + def.rows.length + ' demo rows');
  });

  var cfg = ss.getSheetByName('CONFIG');
  if (!cfg) cfg = ss.insertSheet('CONFIG');
  if (cfg.getLastRow() < 2) {
    cfg.clear();
    cfg.getRange(1, 1, BOOT_CONFIG.length, 3).setValues(BOOT_CONFIG);
    cfg.getRange(1, 1, 1, 3).setFontWeight('bold');
    cfg.setFrozenRows(1);
    made.push('CONFIG: ' + (BOOT_CONFIG.length - 1) + ' settings');
  }

  BOOT_TX.forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) { sh = ss.insertSheet(name); made.push(name + ': created empty'); }
    var cols = COL[name];
    if (sh.getMaxColumns() < cols.length) sh.insertColumnsAfter(sh.getMaxColumns(), cols.length - sh.getMaxColumns());
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });

  var s1 = ss.getSheetByName('Sheet1');
  if (s1 && ss.getSheets().length > 1 && s1.getLastRow() === 0) ss.deleteSheet(s1);

  setup();   // formats, nightly trigger, counters
  Logger.log('Bootstrap done.\n' + made.join('\n'));
  return made.join('\n');
}

/** Testing helper: deletes every pipe, package, event, label, approval and transfer. Masters stay. */
function clearTransactions() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  BOOT_TX.forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getMaxColumns()).clearContent();
  });
  var cfg = ss.getSheetByName('CONFIG'), v = cfg.getDataRange().getValues();
  for (var i = v.length - 1; i >= 1; i--) {
    var k = String(v[i][0]);
    if (k.indexOf('SER|') === 0) cfg.deleteRow(i + 1);                       // daily serial counters
    else if (/^Next_(EVT|MEM|AUTH|TRN)_ID$/.test(k) || k === 'Next_QR15_Serial') cfg.getRange(i + 1, 2).setValue(1);
  }
  fixTextFormats_();
  Logger.log('All transactions cleared. Masters unchanged.');
}
