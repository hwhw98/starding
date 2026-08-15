import React, { useState } from 'react';
import { useData } from '../DataContext';
import { QuizCard } from './TheoryPage';

// 필기기출 전체회차(회차당 100문항) — 기존 "기출학습"(theory_quiz, 회차당 10~17문제 큐레이션)과는 완전 별개.
// 열람 가능한 회차 수는 DB의 RLS 정책(recovery/tier_written_exam_quiz_access.sql)이 단계적으로 걸러서 내려준다 —
// 비로그인 5회차 / 로그인·비구독 10회차 / 구독 전체. 여기서는 안내 문구만 사용자 상태에 맞춰 보여준다.
function WrittenExamContent({ selectedExam, onSelectExam, problemStates, onStateChange, userAnswers, saveUserAnswer, isLoggedIn, isSubscribed, onSubscribeClick }) {
  const { writtenExamData } = useData();
  const rounds = writtenExamData?.rounds || [];
  // gradeSignal은 회차별로 스코프해서, 다른 회차로 넘어갔을 때 이전 회차에서 누른
  // "전체 채점" 신호가 새로 마운트되는 카드에 그대로 적용되는 것을 방지한다.
  const [gradeSignal, setGradeSignal] = useState(0);
  const [gradeSignalExam, setGradeSignalExam] = useState(null);

  if (!selectedExam) {
    const tierNotice = isSubscribed
      ? null
      : isLoggedIn
        ? <p className="dk-page-desc">2020년부터 최근 10회차까지 무료로 볼 수 있어요. 구독하면 전체 회차가 열려요.</p>
        : <p className="dk-page-desc">로그인 없이는 2020년부터 5회차까지, 로그인하면 10회차까지 볼 수 있어요. 구독하면 전체 회차가 열려요.</p>;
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
          <div className="dk-written-round-grid">
            {rounds.map((r) => (
              <button key={r.exam} className="dk-written-round-card" onClick={() => onSelectExam(r.exam)}>
                <span className="dk-written-round-label">{r.examLabel}</span>
                <span className="dk-written-round-count">{r.questions.length}문제</span>
              </button>
            ))}
          </div>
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
                gradeSignal={gradeSignalExam === round.exam ? gradeSignal : 0} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default WrittenExamContent;
