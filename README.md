# Madha Attendance App

A web app (Progressive Web App) for a college to manage student details,
take subject-wise attendance, view reports, notify parents, manage
timetables, and handle staff leave requests. Data is stored in Firebase
Firestore and Firebase Storage.

## What this app does

- Keeps a list of students with name, roll number, register number,
  department, year, section, gender, date of birth, phone, parent phone,
  email, address and photo.
- Takes attendance per subject, department, year and period (Period 1–5).
- Shows daily, weekly and monthly attendance on a dashboard with charts.
- Generates reports with present / absent counts and percentages, and
  lets you download them as CSV or print / save as PDF.
- Notifies parents by SMS or WhatsApp when a student is absent.
- Manages a weekly timetable, including uploading a timetable PDF.
- Handles staff leave requests with a substitute teacher for every class,
  and Accept / Reject decisions by HOD / Admin.
- Sends class reminders to staff 5 minutes before a class starts.
- Moves III Year students to "Passed Out" (Alumni) automatically every
  year on 1 June.

## Who can use it

Login with a role, username and password.

| Role | Can do |
| --- | --- |
| Admin | Everything: dashboard, students, attendance, reports, notifications, timetable, alumni, subjects, leave, Firebase check, manage users |
| HOD | Dashboard, students, attendance, reports, notifications, timetable, alumni, subjects, leave, Firebase check. Can edit students and decide leave requests |
| Staff | Attendance, timetable and leave only. Gets class notifications |
| CR | Students list and student leave only |
| Class Incharge | Students list, notifications and student leave only — sees only their own class's student leave requests, and can Accept / Reject them |

Staff, CR and HOD logins are created by an Admin in **Manage Users**.
Staff / CR / HOD logins are remembered on the same device after the first
successful login, so the fields auto-fill next time. Admin must type the
username and password every time.

## How to take attendance

1. Log in as Staff, Admin or HOD.
2. Open **Attendance**.
3. Pick the date, semester, subject, department and year.
4. Tick Period 1–5. A period that is already marked for that date,
   department, year and subject is locked and shown as "✅ Marked", so it
   cannot be marked twice.
5. Tap **Load Students**.
6. For every student, tap **✅ Present** (green) or **❌ Absent** (red).
   Present is selected by default.
7. Tap **Save Attendance**.

Notes:

- One attendance record is one period, which counts as one hour.
- The attendance day resets at **6:00 AM**, not midnight, so late-night
  entries do not fall on the wrong day.
- Each student record stores who marked it (`markedBy`) and when.

## Reports

Open **Reports**, filter by department, year, subject and period, then:

- **Download Excel CSV** — saves `attendance-report.csv`.
- **Print / Save PDF** — uses the browser / system print dialog.

The dashboard also shows total students, today's present / absent hours,
today's percentage, weekly / monthly charts, boys / girls charts and a
per-department chart.

## Students and parents

- **Students**: add a student with photo, search by name or roll number,
  filter by department and year. Admin / HOD can edit a student.
- **Parent SMS & WhatsApp**: in the students list, tap **SMS** to open an
  SMS to the parent's phone, or **WhatsApp** to open WhatsApp for that
  parent. The message includes the student's name.
- **Passed Out (Alumni)**: III Year students are moved here automatically
  on 1 June each year. Admin / HOD can also run the promotion manually
  from **Firebase Check**.

## Timetable and class notifications

- Add a timetable entry by day, period, department, year, section and
  subject, or upload a timetable PDF (exported as PDF from Excel / Word —
  scanned photos do not work). The app detects the periods from the PDF
  and asks you to confirm before saving.
- Staff get a **"Go to Class"** notification **5 minutes before** a class
  starts, with the subject, period, department and year. Tapping it in
  the app opens the Attendance page with that class already filled in.

## Leave requests

Leave is split into two separate options: **Staff Leave** and
**Student Leave**.

### Staff Leave

1. Open **Staff Leave**, pick a date and write a reason.
2. If you have classes that day, pick a substitute staff member for
   every period. You can also type another person's name under "Others".
3. Tick **Exam Day** if it is an exam day — then no substitute is needed.
4. Tap **Submit Leave Request**. The request starts as **Pending**.
5. HOD / Admin see all staff leave requests and tap **✅ Accept** or
   **❌ Reject**. The staff member who applied is notified of the decision.
6. **My Staff Leave Requests** shows your own requests with their status:
   Pending, Accepted or Rejected.

### Student Leave

1. Open **Student Leave**, select the student, pick a date and write a
   reason, then tap **Submit Student Leave Request**.
2. The request goes to that class's Class Incharge and to the HOD, who
   are notified in the app. Students can also apply directly from the
   separate **Student-Attendance-Check** app — it writes to the same
   Firestore `studentLeaveRequests` collection, so those requests appear
   here too and can be Accepted / Rejected here. A From–To range in
   that app becomes one request per day, and the student sees the
   Accept / Reject status back in their own app.
3. The Class Incharge sees **only their own class's** student leave
   requests. Admin / HOD see all of them. Staff / CR see only the
   requests they submitted themselves.
4. The Class Incharge / HOD / Admin tap **✅ Accept** or **❌ Reject**.
   The person who submitted the request is notified of the decision.

### Class Incharge

A Class Incharge is created by an Admin in **Manage Users**: pick the
**Class Incharge** role, give a username and password, and select the
department, year and section they are in charge of. They log in with
that username and password, choosing **Class Incharge** on the login
page, and then see only their class's student leave requests.

## Notifications

Open **Notifications** to see your notifications, and tap
**Mark All as Read** to clear them.

| Notification | Who gets it | When |
| --- | --- | --- |
| Go to Class | The staff member | 5 minutes before the class |
| New leave request | HOD / Admin | When a staff member applies for leave |
| Substitute class | The substitute staff member | When they are picked to cover a class |
| Leave Accepted / Rejected | The staff member who applied | When HOD / Admin decides |

In the Android app, class notifications are scheduled on the phone, so
they arrive even if the app is closed. Leave notifications are checked
every 15 minutes in the background, so they can arrive up to 15 minutes
late. For that to work, log in at least once, allow notifications, and
keep the app's battery setting on Unrestricted.

## Subjects and settings

- **Subjects**: Admin / HOD add subjects by department, year and
  semester (Odd / Even). Special periods such as PT or Library can be
  marked as a special period. Only subjects added here appear in the
  Attendance subject list.
- **Firebase Check**: set the current semester (Odd / Even), run the
  academic-year promotion manually, and refresh / check the data stored
  in Firebase.

## How to run it (web / PWA)

This is a plain HTML / CSS / JavaScript app with no build step.

1. Serve the folder with any static web server, or open `index.html`
   in a browser. Internet is required: the app loads Chart.js, Firebase
   and PDF.js from CDNs, and all data lives in Firebase.
2. The app is a PWA: on a phone browser, use **Install App** on the
   login page to install it on the home screen. It works offline for the
   app shell, but attendance and Firebase features need internet.

## Android app (APK)

The Android app is a WebView wrapper around this same web app.

- Package: `com.madha.attendance`
- Latest version: **1.9** (versionCode 10)
- Minimum Android: 10 (API 29), target Android 14 (API 34)

Install the APK on an Android phone, allow installation from unknown
sources when asked, allow notifications, and log in with the same
username and password as on the web. The APK is signed with a
self-signed key — keep that signing key safe, because Android only
accepts updates signed with the same key.

In the APK, CSV downloads save to the Downloads folder, Print opens the
system print dialog, and SMS / WhatsApp links open outside the app.

## Tech and data

- Frontend: HTML, CSS, JavaScript (no framework, no build step)
- Charts: Chart.js, PDF reading: PDF.js
- Backend: Firebase Firestore and Firebase Storage
- PWA: `manifest.json` + `service-worker.js`

Firestore collections used:

| Collection | What it holds |
| --- | --- |
| `students` | Student details and photo URLs |
| `attendance` | One document per student per period |
| `timetable` | Weekly timetable entries per staff member |
| `subjects` | Subject master list |
| `users` | Staff / CR / HOD logins |
| `leaveRequests` | Staff leave requests, substitutes, status and decision |
| `studentLeaveRequests` | Student leave requests, student + class, status and decision |
| `notifications` | Notifications addressed to one user |
| `notification_log` | Log of class notifications that were sent |

Firebase settings live in `firebase.js`. Keep your Firebase project
rules and logins private, and do not share staff or admin passwords.

## Project files

| File | What it is |
| --- | --- |
| `index.html` | All pages: login, dashboard, students, attendance, reports, notifications, timetable, alumni, subjects, leave, users, settings |
| `app.js` | All app logic: login, attendance, reports, leave, timetable, notifications |
| `firebase.js` | Firebase configuration and Firestore / Storage setup |
| `style.css` | Styling, including Present / Absent buttons and status badges |
| `manifest.json` | PWA name, icons, colours and screenshots |
| `service-worker.js` | Offline caching for the app shell |
| `offline.html` | Page shown when there is no internet |
| `icon-192.png`, `icon-512.png` | App icons |
| `screenshot-mobile.png`, `screenshot-wide.png` | PWA screenshots |

## Version history

- **v1.0** — Android APK: WebView wrapper for the web app, with CSV
  download, print and SMS / WhatsApp support.
- **v1.1** — Present / Absent tap buttons instead of a dropdown; leave
  requests with Pending / Accepted / Rejected status and Accept / Reject
  for HOD / Admin; Notifications inbox.
- **v1.2** — Notifications work even when the app is closed: class
  alarms are scheduled on the phone, and leave notifications are
  checked every 15 minutes in the background.
- **v1.3** — New indigo / violet UI design; Date of Birth on student
  details; Student Leave as a separate option from Staff Leave, with
  Accept / Reject; new Class Incharge role who sees and decides only
  their own class's student leave requests.
- **v1.4** — Connected to the Student-Attendance-Check app: student
  leave applied there appears in Student Leave here (multi-day ranges
  shown as From → To), and the decision is visible back in the
  student app.
- **v1.5** — Mobile-first responsive UI: on phones the menu becomes a
  bottom navigation bar with big icons and large tap targets, the
  top bar stays visible, and attendance buttons are full-width; on
  PC the menu is a left sidebar as before. The current page is
  highlighted in the menu.
- **v1.6** — Phone numbers default to India's country code **+91**:
  the Student Phone and Parent Phone fields start with +91, and a
  plain 10-digit number is saved as +919876543210. SMS and WhatsApp
  to parents work with the +91 numbers.
- **v1.7** — Proper reports: the Reports page shows a title, generated
  date, applied filters and totals, with From / To date filters, and
  warns when no attendance records exist. Downloads are proper
  documents — Excel CSV with title rows, a Word (.doc) report, and
  Print / Save PDF now prints only the clean report (no menu, filters
  or buttons).
- **v1.8** — The Attendance list shows each student's **Register
  Number** next to their name (e.g. `Ayyanar D (222509250)`) instead
  of the roll number. If a student has no register number saved, the
  roll number is shown instead. Attendance records also save the
  register number now.
- **v1.9** — The Reports table and its downloads (Excel CSV, Word
  .doc, Print / Save PDF) now show the **Register Number** column
  instead of Roll Number. Students without a saved register number
  show their roll number there.
- **v1.10** — Release signing fix: the APK is now built as a proper
  release with full v1 + v2 + v3 signatures under the same key, so
  Play Protect sees a correctly signed release build. No app
  changes in this version.
- **v1.11** — Bug fixes from the Dec 3 test: "Go to Class" from a
  class alert now works (subject list loads first, PT/Library
  periods match); changing Dept / Year / Subject / Date clears the
  loaded attendance rows and Save refuses stale rows, so attendance
  can no longer be saved under the wrong class; Students-page
  filters no longer hide students in Attendance / Student Leave;
  student leave requests now also notify the Admin (so they are
  never lost when no HOD / Incharge exists yet); leave decisions no
  longer create orphan notifications for student-app applicants;
  PDF timetable re-upload replaces the old timetable instead of
  duplicating it (and manual entries block same day + period
  duplicates); Staff and CR can now open the Notifications page;
  Dashboard charts no longer crash the page when offline; one bad
  timetable entry no longer kills all class alarms; SMS / WhatsApp
  buttons work for names with an apostrophe; only Admin / HOD can
  create or delete logins; report downloads work even when the
  report has 0 students. Student app: "Today's timetable" now shows
  only today's classes, "Period Period 1" is fixed, and its
  notification bridge matches the Madha APK.
- **v1.12** — Supabase added alongside Firebase: Firebase stays the
  primary database and the only read source, but every save (students,
  attendance, subjects, timetable, users, staff leave, student leave,
  notifications, and their deletes) is now also mirrored to Supabase
  tables, so the data exists in both places. If Supabase is
  unreachable the Firebase save still succeeds. Supabase project:
  ixmwgztcfcqrwobvshvn.
- **v1.13** — Firestore read fix so the free-tier quota never runs
  out: student login now queries by Register Number (1 read instead
  of all 282 students); the student dashboard loads attendance,
  leaves and timetable with targeted queries; the Render server polls
  every 15 minutes and skips the students fetch when no new
  attendance exists; the Madha app caches the students and subjects
  lists for 5 minutes instead of re-fetching them on every page.
- **v1.14** — Student Leave page: Department + Year dropdowns were
  added. Until the teacher picks both, the student list stays empty;
  after picking, only that class's students (and, below, only that
  class's leave requests) show — no extra data from other
  departments. Class Incharge logins get their own class
  pre-selected.
- **v1.15** — Buttons are now gradient pills (Option B, picked by
  Sree): indigo → violet gradient, fully round shape, soft shadow.
  Present / Absent keep their green / red colours when selected.
- **v1.16** — Sidebar uses clean line icons instead of emojis
  (Option B, picked by Sree): neat SVG icons, dark indigo sidebar,
  active button is a white pill. Names are unchanged.
- **v1.17** — Attendance page: Period selector is now pill tabs
  (select panna gradient, Option B picked by Sree); Present/Absent
  buttons use clean SVG tick/cross icons instead of emojis. Leave
  Accept/Reject buttons use the same clean icons. Locked periods
  show "✓ Marked" instead of an emoji.
- **v1.18** — Exam Day and Special period checkboxes are now
  modern toggle switches (Option B, picked by Sree): ON na
  gradient, OFF na grey. Same checkbox inputs underneath, so
  leave/subject logic is unchanged. No plain square checkbox
  is left in the app.
- **v1.19** — Security fix: the admin password is no longer
  hardcoded in the public app code. Admin login is now checked
  against the Firestore users list like every other role (same
  username/password as before, so nothing changes for the user).
  The Teacher Leaves page also got a login (server side), so the
  link alone no longer shows or decides student leaves. No data
  was changed by this fix. This APK also includes the Day Order
  timetable feature that went live on the web app on 2026-12-15/16
  (master timetable, Day Order I-VI view, Day Order setter on the
  Timetable and Attendance pages, auto subject from the timetable).
- **v1.20** — Security fix Phase 2 (part 1): real Firebase
  Authentication login. Username + password only — the role
  dropdown is gone, role/department/year come from the user's
  profile automatically. Passwords are held by Firebase Auth
  (hashed), never in the database or code, and never saved on
  the phone. Admin password was changed (the old one was in
  public git history); staff passwords are unchanged. Creating
  a login now creates a real Auth account; deleting a login
  removes its profile so it has no access. Student app +
  teacher page Auth and the database lock follow in this phase.
- **v1.21** — Security fix Phase 2 (part 2): Firestore rules are
  locked (signed-in staff/student profiles only; tests 75/75),
  plain-text passwords deleted from the database, student app
  uses register number + date-of-birth login, teacher page uses
  Firebase Auth. The Supabase mirror is now secure and
  server-side: the app holds no Supabase key and sends mirror
  writes, batched, to the teacher server's staff-only /mirror
  endpoint; Supabase itself is locked to outsiders. Firebase
  stays primary; a mirror failure never affects the app.
- **v1.22** — Closed-app leave notifications fixed after the
  database lock. The Android app's 15-minute notification check
  now uses the logged-in user's own Firebase session (refresh
  token in the app's private storage, never the password) and
  asks only for that user's notifications, as the Firestore rules
  allow. Works for admin, HOD, staff, CR and Class Incharge after
  logging in once in the new APK; explicit logout stops it. The
  poll also falls back to an unordered own-notifications query
  until the toUsername + createdAt composite index is created in
  the Firebase console. Android backup is disabled so the session
  token is not backed up. This is a 15-minute check, not instant
  push, and phone battery settings can delay it.
- **v1.23** — Stay logged in. Closing the app no longer logs the
  user out: Firebase Auth persistence is LOCAL, and on open the app
  checks the existing session once, loads the staff profile and
  goes straight in. Manual login is unchanged, the login page stays
  visible during the check (no hang if offline), explicit Logout
  still signs out fully and stops closed-app notifications, and the
  password is never stored by the app. First login after installing
  v1.23 is still needed. Also includes the dashboard chart fix:
  Weekly/Monthly shows attendance only and stays empty until
  attendance marking starts (students are no longer shown as bars).
