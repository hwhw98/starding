import React, { useState } from 'react';
import { CS_CRAM, NCS_CRAM } from '../config/gongiCramSheet';

function GongiCramContent() {
  const [tab, setTab] = useState('ncs');

  return (
    <div className="dk-content-flow">
      <div className="dk-page-header">
        <h1 className="dk-page-title">벼락치기</h1>
        <p className="dk-page-desc">
          시험 전 훑어보는 핵심 요약.<br />
          NCS는 한국산업인력공단 공식 가이드북 기준, 전공은 이론 단원에서 뽑은 고빈출 포인트입니다.
        </p>
      </div>

      <div className="sub-tabs-line" style={{ marginBottom: 20 }}>
        <button className={`sub-tab-line ${tab === 'ncs' ? 'active' : ''}`} onClick={() => setTab('ncs')}>NCS 벼락치기</button>
        <button className={`sub-tab-line ${tab === 'cs' ? 'active' : ''}`} onClick={() => setTab('cs')}>전공(컴퓨터일반) 벼락치기</button>
      </div>

      {tab === 'ncs' ? (
        NCS_CRAM.map(subject => (
          <section key={subject.id} id={`gcram-${subject.id}`} className="dk-section">
            <h3 className="dk-section-title">{subject.title}</h3>
            {subject.intro && <p className="cc-desc">{subject.intro}</p>}
            {subject.tips && subject.tips.length > 0 && (
              <ul className="cc-pitfall-list">
                {subject.tips.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            )}
            {subject.blocks.map((block, bi) => (
              <div key={bi} className="dk-subtitle-box">
                <h4 className="dk-section-subtitle">{block.heading}</h4>
                <ul className="cc-pitfall-list" style={{ marginTop: 10 }}>
                  {block.items.map((it, ii) => <li key={ii}>{it}</li>)}
                </ul>
              </div>
            ))}
          </section>
        ))
      ) : (
        CS_CRAM.map(sec => (
          <section key={sec.id} id={`gcram-${sec.id}`} className="dk-section">
            <h3 className="dk-section-title">{sec.title}</h3>
            {sec.note && <p className="cc-desc" style={{ color: 'var(--color-wrong)' }}>{sec.note}</p>}
            <div className="cheat-list">
              {sec.items.map((item, idx) => (
                <div key={idx} className="cheat-item">
                  <span className="cheat-term">{item.term}</span>
                  {item.desc && <div className="cheat-desc">{item.desc}</div>}
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

export default GongiCramContent;
