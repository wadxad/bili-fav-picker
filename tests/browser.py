from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

ext = str(Path(__file__).resolve().parents[1] / 'extension')
with TemporaryDirectory() as temp, sync_playwright() as p:
    c = p.chromium.launch_persistent_context(temp, channel='chromium', headless=True,
        args=['--disable-extensions-except=' + ext, '--load-extension=' + ext])
    settings = c.new_page()
    settings.goto('chrome://extensions/')
    item = settings.locator('extensions-item').filter(has_text='Bili Fav Picker').first
    settings.goto('chrome-extension://' + item.get_attribute('id',timeout=5000) + '/settings.html')
    page = c.new_page()
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8',body="""
    <h1 class="video-title">星光电台</h1>
    <a class="up-name" href="//space.bilibili.com/123456/">投稿人</a>
    <button class="video-fav" onclick="setTimeout(()=>panel.hidden=false,120)">收藏</button>
    <div class="collection-m-exp" id="panel" hidden><ul class="group-list">
    <li><label><input type="checkbox" checked>默认收藏夹</label></li>
    <li><label><input type="checkbox"><span class="fav-title">星光电台</span></label></li>
    <li><label><input type="checkbox">月亮台<span class="count">1/100</span></label></li>
    </ul></div>"""))
    page.goto('https://www.bilibili.com/video/BV1xxxxxxxxx/')
    boxes = page.locator('input')
    def check(title, n):
        page.evaluate("""title=>{panel.hidden=true;document.querySelector('h1').textContent=title;
        document.querySelectorAll('input').forEach((e,i)=>e.checked=i===0)}""",title)
        page.click('.video-fav')
        page.wait_for_selector('#panel')
        if n:
            expect(boxes.nth(n)).to_be_checked(timeout=2500)
        page.wait_for_timeout(350)
        assert boxes.evaluate_all('es=>es.map(e=>e.checked)') == [True,n==1,n==2], title

    check('【星光电台】翻唱',1)
    boxes.nth(1).uncheck()
    page.wait_for_timeout(300)
    assert not boxes.nth(1).is_checked()
    check('星光电台和月亮台',0)
    settings.locator('#file').set_input_files(dict(name='demo.txt',mimeType='text/plain',
        buffer='小星 = 星光电台'.encode()))
    expect(settings.locator('#rules')).to_have_value('小星 = 星光电台')
    settings.click('#save')
    expect(settings.locator('#status')).to_contain_text('已保存')
    check('小星翻唱',1)
    settings.fill('#rules','UID:123456 = 月亮台')
    settings.click('#save')
    check('星光电台',2)
    page.evaluate("document.querySelectorAll('input')[2].disabled=true")
    check('星光电台',0)
    page.evaluate("document.querySelectorAll('input')[2].disabled=false")
    settings.uncheck('#enabled')
    settings.click('#save')
    check('月亮台',0)
    c.close()
    print('Browser OK')
