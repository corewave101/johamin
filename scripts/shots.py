"""화면 확인 스크린샷(개발용). 로그인 없이 dev/game.html을 여러 기기 크기로 찍고, 겹치는 버튼을 알려 준다.

    python3 scripts/shots.py                         # 샘플 덱, 패드 가로 · 패드 세로 · 폰
    python3 scripts/shots.py --deck biology-jo-bulk --sizes pad,pc
    python3 scripts/shots.py --answer 4 --click .swipe-exit     # 4장 맞힌 뒤 나가기 눌러서 찍기
    python3 scripts/shots.py --screen menu                      # 과목 메뉴 처음 화면

필요: Python playwright + Chromium (Claude 작업 환경에는 있음). 개발 서버(5175)가 꺼져 있으면 직접 켰다가 끈다.
결과: artifacts/shots/<크기>.png 와, 전부 한 장에 모은 artifacts/shots/sheet.png (Pillow가 있을 때).
AI가 확인할 때는 sheet.png 한 장만 보면 된다(이미지를 여러 장 여는 것보다 훨씬 적게 든다).
"""
import argparse
import os
import socket
import subprocess
import sys
import time
from pathlib import Path

SIZES = {
    'pad': (1180, 820), 'pad-port': (820, 1180), 'phone': (390, 844),
    'phone-land': (844, 390), 'pc': (1440, 900),
    # 4:3 패드(아이패드 9세대 · 에어 13 · 프로 12.9/13 · 미니 가로). Safari 주소창이 있으면 높이가 더 줄어든다.
    'pad43': (1080, 810), 'pad43-port': (810, 1080), 'pad13': (1366, 1024), 'pad-old': (1024, 768), 'mini': (1133, 744),
}
ROOT = Path(__file__).resolve().parent.parent
PORT = 5175
KEYS = {'up': 'ArrowUp', 'down': 'ArrowDown', 'left': 'ArrowLeft', 'right': 'ArrowRight'}

# 지금 카드의 정답 방향(해설 카드가 떠 있으면 'back', 다 풀었으면 'done').
SOLVE = '''() => {
  if (document.querySelector('.swipe-back:not(.swipe-flying)')) return 'back';
  if (document.querySelector('.swipe-complete')) return 'done';
  const q = document.querySelector('.swipe-stack .is-current')?.textContent || '';
  const opts = [...document.querySelectorAll('.swipe-option')].map(o => [o.className.match(/swipe-option-(up|down|left|right)/)[1], o.querySelector('span').textContent]);
  const texts = opts.map(o => o[1]);
  const c = window.__johaminDev.cards.find(c => q.includes(c.question) && Object.values(c.answers).every(a => texts.includes(a)));
  return c ? opts.find(o => o[1] === c.answers[c.correct])[0] : 'unknown';
}'''

# 화면에 떠 있는 고정 버튼 · 칩끼리, 그리고 진행 막대 · 보기 · 카드와 겹치는지. 화면 전체를 덮는 배경 · 가림막은 뺀다.
OVERLAP = '''() => {
  const W = innerWidth, H = innerHeight;
  const seen = el => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.05; };
  const els = [...document.querySelectorAll('body *')].filter(el => {
    const s = getComputedStyle(el);
    if (!(s.position === 'fixed' || el.matches('.swipe-deck-bar, .swipe-option, .swipe-stack, .figure-card, .passage-card'))) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 4 && r.height >= 4 && !(r.width > W * .9 && r.height > H * .9) && seen(el);
  });
  const name = el => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '');
  const out = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.contains(b) || b.contains(a)) continue;
    const r = a.getBoundingClientRect(), t = b.getBoundingClientRect();
    const w = Math.min(r.right, t.right) - Math.max(r.left, t.left), h = Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top);
    if (w > 2 && h > 2) out.push(`${name(a)} ↔ ${name(b)} (${Math.round(w)}×${Math.round(h)}px)`);
  }
  return out;
}'''


def server_up():
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(('127.0.0.1', PORT)) == 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--deck', help='덱 id (없으면 샘플 덱)')
    ap.add_argument('--screen', choices=['game', 'menu'], default='game')
    ap.add_argument('--n', type=int, help='카드 앞에서부터 n장만')
    ap.add_argument('--only', choices=['figure', 'passage'], help='그림 카드만 / 지문 카드만')
    ap.add_argument('--sizes', default='pad,pad-port,phone', help='쉼표로: ' + ', '.join(SIZES))
    ap.add_argument('--wait', type=float, default=1.0, help='들어온 뒤 찍기까지 기다리는 초')
    ap.add_argument('--answer', type=int, default=0, help='먼저 n장을 맞히고 찍기(연속 정답 화면)')
    ap.add_argument('--click', help='찍기 전에 누를 CSS 선택자 (예: .swipe-exit)')
    ap.add_argument('--out', default=str(ROOT / 'artifacts' / 'shots'))
    args = ap.parse_args()

    from playwright.sync_api import sync_playwright

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    query = [f'screen={args.screen}'] if args.screen == 'menu' else []
    if args.deck: query.append(f'deck={args.deck}')
    if args.n: query.append(f'n={args.n}')
    if args.only: query.append(f'only={args.only}')
    url = f'http://127.0.0.1:{PORT}/dev/game.html' + ('?' + '&'.join(query) if query else '')

    vite = None
    if not server_up():
        vite = subprocess.Popen(['npx', 'vite', '--port', str(PORT), '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(60):
            if server_up(): break
            time.sleep(0.5)
        else:
            sys.exit('개발 서버(5175)를 켜지 못했어요. npm ci를 했는지 확인하세요.')

    shots = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for name in args.sizes.split(','):
                w, h = SIZES[name.strip()]
                ctx = browser.new_context(viewport={'width': w, 'height': h}, has_touch=name.startswith(('pad', 'phone')))
                page = ctx.new_page()
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                # 바깥 주소(글꼴 CDN 등)가 막힌 건 작업 환경 탓이라 빼고, 이 사이트 파일이 안 열린 것만 알린다.
                page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and not m.text.startswith('Failed to load resource') else None)
                page.on('requestfailed', lambda r: errors.append('안 열림: ' + r.url) if r.url.startswith(f'http://127.0.0.1:{PORT}') else None)
                page.goto(url, wait_until='networkidle')
                for _ in range(args.answer * 2 + 4 if args.answer else 0):
                    d = page.evaluate(SOLVE)
                    if d in ('done', 'unknown'): break
                    if d != 'back' and page.evaluate("+document.querySelector('.streak-flame strong')?.textContent || 0") >= args.answer: break
                    page.keyboard.press('ArrowUp' if d == 'back' else KEYS[d])
                    time.sleep(0.45)
                if args.click:
                    page.click(args.click)
                time.sleep(args.wait)
                path = out / f'{name}.png'
                page.screenshot(path=str(path))
                shots.append((name, path))
                overlaps = page.evaluate(OVERLAP)
                print(f'[{name} {w}×{h}] {path.relative_to(ROOT) if path.is_relative_to(ROOT) else path}')
                print('  겹침: ' + ('없음' if not overlaps else '\n    '.join([''] + overlaps)))
                if errors: print('  콘솔 오류: ' + ' | '.join(errors[:5]))
                ctx.close()
            browser.close()
    finally:
        if vite: vite.terminate()

    try:
        from PIL import Image, ImageDraw
    except ImportError:
        return
    tiles = []
    for name, path in shots:
        im = Image.open(path).convert('RGB')
        im.thumbnail((10_000, 420))
        tiles.append((name, im))
    gap = 12
    sheet = Image.new('RGB', (sum(t.width for _, t in tiles) + gap * (len(tiles) + 1), 420 + gap * 2 + 16), (24, 20, 18))
    x = gap
    draw = ImageDraw.Draw(sheet)
    for name, im in tiles:
        draw.text((x, 4), name, fill=(255, 255, 255))
        sheet.paste(im, (x, gap + 16))
        x += im.width + gap
    sheet.save(out / 'sheet.png')
    print(f'모아 보기: {out / "sheet.png"}')


if __name__ == '__main__':
    main()
