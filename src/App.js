import React, { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import { useData } from './DataContext';
import TheoryContent from './pages/TheoryPage';
import CodingContent from './pages/CodingPage';
import WrittenExamContent, { WrittenWrongContent } from './pages/WrittenExamPage';
import CodeRunner from './components/CodeRunner';
import MemoPanel from './components/MemoPanel';
import SubscribeLockOverlay from './components/SubscribeLockOverlay';
import ContentSearch from './components/ContentSearch';
import StudyGuideModal from './components/StudyGuideModal';
import GongiCramContent from './pages/GongiCramPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import GuestPage from './pages/GuestPage';
import SubscribePage from './pages/SubscribePage';
import { supabase } from './config/supabaseClient';
import { useStudySync } from './config/useStudySync';
import { useSubscription } from './config/useSubscription';
import { useActivityTracking } from './config/useActivityTracking';
import { EXAM_CHEATSHEET } from './config/examCheatSheet';
import { splitSectionTitle } from './utils/renderHelpers';
import { CODING_CORE_TYPES, HIST_TYPE_MAP } from './config/codingCoreTypes';

const CONTACT_KAKAO_URL = 'https://open.kakao.com/o/s2QljSBi';
const ADMIN_ONLY_THEORY_IDS = new Set(['13']);
// 지금 어느 시험(필기/실기) 기간인지에 따라 바꿔주는 값 — 첫 화면 탭과 구독 완료 후 이동 위치가 둘 다 이 값을 따른다.
// 실기 시험 기간으로 넘어가면 'coding'으로 바꾸면 둘 다 같이 바뀐다.
const DEFAULT_CATEGORY = 'written';

const FEEDBACK_CATEGORY_LABELS = { coding: '코딩', theory: '이론', past: '오답/정리' };
const FEEDBACK_SUBTAB_LABELS = {
  learn: '개념', hist: '기출학습', quiz: '기출학습',
  'wrong-concepts': '개념', 'wrong-problems': '기출학습',
  'coding-core': '코딩핵심', cheatsheet: '벼락치기',
};

const codingGroups = [
  { label: '공통', ids: [], isCommon: true },
  { label: 'C', ids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { label: 'Java', ids: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22] },
  { label: 'Python', ids: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33] },
];

function buildProblemLists(data) {
  const { quizData, codingData, histCoding, unitNames, quizUnitMap, writtenExamData } = data;

  const theoryProblemList = [];
  unitNames.forEach((_, ui) => {
    const unitNum = ui + 1;
    quizData.chapters.forEach(ch => {
      if (quizUnitMap[ch.id] === unitNum) {
        ch.questions.forEach(q => {
          theoryProblemList.push({ id: `tq-${ch.id}-${q.id}`, chId: ch.id, qId: q.id });
        });
      }
    });
  });

  const codingProblemList = [];
  codingData.units.forEach(unit => {
    unit.problems.forEach(p => {
      codingProblemList.push({ id: `cp-${unit.id}-${p.id}`, unitId: unit.id, pId: p.id });
    });
  });
  // 실제 "코딩 기출문제" 화면(CodingPage 'hist' 모드)과 동일하게 C->Java->Python 순, 각 언어 내 원래 순서로 나열
  ['c', 'java', 'python'].forEach(lang => {
    histCoding.chapters.filter(ch => (ch.language || 'c') === lang).forEach(ch => {
      codingProblemList.push({ id: `hc-${ch.id}-1`, chId: ch.id });
    });
  });

  const writtenProblemList = [];
  (writtenExamData?.rounds || []).forEach(r => {
    r.questions.forEach(q => {
      writtenProblemList.push({ id: `we-${r.exam}-${q.question_no}`, exam: r.exam, qNo: q.question_no });
    });
  });

  return { theoryProblemList, codingProblemList, writtenProblemList };
}

function App() {
  const data = useData();
  const { codingData, codingTheory, histCoding, unitNames, quizUnitMap, getUnitQuizCount, theoryData, writtenExamData } = data;
  const { theoryProblemList, codingProblemList, writtenProblemList } = buildProblemLists(data);

  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [guestWantsLogin, setGuestWantsLogin] = useState(false);
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [subReq, setSubReq] = useState(null);
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [subTab, setSubTab] = useState('learn');
  const [gongiTab, setGongiTab] = useState('major');
  const [selectedWrittenExam, setSelectedWrittenExam] = useState(null);
  const [roundSortAsc, setRoundSortAsc] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [, setOpenSectionIdxes] = useState([0]);
  const [viewSectionIdx, setViewSectionIdx] = useState(0);
  const [selectedChapterId, setSelectedChapterId] = useState(null);
  const [theoryQuizCat, setTheoryQuizCat] = useState('all');
  const mainRef = useRef(null);
  const [focusedCell, setFocusedCell] = useState(null);
  const [openCodingGroup, setOpenCodingGroup] = useState('C');
  const [theorySortBy, setTheorySortBy] = useState('unit');
  const [panelMode, setPanelMode] = useState('memo');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [rightPanelWidth, setRightPanelWidth] = useState(300);
  const [rpContentHeight, setRpContentHeight] = useState(330);
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark');
  const [showProfile, setShowProfile] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const isResizing = useRef(false);
  const isResizingRight = useRef(false);
  const rpHeightDrag = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s) fetchProfile(s.user.id);
      else setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s) fetchProfile(s.user.id, _event);
      else { setUserProfile(null); setAuthLoading(false); setTheorySortBy('unit'); window.location.hash = ''; }
    });
    // 뒤로가기 등으로 bfcache에서 화면이 그대로 복원되면 실제 로그인 상태와 화면이 어긋날 수 있어
    // 이 경우 세션을 다시 확인해 화면을 최신 상태로 맞춘다.
    const onPageShow = (e) => {
      if (!e.persisted) return;
      supabase.auth.getSession().then(({ data: { session: s } }) => {
        setSession(s);
        if (s) fetchProfile(s.user.id);
        else { setUserProfile(null); setAuthLoading(false); }
      });
    };
    window.addEventListener('pageshow', onPageShow);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  const fetchProfile = async (authId, authEvent) => {
    let { data } = await supabase.from('users').select('*').eq('auth_id', authId).single();
    if (!data) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: newUser } = await supabase.from('users').insert({
          auth_id: authId,
          name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          email: user.email,
          is_admin: false,
          is_subscribed: false,
        }).select().single();
        data = newUser;
      }
    }
    setUserProfile(data);
    setAuthLoading(false);
    // SIGNED_IN은 실제 로그인 시점에만 오고, 새로고침 시 세션 복원(INITIAL_SESSION)에는 안 오므로
    // 로그인 기록이 새로고침마다 쌓이지 않는다.
    if (authEvent === 'SIGNED_IN' && data?.id) {
      supabase.from('login_history').insert({ user_id: data.id, event: 'login' }).then(() => {});
    }
  };

  useEffect(() => {
    const onHash = () => {
      setShowAdmin(window.location.hash === '#admin');
      if (window.location.hash === '#subscribe') {
        window.location.hash = '';
        setShowSubscribe(true);
      }
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const fetchSubReq = useCallback(async () => {
    if (!userProfile?.id) { setSubReq(null); return; }
    const { data } = await supabase.from('subscribe_requests')
      .select('*')
      .eq('user_id', userProfile.id)
      .order('created_at', { ascending: false })
      .limit(1);
    setSubReq((data && data[0]) || null);
  }, [userProfile?.id]);

  useEffect(() => { fetchSubReq(); }, [fetchSubReq]);

  const goAdmin = async () => {
    // 관리자 화면 진입 직전 서버에서 is_admin을 다시 확인 (캐시된 값이 아닌 최신 권한 반영)
    if (session) await fetchProfile(session.user.id);
    window.location.hash = '#admin';
  };
  const goStudy = () => { window.location.hash = ''; if (session) fetchProfile(session.user.id); };

  const buildFeedbackContext = () => {
    const parts = [FEEDBACK_CATEGORY_LABELS[category] || category, FEEDBACK_SUBTAB_LABELS[subTab] || subTab];
    if (category === 'coding' && subTab === 'learn') parts.push(openCodingGroup);
    const section = (theoryData?.units || []).flatMap(u => u.sections).find(s => s.id === selectedChapterId);
    const codingChapter = (codingTheory?.chapters || []).find(c => c.id === selectedChapterId);
    const title = section?.title || codingChapter?.title;
    if (title) parts.push(title);
    return parts.join(' > ');
  };

  const submitFeedback = async () => {
    const message = feedbackText.trim();
    if (!message || feedbackSubmitting || !userProfile?.id) return;
    setFeedbackSubmitting(true);
    const { error } = await supabase.from('user_feedback').insert({
      user_id: userProfile.id,
      name: userProfile.name,
      email: userProfile.email,
      message,
      context: buildFeedbackContext(),
    });
    setFeedbackSubmitting(false);
    if (!error) {
      setFeedbackText('');
      setFeedbackSent(true);
      setTimeout(() => setFeedbackSent(false), 2000);
    }
  };

  const handleLogout = async () => {
    if (userProfile?.id) {
      await supabase.from('login_history').insert({ user_id: userProfile.id, event: 'logout' });
    }
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
    setGuestWantsLogin(false);
    window.location.hash = '';
  };

  // 콘텐츠 보호: 인쇄(Ctrl/Cmd+P) 차단, 드래그/우클릭 차단
  useEffect(() => {
    const blockPrint = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
      }
    };
    const blockDrag = (e) => e.preventDefault();
    const blockContextMenu = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.target.closest('.main-area, .sidebar, .right-panel')) e.preventDefault();
    };
    window.addEventListener('keydown', blockPrint);
    window.addEventListener('dragstart', blockDrag);
    window.addEventListener('contextmenu', blockContextMenu);
    return () => {
      window.removeEventListener('keydown', blockPrint);
      window.removeEventListener('dragstart', blockDrag);
      window.removeEventListener('contextmenu', blockContextMenu);
    };
  }, []);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (isResizing.current) {
        setSidebarWidth(Math.max(200, Math.min(450, e.clientX)));
      }
      if (isResizingRight.current) {
        setRightPanelWidth(Math.max(220, Math.min(500, window.innerWidth - e.clientX)));
      }
    };
    const onMouseUp = () => { isResizing.current = false; isResizingRight.current = false; document.body.style.cursor = ''; document.body.style.userSelect = ''; };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp); };
  }, []);

  const { problemStates, userAnswers, updateState, saveUserAnswer, cycleState, starredProblems, unstarProblem, resetProblems, loaded: studyLoaded } = useStudySync(userProfile, data);
  const { isSubscribed, codingAccess, isTheoryUnitLocked, isSectionLocked, isContentLocked, isCodingUnitLocked, isQuizLocked, isWrongNotesLocked } = useSubscription(userProfile);
  useActivityTracking(userProfile?.id, session && !showAdmin ? `${category}_${subTab}` : null);

  // 13단원(공기업전공)은 정처기Certy와 완전히 분리된 별도 제품(공기업Certy)로만 노출됨
  const isAdminUser = !!userProfile?.is_admin;
  const visibleTheoryData = !theoryData ? theoryData : {
    units: theoryData.units.filter(u => !ADMIN_ONLY_THEORY_IDS.has(u.id)),
  };
  const visibleUnitNames = !theoryData ? unitNames : visibleTheoryData.units.map(u => `${u.id}. ${u.title}`);
  // 공기업Certy — 관리자 계정에서만 노출. 공개 시 아래 isAdminUser 조건 제거
  const unit13Idx = theoryData ? theoryData.units.findIndex(u => u.id === '13') : -1;
  const gongiEnabled = isAdminUser && unit13Idx >= 0;

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'dark') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', next);
  };

  // 메모/코드창 세로 크기 조절 핸들. Pointer Capture를 써서 드래그 중 포인터가
  // 창 밖으로 나가도 이 요소가 계속 이벤트를 받고, 마우스를 어떻게 놓든
  // onLostPointerCapture가 항상 호출되게 해서 드래그 상태가 안 풀리는 문제를 방지.
  const startRpResize = (e) => {
    e.preventDefault();
    rpHeightDrag.current = { startY: e.clientY, startHeight: rpContentHeight };
    document.body.style.cursor = 'row-resize';
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onRpResizeMove = (e) => {
    if (!rpHeightDrag.current) return;
    const { startY, startHeight } = rpHeightDrag.current;
    setRpContentHeight(Math.max(150, Math.min(700, startHeight + (e.clientY - startY))));
  };
  const endRpResize = () => {
    rpHeightDrag.current = null;
    document.body.style.cursor = '';
  };

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [category, subTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollToTop = () => {
    if (mainRef.current) mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const currentProblems = category === 'theory' ? theoryProblemList :
                          category === 'coding' ? codingProblemList : [];

  const stateSymbol = (s) => {
    if (s === 'correct') return '●';
    if (s === 'triangle') return '△';
    if (s === 'wrong') return '✕';
    return '○';
  };

  const stateClass = (s) => {
    if (s === 'correct') return 'st-correct';
    if (s === 'triangle') return 'st-triangle';
    if (s === 'wrong') return 'st-wrong';
    return 'st-none';
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.innerWidth <= 900) setSidebarOpen(false);
  };

  const LANG_TO_GROUP = { c: 'C', java: 'Java', python: 'Python', common: '공통' };
  const goToSearchResult = (target) => {
    setSearchOpen(false);
    if (target.type === 'theory') {
      setCategory('theory'); setSubTab('learn');
      setViewSectionIdx(target.unitIdx); setSelectedChapterId(target.sectionId);
      requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(`theory-sec-${target.unitNum}-${target.sectionId}`)));
    } else if (target.type === 'coding') {
      const ch = codingTheory.chapters.find(c => c.id === target.chapterId);
      const clean = t => t.replace(/^(C |Java |Python )/, '').trim().toLowerCase();
      const matchedUnit = ch ? codingData.units.find(u => clean(u.title) === clean(ch.title)) : null;
      setCategory('coding'); setSubTab('learn');
      setOpenCodingGroup(LANG_TO_GROUP[target.language] || 'C');
      const anchorId = matchedUnit ? `coding-${matchedUnit.id}` : `theory-${target.chapterId}`;
      requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(anchorId)));
    }
  };

  const currentUnitLabel = (() => {
    if (category === 'theory') return subTab === 'quiz' ? (theoryQuizCat !== 'all' ? unitNames[theoryQuizCat - 1] : '이론 기출') : (viewSectionIdx != null ? unitNames[viewSectionIdx] : '이론 전체');
    if (category === 'coding') return subTab === 'hist' ? '코딩 기출' : (openCodingGroup || '코딩 전체');
    if (category === 'written') return selectedWrittenExam ? (writtenExamData?.rounds || []).find(r => r.exam === selectedWrittenExam)?.examLabel || '필기 기출' : '필기 기출';
    if (category === 'writtenWrong') return '필기 오답';
    return '오답';
  })();

  const unitProblems = (() => {
    if (category === 'theory') {
      if (subTab === 'quiz') {
        if (theoryQuizCat === 'all') return theoryProblemList;
        return theoryProblemList.filter(p => quizUnitMap[parseInt(p.id.split('-')[1])] === theoryQuizCat);
      }
      if (viewSectionIdx == null) return theoryProblemList;
      const unitNum = viewSectionIdx + 1;
      return theoryProblemList.filter(p => {
        const chId = parseInt(p.id.split('-')[1]);
        return quizUnitMap[chId] === unitNum;
      });
    }
    if (category === 'coding') {
      if (subTab === 'hist') return codingProblemList.filter(p => p.id.startsWith('hc-'));
      if (!openCodingGroup) return codingProblemList.filter(p => p.id.startsWith('cp-'));
      const group = codingGroups.find(g => g.label === openCodingGroup);
      if (!group) return codingProblemList;
      const ids = new Set(group.ids);
      return codingProblemList.filter(p => {
        const uid = parseInt(p.id.split('-')[1]);
        return ids.has(uid);
      });
    }
    if (category === 'written') return selectedWrittenExam ? writtenProblemList.filter(p => p.exam === selectedWrittenExam) : [];
    if (category === 'writtenWrong') return writtenProblemList.filter(p => starredProblems.has(p.id));
    return [...theoryProblemList, ...codingProblemList].filter(p => starredProblems.has(p.id));
  })();

  const unitTotal = unitProblems.length;
  const unitWrong = unitProblems.filter(p => problemStates[p.id] === 'wrong').length;

  // 오답(past) 탭은 이론/코딩을 합치지 않고 따로 집계하며,
  // 코딩은 활성 서브탭에 실제 보이는 문제 풀(개념=cp-, 기출학습=hc-)만 집계한다.
  const pastTheoryProblems = category === 'past' && subTab !== 'cheatsheet' ? theoryProblemList.filter(p => starredProblems.has(p.id)) : [];
  const pastCodingProblems = category === 'past' && subTab !== 'cheatsheet'
    ? codingProblemList.filter(p => starredProblems.has(p.id) && (subTab === 'wrong-concepts' ? p.id.startsWith('cp-') : p.id.startsWith('hc-')))
    : [];
  const pastTheoryWrong = pastTheoryProblems.filter(p => problemStates[p.id] === 'wrong').length;
  const pastCodingWrong = pastCodingProblems.filter(p => problemStates[p.id] === 'wrong').length;

  const depositPending = subReq && subReq.status === 'pending' && !isSubscribed;

  if (authLoading || (session && !studyLoaded)) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-base)', color: 'var(--text-muted)' }}>로딩중...</div>;
  }

  if (!session) {
    return guestWantsLogin
      ? <LoginPage />
      : <GuestPage onLoginClick={() => setGuestWantsLogin(true)} />;
  }

  if (showAdmin && userProfile?.is_admin) {
    return <AdminPage onBack={goStudy} userName={userProfile?.name || userProfile?.email} refetch={data.refetch} />;
  }

  if (showSubscribe) {
    const closeSubscribe = () => { setShowSubscribe(false); fetchSubReq(); if (session) fetchProfile(session.user.id); };
    return <SubscribePage
      onBack={closeSubscribe}
      onSubscribed={() => { closeSubscribe(); setCategory(DEFAULT_CATEGORY); }}
      userProfile={userProfile}
    />;
  }

  // 상단 대분류: 필기(기출/오답) / 실기(코딩/이론/오답정리) 두 트랙으로 묶어서 보여준다.
  const examTrack = (category === 'written' || category === 'writtenWrong') ? 'written' : 'practical';
  const selectCategory = (key) => {
    setCategory(key);
    setSubTab(key === 'past' ? 'wrong-concepts' : 'learn');
    setOpenSectionIdxes(key === 'theory' ? [0] : []);
    setSelectedChapterId(null);
    setSelectedWrittenExam(null);
    setPanelMode(key === 'coding' ? 'code' : 'memo');
  };

  return (
    <div className="app-layout">
      <header className="top-bar">
        <div className="top-bar-left">
          <button className="top-bar-icon-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="목차 열기/닫기">☰</button>
          <div className="top-bar-brand" role="button" tabIndex={0}
            onClick={() => { if (category === 'gongi') setCategory('coding'); else scrollToTop(); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { if (category === 'gongi') setCategory('coding'); else scrollToTop(); } }}
            aria-label="정처기Certy로 이동">
            <img className="top-bar-logo-img" src="/favicon.ico" alt="logo" />
            <span className="top-bar-title">정처기<span className="top-bar-title-en">Certy</span></span>
          </div>
          {isSubscribed && category !== 'gongi' && (
            <button className="top-bar-search-btn" onClick={() => setSearchOpen(true)} aria-label="내용 검색">
              <svg viewBox="0 -960 960 960" width="19" height="19" fill="currentColor"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z"/></svg>
            </button>
          )}
        </div>
        <div className="top-bar-right">
          {!isSubscribed && (
            <button className="top-bar-subscribe" onClick={() => setShowSubscribe(true)}>구독하기</button>
          )}
          {userProfile?.is_admin && (
            <button className="admin-link" onClick={goAdmin}>관리자</button>
          )}
          <button className="top-bar-guide" onClick={() => setGuideOpen(true)} aria-label="학습 가이드">
            <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 -960 960 960" fill="currentColor"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z"/></svg>
          </button>
          {guideOpen && <StudyGuideModal onClose={() => setGuideOpen(false)} />}
          <button className="top-bar-theme" onClick={toggleTheme} aria-label="테마 전환">
            {theme === 'dark' ? (
              <svg viewBox="0 -960 960 960" width="19" height="19" fill="currentColor"><path d="M480-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0 80q-83 0-141.5-58.5T280-480q0-83 58.5-141.5T480-680q83 0 141.5 58.5T680-480q0 83-58.5 141.5T480-280ZM200-440H40v-80h160v80Zm720 0H760v-80h160v80ZM440-760v-160h80v160h-80Zm0 720v-160h80v160h-80ZM256-650l-101-97 57-59 96 100-52 56Zm492 496-97-101 53-55 101 97-57 59Zm-98-550 97-101 59 57-100 96-56-52ZM154-212l101-97 55 53-97 101-59-57Z"/></svg>
            ) : (
              <svg viewBox="0 -960 960 960" width="19" height="19" fill="currentColor"><path d="M484-80q-84 0-157.5-32t-128-86.5Q144-253 112-326.5T80-484q0-146 93-257.5T410-880q-18 99 11 193.5T521-521q71 71 165.5 100T880-410q-26 144-138 237T484-80Zm0-80q88 0 163-44t118-117q-86-8-163-43.5T464-465q-61-61-97-138t-43-163q-72 43-116 117.5T164-484q0 134 93 229t227 95Zm-20-305Z"/></svg>
            )}
          </button>
          <button className="top-bar-user" onClick={() => {
            const next = !showProfile;
            setShowProfile(next);
            if (next) { fetchSubReq(); if (session) fetchProfile(session.user.id); }
          }}>{userProfile?.name || session.user.email}</button>
        </div>
        {showProfile && (
          <div className="profile-dropdown">
            <div className="profile-header">{userProfile?.name || '사용자'}</div>
            <div className="profile-email">{session.user.email}</div>
            <div className="profile-divider" />
            {depositPending && (
              <div className="profile-row"><span className="profile-label">입금 확인</span><span className="profile-value profile-pending">확인중</span></div>
            )}
            <div className="profile-row"><span className="profile-label">가입일</span><span className="profile-value">{userProfile?.created_at ? new Date(userProfile.created_at).toLocaleDateString('ko-KR') : '-'}</span></div>
            <div className="profile-row"><span className="profile-label">구독 시작</span><span className="profile-value">{userProfile?.subscription_start ? new Date(userProfile.subscription_start).toLocaleDateString('ko-KR') : '미구독'}</span></div>
            <div className="profile-row"><span className="profile-label">구독 종료</span><span className="profile-value">{userProfile?.subscription_end ? new Date(userProfile.subscription_end).toLocaleDateString('ko-KR') : '-'}</span></div>
            <div className="profile-row"><span className="profile-label">구독 상태</span><span className={`profile-value ${userProfile?.subscription_end && new Date(userProfile.subscription_end) > new Date() ? 'profile-active' : 'profile-inactive'}`}>{userProfile?.subscription_end && new Date(userProfile.subscription_end) > new Date() ? '구독중' : '미구독'}</span></div>
            {userProfile?.coding_end && new Date(userProfile.coding_end) > new Date() && (
              <div className="profile-row"><span className="profile-label">코딩연습</span><span className="profile-value profile-active">{new Date(userProfile.coding_end).toLocaleDateString('ko-KR')}까지</span></div>
            )}
            <div className="profile-divider" />
            <a className="profile-action" href={CONTACT_KAKAO_URL} target="_blank" rel="noreferrer">
              <svg className="profile-action-icon" viewBox="0 -960 960 960" width="18" height="18" fill="currentColor"><path d="M480-680q17 0 28.5-11.5T520-720q0-17-11.5-28.5T480-760q-17 0-28.5 11.5T440-720q0 17 11.5 28.5T480-680Zm-40 320h80v-240h-80v240ZM80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z"/></svg>
              문의하기
            </a>
            <button className="profile-action" onClick={handleLogout}>
              <svg className="profile-action-icon" viewBox="0 -960 960 960" width="18" height="18" fill="currentColor"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h280v80H200Zm440-160-55-58 102-102H360v-80h327L585-622l55-58 200 200-200 200Z"/></svg>
              로그아웃
            </button>
          </div>
        )}
      </header>
      {searchOpen && (
        <ContentSearch
          theoryData={visibleTheoryData}
          unitNames={visibleUnitNames}
          codingTheory={codingTheory}
          codingData={codingData}
          onNavigate={goToSearchResult}
          onClose={() => setSearchOpen(false)}
        />
      )}
      <div className="app-body">
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? '' : 'sidebar-hidden'}`} style={sidebarOpen ? { width: sidebarWidth } : undefined}>
        {sidebarOpen && (
        <>
        <div className="sidebar-fixed-top">
          {category !== 'gongi' && (
          <>
          <div className="category-pill">
            {[
              { key: 'written', label: '필기' },
              { key: 'practical', label: '실기' },
            ].map(t => (
              <button key={t.key}
                className={`cat-pill-btn ${examTrack === t.key ? 'active' : ''}`}
                onClick={() => selectCategory(t.key === 'written' ? 'written' : 'coding')}
              >{t.label}</button>
            ))}
          </div>
          <div className={`category-pill category-subpill ${examTrack === 'practical' ? 'category-subpill-right' : ''}`}>
            {(examTrack === 'written'
              ? [{ key: 'written', label: '기출' }, { key: 'writtenWrong', label: '오답' }]
              : [{ key: 'coding', label: '코딩' }, { key: 'theory', label: '이론' }, { key: 'past', label: '오답/정리' }]
            ).map(c => (
              <button key={c.key}
                className={`cat-pill-btn ${category === c.key ? 'active' : ''}`}
                onClick={() => selectCategory(c.key)}
              >{c.label}</button>
            ))}
          </div>
          </>
          )}

          {category === 'gongi' && (
            <div className="sub-tabs-line">
              <button className={`sub-tab-line ${gongiTab === 'major' ? 'active' : ''}`}
                onClick={() => setGongiTab('major')}>전공(컴퓨터일반)</button>
              <button className={`sub-tab-line ${gongiTab === 'ncs' ? 'active' : ''}`}
                onClick={() => setGongiTab('ncs')}>NCS모듈형</button>
              <button className={`sub-tab-line ${gongiTab === 'cheatsheet' ? 'active' : ''}`}
                onClick={() => setGongiTab('cheatsheet')}>벼락치기</button>
            </div>
          )}

          {category === 'theory' && (
              <div className="sub-tabs-line">
                <button className={`sub-tab-line ${subTab === 'learn' ? 'active' : ''}`}
                  onClick={() => { setSubTab('learn'); }}>개념</button>
                <button className={`sub-tab-line ${subTab === 'quiz' ? 'active' : ''}`}
                  onClick={() => { setSubTab('quiz'); }}>기출학습</button>
              </div>
          )}

          {category === 'coding' && (
              <div className="sub-tabs-line">
                <button className={`sub-tab-line ${subTab === 'learn' ? 'active' : ''}`}
                  onClick={() => setSubTab('learn')}>개념</button>
                <button className={`sub-tab-line ${subTab === 'hist' ? 'active' : ''}`}
                  onClick={() => setSubTab('hist')}>기출학습</button>
              </div>
          )}

          {category === 'past' && (
            <div className="sub-tabs-line">
              <button className={`sub-tab-line ${subTab === 'wrong-concepts' ? 'active' : ''}`}
                onClick={() => setSubTab('wrong-concepts')}>개념</button>
              <button className={`sub-tab-line ${subTab === 'wrong-problems' ? 'active' : ''}`}
                onClick={() => setSubTab('wrong-problems')}>기출학습</button>
              <button className={`sub-tab-line ${subTab === 'coding-core' ? 'active' : ''}`}
                onClick={() => setSubTab('coding-core')}>코딩핵심</button>
              <button className={`sub-tab-line ${subTab === 'cheatsheet' ? 'active' : ''}`}
                onClick={() => setSubTab('cheatsheet')}>벼락치기</button>
            </div>
          )}
        </div>

        <div className="sidebar-scroll">
          {category === 'gongi' && gongiTab !== 'cheatsheet' && (
            <div className="toc-list">
              {(() => {
                const secs = (theoryData?.units?.[unit13Idx]?.sections || [])
                  .filter(sec => (sec.sub_category || 'major') === gongiTab);
                const groups = [];
                secs.forEach(sec => {
                  const { category: cat, subtitle } = splitSectionTitle(sec.title);
                  const last = groups[groups.length - 1];
                  if (cat && last && last.category === cat) last.items.push({ sec, subtitle });
                  else groups.push({ category: cat, items: [{ sec, subtitle }] });
                });
                return groups.map((g, gi) => g.category ? (
                  <div key={gi} className="toc-section">
                    <div className="sidebar-label">{g.category}</div>
                    <div className="toc-subtopics">
                      {g.items.map(({ sec, subtitle }) => (
                        <button key={sec.id} className="toc-subtopic"
                          onClick={() => scrollTo(`theory-sec-${unit13Idx + 1}-${sec.id}`)}>
                          <span className="toc-subtopic-label">{subtitle}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  g.items.map(({ sec, subtitle }) => (
                    <button key={sec.id} className="toc-item"
                      onClick={() => scrollTo(`theory-sec-${unit13Idx + 1}-${sec.id}`)}>
                      <span className="toc-subtopic-label">{subtitle}</span>
                    </button>
                  ))
                ));
              })()}
            </div>
          )}
          {category === 'theory' && (
            <>
              {subTab === 'learn' && (
                <div className="toc-list">
                  <div className="toc-sort-bar">
                    <button className={`toc-sort-btn ${theorySortBy === 'unit' ? 'active' : ''}`} onClick={() => setTheorySortBy('unit')}>단원별</button>
                    <button className={`toc-sort-btn ${theorySortBy === 'freq' ? 'active' : ''}`} onClick={() => setTheorySortBy('freq')}>출제빈도별{!isSubscribed && ' 🔒'}</button>
                  </div>
                  {theorySortBy === 'freq' && !isSubscribed ? (
                    <SubscribeLockOverlay message="출제빈도별 정렬은 구독자만 이용할 수 있습니다." onSubscribeClick={() => setShowSubscribe(true)} />
                  ) : (() => {
                    const freqOrder = [10,7,8,6,1,3,0,4,9,11,5,2];
                    const indices = (theorySortBy === 'freq' && isSubscribed) ? freqOrder : visibleUnitNames.map((_, i) => i);
                    return indices.map(idx => {
                    const name = visibleUnitNames[idx];
                    const unitNum = idx + 1;
                    const cnt = getUnitQuizCount(unitNum);
                    const tier = cnt >= 5 ? 'hot' : cnt >= 3 ? 'warm' : 'cool';
                    const isOpen = viewSectionIdx === idx;
                    const unit = visibleTheoryData?.units?.[idx];
                    return (
                      <div key={idx} className="toc-section">
                        <button
                          className={`toc-section-btn ${isOpen ? 'active' : ''}`}
                          onClick={() => { setViewSectionIdx(isOpen ? null : idx); setSelectedChapterId(null); }}
                        >
                          <span className="toc-section-label">{name}</span>
                          {cnt > 0 && !isTheoryUnitLocked(unit?.id) && <span className={`toc-quiz-count tqc-${tier}`}>{cnt}</span>}
                          <span className="toc-arrow">{isOpen ? '▾' : '▸'}</span>
                        </button>
                        {isOpen && unit && (
                          <div className="toc-subtopics">
                            {unit.sections.map((sec, si) => {
                              if (!isSubscribed && isSectionLocked(sec.id, si)) return null;
                              return (
                                <button key={si} className={`toc-subtopic ${selectedChapterId === sec.id ? 'active' : ''}`}
                                  onClick={() => { setSelectedChapterId(sec.id); scrollTo(`theory-sec-${unitNum}-${sec.id}`); }}>
                                  <span className="toc-subtopic-label">{sec.title.replace(/^\(\d+\)\s*/, '')}</span>
                                </button>
                              );
                            })}
                            {!isSubscribed && unit.sections.length > 0 &&
                              isSectionLocked(unit.sections[unit.sections.length - 1].id, unit.sections.length - 1) && (
                              <button className="toc-subtopic toc-subtopic-more" onClick={() => setShowSubscribe(true)}>
                                <span className="toc-subtopic-label">···</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  });
                  })()}
                </div>
              )}

              {subTab === 'quiz' && (
                <>
                  <div className="toc-list">
                    <div className="toc-sort-bar">
                      <button className={`toc-sort-btn ${theorySortBy === 'unit' ? 'active' : ''}`} onClick={() => setTheorySortBy('unit')}>단원별</button>
                      <button className={`toc-sort-btn ${theorySortBy === 'freq' ? 'active' : ''}`} onClick={() => setTheorySortBy('freq')}>출제빈도별{!isSubscribed && ' 🔒'}</button>
                    </div>
                    {theorySortBy === 'freq' && !isSubscribed ? (
                      <SubscribeLockOverlay message="출제빈도별 정렬은 구독자만 이용할 수 있습니다." onSubscribeClick={() => setShowSubscribe(true)} />
                    ) : (() => {
                      const freqOrder = [10,7,8,6,1,3,0,4,9,11,5,2];
                      const indices = (theorySortBy === 'freq' && isSubscribed) ? freqOrder : visibleUnitNames.map((_, i) => i);
                      return indices.map(si => {
                      const name = visibleUnitNames[si];
                      const unitNum = si + 1;
                      const count = getUnitQuizCount(unitNum);
                      return (
                        <button key={si}
                          className={`toc-subtopic ${theoryQuizCat === unitNum ? 'active' : ''}`}
                          onClick={() => {
                            const next = theoryQuizCat === unitNum ? 'all' : unitNum;
                            setTheoryQuizCat(next);
                            if (next !== 'all') scrollTo(`theory-cat-${unitNum}`);
                          }}
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="toc-subtopic-label">{name}</span>
                          {count > 0 && isSubscribed && <span className="toc-quiz-count tqc-cool">{count}</span>}
                        </button>
                      );
                      });
                    })()}
                  </div>
                </>
              )}
            </>
          )}

          {category === 'coding' && (
            <>
              {subTab === 'learn' && (
                <div className="toc-list">
                  {codingGroups.map(group => {
                    return (
                    <div key={group.label} className="toc-section">
                      <button
                        className={`toc-section-btn ${openCodingGroup === group.label ? 'active' : ''}`}
                        onClick={() => setOpenCodingGroup(openCodingGroup === group.label ? null : group.label)}
                      >
                        <span className="toc-section-label">{group.label}</span>
                        <span className="toc-arrow">{openCodingGroup === group.label ? '▾' : '▸'}</span>
                      </button>
                      {openCodingGroup === group.label && group.isCommon && (
                        <div className="toc-subtopics">
                          {codingTheory.chapters.filter(ch => ch.language === 'common' && !ch.title.includes('개요')).map((ch, idx) => {
                            if (!codingAccess && idx > 0) return null;
                            return (
                              <button key={ch.id} className="toc-subtopic"
                                onClick={() => scrollTo(`common-theory-${ch.id}`)}>
                                <span className="toc-subtopic-label">{ch.title.replace(/^\(\d+\)\s*/, '')}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {openCodingGroup === group.label && !group.isCommon && (
                        <div className="toc-subtopics">
                          {group.ids.map((id) => {
                            const unit = codingData.units.find(u => u.id === id);
                            if (!unit) return null;
                            return (
                              <button key={id} className="toc-subtopic"
                                onClick={() => scrollTo(`coding-${id}`)}>
                                <span className="toc-subtopic-label">{unit.title.replace(/^(C |Java |Python )/, '')}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    );
                  })}
                </div>
              )}

              {subTab === 'hist' && (
                <>
                  <div className="sidebar-label">언어별</div>
                  <div className="toc-list">
                    {['C', 'Java', 'Python'].map(lang => {
                      const cnt = histCoding.chapters.filter(ch => (ch.language || 'c').toLowerCase() === lang.toLowerCase()).length;
                      return (
                        <button key={lang} className="toc-item"
                          onClick={() => scrollTo(`hist-lang-${lang.toLowerCase()}`)}
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="toc-subtopic-label">{lang}</span>
                          {cnt > 0 && isSubscribed && <span className="toc-quiz-count tqc-cool">{cnt}</span>}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

            </>
          )}

          {category === 'written' && (
            <div className="toc-list">
              <div className="toc-sort-bar">
                <button className="toc-sort-icon-btn" onClick={() => setRoundSortAsc(a => !a)}
                  aria-label={roundSortAsc ? '오름차순으로 정렬됨' : '내림차순으로 정렬됨'}
                  title={roundSortAsc ? '오름차순' : '내림차순'}>
                  {roundSortAsc ? '↑' : '↓'}
                </button>
              </div>
              {(() => {
                const ordered = roundSortAsc
                  ? (writtenExamData?.rounds || [])
                  : [...(writtenExamData?.rounds || [])].reverse();
                const groups = [];
                ordered.forEach(r => {
                  const year = r.exam.split('_')[0];
                  const last = groups[groups.length - 1];
                  if (last && last.year === year) last.rounds.push(r);
                  else groups.push({ year, rounds: [r] });
                });
                return groups.map(g => (
                  <div key={g.year} className="toc-section">
                    <div className="sidebar-label">{g.year}년</div>
                    <div className="toc-subtopics">
                      {g.rounds.map(r => (
                        <button key={r.exam} className={`toc-subtopic ${selectedWrittenExam === r.exam ? 'active' : ''}`}
                          onClick={() => { setSelectedWrittenExam(r.exam); if (window.innerWidth <= 900) setSidebarOpen(false); }}>
                          <span className="toc-subtopic-label">{r.examLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}

          {category === 'writtenWrong' && (
            <div className="toc-list">
              {isWrongNotesLocked ? (
                <div className="toc-lock-hint">오답노트는 구독자만 이용할 수 있습니다</div>
              ) : (() => {
                const rounds = (writtenExamData?.rounds || []).filter(r =>
                  r.questions.some(q => starredProblems.has(`we-${r.exam}-${q.question_no}`)));
                if (rounds.length === 0) return <div className="toc-lock-hint">아직 오답으로 표시된 필기 문제가 없어요</div>;
                return (
                  <div className="toc-section">
                    <div className="sidebar-label">회차</div>
                    <div className="toc-subtopics">
                      {[...rounds].reverse().map(r => {
                        const cnt = r.questions.filter(q => starredProblems.has(`we-${r.exam}-${q.question_no}`)).length;
                        return (
                          <button key={r.exam} className="toc-subtopic"
                            onClick={() => scrollTo(`written-wrong-${r.exam}`)}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="toc-subtopic-label">{r.examLabel}</span>
                            <span className="toc-quiz-count tqc-cool">{cnt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {category === 'past' && (
            <div className="toc-list">
              {subTab === 'cheatsheet' ? (
                <div className="toc-section">
                  <div className="sidebar-label">목차</div>
                  <button className="toc-subtopic" onClick={() => scrollTo(`cheat-${EXAM_CHEATSHEET[0].id}`)}>
                    <span className="toc-subtopic-label">{EXAM_CHEATSHEET[0].title}</span>
                  </button>
                  <div className="toc-lock-hint">다음 시험 2일 전 업데이트</div>
                </div>
              ) : subTab === 'coding-core' ? (
                isWrongNotesLocked ? (
                  <div className="toc-lock-hint">코딩핵심은 구독자만 이용할 수 있습니다</div>
                ) : (() => {
                  const typeWrongCounts = {};
                  Object.entries(HIST_TYPE_MAP).forEach(([chId, typeId]) => {
                    if (starredProblems.has(`hc-${chId}-1`)) {
                      typeWrongCounts[typeId] = (typeWrongCounts[typeId] || 0) + 1;
                    }
                  });
                  const qualifying = CODING_CORE_TYPES
                    .map(t => ({ id: t.id, label: t.label, count: typeWrongCounts[t.id] || 0 }))
                    .filter(t => t.count >= 2)
                    .sort((a, b) => b.count - a.count);
                  if (qualifying.length === 0) {
                    return <div className="toc-lock-hint">아직 2개 이상 틀린 유형이 없어요</div>;
                  }
                  return (
                    <div className="toc-section">
                      <div className="sidebar-label">자주 틀리는 유형</div>
                      {qualifying.map(t => (
                        <button key={t.id} className="toc-subtopic"
                          onClick={() => scrollTo(`coding-core-${t.id}`)}
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="toc-subtopic-label">{t.label}</span>
                          <span className="toc-quiz-count tqc-cool">{t.count}</span>
                        </button>
                      ))}
                    </div>
                  );
                })()
              ) : isWrongNotesLocked ? (
                <div className="toc-lock-hint">오답노트는 구독자만 이용할 수 있습니다</div>
              ) : (() => {
                const isConceptTab = subTab === 'wrong-concepts';
                const CODING_LANG_LABEL = { c: 'C', java: 'Java', python: 'Python' };
                const theoryCountMap = {};
                const codingCountMap = {};
                starredProblems.forEach(stateId => {
                  if (stateId.startsWith('tq-')) {
                    const chId = parseInt(stateId.split('-')[1]);
                    const u = quizUnitMap[chId];
                    if (u) theoryCountMap[u] = (theoryCountMap[u] || 0) + 1;
                  } else if (isConceptTab && stateId.startsWith('cp-')) {
                    const uid = parseInt(stateId.split('-')[1]);
                    codingCountMap[uid] = (codingCountMap[uid] || 0) + 1;
                  } else if (!isConceptTab && stateId.startsWith('hc-')) {
                    const chId = parseInt(stateId.split('-')[1]);
                    const ch = histCoding.chapters.find(c => c.id === chId);
                    const lang = ch ? (ch.language || 'c') : 'c';
                    codingCountMap[lang] = (codingCountMap[lang] || 0) + 1;
                  }
                });
                const theoryList = Object.entries(theoryCountMap)
                  .map(([u, count]) => ({ unitNum: parseInt(u), count })).sort((a, b) => b.count - a.count);
                const codingList = Object.entries(codingCountMap)
                  .map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
                if (theoryList.length === 0 && codingList.length === 0) {
                  return <div className="toc-lock-hint">오답으로 표시된 문제가 없습니다</div>;
                }
                return (
                  <>
                    {theoryList.length > 0 && (
                      <div className="toc-section">
                        <div className="sidebar-label">이론</div>
                        {theoryList.map(({ unitNum, count }) => (
                          <button key={unitNum} className="toc-subtopic"
                            onClick={() => scrollTo(isConceptTab ? `wrong-concept-t-${unitNum}` : 'wrong-problems-theory')}
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="toc-subtopic-label">{unitNames[unitNum - 1]}</span>
                            <span className="toc-quiz-count tqc-cool">{count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {codingList.length > 0 && (
                      <div className="toc-section">
                        <div className="sidebar-label">코딩</div>
                        {codingList.map(({ key, count }) => {
                          const label = isConceptTab
                            ? codingData.units.find(u => u.id === parseInt(key))?.title
                            : CODING_LANG_LABEL[key];
                          if (!label) return null;
                          return (
                            <button key={key} className="toc-subtopic"
                              onClick={() => scrollTo(isConceptTab ? `wrong-concept-c-${key}` : 'wrong-problems-coding')}
                              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span className="toc-subtopic-label">{label}</span>
                              <span className="toc-quiz-count tqc-cool">{count}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

        </div>

        <div className="sidebar-feedback">
          <textarea
            className="sidebar-feedback-input"
            placeholder="의견을 남겨주세요"
            rows={2}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
          />
          <button className="sidebar-feedback-btn" onClick={submitFeedback} disabled={!feedbackText.trim() || feedbackSubmitting}>
            {feedbackSubmitting ? '전송 중...' : feedbackSent ? '전송됨' : '전송'}
          </button>
        </div>
        </>
        )}
      </aside>
      <div className="resize-handle" style={sidebarOpen ? {} : { display: 'none' }} onMouseDown={() => { isResizing.current = true; document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'; }} />

      <main className="main-area" ref={mainRef}>
            {category === 'gongi' && gongiTab === 'cheatsheet' && (
              <GongiCramContent />
            )}
            {category === 'gongi' && gongiTab !== 'cheatsheet' && (
              <TheoryContent
                mode="learn"
                selectedChapterId={null}
                openSectionIdx={unit13Idx}
                problemStates={problemStates}
                onStateChange={updateState}
                userAnswers={userAnswers}
                saveUserAnswer={saveUserAnswer}
                isSubscribed={true}
                isTheoryUnitLocked={() => false}
                isSectionLocked={() => false}
                isContentLocked={() => false}
                isQuizLocked={() => false}
                isWrongNotesLocked={false}
                isAdmin={isAdminUser}
                unit13Tab={gongiTab}
                onUnit13TabChange={setGongiTab}
                hideUnit13TabBar
                onSubscribeClick={() => setShowSubscribe(true)}
              />
            )}
            {category === 'written' && (
              <WrittenExamContent
                selectedExam={selectedWrittenExam}
                onSelectExam={setSelectedWrittenExam}
                problemStates={problemStates}
                onStateChange={updateState}
                userAnswers={userAnswers}
                saveUserAnswer={saveUserAnswer}
                resetProblems={resetProblems}
                roundSortAsc={roundSortAsc}
                isLoggedIn={!!session}
                isSubscribed={isSubscribed}
                onSubscribeClick={() => setShowSubscribe(true)}
              />
            )}
            {category === 'writtenWrong' && (
              <WrittenWrongContent
                problemStates={problemStates}
                onStateChange={updateState}
                userAnswers={userAnswers}
                saveUserAnswer={saveUserAnswer}
                starredProblems={starredProblems}
                unstarProblem={unstarProblem}
                isWrongNotesLocked={isWrongNotesLocked}
                onSubscribeClick={() => setShowSubscribe(true)}
              />
            )}
            {category === 'theory' && (
              <TheoryContent
                mode={subTab}
                selectedChapterId={selectedChapterId}
                openSectionIdx={viewSectionIdx}
                problemStates={problemStates}
                onStateChange={updateState}
                userAnswers={userAnswers}
                saveUserAnswer={saveUserAnswer}
                isSubscribed={isSubscribed}
                isTheoryUnitLocked={isTheoryUnitLocked}
                isSectionLocked={isSectionLocked}
                isContentLocked={isContentLocked}
                isQuizLocked={isQuizLocked}
                isWrongNotesLocked={isWrongNotesLocked}
                isAdmin={isAdminUser}
                onSubscribeClick={() => setShowSubscribe(true)}
              />
            )}
            {category === 'coding' && (
              <CodingContent mode={subTab} problemStates={problemStates} onStateChange={updateState} codingAccess={codingAccess}
                userAnswers={userAnswers} saveUserAnswer={saveUserAnswer}
                activeUnitIds={subTab === 'learn' ? (codingGroups.find(g => g.label === openCodingGroup) || codingGroups[1]).ids : null}
                showCommonOnly={subTab === 'learn' && openCodingGroup === '공통'}
                isCodingUnitLocked={isCodingUnitLocked}
                isWrongNotesLocked={isWrongNotesLocked}
                isSubscribed={isSubscribed}
                onSubscribeClick={() => setShowSubscribe(true)} />
            )}
            {category === 'past' && (
              <TheoryContent
                mode={subTab}
                problemStates={problemStates}
                onStateChange={updateState}
                userAnswers={userAnswers}
                saveUserAnswer={saveUserAnswer}
                isSubscribed={isSubscribed}
                isTheoryUnitLocked={isTheoryUnitLocked}
                isSectionLocked={isSectionLocked}
                isContentLocked={isContentLocked}
                isQuizLocked={isQuizLocked}
                isWrongNotesLocked={isWrongNotesLocked}
                starredProblems={starredProblems}
                unstarProblem={unstarProblem}
                onSubscribeClick={() => setShowSubscribe(true)}
              />
            )}
      </main>

        <div className="resize-handle" onMouseDown={() => { isResizingRight.current = true; document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none'; }} />
        <button className={`rp-edge-toggle ${rightPanelOpen ? 'open' : ''}`} onClick={() => setRightPanelOpen(!rightPanelOpen)} aria-label="문제 현황 열기/닫기">{rightPanelOpen ? '›' : '‹'}</button>
        {rightPanelOpen && <div className="rp-backdrop" onClick={() => setRightPanelOpen(false)} />}
        <aside className={`right-panel ${rightPanelOpen ? 'rp-open' : ''}`} style={{ width: rightPanelWidth }}>
          <button className="rp-close-btn" onClick={() => setRightPanelOpen(false)} aria-label="닫기">✕</button>
          {!(category === 'theory' && subTab === 'learn') && !(category === 'past' && subTab === 'cheatsheet') && (
          <div className="rp-stats-card">
            {category === 'past' ? (
              <div className="rp-stats-split">
                <div className="rp-stats-row">
                  <span className="rp-stats-label">이론 오답</span>
                  <span className="rp-stats-nums">
                    <span className={pastTheoryWrong > 0 ? 'rp-stats-wrong' : 'rp-stats-total'}>{pastTheoryWrong}</span>
                    <span className="rp-stats-total">/{pastTheoryProblems.length}</span>
                  </span>
                </div>
                <div className="rp-stats-row">
                  <span className="rp-stats-label">코딩 오답</span>
                  <span className="rp-stats-nums">
                    <span className={pastCodingWrong > 0 ? 'rp-stats-wrong' : 'rp-stats-total'}>{pastCodingWrong}</span>
                    <span className="rp-stats-total">/{pastCodingProblems.length}</span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="rp-stats-left">
                <div className="rp-stats-label">{currentUnitLabel}</div>
                <div className="rp-stats-nums">
                  <span className="rp-stats-wrong-label">오답 </span>
                  <span className={unitWrong > 0 ? 'rp-stats-wrong' : 'rp-stats-total'}>{unitWrong}</span>
                  <span className="rp-stats-total">/{unitTotal}</span>
                </div>
              </div>
            )}
          </div>
          )}
          <div className="rp-tab-line">
            <button className={`sub-tab-line ${panelMode === 'memo' ? 'active' : ''}`}
              onClick={() => setPanelMode('memo')}>메모</button>
            <button className={`sub-tab-line ${panelMode === 'code' ? 'active' : ''}`}
              onClick={() => setPanelMode('code')}>코드</button>
          </div>
          <div className="rp-content" style={{ height: rpContentHeight }}>
            {panelMode === 'memo' ? <MemoPanel /> : <CodeRunner isSubscribed={codingAccess} userId={session?.user?.id} onSubscribeClick={() => setShowSubscribe(true)} />}
          </div>
          <div className="resize-handle-h"
            onPointerDown={startRpResize}
            onPointerMove={onRpResizeMove}
            onPointerUp={endRpResize}
            onLostPointerCapture={endRpResize} />
          {(() => {
            let groups;
            if (category === 'theory' && subTab === 'learn') {
              // 개념(학습) 탭은 기출문제(theory_quiz)가 아니라 소주제별 연습문제(concept_quiz)를 다루는
              // 화면이라, 기출 기준 문제현황을 보여주는 게 맞지 않음 — 이 탭에서는 문제현황 자체를 숨김
              return null;
            } else if (category === 'theory' && subTab === 'quiz') {
              let fp = isQuizLocked() ? [] : currentProblems;
              if (theoryQuizCat !== 'all') fp = fp.filter(p => quizUnitMap[parseInt(p.id.split('-')[1])] === theoryQuizCat);
              groups = [{ problems: fp, label: theoryQuizCat !== 'all' ? `${unitNames[theoryQuizCat - 1]} 문제` : '전체 문제' }];
            } else if (category === 'coding') {
              const histLocked = subTab === 'hist' && isQuizLocked();
              const fp = histLocked ? [] : currentProblems.filter(p => subTab === 'hist' ? p.id.startsWith('hc-') : p.id.startsWith('cp-'));
              if (subTab === 'learn') {
                if (!openCodingGroup) {
                  groups = [{ problems: fp, label: '코딩 전체' }];
                } else {
                  const group = codingGroups.find(g => g.label === openCodingGroup);
                  if (!group || group.isCommon) return null;
                  const ids = new Set(group.ids);
                  groups = [{ problems: fp.filter(p => ids.has(parseInt(p.id.split('-')[1]))), label: `${group.label} 문제` }];
                }
              } else { groups = [{ problems: fp, label: '기출 문제' }]; }
            } else if (category === 'written') {
              if (!selectedWrittenExam) return null;
              const round = (writtenExamData?.rounds || []).find(r => r.exam === selectedWrittenExam);
              groups = [{ problems: writtenProblemList.filter(p => p.exam === selectedWrittenExam), label: round ? round.examLabel : '필기 오답 현황' }];
            } else if (category === 'writtenWrong') {
              const fp = isWrongNotesLocked ? [] : writtenProblemList.filter(p => starredProblems.has(p.id));
              groups = [{ problems: fp, label: '필기 오답 현황' }];
            } else if (category === 'past') {
              if (subTab === 'cheatsheet') {
                return null;
              } else {
                // 이론/코딩 오답은 각각 따로 집계하며, 코딩은 현재 서브탭에 실제 표시되는
                // 문제 풀(개념=cp-, 기출학습=hc-)만 반영한다 (문제현황도 화면과 일치하도록 분리)
                const allPast = isWrongNotesLocked ? [] : [...theoryProblemList, ...codingProblemList].filter(p => starredProblems.has(p.id));
                const isConceptTab = subTab === 'wrong-concepts';
                groups = [
                  { problems: allPast.filter(p => p.id.startsWith('tq-')), label: '이론 오답 현황' },
                  { problems: allPast.filter(p => isConceptTab ? p.id.startsWith('cp-') : p.id.startsWith('hc-')), label: '코딩 오답 현황' },
                ];
              }
            } else { return null; }

            const applyLockFilter = (problems) => {
              if (isSubscribed) return problems;
              return problems.filter(p => {
                if (p.id.startsWith('tq-')) {
                  const unitNum = quizUnitMap[parseInt(p.id.split('-')[1])];
                  const unitId = String(unitNum).padStart(2, '0');
                  if (isTheoryUnitLocked(unitId)) return false;
                }
                if (p.id.startsWith('cp-')) {
                  const unitId = parseInt(p.id.split('-')[1]);
                  if (isCodingUnitLocked(unitId)) return false;
                }
                if (p.id.startsWith('hc-')) return false;
                return true;
              });
            };

            return (
              <>
                {groups.map(({ problems: rawProblems, label }, gi) => {
                  const problems = applyLockFilter(rawProblems);
                  const fc = problems.filter(p => problemStates[p.id] === 'correct').length;
                  return (
                    <React.Fragment key={gi}>
                      <div className="rp-divider" />
                      <div className="rp-status-section">
                        <div className="sidebar-label">
                          {label}
                          <span className="status-summary">{(category === 'past' || category === 'writtenWrong') ? `${problems.length}개` : `${fc}/${problems.length}`}</span>
                        </div>
                        <div className="status-grid">
                          {problems.map((p, idx) => {
                            const s = problemStates[p.id] || 'none';
                            return (
                              <button key={p.id}
                                className={`status-cell ${stateClass(s)} ${focusedCell === p.id ? 'st-focused' : ''}`}
                                onClick={() => { if (focusedCell === p.id) cycleState(p.id); else { scrollTo(`problem-${p.id}`); setFocusedCell(p.id); } }}
                                data-tip={idx + 1}
                              >{stateSymbol(s)}</button>
                            );
                          })}
                        </div>
                        <div className="status-legend">
                          {category !== 'past' && <><span className="legend-item st-none">○ 미풀이</span><span className="legend-item st-correct">● 정답</span></>}
                          <span className="legend-item st-triangle">△ 애매</span>
                          <span className="legend-item st-wrong">✕ 오답</span>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </>
            );
          })()}
          {gongiEnabled && (
            <button className={`rp-gongi-switch ${category === 'gongi' ? 'active' : ''}`} onClick={() => setCategory('gongi')}>
              공기업<span className="top-bar-title-en">Certy</span>
              <span className="top-bar-brand-badge">추가 예정</span>
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}

export default App;