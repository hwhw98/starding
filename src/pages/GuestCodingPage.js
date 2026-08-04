import React, { useState, useCallback } from 'react';
import CodingContent from './CodingPage';

// 코딩 그룹 중 'C'만 — 구독 여부와 무관하게 항상 무료로 열려있는 단원들
const GUEST_C_UNIT_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// 로그인하지 않은 방문자에게 보여주는 체험용 C 코딩 학습 화면.
// 정답/오답 상태는 컴포넌트 로컬 state에만 두고 DB/localStorage 어디에도 저장하지 않는다.
function GuestCodingPage({ onLoginClick }) {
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
        <span>🔒 지금은 로그인 없이 <strong>C 코딩 학습</strong>만 체험할 수 있어요. 로그인해야 지난 학습 정보(정답/오답, 진도)가 저장돼요.</span>
        <button className="guest-notice-login-btn" onClick={onLoginClick}>로그인하기</button>
      </div>
      <header className="top-bar">
        <div className="top-bar-left">
          <div className="top-bar-brand" role="button" tabIndex={0} onClick={onLoginClick} onKeyDown={(e) => { if (e.key === 'Enter') onLoginClick(); }} aria-label="로그인 화면으로 이동">
            <img className="top-bar-logo-img" src="/favicon.ico" alt="logo" />
            <span className="top-bar-title">정처기<span className="top-bar-title-en">Certy</span></span>
          </div>
        </div>
        <div className="top-bar-right">
          <button className="top-bar-subscribe" onClick={onLoginClick}>로그인</button>
        </div>
      </header>
      <div className="app-body">
        <main className="main-area">
          <CodingContent
            mode="learn"
            problemStates={problemStates}
            onStateChange={updateState}
            userAnswers={userAnswers}
            saveUserAnswer={saveUserAnswer}
            activeUnitIds={GUEST_C_UNIT_IDS}
            showCommonOnly={false}
            isCodingUnitLocked={() => false}
            isSubscribed={false}
            codingAccess={false}
            isWrongNotesLocked={true}
            onSubscribeClick={onLoginClick}
          />
        </main>
      </div>
    </div>
  );
}

export default GuestCodingPage;
