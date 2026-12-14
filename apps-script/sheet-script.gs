// 識聽唔識寫？ — receives answers and recordings from the website.
// Answers → "responses" tab. Recordings → Drive folder "teng1dou2 recordings" + "recordings" tab.
// After pasting a new version: Deploy → Manage deployments → ✏️ edit → Version: New version → Deploy
// (keeps the same URL). The first time, Google asks for Drive permission too; allow it.
// If something fails, the reason is written to an "errors" tab in this Sheet.

const SHEET_NAME = "responses";
const HEADERS = ["time", "session", "interface", "cantonese_level", "step", "item", "answer"];
const REC_SHEET = "recordings";
const REC_HEADERS = ["time", "upload_id", "contributor", "group", "origin", "consent_public", "consent_research", "word", "file", "file_url"];
const REC_FOLDER = "teng1dou2 recordings";
const MAX_AUDIO_BYTES = 2 * 1024 * 1024; // 2 MB is far more than a 6-second clip needs

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === "audio") return saveAudio_(d);
    getSheet_(SHEET_NAME, HEADERS).appendRow([
      new Date(),
      clean_(d.session, 20),
      clean_(d.lang, 10), // "zh-Hans" is 7 characters; 5 cut it to "zh-Ha"
      clean_(d.level, 12),
      clean_(d.step, 20),
      clean_(d.item, 30),
      clean_(d.answer, d.step === "thoughts" ? 1000 : 200)
    ]);
    return text_("ok");
  } catch (err) {
    logError_(err, e);
    return text_("error");
  } finally {
    lock.releaseLock();
  }
}

function saveAudio_(d) {
  const bytes = Utilities.base64Decode(String(d.data || ""));
  if (!bytes.length || bytes.length > MAX_AUDIO_BYTES) return text_("error");
  const ext = ["webm", "m4a", "ogg"].indexOf(d.ext) >= 0 ? d.ext : "webm";
  const mime = String(d.mime || "audio/webm").split(";")[0];
  const word = clean_(d.word, 30).replace(/[^a-z0-9]/gi, "");
  const who = clean_(d.contributor, 10).replace(/[^A-Z0-9]/gi, "");
  const stamp = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyyMMdd-HHmmss");
  const name = word + "__" + who + "__" + stamp + "." + ext;
  const file = getFolder_().createFile(Utilities.newBlob(bytes, mime, name));
  getSheet_(REC_SHEET, REC_HEADERS).appendRow([
    new Date(),
    clean_(d.uploadId, 60),
    who,
    clean_(d.group, 10),
    clean_(d.origin, 40),
    d.consentPublic === true ? "yes" : "no",
    d.consentResearch === true ? "yes" : "no",
    word,
    name,
    file.getUrl()
  ]);
  return text_("ok");
}

// GET: ?check=<uploadId> tells the record page whether a recording arrived.
// Plain visit just confirms the script is live.
function doGet(e) {
  const id = e && e.parameter && e.parameter.check;
  if (!id) return text_("teng1dou2 receiver is running");
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REC_SHEET);
  let saved = false;
  if (sheet && sheet.getLastRow() > 1) {
    const ids = sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues();
    saved = ids.some(r => r[0] === id);
  }
  return ContentService.createTextOutput(JSON.stringify({ saved: saved }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Run this once from the editor (select "authorizeDrive" at the top, click Run) to grant Drive access.
// It creates the recordings folder and logs its link.
function authorizeDrive() {
  const f = getFolder_();
  Logger.log("Drive OK: " + f.getUrl());
}

function getFolder_() {
  const it = DriveApp.getFoldersByName(REC_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(REC_FOLDER);
}

function text_(s) { return ContentService.createTextOutput(s); }

// Any failure is written to an "errors" tab, so problems are visible instead of silent.
function logError_(err, e) {
  try {
    let kind = "";
    try { kind = JSON.parse(e.postData.contents).type || "answer"; } catch (x) { kind = "unreadable"; }
    const size = e && e.postData ? e.postData.length : 0;
    getSheet_("errors", ["time", "kind", "request_bytes", "error", "stack"]).appendRow([
      new Date(), kind, size, String(err && err.message || err), String(err && err.stack || "").slice(0, 500)
    ]);
  } catch (x) {
    console.error(err);
  }
}

// Trim length, and stop visitor text from being read as a spreadsheet formula.
function clean_(v, max) {
  let s = String(v == null ? "" : v).slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
