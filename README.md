# NextStep

NextStep is a career-planning web app for engineering students. It helps students explore career paths, build a personalized learning roadmap, track progress, prepare for interviews, and get contextual guidance from an AI career assistant.

The app is a lightweight, single-page frontend served by a dependency-free Node.js server. Accounts and progress can use local JSON files for development or Supabase for persistent hosting. AI chat and Google sign-in are optional integrations.

## Features

- Career-path and skill-gap guidance tailored to a student's branch and goals.
- A personalized roadmap with progress tracking and project recommendations.
- Five-level, server-graded skill assessments with verified progression, assessment history, and personalized learning roadmaps.
- Short skill checks during profile setup to help students explore their current knowledge.
- Placement preparation for aptitude, coding, and mock interviews.
- A live mock-interview room with a local webcam preview, AI-spoken questions, and voice or typed answers.
- An ATS-friendly resume builder and career guidance.
- Realtime community study rooms with online presence, shared focus topics, synchronized study timers, resources, task checklists, notes, and discussion.
- Account registration and sign-in with email and password.
- An AI career assistant powered by Groq when a server-side API key is configured.
- Local development storage or Supabase-backed production storage.
- A demo student flow to explore the app without creating an account.

## Project layout

## What is what
| File | Job |
|---|---|
| `index.html` | The whole frontend (HTML + CSS + JavaScript, no framework) |
| `server.js` | Node server (no npm packages): login, sessions, rate limits, progress API, Groq AI proxy |
| `store.js` | Storage layer: Supabase (production) or local JSON files (development only) |
| `loadenv.js` | Reads `.env` (handles Windows quirks) and ignores example placeholders |
| `supabase/migrations/001_init1.sql` through `007_community_rooms.sql` | Create the tables, security rules and permissions |
| `scripts/check-supabase.js` | Checks your real Supabase connection |
| `scripts/migrate-users.js` | Copies old `auth-users.json` accounts into Supabase |
| `tests/` | Automated tests |
| `.env.example` | Template for your settings. Copy to `.env` |

## 1. First-time setup (Windows PowerShell or macOS/Linux)
Open a terminal **inside the project folder** (the one that contains `server.js`).
```bash
copy .env.example .env        # Windows.   macOS/Linux: cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"    # prints a long random text: use it as SESSION_SECRET
```
Edit `.env` with a normal editor (VS Code, Notepad) and set at least `SESSION_SECRET` and `GROQ_API_KEY`. Save as **UTF-8**.
Make sure Windows did not name the file `.env.txt` (File Explorer hides extensions by default). The server now also reads UTF-16 files, which is what PowerShell's `echo ... > .env` creates, but a normal editor is safer.
```bash
npm start                     # same as: node server.js   (works from any folder, e.g. node .\nextstep\server.js)
```
Open http://localhost:3000. There is nothing to `npm install` (no dependencies); `npm ci` also works.

### What the first terminal lines mean
| Terminal line | Meaning / what to do |
|---|---|
| `.env found at ... settings read: A, B` | Good. These setting **names** were read (values are never printed). |
| `No .env file at <path>` | The file is missing or misnamed. The next line lists look-alikes such as `.env.txt`. |
| `Still the example placeholder, so IGNORED: X` | You copied the example but did not replace value `X`. |
| `Names in .env this app does not use (check spelling)` | A typo such as `SUPABSE_URL`. |
| `SESSION_SECRET is not set / too short ... temporary one` | Fine for a quick local try, but everyone is logged out on every restart. Set a 32+ character secret. |
| `storage: file` | Local development files are used. `storage: supabase` means Supabase is configured. |
| `Supabase check OK` / `Supabase problem ... FIX:` | Result of a real test of both tables, with the exact fix. |
| `AI chat is OFF: GROQ_API_KEY is not set` | The app works; chat gives offline guidance until you add the key. |

## 2. Set up Supabase (needed for hosting)
1. Create a project at supabase.com.
2. Dashboard -> **SQL Editor** -> run the SQL files in `supabase/migrations` in numeric order. The current files are `001_init1.sql`, `002_service2_role_grants.sql`, `003_google_oauth.sql`, `004_skill3_assessments.sql`, `005_ten4_question_assessments.sql`, `006_twenty_mark_assessments.sql`, and `007_community_rooms.sql`. Run only the migrations required by the features you enable; do not rerun an older schema over a newer one.
3. Dashboard -> **Project Settings -> API**: put the **Project URL** in `.env` as `SUPABASE_URL` (just `https://xxxx.supabase.co`) and that same project's **secret / service_role** key as `SUPABASE_SERVICE_ROLE_KEY`. Never put this key in `index.html`, GitHub or screenshots. Set both, or neither: one without the other stops the server on purpose. The app has no browser Supabase client, so it does not need a publishable key; browser requests go to the app's same-origin server API.
4. Check the real connection:
   ```bash
   npm run check:supabase              # read-only
   npm run check:supabase -- --write   # also creates, reads and removes ONE temporary test account
   ```
5. Copy your old accounts (passwords keep working):
   ```bash
   npm run migrate:users -- --dry-run
   npm run migrate:users
   ```
6. `npm start`; the terminal should say `storage: supabase` and `Supabase check OK`. Keep `auth-users.json` as an offline backup (it has real emails and password hashes).

### Skill assessments
For a new Supabase deployment, run the migration files in numeric order. For an existing deployment, apply only migrations not yet installed; do not rerun an older schema over a newer one. The server seeds its validated question bank on first assessment API use. Each new assessment has ten distinct one-mark questions, totals 10 marks, and must be completed within 15 minutes; the server automatically submits expired attempts using saved answers. Local-file development updates the question bank automatically. Students start with no verified level; passing each current level requires 6/10 (60%). Expert is verified only after an administrator records the practical validation. Failed assessments can be retaken after 10 minutes by default. Configure the wait with `ASSESSMENT_RETAKE_MINUTES` (allowed range 0–43200), or use the administrator settings endpoint; the legacy `ASSESSMENT_RETAKE_HOURS` variable remains supported.

Email/password registration and login are handled by the Node server, not by a browser Supabase Auth client. With Supabase configured, account rows and scrypt password hashes are stored in the project's `public.app_users` table; the server verifies passwords and issues an HttpOnly session cookie. The browser does not store passwords or session tokens. `localStorage` remains a progress cache and is used only to migrate accounts created by the old browser-only version after the student proves the password. `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` must come from the same project. The server validates legacy service-role JWT project and role claims before use. `npm run check:supabase` checks the live database connection without printing key values.

Each account's profile, roadmap progress, saved plans, and assessment history are stored against that account's server-side user ID. Browser progress caches are also keyed by account ID. Newly created accounts start with a clean workspace and empty profile values; guest progress is not copied into an account, and any old shared guest cache is cleared when an unauthenticated page opens. On login, that account's server data is restored.

Each browser tab has its own tab-scoped HttpOnly session cookie, so two tabs in the same browser can stay logged into different accounts at the same time. The session token remains server-only; the tab identifier is sent with same-origin API requests and realtime room connections.

Settings can export a formatted student report for printing or saving as PDF, plus a separate raw JSON workspace backup. Signed-in reports include the account profile, saved workspace, and all stored assessment attempts.

Profile setup requires an account. Guests who try to open the profile builder are sent to the login or signup screen.

The profile wizard's **Quick skill check** also uses ten one-mark questions and automatically submits when its 15-minute timer expires. It remains practice-only and does not change a verified skill level. Placement Hub aptitude and technical tests keep their existing formats and timers.

Assessment availability is limited to the supported skills in each student's Skills & Tools profile. The server checks profile membership before returning Quick Skill Check questions or starting a formal assessment, and the progress endpoint returns only that student's profile skills. Removing a skill hides it from new assessments without deleting its attempt history; adding it back restores its prior progression. Quick Skill Check requires sign-in and is limited to the student's current profile skills.

The assessment bank and history are server-managed. Signed-in students cannot set verified levels through `/api/state`; those values are derived from passed attempts. The service-role key remains server-only. Apply the migration before exposing assessment routes on a Supabase deployment.

## 3. AI (Groq)
Needs `GROQ_API_KEY` (server only). The default model is `openai/gpt-oss-120b`. **Groq shut down `llama-3.3-70b-versatile` and `llama-3.1-8b-instant` on 16 Aug 2026**; if `GROQ_MODEL` still names a retired model the server says so and uses the default instead. Model names change over time: check console.groq.com/docs/models.

### Live mock interview
In **Placement Hub -> AI Interview**, a signed-in student can start a five-question interview tailored to their profile and career goal. The browser displays the webcam preview locally; it is not uploaded, recorded, or screen-captured. Interview questions are sent to the configured Groq model, and browser speech synthesis reads them aloud. The interview room lets students preview and choose an available English voice; voice quality and availability depend on the browser and operating system. Spoken answers automatically submit when speech recognition detects the student has finished speaking, then the interviewer asks the next question. Typed answers can be submitted manually. Recognized answer text is sent to the AI service for follow-up questions and feedback; the app does not store interview transcripts. Browser speech recognition may process microphone audio using the browser's speech service. Camera permission is requested only after the student starts, and the camera is stopped when the interview is ended or the student leaves the interview.

Use a browser with webcam support on `localhost` or HTTPS. Voice recognition is browser-dependent; if unavailable or denied, type answers instead. The AI request is subject to the normal chat rate limits and requires `GROQ_API_KEY`.

### AI-generated aptitude tests
In **Placement Hub -> Aptitude**, choose Beginner, Intermediate, or Pro to generate a fresh 15-question test through Groq. Each set includes five quantitative, five logical-reasoning, and five verbal questions, with a 20-minute timer and score breakdown. The questions are original and inspired by common placement-test formats; they are not represented as real questions taken from company assessments. Generation requires a signed-in account and `GROQ_API_KEY`, and uses the normal chat rate limits.

## 4. Legacy Google OAuth backend

The login and registration screens no longer show a Google sign-in option. The existing Google OAuth server routes and configuration are retained for compatibility; they can still be invoked directly if Google credentials are configured.

1. In [Google Cloud Console](https://console.cloud.google.com/), create/select a project, configure the OAuth consent screen, then create an **OAuth 2.0 Client ID** of type **Web application**.
2. Under **Authorized redirect URIs**, add the exact callback URL used by the app. For local development it is `http://localhost:3000/api/auth/google/callback`. For production use `https://your-domain.example/api/auth/google/callback`. Do not add a trailing slash unless `GOOGLE_CALLBACK_URL` has one too.
3. Copy the client ID and secret into the server environment only:
   ```ini
   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=...
   GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
   ```
   The production callback must use HTTPS. Add each deployed domain callback separately in Google Cloud Console, and set the matching `GOOGLE_CALLBACK_URL` in that deployment.
4. Run `supabase/migrations/003_google_oauth.sql` once after the first two migrations. It adds the Google identity field without changing existing password accounts.
5. Restart `npm start`. The login and registration pages show **Continue with Google** only when both Google credentials are configured. A first verified Google login creates an account; a verified matching email links to that existing account; later logins reuse the same account.

The Google client secret, access token, and session token never reach frontend JavaScript. Do not put Google credentials in `index.html`, a public host setting, screenshots, or Git.

## 5. Deploy
Set on the host: `NODE_ENV=production`, `TRUST_PROXY=1`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` (optional: `RESEND_API_KEY` + `MAIL_FROM` for reset emails). Start command `npm start`. In production the server refuses to start without a strong `SESSION_SECRET` and Supabase, sends only `Secure` cookies, and redirects HTTP to HTTPS (the `/api/health` path is exempt for platform health checks).

### Vercel
The repository includes `vercel.json` and `api/index.js`, which expose the existing Node server as a Vercel serverless function. Link the repository to Vercel, then add the production environment variables listed above in **Vercel → Project → Settings → Environment Variables**. Set `GOOGLE_CALLBACK_URL` to the deployed callback, such as `https://your-project.vercel.app/api/auth/google/callback`.

Deploy with:
```bash
npx vercel --prod
```

The production health check is `GET /api/health`. Keep the Supabase service-role key server-only; never add it to `index.html`, a public variable, or a committed `.env` file.

## 6. API endpoints
| Method and path | Needs login | Purpose |
|---|---|---|
| `GET /` | no | The website |
| `GET /api/health` | no | Health check |
| `GET /api/chat/status` | no | Is the AI key configured? |
| `POST /api/auth/signup`, `/login` | no | Create account / log in (sets the session cookie) |
| `GET /api/auth/google/start`, `/callback` | no | Start and complete Google OAuth (sets the same session cookie) |
| `POST /api/auth/forgot`, `/reset` | no | Password reset by 6-digit emailed code |
| `GET /api/auth/me` | no | Current user or `null` |
| `POST /api/auth/logout` | no | Ends the session on the server and clears the cookie |
| `POST /api/auth/profile`, `/password` | yes | Update name/preferences/plans; change password |
| `DELETE /api/auth/account` | yes | Delete account and its progress |
| `GET /api/data/export` | yes | Export the signed-in student's workspace and assessment attempts |
| `GET`/`PUT /api/state` | yes | Load / save the student's roadmap and progress |
| `GET /api/community/rooms`, `POST /api/community/rooms` | yes | List or create a shared study room |
| `GET /api/community/rooms/:id`, `DELETE /api/community/rooms/:id` | yes | Open a room or delete it as its creator |
| `GET /api/community/rooms/:id/events` | yes | Receive realtime room, presence, and deletion updates |
| `POST /api/community/rooms/:id/action` | yes | Update shared study topics, timers, resources, checklists, notes, and chat |
| `GET /api/skills/assessments` | yes | Assessment progress, unlocked level, and history |
| `GET /api/skills/check/questions?skill=:skill` | yes | Load ten practice questions for a skill in the student's profile |
| `POST /api/skills/assessments/start` | yes | Start or resume the current unlocked level |
| `GET /api/skills/assessments/attempt/:id` | yes | Read own attempt/result |
| `PUT /api/skills/assessments/attempt/:id/answers` | yes | Save answers before submission |
| `POST /api/skills/assessments/attempt/:id/submit` | yes | Submit and receive the server-graded result |
| `PATCH /api/skills/assessments/attempt/:id/roadmap` | yes | Track own roadmap task completion |
| `/api/admin/skill-assessments/*`, `/api/admin/skill-question-bank/*` | admin | Manage settings, questions, results, and Expert validation |
| `POST /api/chat` | yes | Ask the AI assistant |

## 7. Tests
```bash
npm test                               # Backend and assessment tests; no internet or real keys needed
pip install playwright && playwright install chromium
python3 tests/e2e_browser.py           # 28 real-browser checks
```
Tests run the server in temporary folders with `SKIP_DOTENV=1`, so they **never read your real `.env`** and never touch your real Supabase or Groq. Supabase and Groq are replaced by local stand-ins, so only `npm run check:supabase` proves your real project works.

## 8. Security summary
- Signed, HttpOnly, SameSite=Lax session cookie, re-checked against the database on every request; 7-day expiry; `Secure` in production.
- Logout and password change both invalidate the old cookie on the server. **Logout signs you out of all devices** (simple and safe; per-device sign-out would need another table).
- All private endpoints require login; student data is read and written only for the user in the cookie.
- Rate limits: signup, login (IP and email), reset, password change, state saves, and AI (per minute, per day and per IP).
- Identical login error for wrong password and unknown email. Reset codes are stored hashed, expire in 15 minutes, 5 attempts.
- Origin check + JSON-only requests (CSRF), no CORS headers (same-origin only), CSP, no framing, nosniff, HSTS over HTTPS.
- Secrets only in server environment; never logged, never sent to the browser. Placeholders from `.env.example` are never accepted as real values.
- Google OAuth uses a server-side authorization-code exchange, CSRF state cookie/HMAC, verified Google email, and the same signed session/logout implementation as password login.
- Supabase tables have Row Level Security on with no public policies; only the server's secret key can read/write.

## 9. Known limitations
- Existing general profile/roadmap progress is one JSON record per student (`student_state`); assessment questions, attempts, and retake settings use dedicated tables.
- Seed questions are curated by skill family. Review and expand the bank for each skill and level before using scores as a high-stakes credential; the system supports administrator question review and edits.
- Rate limits are in memory (reset on restart, per server instance).
- The page needs `'unsafe-inline'` scripts in its CSP because it uses inline event handlers.
- Reset emails need a Resend account; without it students cannot reset passwords in production.
- Two-device edits: newest save wins (no merging).
