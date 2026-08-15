import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../DataContext';
import { ProblemCard, CodeBlock, renderCodingTheory } from './CodingPage';
import { highlightKeywords, parseMultiAnswer, checkMultiAnswer, parseAnswerCheck, checkAnswerCheck, AnswerBlanks, autoCloseTags, INLINE_TAG_PATTERN, bogiLabel, choiceLabel, splitSectionTitle } from '../utils/renderHelpers';
import SubscribeLockOverlay from '../components/SubscribeLockOverlay';
import { EXAM_CHEATSHEET } from '../config/examCheatSheet';
import { CODING_CORE_TYPES, HIST_TYPE_MAP } from '../config/codingCoreTypes';
import { SQL_CONCEPT_EXTRAS } from '../config/sqlConceptExtras';
import { CONCEPT_QUIZ_TABLES } from '../config/conceptQuizTables';

const INLINE_SPLIT_RE = new RegExp(`(\\*\\*[^*]+\\*\\*|\`[^\`]+\`|${INLINE_TAG_PATTERN})`, 'g');

// 여러 빈칸(가/나 등) 저장/복원용: 저장된 JSON 문자열 배열을 count 길이로 복원
function loadBlankInputs(saved, count) {
  try { const a = JSON.parse(saved); if (Array.isArray(a)) return Array.from({ length: count }, (_, i) => a[i] || ''); } catch { /* 평문 */ }
  return Array.from({ length: count }, () => '');
}


export function QuizCard({ question, number, stateId, problemStates, onStateChange, userAnswers, saveUserAnswer, keywords = [], gradeSignal, resetSignal }) {
  //const { getQuizUnit } = useData();
  //const chId = parseInt(stateId.split('-')[1]);
  //const currentUnit = getQuizUnit(chId);
  /*const [overrideVal, setOverrideVal] = useState(() => {
    try { const o = JSON.parse(localStorage.getItem('quizTopicOverrides') || '{}'); return o[chId] || ''; } catch { return ''; }
  });*/
  const [userAnswer, setUserAnswer] = useState((userAnswers && userAnswers[stateId]) || '');
  const [isCorrect, setIsCorrect] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  //const [showExplanation, setShowExplanation] = useState(false);

  const answerCheck = parseAnswerCheck(question);
  const isMultiBlank = !!answerCheck && answerCheck.blanks.length > 1;
  const [blankInputs, setBlankInputs] = useState(() =>
    isMultiBlank ? loadBlankInputs((userAnswers && userAnswers[stateId]) || '', answerCheck.blanks.length) : []);

  const isMC = question.question_type === 'multiple_choice' && Array.isArray(question.choices) && question.choices.length > 0;
  const [selectedChoices, setSelectedChoices] = useState(() => {
    if (!isMC) return new Set();
    try {
      const saved = userAnswers && userAnswers[stateId];
      const arr = saved ? JSON.parse(saved) : [];
      return Array.isArray(arr) ? new Set(arr) : new Set();
    } catch { return new Set(); }
  });

  const normalize = (s) => s.replace(/[\s,./→·:()]/g, '').toLowerCase();

  const styledText = (s) => {
    const parts = s.split(/(\(\s{4,}\)|\(\s+[가나다라A-D①②③④⑤⑥1-9]\s+\))/g);
    return parts.map((p, i) => {
      if (/^\(\s{4,}\)$/.test(p) || /^\(\s+[가나다라A-D①②③④⑤⑥1-9]\s+\)$/.test(p))
        return <span key={i} className="dk-q-blank">{p}</span>;
      return p;
    });
  };

  const renderQuestion = (text) => {
    if (!text) return null;
    const lines = text.split('\n');

    const isQuestionEnd = (s) => /[?？]$|시오[.．]?$|시오\s*$|것은\s*$|것인가[.?]?\s*$/.test(s.trim());
    const isCircle = (s) => /^[ㅇ•·]\s/.test(s.trim());
    const isNumbered = (s) => /^[①②③④⑤⑥⑦⑧⑨⑩]|^\(\s*\d+\s*\)|^\d+[.)]\s/.test(s.trim());
    const isDash = (s) => /^[-–]\s/.test(s.trim());
    const isBulletLine = (s) => isCircle(s) || isNumbered(s);

    let splitIdx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (isQuestionEnd(lines[i])) { splitIdx = i; break; }
    }
    if (splitIdx < 0 && lines.length > 1) {
      for (let i = 1; i < lines.length; i++) {
        if (isBulletLine(lines[i]) || isDash(lines[i])) { splitIdx = i - 1; break; }
      }
    }

    const questionLines = splitIdx >= 0 ? lines.slice(0, splitIdx + 1) : lines;
    const bodyLines = splitIdx >= 0 ? lines.slice(splitIdx + 1) : [];

    const renderInline = (s) => {
      const blankRe = /(\*\*[^*]+\*\*|\(\s{4,}\)|\(\s+[가나다라A-D①②③④⑤⑥1-9]\s+\))/g;
      const parts = s.split(blankRe);
      return parts.flatMap((p, i) => {
        if (p.startsWith('**') && p.endsWith('**'))
          return [<strong key={i}>{p.slice(2, -2)}</strong>];
        if (/^\(\s{4,}\)$/.test(p) || /^\(\s+[가나다라A-D①②③④⑤⑥1-9]\s+\)$/.test(p))
          return [<span key={i} className="dk-q-blank">{p}</span>];
        return keywords.length > 0 ? highlightKeywords(p, keywords, `qk${i}`) : [p];
      });
    };

    const elements = [];
    questionLines.forEach((line, i) => {
      const t = line.trim();
      if (t) elements.push(<div key={`q-${i}`} className="dk-q-line">{renderInline(t)}</div>);
    });

    if (bodyLines.length > 0) {
      const bodyElements = [];
      const bogiElements = [];
      let inBogi = false;

      bodyLines.forEach((line, i) => {
        const t = line.trim();
        if (!t) return;

        // eslint-disable-next-line no-useless-escape, no-empty-character-class
        const isBogiLine = /^[[\[〈<＜]?\s*보기\s*[]\]〉>＞]?\s*$/i.test(t) || /^보기$/.test(t) || /^\[보기\]/.test(t);
        if (isBogiLine) { inBogi = true; return; }

        if (inBogi) {
          bogiElements.push(<div key={`bg-${i}`}>{renderInline(t)}</div>);
          return;
        }

        if (isCircle(t)) {
          bodyElements.push(<div key={i} className="dk-q-bullet dk-q-circle">{renderInline(t.replace(/^[ㅇ•·]\s*/, ''))}</div>);
        } else if (isNumbered(t)) {
          bodyElements.push(<div key={i} className="dk-q-numbered">{renderInline(t)}</div>);
        } else if (isDash(t)) {
          bodyElements.push(<div key={i} className="dk-q-bullet dk-q-dash">{renderInline(t.replace(/^[-–]\s*/, ''))}</div>);
        } else {
          bodyElements.push(<div key={i} className="dk-q-line">{renderInline(t)}</div>);
        }
      });

      if (bodyElements.length > 0) {
        elements.push(<div key="body" className="dk-q-body">{bodyElements}</div>);
      }
      if (bogiElements.length > 0) {
        elements.push(
          <div key="bogi" className="dk-q-bogi">
            <span className="dk-q-bogi-label">{'<보기>'}</span>
            {bogiElements}
          </div>
        );
      }
    }

    return elements;
  };

  const multiWords = parseMultiAnswer(question.answer);

  // treatEmptyAsWrong: 일괄채점(전체 채점) 시 무응답 문항도 오답으로 집계하기 위함.
  // 개별 확인 버튼 클릭 시에는 기존처럼 무응답이면 채점하지 않는다.
  const gradeNow = (treatEmptyAsWrong) => {
    if (isMC) {
      if (selectedChoices.size === 0) {
        if (!treatEmptyAsWrong) return;
        setIsCorrect(false);
        onStateChange(stateId, 'wrong');
        return;
      }
      const correctSet = new Set(question.choices.map((c, i) => i).filter(i => question.choices[i].correct));
      const correct = selectedChoices.size === correctSet.size && [...selectedChoices].every(i => correctSet.has(i));
      setIsCorrect(correct);
      onStateChange(stateId, correct ? 'correct' : 'wrong');
      return;
    }
    if (answerCheck) {
      const correct = checkAnswerCheck(isMultiBlank ? blankInputs : userAnswer, answerCheck);
      setIsCorrect(correct);
      onStateChange(stateId, correct ? 'correct' : 'wrong');
      return;
    }
    if (multiWords) {
      const correct = checkMultiAnswer(userAnswer, multiWords);
      setIsCorrect(correct);
      onStateChange(stateId, correct ? 'correct' : 'wrong');
      return;
    }
    const userNorm = normalize(userAnswer);
    const answerNorm = normalize(question.answer);
    let correct = userNorm === answerNorm;
    if (!correct) {
      const answerParts = question.answer.split(/[,、]\s*/).map(normalize);
      const userParts = userAnswer.split(/[,、\s]+/).map(normalize).filter(Boolean);
      correct = answerParts.length > 1
        && answerParts.every(ap => userParts.some(up => up.includes(ap) || ap.includes(up)));
    }
    setIsCorrect(correct);
    onStateChange(stateId, correct ? 'correct' : 'wrong');
  };

  const handleCheck = () => {
    if (isCorrect !== null) { setIsCorrect(null); return; }
    gradeNow(false);
  };

  useEffect(() => {
    if (gradeSignal) gradeNow(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeSignal]);

  // 부모(회차 화면)의 "초기화" 버튼 신호 — 입력·채점 결과를 이 카드도 화면상 즉시 비운다.
  // 실제 저장된 solve_hist/wrong_notes 삭제는 부모가 resetProblems()로 별도 처리한다.
  useEffect(() => {
    if (!resetSignal) return;
    setUserAnswer('');
    setSelectedChoices(new Set());
    setBlankInputs(isMultiBlank ? Array(answerCheck.blanks.length).fill('') : []);
    setIsCorrect(null);
    setShowAnswer(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const currentState = problemStates[stateId] || 'none';

  return (
    <div id={`problem-${stateId}`} className={`dk-quiz-card ${isCorrect === true ? 'dk-solved' : ''}`}>
      <div className="dk-quiz-header">
        <span className="dk-quiz-num">Q{number}</span>
        {currentState === 'wrong' && <span className="dk-badge dk-badge-fail">오답</span>}
        {currentState === 'correct' && <span className="dk-badge dk-badge-ok">정답</span>}
        {currentState === 'triangle' && <span className="dk-badge dk-badge-tri">애매</span>}
      </div>
      <div className="dk-quiz-question">{renderQuestion(question.question)}</div>
      {question.image && (
        <img src={question.image} alt="" className="dk-problem-img" />
      )}
      {question.bogi_items && question.bogi_items.length > 0 && (
        <div className="dk-q-bogi">
          <span className="dk-q-bogi-label">{'<보기>'}</span>
          <div className="dk-q-bogi-grid" style={{ gridTemplateColumns: `repeat(${question.bogi_cols || 2}, 1fr)` }}>
            {question.bogi_items.map((item, i) => {
              const tag = bogiLabel(i, question.bogi_label_style);
              return (
                <div key={i} className="dk-q-bogi-cell">
                  {tag && <span className="dk-q-bogi-tag">{tag}.</span>} {item}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {isMC && (
        <div className="dk-mc-choices">
          {question.choices.map((c, i) => {
            const sel = selectedChoices.has(i);
            let cls = 'dk-mc-choice';
            if (sel) cls += ' dk-mc-selected';
            if (isCorrect !== null) {
              if (c.correct) cls += ' dk-mc-correct';
              else if (sel) cls += ' dk-mc-wrong';
            }
            return (
              <div key={i} className={cls}
                onClick={() => {
                  if (isCorrect !== null) return;
                  const next = new Set(selectedChoices);
                  if (next.has(i)) next.delete(i); else next.add(i);
                  setSelectedChoices(next);
                  if (saveUserAnswer) saveUserAnswer(stateId, JSON.stringify([...next]));
                }}>
                <span className="dk-mc-num">{choiceLabel(i)}</span>
                <span className="dk-mc-text">{c.text}</span>
              </div>
            );
          })}
        </div>
      )}
      {question.tables && question.tables.map((tbl, ti) => {
        const colCount = tbl.headers.length || Math.max(...tbl.rows.map(r => r.length));
        return (
          <table key={ti} className="dk-q-table">
            {tbl.headers.length > 0 && (
              <thead><tr>{tbl.headers.map((h, hi) => <th key={hi}>{styledText(h)}</th>)}</tr></thead>
            )}
            <tbody>
              {tbl.rows.map((row, ri) => {
                const finalRow = row.length < colCount
                  ? Array(colCount).fill('').map((_, ci) => ci < colCount - row.length ? '' : row[ci - (colCount - row.length)])
                  : row;
                return <tr key={ri}>{finalRow.map((cell, ci) => <td key={ci}>{styledText(cell)}</td>)}</tr>;
              })}
            </tbody>
          </table>
        );
      })}
      {showAnswer && (
        <div className="dk-answer-reveal">
          <div className="dk-answer-label">정답</div>
          <div className="dk-answer-text">
            {isMC
              ? question.choices.map((c, i) => ({ ...c, num: choiceLabel(i) })).filter(c => c.correct).map(c => `${c.num} ${c.text}`).join(', ')
              : multiWords ? `포함 단어(모두 포함 시 정답): ${multiWords.join(', ')}` : question.answer}
          </div>
        </div>
      )}
      {/*showExplanation && (
        <div className="dk-explanation-box">
          <span className="dk-explanation-label">해설</span> {question.explanation || '해설 없음'}
        </div>
      )*/}
      <div className={`dk-answer-row ${isMultiBlank ? 'dk-answer-row-stacked' : ''}`}>
        {isMC ? null : isMultiBlank ? (
          <AnswerBlanks blanks={answerCheck.blanks} values={blankInputs}
            inputClass={isCorrect === true ? 'dk-input-ok' : isCorrect === false ? 'dk-input-fail' : ''}
            onChange={(n) => { setBlankInputs(n); if (saveUserAnswer) saveUserAnswer(stateId, JSON.stringify(n)); if (isCorrect !== null) setIsCorrect(null); }} />
        ) : (
          <textarea
            className={`dk-answer-input ${isCorrect === true ? 'dk-input-ok' : ''} ${isCorrect === false ? 'dk-input-fail' : ''}`}
            placeholder="정답을 입력하세요"
            value={userAnswer}
            onChange={(e) => { setUserAnswer(e.target.value); if (saveUserAnswer) saveUserAnswer(stateId, e.target.value); if (isCorrect !== null) setIsCorrect(null); }}
            rows={1}
          />
        )}
        <div className="dk-answer-actions">
          <button className="dk-btn-show-answer" onClick={() => setShowAnswer(!showAnswer)}>
            {showAnswer ? '숨기기' : '정답'}
          </button>
          {/*<button className="dk-btn-explanation" onClick={() => setShowExplanation(!showExplanation)}>
            {showExplanation ? '숨기기' : '해설'}
          </button>*/}
          <button className="dk-btn-check" onClick={handleCheck}>확인</button>
        </div>
      </div>
      {isCorrect === true && <div className="dk-result dk-result-ok">정답입니다!</div>}
      {isCorrect === false && <div className="dk-result dk-result-fail">오답!</div>}
    </div>
  );
}

// SQL 응용(08) 섹션에 넣은 연습문제 48개(id 773~820, 연속) — 자동채점 없이 정답만 보여주는 방식으로 표시
const SQL_CONCEPT_QUIZ_IDS = { has: (id) => (id >= 773 && id <= 820) || (id >= 825 && id <= 828) };
// 공기업Certy 전공(컴퓨터일반) 단원(132~146)에 넣은 연습문제 86개(id 900~985) — 정답이 딱 떨어지는
// 단답형이 아니라 서술형 설명이라 자동채점 없이 정답 버튼으로 설명을 확인하는 방식으로 표시
const GONGI_MAJOR_CONCEPT_QUIZ_IDS = { has: (id) => id >= 900 && id <= 985 };

function ConceptCard({ concept, number, problemStates, onStateChange, userAnswers, saveUserAnswer }) {
  const stateId = `cq-${concept.id}`;
  const [userInput, setUserInput] = useState(userAnswers?.[stateId] || '');
  const [isCorrect, setIsCorrect] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const currentState = problemStates?.[stateId];
  const noCheckButton = SQL_CONCEPT_QUIZ_IDS.has(concept.id) || GONGI_MAJOR_CONCEPT_QUIZ_IDS.has(concept.id);

  const multiWords = parseMultiAnswer(concept.answer);
  const answerCheck = parseAnswerCheck(concept);
  const isMultiBlank = !!answerCheck && answerCheck.blanks.length > 1;
  const [blankInputs, setBlankInputs] = useState(() =>
    isMultiBlank ? loadBlankInputs(userAnswers?.[stateId] || '', answerCheck.blanks.length) : []);

  const handleCheck = () => {
    if (isCorrect !== null) { setIsCorrect(null); return; }
    if (answerCheck && isMultiBlank) {
      const correct = checkAnswerCheck(blankInputs, answerCheck);
      saveUserAnswer?.(stateId, JSON.stringify(blankInputs));
      setIsCorrect(correct);
      onStateChange?.(stateId, correct ? 'correct' : 'wrong');
      return;
    }
    const trimmed = userInput.trim();
    if (!trimmed) return;
    saveUserAnswer?.(stateId, trimmed);
    const correct = answerCheck
      ? checkAnswerCheck(trimmed, answerCheck)
      : multiWords
      ? checkMultiAnswer(trimmed, multiWords)
      : concept.answer.split('\n').some(a =>
          trimmed.replace(/\s/g, '').toLowerCase().includes(a.replace(/[()（）]/g, '').replace(/\s/g, '').toLowerCase().slice(0, 4))
        );
    setIsCorrect(correct);
    onStateChange?.(stateId, correct ? 'correct' : 'wrong');
  };

  return (
    <div className={`dk-quiz-card ${currentState === 'correct' ? 'dk-solved' : ''}`} id={`problem-${stateId}`}>
      <div className="dk-quiz-header">
        <span className="dk-quiz-num" style={{ color: 'var(--accent-violet)' }}>C{number}</span>
        {!noCheckButton && currentState === 'correct' && <span className="dk-badge dk-badge-ok">정답</span>}
        {!noCheckButton && currentState === 'wrong' && <span className="dk-badge dk-badge-fail">오답</span>}
      </div>
      <div className="dk-quiz-question">{concept.question}</div>
      {(SQL_CONCEPT_EXTRAS[concept.id]?.tables || CONCEPT_QUIZ_TABLES[concept.id] || []).map((t, ti) => (
        <table key={ti} className="dk-q-table">
          <caption className="dk-q-table-caption">{t.name}</caption>
          <thead><tr>{t.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
          <tbody>
            {t.rows.map((row, ri) => (
              <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      ))}
      {noCheckButton && SQL_CONCEPT_EXTRAS[concept.id] && (
        <div className="dk-code-box">
          <CodeBlock codeBody={SQL_CONCEPT_EXTRAS[concept.id].code} language="sql" showComments />
        </div>
      )}
      <div className={`dk-answer-row ${isMultiBlank ? 'dk-answer-row-stacked' : ''}`}>
        {isMultiBlank ? (
          <AnswerBlanks blanks={answerCheck.blanks} values={blankInputs}
            inputClass={!noCheckButton && isCorrect === true ? 'dk-input-ok' : !noCheckButton && isCorrect === false ? 'dk-input-fail' : ''}
            onChange={(n) => { setBlankInputs(n); if (saveUserAnswer) saveUserAnswer(stateId, JSON.stringify(n)); if (isCorrect !== null) setIsCorrect(null); }} />
        ) : (
          <textarea className={`dk-answer-input ${!noCheckButton && isCorrect === true ? 'dk-input-ok' : !noCheckButton && isCorrect === false ? 'dk-input-fail' : ''}`}
            placeholder="정답을 입력하세요"
            value={userInput} onChange={e => { setUserInput(e.target.value); saveUserAnswer?.(stateId, e.target.value); if (isCorrect !== null) setIsCorrect(null); }} />
        )}
        <div className="dk-answer-actions">
          <button className="dk-btn-show-answer" onClick={() => setShowAnswer(!showAnswer)}>정답</button>
          {!noCheckButton && <button className="dk-btn-check" onClick={handleCheck}>확인</button>}
        </div>
      </div>
      {showAnswer && (
        <div className="dk-answer-reveal">
          <div className="dk-answer-label">정답</div>
          <div className="dk-answer-text">
            {multiWords ? `포함 단어(모두 포함 시 정답): ${multiWords.join(', ')}` : concept.answer}
          </div>
        </div>
      )}
      {!noCheckButton && isCorrect === true && <div className="dk-result dk-result-ok">정답입니다!</div>}
      {!noCheckButton && isCorrect === false && <div className="dk-result dk-result-fail">오답!</div>}
    </div>
  );
}

function TheoryPreviewInfo() {
  return (
    <div className="dk-preview-info">
      <div className="dk-preview-info-title">이 페이지는 이렇게 구성되어 있어요</div>
      <div className="dk-preview-info-row"><span className="dk-preview-info-label">주요개념</span><span className="dk-preview-info-text">단원별 핵심 이론을 체계적으로 정리했습니다.</span></div>
      <div className="dk-preview-info-row"><span className="dk-preview-info-label">출제별 정리</span><span className="dk-preview-info-text">기출 데이터를 기준으로 자주 나오는 부분을 표시했습니다.</span></div>
      <div className="dk-preview-info-row"><span className="dk-preview-info-label">기출 핵심 개념</span><span className="dk-preview-info-text">기출문제에 실제로 등장한 개념 위주로 뽑아 정리했습니다.</span></div>
      <div className="dk-preview-info-row"><span className="dk-preview-info-label">기출 워딩 그대로 정리</span><span className="dk-preview-info-text">시험에 나온 문장과 표현을 그대로 옮겨 정리했습니다.</span></div>
    </div>
  );
}

function TheoryContent({ mode, selectedChapterId, openSectionIdx, problemStates, onStateChange, userAnswers, saveUserAnswer, isSubscribed, isTheoryUnitLocked, isSectionLocked, isContentLocked, isQuizLocked, isWrongNotesLocked, starredProblems, unstarProblem, onSubscribeClick, isAdmin, unit13Tab: unit13TabProp, onUnit13TabChange, hideUnit13TabBar }) {
  const { theoryData, quizData, codingData, codingTheory, histCoding, unitNames, quizUnitMap, getQuizUnit, getQuizzesForUnit, getUnitQuizCount, getSectionQuizCount, conceptQuizBySection } = useData();
  const scrollTargetRef = useRef(null);
  const [isTheoryRandom, setIsTheoryRandom] = useState(false);
  const [theoryRandomOrder, setTheoryRandomOrder] = useState([]);
  const [isCodingRandom, setIsCodingRandom] = useState(false);
  const [codingRandomOrder, setCodingRandomOrder] = useState([]);
  const [unit13TabState, setUnit13TabState] = useState('major');
  const unit13Tab = unit13TabProp !== undefined ? unit13TabProp : unit13TabState;
  const setUnit13Tab = onUnit13TabChange || setUnit13TabState;

  useEffect(() => { setIsTheoryRandom(false); setIsCodingRandom(false); }, [mode]);
  useEffect(() => { if (unit13TabProp === undefined) setUnit13TabState('major'); }, [openSectionIdx, unit13TabProp]);

  useEffect(() => {
    if (mode === 'learn' && selectedChapterId !== null) {
      const timer = setTimeout(() => {
        if (scrollTargetRef.current) {
          scrollTargetRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [mode, selectedChapterId]);

  const renderInline = (text, keywords, histKeywords = []) => {
    const parts = autoCloseTags(text).split(INLINE_SPLIT_RE);
    return parts.flatMap((part, i) => {
      if (part.startsWith('**') && part.endsWith('**'))
        return [<strong key={i}>{highlightKeywords(part.slice(2, -2), keywords, `b${i}`, histKeywords)}</strong>];
      if (part.startsWith('`') && part.endsWith('`'))
        return [<code key={i} className="dk-inline-code">{part.slice(1, -1)}</code>];
      // 태그 안에 다른 태그가 중첩될 수 있으므로 내부는 재귀 렌더 (예: <label><small>..</small></label>)
      if (part.startsWith('<lll>') && part.endsWith('</lll>'))
        return [<span key={i} className="dk-purple-bold">{renderInline(part.slice(5, -6), keywords, histKeywords)}</span>];
      if (part.startsWith('<small>') && part.endsWith('</small>'))
        return [<span key={i} style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{renderInline(part.slice(7, -8), keywords, histKeywords)}</span>];
      if (part.startsWith('<big>') && part.endsWith('</big>'))
        return [<span key={i} style={{ fontSize: '1.15em', fontWeight: 600 }}>{renderInline(part.slice(5, -6), keywords, histKeywords)}</span>];
      if (part.startsWith('<label>') && part.endsWith('</label>'))
        return [<span key={i} className="dk-content-label">{renderInline(part.slice(7, -8), keywords, histKeywords)}</span>];
      if (part.startsWith('<sub>') && part.endsWith('</sub>'))
        return [<span key={i} className="dk-sub-text">{renderInline(part.slice(5, -6), keywords, histKeywords)}</span>];
      // 인라인 숫자 "1. xxx" 색상 처리 (앞에 / 붙여도 인식, / 는 제거)
      const numParts = part.split(/(\/\d+\.)\s?/g);
      if (numParts.length > 2) {
        return numParts.map((np, ni) => {
          if (/^\/\d+\.$/.test(np)) return <span key={`${i}-n${ni}`} className="dk-num-circle">{np.replace(/^\//, '')} </span>;
          return <React.Fragment key={`${i}-t${ni}`}>{highlightKeywords(np, keywords, `t${i}-${ni}`, histKeywords)}</React.Fragment>;
        });
      }
      const sqlKws = '(?:SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|VIEW|INDEX|GRANT|REVOKE|JOIN|LEFT|RIGHT|INNER|OUTER|ORDER BY|GROUP BY|HAVING|DISTINCT|UNION ALL|UNION|INTERSECT|MINUS|EXCEPT|VALUES|ADD|MODIFY|CASCADE|RESTRICT|REFERENCES|FOREIGN KEY|PRIMARY KEY|CONSTRAINT|ROLLBACK|COMMIT|SAVEPOINT|FUNCTION|PROCEDURE|TRIGGER|REPLACE|TRUNCATE|COUNT|SUM|AVG|MAX|MIN|ROLLUP|CUBE|RANK|DENSE_RANK|ROW_NUMBER|OVER|PARTITION|NOT NULL|NULL|EXISTS|BETWEEN|LIKE|ASC|DESC)';
      const sqlParts = part.split(new RegExp('(\\b' + sqlKws + '\\b:?)', 'gi'));
      if (sqlParts.length > 1) {
        const testRe = new RegExp('^\\b' + sqlKws + '\\b:?$', 'i');
        return sqlParts.map((sp, si) =>
          testRe.test(sp) ? <strong key={`${i}-sq${si}`}>{sp}</strong> : <React.Fragment key={`${i}-st${si}`}>{highlightKeywords(sp, keywords, `t${i}-${si}`, histKeywords)}</React.Fragment>
        );
      }
      return highlightKeywords(part, keywords, `t${i}`, histKeywords);
    });
  };

  const renderContent = (content, keywords, histKeywords = []) => {
    const ri = (t) => renderInline(t, keywords, histKeywords);
    const lines = content.split('\n');
    const elements = [];
    const isSubtitle = (l) => (l.startsWith('**') && l.endsWith('**')) || l.startsWith('### ') || l.startsWith('## ');
    const isPlainText = (l) => l.trim() && !l.startsWith('-') && !l.startsWith('  -') && !l.startsWith('|') && !l.startsWith('```') && !l.startsWith('---') && !l.startsWith('암기법') && !l.startsWith('【') && !/^\/\d+\.\s/.test(l) && !l.trimStart().startsWith('→') && !isSubtitle(l);
    const isListStart = (l) => l && (l.trim().startsWith('-') || l.trim().startsWith('→') || /^\/\d+\.\s/.test(l.trim()));
    const hasParens = (l) => /[([（]/.test(l);
    const isKoreanOnly = (l) => /^[가-힣\s·]+$/.test(l.trim());
    const getSubtitleText = (l) => l.replace(/^#+\s*/, '').replace(/\*\*/g, '');

    let idx = 0;
    while (idx < lines.length) {
      const line = lines[idx];
      const t = line.trim();

      if (!t) {
        const prev = lines[idx - 1];
        const next = lines.slice(idx + 1).find(l => l.trim());
        const isAfterHeading = prev && isSubtitle(prev);
        const isBeforeHeading = next && isSubtitle(next.trim());
        const isBeforeMnemonic = next && (next.trim().startsWith('암기법:') || next.trim().startsWith('암기법 :'));
        if (!isAfterHeading && !isBeforeHeading && !isBeforeMnemonic) elements.push(<br key={idx} />);
        idx++; continue;
      }
      // /tt → <tab>: 한 단계(2칸) 안으로 들여쓰기
      if (t.startsWith('<tab>')) {
        let depth = 0; let rest = t;
        while (rest.startsWith('<tab>')) { depth++; rest = rest.slice(5).trimStart(); }
        let inner;
        if (rest.startsWith('- ')) {
          inner = <div className="dk-list-item"><span className="dk-dash">-</span><span>{renderInline(rest.slice(2), keywords, histKeywords)}</span></div>;
        } else if (/^\/\d+\.\s/.test(rest)) {
          const n = rest.replace(/^\//, '').match(/^(\d+)\./)[1];
          inner = <div className="dk-numbered-item"><span className="dk-num-circle">{n}.</span><span>{renderInline(rest.replace(/^\/\d+\.\s*/, ''), keywords, histKeywords)}</span></div>;
        } else {
          inner = <p className="dk-text-line" style={{ margin: 0 }}>{renderInline(rest, keywords, histKeywords)}</p>;
        }
        elements.push(<div key={idx} style={{ marginLeft: depth * 18 }}>{inner}</div>);
        idx++; continue;
      }
      if (line.startsWith('```')) {
        const lang = line.slice(3).trim();
        const codeLines = [];
        idx++;
        while (idx < lines.length && !lines[idx].startsWith('```')) {
          codeLines.push(lines[idx]);
          idx++;
        }
        if (idx < lines.length) idx++;
        const highlightSql = (code) => {
          const kwRegex = /\b(SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|VIEW|INDEX|GRANT|REVOKE|ON|TO|WITH|AS|AND|OR|NOT|IN|EXISTS|BETWEEN|LIKE|IS|NULL|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|NATURAL|ORDER|BY|GROUP|HAVING|DISTINCT|ALL|UNION|INTERSECT|MINUS|EXCEPT|VALUES|ADD|MODIFY|COLUMN|CASCADE|RESTRICT|REFERENCES|FOREIGN|PRIMARY|KEY|CONSTRAINT|CHECK|DEFAULT|UNIQUE|ROLLBACK|COMMIT|SAVEPOINT|BEGIN|END|DECLARE|IF|THEN|ELSE|ELSIF|LOOP|WHILE|FOR|RETURN|FUNCTION|PROCEDURE|TRIGGER|REPLACE|FORCE|DESC|ASC|COUNT|SUM|AVG|MAX|MIN|ROLLUP|CUBE|RANK|DENSE_RANK|ROW_NUMBER|OVER|PARTITION|TRUNCATE)\b/gi;
          return code.split(kwRegex).map((part, pi) =>
            kwRegex.test(part) ? <span key={pi} className="dk-sql-kw">{part}</span> : part
          );
        };
        elements.push(
          <div key={`code-${idx}`} className="dk-code-block">
            {lang && <span className="dk-code-lang">{lang}</span>}
            <pre>{highlightSql(codeLines.join('\n'))}</pre>
          </div>
        );
        continue;
      }
      if (line.startsWith('---')) { elements.push(<hr key={idx} className="dk-divider" />); idx++; continue; }
      if (line.startsWith('【') && line.includes('】')) { elements.push(<h5 key={idx} className="dk-keyword-title">{line}</h5>); idx++; continue; }
      if (line.startsWith('암기법:') || line.startsWith('암기법 :')) {
        elements.push(<div key={idx} className="dk-mnemonic"><span className="dk-mnemonic-label">암기법</span><span className="dk-mnemonic-text">{line.replace(/^암기법\s*:\s*/, '')}</span></div>);
        idx++; continue;
      }

      if (isSubtitle(line)) {
        const title = getSubtitleText(line);
        let descLines = [];
        let ni = idx + 1;
        while (ni < lines.length && !lines[ni].trim()) ni++;
        if (ni < lines.length && isPlainText(lines[ni])) {
          const nextLine = lines[ni].trim();
          let afterNi = ni + 1;
          while (afterNi < lines.length && !lines[afterNi].trim()) afterNi++;
          const lineAfter = afterNi < lines.length ? lines[afterNi].trim() : '';
          const nextIsListOrContent = isListStart(lineAfter);
          if (hasParens(title) && isKoreanOnly(nextLine)) {
            descLines.push(nextLine);
            if (afterNi < lines.length && isPlainText(lines[afterNi]) && !isListStart(lines[afterNi].trim())) {
              descLines.push(lines[afterNi].trim());
              idx = afterNi + 1;
            } else {
              idx = ni + 1;
            }
          } else if (!nextIsListOrContent) {
            descLines.push(nextLine);
            idx = ni + 1;
          } else {
            idx++;
          }
        } else {
          idx++;
        }
        elements.push(
          <div key={`st-${idx}`} className="dk-subtitle-box">
            <h4 className="dk-section-subtitle">{title}</h4>
            {descLines.length > 0 && (
              <div className="dk-sub-desc">
                {descLines.map((d, di) => <div key={di} className="dk-sub-line">{renderInline(d, keywords, histKeywords)}</div>)}
              </div>
            )}
          </div>
        );
        continue;
      }

      if (line.startsWith('|')) { elements.push(<p key={idx} className="dk-table-line">{line}</p>); idx++; continue; }
      if (line.trimStart().startsWith('→')) {
        elements.push(<div key={idx} className="dk-list-item dk-indent"><span className="dk-dash">-</span><span>{renderInline(line.replace(/^\s*→\s*/, ''), keywords, histKeywords)}</span></div>);
        idx++; continue;
      }
      if (line.startsWith('  - ')) {
        elements.push(<div key={idx} className="dk-list-item dk-indent"><span className="dk-dash">-</span><span>{renderInline(line.replace(/^\s*-\s/, ''), keywords, histKeywords)}</span></div>);
        idx++; continue;
      }
      if (line.startsWith('- ')) {
        elements.push(<div key={idx} className="dk-list-item"><span className="dk-dash">-</span><span>{renderInline(line.replace(/^-\s/, ''), keywords, histKeywords)}</span></div>);
        idx++; continue;
      }
      if (line.trimStart().startsWith('· ')) {
        elements.push(<div key={idx} className="dk-list-item dk-indent"><span className="dk-dash">·</span><span>{renderInline(line.replace(/^\s*·\s*/, ''), keywords, histKeywords)}</span></div>);
        idx++; continue;
      }
      if (/^\/\d+\.\s/.test(line)) {
        const groupItems = [];
        while (idx < lines.length && /^\/\d+\.\s/.test(lines[idx].trim())) {
          const l = lines[idx].trim();
          const n = l.replace(/^\//, '').match(/^(\d+)\./)[1];
          groupItems.push(<div key={idx} className="dk-numbered-item"><span className="dk-num-circle">{n}.</span><span>{renderInline(l.replace(/^\/\d+\.\s*/, ''), keywords, histKeywords)}</span></div>);
          idx++;
        }
        elements.push(<div key={`ng-${idx}`} className="dk-numbered-group">{groupItems}</div>);
        continue;
      }
      if (line.trim().startsWith('<label>') && line.trim().endsWith('</label>')) {
        elements.push(<p key={idx} className="dk-content-label">{ri(line.trim().slice(7, -8))}</p>);
      } else {
        elements.push(<p key={idx} className="dk-text-line">{renderInline(line, keywords, histKeywords)}</p>);
      }
      idx++;
    }
    return elements;
  };

  if (mode === 'quiz') {
    const quizLocked = isQuizLocked ? isQuizLocked() : !isSubscribed;
    if (quizLocked) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">이론 기출문제</h1>
            <p className="dk-page-desc">단원별로 정리된 퀴즈</p>
          </div>
          <SubscribeLockOverlay message="기출문제는 구독자만 이용할 수 있습니다." onSubscribeClick={onSubscribeClick} />
        </div>
      );
    }
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">이론 기출문제</h1>
          <p className="dk-page-desc">단원별로 정리된 퀴즈</p>
        </div>
        {(() => {
          let seqNum = 0;

          return unitNames.map((name, si) => {
            const unitNum = si + 1;
            const unitChapters = getQuizzesForUnit(unitNum);
            if (unitChapters.length === 0) return null;

            return (
              <section key={unitNum} id={`theory-cat-${unitNum}`} className="dk-quiz-inline">
                <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-blue)' }}>
                  <span className="dk-cat-dot" style={{ background: 'var(--accent-blue)' }}></span>
                  {name}
                  <span className="dk-unit-count">{unitChapters.length}</span>
                </h4>
                <div className="dk-quiz-grid">
                  {unitChapters.map((ch) =>
                    ch.questions.map(q => {
                      seqNum++;
                      return (
                        <QuizCard key={`${ch.id}-${q.id}`} question={q} number={seqNum}
                          stateId={`tq-${ch.id}-${q.id}`}
                          problemStates={problemStates} onStateChange={onStateChange}
                          userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                      );
                    })
                  )}
                </div>
              </section>
            );
          });
        })()}
      </div>
    );
  }

  if (mode === 'wrong') {
    if (isWrongNotesLocked) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">이론 오답</h1>
            <p className="dk-page-desc">틀린 문제만 단원별로 모아서 다시 풀어보세요</p>
          </div>
          <div className="dk-locked-overlay">
            <div className="dk-locked-icon">🔒</div>
            <h2>구독 전용 콘텐츠</h2>
            <p>오답노트는 구독자만 이용할 수 있습니다.</p>
          </div>
        </div>
      );
    }
    const wrongChapters = quizData.chapters.filter(ch =>
      ch.questions.some(q => problemStates[`tq-${ch.id}-${q.id}`] === 'wrong')
    );
    if (wrongChapters.length === 0) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">이론 오답</h1>
            <p className="dk-page-desc">오답으로 표시된 문제가 없습니다</p>
          </div>
        </div>
      );
    }
    const wrongByUnit = {};
    wrongChapters.forEach(ch => {
      const u = quizUnitMap[ch.id] || 1;
      if (!wrongByUnit[u]) wrongByUnit[u] = [];
      wrongByUnit[u].push(ch);
    });
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">이론 오답</h1>
          <p className="dk-page-desc">틀린 문제만 단원별로 모아서 다시 풀어보세요</p>
        </div>
        {(() => {
          let seqNum = 0;
          return unitNames.map((name, ui) => {
            const unitNum = ui + 1;
            const chapters = wrongByUnit[unitNum];
            if (!chapters || chapters.length === 0) return null;
            return (
              <section key={unitNum} className="dk-quiz-inline">
                <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-blue)' }}>
                  <span className="dk-cat-dot" style={{ background: 'var(--accent-blue)' }}></span>
                  {name}
                  <span className="dk-unit-count">{chapters.length}문제</span>
                </h4>
                <div className="dk-quiz-grid">
                  {chapters.map((ch, idx) =>
                    ch.questions.filter(q => problemStates[`tq-${ch.id}-${q.id}`] === 'wrong').map((q) => {
                      seqNum++;
                      return (
                        <QuizCard key={`${ch.id}-${q.id}`} question={q} number={seqNum}
                          stateId={`tq-${ch.id}-${q.id}`} problemStates={problemStates} onStateChange={onStateChange} />
                      );
                    })
                  )}
                </div>
              </section>
            );
          });
        })()}
      </div>
    );
  }

  const isStarred = (id) => starredProblems ? starredProblems.has(id) : problemStates[id] === 'wrong';

  if (mode === 'wrong-concepts') {
    if (isWrongNotesLocked) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">오답 개념</h1>
            <p className="dk-page-desc">오답 문제가 속한 단원을 오답 수 순으로 정리</p>
          </div>
          <SubscribeLockOverlay message="오답노트는 구독자만 이용할 수 있습니다." onSubscribeClick={onSubscribeClick} />
        </div>
      );
    }
    const countMap = {};
    quizData.chapters.forEach(ch => {
      ch.questions.forEach(q => {
        if (isStarred(`tq-${ch.id}-${q.id}`)) {
          const u = getQuizUnit(ch.id);
          if (u) countMap[u] = (countMap[u] || 0) + 1;
        }
      });
    });
    const sortedUnits = Object.entries(countMap)
      .map(([u, count]) => ({ unitNum: parseInt(u), count }))
      .sort((a, b) => b.count - a.count);

    const cleanCodeTitle = t => t.replace(/^(C |Java |Python )/, '').trim().toLowerCase();
    const codingCountMap = {};
    codingData.units.forEach(unit => {
      const wrongCount = unit.problems.filter(p => isStarred(`cp-${unit.id}-${p.id}`)).length;
      if (wrongCount > 0) codingCountMap[unit.id] = wrongCount;
    });
    const sortedCodingUnits = Object.entries(codingCountMap)
      .map(([uid, count]) => ({ unitId: parseInt(uid), count }))
      .sort((a, b) => b.count - a.count);

    if (sortedUnits.length === 0 && sortedCodingUnits.length === 0) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">오답 개념</h1>
            <p className="dk-page-desc">오답으로 표시된 문제가 없습니다</p>
          </div>
        </div>
      );
    }
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">오답 개념</h1>
          <p className="dk-page-desc">오답 문제가 속한 단원을 오답 수 순으로 정리</p>
        </div>
        {sortedUnits.length > 0 && (
          <>
            <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-blue)' }}>
              <span className="dk-cat-dot" style={{ background: 'var(--accent-blue)' }}></span>
              이론
            </h4>
            {sortedUnits.map(({ unitNum, count }) => {
              const unit = theoryData.units[unitNum - 1];
              if (!unit) return null;
              return (
                <div key={unitNum} id={`wrong-concept-t-${unitNum}`} className="dk-section">
                  <h3 className="dk-section-title">
                    {unitNames[unitNum - 1]}
                    <span className="dk-unit-count">오답 {count}</span>
                  </h3>
                  {unit.sections.map((sec, si) => (
                  <div key={si} className="dk-theory-body">
                    {sec.contents.map((c, ci) => (
                      <div key={ci}>
                        {c.heading && (
                          <div className="dk-subtitle-box">
                            <h4 className="dk-section-subtitle">{renderInline(c.heading, c.keywords || [], c.hist_keywords || [])}</h4>
                            {c.description && <div className="dk-sub-desc"><div className="dk-sub-line">{renderInline(c.description, c.keywords || [], c.hist_keywords || [])}</div></div>}
                            {c.sub && <div className="dk-sub-line dk-sub-sub">{c.sub}</div>}
                          </div>
                        )}
                        {c.body && renderContent(c.body, c.keywords || [], c.hist_keywords || [])}
                      </div>
                    ))}
                  </div>
                  ))}
                </div>
              );
            })}
          </>
        )}
        {sortedCodingUnits.length > 0 && (
          <>
            <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-blue)', marginTop: sortedUnits.length > 0 ? 32 : 0 }}>
              <span className="dk-cat-dot" style={{ background: 'var(--accent-blue)' }}></span>
              코딩
            </h4>
            {sortedCodingUnits.map(({ unitId, count }) => {
              const unit = codingData.units.find(u => u.id === unitId);
              if (!unit) return null;
              const ch = codingTheory.chapters.find(c => c.language === unit.language && cleanCodeTitle(c.title) === cleanCodeTitle(unit.title));
              return (
                <div key={unitId} id={`wrong-concept-c-${unitId}`} className="dk-section">
                  <h3 className="dk-section-title">
                    {unit.title}
                    <span className="dk-unit-count">오답 {count}</span>
                  </h3>
                  {ch ? (
                    <div className="dk-theory-body">
                      <div className="dk-theory-text">{renderCodingTheory(ch.content, ch.keywords)}</div>
                    </div>
                  ) : (
                    <div className="dk-theory-body dk-theory-text">연결된 개념 설명이 없습니다.</div>
                  )}
                  <div className="dk-problems-grid">
                    {unit.problems.filter(p => isStarred(`cp-${unit.id}-${p.id}`)).map((p, idx) => {
                      const stateId = `cp-${unit.id}-${p.id}`;
                      return (
                        <div key={stateId} className="dk-quiz-card-wrapper">
                          <ProblemCard problem={p} index={idx} language={unit.language}
                            stateId={stateId} problemStates={problemStates} onStateChange={onStateChange}
                            userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                          {unstarProblem && (
                            <button className="dk-btn-unstar" onClick={() => unstarProblem(stateId)}>★ 오답 해제</button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    );
  }

  if (mode === 'wrong-problems') {
    if (isWrongNotesLocked) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">오답 문제</h1>
            <p className="dk-page-desc">오답 문제 모음</p>
          </div>
          <SubscribeLockOverlay message="오답노트는 구독자만 이용할 수 있습니다." onSubscribeClick={onSubscribeClick} />
        </div>
      );
    }
    const wrongTheory = [];
    quizData.chapters.forEach(ch => {
      ch.questions.forEach(q => {
        const stateId = `tq-${ch.id}-${q.id}`;
        if (isStarred(stateId)) {
          const tIdx = getQuizUnit(ch.id);
          wrongTheory.push({ ch, q, stateId, tIdx });
        }
      });
    });
    const countMap = {};
    wrongTheory.forEach(({ tIdx }) => { if (tIdx !== undefined) countMap[tIdx] = (countMap[tIdx] || 0) + 1; });
    wrongTheory.forEach(item => { item.conceptCount = item.tIdx !== undefined ? (countMap[item.tIdx] || 0) : 0; });
    const theorySorted = [...wrongTheory].sort((a, b) => b.conceptCount - a.conceptCount);

    const wrongCoding = [];
    histCoding.chapters.forEach(ch => {
      const stateId = `hc-${ch.id}-1`;
      if (isStarred(stateId)) {
        wrongCoding.push({ problem: ch.questions[0], stateId, language: ch.language });
      }
    });

    const shuffle = (arr) => {
      const s = [...arr];
      for (let i = s.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [s[i], s[j]] = [s[j], s[i]];
      }
      return s;
    };

    const toggleTheoryRandom = () => {
      if (!isTheoryRandom) setTheoryRandomOrder(shuffle(theorySorted));
      setIsTheoryRandom(!isTheoryRandom);
    };
    const toggleCodingRandom = () => {
      if (!isCodingRandom) setCodingRandomOrder(shuffle(wrongCoding));
      setIsCodingRandom(!isCodingRandom);
    };

    const theoryDisplay = isTheoryRandom
      ? theoryRandomOrder.filter(item => isStarred(item.stateId))
      : theorySorted;
    const codingDisplay = isCodingRandom
      ? codingRandomOrder.filter(item => isStarred(item.stateId))
      : wrongCoding;

    if (wrongTheory.length === 0 && wrongCoding.length === 0) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">오답 문제</h1>
            <p className="dk-page-desc">오답으로 표시된 문제가 없습니다</p>
          </div>
        </div>
      );
    }
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">오답 문제</h1>
          <p className="dk-page-desc">
            이론 {wrongTheory.length} · 코딩 {wrongCoding.length}
          </p>
        </div>

        {wrongTheory.length > 0 && (
          <section id="wrong-problems-theory" className="dk-quiz-inline">
            <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-amber)' }}>
              <span className="dk-cat-dot" style={{ background: 'var(--accent-amber)' }}></span>
              이론 오답
              <span className="dk-unit-count">{wrongTheory.length}</span>
              <button className={`dk-random-btn ${isTheoryRandom ? 'active' : ''}`} onClick={toggleTheoryRandom} style={{ marginLeft: 'auto' }}>
                {isTheoryRandom ? '빈출순' : '랜덤'}
              </button>
            </h4>
            <div className="dk-quiz-grid">
              {theoryDisplay.map((item, idx) => {
                const unitNum = item.tIdx;
                const uName = unitNum ? unitNames[unitNum - 1] : null;
                return (
                  <div key={item.stateId} className="dk-quiz-card-wrapper">
                    {uName && (
                      <span className="dk-cat-badge" style={{ background: 'color-mix(in oklch, var(--accent-blue) 12%, transparent)', color: 'var(--accent-blue)', borderColor: 'color-mix(in oklch, var(--accent-blue) 25%, transparent)' }}>
                        {uName}
                      </span>
                    )}
                    {item.conceptCount > 1 && (
                      <span className="dk-concept-label">
                        <span className="dk-concept-count">{item.conceptCount}</span>
                      </span>
                    )}
                    <QuizCard question={item.q} number={idx + 1}
                      stateId={item.stateId}
                      problemStates={problemStates} onStateChange={onStateChange}
                      userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                    {unstarProblem && (
                      <button className="dk-btn-unstar" onClick={() => unstarProblem(item.stateId)}>★ 오답 해제</button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {wrongCoding.length > 0 && (
          <section id="wrong-problems-coding" className="dk-quiz-inline">
            <h4 className="dk-quiz-inline-title" style={{ color: 'var(--accent-blue)' }}>
              <span className="dk-cat-dot" style={{ background: 'var(--accent-blue)' }}></span>
              코딩 오답
              <span className="dk-unit-count">{wrongCoding.length}</span>
              <button className={`dk-random-btn ${isCodingRandom ? 'active' : ''}`} onClick={toggleCodingRandom} style={{ marginLeft: 'auto' }}>
                {isCodingRandom ? '순서대로' : '랜덤'}
              </button>
            </h4>
            <div className="dk-problems-grid">
              {codingDisplay.map((item, idx) => (
                <div key={item.stateId} className="dk-quiz-card-wrapper">
                  <ProblemCard problem={item.problem} index={idx} language={item.language}
                    stateId={item.stateId} problemStates={problemStates} onStateChange={onStateChange}
                    userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                  {unstarProblem && (
                    <button className="dk-btn-unstar" onClick={() => unstarProblem(item.stateId)}>★ 오답 해제</button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (mode === 'coding-core') {
    if (isWrongNotesLocked) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">코딩핵심</h1>
            <p className="dk-page-desc">같은 유형에서 오답이 쌓이면 핵심 포인트와 대표 문제를 모아 보여줍니다.</p>
          </div>
          <SubscribeLockOverlay message="코딩핵심은 구독자만 이용할 수 있습니다." onSubscribeClick={onSubscribeClick} />
        </div>
      );
    }

    const WRONG_THRESHOLD = 2;
    const typeWrongIds = {};
    Object.entries(HIST_TYPE_MAP).forEach(([chId, typeId]) => {
      const stateId = `hc-${chId}-1`;
      if (isStarred(stateId)) {
        (typeWrongIds[typeId] = typeWrongIds[typeId] || []).push(stateId);
      }
    });

    const qualifying = CODING_CORE_TYPES
      .map(t => ({ ...t, wrongIds: typeWrongIds[t.id] || [] }))
      .filter(t => t.wrongIds.length >= WRONG_THRESHOLD)
      .sort((a, b) => b.wrongIds.length - a.wrongIds.length);

    if (qualifying.length === 0) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">코딩핵심</h1>
            <p className="dk-page-desc">코딩 기출문제를 유형별로 분류해두었어요. 같은 유형에서 오답이 {WRONG_THRESHOLD}개 이상 쌓이면 여기에 핵심 포인트와 대표 문제가 나타납니다.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">코딩핵심</h1>
          <p className="dk-page-desc">자주 틀리는 유형 {qualifying.length}개 — 핵심 포인트를 확인하고 대표 문제로 다시 풀어보세요</p>
        </div>
        {qualifying.map(t => (
          <div key={t.id} id={`coding-core-${t.id}`} className="dk-section">
            <h3 className="dk-section-title">
              {t.label}
              <span className="dk-unit-count">오답 {t.wrongIds.length}</span>
            </h3>
            <p className="cc-desc">{t.desc}</p>
            <ul className="cc-pitfall-list">
              {t.pitfalls.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
            <div className="dk-quiz-card-wrapper">
              <ProblemCard
                problem={t.practice}
                index={0}
                language={t.practice.language}
                stateId={`cc-${t.id}`}
                problemStates={problemStates}
                onStateChange={onStateChange}
                userAnswers={userAnswers}
                saveUserAnswer={saveUserAnswer}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'cheatsheet') {
    // 지난 시험 회차 콘텐츠라 첫 단원(OS 기초)만 미리보기로 남겨두고, 나머지는
    // 다음 시험 2일 전 새 회차 내용으로 갱신될 때까지 구독 여부와 무관하게 숨김
    const visibleSections = EXAM_CHEATSHEET.slice(0, 1);
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">벼락치기 26-02회</h1>
          <p className="dk-page-desc">
            시험 전날 훑어보는 핵심 개념 요약. 10~15분이면 1회독 가능.<br />
            오답 데이터와 무관한 회차별 고정 콘텐츠입니다.<br />
            매회 시험일자 2일전 업데이트될 예정입니다.
          </p>
        </div>
        {visibleSections.map(sec => (
          <section key={sec.id} id={`cheat-${sec.id}`} className="dk-section">
            <h3 className="dk-section-title">{sec.title}</h3>
            <div className="cheat-list">
              {sec.items.map((item, idx) => (
                <div key={idx} className="cheat-item">
                  <span className="cheat-term">{item.term}</span>
                  {item.desc && <div className="cheat-desc">{item.desc}</div>}
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="cheat-update-notice">
          지난 벼락치기 정리는 조회불가합니다.<br />
          다음 시험 2일 전, 새 회차 벼락치기 내용으로 업데이트됩니다
        </div>
      </div>
    );
  }

  // learn mode
  const unitIdx = openSectionIdx ?? 0;
  const unitNum = unitIdx + 1;
  const unit = theoryData.units[unitIdx];
  if (!unit) return null;

  const unitId = unit.id;
  const locked = isTheoryUnitLocked && isTheoryUnitLocked(unitId);

  if (locked) {
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">{unitNames[unitIdx]}</h1>
        </div>
        <SubscribeLockOverlay
          message={`${unitNames[unitIdx]} 단원은 구독자만 이용할 수 있습니다.`}
          note="01 단원 처음 두 소주제를 무료로 체험해보세요."
          onSubscribeClick={onSubscribeClick}
        />
      </div>
    );
  }

  const handlePrintPdf = () => {
    const cleanup = () => {
      document.body.classList.remove('printing-allowed');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    document.body.classList.add('printing-allowed');
    window.print();
  };

  const isUnit13 = unitId === '13';
  const displaySections = isUnit13
    ? unit.sections.filter(sec => (sec.sub_category || 'major') === unit13Tab)
    : unit.sections;

  return (
    <div className={`dk-content-flow${isAdmin ? ' dk-print-area' : ''}`}>
      <div className="dk-page-header">
        <h1 className="dk-page-title">{unitNames[unitIdx]}</h1>
        <p className="dk-page-desc">{getUnitQuizCount(unitNum)}개 기출문제</p>
        {isAdmin && unitId !== '13' && (
          <button className="dk-pdf-btn" onClick={handlePrintPdf}>PDF로 저장 (1~12단원)</button>
        )}
        {isAdmin && unitId === '13' && (
          <button className="dk-pdf-btn" onClick={handlePrintPdf}>PDF로 저장 (공기업전공)</button>
        )}
      </div>
      {isUnit13 && !hideUnit13TabBar && (
        <div className="sub-tabs-line">
          <button className={`sub-tab-line ${unit13Tab === 'major' ? 'active' : ''}`}
            onClick={() => setUnit13Tab('major')}>전공(컴퓨터일반)</button>
          <button className={`sub-tab-line ${unit13Tab === 'ncs' ? 'active' : ''}`}
            onClick={() => setUnit13Tab('ncs')}>NCS모듈형</button>
        </div>
      )}
      {!isSubscribed && <TheoryPreviewInfo />}
      {displaySections.map((sec, si) => {
        const secLocked = isSectionLocked && isSectionLocked(sec.id, si);
        if (secLocked) return null;
        const { category: secCategory, subtitle: secSubtitle } = splitSectionTitle(sec.title);
        const prevCategory = si > 0 ? splitSectionTitle(displaySections[si - 1].title).category : null;
        const showGroupHeading = secCategory && secCategory !== prevCategory;
        return (
        <div key={si} id={`theory-sec-${unitNum}-${sec.id}`}>
          {showGroupHeading && <h2 className="dk-section-group-title">{secCategory}</h2>}
          <div className="dk-section">
            <h3 className="dk-section-title">
              {secSubtitle}
              {getSectionQuizCount(sec.id) > 0 && (() => {
                const cnt = getSectionQuizCount(sec.id);
                const total = getUnitQuizCount(unitNum);
                const ratio = total > 0 ? cnt / total : 0;
                const tier = ratio >= 0.2 ? 'hot' : ratio >= 0.1 ? 'warm' : 'cool';
                return (
                  <span className={`dk-section-quiz-cnt sq-${tier}`}>
                    기출 {cnt}/{total}
                  </span>
                );
              })()}
            </h3>
            <div className="dk-theory-body">
              {sec.contents.map((c, ci) => {
                const allKw = c.keywords || [];
                const allHistKw = c.hist_keywords || [];
                const parts = [];
                if (c.heading) parts.push(
                  <div key={`h-${ci}`} className="dk-subtitle-box">
                    <h4 className="dk-section-subtitle">{renderInline(c.heading, allKw, allHistKw)}</h4>
                    {c.description && <div className="dk-sub-desc">{c.description.split('\n').map((line, li) => <div key={li} className="dk-sub-line">{renderInline(line, allKw, allHistKw)}</div>)}</div>}
                    {c.sub && <div className="dk-sub-line dk-sub-sub">{c.sub}</div>}
                  </div>
                );
                if (c.mnemonic) parts.push(<div key={`m-${ci}`} className="dk-mnemonic"><span className="dk-mnemonic-label">암기법</span><span className="dk-mnemonic-text">{c.mnemonic}</span></div>);
                if (c.body) parts.push(<div key={`b-${ci}`}>{renderContent(c.body, allKw, allHistKw)}</div>);
                return <div key={ci}>{parts}</div>;
              })}
            </div>
            {conceptQuizBySection && conceptQuizBySection[sec.id] && conceptQuizBySection[sec.id].length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div className="dk-inline-quiz-title" style={{ color: 'var(--accent-violet)', fontSize: 14 }}>연습문제 <span className="dk-unit-count">{conceptQuizBySection[sec.id].length}</span></div>
                <div className="dk-quiz-grid">
                  {conceptQuizBySection[sec.id].map((cq, ci) => (
                    <ConceptCard key={cq.id} concept={cq} number={ci + 1}
                      problemStates={problemStates} onStateChange={onStateChange}
                      userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      );
      })}
    </div>
  );
}

export default TheoryContent;
