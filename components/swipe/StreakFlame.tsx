import type { CSSProperties } from 'react';

/** 연속 정답이 많을수록 불꽃이 크고 붉어진다. 문제 화면 칩과 나가기 확인창이 같이 쓴다. */
export const flameStyle = (streak: number) => {
  const heat = Math.min(streak, 20) / 20;
  return { '--flame-scale': 0.7 + heat * 0.6, '--flame-color': streak ? `hsl(${30 - heat * 24} 96% 52%)` : '#9297a1', '--flame-glow': `${heat * 10}px`, '--core-color': streak ? `hsl(48 100% ${65 + heat * 30}%)` : '#c2c5cb' } as CSSProperties;
};

export const FlameSvg = () => <svg viewBox="0 0 32 40" aria-hidden="true"><path className="flame-body" d="M17 1C20 11 29 14 29 25C29 34 23 39 16 39C8 39 3 33 3 25C3 19 7 13 11 10C10 17 12 19 14 20C20 14 12 8 17 1Z"/><path className="flame-core" d="M17 20C19 25 23 27 23 31C23 35 20 37 16 37C12 37 9 34 10 30C11 26 15 26 17 20Z"/></svg>;

export default function StreakFlame({ streak }: { streak: number }) {
  return <div className={`streak-flame glass ${streak ? 'is-lit' : 'is-cool'}`} style={flameStyle(streak)} role="status" aria-label={`연속 정답 ${streak}회`}>
    <FlameSvg />
    <strong>{streak}</strong>
  </div>;
}
