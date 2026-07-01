import React from 'react';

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
