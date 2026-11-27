"""Render favicons from public/assets/brand/mark.svg and an OG image from the running site.

Usage (from the project root, with `npm run build && npx vite preview --port 4173` running):
    python3 scripts/brand_assets.py [base_url]

Writes public/assets/brand/{favicon-32,apple-touch-icon,icon-192,icon-512,og}.png.
Needs Python Playwright and a Chrome/Chromium binary (CHROME env var or /usr/bin/google-chrome).
"""
import asyncio, os, sys
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / 'public' / 'assets' / 'brand'
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')


async def main():
    svg = (BRAND / 'mark.svg').read_text()
    async with async_playwright() as p:
        kw = {'executable_path': CHROME} if Path(CHROME).exists() else {}
        b = await p.chromium.launch(args=['--no-sandbox'], **kw)
        for name, size in [('favicon-32.png', 32), ('apple-touch-icon.png', 180), ('icon-192.png', 192), ('icon-512.png', 512)]:
            page = await b.new_page(viewport={'width': size, 'height': size})
            sized = svg.replace('<svg ', f'<svg width="{size}" height="{size}" ', 1)
            await page.set_content(f'<html><body style="margin:0;background:transparent">{sized}</body></html>')
            await page.screenshot(path=str(BRAND / name), omit_background=True)
            await page.close()
        # OG image: the live hero at 1200×630 (2× for sharpness, saved at 1200×630).
        page = await b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
        await page.goto(BASE + '/', wait_until='networkidle')
        await page.wait_for_timeout(2500)
        await page.screenshot(path=str(BRAND / 'og.png'))
        await b.close()
    print('wrote', ', '.join(sorted(x.name for x in BRAND.glob('*.png'))))


asyncio.run(main())
