import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../config/supabaseClient';

const PAGE_LABELS = {
  theory_learn: '이론 개념학습',
  theory_quiz: '이론 기출학습',
  coding_learn: '코딩 개념학습',
  coding_hist: '코딩 기출학습',
  'past_wrong-concepts': '오답노트 (개념)',
  'past_wrong-problems': '오답노트 (문제)',
};
const PAGE_ORDER = Object.keys(PAGE_LABELS);

function pageLabel(page) {
  return PAGE_LABELS[page] || page;
}

function formatDuration(sec) {
  if (!sec) return '0분';
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  if (h > 0) return m > 0 ? `${h}시간 ${m}분` : `${h}시간`;
  if (m > 0) return `${m}분`;
  return `${sec}초`;
}

function formatLastSeen(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const diffDay = Math.floor(diffMs / 86400000);
  if (diffDay <= 0) return '오늘';
  if (diffDay === 1) return '어제';
  if (diffDay < 30) return `${diffDay}일 전`;
  return d.toLocaleDateString('ko-KR');
}

function formatDateTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('ko-KR', {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function Bar({ value, max }) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="activity-bar-row">
      <div className="activity-bar-track">
        <div className="activity-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="activity-bar-value">{formatDuration(value)}</span>
    </div>
  );
}

export default function AdminActivityDashboard() {
  const [loading, setLoading] = useState(true);
  const [visits, setVisits] = useState([]);
  const [users, setUsers] = useState([]);
  const [loginEvents, setLoginEvents] = useState([]);
  const [sortKey, setSortKey] = useState('total');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    (async () => {
      const [visitRes, userRes, loginRes] = await Promise.all([
        supabase.from('page_visits').select('user_id, page, duration_sec, entered_at'),
        supabase.from('users').select('id, name, email'),
        supabase.from('login_history').select('id, user_id, event, created_at').order('created_at', { ascending: false }).limit(200),
      ]);
      setVisits(visitRes.data || []);
      setUsers(userRes.data || []);
      setLoginEvents(loginRes.data || []);
      setLoading(false);
    })();
  }, []);

  const usersById = useMemo(() => {
    const map = {};
    users.forEach(u => { map[u.id] = u; });
    return map;
  }, [users]);

  const userLabel = (userId) => {
    const profile = usersById[userId];
    return profile?.name || profile?.email || `user ${userId}`;
  };

  const { pageStats, userStats, totalSec } = useMemo(() => {
    const pageAgg = {};
    const userAgg = {};
    let total = 0;

    visits.forEach(v => {
      total += v.duration_sec || 0;

      if (!pageAgg[v.page]) pageAgg[v.page] = { page: v.page, totalSec: 0, count: 0 };
      pageAgg[v.page].totalSec += v.duration_sec || 0;
      pageAgg[v.page].count += 1;

      if (!userAgg[v.user_id]) userAgg[v.user_id] = { userId: v.user_id, totalSec: 0, lastSeen: null, pageTotals: {} };
      const u = userAgg[v.user_id];
      u.totalSec += v.duration_sec || 0;
      u.pageTotals[v.page] = (u.pageTotals[v.page] || 0) + (v.duration_sec || 0);
      if (!u.lastSeen || v.entered_at > u.lastSeen) u.lastSeen = v.entered_at;
    });

    const pageStats = Object.values(pageAgg).sort((a, b) => b.totalSec - a.totalSec);

    const userStats = Object.values(userAgg).map(u => {
      const topPageEntry = Object.entries(u.pageTotals).sort((a, b) => b[1] - a[1])[0];
      const profile = usersById[u.userId];
      return {
        ...u,
        name: profile?.name || profile?.email || `user ${u.userId}`,
        email: profile?.email || '',
        topPage: topPageEntry ? pageLabel(topPageEntry[0]) : '-',
      };
    });

    return { pageStats, userStats, totalSec: total };
  }, [visits, usersById]);

  const sortedUserStats = useMemo(() => {
    const arr = [...userStats];
    arr.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'total') cmp = a.totalSec - b.totalSec;
      else if (sortKey === 'lastSeen') cmp = (a.lastSeen || '').localeCompare(b.lastSeen || '');
      else if (sortKey === 'name') cmp = a.name.localeCompare(b.name);
      return sortDir === 'desc' ? -cmp : cmp;
    });
    return arr;
  }, [userStats, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => (d === 'desc' ? 'asc' : 'desc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  if (loading) return <div className="admin-loading">로딩중...</div>;

  const pageMax = pageStats.length ? pageStats[0].totalSec : 0;
  const userMax = sortedUserStats.length ? Math.max(...sortedUserStats.map(u => u.totalSec)) : 0;
  const sortArrow = (key) => (sortKey === key ? (sortDir === 'desc' ? ' ▾' : ' ▴') : '');

  return (
    <div className="activity-dash">
      {visits.length === 0 ? (
        <div className="activity-empty">아직 기록된 체류시간 데이터가 없어요. 학생들이 학습 페이지를 이용하면 여기 쌓입니다.</div>
      ) : (
        <>
          <div className="activity-summary">전체 누적 체류시간 <strong>{formatDuration(totalSec)}</strong> · 방문 {visits.length}건 · 사용자 {userStats.length}명</div>

          <div className="activity-panel">
            <h4>페이지별 체류시간</h4>
            <table className="activity-table">
              <tbody>
                {PAGE_ORDER.filter(p => pageStats.some(s => s.page === p))
                  .map(p => pageStats.find(s => s.page === p))
                  .concat(pageStats.filter(s => !PAGE_ORDER.includes(s.page)))
                  .map(s => (
                    <tr key={s.page}>
                      <td className="activity-page-label">{pageLabel(s.page)}</td>
                      <td className="activity-bar-cell"><Bar value={s.totalSec} max={pageMax} /></td>
                      <td className="activity-count-cell">방문 {s.count}회 · 평균 {formatDuration(Math.round(s.totalSec / s.count))}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="activity-panel">
            <h4>사용자별 사용량</h4>
            <table className="activity-table activity-user-table">
              <thead>
                <tr>
                  <th className="activity-sortable" onClick={() => toggleSort('name')}>사용자{sortArrow('name')}</th>
                  <th className="activity-sortable" onClick={() => toggleSort('total')}>총 사용시간{sortArrow('total')}</th>
                  <th>자주 보는 페이지</th>
                  <th className="activity-sortable" onClick={() => toggleSort('lastSeen')}>최근 접속{sortArrow('lastSeen')}</th>
                </tr>
              </thead>
              <tbody>
                {sortedUserStats.map(u => (
                  <tr key={u.userId}>
                    <td>
                      <div>{u.name}</div>
                      {u.email && <div className="activity-email">{u.email}</div>}
                    </td>
                    <td className="activity-bar-cell"><Bar value={u.totalSec} max={userMax} /></td>
                    <td className="activity-page-label">{u.topPage}</td>
                    <td>{formatLastSeen(u.lastSeen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="activity-panel">
        <h4>로그인/로그아웃 기록</h4>
        {loginEvents.length === 0 ? (
          <div className="activity-empty">아직 기록된 로그인 이력이 없어요.</div>
        ) : (
          <table className="activity-table activity-user-table">
            <thead>
              <tr>
                <th>사용자</th>
                <th>이벤트</th>
                <th>시각</th>
              </tr>
            </thead>
            <tbody>
              {loginEvents.map(ev => (
                <tr key={ev.id}>
                  <td>{userLabel(ev.user_id)}</td>
                  <td>
                    <span className={`activity-event-badge ${ev.event === 'login' ? 'activity-event-login' : 'activity-event-logout'}`}>
                      {ev.event === 'login' ? '로그인' : '로그아웃'}
                    </span>
                  </td>
                  <td>{formatDateTime(ev.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
