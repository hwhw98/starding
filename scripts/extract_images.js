const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));
const imgDir = './public/images/hist';
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

let count = 0;

data.chapters.forEach(ch => {
  const q = ch.questions[0];
  if (!q) return;

  // Check image field for base64
  if (q.image && q.image.startsWith('data:image/')) {
    const extMatch = q.image.match(/data:image\/(\w+);base64,/);
    const ext = extMatch ? extMatch[1].replace('jpeg', 'jpg') : 'png';
    const qNum = ch.title.match(/Q(\d+)/)?.[1] || ch.id;
    const fileName = `${ch.exam}_q${qNum}.${ext}`;
    const filePath = path.join(imgDir, fileName);

    const raw = q.image.replace(/data:image\/\w+;base64,/, '');
    fs.writeFileSync(filePath, Buffer.from(raw, 'base64'));

    q.image = `/images/hist/${fileName}`;
    count++;
    console.log(`${ch.title}: image field → ${fileName} (${Math.round(raw.length / 1024)}KB)`);
  }

  // Also check question text for base64
  const text = q.question || '';
  const regex = /data:image\/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=]+/g;
  const matches = text.match(regex);
  if (matches) {
    matches.forEach((b64, i) => {
      const extMatch = b64.match(/data:image\/(\w+);base64,/);
      const ext = extMatch ? extMatch[1].replace('jpeg', 'jpg') : 'png';
      const qNum = ch.title.match(/Q(\d+)/)?.[1] || ch.id;
      const fileName = `${ch.exam}_q${qNum}_txt${i + 1}.${ext}`;
      const filePath = path.join(imgDir, fileName);

      const raw = b64.replace(/data:image\/\w+;base64,/, '');
      fs.writeFileSync(filePath, Buffer.from(raw, 'base64'));

      q.question = q.question.replace(b64, '');
      if (!q.image) q.image = `/images/hist/${fileName}`;
      count++;
      console.log(`${ch.title}: question text → ${fileName} (${Math.round(raw.length / 1024)}KB)`);
    });
  }
});

fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(data, null, 2), 'utf8');
console.log(`\nDone! ${count}개 이미지 추출 → ${imgDir}/`);
