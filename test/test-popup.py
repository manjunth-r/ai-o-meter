"""Run with Python Playwright and Chromium. Exercise the real popup with fake tab events."""
import base64
import re
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
popup = root / "popup"
html = (popup / "popup.html").read_text()
html = re.sub(r'<link[^>]+>', '<style>' + (popup / 'popup.css').read_text() + '</style>', html)
html = html.replace('../icons/mark.svg', 'data:image/svg+xml;base64,' +
                    base64.b64encode((root / 'icons/mark.svg').read_bytes()).decode())
mock = """
window.chrome = window.chrome || {};
window.chrome.tabs = {
  query: async () => [{id:1,url:'https://reader.example'}],
  sendMessage: async () => ({result:analyzeText(SAMPLE_TEXTS.mixed,'reader.example')}),
  onUpdated:{addListener(fn){window.onUpdate=fn}}
};
window.chrome.runtime = {onMessage:{addListener(fn){window.onResult=fn}}};
"""
html = html.replace('<head>', '<head><script>' + mock + '</script>')
html = re.sub(r'<script src="([^"]+)"></script>',
              lambda m: '<script>' + (popup / m[1]).read_text() + '</script>', html)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    # Simulate the initial measurement Chrome uses to size its action popup.
    for scale in (1, 2):
        probe = browser.new_page(viewport={"width": 164, "height": 600},
                                 device_scale_factor=scale)
        probe.set_content(html)
        for state in ("renderAnalysis(null)", "renderAnalysis(null, 'loading')",
                      "renderAnalysis(null, 'blocked')", "renderAnalysis(analyzeText('short'))",
                      "renderAnalysis(analyzeText(SAMPLE_TEXTS.mixed))", "edit()"):
            probe.set_viewport_size({"width": 164, "height": 600})
            probe.evaluate(state)
            width = probe.evaluate("document.documentElement.scrollWidth")
            assert width == 376, (scale, state, width)
            probe.set_viewport_size({"width": width, "height": 600})
            assert probe.evaluate("document.documentElement.scrollWidth === innerWidth")
            assert probe.locator("main").bounding_box()["height"] <= 600
            for selector in ("header strong", "#mode", "footer"):
                assert probe.locator(selector).evaluate("""element => {
                    const range = document.createRange();
                    range.selectNodeContents(element.lastChild);
                    return range.getClientRects().length === 1;
                }"""), (scale, state, selector)
        probe.close()
    print("PASS: popup width and single-line labels at 1x and 2x")
    page = browser.new_page(viewport={"width": 376, "height": 600})
    page.set_default_timeout(2500)
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: requests.append(req.url))
    page.set_content(html)
    assert page.text_content('#source') == 'reader.example'
    assert page.locator('.ruler i').count() == 75
    assert page.locator('main').bounding_box()['height'] <= 600
    assert page.evaluate("document.images[0].naturalWidth > 0")
    page.focus('summary')
    for i in range(6):
        page.keyboard.press('Enter')
        assert page.locator('details').nth(i).evaluate('e=>e.open')
        page.keyboard.press('Tab')
    page.click('#mode')
    page.fill('#draft', 'test ' * 19)
    assert page.is_disabled('#check')
    draft = '  My own draft.\n\n' + 'word ' * 17
    page.fill('#draft', draft)
    assert page.is_enabled('#check')
    for key, score in [('human', 7), ('mixed', 62), ('robot', 81)]:
        page.click(f'[data-key="{key}"]')
        page.evaluate("onResult({type:'PAGE_ANALYZED',result:null},{tab:{id:1}})")
        assert page.text_content('.score') == f'{score}/ 100'
        page.get_by_text('Return to my text').click()
        assert page.input_value('#draft') == draft
        assert page.evaluate('document.activeElement.id') == 'draft'
    page.click('#check')
    assert page.text_content('#words') == '20 words'
    page.click('#mode')
    assert page.text_content('#source') == 'reader.example'
    assert not page.locator('#returnText').count()
    page.evaluate("onUpdate(1,{status:'loading'})")
    assert not page.locator('.score').count()
    page.evaluate("onResult({type:'PAGE_ANALYZED',result:analyzeText('short')},{tab:{id:1}})")
    assert page.text_content('h1') == 'Too little text'
    page.click('#mode')
    assert page.input_value('#draft') == draft
    assert not errors, errors
    assert not [url for url in requests if url.startswith('http')]
    print('PASS: popup, keyboard, draft preservation, navigation and local analysis')
