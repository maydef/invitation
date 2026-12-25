/**
 * Google Apps Script untuk Undangan Sofia Juanita & Fahmi Andriansyah
 * Tempelkan kode ini ke Extensions -> Apps Script di Google Spreadsheet Anda,
 * lalu Deploy -> Manage Deployments -> Edit -> New version -> Deploy
 * (Execute as: Me, Who has access: Anyone).
 *
 * Sheet yang digunakan:
 * 1. "undangan" : Nama | Status
 * 2. "Wishes"   : Timestamp | Nama | Status | Ucapan
 * 3. "RSVP"     : Timestamp | Nama | Jumlah | Domisili
 */

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'wishes';

  if (action === 'guests') {
    var guestSheet = ss.getSheetByName('undangan');
    if (!guestSheet) return jsonResponse([]);
    var rows = guestSheet.getDataRange().getValues();
    var guests = [];
    for (var i = 1; i < rows.length; i++) {
      var name = String(rows[i][0] || '').trim();
      if (!name) continue;
      guests.push({
        name: name,
        status: String(rows[i][1] || '').trim()
      });
    }
    return jsonResponse(guests);
  }

  if (action === 'checkin') {
    var targetName = String((e && e.parameter && e.parameter.name) || '').trim();
    if (!targetName) {
      return jsonResponse({
        ok: false,
        reason: 'empty_name',
        message: 'Nama tamu wajib diisi.'
      });
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var sheet = ss.getSheetByName('undangan');
      if (!sheet) {
        return jsonResponse({
          ok: false,
          reason: 'sheet_missing',
          message: 'Sheet "undangan" belum dibuat di Spreadsheet.'
        });
      }

      var data = sheet.getDataRange().getValues();
      var normTarget = targetName.toLowerCase().replace(/\s+/g, ' ');

      for (var r = 1; r < data.length; r++) {
        var rowName = String(data[r][0] || '').trim();
        var normRow = rowName.toLowerCase().replace(/\s+/g, ' ');
        if (normRow && normRow === normTarget) {
          var currentStatus = String(data[r][1] || '').trim().toLowerCase();
          if (currentStatus === 'scanned') {
            return jsonResponse({
              ok: false,
              reason: 'already_scanned',
              name: rowName,
              message: 'Anda sudah check in.'
            });
          }

          sheet.getRange(r + 1, 2).setValue('scanned');
          return jsonResponse({
            ok: true,
            status: 'confirmed',
            name: rowName,
            message: 'Confirmed! Selamat datang, ' + rowName + '.'
          });
        }
      }

      return jsonResponse({
        ok: false,
        reason: 'not_found',
        name: targetName,
        message: 'Check-in ditolak. Nama "' + targetName + '" tidak terdaftar di daftar undangan.'
      });
    } finally {
      lock.releaseLock();
    }
  }

  // Default: ambil daftar ucapan ("Wishes")
  var wishSheet = ss.getSheetByName('Wishes');
  if (!wishSheet) return jsonResponse([]);
  var wishRows = wishSheet.getDataRange().getValues();
  var wishes = [];
  for (var j = wishRows.length - 1; j >= 1; j--) {
    wishes.push({
      name: String(wishRows[j][1] || ''),
      status: String(wishRows[j][2] || ''),
      message: String(wishRows[j][3] || '')
    });
  }
  return jsonResponse(wishes);
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var data = JSON.parse(e.postData.contents);
  var now = new Date();

  if (data.type === 'rsvp') {
    var rsvpSheet = ss.getSheetByName('RSVP') || ss.insertSheet('RSVP');
    if (rsvpSheet.getLastRow() === 0) {
      rsvpSheet.appendRow(['Timestamp', 'Nama', 'Jumlah', 'Domisili']);
    }
    rsvpSheet.appendRow([now, data.name || '', data.count || '', data.city || '']);
    return jsonResponse({ ok: true, type: 'rsvp' });
  }

  // Default: simpan ucapan ("Wishes")
  var wishSheet = ss.getSheetByName('Wishes') || ss.insertSheet('Wishes');
  if (wishSheet.getLastRow() === 0) {
    wishSheet.appendRow(['Timestamp', 'Nama', 'Status', 'Ucapan']);
  }
  wishSheet.appendRow([now, data.name || '', data.status || '', data.message || '']);
  return jsonResponse({ ok: true, type: 'wish' });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
