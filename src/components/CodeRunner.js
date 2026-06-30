import React, { useState, useEffect } from 'react';

const LANGUAGES = [
  { label: 'C', value: 'c', template: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}' },
  { label: 'Java', value: 'java', template: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}' },
  { label: 'Python', value: 'python', template: 'print("Hello, World!")' },
];

const API_URL = process.env.REACT_APP_RUNNER_URL || 'http://localhost:8000/run';

function getRunKey(lang, userId) {
  const today = new Date().toISOString().slice(0, 10);
  return `cr_run_${userId || 'anon'}_${lang}_${today}`;
}

function hasUsedToday(lang, userId) {
  return localStorage.getItem(getRunKey(lang, userId)) === '1';
}

function markUsedToday(lang, userId) {
  localStorage.setItem(getRunKey(lang, userId), '1');
}

export default function CodeRunner({ isSubscribed, userId }) {
  const [lang, setLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].template);
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [usedLangs, setUsedLangs] = useState(() =>
    LANGUAGES.reduce((acc, l) => ({ ...acc, [l.value]: hasUsedToday(l.value, userId) }), {})
  );

  useEffect(() => {
    setUsedLangs(LANGUAGES.reduce((acc, l) => ({ ...acc, [l.value]: hasUsedToday(l.value, userId) }), {}));
  }, [userId]);

  const limitReached = !isSubscribed && usedLangs[lang.value];

  const handleLangChange = (val) => {
    const l = LANGUAGES.find(l => l.value === val);
    if (l) { setLang(l); setCode(l.template); setOutput(''); }
  };

  const run = async () => {
    if (limitReached) return;
    setRunning(true);
    setOutput('실행 중...');
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang.value, code, stdin: '' }),
      });
      const data = await res.json();
      const out = (data.stdout || '') + (data.stderr || '');
      setOutput(out || '(출력 없음)');
      if (!isSubscribed) {
        markUsedToday(lang.value, userId);
        setUsedLangs(prev => ({ ...prev, [lang.value]: true }));
      }
    } catch {
      setOutput('서버 연결 실패');
    }
    setRunning(false);
  };

  const remaining = isSubscribed
    ? null
    : LANGUAGES.filter(l => !usedLangs[l.value]).length;

  return (
    <div className="code-runner">
      <div className="cr-header">
        <div className="cr-tabs">
          {LANGUAGES.map(l => (
            <button key={l.value}
              className={`cr-tab ${lang.value === l.value ? 'active' : ''} ${!isSubscribed && usedLangs[l.value] ? 'used' : ''}`}
              onClick={() => { if (running || (!isSubscribed && usedLangs[l.value])) return; handleLangChange(l.value); }}
              disabled={running || (!isSubscribed && usedLangs[l.value])}
            >{l.label}</button>
          ))}
        </div>
        <button className="cr-run-btn" onClick={run} disabled={running || limitReached}>
          {limitReached ? '사용완료' : running ? '⏳' : '▶ 실행'}
        </button>
      </div>

      {!isSubscribed && (
        <div className="cr-limit-bar">
          오늘 남은 실행: {remaining}/3 (언어당 1회)
          {remaining === 0 && ' · 구독하면 무제한 실행'}
        </div>
      )}

      <textarea
        className="cr-editor"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            const { selectionStart, selectionEnd } = e.target;
            const val = code.slice(0, selectionStart) + '    ' + code.slice(selectionEnd);
            setCode(val);
            requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = selectionStart + 4; });
          }
        }}
        spellCheck={false}
        rows={12}
        readOnly={limitReached}
      />

      {output && (
        <pre className="cr-output">{output}</pre>
      )}
    </div>
  );
}
