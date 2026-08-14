import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from './config/supabaseClient';

const DataContext = createContext(null);

export function useData() {
  return useContext(DataContext);
}

export function DataProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Supabase/PostgREST는 명시적 range 없이 select하면 응답을 기본 max-rows(보통 1000행)로
  // 잘라서 돌려준다 — written_exam_quiz가 1000행을 넘어서면서(현재 1800행) 뒤쪽 회차가
  // 통째로 안 보이는 문제가 있었음. 여기서 1000행씩 range로 끊어 끝까지 모아온다.
  async function fetchAllRows(queryFactory) {
    const PAGE_SIZE = 1000;
    let all = [];
    let from = 0;
    while (true) {
      const { data, error } = await queryFactory().range(from, from + PAGE_SIZE - 1);
      if (error) return { data: null, error };
      all = all.concat(data || []);
      if (!data || data.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }
    return { data: all };
  }

  async function fetchAll() {
    const [
      { data: theories },
      { data: sections },
      { data: contents },
      { data: quizRows },
      { data: codingTheories },
      { data: codingRows },
      { data: histRows },
      { data: conceptRows },
      { data: writtenExamRows },
    ] = await Promise.all([
      fetchAllRows(() => supabase.from('theory').select('*').eq('is_active', true).order('display_order')),
      fetchAllRows(() => supabase.from('theory_section').select('*').eq('is_active', true).order('theory_id').order('display_order')),
      fetchAllRows(() => supabase.from('theory_content').select('*').eq('is_active', true).order('section_id').order('display_order')),
      fetchAllRows(() => supabase.from('theory_quiz').select('*').eq('is_active', true).order('id')),
      fetchAllRows(() => supabase.from('coding_theory').select('*').eq('is_active', true).order('display_order')),
      fetchAllRows(() => supabase.from('coding_quiz').select('*').eq('is_active', true).order('unit_id').order('id')),
      fetchAllRows(() => supabase.from('hist_coding_quiz').select('*').eq('is_active', true).order('id')),
      fetchAllRows(() => supabase.from('concept_quiz').select('*').eq('is_active', true).order('id')),
      fetchAllRows(() => supabase.from('written_exam_quiz').select('*').eq('is_active', true).order('exam').order('question_no')),
    ]);

    // theory.json 형식 재구성
    const theoryData = {
      units: (theories || []).map(t => ({
        id: t.id,
        title: t.title,
        sections: (sections || []).filter(s => s.theory_id === t.id).map(s => ({
          id: s.id,
          title: s.title,
          sub_category: s.sub_category || null,
          contents: (contents || []).filter(c => c.section_id === s.id).map(c => ({
            heading: c.heading,
            body: c.body || '',
            mnemonic: c.mnemonic || '',
            keywords: c.keywords || [],
            hist_keywords: c.hist_keywords || [],
            description: c.description || '',
            sub: c.sub || '',
            content_type: c.content_type || 'text',
          })),
        })),
      })),
    };

    // theoryQuiz.json 형식 재구성
    // chapter_id 204~209 는 코딩 기출 문제 — theory_quiz 에서 제외 (DB 정정 전 임시)
    const CODING_MISPLACED_IDS = new Set([204, 205, 206, 207, 208, 209]);
    const quizData = {
      chapters: (quizRows || []).filter(row => !CODING_MISPLACED_IDS.has(row.chapter_id)).map(row => ({
        id: row.chapter_id,
        dbId: row.id,
        title: `${row.exam} Q${row.chapter_id}`,
        exam: row.exam || '',
        theory_id: row.theory_id,
        questions: [{
          id: 1,
          question: row.question,
          answer: row.answer,
          answer_check: row.answer_check || null,
          answer_check_mode: row.answer_check_mode || null,
          hint: row.hint || '',
          explanation: row.explanation || '',
          tables: row.tables || null,
          image: row.image || null,
          bogi_items: row.bogi_items || null,
          bogi_cols: row.bogi_cols || null,
          bogi_label_style: row.bogi_label_style || null,
          question_type: row.question_type || 'subjective',
          choices: row.choices || null,
        }],
      })),
    };

    // unitNames, quizUnitMap 재구성
    const unitNames = (theories || []).map(t => `${t.id}. ${t.title}`);

    const quizUnitMap = {};
    (quizRows || []).forEach(row => {
      if (row.theory_id) {
        quizUnitMap[row.chapter_id] = parseInt(row.theory_id);
      }
    });

    const unitQuizCount = {};
    Object.values(quizUnitMap).forEach(u => {
      unitQuizCount[u] = (unitQuizCount[u] || 0) + 1;
    });

    const getUnitQuizCount = (unitNum) => unitQuizCount[unitNum] || 0;
    const getQuizUnit = (chapterId) => quizUnitMap[chapterId] || null;
    const getQuizzesForUnit = (unitNum) =>
      quizData.chapters.filter(ch => quizUnitMap[ch.id] === unitNum);

    // coding_theory.json 형식 재구성
    const codingTheory = {
      chapters: (codingTheories || []).map(ct => ({
        id: ct.id,
        title: ct.title,
        content: ct.content || '',
        keywords: ct.keywords || [],
        language: ct.language || 'common',
      })),
    };

    // codingQuiz.json 형식 재구성 (unit별 그룹)
    const unitMap = {};
    (codingRows || []).forEach(row => {
      if (!unitMap[row.unit_id]) {
        unitMap[row.unit_id] = {
          id: row.unit_id,
          title: row.unit_title,
          language: row.language,
          problems: [],
        };
      }
      unitMap[row.unit_id].problems.push({
        id: row.id,
        level: row.level || '',
        code: row.code,
        answer: row.answer,
        answer_check: row.answer_check || null,
        answer_check_mode: row.answer_check_mode || null,
        explanation: row.explanation || '',
      });
    });
    const codingData = {
      units: Object.values(unitMap).sort((a, b) => a.id - b.id),
    };

    // histCodingQuiz.json 형식 재구성 (chapter별 그룹)
    const histMap = {};
    (histRows || []).forEach(row => {
      if (!histMap[row.chapter_id]) {
        histMap[row.chapter_id] = {
          id: row.chapter_id,
          dbId: row.id,
          title: `${row.exam} Q${row.chapter_id}`,
          exam: row.exam || '',
          language: row.language || '',
          questions: [],
        };
      }
      histMap[row.chapter_id].questions.push({
        id: row.id,
        instruction: row.instruction || '',
        code: row.code || '',
        question: row.question,
        answer: row.answer,
        answer_check: row.answer_check || null,
        answer_check_mode: row.answer_check_mode || null,
        hint: row.hint || '',
        explanation: row.explanation || '',
        image: row.image || null,
      });
    });
    const histCoding = {
      chapters: Object.values(histMap).sort((a, b) => a.id - b.id),
    };

    const theoryQuizDbMap = {};
    (quizRows || []).forEach(row => { theoryQuizDbMap[row.chapter_id] = row.id; });

    const histCodingDbMap = {};
    (histRows || []).forEach(row => {
      if (!histCodingDbMap[row.chapter_id]) histCodingDbMap[row.chapter_id] = row.id;
    });

    function parseStateId(stateId) {
      const parts = stateId.split('-');
      if (parts[0] === 'tq') {
        return { quiz_type: 'theory', question_id: theoryQuizDbMap[parseInt(parts[1])] || 0 };
      } else if (parts[0] === 'cp') {
        return { quiz_type: 'coding', question_id: parseInt(parts[2]) };
      } else if (parts[0] === 'hc') {
        return { quiz_type: 'hist_coding', question_id: histCodingDbMap[parseInt(parts[1])] || 0 };
      } else if (parts[0] === 'we') {
        const row = (writtenExamRows || []).find(r => r.exam === parts[1] && r.question_no === parseInt(parts[2]));
        return row ? { quiz_type: 'written_exam', question_id: row.id } : null;
      }
      return null;
    }

    function dbIdToStateId(quiz_type, question_id) {
      if (quiz_type === 'theory') {
        const row = (quizRows || []).find(r => r.id === question_id);
        return row ? `tq-${row.chapter_id}-1` : null;
      } else if (quiz_type === 'coding') {
        const row = (codingRows || []).find(r => r.id === question_id);
        return row ? `cp-${row.unit_id}-${row.id}` : null;
      } else if (quiz_type === 'hist_coding') {
        const row = (histRows || []).find(r => r.id === question_id);
        return row ? `hc-${row.chapter_id}-1` : null;
      } else if (quiz_type === 'written_exam') {
        const row = (writtenExamRows || []).find(r => r.id === question_id);
        return row ? `we-${row.exam}-${row.question_no}` : null;
      }
      return null;
    }

    const sectionQuizCount = {};
    (quizRows || []).forEach(row => {
      if (row.section_id) {
        sectionQuizCount[row.section_id] = (sectionQuizCount[row.section_id] || 0) + 1;
      }
    });
    const getSectionQuizCount = (sectionId) => sectionQuizCount[sectionId] || 0;

    const conceptQuizBySection = {};
    (conceptRows || []).forEach(row => {
      const sid = row.section_id;
      if (!sid) return;
      if (!conceptQuizBySection[sid]) conceptQuizBySection[sid] = [];
      conceptQuizBySection[sid].push({
        id: row.id,
        question: row.question,
        answer: row.answer,
        answer_check: row.answer_check || null,
        answer_check_mode: row.answer_check_mode || null,
        hint: row.hint || '',
        explanation: row.explanation || '',
      });
    });

    // written_exam_quiz.json 형식 재구성 (필기기출 전체회차 — theory_quiz와 완전 별개, exam 기준 그룹핑)
    const writtenExamMap = {};
    (writtenExamRows || []).forEach(row => {
      if (!writtenExamMap[row.exam]) {
        writtenExamMap[row.exam] = { exam: row.exam, examLabel: row.exam_label, questions: [] };
      }
      writtenExamMap[row.exam].questions.push({
        id: row.id,
        question_no: row.question_no,
        subject: row.subject || '',
        question: row.question,
        question_type: row.question_type || 'multiple_choice',
        choices: row.choices || null,
        answer: row.answer || '',
        explanation: row.explanation || '',
        image: row.image || null,
        keywords: row.keywords || [],
      });
    });
    const writtenExamData = {
      rounds: Object.values(writtenExamMap).sort((a, b) => a.exam.localeCompare(b.exam)),
    };

    setData({
      theoryData,
      quizData,
      codingData,
      codingTheory,
      histCoding,
      writtenExamData,
      unitNames,
      quizUnitMap,
      getUnitQuizCount,
      getQuizUnit,
      getQuizzesForUnit,
      getSectionQuizCount,
      conceptQuizBySection,
      parseStateId,
      dbIdToStateId,
      refetch: fetchAll,
    });
    setLoading(false);
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        height: '100vh', background: '#0f172a', color: '#94a3b8',
      }}>
        데이터 로딩중...
      </div>
    );
  }

  return (
    <DataContext.Provider value={data}>
      {children}
    </DataContext.Provider>
  );
}
