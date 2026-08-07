import React, { useState, useCallback } from 'react';
import { useData } from '../DataContext';
import WrittenExamContent from './WrittenExamPage';

// 로그인하지 않은 방문자에게 보여주는 체험용 화면 — 필기 기출만 체험 가능(2020년부터 5회차까지, RLS로 제한됨).
// 정답/오답 상태는 컴포넌트 로컬 state에만 두고 DB/localStorage 어디에도 저장하지 않는다.
function GuestPage({ onLoginClick }) {
  const { writtenExamData } = useData();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedWrittenExam, setSelectedWrittenExam] = useState(null);
  const [problemStates, setProblemStates] = useState({});
  const [userAnswers, setUserAnswers] = useState({});

  const updateState = useCallback((stateId, state) => {
    setProblemStates(prev => ({ ...prev, [stateId]: state }));
  }, []);

  const saveUserAnswer = useCallback((stateId, answer) => {
    setUserAnswers(prev => ({ ...prev, [stateId]: answer }));
  }, []);

  return (
    <div className="app-layout">
      <div className="guest-notice-bar">
        <span>🔒 지금은 로그인 없이 <strong>필기 기출</strong>을 2020년부터 5회차까지 체험할 수 있어요. 로그인하면 10회차까지, 학습 정보(정답/오답, 진도)도 저장돼요.</span>
        <button className="guest-notice-login-btn" onClick={onLoginClick}>로그인하기</button>
      </div>
      <header className="top-bar">
        <div className="top-bar-left">
          <button className="top-bar-icon-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="목차 열기/닫기">☰</button>
          <div className="top-bar-brand" role="button" tabIndex={0} onClick={onLoginClick} onKeyDown={(e) => { if (e.key === 'Enter') onLoginClick(); }} aria-label="로그인 화면으로 이동">
            <img className="top-bar-logo-img" src="/favicon.ico" alt="logo" />
            <span className="top-bar-title">정처기<span className="top-bar-title-en">Certy</span></span>
          </div>
        </div>
      </header>
      <div className="app-body">
        {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}
        <aside className={`sidebar ${sidebarOpen ? '' : 'sidebar-hidden'}`}>
          {sidebarOpen && (
            <>
              <div className="sidebar-fixed-top">
                <div className="category-pill">
                  <button className="cat-pill-btn active">필기</button>
                  <button className="cat-pill-btn" onClick={onLoginClick}>코딩 🔒</button>
                  <button className="cat-pill-btn" onClick={onLoginClick}>이론 🔒</button>
                </div>
              </div>
              <div className="sidebar-scroll">
                <div className="toc-list">
                  {Object.entries(
                    (writtenExamData?.rounds || []).reduce((acc, r) => {
                      const year = r.exam.split('_')[0];
                      (acc[year] = acc[year] || []).push(r);
                      return acc;
                    }, {})
                  ).sort((a, b) => b[0].localeCompare(a[0])).map(([year, rounds]) => (
                    <div key={year} className="toc-section">
                      <div className="sidebar-label">{year}년</div>
                      <div className="toc-subtopics">
                        {rounds.map(r => (
                          <button key={r.exam} className={`toc-subtopic ${selectedWrittenExam === r.exam ? 'active' : ''}`}
                            onClick={() => { setSelectedWrittenExam(r.exam); if (window.innerWidth <= 900) setSidebarOpen(false); }}>
                            <span className="toc-subtopic-label">{r.examLabel}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </aside>
        <main className="main-area">
          <WrittenExamContent
            selectedExam={selectedWrittenExam}
            onSelectExam={setSelectedWrittenExam}
            problemStates={problemStates}
            onStateChange={updateState}
            userAnswers={userAnswers}
            saveUserAnswer={saveUserAnswer}
            isLoggedIn={false}
            isSubscribed={false}
            onSubscribeClick={onLoginClick}
          />
        </main>
      </div>
    </div>
  );
}

export default GuestPage;
