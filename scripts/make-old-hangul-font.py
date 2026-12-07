# 옛한글 글꼴 만들기(7.13.1~): public/fonts/old-hangul-400.woff2 · old-hangul-700.woff2
#   python3 scripts/make-old-hangul-font.py            # → public/fonts/
# 필요: Noto Sans CJK(데비안 · 우분투 fonts-noto-cjk, /usr/share/fonts/opentype/noto/), Python fonttools + brotli.
# Noto Sans CJK KR(SIL OFL 1.1)에서 옛한글 자모만 떼어 낸다. 라이선스 · 원저작권은 public/fonts/OFL.txt.
# 자모를 한 글자로 모으는 규칙(ljmo · vjmo · tjmo)은 한글 전용 조합기가 있어야 켜진다. 아이패드 Safari(CoreText)는
# 이걸 안 켜서 글자가 흩어진다. 그래서 같은 규칙을 모든 엔진이 기본으로 켜는 ccmp로 옮기고 원래 기능 이름은 지운다.
# (Source Han Sans/Noto CJK의 V · T 자모는 폭 0, 왼쪽으로 당겨 그려져서 바꾸기만 하면 글자가 모인다.)
import sys
from fontTools.ttLib import TTCollection
from fontTools import subset
RANGES = [(0x1100, 0x11FF), (0xA960, 0xA97F), (0xD7B0, 0xD7FF), (0x3165, 0x318E), (0x302E, 0x302F)]
mode = sys.argv[1] if len(sys.argv) > 1 else 'ccmp'   # ccmp(내보낼 것) · none(조합 규칙 없음: 깨진 모습 재현용 · 테스트용)
out_dir = sys.argv[2] if len(sys.argv) > 2 else 'public/fonts'
unicodes = [u for a, b in RANGES for u in range(a, b + 1)]

def to_ccmp(font):
    g = font['GSUB'].table
    recs = g.FeatureList.FeatureRecord
    jamo = sorted({i for r in recs if r.FeatureTag in ('ccmp', 'ljmo', 'vjmo', 'tjmo') for i in r.Feature.LookupListIndex})
    keep = [i for i, r in enumerate(recs) if r.FeatureTag == 'ccmp']
    assert keep, 'ccmp 없음'
    for i in keep: recs[i].Feature.LookupListIndex = jamo; recs[i].Feature.LookupCount = len(jamo)
    remap = {old: new for new, old in enumerate(keep)}
    g.FeatureList.FeatureRecord = [recs[i] for i in keep]; g.FeatureList.FeatureCount = len(keep)
    for sr in g.ScriptList.ScriptRecord:
        for ls in [sr.Script.DefaultLangSys] + [r.LangSys for r in sr.Script.LangSysRecord]:
            if ls is None: continue
            ls.FeatureIndex = [remap[i] for i in ls.FeatureIndex if i in remap]; ls.FeatureCount = len(ls.FeatureIndex)
            if ls.ReqFeatureIndex != 0xFFFF: ls.ReqFeatureIndex = remap.get(ls.ReqFeatureIndex, 0xFFFF)
    tags = [r.FeatureTag for r in g.FeatureList.FeatureRecord]
    assert tags == ['ccmp'] * len(keep), tags
    return len(jamo)

for weight, src in [('400', 'Regular'), ('700', 'Bold')]:
    font = TTCollection(f'/usr/share/fonts/opentype/noto/NotoSansCJK-{src}.ttc').fonts[1]
    opts = subset.Options()
    opts.layout_features = ['ccmp', 'ljmo', 'vjmo', 'tjmo']
    opts.flavor = 'woff2'
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    opts.notdef_outline = True
    opts.hinting = False
    opts.desubroutinize = True
    s = subset.Subsetter(opts); s.populate(unicodes=unicodes); s.subset(font)
    if mode == 'ccmp': n = to_ccmp(font)
    else: del font['GSUB']; n = 0
    style = 'Bold' if weight == '700' else 'Regular'
    fam = 'Johamin Old Hangul'
    for rec in font['name'].names:
        if rec.nameID in (1, 16): rec.string = fam
        elif rec.nameID in (2, 17): rec.string = style
        elif rec.nameID == 3: rec.string = f'{fam} {style} (subset of Noto Sans CJK KR)'
        elif rec.nameID == 4: rec.string = f'{fam} {style}'
        elif rec.nameID == 6: rec.string = f'JohaminOldHangul-{style}'
    cff = font['CFF '].cff; cff.fontNames = [f'JohaminOldHangul-{style}']
    top = cff.topDictIndex[0]
    if hasattr(top, 'FullName'): top.FullName = f'{fam} {style}'
    if hasattr(top, 'FamilyName'): top.FamilyName = fam
    font.flavor = 'woff2'
    path = f'{out_dir}/old-hangul-{weight}.woff2'
    font.save(path)
    print(mode, path, len(font.getGlyphOrder()), 'glyphs,', n, 'lookups in ccmp')
