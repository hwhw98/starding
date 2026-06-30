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

const referralKey = (userId) => `certy_referral_${userId || 'anon'}`;

export default function SubscribePage({ onBack, userProfile }) {
  const [savedReferral, setSavedReferral] = useState(() => localStorage.getItem(referralKey(userProfile?.id)) || '');
  const [referralEmail, setReferralEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [nextExam, setNextExam] = useState(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    supabase.from('exam_schedule')
      .select('exam_name, exam_date')
      .eq('cert', '정처기')
      .eq('is_active', true)
      .gte('exam_date', today)
      .order('exam_date', { ascending: true })
      .limit(1)
      .then(({ data }) => setNextExam((data && data[0]) || null));
  }, []);

  const referralLocked = !!savedReferral;

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_INFO.account.replace(/-/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — ignore
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    const referral = referralLocked ? null : (referralEmail.trim() || null);
    const { error: insertError } = await supabase.from('subscribe_requests').insert({
      user_id: userProfile?.id,
      name: userProfile?.name,
      email: userProfile?.email,
      referral_email: referral,
      status: 'pending',
    });
    setSubmitting(false);
    if (insertError) {
      setError('요청 등록에 실패했어요. 잠시 후 다시 시도해주세요.');
      return;
    }
    if (referral) {
      localStorage.setItem(referralKey(userProfile?.id), referral);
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
        <section className="subscribe-card subscribe-price-card">
          <div className="subscribe-price-label">정처기Certy 구독</div>
          <div className="subscribe-price">4,900<span>원</span></div>
          <p className="subscribe-price-desc">전체 이론·기출·코딩테스트 무제한 이용</p>
          {nextExam && (
            <div className="subscribe-period">
              다음 시험일까지 이용 · {nextExam.exam_name || new Date(nextExam.exam_date).toLocaleDateString('ko-KR')}
            </div>
          )}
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
          <p className="subscribe-note">위 계좌로 4,900원을 입금해주시면 확인 후 구독이 활성화됩니다.</p>
        </section>

        <section className="subscribe-card subscribe-event-card">
          <div className="subscribe-event-badge">EVENT</div>
          <h3 className="subscribe-event-title">친구 추천하고 <span>2,000원</span> 페이백!</h3>
          <p className="subscribe-event-desc">
            리뷰 작성 또는 친구 추천 시 <strong>2,000원</strong>을 돌려드려요.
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
          <button className="subscribe-submit-btn" onClick={handleSubmit} disabled={submitting}>
            {submitting ? '처리중...' : '입금 완료, 확인 요청'}
          </button>
        )}
      </div>
    </div>
  );
}
