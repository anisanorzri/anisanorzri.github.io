/**
 * On Paper: job-hunt answers → this Google Sheet.
 * Paste into the Sheet's Extensions → Apps Script, then Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone). Copy the web app URL into SHEET_URL in onpaper/index.html.
 */
const PAINS = ['I never hear back', 'I do not know what I want', 'I cannot find roles that fit', 'My CV undersells me',
  'Interviews trip me up', 'I do not know the right people', 'Staying motivated', 'Something else'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName('answers');
    if (!sheet) {
      sheet = ss.insertSheet('answers');
      sheet.appendRow(['when', 'worst part', 'in their words', 'where they are at', 'source', 'id']);
      sheet.setFrozenRows(1);
      // Counts that keep themselves up to date.
      const sum = ss.insertSheet('summary');
      sum.getRange('A1').setFormula('=QUERY(answers!A:F,"select B, count(B) where B is not null group by B order by count(B) desc label count(B) \'people\'",1)');
      sum.getRange('D1').setFormula('=QUERY(answers!A:F,"select B, count(B) where B is not null group by B pivot D",1)');
    }
    const p = e.parameter || {};
    const id = String(p.id || '').slice(0, 40);
    if (PAINS.indexOf(p.pain) === -1 || !/^[a-z0-9]{8,40}$/.test(id)) return ContentService.createTextOutput('invalid');
    // A phone that lost signal may send the same answer twice.
    const last = sheet.getLastRow();
    if (last > 1 && sheet.getRange(2, 6, last - 1, 1).getValues().flat().indexOf(id) !== -1) return ContentService.createTextOutput('exists');
    sheet.appendRow([new Date(), p.pain, safe(p.story, 600), safe(p.stage, 40), safe(p.source, 40), id]);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// Stops typed text from running as a spreadsheet formula.
function safe(v, max) {
  const s = String(v || '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
