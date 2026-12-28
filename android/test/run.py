"""Tries the app on a simulated phone that has thousands of screenshots. Run by .github/workflows/android.yml"""
import json, os, re, subprocess, sys, time, urllib.request
import websocket
PKG, OUT, HERE = 'io.github.dielzsteven.wordwise.beta', sys.argv[2], os.path.dirname(os.path.abspath(__file__))
ACT, SHOTS = PKG + '/io.github.dielzsteven.wordwise.MainActivity', '/sdcard/Pictures/Screenshots'
os.makedirs(OUT, exist_ok=True)
log, bad = [], []
def say(*a):
    s = ' '.join(map(str, a)); print(s, flush=True); log.append(s)
def check(name, ok, *more):
    say('PASS' if ok else 'FAIL', name, *more)
    if not ok: bad.append(name)
def adb(*a, **k): return subprocess.run(['adb', *a], capture_output=True, text=True, timeout=k.get('t', 120)).stdout
def sh(c, **k): return adb('shell', c, **k)
def snap(n): open(f'{OUT}/{n}.png', 'wb').write(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout)
def js(code, wait=20):
    """runs code inside the app's page"""
    end = time.time() + wait; err = None
    while time.time() < end:
        try:
            pid = sh(f'pidof {PKG}').split()[0]
            adb('forward', 'tcp:9333', f'localabstract:webview_devtools_remote_{pid}')
            page = [p for p in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json', timeout=5)) if p['type'] == 'page'][0]
            ws = websocket.create_connection(page['webSocketDebuggerUrl'], timeout=15, suppress_origin=True)
            ws.send(json.dumps({'id': 1, 'method': 'Runtime.evaluate', 'params': {'expression': code, 'returnByValue': True, 'awaitPromise': True, 'userGesture': True}}))
            while True:
                m = json.loads(ws.recv())
                if m.get('id') == 1: break
            ws.close()
            if 'exceptionDetails' in m['result']: raise RuntimeError(m['result']['exceptionDetails'].get('exception', {}).get('description', 'error'))
            return m['result']['result'].get('value')
        except Exception as e: err = e; time.sleep(.4)
    raise RuntimeError(f'{code[:80]}: {err}')
def until(code, wait=20):
    t = time.time()
    while time.time() - t < wait:
        if js(code): return time.time() - t
        time.sleep(.15)
    return None
def tap_text(*words):
    """taps a button in a system window"""
    for _ in range(15):
        sh('uiautomator dump /sdcard/w.xml'); x = sh('cat /sdcard/w.xml')
        for w in ('Wait', *words) if "isn't responding" in x else words:
            m = re.search(r'text="' + w + r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x, re.I)
            if m:
                a, b, c, d = map(int, m.groups()); sh(f'input tap {(a+c)//2} {(b+d)//2}'); time.sleep(1)
                if w in words: return w
                break
        time.sleep(1)
    return None
def add(local, name):
    os.utime(f'{HERE}/{local}')  # taken now, not when the file was downloaded
    # copied on the phone itself: a file pushed straight into the folder stays marked as still being saved on Android 11
    adb('push', f'{HERE}/{local}', '/data/local/tmp/new.jpg'); f = f'/storage/emulated/0/Pictures/Screenshots/{name}'
    sh(f'cp /data/local/tmp/new.jpg {f}'); sh(f'content call --uri content://media --method scan_file --arg {f}'); sh(f'am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file://{f}')
text = lambda i: js(f"document.getElementById('{i}').innerText")
click = lambda i: js(f"document.getElementById('{i}').click()")
READ = "/^Read [0-9] guess/.test(document.getElementById('gwscan').textContent)"
try:
    say('phone: Android', sh('getprop ro.build.version.release').strip())
    n = int(sys.argv[3]); os.makedirs('/tmp/many/Screenshots', exist_ok=True)
    from PIL import Image
    Image.new('RGB', (540, 1170), (90, 90, 110)).save('/tmp/one.jpg', quality=40); one = open('/tmp/one.jpg', 'rb').read()
    for i in range(n): open(f'/tmp/many/Screenshots/Screenshot_2025{1 + i % 12:02d}{1 + i % 28:02d}-{i:06d}.jpg', 'wb').write(one)
    sh('mkdir -p /sdcard/Pictures'); adb('push', '/tmp/many/Screenshots', '/sdcard/Pictures/', t=900)
    sh('content call --uri content://media --method scan_volume --arg external_primary', t=900)
    sh('settings put global hide_error_dialogs 1'); time.sleep(15); sh('logcat -c')
    say(adb('install', '-r', sys.argv[1]).strip()); sh(f'am start -W -n {ACT}')
    check('WordWise opens', until("location.host==='dielzsteven.github.io'&&!!document.getElementById('gwfile')", 60) is not None, js('location.href')); time.sleep(6)
    js("scrollTo(0,document.body.scrollHeight)"); time.sleep(2); snap('1-first-open')
    check('Last one shows, Paste does not', js("!document.getElementById('flyl').hidden&&document.getElementById('flyp').hidden"))
    add('wordle.png', 'Screenshot_20261217-080000.png'); time.sleep(2)
    click('flyl'); time.sleep(2); snap('2-permission'); say('tapped:', tap_text('Allow all', 'Allow'))
    t = until(READ, 40); check('after allowing, it reads the newest screenshot by itself', t is not None, text('gwscan')); time.sleep(3); snap('3-read')
    SEE = "(()=>{const r=document.getElementById('gwqa').getBoundingClientRect();return r.height>0&&r.top>40&&r.top<innerHeight*.6})()"
    check('and the page is at the answer', js(SEE), js("[Math.round(document.getElementById('gwqa').getBoundingClientRect().top),innerHeight,Math.round(scrollY)]"))
    check('and a word is suggested', js("/[A-Z]{5}/.test(document.getElementById('gwqa').innerText)"), text('gwqa')[:80])
    js("document.getElementById('gwclear').click()"); js("scrollTo(0,document.body.scrollHeight)"); time.sleep(2); js("document.getElementById('gwscan').textContent=''"); click('flyl'); t = until(READ, 30); check('next time it takes one tap', t is not None, f'{t or 0:.1f}s'); time.sleep(3); check('from the bottom of the page too', js(SEE)); snap('3b-again')
    check('a picture that is not a screenshot is refused', js("WordApp.picture('999999')") == '')
    sh('input keyevent 3'); time.sleep(1); sh(f'am start -n {ACT}'); time.sleep(2); check('still there when you come back', js("document.querySelectorAll('#gwgrid .gwrow').length") > 0)
    js("document.body.insertAdjacentHTML('beforeend','<a id=out href=https://example.com/>x</a>');document.getElementById('out').click()"); time.sleep(4); w = sh('dumpsys window | grep mCurrentFocus'); check('other websites open outside the app', PKG not in w, w.strip()); sh(f'am start -n {ACT}'); time.sleep(2)
    check('and WordWise is untouched', js("location.host") == 'dielzsteven.github.io')
    if int(sh('getprop ro.build.version.sdk')) >= 34:
        sh(f'am force-stop {PKG}'); sh(f'pm revoke {PKG} android.permission.READ_MEDIA_IMAGES'); sh(f'pm grant {PKG} android.permission.READ_MEDIA_VISUAL_USER_SELECTED'); sh(f'am start -n {ACT}')
        until("!!document.getElementById('gwfile')", 40); time.sleep(3); click('flyl'); time.sleep(2); check('only some photos allowed: opens the settings', 'settings' in sh('dumpsys window | grep mCurrentFocus').lower(), js("document.getElementById('flymsg').textContent")); snap('4-some-photos')
except StopIteration: pass
except Exception as e:
    check('ran to the end', False, repr(e)); snap('error')
l = sh('logcat -d'); hits = [x for x in l.splitlines() if 'ANR in ' + PKG in x or ('FATAL EXCEPTION' in x) or ('chromium' in x and 'Uncaught' in x)]
check('never stopped responding or crashed', not [h for h in hits if PKG in h or 'Uncaught' in h], hits[:5])
open(f'{OUT}/app-log.txt', 'w').write('\n'.join(x for x in l.splitlines() if re.search(r'chromium|AndroidRuntime|ANR|wordwise', x))[-60000:])
say('RESULT:', 'all passed' if not bad else 'failed: ' + ', '.join(bad)); open(f'{OUT}/report.txt', 'w').write('\n'.join(log)); sys.exit(1 if bad else 0)
