/**
 * Google Apps Script untuk Undangan & Admin Check-In Sofia Juanita & Fahmi Andriansyah
 * Tempelkan kode ini ke Extensions -> Apps Script di Google Spreadsheet Anda,
 * lalu Deploy -> Manage Deployments -> Edit -> New version -> Deploy
 * (Execute as: Me, Who has access: Anyone).
 *
 * Sheet yang digunakan:
 * 1. "user"     : Username | Password
 * 2. "undangan" : Nama | Kode_QR | Status | Waktu_CheckIn
 * 3. "Wishes"   : Timestamp | Nama | Status | Ucapan
 * 4. "RSVP"     : Timestamp | Nama | Jumlah | Domisili
 */

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var p = (e && e.parameter) ? e.parameter : {};
  var action = p.action ? String(p.action) : 'wishes';

  if (action === 'login') {
    var uname = String(p.username || '').trim();
    var upass = String(p.password || '').trim();
    if (!uname || !upass) {
      return jsonResponse({ ok: false, message: 'Username dan password wajib diisi.' });
    }
    var userSheet = ss.getSheetByName('user');
    if (!userSheet) {
      return jsonResponse({ ok: false, message: 'Sheet "user" belum dibuat di Spreadsheet.' });
    }
    var uRows = userSheet.getDataRange().getValues();
    for (var u = 1; u < uRows.length; u++) {
      var rowUser = String(uRows[u][0] || '').trim();
      var rowPass = String(uRows[u][1] || '').trim();
      if (rowUser === uname && rowPass === upass) {
        return jsonResponse({ ok: true, username: rowUser });
      }
    }
    return jsonResponse({ ok: false, message: 'Username atau password salah.' });
  }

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
        code: String(rows[i][1] || '').trim(),
        status: String(rows[i][2] || '').trim(),
        checkedInAt: String(rows[i][3] || '').trim()
      });
    }
    return jsonResponse(guests);
  }

  if (action === 'addGuest') {
    var newName = String(p.name || '').trim();
    if (!newName) {
      return jsonResponse({ ok: false, message: 'Nama tamu tidak boleh kosong.' });
    }
    var lockAdd = LockService.getScriptLock();
    lockAdd.waitLock(10000);
    try {
      var sheet = ss.getSheetByName('undangan');
      if (!sheet) {
        sheet = ss.insertSheet('undangan');
        sheet.appendRow(['Nama', 'Kode_QR', 'Status', 'Waktu_CheckIn']);
      }
      var existing = sheet.getDataRange().getValues();
      var normNew = newName.toLowerCase().replace(/\s+/g, ' ');
      for (var r = 1; r < existing.length; r++) {
        var rowName = String(existing[r][0] || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (rowName === normNew) {
          return jsonResponse({
            ok: false,
            message: 'Tamu "' + newName + '" sudah ada di daftar undangan.'
          });
        }
      }
      var qrCode = generateUniqueCode(existing);
      sheet.appendRow([newName, qrCode, '', '']);
      return jsonResponse({
        ok: true,
        guest: { name: newName, code: qrCode, status: '', checkedInAt: '' }
      });
    } finally {
      lockAdd.releaseLock();
    }
  }

  if (action === 'deleteGuest') {
    var delCode = String(p.code || '').trim().toLowerCase();
    var delName = String(p.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!delCode && !delName) {
      return jsonResponse({ ok: false, message: 'Parameter tamu tidak valid.' });
    }
    var lockDel = LockService.getScriptLock();
    lockDel.waitLock(10000);
    try {
      var delSheet = ss.getSheetByName('undangan');
      if (!delSheet) {
        return jsonResponse({ ok: false, message: 'Sheet "undangan" tidak ditemukan.' });
      }
      var delRows = delSheet.getDataRange().getValues();
      for (var d = 1; d < delRows.length; d++) {
        var rDelName = String(delRows[d][0] || '').trim().toLowerCase().replace(/\s+/g, ' ');
        var rDelCode = String(delRows[d][1] || '').trim().toLowerCase();
        var matchCode = delCode && rDelCode === delCode;
        var matchName = !delCode && delName && rDelName === delName;
        if (matchCode || matchName) {
          var removedName = String(delRows[d][0] || '').trim();
          delSheet.deleteRow(d + 1);
          return jsonResponse({ ok: true, name: removedName });
        }
      }
      return jsonResponse({ ok: false, message: 'Data tamu tidak ditemukan.' });
    } finally {
      lockDel.releaseLock();
    }
  }

  if (action === 'checkin') {
    var targetCode = String(p.code || '').trim();
    var targetName = String(p.name || '').trim();
    if (!targetCode && !targetName) {
      return jsonResponse({
        ok: false,
        reason: 'empty',
        message: 'QR Code atau nama tamu tidak valid.'
      });
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var gSheet = ss.getSheetByName('undangan');
      if (!gSheet) {
        return jsonResponse({
          ok: false,
          reason: 'sheet_missing',
          message: 'Sheet "undangan" belum dibuat di Spreadsheet.'
        });
      }

      var data = gSheet.getDataRange().getValues();
      var normCode = targetCode.toLowerCase();
      var normName = targetName.toLowerCase().replace(/\s+/g, ' ');

      for (var idx = 1; idx < data.length; idx++) {
        var rName = String(data[idx][0] || '').trim();
        var rCode = String(data[idx][1] || '').trim();
        var matchByCode = normCode && rCode.toLowerCase() === normCode;
        var matchByName = !normCode && normName && rName.toLowerCase().replace(/\s+/g, ' ') === normName;

        if (matchByCode || matchByName) {
          var currentStatus = String(data[idx][2] || '').trim().toLowerCase();
          if (currentStatus === 'scanned') {
            return jsonResponse({
              ok: false,
              reason: 'already_scanned',
              name: rName,
              code: rCode,
              message: 'Tamu atas nama "' + rName + '" sudah check in sebelumnya.'
            });
          }

          var nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
          gSheet.getRange(idx + 1, 3).setValue('scanned');
          gSheet.getRange(idx + 1, 4).setValue(nowStr);
          return jsonResponse({
            ok: true,
            status: 'confirmed',
            name: rName,
            code: rCode,
            checkedInAt: nowStr,
            message: 'Confirmed! Tamu "' + rName + '" terdaftar dan berhasil check-in.'
          });
        }
      }

      return jsonResponse({
        ok: false,
        reason: 'not_found',
        message: 'Check-in ditolak. QR Code tidak terdaftar di daftar undangan.'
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

function generateUniqueCode(existingRows) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var used = {};
  for (var i = 1; i < existingRows.length; i++) {
    used[String(existingRows[i][1] || '').trim()] = true;
  }
  var code = '';
  do {
    code = 'SF27-';
    for (var k = 0; k < 6; k++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } while (used[code]);
  return code;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
