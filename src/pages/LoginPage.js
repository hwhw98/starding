import React, { useState } from 'react';
import { supabase } from '../config/supabaseClient';
import './LoginPage.css';

// 카드별 캡처 이미지 — public/landing/ 폴더에 같은 이름으로 넣거나 경로를 바꿔 쓰세요.
const CAPS = [
  {
    num: '01',
    tag: '이론',
    title: '이론 학습',
    desc: '출제 단원별·출제빈도별로 정리된 이론을 흐름에 맞춰 학습합니다.',
    img: '/landing/theory.png',
    placeholder: '이론 학습 화면 캡처',
  },
  {
    num: '02',
    tag: '기출',
    title: '기출문제',
    desc: '회차별 기출을 풀고 해설을 바로 확인하며 약점을 점검합니다.',
    img: '/landing/exam.png',
    placeholder: '기출문제 화면 캡처',
  },
  {
    num: '03',
    tag: '코딩',
    title: '코딩 연습',
    desc: 'C·Java·Python 문제와 코드 실행기로 코딩 영역을 직접 연습합니다.',
    img: '/landing/coding.png',
    placeholder: '코딩 연습 화면 캡처',
  },
  {
    num: '04',
    tag: '오답',
    title: '오답관리',
    desc: '틀린 문제만 모아서 다시 풀고, 오답 현황을 한눈에 확인하며 약점을 좁혀갑니다.',
    img: '/landing/wrong.png',
    placeholder: '오답관리 화면 캡처',
  },
];

function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        // 크롬에 이미 로그인된 구글 계정이 있어도 매번 계정 선택 화면을 띄워서
        // 다른 계정으로 로그인할 수 있게 함 (기본값이면 기존 세션으로 자동 로그인돼버림)
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* 상단 바 */}
      <header className="login-topbar">
        <div className="login-brand">
          <img className="login-logo" src="/favicon.ico" alt="logo" />
          <span className="login-brand-name">정처기<span className="accent"> Certy</span></span>
        </div>
        <span className="login-topbar-tag">정보처리기사 학습 플랫폼</span>
      </header>

      {/* 본문 : 왼쪽 로그인 / 오른쪽 세 가지 카드 */}
      <section className="login-main">
        {/* 왼쪽 : 로그인 */}
        <div className="login-pane">
          <h1 className="login-title">기출과 이론, 코딩까지<br />한 곳에서.</h1>
          <p className="login-subtitle">
            계정으로 로그인하면 학습 진도와 오답이 저장됩니다.<br />
            구글 계정으로 5초 만에 <strong>시작하세요.</strong>
          </p>

          <div className="login-goal-box">
            <p className="login-goal">준비 기간 목표 — <strong>전공자 3일 · 비전공자 10일</strong></p>
            <p className="login-goal-note">회차 난이도에 따라 준비 기간은 달라질 수 있어요</p>
          </div>

          <button className="login-google" onClick={handleGoogleLogin} disabled={loading}>
            <svg viewBox="0 0 24 24" width="19" height="19">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {loading ? '로그인 중...' : 'Google로 로그인'}
          </button>

          {error && <p className="login-error">{error}</p>}

          <p className="login-terms">로그인 시 이용약관 및 개인정보 처리방침에 동의합니다.</p>
        </div>

        {/* 오른쪽 : 세 가지 카드 */}
        <div className="login-features">
          <div className="login-features-head">
            <h2>정처기Certy로 할 수 있는 것</h2>
            <span>학습 모드</span>
          </div>

          {CAPS.map((cap) => (
            <div className="cap-card" key={cap.num}>
              <div className="cap-thumb" data-placeholder={cap.placeholder}>
                <img
                  src={cap.img}
                  alt={cap.title}
                  onError={(e) => { e.currentTarget.style.opacity = 0; }}
                />
              </div>
              <div className="cap-body">
                <div className="cap-meta">
                  <span className="cap-num">{cap.num}</span>
                  <span className="cap-tag">{cap.tag}</span>
                </div>
                <h3 className="cap-title">{cap.title}</h3>
                <p className="cap-desc">{cap.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="login-footer">© Allcerty, 2026 정처기Certy, 문의: contact@allcerty.com, 카톡문의: https://open.kakao.com/o/s2QljSBi</footer>
    </div>
  );
}

export default LoginPage;
