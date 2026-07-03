import React, { useMemo, useState, useRef, useEffect } from 'react';
import { stripTags, buildSnippet } from '../utils/renderHelpers';

const MAX_RESULTS = 30;

export default function ContentSearch({ theoryData, unitNames, codingTheory, codingData, onNavigate, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const results = useMemo(() => {
    const q = query.trim();
    if (q.length < 1) return [];
    const qLower = q.toLowerCase();
    const hits = [];

    (theoryData?.units || []).forEach((unit, unitIdx) => {
      (unit.sections || []).forEach(sec => {
        (sec.contents || []).forEach(c => {
          const heading = stripTags(c.heading || '');
          const desc = stripTags(c.description || '');
          const sub = stripTags(c.sub || '');
          const body = stripTags(c.body || '');
          const kws = [...(c.keywords || []), ...(c.hist_keywords || [])].join(' ');
          const haystack = [heading, desc, sub, body, kws].join(' ');
          if (!haystack.toLowerCase().includes(qLower)) return;
          const snippetSource = [heading, desc, body].find(s => s.toLowerCase().includes(qLower)) || haystack;
          hits.push({
            key: `theory-${c.id}`,
            group: '이론',
            path: `${unitNames?.[unitIdx] || unit.title} · ${sec.title}${heading ? ' · ' + heading : ''}`,
            snippet: buildSnippet(snippetSource, q),
            target: { type: 'theory', unitIdx, unitNum: unitIdx + 1, sectionId: sec.id },
          });
        });
      });
    });

    (codingTheory?.chapters || []).forEach(ch => {
      const title = stripTags(ch.title || '');
      const content = stripTags(ch.content || '');
      const kws = [...(ch.keywords || [])].join(' ');
      const haystack = [title, content, kws].join(' ');
      if (!haystack.toLowerCase().includes(qLower)) return;
      const snippetSource = [title, content].find(s => s.toLowerCase().includes(qLower)) || haystack;
      hits.push({
        key: `coding-${ch.id}`,
        group: '코딩이론',
        path: title,
        snippet: buildSnippet(snippetSource, q),
        target: { type: 'coding', chapterId: ch.id, language: ch.language },
      });
    });

    return hits.slice(0, MAX_RESULTS);
  }, [query, theoryData, unitNames, codingTheory]);

  return (
    <div className="content-search-overlay" onClick={onClose}>
      <div className="content-search-panel" onClick={e => e.stopPropagation()}>
        <div className="content-search-input-row">
          <span className="content-search-icon">
            <svg viewBox="0 -960 960 960" width="17" height="17" fill="currentColor"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z"/></svg>
          </span>
          <input
            ref={inputRef}
            className="content-search-input"
            placeholder="이론·코딩이론 내용 검색..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
          />
          <button className="content-search-close" onClick={onClose} aria-label="닫기">✕</button>
        </div>
        <div className="content-search-results">
          {query.trim() && results.length === 0 && (
            <div className="content-search-empty">검색 결과가 없습니다</div>
          )}
          {results.map(r => (
            <button key={r.key} className="content-search-result" onClick={() => onNavigate(r.target)}>
              <div className="content-search-result-path">
                <span className={`content-search-badge ${r.group === '이론' ? 'badge-theory' : 'badge-coding'}`}>{r.group}</span>
                {r.path}
              </div>
              <div className="content-search-result-snippet">
                {r.snippet.before}<mark>{r.snippet.match}</mark>{r.snippet.after}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
