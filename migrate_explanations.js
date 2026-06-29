const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://rudjuoczjqadasgzogzk.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZGp1b2N6anFhZGFzZ3pvZ3prIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQxNTI2NiwiZXhwIjoyMDk3OTkxMjY2fQ.Y6oa3N0f2Yrq6IDHbjrbaeDw0gLxYgC_zNh3E2RXL8g';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

function extractComments(text) {
  if (!text) return { cleaned: text, explanation: '' };

  const lines = text.split('\n');
  const comments = [];
  const cleanedLines = [];

  for (const line of lines) {
    const match = line.match(/^(.*?)\s*\/\/\s*(.+)$/);
    if (match && !match[2].includes('include') && !line.trim().startsWith('//')) {
      cleanedLines.push(match[1].trimEnd());
      comments.push(match[2].trim());
    } else if (line.trim().startsWith('//')) {
      comments.push(line.trim().replace(/^\/\/\s*/, ''));
    } else {
      cleanedLines.push(line);
    }
  }

  return {
    cleaned: cleanedLines.join('\n'),
    explanation: comments.join('\n'),
  };
}

async function main() {
  const { data: quizzes, error } = await supabase
    .from('hist_coding_quiz')
    .select('id, question')
    .order('id');

  if (error) { console.error(error.message); return; }

  let updated = 0;
  for (const q of quizzes) {
    if (!q.question || !q.question.includes('//')) continue;

    const { cleaned, explanation } = extractComments(q.question);
    if (!explanation) continue;

    const { error: updateErr } = await supabase
      .from('hist_coding_quiz')
      .update({ question: cleaned, explanation })
      .eq('id', q.id);

    if (updateErr) {
      console.error(`ID ${q.id} 실패:`, updateErr.message);
    } else {
      console.log(`ID ${q.id}: 해설 ${explanation.split('\n').length}줄 추출`);
      updated++;
    }
  }

  console.log(`\n완료: ${updated}건 업데이트`);
}

main();
