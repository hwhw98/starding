import { useMemo, useCallback } from 'react';
import { useData } from '../DataContext';

export function useSubscription(userProfile) {
  const { theoryData } = useData();

  const isSubscribed = useMemo(() => {
    if (!userProfile) return false;
    if (!userProfile.is_subscribed) return false;
    if (userProfile.subs_period) {
      const now = new Date();
      const match = userProfile.subs_period.match(/["']?(\d{4}-\d{2}-\d{2})/g);
      if (match && match.length >= 2) {
        const end = new Date(match[1].replace(/["']/g, ''));
        if (now > end) return false;
      }
    }
    return true;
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
