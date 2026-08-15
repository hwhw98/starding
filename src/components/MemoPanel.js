import React, { useState } from 'react';
import { supabase } from '../config/supabaseClient'; // 제공해주신 올바른 경로 반영

export default function MemoPanel() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(''); // 저장 및 불러오기 상태 알림용

  // 1. [저장하기] 버튼 함수
  const handleSave = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setStatus('로그인이 필요합니다.');
        return;
      }

      // user_id 유니크 제약이 없어도 동작하도록: 있으면 update, 없으면 insert
      const now = new Date().toISOString();
      const { data: existing, error: selErr } = await supabase
        .from('theory_memos')
        .select('id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();
      if (selErr) throw selErr;

      if (existing) {
        const confirmed = window.confirm('기존의 메모를 삭제하고 새 메모를 저장하시겠습니까?\n기존의 메모를 불러오시려면 "불러오기"로 가져오세요.');
        if (!confirmed) {
          setStatus('');
          return;
        }
      }

      setStatus('저장 중...');

      let error;
      if (existing) {
        ({ error } = await supabase
          .from('theory_memos')
          .update({ content: text, updated_at: now })
          .eq('user_id', user.id));
      } else {
        ({ error } = await supabase
          .from('theory_memos')
          .insert({ user_id: user.id, content: text, updated_at: now }));
      }
      if (error) throw error;
      setStatus('저장되었습니다.');
    } catch (error) {
      console.error(error);
      setStatus('저장 실패: ' + (error.message || error.code || '알 수 없는 오류'));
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
        setStatus('성공적으로 불러왔습니다.');
      } else {
        setStatus('저장된 메모가 없습니다.');
      }
    } catch (error) {
      console.error(error);
      setStatus('불러오기 실패: ' + (error.message || error.code || '알 수 없는 오류'));
    }
  };

  // 요청하신 미니멀 아이콘 버튼 공통 스타일 오브젝트
  const iconBtnStyle = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2px',
    borderRadius: 'var(--r-sm)',
    border: '1px solid var(--border)',
    background: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    lineHeight: '0',
    transition: 'all 0.15s ease'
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
      <div className="memo-actions" style={{ display: 'flex', gap: '6px', marginTop: '8px', alignItems: 'center', padding: '1px 5px' }}>
        
        {/* 1. 저장하기 버튼 */}
        <button 
          onClick={handleSave} 
          className="memo-btn save-btn" 
          title="저장하기"
          style={iconBtnStyle}
        >
          <svg className="btn-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor" style={{ width: '24px', height: '24px' }}>
            <path d="M480-480ZM240-120q-33 0-56.5-23.5T160-200v-560q0-33 23.5-56.5T240-840h480q33 0 56.5 23.5T830-760v560q0-33-23.5-56.5T720-120H240Zm0-80h240v-80H240v80Zm0-160h240l-120-120-120 120Zm0-120ZM240-760v400h480v-400H240Z"/>
          </svg>
        </button>

        {/* 2. 불러오기 버튼 */}
        <button 
          onClick={handleLoad} 
          className="memo-btn load-btn" 
          title="불러오기"
          style={iconBtnStyle}
        >
          <svg className="btn-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor" style={{ width: '24px', height: '24px' }}>
            <path d="M240-120q-33 0-56.5-23.5T160-200v-560q0-33 23.5-56.5T240-840h480q33 0 56.5 23.5T800-760v200h-80v-200H240v560h480v-200h80v200q0-33-23.5-56.5T720-120H240Zm280-200-56-56 103-104H400v-80h167L464-664l56-56 200 200-200 200Z"/>
          </svg>
        </button>

        {/* 상태 메시지 - 이모지 및 삼항연산자 제거 완료 */}
        {status && (
          <span 
            className="memo-status" 
            style={{ 
              fontSize: '12px', 
              color: 'var(--text-muted)',
              marginLeft: '4px'
            }}
          >
            {status}
          </span>
        )}
      </div>
    </div>
  );
}