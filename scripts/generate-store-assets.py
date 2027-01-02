"""Render the local demo and promo tiles in Chromium with Python Playwright."""
import base64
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


ICON = (ROOT / 'icons/mark.svg').read_text()
DRAFT = ("We planned to open the library on Monday. Then the rain came through "
         "the roof. By noon, six neighbors had arrived with buckets and a plan "
         "to move the books into the old schoolhouse.")


def capture(name, title, copy, note, tint, zoom=1.17):
    """Pair a real popup capture with explanatory text outside the extension."""
    page.mouse.move(0, 0)
    page.wait_for_function('''() => {
        const f = document.querySelector("iframe");
        return f.clientHeight === f.contentDocument.body.offsetHeight;
    }''')
    image = popup.locator('main').screenshot()
    encoded = base64.b64encode(image).decode()
    board.set_content(f"""
    <style>
      * {{box-sizing:border-box}}
      body {{margin:0;color:#19201d;background:#f7f7ef;font:26px/1.4 Arial,sans-serif}}
      header {{position:absolute;top:76px;left:80px;display:flex;align-items:center;
               gap:14px;font-size:29px;letter-spacing:-1px;font-weight:bold}}
      svg {{width:48px}}
      article {{position:absolute;left:80px;top:205px;width:550px}}
      h1 {{font:normal 76px/1.02 Georgia,serif;letter-spacing:-3px;margin:0 0 34px}}
      p {{max-width:500px;color:#39443d;margin:0}}
      footer {{position:absolute;left:80px;bottom:80px;width:505px;font-size:21px;
               padding-top:20px;border-top:1px solid #b9c0b6;color:#465449}}
      aside {{position:absolute;right:0;top:0;width:610px;height:800px;background:{tint};
              display:grid;place-items:center}}
      img {{width:{376*zoom}px;border-radius:16px;box-shadow:0 16px 38px #15201727}}
    </style>
    <header>{ICON}AI-o-Meter</header>
    <article><h1>{title}</h1><p>{copy}</p></article>
    <footer>{note}</footer><aside><img src="data:image/png;base64,{encoded}"></aside>
    """)
    board.locator('img').evaluate('img => img.decode()')
    assert board.evaluate('''() => {
        const rect = tag => document.querySelector(tag).getBoundingClientRect();
        return rect("img").top > 20 && rect("article").bottom + 24 < rect("footer").top;
    }'''), name
    board.screenshot(path=OUT / f'screenshot-{name}.png')


def promo(name, width, height, wave):
    board.set_viewport_size({'width': width, 'height': height})
    board.set_content(f"""
    <style>
      body {{margin:0;background:#181c1b;color:#f5f7ed;font-family:Arial,sans-serif;
             display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh}}
      h1 {{display:flex;align-items:center;gap:.3em;font-size:6vw;margin:0;letter-spacing:-.04em}}
      svg {{width:1.2em}}
      section {{display:flex;align-items:center;justify-content:space-between;width:78vw;height:13vw;margin:2vw 0}}
      i {{background:#525c57;border-radius:1vw;width:.66vw}}
      .lit {{background:#bcf579}} .warm {{background:#ffbe66}} .hot {{background:#ff8a73}}
      p {{font-size:3vw;margin:0;color:#e5eadf}}
      @media(max-width:500px){{h1{{font-size:10vw}}p{{font-size:4.5vw}}section{{margin:6vw 0}}}}
    </style>
    <h1>{ICON}AI-o-Meter</h1>
    <section>{wave}</section><p>Spot AI writing patterns as you read</p>
    """)
    board.screenshot(path=OUT / f'{name}-promo-tile.png')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    viewport = {'width': 1280, 'height': 800}
    board = browser.new_page(viewport=viewport)
    page = browser.new_page(viewport=viewport, device_scale_factor=2)
    page.set_default_timeout(5000)
    page.route('**/*', local_resource)
    page.goto(ORIGIN + '/test/test-page.html')
    popup = page.frame_locator('iframe')
    popup.locator('.score').filter(has_text='62/ 100').wait_for()
    wave = popup.locator('.ruler i').evaluate_all(
        'bars => bars.map(b => b.outerHTML.replace(b.style.height, parseFloat(b.style.height)/5+"vw")).join("")')
    capture('1-read', 'Spot AI writing<br>patterns as<br>you read',
            'Open AI-o-Meter on an article to see which writing habits stand out. No copying or switching tabs.',
            'A score of 62 means mixed patterns. It doesn’t mean AI wrote 62% of the article.', '#d7edc7')
    popup.locator('summary').first.click()
    assert 'delve into' in popup.locator('details[open] p').inner_text()
    capture('2-signals', 'What raised<br>the score?',
            'Open Stock phrases to see matches like “delve into” and how much they count toward the score.',
            'Explore all six signals, from sentence length to repeated paragraph openings.', '#f6dfb9')
    popup.locator('#mode').click()
    popup.locator('#draft').fill(DRAFT)
    popup.locator('#draft').blur()
    capture('3-draft', 'Check a draft<br>privately',
            'Paste at least 20 words and choose Check text. Your browser runs the analysis on your device.',
            'No account or upload. Keep your original draft elsewhere, as closing the popup clears it.', '#d5e5df', 1.36)
    popup.locator('[data-key=human]').click()
    assert popup.locator('.score').text_content() == '7/ 100'
    capture('4-examples', 'Try a sample.<br>Keep your draft.',
            'See how a journal entry scores, then choose Return to my text to pick up where you left off.',
            'Try Journal, Blog or Report while the popup stays open.', '#d7edc7')
    popup.locator('#returnText').click()
    assert popup.locator('#draft').input_value() == DRAFT
    promo('small', 440, 280, wave)
    promo('marquee', 1400, 560, wave)
    browser.close()
