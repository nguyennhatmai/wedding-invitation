// Google Apps Script bound to the RSVP spreadsheet. Receives the invitation's RSVP form
// and appends one row per response. Same validation as the old Cloudflare Worker.
const SHEET_NAME = 'RSVPs';
const HEADERS = ['Created at', 'Name', 'Attendance', 'Guests', 'Side', 'Audience', 'ID'];

function doPost(e) {
  try {
    const raw = e && e.postData ? e.postData.contents : '';
    if (raw.length > 4096) return reply({ error: 'Request too large' });
    let data;
    try { data = JSON.parse(raw); } catch (err) { return reply({ error: 'Invalid JSON' }); }
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.website) return reply({ error: 'Invalid response' });

    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const guests = data.guests;
    if (!name || name.length > 120 || ['yes', 'no'].indexOf(data.attendance) < 0 ||
        !Number.isInteger(guests) || guests < 0 || guests > 10 || !/^[-a-f0-9]{36}$/i.test(data.id || '')) {
      return reply({ error: 'Please check your response' });
    }
    if (data.attendance === 'yes' && guests < 1) return reply({ error: 'Please select your party size' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getSheet();
      // Skip duplicates (same id = the same submission retried).
      const last = sheet.getLastRow();
      if (last > 1) {
        const ids = sheet.getRange(2, HEADERS.length, last - 1, 1).getValues().flat();
        if (ids.indexOf(data.id) >= 0) return reply({ ok: true });
      }
      sheet.appendRow([
        new Date(),
        // Prefix formula-looking names so the sheet never evaluates guest input.
        /^[=+\-@]/.test(name) ? "'" + name : name,
        data.attendance,
        data.attendance === 'yes' ? guests : 0,
        data.side === 'g' ? 'Groom (nhà trai)' : 'Bride (nhà gái)',
        data.audience === 'p' ? 'Parents' : 'Friends',
        data.id,
      ]);
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ error: 'Unable to save your response. Please try again.' });
  }
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
