import React from 'react';

// ── 다중단어정답 ──
// answer 필드가 "다중단어정답: 계산, 기능, 소프트웨어" 형식이면,
// 입력에 그 단어들이 "모두 포함"되어 있으면 정답 처리. 아니면 일반 정답과 동일하게 채점.
const MULTI_ANSWER_PREFIX = /^\s*다중단어정답\s*[:：]/;

export function parseMultiAnswer(answer) {
  if (typeof answer !== 'string' || !MULTI_ANSWER_PREFIX.test(answer)) return null;
  const words = answer.replace(MULTI_ANSWER_PREFIX, '')
    .split(/[,，、\n]+/).map(w => w.trim()).filter(Boolean);
  return words.length ? words : null;
}

// 입력에 words 가 전부 포함되면 true (공백 무시, 대소문자 무시)
export function checkMultiAnswer(userInput, words) {
  const norm = (s) => (s || '').replace(/\s/g, '').toLowerCase();
  const u = norm(userInput);
  return words.length > 0 && words.every(w => u.includes(norm(w)));
}

export function highlightKeywords(text, keywords, keyBase = 'kw', histKeywords = []) {
  const reg = Array.isArray(keywords) ? keywords : [];
  const hist = Array.isArray(histKeywords) ? histKeywords : [];
  const all = [...new Set([...reg, ...hist])].filter(Boolean).sort((a, b) => b.length - a.length);
  if (all.length === 0) return [text];
  const escaped = all.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const histLower = hist.map(k => k.toLowerCase());
  const regLower = reg.map(k => k.toLowerCase());
  // 기출 키워드가 일반 키워드보다 우선 (색+굵게)
  return parts.map((part, i) => {
    const pl = part.toLowerCase();
    if (histLower.includes(pl)) return <span key={`${keyBase}-h${i}`} className="dk-hist-kw">{part}</span>;
    if (regLower.includes(pl)) return <span key={`${keyBase}-${i}`} className="dk-kw">{part}</span>;
    return part;
  });
}
