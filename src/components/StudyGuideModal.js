import React from 'react';

const GUIDE_SECTIONS = [
  {
    title: '코딩',
    tips: [
      '공통 → C → Java → Python 순서로 개념을 학습하고, 이어서 기출문제를 풀어보세요.',
      '2번 이상 오답이 나온 문제는 오답 탭 개념에서 같은 유형의 대표 문제로 자주 틀리는 이유와 포인트를 확인하고 다시 풀어볼 수 있어요.',
    ],
  },
  {
    title: '이론',
    tips: [
      '시간이 남으면: 전체 이론을 조금씩 훑어 읽으며 기출 키워드가 무엇인지 확인하세요.',
      '시간이 없으면: 기출문제를 한 단원씩 쭉 풀어보면 어떤 식으로 출제되는지 감이 잡혀요. 외워야 할 내용은 일부러 오답 처리해서 오답 탭에 모아두고 반복하세요.',
    ],
  },
];

export default function StudyGuideModal({ onClose }) {
  return (
    <div className="study-guide-overlay" onClick={onClose}>
      <div className="study-guide-panel" onClick={e => e.stopPropagation()}>
        <div className="study-guide-header">
          <span className="study-guide-title">학습 가이드</span>
          <button className="study-guide-close" onClick={onClose} aria-label="닫기">✕</button>
        </div>
        <div className="study-guide-body">
          {GUIDE_SECTIONS.map(sec => (
            <div key={sec.title} className="study-guide-section">
              <h4 className="study-guide-section-title">{sec.title}</h4>
              <ul className="study-guide-list">
                {sec.tips.map((tip, idx) => <li key={idx}>{tip}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
