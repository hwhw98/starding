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

  // 1단원 첫 번째 섹션의 첫 번째 콘텐츠만 무료
  const freeSection = useMemo(() => {
    if (!theoryData) return { unitId: '01', sectionIdx: 0, contentIdx: 0 };
    const unit01 = theoryData.units.find(u => u.id === '01');
    if (!unit01 || !unit01.sections[0]) return { unitId: '01', sectionIdx: 0, contentIdx: 0 };
    return { unitId: '01', sectionId: unit01.sections[0].id, sectionIdx: 0, contentIdx: 0 };
  }, [theoryData]);

  const isTheoryUnitLocked = useCallback((unitId) => {
    if (isSubscribed) return false;
    return unitId !== freeSection.unitId;
  }, [isSubscribed, freeSection]);

  const isSectionLocked = useCallback((sectionId, sectionIdx) => {
    if (isSubscribed) return false;
    return sectionIdx !== freeSection.sectionIdx;
  }, [isSubscribed, freeSection]);

  const isContentLocked = useCallback((sectionIdx, contentIdx) => {
    if (isSubscribed) return false;
    return sectionIdx !== freeSection.sectionIdx || contentIdx !== freeSection.contentIdx;
  }, [isSubscribed, freeSection]);

  const isCodingUnitLocked = useCallback((unitId) => {
    if (codingAccess) return false;
    return unitId !== 1;
  }, [codingAccess]);

  const isQuizLocked = useCallback((theoryId) => {
    if (isSubscribed) return false;
    return theoryId !== '01';
  }, [isSubscribed]);

  return { isSubscribed, isCodingMember, codingAccess, isTheoryUnitLocked, isSectionLocked, isContentLocked, isCodingUnitLocked, isQuizLocked };
}
