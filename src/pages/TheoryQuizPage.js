import React, { useState } from 'react';
import quizData from '../data/theoryQuiz.json';

function QuizCard({ question, index }) {
  const [userAnswer, setUserAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const normalize = (s) => s.replace(/[\s,./→·:()]/g, '').toLowerCase();

  const handleCheck = () => {
    const userNorm = normalize(userAnswer);
    const answerNorm = normalize(question.answer);
    if (userNorm === answerNorm) {
      setIsCorrect(true);
    } else {
      const answerParts = question.answer.split(/[,、]\s*/).map(normalize);
      const userParts = userAnswer.split(/[,、\s]+/).map(normalize).filter(Boolean);
      const allMatch = answerParts.length > 1
        && answerParts.every(ap => userParts.some(up => up.includes(ap) || ap.includes(up)));
      setIsCorrect(allMatch);
    }
  };

  const handleRetry = () => {
    setUserAnswer('');
    setIsCorrect(null);
    setShowHint(false);
  };

  return (
    <div className={`dk-quiz-card ${isCorrect === true ? 'dk-solved' : ''}`}>
      <div className="dk-quiz-header">
        <span className="dk-quiz-num">Q{index + 1}</span>
        {isCorrect === true && <span className="dk-badge dk-badge-ok">correct</span>}
        {isCorrect === false && <span className="dk-badge dk-badge-fail">wrong</span>}
      </div>

      <p className="dk-quiz-question">{question.question}</p>
      {question.tables && question.tables.map((tbl, ti) => (
        <table key={ti} className="dk-q-table">
          {tbl.headers.length > 0 && (
            <thead><tr>{tbl.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
          )}
          <tbody>
            {tbl.rows.map((row, ri) => (
              <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      ))}

      {showHint && (
        <div className="dk-hint-box">
          <span className="dk-hint-label">HINT</span> {question.hint}
        </div>
      )}

      <div className="dk-answer-row">
        <textarea
          className={`dk-answer-input ${isCorrect === true ? 'dk-input-ok' : ''} ${isCorrect === false ? 'dk-input-fail' : ''}`}
          placeholder="정답을 입력하세요"
          value={userAnswer}
          onChange={(e) => {
            setUserAnswer(e.target.value);
            if (isCorrect !== null) setIsCorrect(null);
          }}
          rows={1}
          disabled={isCorrect === true}
        />
        {isCorrect === true ? (
          <button className="dk-btn-retry" onClick={handleRetry}>다시</button>
        ) : (
          <>
            <button className="dk-btn-hint" onClick={() => setShowHint(!showHint)}>
              {showHint ? '힌트 숨기기' : '힌트'}
            </button>
            <button className="dk-btn-check" onClick={handleCheck}>확인</button>
          </>
        )}
      </div>

      {isCorrect === true && (
        <div className="dk-result dk-result-ok">정답입니다!</div>
      )}
      {isCorrect === false && (
        <div className="dk-result dk-result-fail">
          오답! 정답: <code>{question.answer}</code>
        </div>
      )}
    </div>
  );
}

function TheoryQuizContent() {
  return (
    <div className="dk-content-flow">
      <div className="dk-page-header">
        <h1 className="dk-page-title">기출학습</h1>
        <p className="dk-page-desc">핵심 개념을 짧은 문제로 반복 학습하세요</p>
      </div>

      {quizData.chapters.map(ch => (
        <section key={ch.id} id={`quiz-${ch.id}`} className="dk-section">
          <h3 className="dk-section-title">
            {ch.title}
            <span className="dk-unit-count">{ch.questions.length}문제</span>
          </h3>
          <div className="dk-quiz-grid">
            {ch.questions.map((q, idx) => (
              <QuizCard key={`${ch.id}-${q.id}`} question={q} index={idx} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default TheoryQuizContent;
