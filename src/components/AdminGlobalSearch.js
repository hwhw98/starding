import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../config/supabaseClient';

const MAX_RESULTS = 40;
const SNIPPET_RADIUS = 40;

function stripTags(s) {
  return (s || '').replace(/<[^>]+>/g, '');
}

function buildSnippet(haystack, query) {
  const idx = haystack.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return { before: haystack.slice(0, SNIPPET_RADIUS * 2), match: '', after: '' };
  const start = Math.max(0, idx - SNIPPET_RADIUS);
  const end = Math.min(haystack.length, idx + query.length + SNIPPET_RADIUS);
  return {
    before: (start > 0 ? '…' : '') + haystack.slice(start, idx),
    match: haystack.slice(idx, idx + query.length),
    after: haystack.slice(idx + query.length, end) + (end < haystack.length ? '…' : ''),
  };
}

// 이론 단원의 소주제(subtitle) 안 내용까지 검색하고 싶어서, theory_content(subtitle)도 검색 대상에 포함.
// theory_content는 관리자 탭이 따로 없고 소주제(theory_section) 수정 화면 안에 들어있어서,
// 결과를 클릭하면 그 subtitle이 속한 theory_section 전체를 열어준다 (부분 데이터로 열면 저장 시 덮어써질 위험 있어 전체 로드 필요).
export default function AdminGlobalSearch({ onNavigate, onClose }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    (async () => {
      const [tq, cq, hq, ct, tc, ts] = await Promise.all([
        supabase.from('theory_quiz').select('id,theory_id,section_id,exam,question,answer,explanation'),
        supabase.from('coding_quiz').select('id,coding_theory_id,unit_id,unit_title,language,level,code,answer,explanation'),
        supabase.from('hist_coding_quiz').select('id,coding_theory_id,chapter_id,exam,language,question,answer,explanation'),
        supabase.from('coding_theory').select('id,title,content,keywords'),
        supabase.from('theory_content').select('id,section_id,heading,description,sub,body,keywords,hist_keywords'),
        supabase.from('theory_section').select('*'),
      ]);
      setData({
        theory_quiz: tq.data || [],
        coding_quiz: cq.data || [],
        hist_coding_quiz: hq.data || [],
        coding_theory: ct.data || [],
        theory_content: tc.data || [],
        theory_section: ts.data || [],
      });
      setLoading(false);
    })();
  }, []);

  const results = useMemo(() => {
    const q = query.trim();
    if (!data || q.length < 1) return [];
    const qLower = q.toLowerCase();
    const hits = [];
    const sectionsById = {};
    data.theory_section.forEach(s => { sectionsById[s.id] = s; });

    data.theory_quiz.forEach(r => {
      const hay = [stripTags(r.question), stripTags(r.answer), stripTags(r.explanation)].join(' ');
      if (!hay.toLowerCase().includes(qLower)) return;
      hits.push({ key: `tq-${r.id}`, group: '이론퀴즈', label: `${r.exam || ''} · id ${r.id}`, snippet: buildSnippet(hay, q), tab: 'theory_quiz', editRow: r });
    });
    data.coding_quiz.forEach(r => {
      const hay = [stripTags(r.unit_title), stripTags(r.code), stripTags(r.answer), stripTags(r.explanation)].join(' ');
      if (!hay.toLowerCase().includes(qLower)) return;
      hits.push({ key: `cq-${r.id}`, group: '코딩퀴즈', label: `${r.unit_title || ''} · id ${r.id}`, snippet: buildSnippet(hay, q), tab: 'coding_quiz', editRow: r });
    });
    data.hist_coding_quiz.forEach(r => {
      const hay = [stripTags(r.question), stripTags(r.answer), stripTags(r.explanation)].join(' ');
      if (!hay.toLowerCase().includes(qLower)) return;
      hits.push({ key: `hq-${r.id}`, group: '기출코딩', label: `${r.exam || ''} · id ${r.id}`, snippet: buildSnippet(hay, q), tab: 'hist_coding_quiz', editRow: r });
    });
    data.coding_theory.forEach(r => {
      const hay = [stripTags(r.title), stripTags(r.content), (r.keywords || []).join(' ')].join(' ');
      if (!hay.toLowerCase().includes(qLower)) return;
      hits.push({ key: `ct-${r.id}`, group: '코딩이론', label: r.title, snippet: buildSnippet(hay, q), tab: 'coding_theory', editRow: r });
    });
    data.theory_content.forEach(r => {
      const hay = [stripTags(r.heading), stripTags(r.description), stripTags(r.sub), stripTags(r.body), (r.keywords || []).join(' '), (r.hist_keywords || []).join(' ')].join(' ');
      if (!hay.toLowerCase().includes(qLower)) return;
      const section = sectionsById[r.section_id];
      if (!section) return; // 소속 섹션 없으면 안전하게 이동 불가 (편집 화면이 title 등을 못 채워서 위험)
      hits.push({ key: `tc-${r.id}`, group: '이론(소주제)', label: `${section.title}${r.heading ? ' · ' + r.heading : ''}`, snippet: buildSnippet(hay, q), tab: 'theory_section', editRow: section });
    });

    return hits.slice(0, MAX_RESULTS);
  }, [query, data]);

  return (
    <div className="content-search-overlay" onClick={onClose}>
      <div className="content-search-panel" onClick={e => e.stopPropagation()}>
        <div className="content-search-input-row">
          <span className="content-search-icon">🔍</span>
          <input
            ref={inputRef}
            className="content-search-input"
            placeholder={loading ? '데이터 불러오는 중...' : '전체 탭에서 검색 (문제/답/해설/본문)...'}
            value={query}
            disabled={loading}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
          />
          <button className="content-search-close" onClick={onClose} aria-label="닫기">✕</button>
        </div>
        <div className="content-search-results">
          {!loading && query.trim() && results.length === 0 && (
            <div className="content-search-empty">검색 결과가 없습니다</div>
          )}
          {results.map(r => (
            <button key={r.key} className="content-search-result" onClick={() => onNavigate(r.tab, r.editRow)}>
              <div className="content-search-result-path">
                <span className="content-search-badge badge-coding">{r.group}</span>
                {r.label}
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
