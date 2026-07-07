import React, { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../config/supabaseClient';
import { highlightKeywords, autoCloseTags, INLINE_TAG_PATTERN, bogiLabel, CIRCLE_NUMS } from '../utils/renderHelpers';
import { ProblemCard } from './CodingPage';
import AdminGlobalSearch from '../components/AdminGlobalSearch';
import AdminActivityDashboard from '../components/AdminActivityDashboard';
import './AdminPage.css';

const INLINE_SPLIT_RE = new RegExp(`(${INLINE_TAG_PATTERN})`, 'g');

const TABS = [
  { key: 'theory', label: '이론 단원' },
  { key: 'theory_section', label: '이론 섹션' },
  { key: 'theory_quiz', label: '이론 퀴즈' },
  { key: 'concept_quiz', label: '확인문제' },
  { key: 'coding_theory', label: '코딩 이론' },
  { key: 'coding_quiz', label: '코딩 퀴즈' },
  { key: 'hist_coding_quiz', label: '기출 코딩' },
  { key: 'subscribe_requests', label: '구독 요청' },
  { key: 'exam_schedule', label: '시험 일정' },
  { key: 'users', label: '사용자' },
  { key: 'activity', label: '활동 통계' },
];
// 실제 supabase 테이블이 아니라 커스텀 대시보드인 탭 (fetchRows 우회 대상)
const NON_TABLE_TABS = new Set(['activity']);

const EXAMS = [
  '2020_1','2020_2','2020_3','2020_4',
  '2021_1','2021_2','2021_3',
  '2022_1','2022_2','2022_3',
  '2023_1','2023_2','2023_3',
  '2024_1','2024_2','2024_3',
  '2025_1','2025_2','2025_3',
  '2026_1','2026_2','2026_3',
];

function examLabel(code) {
  if (!code) return '-';
  const [y, n] = code.split('_');
  return `${y}년 ${n}회`;
}

// 계좌이체 실결제가 기준 추천 포인트 (5%). 가격 바뀌면 SubscribePage.js와 같이 맞춰줘야 함.
const REFERRAL_PAID_PRICE = 4500;
const REFERRAL_POINT = Math.round(REFERRAL_PAID_PRICE * 0.05);

function planLabel(plan) {
  if (plan === 'full_next') return '이용권(5,000)';
  if (plan === 'full_after') return '다다음시험(7,500) - 구버전';
  if (plan === 'coding') return '코딩연습(2,900) - 구버전';
  return plan || '-';
}

// 시험일 당일까지는 접근 가능해야 하므로, 구독 종료일은 시험일 다음날로 잡음
function dayAfter(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

// 오늘 이후 활성 시험일들 (가까운 순). 구독 만료일 계산용
async function getUpcomingExamDates(n = 2, cert = '정처기') {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase.from('exam_schedule')
    .select('exam_date')
    .eq('cert', cert)
    .eq('is_active', true)
    .gte('exam_date', today)
    .order('exam_date', { ascending: true })
    .limit(n);
  return data ? data.map(d => d.exam_date) : [];
}

// 새 구독의 만료 기준일 — 등록된 시험 중 "가장 마지막"(현재는 3회) 시험일.
// 임박한 다음 시험(예: 2회)은 이미 접수가 끝났거나 준비 기간이 없어 새 구독자에게
// 의미가 없으므로 제외하고, 그 주기에서 등록된 마지막 시험까지를 이용 기한으로 잡음.
async function getNextExamDate(cert = '정처기') {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase.from('exam_schedule')
    .select('exam_date')
    .eq('cert', cert)
    .eq('is_active', true)
    .gte('exam_date', today)
    .order('exam_date', { ascending: false })
    .limit(1);
  return (data && data[0]?.exam_date) || null;
}

function AutoTextarea({ value, onChange, minRows = 1, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = ref.current.scrollHeight + 'px';
    }
  }, [value]);

  const handleKeyDown = (e) => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart, selectionEnd } = el;

    if (e.key === 'Tab') {
      e.preventDefault();
      const next = value.slice(0, selectionStart) + '  ' + value.slice(selectionEnd);
      fireChange(next, selectionStart + 2);
    }
  };

  const lastVal = useRef(value);

  const handleInput = (e) => {
    const val = e.target.value;
    const prev = lastVal.current;
    lastVal.current = val;

    if (val.length <= prev.length) { onChange(e); return; }

    const pos = e.target.selectionStart;

    if (pos >= 2 && val.slice(pos - 2, pos) === '- ') {
      const next = val.slice(0, pos - 2) + '   · ' + val.slice(pos);
      fireChange(next, pos + 2);
      return;
    }

    // /ll(라벨)처럼 그 줄의 나머지 부분을 여는/닫는 태그로 통째로 감싼다 (닫는 태그를 빼먹는 실수 방지)
    const wrapRestOfLine = (openTag, closeTag, triggerLen) => {
      const before = val.slice(0, pos - triggerLen);
      const after = val.slice(pos);
      const nlIdx = after.indexOf('\n');
      const restOfLine = nlIdx >= 0 ? after.slice(0, nlIdx) : after;
      const remainder = nlIdx >= 0 ? after.slice(nlIdx) : '';
      fireChange(before + openTag + restOfLine + closeTag + remainder, pos - triggerLen + openTag.length);
    };

    if (pos >= 3 && val.slice(pos - 3, pos) === '/ss') {
      wrapRestOfLine('<small>', '</small>', 3);
      return;
    }

    if (pos >= 3 && val.slice(pos - 3, pos) === '/uu') {
      wrapRestOfLine('<big>', '</big>', 3);
      return;
    }

    if (pos >= 4 && val.slice(pos - 4, pos) === '/sub') {
      wrapRestOfLine('<sub>', '</sub>', 4);
      return;
    }

    if (pos >= 5 && val.slice(pos - 5, pos) === '/code') {
      const next = val.slice(0, pos - 5) + '```sql\n\n```' + val.slice(pos);
      fireChange(next, pos - 5 + 7);
      return;
    }

    // /ll 은 두 번째 l 입력 즉시 <label></label> 로 바뀌므로, 세 번째 l 을 빈 라벨 안에서 입력하면 /lll(보라 굵게) 로 처리
    if (val.slice(pos - 8, pos) === '<label>l' && val.slice(pos, pos + 8) === '</label>') {
      const next = val.slice(0, pos - 8) + '<lll></lll>' + val.slice(pos + 8);
      fireChange(next, pos - 8 + 5);
      return;
    }

    if (pos >= 3 && val.slice(pos - 3, pos) === '/ll') {
      const before = val.slice(0, pos - 3);
      const after = val.slice(pos);
      const nlIdx = after.indexOf('\n');
      const restOfLine = nlIdx >= 0 ? after.slice(0, nlIdx) : after;
      const remainder = nlIdx >= 0 ? after.slice(nlIdx) : '';
      const next = before + '<label>' + restOfLine + '</label>' + remainder;
      fireChange(next, pos - 3 + 7);
      return;
    }

    if (pos >= 3 && val.slice(pos - 3, pos) === '/tt') {
      const next = val.slice(0, pos - 3) + '<tab>' + val.slice(pos);
      fireChange(next, pos - 3 + 5);
      return;
    }

    onChange(e);
  };

  const fireChange = (newVal, cursorPos) => {
    onChange({ target: { value: newVal } });
    requestAnimationFrame(() => {
      if (ref.current) {
        ref.current.selectionStart = ref.current.selectionEnd = cursorPos;
      }
    });
  };

  return (
    <textarea {...props} ref={ref} rows={minRows} value={value} onKeyDown={handleKeyDown}
      onChange={handleInput} style={{ overflow: 'hidden', resize: 'none' }} />
  );
}

// 내용이 늘어나면 높이가 자동으로 커지는 textarea (자동 변환 없음 → code 필드에도 안전)
function GrowTextarea({ value, minRows = 3, style, ...props }) {
  const ref = useRef(null);
  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  };
  useEffect(() => { resize(); }, [value]);
  return (
    <textarea {...props} ref={ref} rows={minRows} value={value}
      onInput={resize}
      style={{ overflow: 'hidden', resize: 'none', ...style }} />
  );
}

function AdminPage({ onBack, userName, refetch }) {
  const [tab, setTab] = useState('theory');
  const [tabsOpen, setTabsOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [theoryList, setTheoryList] = useState([]);
  const [sectionList, setSectionList] = useState([]);
  const [codingTheoryList, setCodingTheoryList] = useState([]);
  const [msg, setMsg] = useState('');
  const [filterTheory, setFilterTheory] = useState('');
  const [filterExam, setFilterExam] = useState('');

  const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 2500); };

  const refreshLists = useCallback(() => {
    supabase.from('theory').select('id, title').order('display_order').then(({ data }) => {
      if (data) setTheoryList(data);
    });
    supabase.from('theory_section').select('id, theory_id, title').order('theory_id').order('display_order').then(({ data }) => {
      if (data) setSectionList(data);
    });
    supabase.from('coding_theory').select('id, title').order('display_order').then(({ data }) => {
      if (data) setCodingTheoryList(data);
    });
  }, []);

  useEffect(() => { refreshLists(); }, [refreshLists]);

  const fetchRows = useCallback(async () => {
    if (NON_TABLE_TABS.has(tab)) { setRows([]); setLoading(false); return; }
    setLoading(true);
    let query = supabase.from(tab).select('*');

    if (tab === 'theory' || tab === 'coding_theory') {
      query = query.order('display_order');
    } else if (tab === 'theory_section') {
      query = query.order('theory_id').order('display_order');
      if (filterTheory) query = query.eq('theory_id', filterTheory);
    } else if (tab === 'theory_quiz') {
      query = query.order('id');
      if (filterTheory) query = query.eq('theory_id', filterTheory);
      if (filterExam) query = query.eq('exam', filterExam);
    } else if (tab === 'hist_coding_quiz') {
      query = query.order('id');
      if (filterExam) query = query.eq('exam', filterExam);
    } else if (tab === 'concept_quiz') {
      query = query.order('id');
      // concept_quiz엔 theory_id 컬럼이 없어서, 선택된 단원에 속한 section_id 목록으로 좁힘
      if (filterTheory) {
        const sectionIds = sectionList.filter(s => String(s.theory_id) === String(filterTheory)).map(s => s.id);
        query = query.in('section_id', sectionIds.length ? sectionIds : [-1]);
      }
    } else if (tab === 'users' || tab === 'subscribe_requests') {
      query = query.order('created_at', { ascending: false });
    } else {
      query = query.order('id');
    }

    const { data, error } = await query;
    if (error) showMsg('로드 실패: ' + error.message);
    else setRows(data || []);
    setLoading(false);
  }, [tab, filterTheory, filterExam, sectionList]);

  useEffect(() => {
    fetchRows();
    setEditRow(null);
    setShowAdd(false);
    setSearch('');
  }, [fetchRows]);

  // 구독 요청 승인: 플랜에 맞춰 사용자 만료일 자동 설정
  const approveRequest = async (req) => {
    if (!req.user_id) { showMsg('user_id가 없는 요청이에요.'); return; }
    const today = new Date().toISOString().slice(0, 10);
    let patch;
    if (req.plan === 'coding') {
      const end = new Date(); end.setDate(end.getDate() + 30);
      patch = { coding_end: end.toISOString().slice(0, 10) };
    } else {
      const examDate = req.plan === 'full_after'
        ? (await getUpcomingExamDates(2))[1]
        : await getNextExamDate();
      if (!examDate) { showMsg('시험 일정이 부족해 만료일을 정할 수 없어요. "시험 일정" 탭을 확인하세요.'); return; }
      patch = { is_subscribed: true, subscription_start: today, subscription_end: dayAfter(examDate) };
    }
    const { error } = await supabase.from('users').update(patch).eq('id', req.user_id);
    if (error) { showMsg('승인 실패: ' + error.message); return; }
    await supabase.from('subscribe_requests').update({ status: 'confirmed' }).eq('id', req.id);
    showMsg(`승인 완료 (${planLabel(req.plan)})`);
    fetchRows();
  };

  const filtered = rows.filter(r => {
    if (!search) return true;
    const s = search.toLowerCase();
    return Object.values(r).some(v => v !== null && String(v).toLowerCase().includes(s));
  });

  // 기출코딩·이론퀴즈: 비어있는(미완성) 문제를 위로 올려 채우기 쉽게
  const isBlank = (v) => v === null || v === undefined || String(v).trim() === '';
  const blankScore = (r) => ['question', 'answer', 'explanation'].reduce((n, k) => n + (isBlank(r[k]) ? 1 : 0), 0);
  const displayRows = (tab === 'theory_quiz' || tab === 'hist_coding_quiz')
    ? [...filtered].sort((a, b) => blankScore(b) - blankScore(a) || (a.id - b.id))
    : filtered;

  const resetFilters = () => { setFilterTheory(''); setFilterExam(''); };

  // tab을 바꾸면 useEffect가 곧바로 editRow를 null로 리셋하므로,
  // 그 리셋이 끝난 다음 틱에 원하는 행을 열어야 함 (매크로태스크로 미룸)
  const goToSearchResult = (targetTab, row) => {
    setGlobalSearchOpen(false);
    setTab(targetTab);
    resetFilters();
    setTimeout(() => { setEditRow(row); setShowAdd(false); }, 0);
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div className="admin-header-left">
          <button className="admin-menu-btn" onClick={() => setTabsOpen(o => !o)} aria-label="목차 열기/닫기">☰</button>
          <button className="btn-back" onClick={() => { if (refetch) refetch(); onBack(); }}>← 학습 페이지</button>
          <h1>관리자</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="admin-search-btn" onClick={() => setGlobalSearchOpen(true)} aria-label="전체 검색" title="전체 탭 통합 검색">🔍</button>
          <span className="admin-user">{userName}</span>
        </div>
      </div>
      {globalSearchOpen && (
        <AdminGlobalSearch onNavigate={goToSearchResult} onClose={() => setGlobalSearchOpen(false)} />
      )}
      <div className="admin-body">
        {tabsOpen && <div className="admin-tabs-backdrop" onClick={() => setTabsOpen(false)} />}
        <nav className={`admin-tabs ${tabsOpen ? 'open' : ''}`}>
          {TABS.map(t => (
            <button key={t.key} className={`admin-tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => { setTab(t.key); resetFilters(); setTabsOpen(false); }}>{t.label}</button>
          ))}
        </nav>
        <div className="admin-content">
          {tab === 'activity' ? <AdminActivityDashboard /> : (<>
          <div className="admin-toolbar">
            <input className="admin-search" placeholder="검색..." value={search}
              onChange={e => setSearch(e.target.value)} />

            {(tab === 'theory_section' || tab === 'theory_quiz' || tab === 'concept_quiz') && (
              <select className="admin-filter" value={filterTheory}
                onChange={e => setFilterTheory(e.target.value)}>
                <option value="">전체 단원</option>
                {theoryList.map(t => <option key={t.id} value={t.id}>{t.id}. {t.title}</option>)}
              </select>
            )}

            {(tab === 'theory_quiz' || tab === 'hist_coding_quiz') && (
              <select className="admin-filter" value={filterExam}
                onChange={e => setFilterExam(e.target.value)}>
                <option value="">전체 시험</option>
                {EXAMS.map(ex => <option key={ex} value={ex}>{examLabel(ex)}</option>)}
              </select>
            )}

            {tab !== 'users' && (
              <button className="btn-add" onClick={() => { setShowAdd(true); setEditRow(null); }}>+ 추가</button>
            )}
            <span className="admin-count">{filtered.length}건</span>
          </div>
          {msg && <div className="admin-msg">{msg}</div>}

          {showAdd && tab !== 'theory_section' && tab !== 'coding_theory' && (
            <SimpleForm key={`new-${tab}`} tab={tab} row={null}
              theoryList={theoryList} sectionList={sectionList} codingTheoryList={codingTheoryList}
              filterTheory={filterTheory} filterExam={filterExam}
              onSave={async (data) => {
                const { error } = await supabase.from(tab).insert(data);
                if (error) showMsg('추가 실패: ' + error.message);
                else { showMsg('추가 완료'); setShowAdd(false); fetchRows(); refreshLists(); if (refetch) refetch(); }
              }}
              onCancel={() => setShowAdd(false)} />
          )}
          {showAdd && tab === 'theory_section' && (
            <SimpleForm key="new-theory_section" tab="theory_section" row={null}
              theoryList={theoryList} sectionList={sectionList} codingTheoryList={codingTheoryList}
              filterTheory={filterTheory} filterExam={filterExam}
              onSave={async (data) => {
                const { error } = await supabase.from('theory_section').insert(data);
                if (error) showMsg('추가 실패: ' + error.message);
                else { showMsg('추가 완료'); setShowAdd(false); fetchRows(); refreshLists(); if (refetch) refetch(); }
              }}
              onCancel={() => setShowAdd(false)} />
          )}

          {showAdd && tab === 'coding_theory' && (
            <CodingTheoryEditor key="new" row={null} showMsg={showMsg}
              onClose={() => { setShowAdd(false); fetchRows(); refreshLists(); if (refetch) refetch(); }}
              allRows={filtered}
              onNavigate={() => {}} />
          )}

          {editRow && tab !== 'theory_section' && tab !== 'coding_theory' && (
            <SimpleForm key={editRow.id} tab={tab} row={editRow}
              theoryList={theoryList} sectionList={sectionList} codingTheoryList={codingTheoryList}
              filterTheory={filterTheory} filterExam={filterExam}
              allRows={displayRows} onNavigate={(r) => setEditRow(r)}
              onSave={async (data) => {
                let payload = data;
                if (tab === 'users') {
                  if (data.is_subscribed) {
                    const alreadyValid = editRow.subscription_end && new Date(editRow.subscription_end) > new Date();
                    if (!alreadyValid) {
                      const nextDate = await getNextExamDate();
                      if (nextDate) {
                        payload = { ...data, subscription_start: new Date().toISOString().slice(0, 10), subscription_end: dayAfter(nextDate) };
                      } else {
                        showMsg('활성 시험 일정이 없어 만료일을 설정하지 못했어요. "시험 일정" 탭에 먼저 등록하세요.');
                      }
                    }
                  } else {
                    payload = { ...data, subscription_end: null };
                  }
                }
                if (tab === 'subscribe_requests' && data.referral_paid && !editRow.referral_paid && editRow.referrer_code) {
                  // 추천인 코드 입력 시 구매액의 5%를 "추천받은 사람"과 "추천인" 양쪽에 포인트로 적립
                  const { data: referred } = await supabase.from('users').select('points').eq('id', editRow.user_id).single();
                  const { error: friendErr } = await supabase.from('users')
                    .update({ referred_payback_used: true, points: (referred?.points || 0) + REFERRAL_POINT })
                    .eq('id', editRow.user_id);
                  if (friendErr) showMsg('추천받은 사람 포인트 지급 실패: ' + friendErr.message);

                  const { data: referrer } = await supabase.from('users').select('id, points').eq('referral_code', editRow.referrer_code).single();
                  if (referrer) {
                    const { error: referrerErr } = await supabase.from('users')
                      .update({ points: (referrer.points || 0) + REFERRAL_POINT })
                      .eq('id', referrer.id);
                    if (referrerErr) showMsg('추천인 포인트 지급 실패: ' + referrerErr.message);
                  }
                }
                const { error } = await supabase.from(tab).update(payload).eq('id', editRow.id);
                if (error) { showMsg('수정 실패: ' + error.message); return false; }
                showMsg('수정 완료'); setEditRow(null); fetchRows(); refreshLists(); if (refetch) refetch();
                return true;
              }}
              onCancel={() => setEditRow(null)} />
          )}
          {editRow && tab === 'theory_section' && (
            <SectionEditor key={editRow.id} section={editRow} showMsg={showMsg}
              onClose={() => { setEditRow(null); fetchRows(); refreshLists(); if (refetch) refetch(); }}
              theoryList={theoryList} refetch={refetch}
              allSections={filtered}
              onNavigate={(sec) => { setEditRow(sec); }} />
          )}
          {editRow && tab === 'coding_theory' && (
            <CodingTheoryEditor key={editRow.id} row={editRow} showMsg={showMsg}
              onClose={() => { setEditRow(null); fetchRows(); refreshLists(); if (refetch) refetch(); }}
              allRows={filtered}
              onNavigate={(r) => { setEditRow(r); }} />
          )}

          {loading ? <div className="admin-loading">로딩중...</div> : (
            <TableView tab={tab} rows={displayRows}
              theoryList={theoryList} sectionList={sectionList} codingTheoryList={codingTheoryList}
              onApprove={tab === 'subscribe_requests' ? approveRequest : null}
              onEdit={(r) => { setEditRow(r); setShowAdd(false); }}
              onToggle={async (r) => {
                const { error } = await supabase.from(tab).update({ is_active: !r.is_active }).eq('id', r.id);
                if (error) showMsg('변경 실패: ' + error.message);
                else { showMsg(r.is_active ? '비활성화됨' : '활성화됨'); fetchRows(); if (refetch) refetch(); }
              }}
              onDelete={async (r) => {
                if (!window.confirm('정말 삭제하시겠습니까?')) return;
                const { error } = await supabase.from(tab).delete().eq('id', r.id);
                if (error) showMsg('삭제 실패: ' + error.message);
                else { showMsg('삭제 완료'); fetchRows(); refreshLists(); if (refetch) refetch(); }
              }}
              onDuplicate={tab === 'coding_theory' ? async (r, targetLang) => {
                const { id, created_at, updated_at, ...rest } = r;
                const { error } = await supabase.from('coding_theory').insert({
                  ...rest,
                  language: targetLang,
                  title: rest.title + ` [${targetLang.toUpperCase()}]`,
                  display_order: (rows.length + 1),
                });
                if (error) showMsg('복제 실패: ' + error.message);
                else { showMsg(`${targetLang.toUpperCase()}로 복제 완료`); fetchRows(); refreshLists(); if (refetch) refetch(); }
              } : null}
            />
          )}
          </>)}
        </div>
      </div>
    </div>
  );
}

// =============================================
// 섹션 에디터: 섹션 수정 + 안에 subtitle(콘텐츠) 인라인 편집
// =============================================
function SectionEditor({ section, showMsg, onClose, theoryList, refetch, allSections, onNavigate }) {
  const [title, setTitle] = useState(section.title);
  const [theoryId, setTheoryId] = useState(section.theory_id);
  const [order, setOrder] = useState(section.display_order);
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openItems, setOpenItems] = useState(new Set());

  useEffect(() => {
    supabase.from('theory_content').select('*')
      .eq('section_id', section.id).order('display_order')
      .then(({ data }) => { setContents(data || []); setLoading(false); });
  }, [section.id]);

  const saveAll = async () => {
    const { error } = await supabase.from('theory_section')
      .update({ title, theory_id: theoryId, display_order: order }).eq('id', section.id);
    if (error) { showMsg('섹션 저장 실패: ' + error.message); return false; }
    let fail = 0;
    for (const item of contents) {
      const { id, created_at, updated_at, ...rest } = item;
      const { error: e } = await supabase.from('theory_content').update(rest).eq('id', id);
      if (e) fail++;
    }
    showMsg(fail ? `저장 완료 (${fail}개 실패)` : '전체 저장 완료');
    if (refetch) refetch();
    return fail === 0;
  };

  const curIdx = allSections ? allSections.findIndex(s => s.id === section.id) : -1;
  const prevSection = curIdx > 0 ? allSections[curIdx - 1] : null;
  const nextSection = allSections && curIdx < allSections.length - 1 ? allSections[curIdx + 1] : null;

  const goNav = async (target) => {
    const ok = await saveAll();
    if (ok !== false) onNavigate(target);
  };

  const addContent = async () => {
    const maxOrder = contents.length > 0 ? Math.max(...contents.map(c => c.display_order)) : 0;
    const { data, error } = await supabase.from('theory_content').insert({
      section_id: section.id, heading: '새 항목', body: '', description: '', sub: '',
      mnemonic: '', keywords: [], hist_keywords: [], display_order: maxOrder + 1,
    }).select().single();
    if (error) showMsg('추가 실패: ' + error.message);
    else {
      setContents([...contents, data]);
      setOpenItems(new Set([...openItems, data.id]));
      showMsg('항목 추가됨');
      if (refetch) refetch();
    }
  };

  const deleteContent = async (id) => {
    if (!window.confirm('이 항목을 삭제하시겠습니까?')) return;
    const { error } = await supabase.from('theory_content').delete().eq('id', id);
    if (error) showMsg('삭제 실패: ' + error.message);
    else { setContents(contents.filter(c => c.id !== id)); showMsg('삭제됨'); if (refetch) refetch(); }
  };

  const toggleItem = (id) => {
    const next = new Set(openItems);
    if (next.has(id)) next.delete(id); else next.add(id);
    setOpenItems(next);
  };

  const updateField = (id, key, value) => {
    setContents(contents.map(c => c.id === id ? { ...c, [key]: value } : c));
  };

  const toggleContentActive = async (item) => {
    const nextActive = !item.is_active;
    const { error } = await supabase.from('theory_content').update({ is_active: nextActive }).eq('id', item.id);
    if (error) { showMsg('변경 실패: ' + error.message); return; }
    setContents(contents.map(c => c.id === item.id ? { ...c, is_active: nextActive } : c));
    showMsg(nextActive ? 'subtitle 활성화됨' : 'subtitle 비활성화됨');
    if (refetch) refetch();
  };

  return (
    <div className="section-editor-wrap">
      <div className="admin-form section-editor">
        <div className="section-editor-header">
          <h3>섹션 수정: {section.title}</h3>
          <div className="section-nav-btns">
            {prevSection && <button className="btn-secondary" onClick={() => goNav(prevSection)}>← 이전</button>}
            {nextSection && <button className="btn-secondary" onClick={() => goNav(nextSection)}>다음 →</button>}
            <button className="btn-secondary" onClick={onClose}>닫기</button>
          </div>
        </div>

        <div className="section-meta">
          <div className="admin-field">
            <label>소속 단원</label>
            <select value={theoryId || ''} onChange={e => setTheoryId(e.target.value || null)}>
              <option value="">미연결</option>
              {theoryList.map(t => <option key={t.id} value={t.id}>{t.id}. {t.title}</option>)}
            </select>
          </div>
          <div className="admin-field">
            <label>섹션 제목</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="admin-field">
            <label>순서</label>
            <input type="number" value={order} onChange={e => setOrder(parseInt(e.target.value) || 0)} />
          </div>
          <button className="btn-save" onClick={saveAll}>전체 저장</button>
        </div>

        <div className="section-contents-header">
          <h4>Subtitle 목록 ({contents.length}개)</h4>
          <button className="btn-add-sm" onClick={addContent}>+ 추가</button>
        </div>

        {loading ? <div className="admin-loading">로딩중...</div> : (
          <div className="section-contents">
            {contents.map((item) => (
              <div key={item.id} className={`content-item ${item.is_active === false ? 'content-item-inactive' : ''}`}>
                <div className="content-item-header" onClick={() => toggleItem(item.id)}>
                  <span className="content-toggle">{openItems.has(item.id) ? '▾' : '▸'}</span>
                  <span className="content-item-title">{item.heading || '(제목 없음)'}</span>
                  {item.is_active === false && <span className="content-item-inactive-badge">비활성</span>}
                  <span className="content-item-id">#{item.id}</span>
                </div>

                {openItems.has(item.id) && (
                  <div className="content-item-body">
                    <div className="admin-field">
                      <label>subtitle (큰 제목)</label>
                      <input type="text" value={item.heading || ''}
                        onChange={e => updateField(item.id, 'heading', e.target.value)} />
                    </div>
                    <div className="admin-field">
                      <label>describe (제목 옆 설명)</label>
                      <AutoTextarea value={item.description || ''}
                        onChange={e => updateField(item.id, 'description', e.target.value)} />
                    </div>
                    <div className="admin-field">
                      <label>sub (하위 라벨)</label>
                      <AutoTextarea value={item.sub || ''}
                        onChange={e => updateField(item.id, 'sub', e.target.value)} />
                    </div>
                    <div className="admin-field">
                      <label>유형</label>
                      <select value={item.content_type || 'text'}
                        onChange={e => updateField(item.id, 'content_type', e.target.value)}>
                        <option value="text">설명 (자유형식)</option>
                        <option value="ordered">순서 (1. 2. 3.)</option>
                      </select>
                    </div>
                    <div className="admin-field">
                      <label>content (본문)</label>
                      <AutoTextarea minRows={3} value={item.body || ''}
                        onChange={e => updateField(item.id, 'body', e.target.value)} />
                      <div className="field-hint">Tab 스페이스2 · - 동그라미 · /ss 작게 · /uu 크게 · /sub 흐리게 · /ll 라벨 · /lll 보라 굵게 · /tt 들여쓰기 · /code 코드박스 · /1. /2. 번호색</div>
                    </div>
                    <div className="admin-field">
                      <label>암기법</label>
                      <input type="text" value={item.mnemonic || ''}
                        onChange={e => updateField(item.id, 'mnemonic', e.target.value)} />
                    </div>
                    <div className="admin-field">
                      <label>키워드 (JSON)</label>
                      <GrowTextarea minRows={2} className="field-code"
                        value={typeof item.keywords === 'string' ? item.keywords : JSON.stringify(item.keywords || [], null, 2)}
                        onChange={e => {
                          try { updateField(item.id, 'keywords', JSON.parse(e.target.value)); }
                          catch { updateField(item.id, 'keywords', e.target.value); }
                        }} />
                    </div>
                    <div className="admin-field">
                      <label>기출키워드 (JSON)</label>
                      <GrowTextarea minRows={2} className="field-code"
                        value={typeof item.hist_keywords === 'string' ? item.hist_keywords : JSON.stringify(item.hist_keywords || [], null, 2)}
                        onChange={e => {
                          try { updateField(item.id, 'hist_keywords', JSON.parse(e.target.value)); }
                          catch { updateField(item.id, 'hist_keywords', e.target.value); }
                        }} />
                    </div>
                    <div className="admin-field">
                      <label>순서</label>
                      <input type="number" value={item.display_order ?? ''}
                        onChange={e => updateField(item.id, 'display_order', parseInt(e.target.value) || 0)} />
                    </div>
                    <div className="content-item-actions">
                      <button className="btn-save" onClick={saveAll}>전체 저장</button>
                      <button className={`btn-sm ${item.is_active === false ? 'btn-activate' : 'btn-deactivate'}`}
                        onClick={() => toggleContentActive(item)}>
                        {item.is_active === false ? '활성화' : '비활성화'}
                      </button>
                      <button className="btn-sm btn-delete" onClick={() => deleteContent(item.id)}>삭제</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {contents.length === 0 && <div className="admin-empty">항목이 없습니다</div>}
          </div>
        )}
      </div>

      <div className="section-preview">
        <div className="section-preview-header">미리보기</div>
        <div className="section-preview-body">{(() => {
          // 태그 내부는 재귀 렌더 (중첩 시 태그가 풀리지 않도록)
          const renderPreviewInline = (text, kws, histKws) => {
            if (!text) return null;
            return autoCloseTags(text).split(INLINE_SPLIT_RE).flatMap((p, i) => {
              if (p.startsWith('<small>') && p.endsWith('</small>'))
                return <span key={i} style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{renderPreviewInline(p.slice(7, -8), kws, histKws)}</span>;
              if (p.startsWith('<big>') && p.endsWith('</big>'))
                return <span key={i} style={{ fontSize: '1.15em', fontWeight: 600 }}>{renderPreviewInline(p.slice(5, -6), kws, histKws)}</span>;
              if (p.startsWith('<label>') && p.endsWith('</label>'))
                return <span key={i} className="dk-content-label">{renderPreviewInline(p.slice(7, -8), kws, histKws)}</span>;
              if (p.startsWith('<lll>') && p.endsWith('</lll>'))
                return <span key={i} className="dk-purple-bold">{renderPreviewInline(p.slice(5, -6), kws, histKws)}</span>;
              if (p.startsWith('<sub>') && p.endsWith('</sub>'))
                return <span key={i} className="dk-sub-text">{renderPreviewInline(p.slice(5, -6), kws, histKws)}</span>;
              return <React.Fragment key={i}>{highlightKeywords(p, kws, `pi${i}`, histKws)}</React.Fragment>;
            });
          };
          return (<>
          <h3 className="dk-section-title">{title}</h3>
          <div className="dk-theory-body">
            {contents.map((c, ci) => (
              <div key={ci} style={c.is_active === false ? { opacity: 0.35, filter: 'blur(0.4px)' } : undefined}>
                {c.heading && (
                  <div className="dk-subtitle-box">
                    <h4 className="dk-section-subtitle">{renderPreviewInline(c.heading, c.keywords, c.hist_keywords)}</h4>
                    {c.description && <div className="dk-sub-desc">{c.description.split('\n').map((line, li) => <div key={li} className="dk-sub-line">{renderPreviewInline(line, c.keywords, c.hist_keywords)}</div>)}</div>}
                    {c.sub && <div className="dk-sub-line dk-sub-sub">{renderPreviewInline(c.sub, c.keywords, c.hist_keywords)}</div>}
                  </div>
                )}
                {c.mnemonic && (
                  <div className="dk-mnemonic">
                    <span className="dk-mnemonic-label">암기법</span>
                    <span className="dk-mnemonic-text">{c.mnemonic}</span>
                  </div>
                )}
                {c.body && <PreviewBody body={c.body} keywords={c.keywords} histKeywords={c.hist_keywords} />}
              </div>
            ))}
          </div>
          </>);
        })()}
        </div>
      </div>
    </div>
  );
}

function PreviewBody({ body, keywords, histKeywords }) { // <-- histKeywords 추가
  if (!body) return null;
  const kws = Array.isArray(keywords) ? keywords : [];
  const histKws = Array.isArray(histKeywords) ? histKeywords : []; // <-- 추가
  
  const renderText = (text) => {
    if (typeof text !== 'string') return text;
    const parts = autoCloseTags(text).split(INLINE_SPLIT_RE);
    // 태그 내부는 재귀 렌더 → <label><small>..</small></label> 처럼 중첩돼도 태그가 풀려서 노출되지 않음
    return parts.flatMap((part, i) => {
      if (part.startsWith('<label>') && part.endsWith('</label>'))
        return <span key={i} className="dk-content-label">{renderText(part.slice(7, -8))}</span>;
      if (part.startsWith('<lll>') && part.endsWith('</lll>'))
        return <span key={i} className="dk-purple-bold">{renderText(part.slice(5, -6))}</span>;
      if (part.startsWith('<sub>') && part.endsWith('</sub>'))
        return <span key={i} className="dk-sub-text">{renderText(part.slice(5, -6))}</span>;
      if (part.startsWith('<small>') && part.endsWith('</small>'))
        return <span key={i} style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{renderText(part.slice(7, -8))}</span>;
      if (part.startsWith('<big>') && part.endsWith('</big>'))
        return <span key={i} style={{ fontSize: '1.15em', fontWeight: 600 }}>{renderText(part.slice(5, -6))}</span>;
      // 인라인 숫자+점 색상
      if (/\/\d+\.(?!\d)/.test(part)) {
        const numParts = part.split(/(\/\d+\.)(?!\d)\s?/g);
        if (numParts.length > 2) {
          return <React.Fragment key={i}>{numParts.map((np, ni) =>
            /^\/\d+\.$/.test(np) ? <span key={ni} className="dk-num-circle">{np.replace(/^\//, '')} </span> : <React.Fragment key={ni}>{highlightKeywords(np, kws, `${i}-${ni}`, histKws)}</React.Fragment>
          )}</React.Fragment>;
        }
      }
      // SQL 키워드 굵게
      const sqlKws = '(?:SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|VIEW|INDEX|GRANT|REVOKE|JOIN|LEFT|RIGHT|INNER|OUTER|ORDER BY|GROUP BY|HAVING|DISTINCT|UNION ALL|UNION|INTERSECT|MINUS|EXCEPT|VALUES|ADD|MODIFY|CASCADE|RESTRICT|REFERENCES|FOREIGN KEY|PRIMARY KEY|CONSTRAINT|ROLLBACK|COMMIT|SAVEPOINT|FUNCTION|PROCEDURE|TRIGGER|REPLACE|TRUNCATE|COUNT|SUM|AVG|MAX|MIN|ROLLUP|CUBE|RANK|DENSE_RANK|ROW_NUMBER|OVER|PARTITION|NOT NULL|NULL|EXISTS|BETWEEN|LIKE|ASC|DESC)';
      const sqlParts = part.split(new RegExp('(\\b' + sqlKws + '\\b:?)', 'gi'));
      if (sqlParts.length > 1) {
        const testRe = new RegExp('^\\b' + sqlKws + '\\b:?$', 'i');
        return <React.Fragment key={i}>{sqlParts.map((sp, si) =>
          testRe.test(sp) ? <strong key={si}>{sp}</strong> : <React.Fragment key={si}>{highlightKeywords(sp, kws, `${i}-${si}`, histKws)}</React.Fragment>
        )}</React.Fragment>;
      }
      return <React.Fragment key={i}>{highlightKeywords(part, kws, `t${i}`, histKws)}</React.Fragment>;
    });
  };

  const lines = body.split('\n');
  const elements = [];
  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (!t) { elements.push(<br key={i} />); i++; continue; }
    if (t.startsWith('```')) {
      const lang = t.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const hlSql = (code) => {
        const kwRe = /\b(SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|VIEW|INDEX|GRANT|REVOKE|ON|TO|WITH|AS|AND|OR|NOT|IN|EXISTS|BETWEEN|LIKE|IS|NULL|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|NATURAL|ORDER|BY|GROUP|HAVING|DISTINCT|ALL|UNION|INTERSECT|MINUS|EXCEPT|VALUES|ADD|MODIFY|COLUMN|CASCADE|RESTRICT|REFERENCES|FOREIGN|PRIMARY|KEY|CONSTRAINT|CHECK|DEFAULT|UNIQUE|ROLLBACK|COMMIT|SAVEPOINT|BEGIN|END|DECLARE|IF|THEN|ELSE|ELSIF|LOOP|WHILE|FOR|RETURN|FUNCTION|PROCEDURE|TRIGGER|REPLACE|FORCE|DESC|ASC|COUNT|SUM|AVG|MAX|MIN|ROLLUP|CUBE|RANK|DENSE_RANK|ROW_NUMBER|OVER|PARTITION|TRUNCATE)\b/gi;
        return code.split(kwRe).map((p, pi) =>
          kwRe.test(p) ? <span key={pi} className="dk-sql-kw">{p}</span> : p
        );
      };
      const hlComment = (code) => {
        return code.split('\n').map((line, li, arr) => {
          const cmIdx = line.indexOf('//');
          const hashIdx = (lang === 'python') ? line.indexOf('#') : -1;
          const idx = cmIdx >= 0 && hashIdx >= 0 ? Math.min(cmIdx, hashIdx) : cmIdx >= 0 ? cmIdx : hashIdx;
          if (idx >= 0) {
            return <React.Fragment key={li}>{line.slice(0, idx)}<span className="dk-code-comment">{line.slice(idx)}</span>{li < arr.length - 1 ? '\n' : ''}</React.Fragment>;
          }
          return li < arr.length - 1 ? line + '\n' : line;
        });
      };
      const isSql = lang && lang.toLowerCase() === 'sql';
      elements.push(
        <div key={`code-${i}`} className="dk-code-block">
          {lang && <span className="dk-code-lang">{lang}</span>}
          <pre>{isSql ? hlSql(codeLines.join('\n')) : hlComment(codeLines.join('\n'))}</pre>
        </div>
      );
      continue;
    }
    if (/^\/\d+\.\s/.test(t)) {
      const match = t.match(/^\/(\d+\.)\s*(.*)/);
      elements.push(<div key={i} className="dk-numbered-item"><span className="dk-num-circle">{match[1]}</span><span>{renderText(match[2])}</span></div>);
    } else if (t.startsWith('· ')) {
      elements.push(<div key={i} className="dk-list-item" style={{ paddingLeft: 12 }}><span className="dk-dash">·</span><span>{renderText(t.slice(2))}</span></div>);
    } else if (t.startsWith('- ')) {
      elements.push(<div key={i} className="dk-list-item"><span className="dk-dash">-</span><span>{renderText(t.slice(2))}</span></div>);
    } else if (t.startsWith('→')) {
      elements.push(<div key={i} className="dk-list-item dk-indent"><span className="dk-dash">-</span><span>{renderText(t.slice(1).trim())}</span></div>);
    } else if (t.startsWith('암기법:') || t.startsWith('암기법 :')) {
      elements.push(<div key={i} className="dk-mnemonic"><span className="dk-mnemonic-label">암기법</span><span className="dk-mnemonic-text">{t.replace(/^암기법\s*:\s*/, '')}</span></div>);
    } else if (t.startsWith('<label>') && t.endsWith('</label>')) {
      elements.push(<p key={i} className="dk-content-label">{renderText(t.slice(7, -8))}</p>);
    } else {
      elements.push(<p key={i} className="dk-text-line">{renderText(t)}</p>);
    }
    i++;
  }
  return <div>{elements}</div>;
}

// =============================================
// 코딩 이론 에디터: subtitle 접기/펼치기 + 미리보기
// =============================================
function parseSections(content) {
  if (!content) return [{ heading: '', body: '' }];
  const lines = content.split('\n');
  const sections = [];
  let curHeading = '';
  let curBody = [];
  for (const line of lines) {
    if (line.trim().startsWith('## ')) {
      if (curHeading || curBody.length > 0) {
        sections.push({ heading: curHeading, body: curBody.join('\n').replace(/^\n+|\n+$/g, '') });
      }
      curHeading = line.trim().replace(/^##\s*/, '');
      curBody = [];
    } else {
      curBody.push(line);
    }
  }
  sections.push({ heading: curHeading, body: curBody.join('\n').replace(/^\n+|\n+$/g, '') });
  return sections.length > 0 ? sections : [{ heading: '', body: '' }];
}

function serializeSections(sections) {
  return sections.map(s => {
    const parts = [];
    if (s.heading) parts.push(`## ${s.heading}`);
    if (s.body) parts.push(s.body);
    return parts.join('\n');
  }).join('\n\n');
}

function CodingTheoryEditor({ row, showMsg, onClose, allRows, onNavigate }) {
  const isNew = !row;
  const [language, setLanguage] = useState(row?.language || 'c');
  const [title, setTitle] = useState(row?.title || '');
  const [sections, setSections] = useState(() => parseSections(row?.content));
  const [keywords, setKeywords] = useState(
    typeof row?.keywords === 'string' ? row.keywords : JSON.stringify(row?.keywords || [], null, 2)
  );
  const [order, setOrder] = useState(row?.display_order ?? 0);
  const [openItems, setOpenItems] = useState(new Set());

  useEffect(() => {
    if (!row?.id) return;
    supabase.from('coding_theory').select('*').eq('id', row.id).single()
      .then(({ data }) => {
        if (data) {
          setLanguage(data.language || 'c');
          setTitle(data.title || '');
          setSections(parseSections(data.content));
          setKeywords(JSON.stringify(data.keywords || [], null, 2));
          setOrder(data.display_order ?? 0);
        }
      });
  }, [row?.id]);

  const save = async () => {
    let kw;
    try { kw = JSON.parse(keywords); } catch { kw = []; }
    const content = serializeSections(sections);
    const payload = { language, title, content, keywords: kw, display_order: order };
    if (isNew) {
      const { error } = await supabase.from('coding_theory').insert(payload);
      if (error) { showMsg('추가 실패: ' + error.message); return false; }
      showMsg('추가 완료'); onClose();
      return true;
    }
    const { error } = await supabase.from('coding_theory').update(payload).eq('id', row.id);
    if (error) { showMsg('저장 실패: ' + error.message); return false; }
    showMsg('저장 완료');
    return true;
  };

  const curIdx = allRows ? allRows.findIndex(r => r.id === row?.id) : -1;
  const prevRow = curIdx > 0 ? allRows[curIdx - 1] : null;
  const nextRow = allRows && curIdx < allRows.length - 1 ? allRows[curIdx + 1] : null;

  const goNav = async (target) => {
    const ok = await save();
    if (ok !== false) onNavigate(target);
  };

  const toggleItem = (idx) => {
    const next = new Set(openItems);
    if (next.has(idx)) next.delete(idx); else next.add(idx);
    setOpenItems(next);
  };

  const updateSection = (idx, key, value) => {
    setSections(sections.map((s, i) => i === idx ? { ...s, [key]: value } : s));
  };

  const addSection = () => {
    setSections([...sections, { heading: '새 항목', body: '' }]);
    setOpenItems(new Set([...openItems, sections.length]));
  };

  const deleteSection = (idx) => {
    if (!window.confirm('이 항목을 삭제하시겠습니까?')) return;
    setSections(sections.filter((_, i) => i !== idx));
    const next = new Set();
    openItems.forEach(i => { if (i < idx) next.add(i); else if (i > idx) next.add(i - 1); });
    setOpenItems(next);
  };

  const moveSection = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSections(next);
    const nextOpen = new Set();
    openItems.forEach(i => {
      if (i === idx) nextOpen.add(target);
      else if (i === target) nextOpen.add(idx);
      else nextOpen.add(i);
    });
    setOpenItems(nextOpen);
  };

  let parsedKw = [];
  try { parsedKw = JSON.parse(keywords); } catch {}

  return (
    <div className="section-editor-wrap">
      <div className="admin-form section-editor">
        <div className="section-editor-header">
          <h3>{isNew ? '코딩 이론 추가' : `코딩 이론 수정: ${row.title}`}</h3>
          <div className="section-nav-btns">
            {prevRow && <button className="btn-secondary" onClick={() => goNav(prevRow)}>← 이전</button>}
            {nextRow && <button className="btn-secondary" onClick={() => goNav(nextRow)}>다음 →</button>}
            <button className="btn-secondary" onClick={onClose}>닫기</button>
          </div>
        </div>

        <div className="section-meta">
          <div className="admin-field">
            <label>언어</label>
            <select value={language} onChange={e => setLanguage(e.target.value)}>
              <option value="c">C</option>
              <option value="java">Java</option>
              <option value="python">Python</option>
              <option value="common">공통</option>
            </select>
          </div>
          <div className="admin-field">
            <label>제목</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="admin-field">
            <label>순서</label>
            <input type="number" value={order} onChange={e => setOrder(parseInt(e.target.value) || 0)} />
          </div>
          <div className="admin-field">
            <label>키워드 (JSON)</label>
            <GrowTextarea minRows={2} className="field-code" value={keywords}
              onChange={e => setKeywords(e.target.value)} />
          </div>
          <button className="btn-save" onClick={save}>전체 저장</button>
        </div>

        <div className="section-contents-header">
          <h4>Subtitle 목록 ({sections.length}개)</h4>
          <button className="btn-add-sm" onClick={addSection}>+ 추가</button>
        </div>

        <div className="section-contents">
          {sections.map((item, idx) => (
            <div key={idx} className="content-item">
              <div className="content-item-header" onClick={() => toggleItem(idx)}>
                <span className="content-toggle">{openItems.has(idx) ? '▾' : '▸'}</span>
                <span className="content-item-title">{item.heading || '(제목 없음)'}</span>
                <span className="content-item-id">#{idx + 1}</span>
              </div>

              {openItems.has(idx) && (
                <div className="content-item-body">
                  <div className="admin-field">
                    <label>subtitle (제목)</label>
                    <input type="text" value={item.heading}
                      onChange={e => updateSection(idx, 'heading', e.target.value)} />
                  </div>
                  <div className="admin-field">
                    <label>content (본문)</label>
                    <AutoTextarea minRows={3} value={item.body}
                      onChange={e => updateSection(idx, 'body', e.target.value)} />
                    <div className="field-hint">Tab 스페이스2 · - 동그라미 · /ss 작게 · /uu 크게 · /sub 흐리게 · /ll 라벨 · /lll 보라 굵게 · /tt 들여쓰기 · /code 코드박스 · /1. /2. 번호색</div>
                  </div>
                  <div className="content-item-actions">
                    <button className="btn-save" onClick={save}>전체 저장</button>
                    <button className="btn-sm btn-secondary" onClick={() => moveSection(idx, -1)} disabled={idx === 0}>↑</button>
                    <button className="btn-sm btn-secondary" onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1}>↓</button>
                    <button className="btn-sm btn-delete" onClick={() => deleteSection(idx)}>삭제</button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {sections.length === 0 && <div className="admin-empty">항목이 없습니다</div>}
        </div>
      </div>

      <div className="section-preview">
        <div className="section-preview-header">미리보기</div>
        <div className="section-preview-body">
          <h3 className="dk-section-title">{title}</h3>
          <div className="dk-theory-body">
            {sections.map((s, si) => (
              <div key={si}>
                {s.heading && <div className="dk-subtitle-box"><h4 className="dk-section-subtitle">{s.heading}</h4></div>}
                {s.body && <PreviewBody body={s.body} keywords={parsedKw} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// 테이블 뷰 / 폼 헬퍼
// =============================================
function getColumns(tab) {
  const cols = {
    theory: ['id', 'title', 'display_order', 'is_active'],
    theory_section: ['id', 'theory_id', 'title', 'display_order', 'is_active'],
    theory_quiz: ['id', 'theory_id', 'section_id', 'exam', 'question', 'answer', 'explanation', 'is_active'],
    concept_quiz: ['id', 'section_id', 'question', 'answer', 'explanation', 'is_active'],
    coding_theory: ['id', 'language', 'title', 'display_order', 'is_active'],
    coding_quiz: ['id', 'coding_theory_id', 'unit_title', 'language', 'level', 'code', 'answer', 'explanation', 'is_active'],
    hist_coding_quiz: ['id', 'coding_theory_id', 'exam', 'language', 'question', 'answer', 'explanation', 'is_active'],
    subscribe_requests: ['id', 'name', 'email', 'depositor_name', 'plan', 'referrer_code', 'status', 'referral_paid', 'created_at'],
    exam_schedule: ['id', 'cert', 'exam_year', 'exam_round', 'exam_date', 'is_active'],
    users: ['id', 'name', 'email', 'is_admin', 'is_subscribed', 'points', 'referral_code', 'referred_payback_used', 'referred_payback_used_at', 'created_at'],
  };
  return cols[tab] || [];
}

// 정답 채점용 필드 (관리자 화면 전용 — 학습 화면엔 노출 안 됨).
// answer(정답칸, 표시용)와 별개로, 실제 채점은 answer_check(빈칸별 정답) 기준으로 이뤄짐.
// answer_check_mode 는 answer_check 컴포넌트가 함께 관리하므로 hidden(payload에만 포함).
const ANSWER_CHECK_FIELDS = [
  { key: 'answer_check', label: '정답 처리', type: 'answer_check' },
  { key: 'answer_check_mode', type: 'hidden' },
];

function getEditFields(tab) {
  const fields = {
    theory: [
      { key: 'id', label: 'ID', type: 'text' },
      { key: 'title', label: '제목', type: 'text' },
      { key: 'display_order', label: '순서', type: 'number' },
    ],
    theory_section: [
      { key: 'theory_id', label: '소속 단원', type: 'theory_select' },
      { key: 'title', label: '섹션 제목', type: 'text' },
      { key: 'display_order', label: '순서', type: 'number' },
    ],
    theory_quiz: [
      { key: 'question', label: '문제', type: 'textarea' },
      { key: 'question_type', label: '문제유형', type: 'question_type_select' },
      { key: 'image', label: '이미지', type: 'image_picker', folder: 'theoryQuiz' },
      { key: 'bogi_items', label: '보기', type: 'bogi_editor' },
      { key: 'bogi_cols', type: 'hidden' },
      { key: 'bogi_label_style', type: 'hidden' },
      { key: 'choices', label: '선택지', type: 'choices_editor' },
      { key: 'answer', label: '답', type: 'textarea' },
      ...ANSWER_CHECK_FIELDS,
      { key: 'explanation', label: '해설', type: 'textarea' },
      { key: 'theory_id', label: '단원', type: 'theory_select' },
      { key: 'section_id', label: '소주제 (섹션)', type: 'section_select' },
      { key: 'exam', label: '시험회차', type: 'exam_select' },
    ],
    concept_quiz: [
      { key: 'question', label: '문제', type: 'textarea' },
      { key: 'answer', label: '답', type: 'textarea' },
      ...ANSWER_CHECK_FIELDS,
      { key: 'explanation', label: '해설', type: 'textarea' },
      { key: 'section_id', label: '소주제 (섹션)', type: 'section_select' },
    ],
    coding_theory: [
      { key: 'language', label: '언어', type: 'select', options: ['c', 'java', 'python', 'common'] },
      { key: 'title', label: '제목', type: 'text' },
      { key: 'content', label: '내용', type: 'textarea' },
      { key: 'keywords', label: '키워드 (JSON)', type: 'json' },
      { key: 'display_order', label: '순서', type: 'number' },
    ],
    coding_quiz: [
      { key: 'coding_theory_id', label: '연결 코딩이론', type: 'coding_theory_select' },
      { key: 'unit_id', label: '유닛 ID', type: 'number' },
      { key: 'unit_title', label: '유닛 제목', type: 'text' },
      { key: 'language', label: '언어', type: 'select', options: ['c', 'java', 'python'] },
      { key: 'level', label: '난이도', type: 'text' },
      { key: 'code', label: '코드', type: 'code' },
      { key: 'answer', label: '답', type: 'textarea' },
      ...ANSWER_CHECK_FIELDS,
      { key: 'explanation', label: '해설', type: 'textarea' },
    ],
    hist_coding_quiz: [
      { key: 'question', label: '문제', type: 'textarea' },
      { key: 'image', label: '이미지', type: 'image_picker', folder: 'hist' },
      { key: 'answer', label: '답', type: 'textarea' },
      ...ANSWER_CHECK_FIELDS,
      { key: 'explanation', label: '해설', type: 'textarea' },
      { key: 'coding_theory_id', label: '연결 코딩이론', type: 'coding_theory_select' },
      { key: 'exam', label: '시험회차', type: 'exam_select' },
      { key: 'language', label: '언어', type: 'select', options: ['c', 'java', 'python'] },
      { key: 'chapter_id', label: '챕터 ID', type: 'number' },
    ],
    subscribe_requests: [
      { key: 'status', label: '상태', type: 'select', options: ['pending', 'confirmed'] },
      { key: 'referral_paid', label: '페이백 완료', type: 'checkbox' },
    ],
    exam_schedule: [
      { key: 'cert', label: '자격증', type: 'select', options: ['정처기', '컴활', '한국사'] },
      { key: 'exam_year', label: '년도', type: 'select', options: ['2024', '2025', '2026', '2027', '2028', '2029', '2030'] },
      { key: 'exam_round', label: '회차', type: 'select', options: ['1', '2', '3'] },
      { key: 'exam_date', label: '시험일', type: 'date' },
    ],
    users: [
      { key: 'name', label: '이름', type: 'text' },
      { key: 'email', label: '이메일', type: 'text' },
      { key: 'is_admin', label: '관리자', type: 'checkbox' },
      { key: 'is_subscribed', label: '구독', type: 'checkbox' },
      { key: 'points', label: '포인트', type: 'number' },
      { key: 'referred_payback_used', label: '추천친구 페이백 받음', type: 'checkbox' },
    ],
  };
  return fields[tab] || [];
}

function truncate(val, max = 40) {
  if (val === null || val === undefined) return '-';
  const s = typeof val === 'object' ? JSON.stringify(val) : String(val);
  return s.length > max ? s.slice(0, max) + '...' : s;
}

function fkLabel(val, list) {
  if (!val) return '-';
  const item = list.find(t => String(t.id) === String(val));
  return item ? item.title : String(val);
}

// question/answer 컬럼만 드래그로 폭 조절 가능
const RESIZABLE_COLS = ['question', 'answer'];
const DEFAULT_COL_WIDTH = { question: 260, answer: 220 };

// <table> 안에서 드래그하면 user-select:none과 별개로 브라우저가 "셀 범위 선택"을
// 자체적으로 실행하는 경우가 있어서, selectstart 자체를 드래그 중엔 아예 막아버림.
// addEventListener/removeEventListener가 같은 함수 참조를 써야 해서 컴포넌트 밖에 고정 함수로 둠.
const blockSelectStart = (e) => e.preventDefault();

function TableView({ tab, rows, theoryList, sectionList, codingTheoryList, onEdit, onToggle, onDelete, onDuplicate, onApprove }) {
  const cols = getColumns(tab);
  const hasActive = rows.length > 0 && 'is_active' in (rows[0] || {});

  const [colWidths, setColWidths] = useState(DEFAULT_COL_WIDTH);
  const dragState = useRef(null);

  // 창 밖에서 마우스를 놓으면 window의 mouseup을 못 받아서 selectstart 차단이
  // 영원히 안 풀리는 문제가 있었음 (관리자 페이지 전체 입력 불가로 이어짐).
  // Pointer Capture는 포인터가 창 밖으로 나가도 이 요소가 계속 이벤트를 받고,
  // 캡처가 어떤 이유로든 끝나면 onLostPointerCapture가 반드시 호출되는 걸 보장해서
  // 정리(cleanup)가 항상 실행되게 함.
  const endResize = () => {
    dragState.current = null;
    document.body.style.cursor = '';
    document.removeEventListener('selectstart', blockSelectStart);
    window.getSelection()?.removeAllRanges();
  };

  const onResizeMove = (e) => {
    if (!dragState.current) return;
    const { col, startX, startWidth } = dragState.current;
    const next = Math.max(120, Math.min(700, startWidth + (e.clientX - startX)));
    setColWidths(w => ({ ...w, [col]: next }));
  };

  const startResize = (col, e) => {
    e.preventDefault();
    e.stopPropagation();
    dragState.current = { col, startX: e.clientX, startWidth: colWidths[col] };
    document.body.style.cursor = 'col-resize';
    document.addEventListener('selectstart', blockSelectStart);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            {cols.map(c => {
              const label = c === 'theory_id' ? '단원' : c === 'section_id' ? '소주제'
                : c === 'coding_theory_id' ? '코딩이론' : c === 'exam' ? '시험회차'
                : c === 'explanation' ? '해설' : c === 'referred_payback_used_at' ? '페이백 지급일' : c;
              const resizable = RESIZABLE_COLS.includes(c);
              return (
                <th key={c} style={resizable ? { width: colWidths[c] } : undefined}>
                  {label}
                  {resizable && (
                    <span className="col-resize-handle"
                      onPointerDown={(e) => startResize(c, e)}
                      onPointerMove={onResizeMove}
                      onPointerUp={endResize}
                      onLostPointerCapture={endResize}
                      onDragStart={(e) => e.preventDefault()} />
                  )}
                </th>
              );
            })}
            <th>액션</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className={r.is_active === false ? 'row-inactive' : ''}>
              {cols.map(c => {
                const resizable = RESIZABLE_COLS.includes(c);
                return (
                  <td key={c}
                    className={resizable ? 'td-resizable' : (c === 'code' || c === 'body' || c === 'explanation' ? 'td-wide' : '')}
                    style={resizable ? { width: colWidths[c], maxWidth: colWidths[c] } : undefined}>
                    {c === 'is_active' || c === 'is_admin' || c === 'is_subscribed' || c === 'referral_paid' || c === 'referred_payback_used'
                      ? (r[c] ? '✓' : '✗')
                      : c === 'plan' ? planLabel(r[c])
                      : c === 'theory_id' ? fkLabel(r[c], theoryList)
                      : c === 'section_id' ? fkLabel(r[c], sectionList)
                      : c === 'coding_theory_id' ? fkLabel(r[c], codingTheoryList)
                      : c === 'exam' ? examLabel(r[c])
                      : c === 'referred_payback_used_at' ? (r[c] ? new Date(r[c]).toLocaleDateString('ko-KR') : '-')
                      : resizable ? (r[c] || '-')
                      : truncate(r[c], c === 'code' ? 90 : 40)}
                  </td>
                );
              })}
              <td className="td-actions">
                {onApprove && r.status !== 'confirmed' && (
                  <button className="btn-sm btn-activate" onClick={() => onApprove(r)}>승인</button>
                )}
                <button className="btn-sm btn-edit" onClick={() => onEdit(r)}>수정</button>
                {hasActive && (
                  <button className={`btn-sm ${r.is_active ? 'btn-deactivate' : 'btn-activate'}`}
                    onClick={() => onToggle(r)}>
                    {r.is_active ? '비활성화' : '활성화'}
                  </button>
                )}
                {onDuplicate && (
                  <DuplicateButton row={r} onDuplicate={onDuplicate} />
                )}
                <button className="btn-sm btn-delete" onClick={() => onDelete(r)}>삭제</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div className="admin-empty">데이터가 없습니다</div>}
    </div>
  );
}

function DuplicateButton({ row, onDuplicate }) {
  const [open, setOpen] = useState(false);
  const langs = ['c', 'java', 'python', 'common'].filter(l => l !== row.language);
  return (
    <div className="dup-wrap">
      <button className="btn-sm btn-dup" onClick={() => setOpen(!open)}>복제</button>
      {open && (
        <div className="dup-menu">
          {langs.map(l => (
            <button key={l} className="dup-option" onClick={() => { onDuplicate(row, l); setOpen(false); }}>
              {l.toUpperCase()}로 복제
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FormFields({ fields, data, setData, theoryList, sectionList, codingTheoryList }) {
  const currentTheoryId = data.theory_id || '';
  const filteredSections = sectionList.filter(s => !currentTheoryId || s.theory_id === currentTheoryId);
  // 객관식(question_type='multiple_choice')일 땐 선택지의 "정답" 체크가 채점 기준이 되므로
  // 주관식 전용인 답/정답 처리 칸은 숨기고, 반대로 주관식일 땐 선택지 칸을 숨긴다.
  const isMC = data.question_type === 'multiple_choice';

  return (
    <div className="admin-form-fields">
      {fields.map(f => {
        if (f.type === 'hidden') return null;
        if (isMC && (f.key === 'answer' || f.type === 'answer_check')) return null;
        if (!isMC && f.type === 'choices_editor') return null;
        if (f.type === 'answer_check') return <AnswerCheckField key={f.key} label={f.label} data={data} setData={setData} />;
        if (f.type === 'image_picker') return <ImagePickerField key={f.key} label={f.label} fieldKey={f.key} folder={f.folder} data={data} setData={setData} />;
        if (f.type === 'bogi_editor') return <BogiField key={f.key} label={f.label} data={data} setData={setData} />;
        if (f.type === 'choices_editor') return <ChoicesField key={f.key} label={f.label} data={data} setData={setData} />;
        return (
        <div key={f.key} className="admin-field">
          <label>{f.label}</label>
          {f.type === 'text' && (
            <input type="text" value={data[f.key] || ''}
              onChange={e => setData({ ...data, [f.key]: e.target.value })} />
          )}
          {f.type === 'number' && (
            <input type="number" value={data[f.key] ?? ''}
              onChange={e => setData({ ...data, [f.key]: parseInt(e.target.value) || 0 })} />
          )}
          {f.type === 'date' && (
            <input type="date" value={data[f.key] ? String(data[f.key]).slice(0, 10) : ''}
              onChange={e => setData({ ...data, [f.key]: e.target.value })} />
          )}
          {f.type === 'textarea' && (
            <GrowTextarea minRows={4} value={data[f.key] || ''}
              onChange={e => setData({ ...data, [f.key]: e.target.value })} />
          )}
          {f.type === 'textarea' && f.key === 'answer' && (
            <div className="field-hint">이 칸은 사용자에게 보여주는 정답 표시용("정답칸")입니다. 실제 채점은 아래 "정답 처리"를 우선 사용합니다.</div>
          )}
          {f.type === 'code' && (
            <GrowTextarea minRows={8} className="field-code" value={data[f.key] || ''}
              onChange={e => setData({ ...data, [f.key]: e.target.value })} />
          )}
          {f.type === 'json' && (
            <GrowTextarea minRows={4} className="field-code"
              value={typeof data[f.key] === 'string' ? data[f.key] : JSON.stringify(data[f.key], null, 2)}
              onChange={e => {
                try { setData({ ...data, [f.key]: JSON.parse(e.target.value) }); }
                catch { setData({ ...data, [f.key]: e.target.value }); }
              }} />
          )}
          {f.type === 'checkbox' && (() => {
            // 추천친구 페이백은 한 번 체크되면 잠금 (중복 지급 방지) — 체크된 날짜만 표시
            const locked = f.key === 'referred_payback_used' && !!data[f.key];
            return (
              <>
                <input type="checkbox" checked={!!data[f.key]} disabled={locked}
                  onChange={e => setData({ ...data, [f.key]: e.target.checked })} />
                {locked && (
                  <span className="field-hint" style={{ marginLeft: 8, display: 'inline' }}>
                    {data.referred_payback_used_at
                      ? `지급 완료 (${new Date(data.referred_payback_used_at).toLocaleString('ko-KR')}) — 수정 불가`
                      : '지급 완료 — 수정 불가'}
                  </span>
                )}
              </>
            );
          })()}
          {f.type === 'select' && (
            <select value={data[f.key] || ''} onChange={e => setData({ ...data, [f.key]: e.target.value })}>
              <option value="">선택</option>
              {f.options.map(o => {
                const opt = typeof o === 'object' ? o : { value: o, label: o };
                return <option key={opt.value} value={opt.value}>{opt.label}</option>;
              })}
            </select>
          )}
          {f.type === 'question_type_select' && (
            <select value={data[f.key] || 'subjective'}
              onChange={e => setData({ ...data, [f.key]: e.target.value })}>
              <option value="subjective">주관식</option>
              <option value="multiple_choice">객관식</option>
            </select>
          )}
          {f.type === 'exam_select' && (
            <select value={data[f.key] || ''} onChange={e => setData({ ...data, [f.key]: e.target.value })}>
              <option value="">선택</option>
              {EXAMS.map(ex => <option key={ex} value={ex}>{examLabel(ex)}</option>)}
            </select>
          )}
          {f.type === 'theory_select' && (
            <select value={data[f.key] || ''}
              onChange={e => setData({ ...data, [f.key]: e.target.value || null, section_id: null })}>
              <option value="">미연결</option>
              {theoryList.map(t => <option key={t.id} value={t.id}>{t.id}. {t.title}</option>)}
            </select>
          )}
          {f.type === 'section_select' && (
            <select value={data[f.key] || ''}
              onChange={e => setData({ ...data, [f.key]: e.target.value ? parseInt(e.target.value) : null })}>
              <option value="">미연결</option>
              {filteredSections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          )}
          {f.type === 'coding_theory_select' && (
            <select value={data[f.key] || ''} onChange={e => setData({ ...data, [f.key]: e.target.value ? parseInt(e.target.value) : null })}>
              <option value="">미연결</option>
              {codingTheoryList.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          )}
        </div>
        );
      })}
    </div>
  );
}

// File System Access API(Chrome/Edge 전용)로 public/images 폴더 핸들을 IndexedDB에 저장해 재사용.
// 최초 1회만 폴더 선택 다이얼로그가 뜨고, 이후엔 저장된 핸들의 권한만 재확인한다.
const FS_UPLOAD_SUPPORTED = typeof window !== 'undefined' && !!window.showDirectoryPicker;
const FS_HANDLE_DB = 'admin-fs-handles';
const FS_HANDLE_STORE = 'handles';
const FS_HANDLE_KEY = 'public-images-dir';

function openHandleDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(FS_HANDLE_DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(FS_HANDLE_STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function getStoredImagesDirHandle() {
  const db = await openHandleDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FS_HANDLE_STORE, 'readonly');
    const req = tx.objectStore(FS_HANDLE_STORE).get(FS_HANDLE_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
async function storeImagesDirHandle(handle) {
  const db = await openHandleDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FS_HANDLE_STORE, 'readwrite');
    tx.objectStore(FS_HANDLE_STORE).put(handle, FS_HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
const sanitizeFileName = (name) => name.replace(/[^\w.\-가-힣]/g, '_');

// fname이 이미 폴더 안에 있으면 true (덮어쓰기 확인용).
async function fileExistsInDir(folderHandle, fname) {
  try {
    await folderHandle.getFileHandle(fname, { create: false });
    return true;
  } catch {
    return false;
  }
}
async function writeFileToImagesDir(rootHandle, folder, file, fname) {
  const folderHandle = await rootHandle.getDirectoryHandle(folder, { create: true });
  if (await fileExistsInDir(folderHandle, fname)) {
    if (!window.confirm(`"${fname}" 파일이 이미 있어요. 덮어쓸까요?`)) {
      throw new Error('CANCELLED');
    }
  }
  const fileHandle = await folderHandle.getFileHandle(fname, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(file);
  await writable.close();
  return fname;
}

// 이미지 선택: public/images/{folder} 안의 파일 목록(manifest.json)을 썸네일 그리드로 보여주고 고르면 연결.
// "업로드" 버튼은 File System Access API로 데스크탑 파일을 골라 곧바로 public/images/{folder}에 저장한다
// (개발 서버 로컬 실행 중에만 의미 있음 — 배포된 사이트는 자체 파일시스템에 쓸 수 없어 Chrome/Edge 개발 환경 전용 기능).
let imageManifestCache = null;
// 폴더별로 이번 페이지 세션(새로고침 전까지) 중 업로드한 파일명. manifest.json은 서버 재시작/재빌드 전엔
// 갱신되지 않으므로, 다른 문제 편집 화면으로 넘어갔다 와도 방금 올린 이미지가 선택 목록에 보이도록
// 컴포넌트 인스턴스가 아니라 모듈 스코프에 저장해 모든 ImagePickerField가 공유한다.
const addedImagesCache = {};
// scripts/generateImageManifest.js의 FOLDERS와 동일한 목록 — 관리자가 문제 유형과 무관하게 원하는 폴더를 고를 수 있게 함.
const IMAGE_FOLDER_OPTIONS = [
  { value: 'theoryQuiz', label: '이론 (theoryQuiz)' },
  { value: 'hist', label: '기출코딩 (hist)' },
];
function ImagePickerField({ label, fieldKey, folder, data, setData }) {
  const [open, setOpen] = useState(false);
  const [manifest, setManifest] = useState(imageManifestCache);
  const [activeFolder, setActiveFolder] = useState(folder);
  const [addedFiles, setAddedFiles] = useState(() => addedImagesCache[activeFolder] || []);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingName, setPendingName] = useState('');
  const [connectedFolderName, setConnectedFolderName] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open && !manifest) {
      fetch('/images/manifest.json')
        .then(r => r.json())
        .then(m => { imageManifestCache = m; setManifest(m); })
        .catch(() => setManifest({}));
    }
  }, [open, manifest]);

  // 어떤 폴더가 연결돼 있는지 화면에 보여줘서, 엉뚱한 폴더를 골랐을 때 업로드 전에 바로 알아챌 수 있게 함
  // (handle.name은 최하위 폴더명만 나옴 — 브라우저 보안상 전체 경로는 알 수 없음. "images"가 아니면 잘못 고른 것).
  useEffect(() => {
    getStoredImagesDirHandle().then(h => setConnectedFolderName(h ? h.name : null)).catch(() => setConnectedFolderName(null));
  }, []);

  const selectFolder = (f) => { setActiveFolder(f); setAddedFiles(addedImagesCache[f] || []); };

  const manifestFiles = (manifest && manifest[activeFolder]) || [];
  const files = [...manifestFiles, ...addedFiles.filter(f => !manifestFiles.includes(f))];
  const current = data[fieldKey] || '';

  const handleUploadClick = () => {
    if (!FS_UPLOAD_SUPPORTED) {
      setUploadErr('이 브라우저는 업로드를 지원하지 않아요. Chrome/Edge를 사용하거나 파일을 직접 public/images 폴더에 넣어주세요.');
      return;
    }
    setUploadErr('');
    fileInputRef.current?.click();
  };

  // 파일만 골라두고 아직 쓰지 않음 — 파일명을 확인/수정하고 "저장" 버튼을 직접 눌러야 실제로 기록된다.
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadErr('');
    setPendingFile(file);
    setPendingName(sanitizeFileName(file.name));
  };

  // "이 폴더에 저장" 클릭 = 사용자 제스처. showDirectoryPicker/requestPermission은 반드시 이 안에서
  // (다른 네이티브 다이얼로그 없이) 곧바로 호출해야 "Must be handling a user gesture" 오류가 안 난다.
  const handleConfirmSave = async () => {
    const fname = pendingName.trim();
    if (!fname) { setUploadErr('파일명을 입력해주세요.'); return; }
    setUploading(true);
    setUploadErr('');
    try {
      const stored = await getStoredImagesDirHandle().catch(() => null);
      let rootHandle = stored;
      if (rootHandle) {
        const perm = await rootHandle.queryPermission({ mode: 'readwrite' });
        if (perm !== 'granted' && (await rootHandle.requestPermission({ mode: 'readwrite' })) !== 'granted') {
          rootHandle = null;
        }
      }
      if (!rootHandle) {
        rootHandle = await window.showDirectoryPicker({ id: 'public-images', mode: 'readwrite' });
        await storeImagesDirHandle(rootHandle);
      }
      setConnectedFolderName(rootHandle.name);
      await writeFileToImagesDir(rootHandle, activeFolder, pendingFile, fname);
      const nextForFolder = [...(addedImagesCache[activeFolder] || []), fname];
      addedImagesCache[activeFolder] = nextForFolder;
      setAddedFiles(nextForFolder);
      setData({ ...data, [fieldKey]: `/images/${activeFolder}/${fname}` });
      setOpen(false);
      setPendingFile(null);
      setPendingName('');
    } catch (err) {
      if (err?.message !== 'CANCELLED' && err?.name !== 'AbortError') setUploadErr('업로드 실패: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleChangeFolder = async () => {
    setUploadErr('');
    try {
      const handle = await window.showDirectoryPicker({ id: 'public-images', mode: 'readwrite' });
      await storeImagesDirHandle(handle);
      setConnectedFolderName(handle.name);
    } catch (err) {
      if (err?.name !== 'AbortError') setUploadErr('폴더 선택 실패: ' + err.message);
    }
  };

  return (
    <div className="admin-field">
      <label>{label}</label>
      <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
      <div className="image-picker-current">
        {current
          ? <img src={current} alt="" className="image-picker-thumb-current" />
          : <span className="field-hint">선택 안 됨</span>}
        <select value={activeFolder} onChange={e => selectFolder(e.target.value)}>
          {IMAGE_FOLDER_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button type="button" onClick={() => setOpen(true)}>이미지 선택</button>
        <button type="button" onClick={handleUploadClick} disabled={uploading}>
          {uploading ? '업로드 중...' : '이미지 업로드'}
        </button>
        {current && (
          <button type="button" onClick={() => setData({ ...data, [fieldKey]: null })}>제거</button>
        )}
      </div>
      {FS_UPLOAD_SUPPORTED && (
        <div className="field-hint">
          연결된 폴더: <b>{connectedFolderName || '없음'}</b>
          {connectedFolderName && connectedFolderName !== 'images' && ' — "images" 폴더가 아니면 잘못 고른 폴더예요.'}
          {' '}<button type="button" className="btn-sm" onClick={handleChangeFolder}>폴더 선택/변경</button>
        </div>
      )}
      {pendingFile && (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
          <input type="text" style={{ flex: 1, minWidth: 160 }} value={pendingName}
            onChange={e => setPendingName(sanitizeFileName(e.target.value))} placeholder="저장할 파일명" />
          <button type="button" className="btn-activate" onClick={handleConfirmSave} disabled={uploading}>
            {uploading ? '저장 중...' : '이 폴더에 저장'}
          </button>
          <button type="button" onClick={() => { setPendingFile(null); setPendingName(''); }} disabled={uploading}>취소</button>
        </div>
      )}
      {uploadErr && <div className="field-hint" style={{ color: 'var(--danger, #d33)' }}>{uploadErr}</div>}
      {open && (
        <div className="image-picker-overlay" onClick={() => setOpen(false)}>
          <div className="image-picker-panel" onClick={e => e.stopPropagation()}>
            <div className="image-picker-panel-header">
              <span>{activeFolder} 이미지 선택 ({files.length}개)</span>
              <button type="button" className="content-search-close" onClick={() => setOpen(false)}>닫기</button>
            </div>
            <div className="image-picker-grid">
              {files.map(fname => {
                const path = `/images/${activeFolder}/${fname}`;
                return (
                  <div key={fname}
                    className={`image-picker-item ${current === path ? 'selected' : ''}`}
                    onClick={() => { setData({ ...data, [fieldKey]: path }); setOpen(false); }}>
                    <img src={path} alt={fname} />
                    <span>{fname}</span>
                  </div>
                );
              })}
              {manifest && files.length === 0 && <div className="field-hint">이미지 없음</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// <보기> 항목: 쉼표(,)로 구분해 한 줄로 입력. 라벨 스타일(a,b,c / A,B,C / ㄱ,ㄴ,ㄷ / 가,나,다)은 관리자가 선택.
// 열 개수(bogi_cols)만 관리자가 지정 — 행 수는 항목 개수/열 개수로 자동 결정(CSS grid가 자동 줄바꿈).
// 예: 4개에 열 2 → 2행 2열, 열 4 → 1행 4열, 열 1 → 4행 1열.
const BOGI_LABEL_STYLE_OPTIONS = [
  { value: 'kr', label: 'ㄱ, ㄴ, ㄷ' },
  { value: 'ga', label: '가, 나, 다' },
  { value: 'abc', label: 'a, b, c' },
  { value: 'ABC', label: 'A, B, C' },
  { value: 'none', label: '라벨 없음' },
];
function BogiField({ label, data, setData }) {
  const [text, setText] = useState(() => (Array.isArray(data.bogi_items) ? data.bogi_items.join(', ') : ''));
  const cols = data.bogi_cols || 2;
  const style = data.bogi_label_style || 'kr';

  const commit = (nextText, nextCols = cols, nextStyle = style) => {
    setText(nextText);
    const items = nextText.split(',').map(v => v.trim()).filter(Boolean);
    setData({ ...data, bogi_items: items.length ? items : null, bogi_cols: nextCols, bogi_label_style: nextStyle });
  };

  const previewItems = text.split(',').map(v => v.trim()).filter(Boolean);

  return (
    <div className="admin-field">
      <label>{label}</label>
      <textarea rows={2} placeholder="쉼표(,)로 구분해서 입력 (예: 기밀성, 무결성, 가용성)"
        value={text} onChange={e => commit(e.target.value)} />
      {previewItems.length > 0 && (
        <div className="field-hint">
          {previewItems.map((it, i) => (style === 'none' ? it : `${bogiLabel(i, style)}. ${it}`)).join('  ')}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        <span className="field-hint">라벨</span>
        <select value={style} onChange={e => commit(text, cols, e.target.value)}>
          {BOGI_LABEL_STYLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span className="field-hint">열 개수</span>
        <input type="number" min={1} style={{ width: 60 }} value={cols}
          onChange={e => commit(text, Math.max(1, parseInt(e.target.value) || 1))} />
        <span className="field-hint">(행 수는 항목 개수에 맞춰 자동)</span>
      </div>
    </div>
  );
}

// 객관식 선택지: 항목을 행으로 추가/삭제하고, 각 행의 "정답" 체크박스로 채점 기준을 정한다.
// (복수 체크 가능 — 정답이 여러 개인 문제도 지원. 학습 화면은 choices[].correct 를 그대로 채점에 사용)
function ChoicesField({ label, data, setData }) {
  const [items, setItems] = useState(() =>
    Array.isArray(data.choices) && data.choices.length
      ? data.choices.map(c => ({ text: c.text || '', correct: !!c.correct }))
      : [{ text: '', correct: false }, { text: '', correct: false }]
  );

  const commit = (next) => {
    setItems(next);
    const cleaned = next.filter(it => it.text.trim());
    setData({ ...data, choices: cleaned.length ? cleaned.map(it => ({ text: it.text.trim(), correct: it.correct })) : null });
  };
  const setText = (i, v) => commit(items.map((it, idx) => idx === i ? { ...it, text: v } : it));
  const toggleCorrect = (i) => commit(items.map((it, idx) => idx === i ? { ...it, correct: !it.correct } : it));
  const addItem = () => commit([...items, { text: '', correct: false }]);
  const removeItem = (i) => { const next = items.filter((_, idx) => idx !== i); commit(next.length ? next : [{ text: '', correct: false }]); };

  return (
    <div className="admin-field">
      <label>{label}</label>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
          <span style={{ width: 20, textAlign: 'center', color: 'var(--text-muted)' }}>{CIRCLE_NUMS[i] || i + 1}</span>
          <input type="text" style={{ flex: 1 }} placeholder="선택지 내용" value={it.text}
            onChange={e => setText(i, e.target.value)} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={it.correct} onChange={() => toggleCorrect(i)} /> 정답
          </label>
          <button type="button" className="btn-sm btn-delete" onClick={() => removeItem(i)}
            disabled={items.length <= 2}>삭제</button>
        </div>
      ))}
      <button type="button" className="btn-sm btn-activate" onClick={addItem}>+ 선택지 추가</button>
      <div className="field-hint">"정답" 체크한 선택지가 학습 화면 채점 기준이 됩니다 (여러 개 체크하면 복수 정답 문제).</div>
    </div>
  );
}

// 정답 처리칸: 빈칸(가/나 등)을 행으로 추가/삭제. 각 행 = 머리말(header, 선택) + 채점 내용(check).
// 저장은 answer_check 에 JSON 배열([{header,check}])로, mode 는 answer_check_mode 로.
function AnswerCheckField({ label, data, setData }) {
  const mode = data.answer_check_mode || 'multi';
  // rows는 로컬 state로 관리 — data.answer_check(저장용 직렬화 값)에서 매 렌더마다 다시 만들면
  // 아래 commit()이 내용 없는 빈 행을 지워버려서, 방금 추가한 빈 행이 바로 사라져버림.
  // 최초 진입 시 1번만 기존 값으로 초기화하고, 이후엔 이 rows가 화면의 기준이 된다.
  const [rows, setRows] = useState(() => parseAnswerCheckRows(data.answer_check));

  const commit = (nextRows, nextMode = mode) => {
    setRows(nextRows);
    // 저장(직렬화)할 땐 내용이 하나도 없는 행만 제외 (화면 표시는 nextRows 그대로 유지)
    const cleaned = nextRows.filter(r => (r.header || '').trim() || (r.check || '').trim());
    const serialized = cleaned.length === 0 ? ''
      : (cleaned.length === 1 && !cleaned[0].header.trim())
        ? cleaned[0].check.trim()                                   // 단일 빈칸·머리말 없음 → 평문(간결)
        : JSON.stringify(cleaned.map(r => ({ header: r.header.trim(), check: r.check.trim() })));
    setData({ ...data, answer_check: serialized, answer_check_mode: nextMode });
  };
  const setRow = (i, patch) => { const r = rows.map((row, idx) => idx === i ? { ...row, ...patch } : row); commit(r); };
  const addRow = () => commit([...rows, { header: '', check: '' }]);
  const removeRow = (i) => { const r = rows.filter((_, idx) => idx !== i); commit(r.length ? r : [{ header: '', check: '' }]); };

  return (
    <div className="admin-field">
      <label>{label}</label>
      <select value={mode} onChange={e => commit(rows, e.target.value)} style={{ marginBottom: 8 }}>
        <option value="multi">다중 (OR - 한 칸 안 답 중 하나와 정확히 일치)</option>
        <option value="sentence">문장 (AND - 한 칸 안 단어를 모두 포함)</option>
      </select>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'flex-start' }}>
          <input type="text" style={{ width: 90 }} value={r.header}
            placeholder="머리말(선택)" title="예: (가) — 비우면 학습 화면에서 숨김"
            onChange={e => setRow(i, { header: e.target.value })} />
          <input type="text" style={{ flex: 1 }} value={r.check}
            placeholder={mode === 'sentence' ? '모두 포함할 단어 (콤마 구분)' : '정답 (콤마=OR, 예: 20&(개월|월))'}
            onChange={e => setRow(i, { check: e.target.value })} />
          <button type="button" className="btn-sm btn-delete" onClick={() => removeRow(i)}
            disabled={rows.length === 1}>삭제</button>
        </div>
      ))}
      <button type="button" className="btn-sm btn-activate" onClick={addRow}>+ 빈칸 추가</button>
      <div className="field-hint">
        비워두면 "답" 칸으로 채점. 빈칸을 여러 개 만들면 학습 화면에도 그만큼 입력칸이 생기고, <b>각 빈칸이 모두 맞아야 정답</b> (예: 머리말 <code>(가)</code>=결합도, <code>(나)</code>=응집도).<br />
        한 칸 안에서 콤마(,)로 답 나열, <code>(a|b|c)</code> 괄호로 그 중 하나 선택 가능 (앞뒤에 다른 글자 바로 붙여도 됨). <b>괄호는 항상 생략 가능</b>이라 <code>애자일(방법론|기법)</code> 하나로 애자일/애자일방법론/애자일기법 셋 다 정답 처리됩니다.<br />
        옵션에 공백이 있으면 <code>'...'</code>로 감싸도 되고(따옴표는 채점 시 제거됨), 공백 자체는 채점할 때 무시되니 <code>'1 기법'</code>과 <code>1기법</code>은 똑같이 처리됩니다.
      </div>
    </div>
  );
}

// answer_check 문자열(JSON 배열 또는 평문)을 편집용 [{header,check}] 배열로 변환. 항상 최소 1행.
function parseAnswerCheckRows(raw) {
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const j = JSON.parse(raw);
      if (Array.isArray(j) && j.length) {
        return j.map(b => ({ header: String(b.header || ''), check: String(b.check || '') }));
      }
    } catch { /* 평문 → 단일 빈칸 */ }
    return [{ header: '', check: raw }];
  }
  return [{ header: '', check: '' }];
}

function SimpleForm({ tab, row, theoryList, sectionList, codingTheoryList, filterTheory, filterExam, onSave, onCancel, allRows, onNavigate }) {
  const fields = getEditFields(tab);
  const isNew = !row;
  const initial = row ? { ...row } : {};
  if (isNew) {
    if (filterTheory && (tab === 'theory_section' || tab === 'theory_quiz' || tab === 'concept_quiz')) initial.theory_id = filterTheory;
    if (filterExam && (tab === 'theory_quiz' || tab === 'hist_coding_quiz')) initial.exam = filterExam;
  }

  const [data, setData] = useState(initial);

  const buildPayload = () => {
    const payload = {};
    fields.forEach(f => { if (data[f.key] !== undefined && data[f.key] !== '') payload[f.key] = data[f.key]; });
    return payload;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(buildPayload());
  };

  // 순차 편집: 저장 후 인접 문제로 이동
  const curIdx = !isNew && allRows ? allRows.findIndex(r => r.id === row.id) : -1;
  const prevRow = curIdx > 0 ? allRows[curIdx - 1] : null;
  const nextRow = allRows && curIdx >= 0 && curIdx < allRows.length - 1 ? allRows[curIdx + 1] : null;
  const goNav = async (target) => {
    const ok = await onSave(buildPayload());
    if (ok !== false && onNavigate) onNavigate(target);
  };

  const showProblemPreview = tab === 'coding_quiz' || tab === 'hist_coding_quiz';

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <h3>{isNew ? '새로 추가' : `수정 (ID: ${row.id})`}</h3>
      <FormFields fields={fields} data={data} setData={setData}
        theoryList={theoryList} sectionList={sectionList} codingTheoryList={codingTheoryList} />
      {showProblemPreview && (
        <div className="admin-inline-preview">
          <div className="section-preview-header">미리보기</div>
          <div className="section-preview-body">
            <div className="dk-problems-grid">
              <ProblemCard
                problem={{
                  question: data.question || '',
                  code: data.code || '',
                  answer: data.answer || '',
                  answer_check_mode: data.answer_check_mode || '',
                  answer_check: data.answer_check || '',
                  explanation: data.explanation || '',
                  level: data.level || '',
                }}
                index={0}
                language={data.language}
                stateId="admin-preview"
                problemStates={{}}
                onStateChange={() => {}}
                userAnswers={{}}
                saveUserAnswer={() => {}}
              />
            </div>
          </div>
        </div>
      )}
      <div className="admin-form-btns">
        <button type="submit" className="btn-save">{isNew ? '추가' : '저장'}</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>취소</button>
        {!isNew && prevRow && <button type="button" className="btn-secondary" onClick={() => goNav(prevRow)}>← 저장 후 이전</button>}
        {!isNew && nextRow && <button type="button" className="btn-secondary" onClick={() => goNav(nextRow)}>저장 후 다음 →</button>}
      </div>
    </form>
  );
}

export default AdminPage;
