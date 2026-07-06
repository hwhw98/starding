// public/images/{theoryQuiz,hist} 폴더의 파일 목록을 JSON으로 저장.
// 관리자 화면의 이미지 선택 UI가 이 매니페스트를 fetch해서 미리보기 목록을 그림.
// npm start/build 때 자동 실행되지만, 이미지 추가 직후 바로 반영하려면 수동 실행: npm run images:manifest
const fs = require('fs');
const path = require('path');

const FOLDERS = ['theoryQuiz', 'hist'];
const IMAGES_DIR = path.join(__dirname, '..', 'public', 'images');
const OUTPUT_PATH = path.join(IMAGES_DIR, 'manifest.json');

const manifest = {};
for (const folder of FOLDERS) {
  const dir = path.join(IMAGES_DIR, folder);
  manifest[folder] = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter(f => /\.(png|jpe?g|webp|gif)$/i.test(f)).sort()
    : [];
}

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(manifest, null, 2) + '\n');
console.log(`이미지 매니페스트 생성 완료: ${OUTPUT_PATH}`);
for (const folder of FOLDERS) console.log(`  ${folder}: ${manifest[folder].length}개`);
