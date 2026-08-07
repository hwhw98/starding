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

// ── 정답 처리칸 (관리자 전용 채점 필드) ──
// answer_check_mode: 'multi'(다중, OR) | 'sentence'(문장, AND-포함) | 'set'(세트, 순서무관 정확일치) | 'sequence'(순서, 순서까지 정확일치)
// answer_check: 콤마로 구분한 답/단어 목록. answer(정답칸, 표시용)과 별개 필드.

// 옵션 하나를 감싼 따옴표('...' 또는 "...")는 문법 기호로 보고 벗겨냄.
// (공백 차이는 채점 시 normalizeLoose가 다 지우므로 따옴표는 "이 안이 옵션 전체"라는 표시 용도일 뿐)
function unwrapOption(raw) {
  const t = raw.trim();
  if (t === "''" || t === '""') return '';
  const m = t.match(/^'(.*)'$/) || t.match(/^"(.*)"$/);
  return m ? m[1].trim() : t;
}

// 괄호 밖에 있는(최상위) '|' 로 문자열을 나눔. 괄호 안 '|'는 그대로 두고 통과시킴(깊이 추적).
// "발견|추출" → ["발견", "추출"] (괄호로 안 감싸도 각 조각이 그대로 OR 대안이 됨, 생략 불가 — 반드시 하나는 있어야 함)
function splitTopLevelAlternatives(entry) {
  const segments = [];
  let depth = 0, cur = '';
  for (const ch of entry) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === '|' && depth === 0) { segments.push(cur); cur = ''; }
    else cur += ch;
  }
  segments.push(cur);
  return segments;
}

// 괄호 그룹((a|b|c))만 전개. "애자일(방법론|기법)" → ["애자일", "애자일방법론", "애자일기법"]
//                        "20(개월|월)" → ["20", "20개월", "20월"]
//                        "애자일('1 기법'|'2 방법')" → 애자일 / 애자일1 기법 / 애자일2 방법 (공백 무시하고 비교됨)
// 옵션을 '...'나 "..."로 감싸면 그 안 내용 전체가 옵션 하나로 취급됨(따옴표 자체는 벗겨짐).
// 괄호는 항상 "생략 가능"으로 취급 — 안에 뭘 적든 빈 값(그 부분 없이)도 자동으로 정답에 포함됨
// (완전히 빈 칸 제출 자체는 gradeBlank의 별도 가드로 항상 오답 처리되니 안전함).
function expandGroupPattern(entry) {
  const tokens = entry.split(/(\([^()]*\))/g).filter(t => t !== '');
  let variants = [''];
  tokens.forEach(tok => {
    const groupMatch = tok.match(/^\((.*)\)$/);
    const options = groupMatch
      ? [...new Set(['', ...groupMatch[1].split('|').map(unwrapOption)])]
      : [tok];
    variants = variants.flatMap(v => options.map(o => v + o));
  });
  return variants;
}

// 다중(OR) 모드 전용 패턴 문법: 위 두 문법(최상위 '|', 괄호 그룹)을 합쳐서 전개.
// & 는 있어도 없어도 무시되는 구분자로 계속 지원(레거시 표기 호환).
function expandAnswerPattern(entry) {
  return splitTopLevelAlternatives(entry.replace(/&/g, '')).flatMap(expandGroupPattern);
}

// answer_check 저장 형식:
//   - JSON 배열 [{header, check}, ...] → 빈칸 여러개. header는 학습 페이지 입력칸 머리말(비우면 숨김).
//   - 그냥 평문 문자열 → 빈칸 1개(레거시). header 없음.
// 각 빈칸의 check 안에서 콤마=OR(다중)/AND단어(문장), & 와 (a|b|'') 패턴 지원.
export function parseAnswerCheck(row) {
  const raw = row?.answer_check;
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const modeRaw = row?.answer_check_mode;
  const mode = ['sentence', 'set', 'sequence'].includes(modeRaw) ? modeRaw : 'multi';
  let entries = null;
  try {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) {
      entries = j.map(b => ({ header: String(b.header || '').trim(), check: String(b.check || '').trim() }))
                 .filter(b => b.check);
    }
  } catch { /* JSON 아님 → 레거시 평문 */ }
  if (!entries) entries = [{ header: '', check: raw.trim() }];
  if (!entries.length) return null;
  const blanks = entries.map(({ header, check }) => {
    const parts = check.split(/[,，、]+/).map(w => w.trim()).filter(Boolean);
    return mode === 'multi'
      ? { header, variants: parts.flatMap(expandAnswerPattern) }
      : { header, words: parts.map(expandAnswerPattern) };
  });
  return { mode, blanks };
}

const normalizeLoose = (s) => (s || '').replace(/\s/g, '').toLowerCase();

// 빈칸 하나 채점: sentence=단어 그룹 전부 포함(AND, 그룹 내 변형 중 하나라도 포함되면 OK),
// multi=변형 중 하나와 정확히 일치(OR),
// set=콤마로 나눈 항목 개수·구성이 순서 무관하게 정확히 일치 (그룹 개수와 사용자 입력 항목 개수가 같아야 하고,
//     각 항목이 서로 다른 그룹에 1:1로 매칭돼야 함 — 항목 추가/누락 시 오답, 순서는 안 따짐),
// sequence=콤마로 나눈 항목 개수와 순서까지 정확히 일치 (i번째 입력 항목이 i번째 그룹과 일치해야 함 — 항목 추가/누락/순서 다르면 오답).
// 그룹(a|b)은 항상 "생략 가능"이라 빈 문자열도 변형에 섞여 나오는데, sentence/set/sequence 모드는 그 빈 변형을 그대로 두면
// 조건이 있으나 마나 해지므로(sentence: 포함 검사 무력화, set/sequence: 빈 문자열 매칭 시도) 세 모드 모두 빈 변형은 제외.
function gradeBlank(input, blank, mode) {
  const u = normalizeLoose(input);
  if (!u) return false;
  if (mode === 'sentence') return blank.words.every(variants => variants.some(v => v && u.includes(normalizeLoose(v))));
  if (mode === 'set') {
    const userTokens = String(input).split(/[,，、]+/).map(normalizeLoose).filter(Boolean);
    if (userTokens.length !== blank.words.length) return false;
    const remaining = userTokens.slice();
    return blank.words.every(variants => {
      const idx = remaining.findIndex(t => variants.some(v => v && normalizeLoose(v) === t));
      if (idx === -1) return false;
      remaining.splice(idx, 1);
      return true;
    });
  }
  if (mode === 'sequence') {
    const userTokens = String(input).split(/[,，、]+/).map(normalizeLoose).filter(Boolean);
    if (userTokens.length !== blank.words.length) return false;
    return blank.words.every((variants, i) => variants.some(v => v && normalizeLoose(v) === userTokens[i]));
  }
  return blank.variants.some(v => normalizeLoose(v) === u);
}

// userInput: 빈칸이 여러개면 문자열 배열(빈칸별 입력), 하나면 문자열. 모든 빈칸이 맞아야 정답.
export function checkAnswerCheck(userInput, parsed) {
  if (!parsed || !parsed.blanks.length) return false;
  const inputs = Array.isArray(userInput) ? userInput : [userInput];
  return parsed.blanks.every((b, i) => gradeBlank(inputs[i] ?? '', b, parsed.mode));
}

// ── <보기> 그리드 ──
// bogi_items(문자열 배열)에 라벨을 순서대로 붙임. 관리자가 bogi_label_style로 스타일 선택. 관리자/학습 화면 공용.
export const BOGI_LABEL_STYLES = {
  kr: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'],
  ga: ['가', '나', '다', '라', '마', '바', '사', '아', '자', '차', '카', '타', '파', '하'],
  abc: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n'],
  ABC: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'],
};
export function bogiLabel(i, style = 'kr') {
  if (style === 'none') return '';
  const labels = BOGI_LABEL_STYLES[style] || BOGI_LABEL_STYLES.kr;
  return labels[i] || String(i + 1);
}

// 객관식 선택지 번호(①②③...). 관리자 선택지 편집기/학습 화면 공용.
// 13단원(공기업전공) "전공(컴퓨터일반)" 탭처럼 "(1) 운영체제 - 프로세스와 동기화" 형태인
// 섹션 제목을 그룹 헤더(카테고리)와 세부제목으로 분리. " - "가 없는 일반 단원 제목은 category:null.
export function splitSectionTitle(title) {
  const stripped = (title || '').replace(/^\(\d+\)\s*/, '');
  const idx = stripped.indexOf(' - ');
  if (idx === -1) return { category: null, subtitle: stripped };
  return { category: stripped.slice(0, idx), subtitle: stripped.slice(idx + 3) };
}

export const CIRCLE_NUMS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
export function choiceLabel(i) {
  return CIRCLE_NUMS[i] || String(i + 1);
}

// 학습 페이지에서 빈칸이 여러개(가/나 등)일 때 빈칸별 입력칸 렌더.
// values: 문자열 배열(빈칸별 입력), onChange(nextArr) 로 갱신.
export function AnswerBlanks({ blanks, values, onChange, inputClass = '' }) {
  return (
    <div className="dk-answer-blanks">
      {blanks.map((b, i) => (
        <div key={i} className="dk-answer-blank-row">
          {b.header ? <span className="dk-answer-blank-label">{b.header}</span> : null}
          <input
            type="text"
            className={`dk-answer-input ${inputClass}`}
            value={values[i] || ''}
            placeholder={b.header ? `${b.header} 정답` : '정답 입력'}
            onChange={(e) => { const n = values.slice(); n[i] = e.target.value; onChange(n); }}
          />
        </div>
      ))}
    </div>
  );
}

// 이 앱의 콘텐츠 인라인 태그 전체 목록. 새 태그 추가 시 여기 하나만 늘리면
// autoCloseTags + 태그 분리용 패턴(INLINE_TAG_PATTERN)에 자동 반영됨.
const AUTO_CLOSE_TAGS = ['small', 'big', 'sub', 'label', 'lll'];

// <small>...</small> 같은 인라인 태그를 통째로 한 조각으로 뽑아내는 정규식 "패턴 문자열"(괄호/플래그 없음).
// 여러 렌더러(TheoryPage/CodingPage/AdminPage)가 거의 동일한 패턴을 썼어서 공용으로 뺌.
// 그대로 쓰려면: new RegExp(`(${INLINE_TAG_PATTERN})`, 'g')
// 마크다운 등 다른 패턴과 같이 쓰려면: `(다른패턴|${INLINE_TAG_PATTERN})` 처럼 이어붙이면 됨.
export const INLINE_TAG_PATTERN = AUTO_CLOSE_TAGS.map(t => `<${t}>[\\s\\S]*?<\\/${t}>`).join('|');

// 여는 태그만 있고 닫는 태그를 빼먹은 경우, 그 줄 끝에서 자동으로 닫아줌
// (작성자가 </...> 안 붙여도 태그가 그대로 노출되지 않도록)
export function autoCloseTags(text) {
  if (typeof text !== 'string') return text;
  let result = text;
  AUTO_CLOSE_TAGS.forEach(tag => {
    const openCount = (result.match(new RegExp(`<${tag}>`, 'g')) || []).length;
    const closeCount = (result.match(new RegExp(`</${tag}>`, 'g')) || []).length;
    if (openCount > closeCount) result += `</${tag}>`.repeat(openCount - closeCount);
  });
  return result;
}

// 검색 결과 미리보기용 유틸 (ContentSearch/AdminGlobalSearch 공용)
export function stripTags(s) {
  return (s || '').replace(/<[^>]+>/g, '');
}

const SNIPPET_RADIUS = 40;
// query가 매치된 지점 앞뒤로 SNIPPET_RADIUS만큼 잘라 {before, match, after} 형태로 반환.
// 매치를 못 찾으면 match/after는 빈 문자열, before에 앞부분만 채워서 반환 (호출 쪽에서 항상 같은 모양으로 다룰 수 있게).
export function buildSnippet(haystack, query) {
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
