// 기계 채점: runs/*.json 4개를 규칙으로 재고, 블라인드 심사 결과(judge/*.json)와 합쳐 data.js 를 만든다.
// 실행: node promo-skills/compare/score.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RUNS = ['a1', 'a2', 'b1', 'b2'];
const brief = readFileSync(join(ROOT, 'brief.md'), 'utf8');

const len = (s) => [...(s ?? '')].length; // 코드포인트 기준 글자 수 (앱스토어 방식)
const count = (s, re) => ((s ?? '').match(re) ?? []).length;
const EMOJI = /\p{Extended_Pictographic}/gu;
const HASHTAG = /#[^\s#]+/g;

// 과장·상투어 (사실 시트로 뒷받침할 수 없는 최상급 위주)
const HYPE = ['혁신', '완벽', '최고의', '역대급', '끝판왕', '미친', '압도적', '차원이 다른', '중독성', '인생 게임', '갓겜', '레전드', '무조건', '100%'];
// 한국어로 옮겨 온 AI 티 문형 (copywriting·ig-humanizer 금지 목록 기준)
const AI_TELLS = [
  { id: '~가 아니라 ~다', re: /(이|가)?\s?아니라[, ]/g },
  { id: '"A도 B도 C도 없이"류 나열', re: /(없이|없고)[,.]?\s?\S+\s?(없이|없고)[,.]?\s?\S+\s?(없이|없고)/g },
  { id: '"그 결과?"류 반전 질문', re: /(결과는\?|비결은\?|정답은\?)/g },
  { id: '줄표(—)', re: /—/g },
];

// 사실 시트에 없는 숫자: 문구 속 숫자가 brief.md 에 그대로 있는지 본다
const briefNumbers = new Set((brief.match(/\d+/g) ?? []));
const strayNumbers = (text) => [...new Set((text.match(/\d+/g) ?? []).filter((n) => !briefNumbers.has(n)))];

function allText(r) {
  return [r.landing.headline, r.landing.subhead, r.landing.cta, ...r.landing.features,
    r.threads.text, r.threads.topic_tag, r.instagram.caption, ...(r.instagram.hashtags ?? []),
    r.appstore.title, r.appstore.subtitle, r.appstore.keywords, r.appstore.promo_text].join('\n');
}

function metrics(r) {
  const cap = r.instagram.caption;
  const capTags = count(cap, HASHTAG);
  const tags = (r.instagram.hashtags ?? []).filter(Boolean).length + capTags;
  const kw = r.appstore.keywords.split(',').map((k) => k.trim()).filter(Boolean);
  const titleWords = `${r.appstore.title} ${r.appstore.subtitle}`.toLowerCase();
  const kwDupes = kw.filter((k) => titleWords.includes(k.toLowerCase()));
  const text = allText(r);
  const hype = HYPE.filter((w) => text.includes(w));
  const tells = AI_TELLS.map((t) => ({ id: t.id, n: count(text, t.re) })).filter((t) => t.n);
  return {
    landing: { headlineLen: len(r.landing.headline), subheadLen: len(r.landing.subhead) },
    threads: {
      len: len(r.threads.text), ok500: len(r.threads.text) <= 500,
      question: /\?/.test(r.threads.text), hashtagsInText: count(r.threads.text, HASHTAG),
      emoji: count(r.threads.text, EMOJI), exclaim: count(r.threads.text, /!/g),
    },
    instagram: {
      len: len(cap), first125: [...cap].slice(0, 125).join(''), hashtags: tags,
      tagsOk: tags >= 3 && tags <= 5, emoji: count(cap, EMOJI), emojiOk: count(cap, EMOJI) <= 3,
      exclaim: count(cap, /!/g),
    },
    appstore: {
      title: len(r.appstore.title), subtitle: len(r.appstore.subtitle), keywords: len(r.appstore.keywords),
      promo: len(r.appstore.promo_text),
      limitsOk: len(r.appstore.title) <= 30 && len(r.appstore.subtitle) <= 30 && len(r.appstore.keywords) <= 100 && len(r.appstore.promo_text) <= 170,
      kwCount: kw.length, kwSpaces: count(r.appstore.keywords, /,\s/g), kwDupes,
    },
    hype, tells, strayNumbers: strayNumbers(text),
  };
}

const runs = {};
for (const id of RUNS) {
  const p = join(ROOT, 'runs', `${id}.json`);
  if (!existsSync(p)) { console.error(`없음: ${p}`); process.exit(1); }
  const copy = JSON.parse(readFileSync(p, 'utf8'));
  runs[id] = { copy, m: metrics(copy) };
}

// 블라인드 심사: judge-N-raw.json(X/Y 기준) 을 judge-key.json 으로 풀어 A/B 기준으로 바꾼다
const C = join(ROOT, 'compare');
let judge = null;
if (existsSync(join(C, 'judge-key.json')) && existsSync(join(C, 'judge-1-raw.json')) && existsSync(join(C, 'judge-2-raw.json'))) {
  const key = JSON.parse(readFileSync(join(C, 'judge-key.json'), 'utf8'));
  const AXES = ['clarity', 'specificity', 'fit', 'accuracy', 'action'];
  const rows = [];
  for (const n of [1, 2]) {
    const raw = JSON.parse(readFileSync(join(C, `judge-${n}-raw.json`), 'utf8'));
    for (const r of raw) {
      const k = key.find((x) => x.judge === n && x.id === r.id);
      const side = (run) => (run.startsWith('a') ? 'a' : 'b');
      const byRun = { [k.X]: r.X, [k.Y]: r.Y };
      const a = k.X.startsWith('a') ? k.X : k.Y; const b = a === k.X ? k.Y : k.X;
      const total = (s) => AXES.reduce((t, ax) => t + s[ax], 0);
      rows.push({
        judge: n, id: r.id, kind: k.kind, a, b, xWas: side(k.X),
        winner: r.winner === 'tie' ? 'tie' : side(r.winner === 'X' ? k.X : k.Y),
        a_scores: byRun[a], b_scores: byRun[b], a_total: total(byRun[a]), b_total: total(byRun[b]), reason: r.reason,
      });
    }
  }
  const kinds = ['landing', 'threads', 'instagram', 'appstore'];
  const avg = (xs) => Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10;
  const summary = Object.fromEntries(kinds.map((kd) => {
    const rs = rows.filter((r) => r.kind === kd);
    return [kd, {
      aWins: rs.filter((r) => r.winner === 'a').length, bWins: rs.filter((r) => r.winner === 'b').length, ties: rs.filter((r) => r.winner === 'tie').length,
      aAvg: avg(rs.map((r) => r.a_total)), bAvg: avg(rs.map((r) => r.b_total)),
      aUnsupported: rs.reduce((s, r) => s + r.a_scores.unsupported.length, 0), bUnsupported: rs.reduce((s, r) => s + r.b_scores.unsupported.length, 0),
    }];
  }));
  const xWins = rows.filter((r) => r.winner !== 'tie' && r.winner === r.xWas).length;
  const decided = rows.filter((r) => r.winner !== 'tie').length;
  summary.all = {
    aWins: rows.filter((r) => r.winner === 'a').length, bWins: rows.filter((r) => r.winner === 'b').length, ties: rows.filter((r) => r.winner === 'tie').length,
    aAvg: avg(rows.map((r) => r.a_total)), bAvg: avg(rows.map((r) => r.b_total)),
    axes: Object.fromEntries(AXES.map((ax) => [ax, { a: avg(rows.map((r) => r.a_scores[ax])), b: avg(rows.map((r) => r.b_scores[ax])) }])),
    xPositionWins: `${xWins}/${decided}`,
    // 같은 비교를 X/Y 뒤집어 다시 심사했을 때 승자가 같았던 건수
    flipAgree: `${rows.filter((r) => r.judge === 1).filter((r1) => rows.find((r2) => r2.judge === 2 && r2.id === r1.id).winner === r1.winner).length}/${rows.length / 2}`,
  };
  judge = { rows, summary };
}

writeFileSync(join(ROOT, 'data.js'), `// node compare/score.mjs 가 만든 파일. 손으로 고치지 않는다.\nwindow.PROMO = ${JSON.stringify({ runs, judge }, null, 2)};\n`);

// 콘솔 요약
const row = (id) => {
  const { m } = runs[id];
  return [id, m.threads.len, m.threads.ok500 ? 'ok' : 'OVER', m.instagram.hashtags, m.instagram.emoji,
    `${m.appstore.title}/${m.appstore.subtitle}/${m.appstore.keywords}/${m.appstore.promo}`, m.appstore.limitsOk ? 'ok' : 'OVER',
    m.appstore.kwSpaces, m.appstore.kwDupes.length, m.hype.join('·') || '-', m.tells.map((t) => `${t.id}×${t.n}`).join('·') || '-',
    m.strayNumbers.join(',') || '-'].join(' | ');
};
console.log('run | threads자 | 500 | IG태그 | IG이모지 | 앱스토어(제목/부제/키워드/프로모) | 한도 | 쉼표뒤공백 | 키워드중복 | 과장어 | AI문형 | 시트밖숫자');
RUNS.forEach((id) => console.log(row(id)));
console.log(judge ? 'judge.json 포함' : 'judge.json 없음 (블라인드 심사 전)');
