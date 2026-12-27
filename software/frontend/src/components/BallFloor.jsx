import React from 'react';
import Ball from './Ball';

// 화면 맨 아래에 흩어져 있는 감정 구슬(장식). 기존 구슬 그림 중 연한 것(약한 감정)만 쓴다.
// [가로 위치 %, 크기 px, 바닥에서 띄운 높이 px, 구슬 번호]
const BALLS = [
  [1, 34, 6, 44], [5, 26, 30, 36], [9, 38, 2, 56], [14, 28, 22, 65], [18, 34, 4, 46], [23, 24, 34, 35],
  [27, 36, 8, 66], [32, 28, 28, 54], [36, 40, 2, 37], [41, 26, 18, 45], [45, 34, 6, 57], [50, 30, 30, 64],
  [54, 38, 4, 47], [59, 26, 22, 34], [63, 34, 8, 67], [68, 30, 30, 55], [72, 38, 2, 36], [77, 26, 20, 44],
  [81, 34, 6, 56], [86, 28, 30, 65], [90, 38, 4, 46], [95, 30, 18, 57],
];

export default function BallFloor() {
  return (
    <div className="ball-floor" aria-hidden="true">
      {BALLS.map(([left, size, bottom, id], i) => (
        <span key={i} style={{ left: `${left}%`, bottom, width: size, height: size }}><Ball id={id} size={size} /></span>
      ))}
    </div>
  );
}
