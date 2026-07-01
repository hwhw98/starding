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
  const [savedReferral, setSavedReferral] = useState('');
  const [referralEmail, setReferralEmail] = useState('');
  const [depositorName, setDepositorName] = useState(''); // 👈 입금자명 상태 추가
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [exams, setExams] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('full_next');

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
      .select('referral_email')
      .eq('user_id', userProfile.id)
      .not('referral_email', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .then(({ data }) => setSavedReferral((data && data[0]?.referral_email) || ''));
  }, [userProfile?.id]);

  const nextExam = exams[0] || null;
  const afterExam = exams[1] || null;

  const plans = [
    nextExam && {
      id: 'full_next',
      price: 4900,
      title: '다음 시험까지',
      period: `${examLabel(nextExam)} 시험일까지`,
      desc: '전체 이론·기출·코딩 학습 무제한',
    },
    afterExam && {
      id: 'full_after',
      price: 7500,
      title: '다다음 시험까지',
      period: `${examLabel(afterExam)} 시험일까지`,
      desc: '전체 이론·기출·코딩 학습 무제한',
    },
    {
      id: 'coding',
      price: 2900,
      title: '코딩연습',
      period: '결제일부터 1개월',
      desc: '코드 실행기(Python·C·Java) + 코딩 개념문제',
    },
  ].filter(Boolean);

// 선택된 플랜이 사라졌으면(시험 1개뿐) 첫 플랜으로 보정
  useEffect(() => {
    // 시험 데이터를 아직 못 받아왔거나 플랜 목록이 없으면 기다림
    if (exams.length === 0 || plans.length === 0) return;

    // 현재 선택된 플랜이 사용 가능한 플랜 목록에 없다면, 첫 번째 사용 가능한 플랜으로 자동 변경
    const isValidPlan = plans.some(p => p.id === selectedPlan);
    if (!isValidPlan) {
      setSelectedPlan(plans[0].id);
    }
  }, [exams]); // 👈 의존성 배열에 'exams'만 남겨두어 시험 데이터가 로드될 때 딱 한 번만 검사하도록 제한합니다.

  const current = plans.find(p => p.id === selectedPlan) || plans[0];
  const referralLocked = !!savedReferral;

  const isCodingPlan = selectedPlan === 'coding';
  const paybacks = isCodingPlan
    ? [{ label: '친구 추천', amount: 1000 }]
    : [
        { label: '친구 추천', amount: 1000 },
        { label: '시험 합격 & 리뷰 작성', amount: 1500 },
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
    if (!depositorName.trim()) { // 👈 유효성 검사 추가
      setError('실제 입금하시는 분의 성함을 입력해주세요.');
      return;
    }
    
    if (submitting) return;
    setSubmitting(true);
    setError('');
    const referral = referralLocked ? null : (referralEmail.trim() || null);
    
    const { error: insertError } = await supabase.from('subscribe_requests').insert({
      user_id: userProfile?.id,
      name: userProfile?.name,
      email: userProfile?.email,
      plan: selectedPlan,
      referral_email: referral,
      depositor_name: depositorName.trim(), // 👈 DB 필드와 매칭하여 저장
      status: 'pending',
    });
    
    setSubmitting(false);
    if (insertError) {
      setError('요청 등록에 실패했어요. 잠시 후 다시 시도해주세요.');
      return;
    }
    if (referral) {
      setSavedReferral(referral);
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
            <div className="subscribe-pay-method disabled">토스페이 <span>준비중</span></div>
            <div className="subscribe-pay-method disabled">카카오페이 <span>준비중</span></div>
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
                  {copied && <span className="subscribe-copied">복사됨</span>}
                </button>
              </span>
            </div>
            <div className="subscribe-bank-row">
              <span className="subscribe-bank-key">예금주</span>
              <span className="subscribe-bank-val">{BANK_INFO.holder}</span>
            </div>
          </div>

          {/* 👈 입금자명 입력 필드 새로 조립 배치 */}
          <div style={{ marginTop: '16px' }}>
            <label className="subscribe-field-label" htmlFor="depositor-name">
              입금자명 <span className="required" style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              id="depositor-name"
              type="text"
              className="subscribe-input"
              placeholder="실제 입금자 성함을 입력하세요"
              value={depositorName}
              onChange={(e) => setDepositorName(e.target.value)}
            />
          </div>

          {current && (
            <p className="subscribe-note" style={{ marginTop: '12px' }}>
              위 계좌로 <strong>{current.price.toLocaleString()}원</strong>({current.title})을 입금해주시면 확인 후 활성화됩니다.
            </p>
          )}
        </section>

        <section className="subscribe-card subscribe-event-card">
          <div className="subscribe-event-badge">EVENT</div>
          <h3 className="subscribe-event-title">최대 <span>{totalPayback.toLocaleString()}원</span> 페이백!</h3>
          <ul className="subscribe-payback-list">
            {paybacks.map(p => (
              <li key={p.label}>
                <span className="pb-label">{p.label}</span>
                <span className="pb-amount">+{p.amount.toLocaleString()}원</span>
              </li>
            ))}
          </ul>
          <p className="subscribe-event-note">
            각 항목 1회만 지급 · 코딩연습 플랜은 친구 추천만 가능
          </p>
          <label className="subscribe-field-label" htmlFor="referral-email">
            추천 친구 이메일 {referralLocked ? <span className="optional">(등록 완료)</span> : <span className="optional">(선택 · 1회만 입력)</span>}
          </label>
          <input
            id="referral-email"
            type="email"
            className="subscribe-input"
            placeholder="추천한 친구의 이메일을 입력하세요"
            value={referralLocked ? savedReferral : referralEmail}
            onChange={(e) => setReferralEmail(e.target.value)}
            disabled={referralLocked}
          />
          {referralLocked && (
            <p className="subscribe-note">이미 추천 친구를 등록했어요. 추천은 1회만 가능합니다.</p>
          )}
        </section>

        {error && <div className="subscribe-error">{error}</div>}

        {submitted ? (
          <div className="subscribe-submitted">입금 확인 요청이 접수되었어요. 확인 후 구독이 활성화됩니다.</div>
        ) : (
          <button className="subscribe-submit-btn" onClick={handleSubmit} disabled={submitting || !current}>
            {submitting ? '처리중...' : `${current ? current.price.toLocaleString() + '원 ' : ''}입금 완료, 확인 요청`}
          </button>
        )}
      </div>
    </div>
  );
}