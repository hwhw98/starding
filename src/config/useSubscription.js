import { useMemo, useCallback } from 'react';
import { useData } from '../DataContext';

export function useSubscription(userProfile) {
  const { theoryData } = useData();

  const isSubscribed = useMemo(() => {
    if (!userProfile) return false;
    // 구독 판정은 subscription_end 기준으로 통일.
    // (만료일이 있으면 그 날짜까지 유효, 없으면 레거시 is_subscribed로 폴백)
    if (userProfile.subscription_end) {
      return new Date(userProfile.subscription_end) > new Date();
    }
    return !!userProfile.is_subscribed;
  }, [userProfile]);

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
    if (isSubscribed) return false;
    return unitId !== 1;
  }, [isSubscribed]);

  const isQuizLocked = useCallback((theoryId) => {
    if (isSubscribed) return false;
    return theoryId !== '01';
  }, [isSubscribed]);

  return { isSubscribed, isTheoryUnitLocked, isSectionLocked, isContentLocked, isCodingUnitLocked, isQuizLocked };
}
