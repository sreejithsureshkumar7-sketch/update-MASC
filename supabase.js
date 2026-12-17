// ==========================================================
// SUPABASE MIRROR (secure, server-side) — Madha Attendance
// ----------------------------------------------------------
// Firebase is the PRIMARY backend and the ONLY read source.
// Supabase mirrors WRITES only, so the same data exists in
// both places.
//
// SECURITY (2026-12-17): this app holds NO Supabase key and
// never talks to Supabase directly. Mirror writes go to the
// teacher server's POST /mirror with the signed-in staff
// member's Firebase ID token; the server checks the staff
// role and writes to Supabase with a service key that exists
// only in Render's environment. Supabase itself is locked:
// outsiders can neither read nor write it.
//
// Writes are queued briefly and sent in batches, so saving a
// full class attendance (~300 rows) is one request, not 300.
// Fire-and-forget always: a mirror failure (server waking up,
// mirror not configured yet, no internet) can NEVER break a
// Firebase save — errors are console.warn only.
// ==========================================================

const MIRROR_URL = "https://student-attendance-server-9j9b.onrender.com/mirror";
const MIRROR_MAX_BATCH = 500;
let sbQueue = [];
let sbFlushTimer = null;

function sbEnabled(){ return true; }

async function sbFlush(){
  sbFlushTimer = null;
  if(sbQueue.length === 0) return;
  const ops = sbQueue.splice(0, MIRROR_MAX_BATCH);
  if(sbQueue.length > 0) sbSchedule();
  try{
    const user = (typeof auth !== "undefined" && auth && auth.currentUser)
      || (window.firebase && firebase.auth && firebase.auth().currentUser);
    if(!user) return; // signed out — nothing to mirror with
    const idToken = await user.getIdToken(); // SDK caches until expiry
    const res = await fetch(MIRROR_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idToken },
      body: JSON.stringify({ ops })
    });
    if(!res.ok) console.warn("[mirror] server answered HTTP", res.status, "(app unaffected)");
  }catch(e){ console.warn("[mirror] skipped:", e && e.message); }
}

function sbSchedule(){
  if(sbQueue.length >= 400){ sbFlush(); return; }
  if(!sbFlushTimer) sbFlushTimer = setTimeout(sbFlush, 1200);
}

// Firestore Timestamp / Date / ISO string -> ISO string (or undefined
// when the input is missing, so partial updates never blank created_at).
function sbToISO(v){
  if(v === undefined) return undefined;
  if(!v) return null;
  if(typeof v === "string") return v;
  if(v instanceof Date) return v.toISOString();
  if(typeof v.toDate === "function"){ try{ return v.toDate().toISOString(); }catch(e){ return null; } }
  if(typeof v === "object" && typeof v.seconds === "number") return new Date(v.seconds * 1000).toISOString();
  return null;
}

// Set row[key] = value, unless the value is undefined (a missing field
// in a partial update must not touch that column). null passes through.
function sbSet(row, key, value){
  if(value !== undefined) row[key] = value;
  return row;
}

// Drop undefined values from a row object (safety net for upsert).
function sbClean(row){
  const out = {};
  for(const [k, v] of Object.entries(row)) if(v !== undefined) out[k] = v;
  return out;
}

// Generic upsert: `row` must be the mapped Postgres columns (id is
// added here). Only the columns present in `row` are written, so a
// partial update such as { read: true } never blanks other columns.
// Fire-and-forget safe: never throws, never rejects.
function sbUpsert(table, id, row){
  if(!id) return;
  sbQueue.push({ table, op: "upsert", row: sbClean({ id, ...row }) });
  sbSchedule();
}

// Generic delete by id. Same never-throw behaviour as sbUpsert.
function sbDelete(table, id){
  if(!id) return;
  sbQueue.push({ table, op: "delete", id });
  sbSchedule();
}

// ----------------------------------------------------------
// Mappers: Firestore field names -> snake_case Postgres columns.
// Each mapper only sets keys whose source value is defined, so
// they are safe for both full records and partial updates.
// ----------------------------------------------------------

function sbStudent(s){
  const row = {};
  sbSet(row, "name", s.name);
  sbSet(row, "roll", s.roll == null ? undefined : String(s.roll));
  sbSet(row, "reg_no", s.regNo);
  sbSet(row, "department", s.department);
  sbSet(row, "year", s.year);
  sbSet(row, "section", s.section);
  sbSet(row, "phone", s.phone);
  sbSet(row, "parent_phone", s.parentPhone);
  sbSet(row, "dob", s.dob);
  sbSet(row, "created_at", sbToISO(s.createdAt));
  return row;
}

function sbAttendance(a){
  const row = {};
  sbSet(row, "student_id", a.studentId);
  sbSet(row, "student_name", a.studentName || a.name);
  sbSet(row, "roll", a.roll == null ? undefined : String(a.roll));
  sbSet(row, "reg_no", a.regNo);
  sbSet(row, "department", a.department);
  sbSet(row, "year", a.year);
  sbSet(row, "section", a.section);
  sbSet(row, "subject", a.subject);
  sbSet(row, "date", a.date);
  sbSet(row, "period", a.period);
  sbSet(row, "status", a.status);
  sbSet(row, "marked_by", a.markedBy);
  sbSet(row, "created_at", sbToISO(a.createdAt));
  return row;
}

function sbSubject(s){
  const row = {};
  sbSet(row, "name", s.name);
  sbSet(row, "department", s.department);
  sbSet(row, "year", s.year);
  sbSet(row, "semester", s.semester);
  sbSet(row, "created_at", sbToISO(s.createdAt));
  return row;
}

function sbTimetable(t){
  const row = {};
  sbSet(row, "staff_username", t.staffUsername);
  sbSet(row, "day_of_week", t.dayOfWeek);
  sbSet(row, "period", t.period);
  sbSet(row, "subject", t.subject);
  sbSet(row, "department", t.department);
  sbSet(row, "year", t.year);
  sbSet(row, "section", t.section);
  sbSet(row, "created_at", sbToISO(t.createdAt));
  return row;
}

function sbUser(u){
  const row = {};
  sbSet(row, "username", u.username);
  // password is NEVER mirrored (Firebase Auth holds it, hashed)
  sbSet(row, "role", u.role);
  sbSet(row, "department", u.department);
  sbSet(row, "year", u.year);
  sbSet(row, "section", u.section);
  sbSet(row, "created_at", sbToISO(u.createdAt));
  return row;
}

// Staff leave (Firestore collection "leaveRequests" -> table "leave_requests").
// Madha writes a single `date`; the student-app shape has fromDate/toDate,
// so both are accepted and fall back to `date`.
function sbLeaveRequest(l){
  const row = {};
  sbSet(row, "staff_username", l.staffUsername);
  sbSet(row, "staff_name", l.staffName);
  sbSet(row, "from_date", l.fromDate || l.date);
  sbSet(row, "to_date", l.toDate || l.date);
  sbSet(row, "reason", l.reason);
  sbSet(row, "status", l.status);
  sbSet(row, "decided_by", l.decidedBy);
  sbSet(row, "decided_at", sbToISO(l.decidedAt));
  sbSet(row, "created_at", sbToISO(l.createdAt));
  return row;
}

// Student leave (Firestore "studentLeaveRequests" -> "student_leave_requests").
function sbStudentLeave(l){
  const row = {};
  sbSet(row, "student_id", l.studentId);
  sbSet(row, "student_name", l.studentName);
  sbSet(row, "roll", l.roll == null ? undefined : String(l.roll));
  sbSet(row, "department", l.department);
  sbSet(row, "year", l.year);
  sbSet(row, "section", l.section);
  sbSet(row, "date", l.date);
  sbSet(row, "from_date", l.fromDate || l.date);
  sbSet(row, "to_date", l.toDate || l.date);
  sbSet(row, "reason", l.reason);
  sbSet(row, "status", l.status);
  sbSet(row, "decided_by", l.decidedBy);
  sbSet(row, "decided_at", sbToISO(l.decidedAt));
  sbSet(row, "submitted_by", l.submittedBy);
  sbSet(row, "created_at", sbToISO(l.createdAt));
  return row;
}

function sbNotification(n){
  const row = {};
  sbSet(row, "to_username", n.toUsername);
  sbSet(row, "type", n.type);
  sbSet(row, "title", n.title);
  sbSet(row, "message", n.message);
  sbSet(row, "related_id", n.relatedId);
  sbSet(row, "read", n.read);
  sbSet(row, "created_at", sbToISO(n.createdAt));
  return row;
}

// ----------------------------------------------------------
// Convenience wrappers: mirror one Firestore doc (by its id)
// into the matching Supabase table. Call WITHOUT await —
// fire-and-forget by design.
// ----------------------------------------------------------

function sbUpsertStudent(id, s){ return sbUpsert("students", id, sbStudent(s)); }
function sbUpsertAttendance(id, a){ return sbUpsert("attendance", id, sbAttendance(a)); }
function sbUpsertSubject(id, s){ return sbUpsert("subjects", id, sbSubject(s)); }
function sbUpsertTimetable(id, t){ return sbUpsert("timetable", id, sbTimetable(t)); }
function sbUpsertUser(id, u){ return sbUpsert("users", id, sbUser(u)); }
function sbUpsertLeaveRequest(id, l){ return sbUpsert("leave_requests", id, sbLeaveRequest(l)); }
function sbUpsertStudentLeave(id, l){ return sbUpsert("student_leave_requests", id, sbStudentLeave(l)); }
function sbUpsertNotification(id, n){ return sbUpsert("notifications", id, sbNotification(n)); }
