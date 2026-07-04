import React, { useEffect, useState } from 'react';
import { supabase } from '../config/supabaseClient';

// SubscribePage.js와 같은 가격 정책. 가격 바뀌면 같이 맞춰줘야 함.
const PLAN_PRICE = 5000;
const BANK_TRANSFER_DISCOUNT = 500;

function examLabel(e) {
  if (!e) return '';
  if (e.exam_year && e.exam_round) return `${e.exam_year}년 ${e.exam_round}회`;
  return new Date(e.exam_date).toLocaleDateString('ko-KR');
}

// Material Symbols Outlined - lock (FILL 0, wght 400, GRAD 0, opsz 24)
const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" height="40" width="40" viewBox="0 -960 960 960" fill="currentColor">
    <path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm240-200q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80Z" />
  </svg>
);

export default function SubscribeLockOverlay({ title, message, note, onSubscribeClick }) {
  const [nextExam, setNextExam] = useState(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    supabase.from('exam_schedule')
      .select('exam_year, exam_round, exam_date')
      .eq('cert', '정처기')
      .eq('is_active', true)
      .gte('exam_date', today)
      .order('exam_date', { ascending: false })
      .limit(1)
      .then(({ data }) => setNextExam((data && data[0]) || null));
  }, []);

  const price = PLAN_PRICE - BANK_TRANSFER_DISCOUNT;

  return (
    <div className="dk-locked-overlay">
      <div className="dk-locked-icon"><LockIcon /></div>
      <h2>{title || '구독 전용 콘텐츠'}</h2>
      {message && <p>{message}</p>}
      {note && <p className="dk-locked-free">{note}</p>}
      <div className="dk-locked-plan">
        <span className="dk-locked-plan-price">{price.toLocaleString()}원</span>
        {nextExam && <span className="dk-locked-plan-period">{examLabel(nextExam)} 시험일까지</span>}
      </div>
      <button className="dk-locked-subscribe-btn" onClick={onSubscribeClick}>구독하기</button>
    </div>
  );
}
