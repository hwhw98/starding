const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://rudjuoczjqadasgzogzk.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZGp1b2N6anFhZGFzZ3pvZ3prIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQxNTI2NiwiZXhwIjoyMDk3OTkxMjY2fQ.Y6oa3N0f2Yrq6IDHbjrbaeDw0gLxYgC_zNh3E2RXL8g';

const WebSocket = require('ws');
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  realtime: { transport: WebSocket },
});

const quiz = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'data', 'theoryQuiz.json'), 'utf-8'));

async function migrate() {
  let updated = 0;
  for (const ch of quiz.chapters) {
    const q = ch.questions?.[0];
    if (!q?.tables || q.tables.length === 0) continue;

    const { error } = await supabase
      .from('theory_quiz')
      .update({ tables: q.tables })
      .eq('chapter_id', ch.id);

    if (error) {
      console.error(`chapter_id=${ch.id} 실패:`, error.message);
    } else {
      console.log(`chapter_id=${ch.id} → ${q.tables.length}개 표 업로드`);
      updated++;
    }
  }
  console.log(`\n완료: ${updated}개 문제에 표 데이터 추가`);
}

migrate();
