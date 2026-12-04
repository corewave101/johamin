/**
 * 옛한글 글자 간격 지키기(7.10.2~).
 * Safari(아이패드 · 아이폰 · 맥)는 letter-spacing을 코드 포인트마다 뒤에 넣는다. 그래서 첫가끝 자모로 적은 옛한글
 * (ᄆᆞᄅᆞ미 같은 글자)의 가운뎃소리 · 끝소리가 옆으로 밀려 글자가 깨진다(아래아가 밀림). Chromium은 글자 덩어리째 띄워서 PC에선 멀쩡하다.
 * 그래서 옛한글이 든 글을 바로 품은 요소에 data-yet을 붙이고, CSS(app/globals.css)가 그 요소만 글자 간격을 0으로 둔다.
 * 카드는 DB에서 오고 여러 화면(문제 · 해설 · 지문 · 연습)에 그려지므로, 화면마다 고치지 않고 문서 전체를 지켜본다.
 */
export const OLD_HANGUL = /[ᄀ-ᇿꥠ-꥿ힰ-퟿〮〯]/;

const hasOwnOldHangul = (el: Element) => Array.from(el.childNodes).some(node => node.nodeType === Node.TEXT_NODE && OLD_HANGUL.test((node as Text).data));

const mark = (el: Element | null) => {
  if (!el) return;
  if (hasOwnOldHangul(el)) { if (!el.hasAttribute('data-yet')) el.setAttribute('data-yet', ''); }
  else if (el.hasAttribute('data-yet')) el.removeAttribute('data-yet');
};

const scan = (node: Node) => {
  if (node.nodeType === Node.TEXT_NODE) { mark(node.parentElement); return; }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, { acceptNode: text => OLD_HANGUL.test((text as Text).data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  for (let text = walker.nextNode(); text; text = walker.nextNode()) mark(text.parentElement);
};

let watching = false;
/** 앱이 뜰 때 한 번 부른다(app/main.tsx, dev/game.tsx). 글이 바뀌면 data-yet을 다시 붙이거나 뗀다. */
export function guardOldHangulSpacing(root: Node = document.body) {
  if (watching || typeof MutationObserver === 'undefined') return;
  watching = true;
  scan(root);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') { mark(record.target.parentElement); continue; }
      if (record.target.nodeType === Node.ELEMENT_NODE) mark(record.target as Element);
      record.addedNodes.forEach(scan);
    }
  }).observe(root, { subtree: true, childList: true, characterData: true });
}
