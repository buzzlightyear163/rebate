"""QA for a site built from the studio template.

Usage (project root, with `npx vite preview --port 4173` running on a fresh build):
    python3 scripts/qa.py [base_url]

Crawls every internal route reachable from the home page at 1265 px (desktop with scrollbar)
and 390 px (mobile) and reports: page errors, horizontal overflow, broken images, hero title
line count, leftover template placeholders. Saves screenshots to qa/ for review.
Exit code 1 if anything fails.
"""
import asyncio, os, re, sys
from pathlib import Path
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = Path(__file__).resolve().parent.parent / 'qa'
PLACEHOLDERS = ['Ocula', 'OCULA', 'YourTokenMintAddress', 'Senvra', 'senvra']
IGNORE_CONSOLE = re.compile(r'Failed to load resource|ERR_|solana|publicnode|osv', re.I)


async def crawl(page):
    seen, queue = set(), ['/']
    while queue and len(seen) < 40:
        path = queue.pop(0)
        if path in seen:
            continue
        seen.add(path)
        await page.goto(BASE + path, wait_until='networkidle')
        await page.wait_for_timeout(300)
        for h in await page.eval_on_selector_all('a[href^="/"]', 'as => as.map(a => a.getAttribute("href"))'):
            p = h.split('#')[0].split('?')[0] or '/'
            if p not in seen and p not in queue:
                queue.append(p)
    return sorted(seen)


async def main():
    OUT.mkdir(exist_ok=True)
    problems = []
    async with async_playwright() as p:
        kw = {'executable_path': CHROME} if Path(CHROME).exists() else {}
        b = await p.chromium.launch(args=['--no-sandbox'], **kw)
        page = await b.new_page(viewport={'width': 1265, 'height': 800})
        routes = await crawl(page)
        await page.close()
        print('routes:', ' '.join(routes))
        for width, height, label in [(1265, 800, 'desktop'), (390, 844, 'mobile')]:
            ctx = await b.new_context(viewport={'width': width, 'height': height}, is_mobile=width < 768, has_touch=width < 768)
            page = await ctx.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and not IGNORE_CONSOLE.search(m.text) else None)
            for r in routes:
                errors.clear()
                await page.goto(BASE + r, wait_until='networkidle')
                await page.wait_for_timeout(1800 if r == '/' else 600)
                info = await page.evaluate("""() => ({
                  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                  wide: [...document.querySelectorAll('main *, header *, footer *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed' && !e.closest('.optical-stage, .closing-aperture, .ambient, .story-visual, .footer-wordmark, pre, .token-strip code') }).slice(0, 3).map(e => e.tagName.toLowerCase() + '.' + (e.className.baseVal ?? e.className)),
                  broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src),
                  text: document.body.innerText,
                  h1: (() => { const h = document.querySelector('.hero-heading h1'); return h ? Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)) : null })(),
                })""")
                tag = f'{label} {r}'
                if errors:
                    problems.append(f'{tag}: errors {errors[:3]}')
                if info['overflow'] > 1:
                    problems.append(f'{tag}: horizontal overflow {info["overflow"]}px {info["wide"]}')
                if info['broken']:
                    problems.append(f'{tag}: broken images {info["broken"]}')
                if info['h1'] and info['h1'] > 2:
                    problems.append(f'{tag}: hero title wraps to {info["h1"]} lines (keep 2)')
                left = [w for w in PLACEHOLDERS if w in info['text']]
                if left:
                    problems.append(f'{tag}: template placeholder text left: {left}')
                if r == '/':
                    await page.screenshot(path=str(OUT / f'home-{label}.png'), full_page=True)
                    await page.screenshot(path=str(OUT / f'home-{label}-top.png'))
            await ctx.close()
        await b.close()
    print('screenshots:', ', '.join(sorted(x.name for x in OUT.glob('*.png'))), '→', OUT)
    if problems:
        print('PROBLEMS:')
        for x in problems:
            print(' -', x)
        sys.exit(1)
    print('QA OK')


asyncio.run(main())
