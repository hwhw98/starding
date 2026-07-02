import React, { useState } from 'react';
import { useData } from '../DataContext';
import { highlightKeywords, parseMultiAnswer, checkMultiAnswer, autoCloseTags } from '../utils/renderHelpers';

function splitLineComment(line, language) {
  const cIdx = line.indexOf('//');
  const hashIdx = language === 'python' ? line.indexOf('#') : -1;
  if (cIdx >= 0 && hashIdx >= 0) return Math.min(cIdx, hashIdx);
  return cIdx >= 0 ? cIdx : hashIdx;
}

function CodeBlock({ codeBody, language, showComments }) {
  const lines = codeBody.split('\n');
  const visibleLines = [];
  lines.forEach((line) => {
    const idx = splitLineComment(line, language);
    if (idx < 0) { visibleLines.push({ code: line, comment: null }); return; }
    const codePart = line.slice(0, idx);
    if (!showComments) {
      if (!codePart.trim()) return;
      visibleLines.push({ code: codePart.replace(/\s+$/, ''), comment: null });
      return;
    }
    visibleLines.push({ code: codePart, comment: line.slice(idx) });
  });
  return (
    <pre>
      {visibleLines.map((l, li) => (
        <React.Fragment key={li}>
          {l.code}{l.comment && <span className="dk-code-comment">{l.comment}</span>}
          {li < visibleLines.length - 1 ? '\n' : ''}
        </React.Fragment>
      ))}
    </pre>
  );
}

export function ProblemCard({ problem, index, stateId, problemStates, onStateChange, userAnswers, saveUserAnswer, language }) {
  const [userAnswer, setUserAnswer] = useState((userAnswers && userAnswers[stateId]) || '');
  const [isCorrect, setIsCorrect] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const multiWords = parseMultiAnswer(problem.answer);

  const handleCheck = () => {
    if (isCorrect !== null) { setIsCorrect(null); return; }
    if (multiWords) {
      const correct = checkMultiAnswer(userAnswer, multiWords);
      setIsCorrect(correct);
      onStateChange(stateId, correct ? 'correct' : 'wrong');
      return;
    }
    let ua = userAnswer.trim();
    let ans = problem.answer.trim();
    if (!ans.includes('\n')) {
      ua = ua.replace(/[\r\n]+/g, ' ');
    }
    ua = ua.replace(/[ \t]+/g, ' ').trim();
    ans = ans.replace(/[ \t]+/g, ' ').trim();
    let correct;
    if (ans.includes('\n')) {
      const uaLines = ua.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
      const ansLines = ans.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
      correct = uaLines.length === ansLines.length && uaLines.every((l, i) => l === ansLines[i]);
    } else {
      correct = ua === ans;
    }
    setIsCorrect(correct);
    onStateChange(stateId, correct ? 'correct' : 'wrong');
  };

  const currentState = problemStates[stateId] || 'none';
  const hasExplanation = problem.explanation && problem.explanation.trim() !== '--';

  const questionText = problem.question || '';
  const codeText = problem.code || '';
  // 기출: question에서 지시문(~쓰시오/~오.)과 코드 분리
  let instruction = '';
  let codeBody = codeText;
  if (!codeText && questionText) {
    const lines = questionText.split('\n');
    const codeStartIdx = lines.findIndex(l => /^#|^import |^public |^class |^abstract |^int |^void |^char |^float |^double |^long |^def |^from |^struct |^static |^\{|^package /.test(l.trim()));
    if (codeStartIdx > 0) {
      instruction = lines.slice(0, codeStartIdx).join(' ').trim();
      codeBody = lines.slice(codeStartIdx).join('\n');
    } else {
      const instrMatch = questionText.match(/^(.+?[시오]\.|.+?[시오]\s)/s);
      if (instrMatch) {
        instruction = instrMatch[1].trim();
        codeBody = questionText.slice(instrMatch[0].length).trim();
      } else {
        codeBody = questionText;
      }
    }
  }

  return (
    <div id={`problem-${stateId}`} className={`dk-problem-card ${isCorrect === true ? 'dk-solved' : ''}`}>
      <div className="dk-problem-header">
        <span className="dk-problem-num">Q{index + 1}</span>
        {problem.level && <span className="dk-problem-level">{problem.level}</span>}
      </div>
      {instruction && <p className="dk-problem-instruction">{instruction}</p>}

      {problem.image && (
        <img src={problem.image} alt="" className="dk-problem-img" />
      )}

      <div className="dk-code-box"><CodeBlock codeBody={codeBody} language={language} showComments={showExplanation} /></div>

      {currentState !== 'none' && (
        <div className="dk-state-row">
          {currentState === 'wrong' && <span className="dk-badge dk-badge-fail">오답</span>}
          {currentState === 'correct' && <span className="dk-badge dk-badge-ok">정답</span>}
          {currentState === 'triangle' && <span className="dk-badge dk-badge-tri">애매</span>}
        </div>
      )}

      {showAnswer && (
        <div className="dk-answer-reveal">
          <div className="dk-answer-label">정답</div>
          <div className="dk-answer-text">
            {multiWords ? `포함 단어(모두 포함 시 정답): ${multiWords.join(', ')}` : problem.answer.trim()}
          </div>
        </div>
      )}
      {showExplanation && hasExplanation && (
        <div className="dk-explanation-box">
          <span className="dk-explanation-label">해설</span>
          <div className="dk-explanation-content">{renderCodingTheory(problem.explanation, [])}</div>
        </div>
      )}

      <div className="dk-answer-row">
        <textarea
          className={`dk-answer-input ${isCorrect === true ? 'dk-input-ok' : ''} ${isCorrect === false ? 'dk-input-fail' : ''}`}
          placeholder="출력 결과를 입력하세요"
          value={userAnswer}
          onChange={(e) => { setUserAnswer(e.target.value); if (saveUserAnswer) saveUserAnswer(stateId, e.target.value); if (isCorrect !== null) setIsCorrect(null); }}
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const { selectionStart, selectionEnd } = e.target;
              const val = userAnswer.slice(0, selectionStart) + '    ' + userAnswer.slice(selectionEnd);
              setUserAnswer(val);
              if (saveUserAnswer) saveUserAnswer(stateId, val);
              requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = selectionStart + 4; });
            }
          }}
          rows={1}
        />
        <button className="dk-btn-show-answer" onClick={() => setShowAnswer(!showAnswer)}>
          {showAnswer ? '숨기기' : '정답'}
        </button>
        {problem.explanation && (
          <button className="dk-btn-explanation" onClick={() => setShowExplanation(!showExplanation)}>
            {showExplanation ? '숨기기' : '해설'}
          </button>
        )}
        <button className="dk-btn-check" onClick={handleCheck}>확인</button>
      </div>

      {isCorrect === true && <div className="dk-result dk-result-ok">정답입니다!</div>}
      {isCorrect === false && <div className="dk-result dk-result-fail">오답!</div>}
    </div>
  );
}

/* eslint-disable no-unused-vars */
function renderTheoryContent(content, keywords) {
  const langColors = { 'C': '#f97316', 'C++': '#a78bfa', 'C/C++': '#f97316', 'C/C++/Java': '#94a3b8', 'Java': '#3b82f6', 'Python': '#10b981' };
  const langBlockRegex = /^\[([^\]]*(?:C\+\+|C|Java|Python)[^\]]*)\]\s*$/;
  const langLineRegex = /^(?:\d+\.\s*)?(C\+\+|C|Java|Python)\s*[：:]\s*(.*)/;

  const renderWithExample = (text) => {
    const exMatch = text.match(/^(.*?)\s*(예[:\s]|ex[.\s:]|Ex[.\s:])(.*)/i);
    if (exMatch) {
      return <>{highlightKeywords(exMatch[1], keywords)}<span className="dk-example">예: {exMatch[3].replace(/^[\s:]+/, '')}</span></>;
    }
    return highlightKeywords(text, keywords);
  };

  const isSubtitleLine = (l) => l.startsWith('## ') || l.startsWith('### ') || (l.startsWith('**') && l.endsWith('**'));
  const isPlainLine = (l) => l && !l.startsWith('-') && !l.startsWith('  -') && !l.startsWith('|') && !l.startsWith('```') && !l.startsWith('---') && !l.startsWith('암기법') && !/^\d+\.\s/.test(l) && !l.trimStart().startsWith('→') && !isSubtitleLine(l) && !l.match(langBlockRegex) && !l.match(langLineRegex);
  const hasParens = (l) => /[([（]/.test(l);
  const isKoreanOnly = (l) => /^[가-힣\s·]+$/.test(l.trim());

  const renderLine = (t, idx) => {
    if (!t) return null;
    if (t.startsWith('암기법:') || t.startsWith('암기법 :'))
      return <div key={idx} className="dk-mnemonic"><span className="dk-mnemonic-label">암기법</span><span className="dk-mnemonic-text">{t.replace(/^암기법\s*:\s*/, '')}</span></div>;
    if (t.trimStart().startsWith('→'))
      return <div key={idx} className="dk-list-item dk-indent"><span className="dk-dash">-</span><span>{renderWithExample(t.replace(/^\s*→\s*/, ''))}</span></div>;
    if (t.startsWith('- '))
      return <div key={idx} className="dk-list-item"><span className="dk-dash">-</span><span>{renderWithExample(t.replace(/^-\s/, ''))}</span></div>;
    if (/^\d+\.\s/.test(t)) {
      const num = t.match(/^(\d+)\./)[1];
      return <div key={idx} className="dk-numbered-item"><span className="dk-num-circle">{num}.</span><span>{renderWithExample(t.replace(/^\d+\.\s*/, ''))}</span></div>;
    }
    return <p key={idx} className="dk-text-line">{renderWithExample(t)}</p>;
  };

  const lines = content.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const t = lines[i].trim();

    if (!t) {
      const next = lines.slice(i + 1).find(l => l.trim());
      const prev = i > 0 ? lines.slice(0, i).reverse().find(l => l.trim()) : '';
      i++; continue;
    }

    // [C/C++/Java] or [Python] block
    const blockMatch = t.match(langBlockRegex);
    if (blockMatch) {
      const lang = blockMatch[1];
      const color = langColors[lang] || langColors[lang.split('/')[0]] || '#94a3b8';
      const blockLines = [];
      i++;
      while (i < lines.length) {
        const next = lines[i].trim();
        if (next.match(langBlockRegex) || (next.startsWith('## ') || next.startsWith('### '))) break;
        if (next === '' && i + 1 < lines.length && lines[i + 1].trim().match(langBlockRegex)) break;
        if (next === '' && i + 1 < lines.length && lines[i + 1].trim() === '' ) { i++; break; }
        blockLines.push(next);
        i++;
      }
      elements.push(
        <div key={`lb-${i}`} className="dk-lang-block" style={{ borderLeftColor: color }}>
          <span className="dk-lang-tag" style={{ color }}>{lang}</span>
          <div className="dk-lang-content">
            {blockLines.map((bl, bi) => {
              if (bl.startsWith('- '))
                return <div key={bi} className="dk-list-item"><span className="dk-dash">-</span><span>{renderWithExample(bl.replace(/^-\s/, ''))}</span></div>;
              return <div key={bi}>{renderWithExample(bl)}</div>;
            })}
          </div>
        </div>
      );
      continue;
    }

    // N. C : ... inline lang block
    const langMatch = t.match(langLineRegex);
    if (langMatch) {
      const lang = langMatch[1];
      const color = langColors[lang] || '#94a3b8';
      const firstContent = langMatch[2];
      const blockLines = firstContent ? [firstContent] : [];
      i++;
      while (i < lines.length) {
        const next = lines[i].trim();
        if (next === '') break;
        if (next.match(langLineRegex) || next.match(langBlockRegex)) break;
        if (next.startsWith('## ') || next.startsWith('### ')) break;
        blockLines.push(next);
        i++;
      }
      elements.push(
        <div key={`ll-${i}`} className="dk-lang-block" style={{ borderLeftColor: color }}>
          <span className="dk-lang-tag" style={{ color }}>{lang}</span>
          <div className="dk-lang-content">
            {blockLines.map((bl, bi) => {
              if (bl.startsWith('- '))
                return <div key={bi} className="dk-list-item"><span className="dk-dash">-</span><span>{renderWithExample(bl.replace(/^-\s/, ''))}</span></div>;
              return <div key={bi}>{renderWithExample(bl)}</div>;
            })}
          </div>
        </div>
      );
      continue;
    }

    if (isSubtitleLine(t)) {
      const title = t.replace(/^#+\s*/, '').replace(/\*\*/g, '');
      const descLines = [];
      let ni = i + 1;
      while (ni < lines.length && !lines[ni].trim()) ni++;
      const isListStart = (l) => l && (l.startsWith('-') || l.startsWith('→') || /^\d+\.\s/.test(l));
      if (ni < lines.length && isPlainLine(lines[ni].trim())) {
        const nextLine = lines[ni].trim();
        let afterNi = ni + 1;
        while (afterNi < lines.length && !lines[afterNi].trim()) afterNi++;
        const lineAfter = afterNi < lines.length ? lines[afterNi].trim() : '';
        const nextIsListOrContent = isListStart(lineAfter);
        if (hasParens(title) && isKoreanOnly(nextLine)) {
          descLines.push(nextLine);
          if (afterNi < lines.length && isPlainLine(lines[afterNi].trim()) && !isListStart(lines[afterNi].trim())) {
            descLines.push(lines[afterNi].trim());
            i = afterNi + 1;
          } else { i = ni + 1; }
        } else if (!nextIsListOrContent) {
          descLines.push(nextLine);
          i = ni + 1;
        } else { i++; }
      } else { i++; }
      elements.push(
        <h4 key={`st-${i}`} className="dk-section-subtitle">
          {title}
          {descLines.length > 0 && (
            <div className="dk-sub-desc">
              {descLines.map((d, di) => <div key={di} className="dk-sub-line">{highlightKeywords(d, keywords)}</div>)}
            </div>
          )}
        </h4>
      );
      continue;
    }

    elements.push(renderLine(t, i));
    i++;
  }

  return elements;
}
/* eslint-enable no-unused-vars */

function CodingContent({ mode, problemStates, onStateChange, userAnswers, saveUserAnswer, activeUnitIds, showCommonOnly, isCodingUnitLocked, isSubscribed, codingAccess = isSubscribed }) {
  const { codingData, codingTheory, histCoding } = useData();

  if (mode === 'wrong') {
    const wrongUnits = codingData.units.filter(unit =>
      unit.problems.some(p => problemStates[`cp-${unit.id}-${p.id}`] === 'wrong')
    );
    const wrongHist = histCoding.chapters.filter(ch =>
      problemStates[`hc-${ch.id}-1`] === 'wrong'
    );

    if (wrongUnits.length === 0 && wrongHist.length === 0) {
      return (
        <div className="dk-content-flow">
          <div className="dk-page-header">
            <h1 className="dk-page-title">코딩 오답</h1>
            <p className="dk-page-desc">오답으로 표시된 문제가 없습니다</p>
          </div>
        </div>
      );
    }

    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">코딩 오답</h1>
          <p className="dk-page-desc">틀린 문제만 모아서 다시 풀어보세요</p>
        </div>
        {wrongUnits.map(unit => {
          const wrongPs = unit.problems.filter(p => problemStates[`cp-${unit.id}-${p.id}`] === 'wrong');
          return (
            <section key={unit.id} className="dk-section">
              <h3 className="dk-section-title">
                {unit.title}
                <span className="dk-unit-count">{wrongPs.length}문제</span>
              </h3>
              <div className="dk-problems-grid">
                {wrongPs.map((problem, idx) => (
                  <ProblemCard key={`${unit.id}-${problem.id}`} problem={problem} index={idx} language={unit.language}
                    stateId={`cp-${unit.id}-${problem.id}`} problemStates={problemStates} onStateChange={onStateChange}
                          userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                ))}
              </div>
            </section>
          );
        })}
        {wrongHist.length > 0 && (
          <section className="dk-section">
            <h3 className="dk-section-title">
              기출 오답
              <span className="dk-unit-count">{wrongHist.length}문제</span>
            </h3>
            <div className="dk-problems-grid">
              {wrongHist.map((hCh, idx) => (
                <ProblemCard key={hCh.id} problem={hCh.questions[0]} index={idx} language={hCh.language}
                  stateId={`hc-${hCh.id}-1`} problemStates={problemStates} onStateChange={onStateChange}
                          userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (mode === 'hist') {
    const langLabels = { c: 'C', java: 'Java', python: 'Python' };
    const langOrder = ['c', 'java', 'python'];
    const histCounter = { _n: 0 };

    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">코딩 기출문제</h1>
          <p className="dk-page-desc">실제 시험에 출제된 코딩 문제 ({histCoding.chapters.length}문제)</p>
        </div>
        {langOrder.map(lang => {
          const chapters = histCoding.chapters.filter(ch => (ch.language || 'c') === lang);
          const visible = isSubscribed ? chapters : chapters.slice(0, 2);
          if (visible.length === 0) return null;
          return (
            <section key={lang} id={`hist-lang-${lang}`} className="dk-section">
              <h3 className="dk-section-title">
                {langLabels[lang]}
                <span className="dk-unit-count">{visible.length}문제</span>
              </h3>
              <div className="dk-problems-grid">
                {visible.map((ch) => (
                  <ProblemCard key={ch.id} problem={ch.questions[0]} index={histCounter._n++} language={lang}
                    stateId={`hc-${ch.id}-1`} problemStates={problemStates} onStateChange={onStateChange}
                    userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                ))}
              </div>
            </section>
          );
        })}
        {!isSubscribed && (
          <div className="dk-locked-inline" style={{ marginTop: 12 }}>무료: 언어당 2문제 제공</div>
        )}
      </div>
    );
  }

  const activeLang = activeUnitIds
    ? (codingData.units.find(u => activeUnitIds.includes(u.id))?.language || 'c')
    : null;
  const langTheoryChapters = activeLang
    ? codingTheory.chapters.filter(ch => ch.language === activeLang)
    : [];
  const commonTheoryChapters = codingTheory.chapters.filter(ch => ch.language === 'common' && !ch.title.includes('개요'));

  if (showCommonOnly) {
    const visibleCommon = codingAccess ? commonTheoryChapters : commonTheoryChapters.slice(0, 1);
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">공통 이론</h1>
          <p className="dk-page-desc">프로그래밍 언어 공통 개념</p>
        </div>
        {visibleCommon.map(ch => (
          <section key={ch.id} id={`common-theory-${ch.id}`} className="dk-section dk-theory-section">
            <h3 className="dk-section-title">{ch.title.replace(/^\(\d+\)\s*/, '')}</h3>
            <div className="dk-theory-body">
              <div className="dk-theory-text">{renderCodingTheory(ch.content, ch.keywords)}</div>
            </div>
          </section>
        ))}
        {!codingAccess && commonTheoryChapters.length > 1 && (
          <div className="dk-locked-inline">구독하면 나머지 {commonTheoryChapters.length - 1}개 공통 이론을 볼 수 있습니다</div>
        )}
      </div>
    );
  }

  if (!codingAccess && (activeLang === 'java' || activeLang === 'python')) {
    const langLabel = activeLang === 'java' ? 'Java' : 'Python';
    return (
      <div className="dk-content-flow">
        <div className="dk-page-header">
          <h1 className="dk-page-title">{langLabel}</h1>
          <p className="dk-page-desc">{langLabel} 개념 및 문제</p>
        </div>
        <div className="dk-locked-inline">구독하면 {langLabel} 콘텐츠를 이용할 수 있습니다</div>
      </div>
    );
  }

  // 이론 제목 → 퀴즈 유닛 매칭 (언어 접두사 제거 후 비교)
  function findMatchingUnit(theoryTitle, units) {
    const clean = t => t.replace(/^(C |Java |Python )/, '').trim().toLowerCase();
    const theoryClean = clean(theoryTitle);
    return units.find(u => clean(u.title) === theoryClean);
  }

  const units = activeUnitIds ? codingData.units.filter(u => activeUnitIds.includes(u.id)) : codingData.units;
  const matchedUnitIds = new Set();
  const langCounter = { _n: 0 };

  return (
    <div className="dk-content-flow">
      <div className="dk-page-header">
        <h1 className="dk-page-title">개념</h1>
        <p className="dk-page-desc">C · Java · Python 기초부터 심화까지</p>
      </div>

      {langTheoryChapters.slice(0, codingAccess ? undefined : 1).map(ch => {
        const matchedUnit = findMatchingUnit(ch.title, units);
        if (matchedUnit) matchedUnitIds.add(matchedUnit.id);
        const locked = matchedUnit && isCodingUnitLocked && isCodingUnitLocked(matchedUnit.id);
        const shortTitle = ch.title.replace(/^(C |Java |Python )/, '');
        const visibleProblems = matchedUnit
          ? (!codingAccess ? matchedUnit.problems.slice(0, 1) : matchedUnit.problems)
          : [];

        return (
          <section key={ch.id} id={matchedUnit ? `coding-${matchedUnit.id}` : `theory-${ch.id}`} className="dk-section">
            <h3 className="dk-section-title">
              {shortTitle}
              {locked && <span className="dk-unit-count">🔒</span>}
              {!locked && matchedUnit && <span className="dk-unit-count">{matchedUnit.problems.length}문제</span>}
            </h3>

            <div className="dk-theory-body">
              {renderCodingTheory(ch.content, ch.keywords)}
            </div>

            {locked && <div className="dk-locked-inline">구독 전용 콘텐츠입니다</div>}

            {!locked && matchedUnit && (
              <>
                <div className="dk-problems-grid">
                  {visibleProblems.map((problem) => {
                    const idx = langCounter._n++;
                    return (
                      <ProblemCard key={`${matchedUnit.id}-${problem.id}`} problem={problem} index={idx} language={matchedUnit.language}
                        stateId={`cp-${matchedUnit.id}-${problem.id}`} problemStates={problemStates} onStateChange={onStateChange}
                        userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                    );
                  })}
                </div>
                {!codingAccess && matchedUnit.problems.length > 1 && (
                  <div className="dk-locked-inline">구독하면 나머지 {matchedUnit.problems.length - 1}문제를 풀 수 있습니다</div>
                )}
              </>
            )}
          </section>
        );
      })}
      {!codingAccess && langTheoryChapters.length > 1 && (
        <div className="dk-locked-inline">구독하면 나머지 {langTheoryChapters.length - 1}개 단원을 볼 수 있습니다</div>
      )}

      {units.filter(u => !matchedUnitIds.has(u.id)).map(unit => {
        const locked = isCodingUnitLocked && isCodingUnitLocked(unit.id);
        if (locked) return null;
        return (
          <section key={unit.id} id={`coding-${unit.id}`} className="dk-section">
            <h3 className="dk-section-title">
              {unit.title}
              <span className="dk-unit-count">{unit.problems.length}문제</span>
            </h3>
            <div className="dk-problems-grid">
              {unit.problems.map((problem) => {
                const idx = langCounter._n++;
                return (
                  <ProblemCard key={`${unit.id}-${problem.id}`} problem={problem} index={idx} language={unit.language}
                    stateId={`cp-${unit.id}-${problem.id}`} problemStates={problemStates} onStateChange={onStateChange}
                    userAnswers={userAnswers} saveUserAnswer={saveUserAnswer} />
                );
              })}
            </div>
          </section>
        );
      })}

    </div>
  );
}

function renderCodingTheory(content, keywords, histKeywords = []) {
  if (!content) return null;
  const kws = Array.isArray(keywords) ? keywords : [];
  const histKws = Array.isArray(histKeywords) ? histKeywords : [];
  const renderText = (text) => {
    if (typeof text !== 'string') return text;
    const parts = autoCloseTags(text).split(/(<small>[\s\S]*?<\/small>|<big>[\s\S]*?<\/big>|<label>[\s\S]*?<\/label>|<sub>[\s\S]*?<\/sub>|<lll>[\s\S]*?<\/lll>)/g);
    // 태그 내부는 재귀 렌더 → <label><small>..</small></label> 처럼 중첩돼도 풀리지 않음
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
      if (/\/\d+\.(?!\d)/.test(part)) {
        const numParts = part.split(/(\/\d+\.)(?!\d)\s?/g);
        if (numParts.length > 2) {
          return <React.Fragment key={i}>{numParts.map((np, ni) =>
            /^\/\d+\.$/.test(np) ? <span key={ni} className="dk-num-circle">{np.replace(/^\//, '')} </span> : <React.Fragment key={ni}>{highlightKeywords(np, kws, `${i}-${ni}`, histKws)}</React.Fragment>
          )}</React.Fragment>;
        }
      }
      return <React.Fragment key={i}>{highlightKeywords(part, kws, `t${i}`, histKws)}</React.Fragment>;
    });
  };

  const lines = content.split('\n');
  const elements = [];
  let i = 0;
  while (i < lines.length) {
    let t = lines[i].trim();
    if (!t) { i++; continue; }
    // /tt → <tab>: 한 단계(2칸) 안으로 들여쓰기
    let indentDepth = 0;
    while (t.startsWith('<tab>')) { indentDepth++; t = t.slice(5).trimStart(); }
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
    let el;
    if (/^##\s/.test(t)) {
      el = <h4 key={i} className="dk-section-subtitle">{t.replace(/^##\s*/, '')}</h4>;
    } else if (/^\/\d+\.\s/.test(t)) {
      const match = t.match(/^\/(\d+\.)\s*(.*)/);
      el = <div key={i} className="dk-numbered-item"><span className="dk-num-circle">{match[1]}</span><span>{renderText(match[2])}</span></div>;
    } else if (t.startsWith('· ')) {
      el = <div key={i} className="dk-list-item" style={{ paddingLeft: 12 }}><span className="dk-dash">·</span><span>{renderText(t.slice(2))}</span></div>;
    } else if (t.startsWith('- ')) {
      el = <div key={i} className="dk-list-item"><span className="dk-dash">-</span><span>{renderText(t.slice(2))}</span></div>;
    } else if (/^→\s/.test(t)) {
      el = <div key={i} className="dk-list-item dk-indent"><span className="dk-dash">-</span><span>{renderText(t.slice(1).trim())}</span></div>;
    } else if (t.startsWith('<label>') && t.endsWith('</label>')) {
      el = <p key={i} className="dk-content-label">{renderText(t.slice(7, -8))}</p>;
    } else {
      el = <p key={i} className="dk-text-line">{renderText(t)}</p>;
    }
    if (indentDepth > 0) el = React.cloneElement(el, { style: { ...(el.props.style || {}), marginLeft: indentDepth * 18 } });
    elements.push(el);
    i++;
  }
  return <div>{elements}</div>;
}

export default CodingContent;
