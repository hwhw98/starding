import React, { useMemo, useState, useRef, useEffect } from 'react';

const MAX_RESULTS = 30;
const SNIPPET_RADIUS = 40;

function buildSnippet(haystack, query) {
  const idx = haystack.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return haystack.slice(0, SNIPPET_RADIUS * 2);
  const start = Math.max(0, idx - SNIPPET_RADIUS);
  const end = Math.min(haystack.length, idx + query.length + SNIPPET_RADIUS);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < haystack.length ? '…' : '';
  return { before: prefix + haystack.slice(start, idx), match: haystack.slice(idx, idx + query.length), after: haystack.slice(idx + query.length, end) + suffix };
}

function stripTags(s) {
  return (s || '').replace(/<[^>]+>/g, '');
}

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
          <span className="content-search-icon">🔍</span>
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
