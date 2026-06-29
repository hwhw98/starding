const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://rudjuoczjqadasgzogzk.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZGp1b2N6anFhZGFzZ3pvZ3prIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQxNTI2NiwiZXhwIjoyMDk3OTkxMjY2fQ.Y6oa3N0f2Yrq6IDHbjrbaeDw0gLxYgC_zNh3E2RXL8g';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
const dataDir = path.join(__dirname, 'src', 'data');

function readJSON(f) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf-8'));
}

const quizUnitMap = {
  1:5, 2:5, 3:12, 4:7, 5:2, 6:11, 7:9, 8:11, 9:2, 10:9,
  11:11, 12:1, 13:7, 14:4, 15:2, 16:4, 17:8, 18:12, 19:5, 20:1,
  21:8, 22:8, 23:9, 24:7, 25:4, 26:11, 27:8, 28:5, 29:9, 30:6,
  31:11, 32:11, 33:2, 34:12, 35:1, 36:8, 37:11, 38:11, 39:7, 40:8,
  41:8, 42:2, 43:10, 44:7, 45:2, 46:6, 47:5, 48:10, 49:8, 50:11,
  51:4, 52:1, 53:8, 54:9, 55:11, 56:11, 57:11, 58:2, 59:11, 60:7,
  61:7, 62:8, 63:11, 64:9, 65:11, 66:2, 67:1, 68:5, 69:8, 70:2,
  71:7, 72:7, 73:11, 74:11, 75:5, 76:8, 77:2, 78:9, 79:4, 80:9,
  81:11, 82:6, 83:8, 84:2, 85:8, 86:8, 87:9, 88:7, 89:8, 90:4,
  91:11, 92:4, 93:8, 94:1, 95:7, 96:9, 97:8, 98:11, 99:4, 100:11,
  101:1, 102:7, 103:7, 104:9, 105:8, 106:1, 107:4, 108:8, 109:6, 110:7,
  111:2, 112:8, 113:2, 114:11, 115:6, 116:7, 117:7, 118:7, 119:9, 120:2,
  121:9, 122:7, 123:8, 124:10, 125:2, 126:9, 127:8, 128:8, 129:11, 130:4,
  131:11, 132:7, 133:7, 134:2, 135:11, 136:2, 137:11, 138:4, 139:2, 140:4,
  141:11, 142:7, 143:8, 144:9, 145:9, 146:12, 147:8, 148:9, 149:7, 150:11,
  151:1, 152:2, 153:5, 154:11, 155:11, 156:9, 157:9, 158:11, 159:4, 160:8,
  161:8, 162:8, 163:2, 164:7, 165:7, 166:9, 167:2, 168:4, 169:11, 170:11,
  171:9, 172:8, 173:8, 174:7, 175:11, 176:11, 177:9, 178:11, 179:11, 180:1,
  181:7, 182:11, 183:2, 184:2, 185:4, 186:11, 187:2, 188:11, 189:8, 190:11,
  191:8, 192:7, 193:11, 194:9, 195:8, 196:4, 197:2, 198:8, 199:8, 200:9,
  201:4, 202:4, 203:11, 204:11, 205:9, 206:11, 207:4, 208:11, 209:9, 210:11,
  211:1, 212:2, 213:11, 214:2, 215:7, 216:11, 217:9, 218:2, 219:2, 220:11,
  221:9, 222:11, 223:8, 224:2, 225:11, 226:4, 227:4, 228:8, 229:7, 230:2,
  231:9, 232:11, 233:11, 234:4, 235:5, 236:7, 237:11, 238:9, 239:2, 240:1,
  241:7, 242:11, 243:11, 245:9, 246:9, 247:8, 248:2, 249:9, 250:7,
  251:7, 252:4, 253:8, 254:8, 255:11, 256:8,
};

function pad2(n) { return String(n).padStart(2, '0'); }
const quizCatMap = readJSON('quizCatMap248.json');

async function migrateTheory() {
  const data = readJSON('theory.json');

  // 1) 단원
  const theoryRows = data.units.map((u, i) => ({
    id: u.id, title: u.title, display_order: i + 1, is_active: true,
  }));
  let { error } = await supabase.from('theory').upsert(theoryRows);
  if (error) throw new Error('theory: ' + error.message);
  console.log(`theory: ${theoryRows.length}건`);

  // 2) 섹션 + 콘텐츠
  let sectionCount = 0, contentCount = 0;
  for (const unit of data.units) {
    for (let si = 0; si < unit.sections.length; si++) {
      const sec = unit.sections[si];
      const { data: inserted, error: secErr } = await supabase.from('theory_section').insert({
        theory_id: unit.id,
        title: sec.title,
        display_order: si + 1,
        is_active: true,
      }).select('id').single();
      if (secErr) throw new Error('theory_section: ' + secErr.message);
      sectionCount++;

      if (sec.contents && sec.contents.length > 0) {
        const contentRows = sec.contents.map((c, ci) => ({
          section_id: inserted.id,
          heading: c.heading || '',
          body: c.body || '',
          mnemonic: c.mnemonic || '',
          keywords: c.keywords || [],
          display_order: ci + 1,
        }));
        const { error: contErr } = await supabase.from('theory_content').insert(contentRows);
        if (contErr) throw new Error('theory_content: ' + contErr.message);
        contentCount += contentRows.length;
      }
    }
  }
  console.log(`theory_section: ${sectionCount}건`);
  console.log(`theory_content: ${contentCount}건`);
}

async function migrateTheoryQuiz() {
  const data = readJSON('theoryQuiz.json');
  const rows = [];
  for (const ch of data.chapters) {
    const unitNum = quizUnitMap[ch.id];
    const theoryId = unitNum ? pad2(unitNum) : null;
    const category = quizCatMap[String(ch.id)] || '';
    for (const q of ch.questions) {
      rows.push({
        theory_id: theoryId, chapter_id: ch.id, exam: ch.exam || '',
        category, question: q.question, answer: q.answer, hint: q.hint || '',
        is_active: true,
      });
    }
  }
  const { error } = await supabase.from('theory_quiz').insert(rows);
  if (error) throw new Error('theory_quiz: ' + error.message);
  console.log(`theory_quiz: ${rows.length}건`);
}

async function migrateCodingTheory() {
  const data = readJSON('coding_theory.json');
  const rows = data.chapters.map((ch, i) => ({
    title: ch.title, content: ch.content || '', keywords: ch.keywords || [],
    display_order: i + 1, is_active: true,
  }));
  const { error } = await supabase.from('coding_theory').insert(rows);
  if (error) throw new Error('coding_theory: ' + error.message);
  console.log(`coding_theory: ${rows.length}건`);
}

async function migrateCodingQuiz() {
  const { data: theories } = await supabase.from('coding_theory').select('id, title').order('display_order');
  const titleMap = {};
  if (theories) theories.forEach(t => { titleMap[t.title] = t.id; });

  const mappings = {
    'C 입출력': '(1) 데이터 입·출력', 'C 연산자': '(2) 제어문',
    'C 제어문': '(2) 제어문', 'C switch문': '(2) 제어문',
    'C 비트연산': '(1) 데이터 입·출력', 'C 포인터': '(3) 포인터',
    'C 문자열 포인터': '(3) 포인터', 'C 구조체': '(4) 구조체',
    'C 2차원 배열': '(3) 포인터', 'C 함수': '(5) 사용자 정의 함수',
    'Java 입출력': '(6) Java의 클래스', 'Java 제어문': '(6) Java의 클래스',
    'Java break/continue': '(6) Java의 클래스', 'Java 클래스 기초': '(6) Java의 클래스',
    'Java 생성자/super/this': '(6) Java의 클래스', 'Java 상속': '(6) Java의 클래스',
    'Java 추상클래스': '(6) Java의 클래스', 'Java String 비교': '(6) Java의 클래스',
    'Java 인터페이스': '(6) Java의 클래스', 'Java static': '(6) Java의 클래스',
    'Java 예외처리': '(6) Java의 클래스', 'Java 오버로딩': '(6) Java의 클래스',
    'Python 기초': '(7) Python 기초', 'Python 제어문': '(7) Python 기초',
    'Python Range': '(7) Python 기초', 'Python 문자열': '(7) Python 기초',
    'Python 슬라이싱': '(7) Python 기초', 'Python 리스트': '(7) Python 기초',
    'Python 세트/딕셔너리': '(7) Python 기초', 'Python 람다식': '(7) Python 기초',
    'Python 함수': '(7) Python 기초', 'Python 클래스': '(7) Python 기초',
    'Python 비트연산': '(7) Python 기초',
  };

  const data = readJSON('codingQuiz.json');
  const rows = [];
  for (const unit of data.units) {
    const theoryTitle = mappings[unit.title];
    const codingTheoryId = theoryTitle ? (titleMap[theoryTitle] || null) : null;
    for (const p of unit.problems) {
      rows.push({
        coding_theory_id: codingTheoryId, unit_id: unit.id, unit_title: unit.title,
        language: unit.language || '', level: p.level || '',
        code: p.code, answer: p.answer, is_active: true,
      });
    }
  }
  const { error } = await supabase.from('coding_quiz').insert(rows);
  if (error) throw new Error('coding_quiz: ' + error.message);
  console.log(`coding_quiz: ${rows.length}건`);
}

async function migrateHistCodingQuiz() {
  const data = readJSON('histCodingQuiz.json');
  const rows = [];
  for (const ch of data.chapters) {
    for (const q of ch.questions) {
      rows.push({
        coding_theory_id: null, chapter_id: ch.id, exam: ch.exam || '',
        language: ch.language || '', question: q.question,
        answer: q.answer, hint: q.hint || '', is_active: true,
      });
    }
  }
  const { error } = await supabase.from('hist_coding_quiz').insert(rows);
  if (error) throw new Error('hist_coding_quiz: ' + error.message);
  console.log(`hist_coding_quiz: ${rows.length}건`);
}

async function main() {
  console.log('마이그레이션 v2 시작...\n');
  try {
    await migrateTheory();
    await migrateTheoryQuiz();
    await migrateCodingTheory();
    await migrateCodingQuiz();
    await migrateHistCodingQuiz();
    console.log('\n모든 마이그레이션 완료!');
  } catch (err) {
    console.error('\n에러:', err.message);
  }
}

main();
