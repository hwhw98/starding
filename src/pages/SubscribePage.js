import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabaseClient';
import './SubscribePage.css';

const BANK_INFO = {
  bank: '토스뱅크',
  account: '100266391067',
  holder: '정희원',
};

const BANK_TRANSFER_DISCOUNT = 500;
const PLAN_PRICE = 5000;
const FREE_EVENT_CAP = 50;

// 시험일 당일까지는 접근 가능해야 하므로, 구독 종료일은 시험일 다음날로 잡음 (AdminPage.js와 동일 규칙)
function dayAfter(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

const CopyIcon = () => (
  <svg viewBox="0 -960 960 960" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z" />
  </svg>
);

function examLabel(e) {
  if (!e) return '';
  if (e.exam_year && e.exam_round) return `${e.exam_year}년 ${e.exam_round}회`;
  return new Date(e.exam_date).toLocaleDateString('ko-KR');
}

export default function SubscribePage({ onBack, userProfile }) {
  const [savedReferrerCode, setSavedReferrerCode] = useState('');
  const [paybackReceivedAt, setPaybackReceivedAt] = useState(null);
  const [referrerCodeInput, setReferrerCodeInput] = useState('');
  const [depositorName, setDepositorName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [nextExam, setNextExam] = useState(null);

  // 선착순 무료 구독 이벤트
  const [freeCount, setFreeCount] = useState(null);
  const [alreadyFree, setAlreadyFree] = useState(false);
  const [showFreeModal, setShowFreeModal] = useState(false);
  const [freePhone, setFreePhone] = useState('');
  const [freeSubmitting, setFreeSubmitting] = useState(false);
  const [freeError, setFreeError] = useState('');
  const [freeDone, setFreeDone] = useState(false);

  // 유저 프로필이 로드되면 입금자명 기본값 채워주기
  useEffect(() => {
    if (userProfile?.name) {
      setDepositorName(userProfile.name);
    }
  }, [userProfile]);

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

  useEffect(() => {
    if (!userProfile?.id) return;
    supabase.from('subscribe_requests')
      .select('referrer_code')
      .eq('user_id', userProfile.id)
      .not('referrer_code', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data }) => setSavedReferrerCode((data && data[0]?.referrer_code) || ''));

    supabase.from('users')
      .select('referred_payback_used_at')
      .eq('id', userProfile.id)
      .single()
      .then(({ data }) => setPaybackReceivedAt(data?.referred_payback_used_at || null));
  }, [userProfile?.id]);

  useEffect(() => {
    supabase.from('subscribe_requests')
      .select('id', { count: 'exact', head: true })
      .eq('plan', 'free_first50')
      .then(({ count }) => setFreeCount(count ?? 0));
  }, []);

  useEffect(() => {
    if (!userProfile?.id) return;
    supabase.from('subscribe_requests')
      .select('id')
      .eq('user_id', userProfile.id)
      .eq('plan', 'free_first50')
      .maybeSingle()
      .then(({ data }) => setAlreadyFree(!!data));
  }, [userProfile?.id]);

  const plan = {
    id: 'full_next',
    price: PLAN_PRICE - BANK_TRANSFER_DISCOUNT,
    title: '정처기Certy 이용권',
    period: nextExam ? `${examLabel(nextExam)} 시험일까지` : '',
    desc: '전체 이론·기출·코딩 학습 무제한',
  };

  const referralLocked = !!savedReferrerCode;

  const referralPoint = Math.round(PLAN_PRICE * 0.05);
  const paybacks = [
    { label: '추천인 코드 입력 (나 + 추천인 각각 5%)', amount: referralPoint, unit: 'p' },
    { label: '시험 합격 & 리뷰 작성', amount: 1500, unit: '원' },
  ];
  const totalPayback = referralPoint * 2 + 1500;

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_INFO.account.replace(/-/g, ''));
    } catch {
      // ignore
    }
  };

  const submitFree = async () => {
    if (freeSubmitting) return;
    const phone = freePhone.trim();
    if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(phone)) {
      setFreeError('올바른 전화번호를 입력해주세요.');
      return;
    }
    const examDate = nextExam?.exam_date;
    if (!examDate) {
      setFreeError('시험 일정을 불러오지 못했어요. 잠시 후 다시 시도해주세요.');
      return;
    }

    setFreeSubmitting(true);
    setFreeError('');

    // 신청 직전 재확인 (동시 신청으로 인한 초과를 완전히 막진 못하지만 최대한 줄임)
    const { count } = await supabase.from('subscribe_requests')
      .select('id', { count: 'exact', head: true })
      .eq('plan', 'free_first50');
    if ((count ?? 0) >= FREE_EVENT_CAP) {
      setFreeCount(count);
      setFreeSubmitting(false);
      setFreeError('선착순 50명 마감되었어요.');
      return;
    }

    const { error: phoneError } = await supabase.from('users').update({ phone }).eq('id', userProfile.id);
    if (phoneError) {
      setFreeSubmitting(false);
      setFreeError('신청에 실패했어요. 잠시 후 다시 시도해주세요.');
      return;
    }

    const { error: reqError } = await supabase.from('subscribe_requests').insert({
      user_id: userProfile.id,
      name: userProfile.name,
      email: userProfile.email,
      plan: 'free_first50',
      depositor_name: '무료이벤트',
      status: 'confirmed',
    });
    if (reqError) {
      setFreeSubmitting(false);
      setFreeError('신청에 실패했어요. 잠시 후 다시 시도해주세요.');
      return;
    }

    const { error: subError } = await supabase.from('users').update({
      is_subscribed: true,
      subscription_start: new Date().toISOString().slice(0, 10),
      subscription_end: dayAfter(examDate),
    }).eq('id', userProfile.id);

    setFreeSubmitting(false);
    if (subError) {
      setFreeError('구독 활성화에 실패했어요. 관리자에게 문의해주세요.');
      return;
    }

    setFreeCount(c => (c ?? 0) + 1);
    setAlreadyFree(true);
    setFreeDone(true);
  };

  const handleSubmit = async () => {
    if (submitting) return;

    if (!depositorName.trim()) {
      setError('입금자명을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    setError('');
    const referrerCode = referralLocked ? null : (referrerCodeInput.trim() || null);

    const { error: insertError } = await supabase.from('subscribe_requests').insert({
      user_id: userProfile?.id,
      name: userProfile?.name,
      email: userProfile?.email,
      plan: plan.id,
      referrer_code: referrerCode,
      depositor_name: depositorName.trim(),
      status: 'pending',
    });

    setSubmitting(false);
    if (insertError) {
      if (insertError.message?.includes('INVALID_REFERRAL_CODE')) {
        setError('유효하지 않은 추천인 코드예요. 다시 확인해주세요.');
      } else if (insertError.message?.includes('SELF_REFERRAL_BLOCKED')) {
        setError('본인 코드는 추천인으로 등록할 수 없어요.');
      } else if (insertError.message?.includes('MUTUAL_REFERRAL_BLOCKED')) {
        setError('이미 서로를 추천한 관계라 등록할 수 없어요.');
      } else {
        setError('요청 등록에 실패했어요. 잠시 후 다시 시도해주세요.');
      }
      return;
    }
    if (referrerCode) {
      setSavedReferrerCode(referrerCode);
    }
    setSubmitted(true);
  };

  return (
    <div className="subscribe-page">
      <header className="subscribe-topbar">
        <button className="subscribe-back" onClick={onBack}>← 돌아가기</button>
        <span className="subscribe-topbar-title">구독하기</span>
      </header>

      <div className="subscribe-body">
        <section className="subscribe-card subscribe-result-card">
          <div className="subscribe-result-badge">실기 합격 후기</div>
          <h3 className="subscribe-result-title">2026년 2회 실기 <span>80점 합격</span></h3>
          <ul className="subscribe-result-list">
            <li>정리 페이지에서 본 내용이 시험에 그대로 나와서, 이틀도 채 공부 안 하고 합격</li>
            <li>코딩은 예제·기출문제만 2일 훑고 실전에서 그대로 통함</li>
            <li>유일하게 못 맞춘 건 정규화(정규형) 문제 하나뿐</li>
          </ul>
          <p className="subscribe-result-goal">
            이번 회차 기준 준비 기간 목표 — <strong>전공자 3일 · 비전공자 10일</strong>
          </p>
          <p className="subscribe-result-note">회차 난이도에 따라 준비 기간은 달라질 수 있어요</p>
        </section>

        <section className="subscribe-card subscribe-event-card subscribe-free-card">
          <div className="subscribe-event-badge">선착순 무료</div>
          <h3 className="subscribe-event-title">
            선착순 <span>{FREE_EVENT_CAP}명</span> 무료 구독
          </h3>
          <p className="subscribe-event-note" style={{ marginBottom: '10px' }}>
            {nextExam ? `${examLabel(nextExam)} 시험일까지` : '다음 시험일까지'} 전체 이론·기출·코딩 학습을 무료로 이용하실 수 있어요.
          </p>
          <p className="subscribe-event-note">
            {freeCount === null
              ? '신청 현황 불러오는 중...'
              : `지금까지 ${freeCount}/${FREE_EVENT_CAP}명 신청 · ${Math.max(0, FREE_EVENT_CAP - freeCount)}명 남음`}
          </p>
          <button
            className="subscribe-submit-btn"
            style={{ marginTop: '10px' }}
            disabled={freeCount === null || alreadyFree || freeCount >= FREE_EVENT_CAP}
            onClick={() => { setFreeError(''); setFreeDone(false); setShowFreeModal(true); }}
          >
            {alreadyFree ? '이미 신청했어요' : (freeCount !== null && freeCount >= FREE_EVENT_CAP) ? '마감되었습니다' : '무료로 구독 신청하기'}
          </button>
        </section>

        <section className="subscribe-card subscribe-event-card">
          <div className="subscribe-event-badge">EVENT</div>
          <h3 className="subscribe-event-title">최대 <span>{totalPayback.toLocaleString()}원</span> 혜택!</h3>
          <ul className="subscribe-payback-list">
            {paybacks.map(p => (
              <li key={p.label}>
                <span className="pb-label">{p.label}</span>
                <span className="pb-amount">+{p.amount.toLocaleString()}{p.unit}</span>
              </li>
            ))}
          </ul>
          <p className="subscribe-event-note">
            각 항목 1회만 지급
          </p>
          <label className="subscribe-field-label" htmlFor="referrer-code">
            나를 추천한 사람의 코드 {referralLocked ? <span className="optional">(등록 완료)</span> : <span className="optional">(선택 · 1회만 입력)</span>}
          </label>
          <input
            id="referrer-code"
            type="text"
            className="subscribe-input"
            placeholder="추천인의 코드를 입력하세요 (예: AB3X9K)"
            value={referralLocked ? savedReferrerCode : referrerCodeInput}
            onChange={(e) => setReferrerCodeInput(e.target.value.toUpperCase())}
            disabled={referralLocked}
          />
          {referralLocked && (
            <p className="subscribe-note">
              등록된 추천인 코드: <strong>{savedReferrerCode}</strong>
              {' · '}
              {paybackReceivedAt
                ? `페이백 받은 날짜: ${new Date(paybackReceivedAt).toLocaleDateString('ko-KR')}`
                : '페이백은 결제 확인 후 지급돼요.'}
            </p>
          )}
        </section>

        <div className="subscribe-main-col">
          <section className="subscribe-card">
            <h3 className="subscribe-card-title">이용권</h3>
            <div className="subscribe-plans">
              <div className="subscribe-plan selected">
                <div className="subscribe-plan-head">
                  <span className="subscribe-plan-title">{plan.title}</span>
                  <span className="subscribe-plan-price-wrap">
                    <span className="subscribe-plan-price-original">{PLAN_PRICE.toLocaleString()}원</span>
                    <span className="subscribe-plan-price">{plan.price.toLocaleString()}원</span>
                  </span>
                </div>
                <div className="subscribe-plan-period">{plan.period}</div>
                <div className="subscribe-plan-desc">{plan.desc}</div>
              </div>
            </div>
          </section>

          <section className="subscribe-card">
            <h3 className="subscribe-card-title">결제 방법</h3>
            <div className="subscribe-pay-methods">
              <div className="subscribe-pay-method active">계좌이체</div>
            </div>
            

            <div className="subscribe-bank-box">
              <div className="subscribe-bank-row">
                <span className="subscribe-bank-key">은행</span>
                <span className="subscribe-bank-val">{BANK_INFO.bank}</span>
              </div>
              <div className="subscribe-bank-row">
                <span className="subscribe-bank-key">계좌번호</span>
                <span className="subscribe-bank-val">
                  {BANK_INFO.account}
                  <button className="subscribe-copy-btn" onClick={copyAccount} aria-label="계좌번호 복사">
                    <CopyIcon />
                  </button>
                </span>
              </div>
              <div className="subscribe-bank-row">
                <span className="subscribe-bank-key">예금주</span>
                <span className="subscribe-bank-val">{BANK_INFO.holder}</span>
              </div>
            </div>

            <div className="subscribe-depositor-box" style={{ marginTop: '16px' }}>
              <label className="subscribe-field-label" htmlFor="depositor-name" style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>
                입금자명 <span className="required" style={{ color: '#ff4d4f' }}>*</span>
              </label>
              <input
                id="depositor-name"
                type="text"
                className="subscribe-input"
                placeholder="실제 송금하시는 분의 이름을 입력하세요"
                value={depositorName}
                onChange={(e) => setDepositorName(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
              />
            </div>

            <p className="subscribe-note" style={{ marginTop: '12px' }}>
              위 계좌로 <strong>{plan.price.toLocaleString()}원</strong>을 입금해주시면 확인 후 활성화됩니다.
            </p>
          </section>

          {error && <div className="subscribe-error" style={{ color: '#ff4d4f', marginBottom: '12px' }}>{error}</div>}

          {submitted ? (
            <div className="subscribe-submitted">입금 확인 요청이 접수되었어요. 확인 후 구독이 활성화됩니다.</div>
          ) : (
            <button className="subscribe-submit-btn" onClick={handleSubmit} disabled={submitting}>
              {submitting ? '처리중...' : `${plan.price.toLocaleString()}원 입금 완료, 확인 요청`}
            </button>
          )}
        </div>
      </div>

      {showFreeModal && (
        <div className="subscribe-modal-overlay" onClick={() => !freeSubmitting && setShowFreeModal(false)}>
          <div className="subscribe-modal" onClick={(e) => e.stopPropagation()}>
            {freeDone ? (
              <>
                <h3 className="subscribe-modal-title">신청 완료!</h3>
                <p className="subscribe-modal-desc">
                  {nextExam ? `${examLabel(nextExam)} 시험일까지` : '다음 시험일까지'} 무료로 이용하실 수 있어요.
                </p>
                <p className="subscribe-modal-notice">시험 합격 후 후기를 남겨주시면 커피 쿠폰을 보내드릴게요 ☕</p>
                <button className="subscribe-submit-btn" onClick={() => setShowFreeModal(false)}>확인</button>
              </>
            ) : (
              <>
                <h3 className="subscribe-modal-title">무료 구독 신청</h3>
                <p className="subscribe-modal-desc">
                  {nextExam ? `${examLabel(nextExam)} 시험일까지` : '다음 시험일까지'} 전체 학습 무료로 이용하실 수 있어요.
                </p>
                <label className="subscribe-field-label" htmlFor="free-phone">연락처 (전화번호)</label>
                <input
                  id="free-phone"
                  type="tel"
                  className="subscribe-input"
                  placeholder="010-1234-5678"
                  value={freePhone}
                  onChange={(e) => setFreePhone(e.target.value)}
                />
                <p className="subscribe-modal-notice">시험 합격 후 후기를 남겨주시면 커피 쿠폰을 보내드려요 ☕</p>
                {freeError && <div className="subscribe-error">{freeError}</div>}
                <div className="subscribe-modal-actions">
                  <button className="subscribe-modal-cancel" onClick={() => setShowFreeModal(false)} disabled={freeSubmitting}>취소</button>
                  <button className="subscribe-submit-btn" onClick={submitFree} disabled={freeSubmitting}>
                    {freeSubmitting ? '신청 중...' : '신청하기'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
