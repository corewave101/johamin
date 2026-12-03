import { useEffect, useRef } from 'react';

/**
 * 원문 준비 안내(7.10.0~): 저작권 때문에 작품 원문을 넣지 않은 덱(textNotice)에 들어오면 가로 안내처럼 화면 가득 띄운다.
 * 아무 키나 버튼으로 닫힌다. 문학 문제는 장면을 풀어 썼으니, 교과서나 학습지를 옆에 펴 두게 한다.
 */
export default function TextbookNotice({ onContinue, deckName }: { onContinue: () => void; deckName: string }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { button.current?.focus(); }, []);
  useEffect(() => {
    // The menu underneath listens to arrow keys on window; while the notice is up, a key only dismisses it.
    const onKey = (event: KeyboardEvent) => { event.preventDefault(); event.stopImmediatePropagation(); onContinue(); };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onContinue]);
  return <div className="rotate-notice textbook-notice" role="dialog" aria-modal="true" aria-labelledby="textbook-notice-title">
    <div className="textbook-notice-book" aria-hidden="true"><i /><i /></div>
    <h2 id="textbook-notice-title">지문을 준비해 주세요</h2>
    <p>{deckName} 문학 문제는 지문이 필요할 수 있어요.<br />저작권 때문에 작품 원문은 넣지 않았어요.<br />교과서나 학습지를 옆에 펴 두세요.</p>
    <button type="button" ref={button} onClick={onContinue}>준비됐어요</button>
  </div>;
}
