import React from 'react';
import { useData } from '../DataContext';
import { QuizCard } from './TheoryPage';
import SubscribeLockOverlay from '../components/SubscribeLockOverlay';

// 필기기출 전체회차(회차당 100문항) — 기존 "기출학습"(theory_quiz, 회차당 10~17문제 큐레이션)과는 완전 별개.
function WrittenExamContent({ selectedExam, onSelectExam, problemStates, onStateChange, userAnswers, saveUserAnswer, isWrittenExamLocked, onSubscribeClick }) {
  const { writtenExamData } = useData();
  const rounds = writtenExamData?.rounds || [];

  if (!selectedExam) {
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">필기 기출</h1>
          <p className="dk-page-desc">정보처리기사 필기 기출문제를 회차 전체(100문항)로 풀어보세요</p>
        </div>
        {rounds.length === 0 ? (
          <p className="dk-page-desc">아직 등록된 회차가 없습니다.</p>
        ) : (
          <div className="dk-written-round-grid">
            {rounds.map((r) => {
              const locked = isWrittenExamLocked(r.exam);
              return (
                <button key={r.exam} className={`dk-written-round-card ${locked ? 'dk-written-round-locked' : ''}`}
                  onClick={() => onSelectExam(r.exam)}>
                  <span className="dk-written-round-label">{r.examLabel}</span>
                  <span className="dk-written-round-count">{r.questions.length}문제{locked ? ' 🔒' : ''}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const round = rounds.find((r) => r.exam === selectedExam);
  if (!round) return null;

  if (isWrittenExamLocked(round.exam)) {
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <button className="dk-written-back-btn" onClick={() => onSelectExam(null)}>← 회차 목록</button>
          <h1 className="dk-page-title">{round.examLabel}</h1>
        </div>
        <SubscribeLockOverlay message="필기 기출은 구독자만 이용할 수 있습니다." onSubscribeClick={onSubscribeClick} />
      </div>
    );
  }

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
                keywords={q.keywords} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default WrittenExamContent;
