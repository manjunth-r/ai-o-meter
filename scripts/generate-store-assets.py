"""Render the local demo and promo tiles in Chromium with Python Playwright."""
import shutil
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'store-assets'
OUT.mkdir(exist_ok=True)
ORIGIN = 'https://demo.example'


def local_resource(route):
    path = urlsplit(route.request.url).path
    file = (ROOT / path.lstrip('/')).resolve()
    if file.is_relative_to(ROOT) and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def promo(page, name, width, height, wave):
    page.set_viewport_size({'width': width, 'height': height})
    page.set_content(f"""
    <style>
      body {{margin:0;background:#181c1b;color:#f5f7ed;font-family:Arial,sans-serif;
             display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh}}
      h1 {{display:flex;align-items:center;gap:.3em;font-size:7vw;margin:0;letter-spacing:-.04em}}
      svg {{width:1.3em}}
      section {{display:flex;align-items:center;justify-content:space-between;width:78vw;height:14vw;margin:2vw 0}}
      i {{background:#525c57;border-radius:1vw;width:.66vw}}
      .lit {{background:#bcf579}} .warm {{background:#ffbe66}} .hot {{background:#ff8a73}}
      p {{font-size:3.2vw;margin:0;color:#d3d8d1}}
      @media(max-width:500px){{h1{{font-size:10vw}}p{{font-size:4.5vw}}section{{margin:6vw 0}}}}
    </style>
    <h1>{(ROOT / 'icons/mark.svg').read_text()}AI-o-Meter</h1>
    <section>{wave}</section><p>Six writing signals. All on your device.</p>
    """)
    page.screenshot(path=OUT / f'{name}-promo-tile.png')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    page.set_default_timeout(5000)
    page.route('**/*', local_resource)
    page.goto(ORIGIN + '/test/test-page.html')
    popup = page.frame_locator('iframe')
    for key, score, filename in [('human', 7, '1-human'), ('mixed', 62, '2-mixed'), ('robot', 81, '3-ai')]:
        page.click(f'[data-key="{key}"]')
        popup.locator('.score').filter(has_text=f'{score}/ 100').wait_for()
        page.mouse.move(0, 0)
        page.wait_for_function('document.querySelector("iframe").height < 600')
        assert page.evaluate('document.body.scrollHeight <= innerHeight'), key
        page.screenshot(path=OUT / f'screenshot-{filename}.png')
        if key == 'mixed':
            wave = popup.locator('.ruler i').evaluate_all(
                'bars => bars.map(b => b.outerHTML.replace(b.style.height, parseFloat(b.style.height)/5+"vw")).join("")')
    promo(page, 'small', 440, 280, wave)
    promo(page, 'marquee', 1400, 560, wave)
    browser.close()
