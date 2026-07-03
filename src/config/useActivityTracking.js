import { useEffect, useRef, useCallback } from 'react';
import { supabase } from './supabaseClient';

// 한 세그먼트가 4시간을 넘으면 (탭을 열어둔 채 방치 등) 의미 없는 값이라 버림.
const MAX_SEGMENT_SEC = 4 * 60 * 60;

// category+subTab 조합을 "페이지"로 보고, 그 페이지에 머문 시간을 page_visits에 기록.
// 라우터가 없는 SPA라 페이지 전환은 없고, 이 값이 바뀌는 시점을 페이지 전환으로 취급.
export function useActivityTracking(userId, page) {
  const segment = useRef(null); // { page, startedAt }

  const flush = useCallback(() => {
    const s = segment.current;
    if (!s || !userId) return;
    const durationSec = Math.round((Date.now() - s.startedAt) / 1000);
    if (durationSec < 1 || durationSec > MAX_SEGMENT_SEC) return;
    supabase.from('page_visits').insert({
      user_id: userId,
      page: s.page,
      entered_at: new Date(s.startedAt).toISOString(),
      duration_sec: durationSec,
    }).then(() => {});
  }, [userId]);

  // 페이지가 바뀌면: 이전 세그먼트 flush하고 새 세그먼트 시작
  useEffect(() => {
    if (!userId || !page) return;
    flush();
    segment.current = { page, startedAt: Date.now() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, page]);

  // 탭이 숨겨지면(다른 탭/앱으로 전환) 지금까지 구간을 flush하고, 다시 보이면 새 구간 시작
  // (백그라운드에 있던 시간은 "머문 시간"에서 제외)
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flush();
        segment.current = null;
      } else if (segment.current === null && userId && page) {
        segment.current = { page, startedAt: Date.now() };
      }
    };
    const onBeforeUnload = () => flush();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [flush, userId, page]);
}
