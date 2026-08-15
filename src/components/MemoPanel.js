import React, { useState } from 'react';
import { supabase } from '../config/supabaseClient'; // 제공해주신 올바른 경로 반영

export default function MemoPanel() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(''); // 저장 및 불러오기 상태 알림용
  // 기존 메모가 있을 때, 덮어쓸지 기존 걸 불러올지 물어보는 모달용 대기 정보
  const [pendingSave, setPendingSave] = useState(null); // { user, now } | null
  // 이번 세션에서 한 번이라도 불러오기/저장을 해서 현재 DB 내용을 이미 확인했는지 —
  // 확인한 적이 있으면 이후 저장부터는 덮어쓰기 확인 모달을 다시 띄우지 않는다.
  const [hasSyncedOnce, setHasSyncedOnce] = useState(false);

  const saveMemo = async (user, isUpdate, now) => {
    setStatus('저장 중...');
    try {
      let error;
      if (isUpdate) {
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
      setHasSyncedOnce(true);
      setStatus('저장되었습니다.');
    } catch (error) {
      console.error(error);
      setStatus('저장 실패: ' + (error.message || error.code || '알 수 없는 오류'));
    }
  };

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

      if (existing && !hasSyncedOnce) {
        setPendingSave({ user, now });
        return;
      }

      await saveMemo(user, !!existing, now);
    } catch (error) {
      console.error(error);
      setStatus('저장 실패: ' + (error.message || error.code || '알 수 없는 오류'));
    }
  };

  const confirmOverwrite = () => {
    if (!pendingSave) return;
    const { user, now } = pendingSave;
    setPendingSave(null);
    saveMemo(user, true, now);
  };

  const confirmLoadInstead = () => {
    setPendingSave(null);
    handleLoad();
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

      setHasSyncedOnce(true);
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

      {pendingSave && (
        <div className="memo-conflict-overlay" onClick={() => setPendingSave(null)}>
          <div className="memo-conflict-panel" onClick={(e) => e.stopPropagation()}>
            <p className="memo-conflict-text">이미 저장된 메모가 있습니다. 어떻게 할까요?</p>
            <div className="memo-conflict-actions">
              <button className="memo-conflict-btn memo-conflict-btn-primary" onClick={confirmOverwrite}>
                새 메모 저장
              </button>
              <button className="memo-conflict-btn memo-conflict-btn-secondary" onClick={confirmLoadInstead}>
                기존 메모 불러오기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}