// 기출 코딩 오답 33문제 중 반복 함정(다형성/동적바인딩 등) 위주로 뽑은 재풀이 추천 세트.
// id는 hist_coding_quiz.id 값.
export const CORE_HIST_CODING_PICKS = [
  { id: 16, reason: '오버라이딩된 재귀 메서드 — #70과 짝으로 비교' },
  { id: 70, reason: '#16과 완전히 동일한 함정, 3년 뒤 재출제' },
  { id: 109, reason: '오버라이딩(동적) vs static 하이딩(정적) 비교' },
  { id: 135, reason: '오버로딩 선택 + 오버라이딩 실행, 이중 규칙' },
  { id: 97, reason: '생성자 + 동적 바인딩 + static 누적, 최고난도 조합' },
  { id: 71, reason: 'static 메서드에서 인스턴스 변수 참조 시 컴파일 에러' },
  { id: 49, reason: '후위 증가 연산자 + static 변수 공유' },
  { id: 104, reason: '2차원 배열 인덱스 수식, 계산 최고난도' },
  { id: 116, reason: '구조체 포인터 + 정수 오프셋으로 문자열 접근' },
  { id: 139, reason: '얕은 복사 vs 깊은 복사' },
  { id: 59, reason: '포인터는 값이 아니라 주소를 저장' },
  { id: 80, reason: '조건 분기 3갈래(대문자/소문자/숫자)' },
];

export const CORE_HIST_CODING_IDS = CORE_HIST_CODING_PICKS.map(p => p.id);
