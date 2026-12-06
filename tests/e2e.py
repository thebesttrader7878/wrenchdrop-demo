import sys, re, json
from playwright.sync_api import sync_playwright, expect
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3311'
SHOT = sys.argv[2] if len(sys.argv) > 2 else 'screens'
MOB = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
def log(*a): print('OK', *a, flush=True)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    # --- customer ---
    cu = br.new_context(**MOB).new_page()
    cu.goto(BASE + '/'); expect(cu.locator('.logo [data-brand]')).to_have_text(re.compile(r'\w+'))
    cu.wait_for_selector('.job'); cu.screenshot(path=f'{SHOT}/1-customer-hero.png')
    n = cu.locator('.job').count(); assert 10 <= n <= 15, n; log('menu jobs', n)
    cu.locator('#menu').scroll_into_view_if_needed(); cu.evaluate("document.getElementById('menu').scrollIntoView()"); cu.wait_for_timeout(300)
    cu.screenshot(path=f'{SHOT}/2-job-menu.png')
    cu.locator('.job[data-job=alternator]').click()
    cu.click('#next'); expect(cu.locator('#berr')).to_contain_text('year')
    cu.fill('#bform [name=year]', '2017'); cu.fill('#bform [name=make]', 'Honda'); cu.fill('#bform [name=model]', 'Accord'); cu.click('#next')
    cu.select_option('#bform [name=area]', 'Lakewood'); cu.fill('#bform [name=address]', '123 Test St'); cu.click('#days .chip >> nth=1'); cu.click('#wins .chip >> nth=2'); cu.click('#next')
    cu.fill('#bform [name=name]', 'Test Customer'); cu.fill('#bform [name=phone]', '2145550123')
    expect(cu.locator('.deposit')).to_contain_text('Demo, not charged'); cu.screenshot(path=f'{SHOT}/3-booking-deposit.png')
    cu.click('#next'); cu.wait_for_selector('#done:not(.hidden)')
    bid = cu.locator('#bid').inner_text(); assert bid.startswith('WD-'), bid; log('booked', bid)
    cu.screenshot(path=f'{SHOT}/4-confirmation.png')
    cu.goto(BASE + '/?q=1#quote'); cu.fill('#qform [name=make]', 'Ford'); cu.fill('#qform [name=model]', 'Focus'); cu.fill('#qform [name=issue]', 'AC blows warm'); cu.fill('#qform [name=name]', 'Q Test'); cu.fill('#qform [name=phone]', '2145550111'); cu.click('#qform button')
    cu.wait_for_selector('#qdone:not(.hidden)'); qid = cu.locator('#qid').inner_text(); log('quote', qid)
    # --- mechanics ---
    def mech(email):
        pg = br.new_context(**MOB).new_page(); pg.goto(BASE + '/mechanic')
        pg.fill('#lf [name=email]', email); pg.fill('#lf [name=password]', 'demo123'); pg.click('#lf button'); pg.wait_for_selector('#app:not(.hidden)'); return pg
    a = mech('mike@demo'); b = mech('luis@demo')
    ca = a.locator(f'.jc[data-job="{bid}"]'); expect(ca).to_be_visible(); expect(b.locator(f'.jc[data-job="{bid}"]')).to_be_visible()
    pay = ca.locator('.payout').inner_text(); assert pay == '$319.20', pay; log('payout at 20%', pay)
    a.screenshot(path=f'{SHOT}/5-mechanic-dashboard.png')
    # race: B tries the same job after A claims (via stale button)
    ca.locator('[data-claim]').click(); a.wait_for_timeout(500)
    expect(a.locator(f'.jc[data-job="{bid}"]')).to_have_count(0)
    b.locator(f'.jc[data-job="{bid}"] [data-claim]').click(); expect(b.locator('.toast')).to_contain_text('already grabbed'); log('second claim rejected')
    expect(b.locator(f'.jc[data-job="{bid}"]')).to_have_count(0); log('gone for mechanic B')
    a.click('[data-tab=mine]'); m = a.locator(f'.jc[data-job="{bid}"]'); expect(m.locator('.st')).to_have_text('Claimed'); expect(m.locator('.contact')).to_contain_text('2145550123')
    m.locator('[data-st=enroute]').click(); expect(a.locator(f'.jc[data-job="{bid}"] .st')).to_have_text('En route'); log('en route')
    a.screenshot(path=f'{SHOT}/6-mechanic-my-jobs.png')
    a.locator(f'.jc[data-job="{bid}"] [data-st=completed]').click(); expect(a.locator(f'.jc[data-job="{bid}"] .st')).to_have_text('Completed'); log('completed')
    # --- admin ---
    ad = br.new_context(viewport={'width': 1280, 'height': 900}).new_page(); ad.goto(BASE + '/admin')
    ad.fill('#lf [name=email]', 'seven@demo'); ad.fill('#lf [name=password]', 'admin123'); ad.click('#lf button'); ad.wait_for_selector('#app:not(.hidden)')
    row = ad.locator(f'tr[data-id="{bid}"]'); expect(row.locator('.mech')).to_have_text('Mike R.'); expect(row).to_contain_text('Completed'); log('admin sees claimed+completed')
    expect(ad.locator('#qt')).to_contain_text(qid); log('admin sees quote')
    ad.fill('#cutIn', '25'); ad.click('#cf button'); expect(ad.locator('.toast')).to_contain_text('25'); ad.wait_for_timeout(400)
    expect(row.locator('.payout')).to_contain_text('$299.25'); log('admin payout at 25%')
    ad.screenshot(path=f'{SHOT}/7-admin-desktop.png', full_page=True)
    adm = br.new_context(**MOB).new_page(); adm.goto(BASE + '/admin'); adm.fill('#lf [name=email]', 'seven@demo'); adm.fill('#lf [name=password]', 'admin123'); adm.click('#lf button'); adm.wait_for_selector('#app:not(.hidden)'); adm.screenshot(path=f'{SHOT}/8-admin-mobile.png')
    # payout live on mechanic B open jobs (battery $179 -> 75% = 134.25)
    b.wait_for_timeout(4500); bat = b.locator('.jc', has_text='Battery replacement').first.locator('.payout').inner_text(); assert bat == '$134.25', bat; log('mechanic payout updated live', bat)
    # wrong password
    x = br.new_context().new_page(); x.goto(BASE + '/mechanic'); x.fill('#lf [name=email]', 'mike@demo'); x.fill('#lf [name=password]', 'nope'); x.click('#lf button'); expect(x.locator('#lerr')).to_contain_text('Wrong'); log('bad login rejected')
    br.close(); print('ALL PASS')
