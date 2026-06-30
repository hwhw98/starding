import React, { useState } from 'react';
import { supabase } from '../config/supabaseClient';
import './LoginPage.css';

function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-card">
          <img className="login-logo" src="/favicon.ico" alt="logo" />
          <h1 className="login-title">정처기<span style={{ color: 'var(--accent, #06b6d4)' }}> Certy</span></h1>
          <p className="login-subtitle">정보처리기사 기출문제 · 이론 학습 · 코딩테스트 연습 플랫폼</p>

          <button className="login-google" onClick={handleGoogleLogin} disabled={loading}>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {loading ? '로그인 중...' : 'Google로 로그인'}
          </button>

          {error && <p className="login-error">{error}</p>}
        </div>
      </section>

      <section className="landing-features">
        <h2 className="landing-section-title">정처기Certy로 할 수 있는 것</h2>
        <div className="landing-feature-grid">
          <div className="landing-feature-card">
            <span className="landing-feature-icon">📖</span>
            <h3>이론 학습</h3>
            <p>정보처리기사 출제 단원별로 정리된 이론을 단원별 또는 출제빈도별로 학습할 수 있습니다.</p>
          </div>
          <div className="landing-feature-card">
            <span className="landing-feature-icon">📝</span>
            <h3>기출문제</h3>
            <p>회차별 기출문제를 풀어보고 해설을 바로 확인하며 약점을 점검할 수 있습니다.</p>
          </div>
          <div className="landing-feature-card">
            <span className="landing-feature-icon">💻</span>
            <h3>코딩테스트 연습</h3>
            <p>C/Java/Python 코딩 문제와 코드 실행기로 정보처리기사 코딩 영역을 직접 연습합니다.</p>
          </div>
        </div>
      </section>

      <section className="landing-sample">
        <h2 className="landing-section-title">예시 문제로 미리 살펴보기</h2>
        <div className="landing-sample-card">
          <span className="landing-sample-label">예시 문제</span>
          <p className="landing-sample-question">소프트웨어 개발 단계 중 사용자의 요구사항을 분석하여 시스템이 수행해야 할 기능을 정의하는 단계는 무엇인가?</p>
          <p className="landing-sample-answer">정답 및 해설은 로그인 후 확인할 수 있습니다.</p>
        </div>
      </section>

      <footer className="landing-footer">© 2026 정처기Certy</footer>
    </div>
  );
}

export default LoginPage;
