import { useMemo, useCallback } from 'react';
import { useData } from '../DataContext';

export function useSubscription(userProfile) {
  const { theoryData } = useData();

  const isSubscribed = useMemo(() => {
    if (!userProfile) return false;
    // 정규 구독(이론+기출+코딩 전체) 판정은 subscription_end 기준으로 통일.
    // (만료일이 있으면 그 날짜까지 유효, 없으면 레거시 is_subscribed로 폴백)
    if (userProfile.subscription_end) {
      return new Date(userProfile.subscription_end) > new Date();
    }
    return !!userProfile.is_subscribed;
  }, [userProfile]);

  // 코딩연습 플랜: 코드 실행기 + 코딩 개념 문제만. coding_end 기준
  const isCodingMember = useMemo(() => {
    if (!userProfile) return false;
    return !!userProfile.coding_end && new Date(userProfile.coding_end) > new Date();
  }, [userProfile]);

  // 코딩 콘텐츠(개념/실행기) 접근권: 정규 구독자 또는 코딩 플랜 회원
  const codingAccess = isSubscribed || isCodingMember;

  // 1단원의 처음 두 소주제(섹션)만 무료
  const FREE_SECTION_COUNT = 2;
  const freeSection = useMemo(() => {
    if (!theoryData) return { unitId: '01', sectionIdx: 0, contentIdx: 0 };
    const unit01 = theoryData.units.find(u => u.id === '01');
    if (!unit01 || !unit01.sections[0]) return { unitId: '01', sectionIdx: 0, contentIdx: 0 };
    return { unitId: '01', sectionId: unit01.sections[0].id, sectionIdx: 0, contentIdx: 0 };
  }, [theoryData]);

  // 코딩 개념: C 단원(1~10)은 구독 여부와 무관하게 항상 무료
  const FREE_CODING_UNIT_IDS = useMemo(() => new Set(Array.from({ length: 10 }, (_, i) => i + 1)), []);

  const isTheoryUnitLocked = useCallback((unitId) => {
    if (isSubscribed) return false;
    return unitId !== freeSection.unitId;
  }, [isSubscribed, freeSection]);

  const isSectionLocked = useCallback((sectionId, sectionIdx) => {
    if (isSubscribed) return false;
    return sectionIdx >= FREE_SECTION_COUNT;
  }, [isSubscribed]);

  const isContentLocked = useCallback((sectionIdx, contentIdx) => {
    if (isSubscribed) return false;
    return sectionIdx >= FREE_SECTION_COUNT;
  }, [isSubscribed]);

  const isCodingUnitLocked = useCallback((unitId) => {
    if (codingAccess) return false;
    return !FREE_CODING_UNIT_IDS.has(unitId);
  }, [codingAccess, FREE_CODING_UNIT_IDS]);

  // 기출문제(이론/코딩)는 구독자만 이용 가능 — 무료 미리보기 없음
  const isQuizLocked = useCallback(() => {
    return !isSubscribed;
  }, [isSubscribed]);

  // 오답노트도 구독자 전용
  const isWrongNotesLocked = !isSubscribed;

  // 필기기출(전체회차): 이론 기출학습과는 별개 콘텐츠. 지정된 1개 회차만 무료, 나머지는 구독자 전용
  const FREE_WRITTEN_EXAM = '2022_1';
  const isWrittenExamLocked = useCallback((exam) => {
    if (exam === FREE_WRITTEN_EXAM) return false;
    return !isSubscribed;
  }, [isSubscribed]);

  return { isSubscribed, isCodingMember, codingAccess, isTheoryUnitLocked, isSectionLocked, isContentLocked, isCodingUnitLocked, isQuizLocked, isWrongNotesLocked, isWrittenExamLocked };
}
