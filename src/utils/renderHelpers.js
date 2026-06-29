import React from 'react';

export function highlightKeywords(text, keywords, keyBase = 'kw') {
  if (!keywords || keywords.length === 0) return [text];
  const sorted = [...keywords].sort((a, b) => b.length - a.length);
  const escaped = sorted.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const kwLower = sorted.map(k => k.toLowerCase());
  return parts.map((part, i) =>
    kwLower.includes(part.toLowerCase())
      ? <span key={`${keyBase}-${i}`} className="dk-kw">{part}</span>
      : part
  );
}
