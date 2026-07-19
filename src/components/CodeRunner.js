import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabaseClient';

const LANGUAGES = [
  { label: 'C', value: 'c', template: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}' },
  { label: 'Java', value: 'java', template: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}' },
  { label: 'Python', value: 'python', template: 'print("Hello, World!")' },
];

// 무료 사용자는 C만 실행 가능, 하루 30회
const FREE_LANG = 'c';
const FREE_DAILY_LIMIT = 30;

const API_URL = process.env.REACT_APP_RUNNER_URL || 'http://localhost:8000/run';

function getRunKey(lang, userId) {
  const today = new Date().toISOString().slice(0, 10);
  return `cr_run_${userId || 'anon'}_${lang}_${today}`;
}

function getRunCount(lang, userId) {
  return parseInt(localStorage.getItem(getRunKey(lang, userId)) || '0', 10);
}

function incrementRunCount(lang, userId) {
  const next = getRunCount(lang, userId) + 1;
  localStorage.setItem(getRunKey(lang, userId), String(next));
  return next;
}

export default function CodeRunner({ isSubscribed, userId, onSubscribeClick }) {
  const [lang, setLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].template);
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [runCount, setRunCount] = useState(() => getRunCount(LANGUAGES[0].value, userId));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRunCount(getRunCount(lang.value, userId));
  }, [lang, userId]);

  const isLangLocked = (val) => !isSubscribed && val !== FREE_LANG;
  const langLocked = isLangLocked(lang.value);
  const limitReached = !isSubscribed && !langLocked && runCount >= FREE_DAILY_LIMIT;

  const handleLangChange = (val) => {
    const l = LANGUAGES.find(l => l.value === val);
    if (l) { setLang(l); setCode(l.template); setOutput(''); }
  };

  const run = async () => {
    if (limitReached || langLocked) return;
    setRunning(true);
    setOutput('실행 중...');
    try {
      // 언어 잠금·일일 실행 횟수의 실제 판정은 서버(starding-backend)가 하므로,
      // 로그인 세션 토큰을 실어 보낸다 (없으면 서버가 401로 거부).
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ language: lang.value, code, stdin: '' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOutput(data.detail || '실행할 수 없습니다.');
        return;
      }
      const out = (data.stdout || '') + (data.stderr || '');
      setOutput(out || '(출력 없음)');
      if (!isSubscribed) {
        setRunCount(incrementRunCount(lang.value, userId));
      }
    } catch {
      setOutput('서버 연결 실패');
    } finally {
      setRunning(false);
    }
  };

  const remaining = isSubscribed ? null : Math.max(0, FREE_DAILY_LIMIT - runCount);

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard API unavailable; ignore
    }
  };

  return (
    <div className="code-runner">
      <div className="cr-header">
        <div className="cr-tabs">
          {LANGUAGES.map(l => (
            <button key={l.value}
              className={`cr-tab ${lang.value === l.value ? 'active' : ''} ${isLangLocked(l.value) ? 'locked' : ''}`}
              onClick={() => { if (running) return; handleLangChange(l.value); }}
            >{l.label}{isLangLocked(l.value) ? ' 🔒' : ''}</button>
          ))}
        </div>
        <button className="cr-run-btn" onClick={run} disabled={running || limitReached || langLocked}>
          {langLocked ? '구독 필요' : limitReached ? '오늘 실행 완료' : running ? <span className="cr-spinner" /> : '▶ 실행'}
        </button>
      </div>

      {!isSubscribed && !langLocked && (
        <div className="cr-limit-bar">
          오늘 남은 실행: {remaining}/{FREE_DAILY_LIMIT}
          {remaining === 0 && ' · 구독하면 무제한 실행'}
        </div>
      )}

      <div className="cr-editor-wrap">
        <textarea
          className={`cr-editor ${langLocked ? 'cr-editor-blurred' : ''}`}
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
          readOnly={limitReached || langLocked}
        />
        {langLocked && (
          <div className="cr-lang-lock-overlay">
            <div className="cr-lang-lock-icon">🔒</div>
            <p>{lang.label} 코드 실행은 구독자 전용입니다</p>
            <button className="cr-lang-lock-btn" onClick={() => onSubscribeClick && onSubscribeClick()}>구독 안내 보기</button>
          </div>
        )}
      </div>

      {output && (
        <div className="cr-output-wrap">
          <button className="cr-copy-btn" onClick={copyOutput} title="결과 복사">
            {copied ? '복사됨' : (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
              </svg>
            )}
          </button>
          <pre className="cr-output">{output}</pre>
        </div>
      )}
    </div>
  );
}
