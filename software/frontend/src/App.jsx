import React from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import Art from './components/Art';
import BallFloor from './components/BallFloor';
import ThemeToggle from './components/ThemeToggle';
import TabBar from './components/TabBar';
import CalendarPage from './pages/CalendarPage';
import ConsentPage from './pages/ConsentPage';
import DayDetailPage from './pages/DayDetailPage';
import FeedbackPage from './pages/FeedbackPage';
import GraphPage from './pages/GraphPage';
import LoginPage from './pages/LoginPage';
import SettingsPage from './pages/SettingsPage';
import TodayPage from './pages/TodayPage';

// PC(넓은 화면)에서는 위쪽 가운데 메뉴를, 폰에서는 아래 메뉴(TabBar)를 쓴다. 어느 쪽을 보일지는 styles.css 가 화면 너비로 정한다.
const TOP_MENU = [
  { to: '/', label: 'today', end: true },
  { to: '/calendar', label: 'calendar' },
  { to: '/graph', label: 'graph' },
];

function TopNav() {
  return (
    <nav className="topnav" aria-label="메뉴">
      <div className="topnav-links">
        {TOP_MENU.map((m) => (
          <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => (isActive ? 'topnav-link active' : 'topnav-link')}>{m.label}</NavLink>
        ))}
      </div>
      {/* 메뉴 아래 손글씨 밑줄 */}
      <svg className="topnav-swoosh" viewBox="0 0 440 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M6 30c10-9 32-12 34-4 2 7-22 8-18 1 4-6 40-8 80-9 90-2 200-2 330-14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </nav>
  );
}

function MainApp() {
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="MoodNote 홈"><img className="logo" src="/art/ui/logo.png" alt="MoodNote" height="38" draggable="false" /></Link>
        <TopNav />
        <div className="top-actions">
          <ThemeToggle />
          <Link to="/settings" className="art-btn" aria-label="설정"><Art name="icon-settings" size={36} /></Link>
        </div>
      </header>
      <main className="content">
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/detail/:date" element={<DayDetailPage />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="*" element={<TodayPage />} />
        </Routes>
      </main>
      <BallFloor />
      <TabBar />
    </div>
  );
}

// 로그인 → (동의 안 했으면) 동의 → 메인 순서로 화면을 고른다.
export default function App() {
  const { token, loading, error, retry, consents, logout } = useAuth();
  if (!token) return <LoginPage />;
  if (loading) return <main className="auth"><p className="muted">불러오는 중…</p></main>;
  if (error || !consents) {
    return (
      <main className="auth">
        <p className="msg error">{error || '정보를 불러오지 못했어요.'}</p>
        <button className="btn primary full" onClick={retry}>다시 시도</button>
        <button className="btn ghost full" onClick={logout}>로그아웃</button>
      </main>
    );
  }
  if (!consents.diary_storage.granted) return <ConsentPage />;
  return <MainApp />;
}
