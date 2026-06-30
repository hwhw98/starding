import React, { useState } from 'react';
import { supabase } from '../config/supabaseClient';
import './SubscribePage.css';

const BANK_INFO = {
  bank: '국민은행',
  account: '45670101092358',
  holder: '정희원',
};

export default function SubscribePage({ onBack, userProfile }) {
  const [referralEmail, setReferralEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_INFO.account.replace(/-/g, ''));
    } catch {
      // clipboard unavailable — ignore
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    const { error: insertError } = await supabase.from('subscribe_requests').insert({
      user_id: userProfile?.id,
      name: userProfile?.name,
      email: userProfile?.email,
      referral_email: referralEmail.trim() || null,
      status: 'pending',
    });
    setSubmitting(false);
    if (insertError) {
      setError('요청 등록에 실패했어요. 잠시 후 다시 시도해주세요.');
      return;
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
                <button className="subscribe-copy-btn" onClick={copyAccount}>복사</button>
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
          <h3 className="subscribe-card-title">페이백 이벤트</h3>
          <p className="subscribe-event-desc">
            리뷰 작성 또는 친구 추천 시 <strong>2,000원 페이백</strong>을 받을 수 있어요.
          </p>
          <label className="subscribe-field-label" htmlFor="referral-email">
            추천 친구 이메일 <span className="optional">(선택)</span>
          </label>
          <input
            id="referral-email"
            type="email"
            className="subscribe-input"
            placeholder="추천한 친구의 이메일을 입력하세요"
            value={referralEmail}
            onChange={(e) => setReferralEmail(e.target.value)}
          />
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
