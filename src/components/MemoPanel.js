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
        <button onClick={handleSave} className="memo-btn save-btn">저장하기</button>
        <button onClick={handleLoad} className="memo-btn load-btn">불러오기</button>
        {status && <span className="memo-status" style={{ fontSize: '13px', color: '#666' }}>{status}</span>}
      </div>
    </div>
  );
}