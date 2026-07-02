import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabaseClient';
import './SubscribePage.css';

const BANK_INFO = {
  bank: '국민은행',
  account: '45670101092358',
  holder: '정희원',
};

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
  const [referrerCodeInput, setReferrerCodeInput] = useState('');
  // 1. 입금자명 상태 추가 (초기값은 로그인한 유저의 이름)
  const [depositorName, setDepositorName] = useState(''); 
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [exams, setExams] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('full_next');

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
      .order('exam_date', { ascending: true })
      .limit(2)
      .then(({ data, error }) => {
        console.log('exam error:', error);
        console.log('exam data:', data);
        setExams(data || []);
      });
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
  }, [userProfile?.id]);

  const nextExam = exams[0] || null;
  const afterExam = exams[1] || null;

  const BANK_TRANSFER_DISCOUNT = 500;

  const plans = [
    nextExam && {
      id: 'full_next',
      price: 4900 - BANK_TRANSFER_DISCOUNT,
      title: '다음 시험까지',
      period: `${examLabel(nextExam)} 시험일까지`,
      desc: '전체 이론·기출·코딩 학습 무제한',
    },
    afterExam && {
      id: 'full_after',
      price: 7500 - BANK_TRANSFER_DISCOUNT,
      title: '다다음 시험까지',
      period: `${examLabel(afterExam)} 시험일까지`,
      desc: '전체 이론·기출·코딩 학습 무제한',
    },
    {
      id: 'coding',
      price: 2900 - BANK_TRANSFER_DISCOUNT,
      title: '코딩연습',
      period: '결제일부터 1개월',
      desc: '코드 실행기(Python·C·Java) + 코딩 개념문제',
    },
  ].filter(Boolean);

  useEffect(() => {
    if (exams.length === 0) return;

    // 다가오는 시험이 2개 미만(0개 또는 1개)인데 'full_after'(다다음 시험까지)가 선택되어 있다면 보정
    if (exams.length < 2 && selectedPlan === 'full_after') {
      setSelectedPlan('full_next'); // 또는 'coding' 등 존재하는 첫 플랜 id
    }
  }, [exams, selectedPlan]);

  const current = plans.find(p => p.id === selectedPlan) || plans[0];
  const referralLocked = !!savedReferrerCode;

  const isCodingPlan = selectedPlan === 'coding';
  const paybacks = isCodingPlan
    ? [{ label: '추천인 코드 등록 (추천인 500 + 나 500)', amount: 1000, unit: '포인트' }]
    : [
        { label: '추천인 코드 등록 (추천인 500 + 나 500)', amount: 1000, unit: '포인트' },
        { label: '시험 합격 & 리뷰 작성', amount: 1500, unit: '원' },
      ];
  const totalPayback = paybacks.reduce((s, p) => s + p.amount, 0);

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_INFO.account.replace(/-/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    
    // 입금자명 유효성 검사 추가
    if (!depositorName.trim()) {
      setError('입금자명을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    setError('');
    const referrerCode = referralLocked ? null : (referrerCodeInput.trim() || null);

    // 3. DB insert 시 depositor_name 추가
    const { error: insertError } = await supabase.from('subscribe_requests').insert({
      user_id: userProfile?.id,
      name: userProfile?.name,
      email: userProfile?.email,
      plan: selectedPlan,
      referrer_code: referrerCode,
      depositor_name: depositorName.trim(), // ← 추가된 부분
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
        <section className="subscribe-card subscribe-event-card">
          <div className="subscribe-event-badge">EVENT</div>
          <h3 className="subscribe-event-title">최대 <span>{totalPayback.toLocaleString()}원</span> 페이백!</h3>
          <ul className="subscribe-payback-list">
            {paybacks.map(p => (
              <li key={p.label}>
                <span className="pb-label">{p.label}</span>
                <span className="pb-amount">+{p.amount.toLocaleString()}{p.unit}</span>
              </li>
            ))}
          </ul>
          <p className="subscribe-event-note">
            각 항목 1회만 지급 · 코딩연습 플랜은 친구 추천만 가능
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
            <p className="subscribe-note">이미 추천인 코드를 등록했어요. 등록은 1회만 가능합니다.</p>
          )}
        </section>

        <div className="subscribe-main-col">
          <section className="subscribe-card">
            <h3 className="subscribe-card-title">플랜 선택</h3>
            <div className="subscribe-plans">
              {plans.map(p => (
                <button
                  key={p.id}
                  className={`subscribe-plan ${selectedPlan === p.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPlan(p.id)}
                >
                  <div className="subscribe-plan-head">
                    <span className="subscribe-plan-title">{p.title}</span>
                    <span className="subscribe-plan-price">{p.price.toLocaleString()}원</span>
                  </div>
                  <div className="subscribe-plan-period">{p.period}</div>
                  <div className="subscribe-plan-desc">{p.desc}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="subscribe-card">
            <h3 className="subscribe-card-title">결제 방법</h3>
            <div className="subscribe-pay-methods">
              <div className="subscribe-pay-method active">계좌이체</div>
            </div>
            <p className="subscribe-note">계좌이체 결제 시 {BANK_TRANSFER_DISCOUNT.toLocaleString()}원 할인된 가격이에요.</p>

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
                    {copied && <span className="subscribe-copied">복사됨</span>}
                  </button>
                </span>
              </div>
              <div className="subscribe-bank-row">
                <span className="subscribe-bank-key">예금주</span>
                <span className="subscribe-bank-val">{BANK_INFO.holder}</span>
              </div>
            </div>

            {/* 2. 입금자명 입력 필드 추가 */}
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

            {current && (
              <p className="subscribe-note" style={{ marginTop: '12px' }}>
                위 계좌로 <strong>{current.price.toLocaleString()}원</strong>({current.title})을 입금해주시면 확인 후 활성화됩니다.
              </p>
            )}
          </section>

          {error && <div className="subscribe-error" style={{ color: '#ff4d4f', marginBottom: '12px' }}>{error}</div>}

          {submitted ? (
            <div className="subscribe-submitted">입금 확인 요청이 접수되었어요. 확인 후 구독이 활성화됩니다.</div>
          ) : (
            <button className="subscribe-submit-btn" onClick={handleSubmit} disabled={submitting || !current}>
              {submitting ? '처리중...' : `${current ? current.price.toLocaleString() + '원 ' : ''}입금 완료, 확인 요청`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}