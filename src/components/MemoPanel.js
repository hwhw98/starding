import React, { useState, useEffect } from 'react';

export default function MemoPanel() {
  const [text, setText] = useState(() => {
    try { return localStorage.getItem('theoryMemo') || ''; } catch { return ''; }
  });

  useEffect(() => {
    localStorage.setItem('theoryMemo', text);
  }, [text]);

  return (
    <div className="memo-panel">
      <textarea
        className="memo-editor"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="공부하면서 메모할 내용을 적으세요..."
        spellCheck={false}
      />
    </div>
  );
}
