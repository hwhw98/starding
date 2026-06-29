import { useState, useEffect, useCallback, useRef } from 'react';
import { supabaseAdmin } from './supabaseAdmin';

export function useStudySync(userProfile, data) {
  const [problemStates, setProblemStates] = useState({});
  const [userAnswers, setUserAnswers] = useState({});
  const [starredProblems, setStarredProblems] = useState(new Set());
  const [loaded, setLoaded] = useState(false);
  const userId = userProfile?.id;
  const { parseStateId, dbIdToStateId } = data;
  const pendingSaves = useRef([]);
  const saveTimer = useRef(null);

  // DB에서 로드
  useEffect(() => {
    if (!userId) return;
    loadFromDb();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function loadFromDb() {
    const [solveRes, wrongRes, answersRes] = await Promise.all([
      supabaseAdmin.from('solve_hist').select('quiz_type, question_id, is_correct, selected_answer')
        .eq('user_id', userId).order('solved_at', { ascending: false }),
      supabaseAdmin.from('wrong_notes').select('quiz_type, question_id')
        .eq('user_id', userId),
      Promise.resolve(null),
    ]);

    const states = {};
    const answers = {};
    const seen = new Set();

    // solve_hist에서 최신 상태 추출 (solved_at DESC 정렬됨)
    if (solveRes.data) {
      for (const row of solveRes.data) {
        const key = `${row.quiz_type}-${row.question_id}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const stateId = dbIdToStateId(row.quiz_type, row.question_id);
        if (!stateId) continue;

        states[stateId] = row.is_correct ? 'correct' : 'wrong';
        if (row.selected_answer) answers[stateId] = row.selected_answer;
      }
    }

    // wrong_notes → starred (별) 목록
    const starred = new Set();
    if (wrongRes.data) {
      for (const row of wrongRes.data) {
        const stateId = dbIdToStateId(row.quiz_type, row.question_id);
        if (stateId) starred.add(stateId);
      }
    }
    setStarredProblems(starred);

    // localStorage에서 triangle 상태 복원 (DB에 없는 상태)
    try {
      const local = JSON.parse(localStorage.getItem('problemStates') || '{}');
      for (const [id, state] of Object.entries(local)) {
        if (state === 'triangle' && !states[id]) states[id] = 'triangle';
      }
    } catch {}

    setProblemStates(states);
    setUserAnswers(answers);
    setLoaded(true);
  }

  const updateState = useCallback((stateId, state) => {
    setProblemStates(prev => {
      const next = { ...prev, [stateId]: state };
      localStorage.setItem('problemStates', JSON.stringify(next));
      return next;
    });

    if (!userId) return;
    const parsed = parseStateId(stateId);
    if (!parsed || !parsed.question_id) return;

    if (state === 'correct' || state === 'wrong' || state === 'triangle') {
      supabaseAdmin.from('solve_hist').insert({
        user_id: userId,
        quiz_type: parsed.quiz_type,
        question_id: parsed.question_id,
        is_correct: state === 'correct',
        selected_answer: '',
      }).then(() => {});

      if (state === 'wrong' || state === 'triangle') {
        setStarredProblems(prev => new Set(prev).add(stateId));
        supabaseAdmin.from('wrong_notes').upsert({
          user_id: userId,
          quiz_type: parsed.quiz_type,
          question_id: parsed.question_id,
        }, { onConflict: 'user_id,quiz_type,question_id' }).then(() => {});
      }

      updateProgress(parsed.quiz_type);
    }
  }, [userId, parseStateId]);

  const saveUserAnswer = useCallback((stateId, answer) => {
    setUserAnswers(prev => {
      const next = { ...prev, [stateId]: answer };
      localStorage.setItem('userAnswers', JSON.stringify(next));
      return next;
    });
  }, []);

  const cycleState = useCallback((stateId) => {
    const states = ['none', 'correct', 'triangle', 'wrong'];
    const current = problemStates[stateId] || 'none';
    const next = states[(states.indexOf(current) + 1) % states.length];
    updateState(stateId, next);
  }, [problemStates, updateState]);

  async function updateProgress(quizType) {
    if (!userId) return;
    const courseType = quizType === 'theory' ? 'theory' : 'coding';

    const { count: totalCount } = await supabaseAdmin
      .from(quizType === 'theory' ? 'theory_quiz' : quizType === 'coding' ? 'coding_quiz' : 'hist_coding_quiz')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true);

    const { data: solved } = await supabaseAdmin
      .from('solve_hist')
      .select('question_id')
      .eq('user_id', userId)
      .eq('quiz_type', quizType)
      .eq('is_correct', true);

    const uniqueSolved = new Set((solved || []).map(r => r.question_id)).size;
    const percent = totalCount > 0 ? Math.round((uniqueSolved / totalCount) * 10000) / 100 : 0;

    await supabaseAdmin.from('study_progress').upsert({
      user_id: userId,
      course_type: courseType,
      completed_percent: percent,
      last_studied_at: new Date().toISOString(),
    }, { onConflict: 'user_id,course_type' });
  }

  const unstarProblem = useCallback((stateId) => {
    setStarredProblems(prev => {
      const next = new Set(prev);
      next.delete(stateId);
      return next;
    });
    if (!userId) return;
    const parsed = parseStateId(stateId);
    if (!parsed) return;
    supabaseAdmin.from('wrong_notes').delete()
      .eq('user_id', userId)
      .eq('quiz_type', parsed.quiz_type)
      .eq('question_id', parsed.question_id)
      .then(() => {});
  }, [userId, parseStateId]);

  return { problemStates, userAnswers, updateState, saveUserAnswer, cycleState, starredProblems, unstarProblem, loaded };
}
