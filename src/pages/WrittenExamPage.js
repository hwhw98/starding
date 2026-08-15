import React, { useState } from 'react';
import { useData } from '../DataContext';
import { QuizCard } from './TheoryPage';
import SubscribeLockOverlay from '../components/SubscribeLockOverlay';

// 필기기출 전체회차(회차당 100문항) — 기존 "기출학습"(theory_quiz, 회차당 10~17문제 큐레이션)과는 완전 별개.
// 열람 가능한 회차 수는 DB의 RLS 정책(recovery/tier_written_exam_quiz_access.sql)이 단계적으로 걸러서 내려준다 —
// 비로그인 5회차 / 로그인·비구독 10회차 / 구독 전체. 여기서는 안내 문구만 사용자 상태에 맞춰 보여준다.
function WrittenExamContent({ selectedExam, onSelectExam, problemStates, onStateChange, userAnswers, saveUserAnswer, resetProblems, isLoggedIn, isSubscribed, onSubscribeClick }) {
  const { writtenExamData } = useData();
  const rounds = writtenExamData?.rounds || [];
  // gradeSignal/resetSignal은 회차별로 스코프해서, 다른 회차로 넘어갔을 때 이전 회차에서 누른
  // "전체 채점"/"초기화" 신호가 새로 마운트되는 카드에 그대로 적용되는 것을 방지한다.
  const [gradeSignal, setGradeSignal] = useState(0);
  const [gradeSignalExam, setGradeSignalExam] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [resetSignalExam, setResetSignalExam] = useState(null);
  // 회차 목록 정렬 방향 — 기본은 내림차순(최신 회차 먼저). rounds 자체는 DataContext에서 오름차순으로 내려온다.
  const [roundSortAsc, setRoundSortAsc] = useState(false);

  if (!selectedExam) {
    const tierNotice = isSubscribed
      ? null
      : isLoggedIn
        ? <p className="dk-page-desc">2020년부터 최근 10회차까지 무료로 볼 수 있어요. 구독하면 전체 회차가 열려요.</p>
        : <p className="dk-page-desc">로그인 없이는 2020년부터 5회차까지, 로그인하면 10회차까지 볼 수 있어요. 구독하면 전체 회차가 열려요.</p>;
    const displayRounds = roundSortAsc ? rounds : [...rounds].reverse();
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">필기 기출</h1>
          <p className="dk-page-desc">정보처리기사 필기 기출문제를 회차 전체(100문항)로 풀어보세요</p>
          {tierNotice}
          {!isSubscribed && onSubscribeClick && (
            <button className="dk-locked-subscribe-btn" onClick={onSubscribeClick}>{isLoggedIn ? '구독하고 전체 회차 보기' : '로그인하기'}</button>
          )}
        </div>
        {rounds.length === 0 ? (
          <p className="dk-page-desc">아직 등록된 회차가 없습니다.</p>
        ) : (
          <>
            <div className="dk-sort-row">
              <button className="dk-sort-toggle-btn" onClick={() => setRoundSortAsc((a) => !a)}>
                {roundSortAsc ? '오름차순 ▲' : '내림차순 ▼'}
              </button>
            </div>
            <div className="dk-written-round-grid">
              {displayRounds.map((r) => (
                <button key={r.exam} className="dk-written-round-card" onClick={() => onSelectExam(r.exam)}>
                  <span className="dk-written-round-label">{r.examLabel}</span>
                  <span className="dk-written-round-count">{r.questions.length}문제</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  const round = rounds.find((r) => r.exam === selectedExam);
  if (!round) return null;

  const bySubject = [];
  round.questions.forEach((q) => {
    const last = bySubject[bySubject.length - 1];
    if (last && last.subject === (q.subject || '')) last.items.push(q);
    else bySubject.push({ subject: q.subject || '', items: [q] });
  });

  return (
    <div className="dk-content-flow">
      <div className="dk-page-header">
        <button className="dk-written-back-btn" onClick={() => onSelectExam(null)}>← 회차 목록</button>
        <h1 className="dk-page-title">{round.examLabel}</h1>
        <p className="dk-page-desc">{round.questions.length}문제</p>
        <button className="dk-grade-all-btn"
          onClick={() => { setGradeSignal((s) => s + 1); setGradeSignalExam(round.exam); }}>
          전체 채점
        </button>
        <button className="dk-reset-all-btn"
          onClick={() => {
            if (!window.confirm('이 회차의 답안과 채점 결과를 모두 초기화할까요?')) return;
            const ids = round.questions.map((q) => `we-${round.exam}-${q.question_no}`);
            if (resetProblems) resetProblems(ids);
            setResetSignal((s) => s + 1);
            setResetSignalExam(round.exam);
          }}>
          초기화
        </button>
      </div>
      {bySubject.map((grp, gi) => (
        <section key={gi} className="dk-section">
          {grp.subject && <h3 className="dk-section-title">{grp.subject}</h3>}
          <div className="dk-quiz-grid">
            {grp.items.map((q) => (
              <QuizCard key={q.id} question={q} number={q.question_no}
                stateId={`we-${round.exam}-${q.question_no}`}
                problemStates={problemStates} onStateChange={onStateChange}
                userAnswers={userAnswers} saveUserAnswer={saveUserAnswer}
                keywords={q.keywords}
                gradeSignal={gradeSignalExam === round.exam ? gradeSignal : 0}
                resetSignal={resetSignalExam === round.exam ? resetSignal : 0} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// 필기 오답 — 실기(코딩/이론)의 "오답/정리 > 기출학습"과 동일하게 별표(wrong_notes)로 표시된
// 문제만 모아 보여준다. 채점(개별 확인/전체 채점)에서 오답 처리된 문제가 자동으로 여기 쌓인다.
export function WrittenWrongContent({ problemStates, onStateChange, userAnswers, saveUserAnswer, starredProblems, unstarProblem, isWrongNotesLocked, onSubscribeClick }) {
  const { writtenExamData } = useData();
  const rounds = writtenExamData?.rounds || [];

  if (isWrongNotesLocked) {
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">필기 오답</h1>
          <p className="dk-page-desc">오답 문제 모음</p>
        </div>
        <SubscribeLockOverlay message="오답노트는 구독자만 이용할 수 있습니다." onSubscribeClick={onSubscribeClick} />
      </div>
    );
  }

  const groups = [];
  [...rounds].reverse().forEach((r) => {
    const items = r.questions.filter((q) => starredProblems.has(`we-${r.exam}-${q.question_no}`));
    if (items.length > 0) groups.push({ exam: r.exam, examLabel: r.examLabel, items });
  });
  const total = groups.reduce((sum, g) => sum + g.items.length, 0);

  if (total === 0) {
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">필기 오답</h1>
          <p className="dk-page-desc">오답으로 표시된 문제가 없습니다</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dk-content-flow">
      <div className="dk-page-header">
        <h1 className="dk-page-title">필기 오답</h1>
        <p className="dk-page-desc">{total}문제</p>
      </div>
      {groups.map((g) => (
        <section key={g.exam} id={`written-wrong-${g.exam}`} className="dk-quiz-inline">
          <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-amber)' }}>
            <span className="dk-cat-dot" style={{ background: 'var(--accent-amber)' }}></span>
            {g.examLabel}
            <span className="dk-unit-count">{g.items.length}</span>
          </h4>
          <div className="dk-quiz-grid">
            {g.items.map((q, idx) => {
              const stateId = `we-${g.exam}-${q.question_no}`;
              return (
                <div key={stateId} className="dk-quiz-card-wrapper">
                  <QuizCard question={q} number={idx + 1}
                    stateId={stateId}
                    problemStates={problemStates} onStateChange={onStateChange}
                    userAnswers={userAnswers} saveUserAnswer={saveUserAnswer}
                    keywords={q.keywords} />
                  {unstarProblem && (
                    <button className="dk-btn-unstar" onClick={() => unstarProblem(stateId)}>★ 오답 해제</button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default WrittenExamContent;
