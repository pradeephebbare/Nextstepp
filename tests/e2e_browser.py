"""End-to-end browser test: real Chromium + real server.js (file storage in a temp folder) + a local mock Groq.
Run:  python3 tests/e2e_browser.py        (needs: pip install playwright && playwright install chromium)
It never contacts Groq, Supabase or any email service."""
import json, os, re, subprocess, sys, tempfile, threading, time, secrets
from http.server import BaseHTTPRequestHandler, HTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORT = 21000 + secrets.randbelow(5000)
BASE = f'http://127.0.0.1:{PORT}'
PW, EMAIL = 'Sup3rSecret99', 'e2e.student@example.test'
results = []

def check(name, ok, detail=''):
    results.append((name, bool(ok)))
    print(('PASS  ' if ok else 'FAIL  ') + name + (f'   [{detail}]' if detail and not ok else ''))

# ---- mock Groq ----
class G(BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('content-length', 0)); self.rfile.read(n)
        body = json.dumps({'choices': [{'message': {'content': 'Mock AI answer: start with SQL this week.'}}]}).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(body)
    def log_message(self, *a): pass
groq = HTTPServer(('127.0.0.1', 0), G); threading.Thread(target=groq.serve_forever, daemon=True).start()

# ---- real server ----
data_dir = tempfile.mkdtemp(prefix='ep-e2e-'); logf = open(os.path.join(data_dir, 'server.log'), 'w+')
env = {'PATH': os.environ['PATH'], 'SKIP_DOTENV': '1', 'PORT': str(PORT), 'DATA_DIR': data_dir, 'SESSION_SECRET': secrets.token_hex(24),
       'GROQ_API_KEY': 'gsk_e2e_key', 'GROQ_API_URL': f'http://127.0.0.1:{groq.server_port}/x', 'SIGNUP_IP_MAX': '1000', 'LOGIN_IP_MAX': '1000'}
srv = subprocess.Popen(['node', 'server.js'], cwd=ROOT, env=env, stdout=logf, stderr=subprocess.STDOUT)
for _ in range(50):
    time.sleep(0.1); logf.seek(0)
    if 'storage:' in logf.read(): break

def server_log(): logf.seek(0); return logf.read()

XSS_NAME = '<img src=x onerror="window.__xss=1">"\'<script>window.__xss=1</script>'
VIEWS = ['dashboard', 'profile', 'roadmap', 'projects', 'map', 'gap', 'careers', 'planner', 'placement', 'assistant', 'account', 'settings']

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(); ctx = browser.new_context(); page = ctx.new_page()
        errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('dialog', lambda d: d.accept())

        # ===== 0. Proof the XSS bug was real in the ORIGINAL file, and is fixed in the new one =====
        for label, url, want in [('ORIGINAL index.html (before)', f'file://{ROOT}/tests/fixtures/index.original.html', True), ('NEW index.html (after)', None, False)]:
            pg = browser.new_page()
            pg.goto(url or BASE + '/'); pg.wait_for_timeout(400)
            pg.evaluate("v=>{setp('name',v);save()}", XSS_NAME)
            for v in VIEWS:
                try: pg.evaluate("v=>go(v)", v); pg.wait_for_timeout(40)
                except Exception: pass
            fired = pg.evaluate("window.__xss===1"); injected = pg.evaluate("!!document.querySelector('#view img[src=\"x\"], #view script')")
            if want: check('XSS payload ran in the ORIGINAL page (confirms the vulnerability existed)', fired or injected)
            else: check('XSS payload does NOT run in the new page, in any of %d views' % len(VIEWS), not fired and not injected, f'fired={fired} injected={injected}')
            pg.close()

        # ===== 1. Page loads cleanly =====
        page.add_init_script("localStorage.setItem('careermap_v2', JSON.stringify({p:{name:'Previous User',branch:'CSE',year:'4th',sem:'8th',cgpa:9.9}}))")
        page.goto(BASE + '/'); page.wait_for_timeout(500)
        check('app loads with no JavaScript errors', not errors, str(errors[:3]))
        check('old shared guest/demo profile is discarded on load',
              page.evaluate("S.p.name === '' && S.p.branch === '' && localStorage.getItem('careermap_v2') === null"))

        # ===== 1a. Profile setup requires an account =====
        page.evaluate("go('profile')")
        check('anonymous users are redirected to login before profile setup',
              page.evaluate("S.view === 'account' && !!document.querySelector('#a_email')"))

        # ===== 2. Sign up =====
        page.evaluate("() => { setp('name','Guest Progress'); save(); }")
        page.evaluate("authMode('signup');go('account')")
        page.fill('#a_name', 'E2E Student'); page.fill('#a_email', EMAIL); page.fill('#a_pw', PW); page.fill('#a_pw2', PW)
        page.click('#abtn'); page.wait_for_selector('text=Member since', timeout=5000)
        check('signup logs the student in and shows the account page', True)
        check('signup starts with a clean workspace and clears the shared guest cache',
              page.evaluate("S.p.name === '' && S.p.branch === '' && S.p.year === '' && S.p.sem === '' && S.p.cgpa === '' && S.ps === 0 && S.comm === 0 && S.acad === 0") and
              page.evaluate("localStorage.getItem('careermap_v2') === null"))
        cookies = {c['name']: c for c in ctx.cookies()}
        check('session cookie is HttpOnly + SameSite=Lax', 'ep_sid' in cookies and cookies['ep_sid']['httpOnly'] and cookies['ep_sid']['sameSite'] == 'Lax', str(cookies.get('ep_sid')))
        check('JavaScript cannot read the session cookie', 'ep_sid' not in page.evaluate('document.cookie'))
        ls = page.evaluate('JSON.stringify(Object.assign({},localStorage))')
        check('no password or session token in localStorage', PW not in ls and 'ep_session' not in ls and 'ep_sid' not in ls)

        # ===== 2a. Profile step navigation and assessment result return =====
        page.evaluate("go('profile');wiz(7)")
        page.locator('#view .steps .step').filter(has_text='3. Subjects').click()
        check('profile step navigation opens Subjects', page.get_by_role('heading', name=re.compile(r'subjects: rate your knowledge')).count() == 1)
        page.locator('#view .steps .step').filter(has_text='8. Skills').click()
        check('profile step navigation opens Skills', page.get_by_role('heading', name='Skills & tools: current level').count() == 1)
        page.get_by_role('button', name='Start Beginner assessment').first.click()
        page.wait_for_selector('#assessment-timer', timeout=5000)
        page.get_by_role('button', name='Submit assessment').last.click()
        page.get_by_role('button', name='Return to Skills & Tools').click()
        check('assessment result returns to Skills without a browser error',
              page.get_by_role('heading', name='Skills & tools: current level').count() == 1 and
              page.locator('#view [role="alert"]').count() == 0)

        # ===== 3. Progress is saved to the server (not just the browser) =====
        page.evaluate("setp('name','Zed Learner');setp('cgpa',8.1);setsk('Python',4);save()")
        page.wait_for_timeout(2200)
        srv_state = page.evaluate("fetch('/api/state').then(r=>r.json())")
        check('progress reaches the server database while unverified skill edits are rejected', srv_state.get('state') and srv_state['state']['p']['name'] == 'Zed Learner' and srv_state['state']['skills']['Python'] == 0, str(srv_state)[:200])
        user_id = page.evaluate("fetch('/api/auth/me').then(r=>r.json()).then(j=>j.user.id)")

        # ===== 4. Another device: empty browser storage, log in, progress comes back =====
        page2 = ctx.new_page()  # same context keeps cookie; use a fresh context for a true second device
        page2.close()
        ctx2 = browser.new_context(); d2 = ctx2.new_page(); d2.on('dialog', lambda d: d.accept()); d2.goto(BASE + '/'); d2.wait_for_timeout(300)
        d2.evaluate("authMode('login');go('account')"); d2.fill('#a_email', EMAIL.upper()); d2.fill('#a_pw', 'WrongPass123'); d2.click('#abtn'); d2.wait_for_selector('#aerr:visible', timeout=5000)
        wrong_msg = d2.inner_text('#aerr')
        d2.fill('#a_email', 'nobody.here@example.test'); d2.fill('#a_pw', 'WrongPass123'); d2.click('#abtn'); d2.wait_for_timeout(600)
        unknown_msg = d2.inner_text('#aerr')
        check('wrong password and unknown email show the SAME message', wrong_msg == unknown_msg == 'Incorrect email or password.', f'{wrong_msg!r} vs {unknown_msg!r}')
        d2.fill('#a_email', EMAIL); d2.fill('#a_pw', PW); d2.click('#abtn'); d2.wait_for_selector('text=Member since', timeout=5000)
        d2.wait_for_timeout(500)
        got = d2.evaluate("S.p.name+'|'+S.p.cgpa+'|'+S.skills.Python")
        check('second device: login restores the saved profile and server-verified skill level', got == 'Zed Learner|8.1|0', got)

        # ===== 5. AI chat: logged-in uses server AI, guest gets offline reply =====
        d2.evaluate("go('assistant')"); d2.wait_for_selector('#ci', timeout=3000)
        d2.fill('#ci', 'What should I learn this week?'); d2.click('#cs'); d2.wait_for_selector('text=Mock AI answer', timeout=8000)
        check('logged-in chat shows the AI reply returned by the server', True)
        check('the Groq key never reaches the browser', 'gsk_e2e_key' not in d2.content() and 'gsk_e2e_key' not in d2.evaluate('JSON.stringify(Object.assign({},localStorage))'))
        guest = browser.new_context().new_page(); guest.goto(BASE + '/'); guest.wait_for_timeout(300)
        guest.evaluate("go('assistant')"); guest.wait_for_selector('#ci', timeout=3000); guest.fill('#ci', 'Help me plan'); guest.click('#cs'); guest.wait_for_selector('text=Log in to unlock', timeout=5000)
        check('guest chat falls back to offline guidance with a log-in hint', True)
        guest_status = guest.evaluate("fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:'hi'}]})}).then(r=>r.status)")
        check('direct call to /api/chat without logging in is refused (401)', guest_status == 401, str(guest_status))

        # ===== 6. Logout cleans the shared-computer cache =====
        old_cookie = next(c['value'] for c in ctx2.cookies() if c['name'] == 'ep_sid')
        d2.evaluate("go('account')"); d2.click('button:has-text("Log out")'); d2.wait_for_selector('text=You have been logged out', timeout=5000)
        replay = browser.new_context().request.get(BASE + '/api/state', headers={'Cookie': 'ep_sid=' + old_cookie})
        check('a copy of the session cookie taken before logout is rejected by the server afterwards', replay.status == 401, str(replay.status))
        keys = d2.evaluate('Object.keys(localStorage)')
        check('logout removes the per-user progress cache from the browser', f'careermap_v2:{user_id}' not in keys, str(keys))
        check('after logout the server rejects the old session', d2.evaluate("fetch('/api/state').then(r=>r.status)") == 401)

        # ===== 6a. A second account on the same browser starts with its own data =====
        d2.evaluate("authMode('signup');go('account')")
        d2.fill('#a_name', 'Second Student'); d2.fill('#a_email', 'e2e.second@example.test'); d2.fill('#a_pw', PW); d2.fill('#a_pw2', PW)
        d2.click('#abtn'); d2.wait_for_selector('text=Member since', timeout=5000)
        check('a second account on the same browser starts without the first account or guest progress',
              d2.evaluate("S.p.name === '' && S.savedAt > 0") and
              d2.evaluate("fetch('/api/state').then(r=>r.json()).then(j=>j.state.p.name === '')"))
        d2.evaluate("logout()"); d2.wait_for_selector('text=You have been logged out', timeout=5000)
        d2.evaluate("authMode('login');go('account')")
        d2.fill('#a_email', EMAIL); d2.fill('#a_pw', PW); d2.click('#abtn'); d2.wait_for_selector('text=Member since', timeout=5000)
        check('logging back into the first account restores only its saved progress',
              d2.evaluate("S.p.name === 'Zed Learner'"))

        # ===== 7. Session expiry is handled gracefully =====
        page.evaluate("1"); ctx.clear_cookies()
        page.evaluate("setp('name','After expiry');save()"); page.wait_for_selector('text=Your session expired', timeout=8000)
        check('expired/removed session sends the student back to log in with a clear message', True)

        # ===== 8. Forgot password through the UI =====
        d3 = browser.new_context().new_page(); d3.goto(BASE + '/'); d3.wait_for_timeout(300)
        d3.evaluate("authMode('forgot');go('account')"); d3.fill('#a_email', EMAIL); d3.click('#abtn'); d3.wait_for_selector('text=reset code has been sent', timeout=5000)
        check('reset screen does not reveal the code on screen', 'your code is' not in d3.content().lower())
        time.sleep(0.4); code = re.findall(r'Password reset code[^:]*: (\d{6})', server_log())[-1]
        d3.fill('#a_code', code); d3.fill('#a_pw', 'BrandNewPw77'); d3.fill('#a_pw2', 'BrandNewPw77'); d3.click('#abtn'); d3.wait_for_selector('text=Password updated', timeout=5000)
        d3.fill('#a_email', EMAIL); d3.fill('#a_pw', 'BrandNewPw77'); d3.click('#abtn'); d3.wait_for_selector('text=Member since', timeout=5000)
        check('reset code + new password works end to end, then login succeeds', True)

        # ===== 9. Account settings go to the server =====
        d3.fill('#a_pn', 'Renamed Student'); d3.click('button:has-text("Save profile")'); d3.wait_for_selector('text=Profile saved', timeout=5000)
        d3.reload(); d3.wait_for_timeout(800); d3.evaluate("go('account')"); d3.wait_for_timeout(300)
        check('profile change survives a reload (stored on the server)', 'Renamed Student' in d3.inner_text('#view'))
        d3.fill('#a_pc', 'BrandNewPw77'); d3.fill('#a_pn2', 'Another1Pass'); d3.click('button:has-text("Update password")'); d3.wait_for_selector('text=Password changed', timeout=5000)
        check('change password through the UI', True)

        final_errors = [e for e in errors if 'favicon' not in e and '401' not in e and 'Failed to load resource' not in e]
        check('no unexpected JavaScript errors during the whole run', not final_errors, str(final_errors[:3]))
        browser.close()
finally:
    srv.terminate(); groq.shutdown()
    log = server_log()
    leaked = [s for s in [PW, 'BrandNewPw77', 'Another1Pass', 'gsk_e2e_key', EMAIL] if s in log]
    check('server log contains no passwords, API key or email address', not leaked, str(leaked))

failed = [n for n, ok in results if not ok]
print(f'\n{len(results) - len(failed)}/{len(results)} browser checks passed')
sys.exit(1 if failed else 0)
