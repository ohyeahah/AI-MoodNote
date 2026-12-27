import React from 'react';

// 그래프 화면의 컨디션 아이콘. 시안처럼 얇은 선으로 그리고, 색은 글자색(currentColor)을 따라가서 어두운 모드에서도 보인다.
const PATHS = {
  bed: 'M3 18V6 M3 14h18v4 M21 14v-1.5A3.5 3.5 0 0 0 17.5 9H11v5 M7 12.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z',
  moon: 'M19.5 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 10 10z',
  utensils: 'M7 3v18 M4.5 3v5a2.5 2.5 0 0 0 5 0V3 M17 21V3c-2 1.5-3 4-3 7.5h3',
  bowl: 'M3 11h18a9 7.5 0 0 1-18 0z M8 20.5h8 M9.5 3.5c-1 1 1 2 0 4 M14 3.5c-1 1 1 2 0 4',
  toilet: 'M5 3h6v7H5z M3 10h18c0 4-3 7-7 7h-4c-4 0-7-3-7-7z M9 17l-1 4h8l-1-4',
  shoe: 'M3 15.5h18v3H3z M3 15.5c0-3.5 1-7 2.5-9l3.5 2.5 2-1 1.5 2.5c3.5 1 7 2.3 8.5 5',
  cup: 'M4 8.5h12v5.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16 M8 3c-1 1 1 2 0 3.5 M12 3c-1 1 1 2 0 3.5',
  drop: 'M12 3s6 7 6 11.5a6 6 0 0 1-12 0C6 10 12 3 12 3z',
};

export default function LineIcon({ name, size = 22 }) {
  return (
    <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
