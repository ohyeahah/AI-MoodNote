// 밝은/어두운 모드. 처음에는 폰·컴퓨터 설정을 따르고, 버튼을 누르면 그 선택을 이 브라우저에 기억한다.
const KEY = 'moodnote-theme';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (v) => { try { localStorage.setItem(KEY, v); } catch { /* 저장이 막힌 브라우저에서는 이번에만 적용 */ } };

export function applySavedTheme() {
  const saved = read();
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
}

export function currentTheme() {
  const set = document.documentElement.dataset.theme;
  if (set) return set;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  write(next);
  return next;
}
