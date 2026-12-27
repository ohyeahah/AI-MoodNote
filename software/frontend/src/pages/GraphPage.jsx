import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import Art from '../components/Art';
import Ball from '../components/Ball';
import LineIcon from '../components/LineIcon';
import { addDays, daysBetween, formatKo, todayKST } from '../lib/dates';
import { ZONES, ZONE_ORDER } from '../lib/zones';

// ③ 그래프. 왼쪽(폰에서는 위) 감정 그래프, 오른쪽(폰에서는 아래) 컨디션 그래프. 두 칸은 같은 주를 함께 본다.
// 감정: Energy(에너지)와 Pleasant(기분) 하루 평균을 1~10 점수로 두 선으로 그린다.
// 컨디션: 항목마다 하루 하나씩 작은 막대를 그리고, 오른쪽에 이번 주 평균을 적는다.

// 한 번에 일주일씩 보여 준다. 시작 요일과 끝 요일이 같다. (예: 수요일 ~ 다음 수요일 = 8일)
// 7일만 보고 싶으면 SPAN 을 7 로 바꾸면 된다.
const SPAN = 8;
const W = 360, H = 210, L = 14, R = 14, T = 14, B = 34;
const COLORS = { energy: '#6F9FE6', pleasant: '#EE8A98' };          // 시안: 에너지 파랑, 기분 분홍
const ZONE_PASTEL = { red: '#F2998F', yellow: '#F2CC63', blue: '#8DB4EE', green: '#8FD1A2' };
const monthDay = (s) => `${Number(s.slice(5, 7))}월 ${Number(s.slice(8))}일`;

// 컨디션 항목: [키, 이름, 아이콘, 막대 색, 단위, 점수 최댓값(점수형만)]
const CONDS = [
  ['sleep_hours', '수면 시간', 'bed', '#8DB4EE', '시간'],
  ['sleep_score', '수면의 질', 'moon', '#B9A3E3', '점', 5],
  ['meal_count', '끼니 수', 'utensils', '#F2CC63', '끼'],
  ['appetite_score', '식욕', 'bowl', '#8FD1A2', '점', 5],
  ['bowel_score', '배변', 'toilet', '#F2998F', '점', 5],
  ['exercise_minutes', '운동', 'shoe', '#8DB4EE', '분'],
  ['caffeine_cups', '카페인', 'cup', '#8FD1A2', '잔'],
  ['water_cups', '물', 'drop', '#8DB4EE', '잔'],
];
const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

function WeekNav({ from, to, canNext, onMove }) {
  return (
    <div className="week-nav">
      <button type="button" className="art-btn" aria-label="이전 주" onClick={() => onMove(-1)}><Art name="icon-back" size={28} /></button>
      <span className="week-title">{monthDay(from)} – {monthDay(to)}</span>
      <button type="button" className="art-btn" aria-label="다음 주" disabled={!canNext} onClick={() => onMove(1)}><Art name="icon-next" size={28} /></button>
    </div>
  );
}

// 항목 하나의 작은 막대들. 값이 없는 날은 바닥에 짧은 선만 그린다.
function CondBars({ values, max, color, focusIndex }) {
  return (
    <span className="cond-bars" aria-hidden="true">
      {values.map((v, i) => (
        <span key={i} className={v == null ? 'bar empty' : 'bar'}
          style={v == null ? undefined : { height: `${Math.max(12, (v / max) * 100)}%`, background: color, opacity: i === focusIndex ? 1 : 0.55 }} />
      ))}
    </span>
  );
}

export default function GraphPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [picked, setPicked] = useState(null);       // 눌러서 고른 날의 date

  const today = todayKST();
  const [to, setTo] = useState(today);              // 보고 있는 주의 마지막 날
  const from = addDays(to, -(SPAN - 1));
  const canNext = to < today;
  const moveWeek = (dir) => setTo((t) => { const n = addDays(t, dir * 7); return n > today ? today : n; });

  useEffect(() => {
    setPicked(null);
    apiRequest(`/api/mood/graph?from=${from}&to=${to}`)
      .then((d) => { setData(d); setError(''); })
      .catch((e) => { setData(null); setError(e.message); });
  }, [from, to]);

  const ticks = Array.from({ length: SPAN }, (_, i) => addDays(from, i));
  const byDate = useMemo(() => Object.fromEntries((data?.days || []).map((d) => [d.date, d])), [data]);
  const points = useMemo(() => (data?.days || []).filter((d) => d.avg_energy !== null), [data]);
  // 강조할 날: 누른 날, 없으면 이 주에서 가장 최근에 기록한 날
  const focus = picked || (points.length ? points[points.length - 1].date : null);
  const focusDay = focus ? byDate[focus] : null;
  const focusIndex = focus ? daysBetween(from, focus) : -1;

  const x = (date) => L + (daysBetween(from, date) / (SPAN - 1)) * (W - L - R);
  const y = (v) => T + ((10 - v) / 9) * (H - T - B);       // 점수 10 이 맨 위, 1 이 맨 아래
  const line = (key) => points.map((d, i) => `${i ? 'L' : 'M'}${x(d.date).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(' ');

  const condRows = CONDS.map(([key, label, icon, color, unit, scoreMax]) => {
    const values = ticks.map((t) => { const v = byDate[t]?.condition?.[key]; return v == null ? null : Number(v); });
    const got = values.filter((v) => v != null);
    const max = scoreMax || Math.max(1, ...got);
    const avg = got.length ? got.reduce((a, b) => a + b, 0) / got.length : null;
    return { key, label, icon, color, unit, values, max, avg };
  });
  const hasCond = condRows.some((r) => r.avg != null);
  const nav = <WeekNav from={from} to={to} canNext={canNext} onMove={moveWeek} />;

  return (
    <div className="page">
      <div className="page-head">
        <h2>그래프</h2>
        <p className="muted small">지난 일주일의 기록을 한눈에 확인해 보세요.</p>
      </div>
      {error && <p className="msg error" role="alert">{error}</p>}

      <div className="graph-grid">
        <section className="card">
          <h3>감정 그래프</h3>
          {nav}
          <ul className="legend inline" style={{ justifyContent: 'center' }}>
            <li><span className="legend-dot" style={{ background: COLORS.energy }} />에너지</li>
            <li><span className="legend-dot" style={{ background: COLORS.pleasant }} />기분</li>
          </ul>

          <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="에너지와 기분 점수의 변화">
            {[2, 4, 6, 8, 10].map((v) => <line key={v} x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="0.8" />)}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={T} y2={H - B + 4} stroke="var(--line)" strokeDasharray="3 4" />
                {t === focus && <rect className="date-pill" x={x(t) - 13} y={H - 24} width="26" height="20" rx="10" />}
                <text x={x(t)} y={H - 9} textAnchor="middle" className="axis" style={{ fontSize: 12, fontWeight: t === focus ? 800 : 400 }}>{Number(t.slice(8))}</text>
              </g>
            ))}
            <path d={line('avg_energy')} fill="none" stroke={COLORS.energy} strokeWidth="2" strokeLinejoin="round" />
            <path d={line('avg_pleasantness')} fill="none" stroke={COLORS.pleasant} strokeWidth="2" strokeLinejoin="round" />
            {points.map((d) => (
              <g key={d.date} onClick={() => setPicked(d.date)} className="pt">
                {d.date === focus && (
                  <>
                    <circle cx={x(d.date)} cy={y(d.avg_energy)} r="8" fill="none" stroke={COLORS.energy} strokeWidth="1.5" />
                    <circle cx={x(d.date)} cy={y(d.avg_pleasantness)} r="8" fill="none" stroke={COLORS.pleasant} strokeWidth="1.5" />
                  </>
                )}
                <circle cx={x(d.date)} cy={y(d.avg_energy)} r="4.5" fill={COLORS.energy} stroke="var(--card)" strokeWidth="1.5" />
                <circle cx={x(d.date)} cy={y(d.avg_pleasantness)} r="4.5" fill={COLORS.pleasant} stroke="var(--card)" strokeWidth="1.5" />
                <rect x={x(d.date) - 14} y={T} width="28" height={H - T - B} fill="transparent" />
              </g>
            ))}
          </svg>
          {data && !points.length && <p className="muted small">이 기간에 감정 기록이 없어요.</p>}

          {data && (
            <>
              <h3>구역별 기록 수</h3>
              <ul className="zone-count">
                {ZONE_ORDER.map((z) => (
                  <li key={z}><span><span className="legend-dot" style={{ background: ZONE_PASTEL[z] }} />{ZONES[z].label}</span><b>{data.zone_counts[z]}</b></li>
                ))}
              </ul>
            </>
          )}

          {focusDay && focusDay.entries.length > 0 && (
            <div className="picked-day">
              <div>
                <p className="muted small">{picked ? '선택한 날짜' : '가장 최근 기록'}</p>
                <p><b>{formatKo(focus)}</b> <span className="small">{focusDay.entries.map((e) => e.word_ko).join(', ')}</span></p>
                <p className="muted small">에너지 {focusDay.avg_energy} · 기분 {focusDay.avg_pleasantness}</p>
              </div>
              <div className="picked-balls">{focusDay.entries.map((e, i) => <Ball key={i} id={e.mood_word_id} size={30} />)}</div>
            </div>
          )}
          {points.length > 0 && <p className="muted small">점을 누르면 그날의 감정을 볼 수 있어요.</p>}
        </section>

        <section className="card">
          <h3>컨디션 그래프</h3>
          {nav}
          <ul className="cond-rows">
            {condRows.map((r) => (
              <li key={r.key} className="cond-row">
                <LineIcon name={r.icon} />
                <span className="cond-name">{r.label}</span>
                <CondBars values={r.values} max={r.max} color={r.color} focusIndex={focusIndex} />
                <span className="cond-val">{r.avg == null ? '–' : `${fmt(Math.round(r.avg * 10) / 10)}${r.unit}`}</span>
              </li>
            ))}
          </ul>
          <p className="muted small">{hasCond ? '오른쪽 숫자는 이 기간에 적은 날들의 평균이에요.' : '이 기간에 컨디션 기록이 없어요.'}</p>
        </section>
      </div>
    </div>
  );
}
