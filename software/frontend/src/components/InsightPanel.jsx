import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { formatKo } from '../lib/dates';

// 달력 옆 '분석' 탭. 서버(/api/insights)가 최근 90일의 감정과 활동·컨디션을 비교해 기준을 넘은 경향만 돌려준다.
// 숫자는 서버가 정해진 규칙으로 계산한다. 이 화면은 보여 주기만 한다.
const sign = (v) => (v > 0 ? `+${v}` : `−${Math.abs(v)}`);

function Finding({ f }) {
  return (
    <li className="finding">
      <p className="finding-head"><b>{f.label}</b> <span className="muted small">({f.count}번)</span></p>
      <div className="finding-chips">
        {f.results.map((r, i) => (
          <span key={i} className={`chip ${r.effect > 0 ? 'up' : 'down'}`}>{r.window} {r.measure_ko} {sign(r.effect)}</span>
        ))}
      </div>
      {f.delayed_note && <p className="finding-note">{f.delayed_note}</p>}
      {f.top_words.length > 0 && <p className="muted small">그때 자주 나온 감정: {f.top_words.join(', ')}</p>}
    </li>
  );
}

export default function InsightPanel({ end }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setData(null); setError('');
    apiRequest(`/api/insights?end=${end}`).then(setData).catch((e) => setError(e.message));
  }, [end]);
  useEffect(() => { load(); }, [load]);

  const backfill = async () => {
    setBusy(true); setError('');
    try { await apiRequest('/api/insights/backfill', { method: 'POST' }); load(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  if (error) return <p className="msg error">{error}</p>;
  if (!data) return <p className="muted small">분석하는 중…</p>;

  return (
    <div className="stack insight">
      <p className="muted small">{formatKo(data.from)} ~ {formatKo(data.to)} (최근 90일)</p>

      {data.status === 'not_enough' ? (
        <div className="help">
          <p>감정 기록이 <b>{data.mood_days}일</b> 있어요. <b>{data.needed_days}일</b>부터 분석해 드릴게요.</p>
          <p className="muted small">기록이 많을수록 우연과 진짜 경향을 더 잘 구분할 수 있어요.</p>
        </div>
      ) : data.findings.length ? (
        <>
          <p className="muted small">평소(기분 {data.baseline.pleasant} · 에너지 {data.baseline.energy})와 비교했어요. 10점 기준이에요.</p>
          <ul className="finding-list">{data.findings.map((f) => <Finding key={f.key} f={f} />)}</ul>
        </>
      ) : (
        <p>아직 뚜렷한 경향은 없어요. 기록이 더 쌓이면 보여 드릴게요.</p>
      )}

      {!data.keyword_consent && (
        <p className="help small">설정에서 <b>AI 기록 분석</b>을 켜면 일기 속 활동(친구 만남, 공부, 아픔 등)도 함께 분석해요. <Link to="/settings">설정으로</Link></p>
      )}
      {data.keyword_consent && data.pending_keywords > 0 && (
        <button type="button" className="btn ghost full" disabled={busy} onClick={backfill}>
          {busy ? '분석하는 중…' : `아직 분석하지 않은 일기 ${data.pending_keywords}개 분석하기`}
        </button>
      )}
      <p className="muted small">함께 나타난 경향이지 원인이나 진단이 아니에요. 가까운 날에 여러 일이 겹치면 여파가 섞일 수 있어요.</p>
    </div>
  );
}
