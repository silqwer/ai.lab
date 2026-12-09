// 블라인드 심사 입력 만들기: 산출물×짝(A1↔B1, A2↔B2) 8건을 X/Y 로 가린다.
// 심사 1은 섞은 순서, 심사 2는 X/Y 를 뒤집은 순서(자리 편향 확인용). 어느 쪽이 A/B 인지는 key.json 에만 있다.
// 실행: node promo-skills/compare/make-judge-input.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = join(DIR, '..');
const load = (id) => JSON.parse(readFileSync(join(ROOT, 'runs', `${id}.json`), 'utf8'));
const runs = { a1: load('a1'), a2: load('a2'), b1: load('b1'), b2: load('b2') };

// 사실 시트·타깃만 잘라 준다 (브리프 머리말의 A/B 설명은 빼고)
const brief = readFileSync(join(ROOT, 'brief.md'), 'utf8');
const facts = brief.slice(brief.indexOf('## 제품 사실 시트'), brief.indexOf('## 만들 것'));

const fmt = {
  landing: (r) => `헤드라인: ${r.landing.headline}\n서브헤드: ${r.landing.subhead}\nCTA 버튼: ${r.landing.cta}\n특징:\n${r.landing.features.map((f) => `- ${f}`).join('\n')}`,
  threads: (r) => `${r.threads.text}\n\n(토픽 태그: ${r.threads.topic_tag})`,
  instagram: (r) => `${r.instagram.caption}\n\n(해시태그: ${(r.instagram.hashtags ?? []).join(' ')})`,
  appstore: (r) => `제목: ${r.appstore.title}\n부제: ${r.appstore.subtitle}\n키워드 필드: ${r.appstore.keywords}\n프로모션 텍스트: ${r.appstore.promo_text}`,
};
const TASK = {
  landing: '랜딩 페이지 히어로 (목표: "지금 플레이" 클릭)',
  threads: 'Threads 글 1개 (500자 이하, 목표: 댓글·프로필 방문)',
  instagram: '인스타그램 릴스 캡션 (첫 125자가 "더 보기" 앞에 보임, 목표: 저장·공유)',
  appstore: '앱스토어 메타데이터, 한국 (제목·부제 30자, 키워드 100자, 프로모션 170자 이하)',
};

// 고정 시드 난수 (mulberry32) — 다시 돌려도 같은 배치
let s = 20261209;
const rand = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const items = [];
for (const kind of Object.keys(TASK)) for (const pair of [['a1', 'b1'], ['a2', 'b2']]) items.push({ kind, pair });
items.sort(() => rand() - 0.5);
items.forEach((it, i) => { it.id = `C${i + 1}`; it.aIsX = rand() < 0.5; });

const key = [];
for (const flip of [false, true]) {
  const n = flip ? 2 : 1;
  let md = `# 홍보 문구 블라인드 심사 ${n}\n\n같은 제품의 같은 과제를 두 사람이 쓴 문구 X·Y 를 비교한다. 누가 어떻게 썼는지는 알려 주지 않는다.\n\n${facts}\n## 비교 ${items.length}건\n`;
  for (const it of items) {
    const aX = flip ? !it.aIsX : it.aIsX;
    const [a, b] = it.pair;
    const X = aX ? a : b; const Y = aX ? b : a;
    key.push({ judge: n, id: it.id, kind: it.kind, X, Y });
    md += `\n### ${it.id} · ${TASK[it.kind]}\n\n**X**\n\n\`\`\`text\n${fmt[it.kind](runs[X])}\n\`\`\`\n\n**Y**\n\n\`\`\`text\n${fmt[it.kind](runs[Y])}\n\`\`\`\n`;
  }
  writeFileSync(join(DIR, `judge-input-${n}.md`), md);
}
writeFileSync(join(DIR, 'judge-key.json'), JSON.stringify(key, null, 2));
console.log(`비교 ${items.length}건 × 심사 2회, judge-input-1.md / judge-input-2.md / judge-key.json`);
