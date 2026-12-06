import sys, re
from playwright.sync_api import sync_playwright, expect
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3311'
SHOT = sys.argv[2] if len(sys.argv) > 2 else 'screens/tmp'
import os; os.makedirs(SHOT, exist_ok=True)
MOB = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
def log(*a): print('OK', *a, flush=True)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    cu = br.new_context(**MOB).new_page(); errs = []
    cu.on('pageerror', lambda e: errs.append(str(e)))
    cu.goto(BASE + '/'); expect(cu.locator('.logo [data-brand]')).to_have_text(re.compile(r'\w+'))
    cu.wait_for_selector('.job'); cu.wait_for_timeout(1300); cu.screenshot(path=f'{SHOT}/customer-hero.png')
    n = cu.locator('.job').count(); assert 10 <= n <= 15, n; log('menu jobs', n)
    assert cu.locator('.job .icon').count() == n; log('every job has an inline svg icon')
    cu.evaluate("document.getElementById('menu').scrollIntoView()"); cu.wait_for_timeout(1200); cu.screenshot(path=f'{SHOT}/job-menu.png')
    expect(cu.locator('#stick')).to_have_class(re.compile('show')); log('sticky bottom CTA shows after hero')
    # flow A: Book now -> step 1 job cards
    cu.locator('.nav .btn').click(); expect(cu.locator('#stepLabel')).to_have_text('Step 1 of 4')
    cu.locator('.jopt[data-v=alternator]').click(); expect(cu.locator('#stepLabel')).to_have_text('Step 2 of 4')
    cu.click('#next'); expect(cu.locator('#body .field[data-f=year]')).to_have_class(re.compile('invalid')); expect(cu.locator('#body .field[data-f=model] .fe')).to_contain_text('model'); log('inline validation on vehicle step')
    cu.select_option('#body [name=year]', '2017'); cu.click('#makes [data-make=Honda]'); cu.fill('#body [name=model]', 'Accord'); cu.wait_for_timeout(200); cu.screenshot(path=f'{SHOT}/booking-step.png')
    cu.click('#next'); expect(cu.locator('#stepLabel')).to_have_text('Step 3 of 4')
    expect(cu.locator('#days .chip.on')).to_have_count(1); expect(cu.locator('#wins .chip.on')).to_have_count(1); log('smart defaults: day + window preselected:', cu.locator('#days .chip.on').inner_text(), '|', cu.locator('#wins .chip.on').inner_text().replace('\n', ' '))
    cu.click('#next'); expect(cu.locator('#body .field[data-f=area]')).to_have_class(re.compile('invalid')); log('area required')
    cu.select_option('#body [name=area]', 'Lakewood'); cu.fill('#body [name=address]', '123 Test St')
    day = cu.locator('#days .chip').nth(1); day.click(); cu.locator('#wins .chip:not([disabled])').nth(2).click(); cu.wait_for_timeout(200); cu.screenshot(path=f'{SHOT}/booking-when.png')
    cu.click('#next'); expect(cu.locator('#stepLabel')).to_have_text('Step 4 of 4')
    cu.fill('#body [name=name]', 'Test Customer'); cu.fill('#body [name=phone]', '2145550123'); expect(cu.locator('#body [name=phone]')).to_have_value('(214) 555-0123')
    expect(cu.locator('.deposit')).to_contain_text('Demo, not charged'); cu.screenshot(path=f'{SHOT}/booking-deposit.png')
    cu.click('#next'); cu.wait_for_selector('#doneBtn'); cu.wait_for_timeout(900)
    bid = cu.locator('#bid').inner_text(); assert bid.startswith('WD-'), bid; log('booked', bid)
    cu.screenshot(path=f'{SHOT}/confirmation.png'); cu.click('#doneBtn'); expect(cu.locator('#sheet')).to_have_class(re.compile('hidden'))
    # flow B: tap a menu card -> straight to vehicle step; 'Other' make reveals text input
    cu.locator('.job[data-job=oil]').click(); expect(cu.locator('#stepLabel')).to_have_text('Step 2 of 4'); cu.click('#makes [data-make=Other]'); expect(cu.locator('#body [name=make]')).to_be_visible(); log('menu card jumps to step 2, Other make works'); cu.click('.iconbtn[aria-label=Close]')
    # quote
    cu.goto(BASE + '/'); cu.fill('#qform [name=make]', 'Ford'); cu.fill('#qform [name=model]', 'Focus'); cu.click('#qform button'); expect(cu.locator('#qform .field[data-f=issue]')).to_have_class(re.compile('invalid'))
    cu.fill('#qform [name=issue]', 'AC blows warm'); cu.fill('#qform [name=name]', 'Q Test'); cu.fill('#qform [name=phone]', '2145550111'); cu.click('#qform button')
    cu.wait_for_selector('#qdone:not(.hidden)'); qid = cu.locator('#qid').inner_text(); log('quote', qid)
    assert not errs, errs
    # mechanics
    def mech(email):
        pg = br.new_context(**MOB).new_page(); pg.goto(BASE + '/mechanic')
        pg.fill('#lf [name=email]', email); pg.fill('#lf [name=password]', 'demo123'); pg.click('#lf button'); pg.wait_for_selector('#app:not(.hidden)'); pg.wait_for_selector('.jc'); return pg
    a = mech('mike@demo'); b = mech('luis@demo')
    ca = a.locator(f'.jc[data-job="{bid}"]'); expect(ca).to_be_visible(); expect(b.locator(f'.jc[data-job="{bid}"]')).to_be_visible()
    pay = ca.locator('.payout').inner_text(); assert pay == '$319.20', pay; log('payout at 20%', pay)
    a.wait_for_timeout(700); a.screenshot(path=f'{SHOT}/mechanic-dashboard.png')
    ca.locator('[data-claim]').click(); a.wait_for_timeout(700)
    expect(a.locator(f'.jc[data-job="{bid}"]')).to_have_count(0)
    b.locator(f'.jc[data-job="{bid}"] [data-claim]').click(); expect(b.locator('.toast')).to_contain_text('already grabbed'); log('second claim rejected')
    b.wait_for_timeout(700); expect(b.locator(f'.jc[data-job="{bid}"]')).to_have_count(0); log('gone for mechanic B')
    a.click('[data-tab=mine]'); m = a.locator(f'.jc[data-job="{bid}"]'); expect(m).to_have_attribute('data-status', 'claimed'); expect(m.locator('.contact')).to_contain_text('(214) 555-0123'); expect(m.locator('.stepper .s.cur')).to_have_text('Claimed')
    m.locator('[data-st=enroute]').click(); expect(a.locator(f'.jc[data-job="{bid}"]')).to_have_attribute('data-status', 'enroute'); expect(a.locator(f'.jc[data-job="{bid}"] .stepper .s.cur')).to_have_text('En route'); log('en route')
    a.wait_for_timeout(500); a.screenshot(path=f'{SHOT}/mechanic-my-jobs.png')
    a.locator(f'.jc[data-job="{bid}"] [data-st=completed]').click(); expect(a.locator(f'.jc[data-job="{bid}"]')).to_have_attribute('data-status', 'completed'); log('completed')
    # admin
    ad = br.new_context(viewport={'width': 1280, 'height': 900}).new_page(); ad.goto(BASE + '/admin')
    ad.fill('#lf [name=email]', 'seven@demo'); ad.fill('#lf [name=password]', 'admin123'); ad.click('#lf button'); ad.wait_for_selector('#app:not(.hidden)')
    row = ad.locator(f'tr[data-id="{bid}"]'); expect(row.locator('.mech')).to_have_text('Mike R.'); expect(row).to_contain_text('Completed'); log('admin sees claimed+completed')
    expect(ad.locator('#qt')).to_contain_text(qid); log('admin sees quote')
    ad.fill('#cutIn', '25'); ad.click('#cf button'); expect(ad.locator('.toast')).to_contain_text('25'); ad.wait_for_timeout(500)
    expect(row.locator('.payout')).to_contain_text('$299.25'); log('admin payout at 25%')
    ad.screenshot(path=f'{SHOT}/admin-desktop.png', full_page=True)
    adm = br.new_context(**MOB).new_page(); adm.goto(BASE + '/admin'); adm.fill('#lf [name=email]', 'seven@demo'); adm.fill('#lf [name=password]', 'admin123'); adm.click('#lf button'); adm.wait_for_selector('#app:not(.hidden)'); adm.wait_for_timeout(600); adm.screenshot(path=f'{SHOT}/admin.png')
    b.click('[data-tab=open]'); b.wait_for_timeout(4500); bat = b.locator('.jc', has_text='Battery replacement').first.locator('.payout').inner_text(); assert bat == '$134.25', bat; log('mechanic payout updated live', bat)
    x = br.new_context().new_page(); x.goto(BASE + '/mechanic'); x.fill('#lf [name=email]', 'mike@demo'); x.fill('#lf [name=password]', 'nope'); x.click('#lf button'); expect(x.locator('#lerr')).to_contain_text('Wrong'); log('bad login rejected')
    # reduced motion: reveal content visible without scroll
    rm = br.new_context(**MOB, reduced_motion='reduce').new_page(); rm.goto(BASE + '/'); rm.wait_for_selector('.job'); assert rm.evaluate("getComputedStyle(document.querySelector('.hero h1')).opacity") == '1'; log('reduced motion: content shown instantly')
    br.close(); print('ALL PASS')
