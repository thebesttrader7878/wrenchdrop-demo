import sys
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
MOB = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = br.new_context(**MOB).new_page(); c.goto(BASE + '/'); c.wait_for_selector('.job, .jobcard'); c.wait_for_timeout(1200)
    c.screenshot(path=f'{OUT}/customer-hero.png')
    m = br.new_context(**MOB).new_page(); m.goto(BASE + '/mechanic'); m.fill('#lf [name=email]', 'mike@demo'); m.fill('#lf [name=password]', 'demo123'); m.click('#lf button')
    m.wait_for_selector('#app:not(.hidden)'); m.wait_for_selector('.jc, .empty'); m.wait_for_timeout(1000); m.screenshot(path=f'{OUT}/mechanic-dashboard.png')
    a = br.new_context(**MOB).new_page(); a.goto(BASE + '/admin'); a.fill('#lf [name=email]', 'seven@demo'); a.fill('#lf [name=password]', 'admin123'); a.click('#lf button')
    a.wait_for_selector('#app:not(.hidden)'); a.wait_for_timeout(1000); a.screenshot(path=f'{OUT}/admin.png')
    br.close()
