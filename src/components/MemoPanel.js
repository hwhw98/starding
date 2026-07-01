import React, { useState } from 'react';
import { supabase } from '../config/supabaseClient'; // 본인의 supabase client 경로

export default function MemoPanel() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(''); // 저장 및 불러오기 상태 알림용

  // 1. [저장하기] 버튼 함수
  const handleSave = async () => {
    setStatus('저장 중...');
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('로그인이 필요합니다.');
        return;
      }

      const { error } = await supabase
        .from('theory_memos')
        .upsert({
          user_id: user.id,
          content: text,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      setStatus('✅ DB에 안전하게 저장되었습니다!');
    } catch (error) {
      console.error(error);
      setStatus('❌ 저장 실패: ' + error.message);
    }
  };

  // 2. [불러오기] 버튼 함수
  const handleLoad = async () => {
    setStatus('불러오는 중...');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('로그인이 필요합니다.');
        return;
      }

      const { data, error } = await supabase
        .from('theory_memos')
        .select('content')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setText(data.content || '');
        setStatus('✅ 성공적으로 불러왔습니다!');
      } else {
        setStatus('ℹ️ 저장된 메모가 없습니다.');
      }
    } catch (error) {
      console.error(error);
      setStatus('❌ 불러오기 실패: ' + error.message);
    }
  };

  return (
    <div className="memo-panel">
      <textarea
        className="memo-editor"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="공부하면서 메모할 내용을 적으세요..."
        spellCheck={false}
      />
      
      {/* 하단 버튼 및 상태 표시 레이아웃 */}
      <div className="memo-actions" style={{ display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' }}>
        <button onClick={handleSave} className="memo-btn save-btn">
          <svg className="btn-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor">
            <path d="M480-480ZM240-120q-33 0-56.5-23.5T160-200v-560q0-33 23.5-56.5T240-840h480q33 0 56.5 23.5T830-760v560q0-33-23.5-56.5T720-120H240Zm0-80h240v-80H240v80Zm0-160h240l-120-120-120 120Zm0-120ZM240-760v400h480v-400H240Z"/>
          </svg>
          저장하기
        </button>
        <button onClick={handleLoad} className="memo-btn load-btn">
          <svg className="btn-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor">
            <path d="M240-120q-33 0-56.5-23.5T160-200v-560q0-33 23.5-56.5T240-840h480q33 0 56.5 23.5T800-760v200h-80v-200H240v560h480v-200h80v200q0-33-23.5-56.5T720-120H240Zm280-200-56-56 103-104H400v-80h167L464-664l56-56 200 200-200 200Z"/>
          </svg>
          불러오기
        </button>
        {status && <span className="memo-status" style={{ fontSize: '13px', color: '#666' }}>{status}</span>}
      </div>
    </div>
  );
}