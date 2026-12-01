// design/montage.tokens.json → src/tokens.css
// 실행: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const inputPath = resolve(root, 'design/montage.tokens.json');
const outputPath = resolve(root, 'src/tokens.css');

const tokens = JSON.parse(readFileSync(inputPath, 'utf8'));

// foreground.accent.lightBlue → foreground-accent-light-blue
const toName = (key) =>
  key
    .replace(/\./g, '-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();

// radius 키 중 CSS 변수 이름에 쓸 수 없는 문자(%)만 바꾼다. 50% → 50pct
const toRadiusName = (key) => key.replace('%', 'pct');

// spacing 키의 점은 원본(theme/index.ts toCssVarSegment)처럼 밑줄로 바꾼다. 0.5 → 0_5
const toSpacingName = (key) => key.replace(/\./g, '_');

const HEX = /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/;
const errors = [];
const check = (ok, message) => {
  if (!ok) errors.push(message);
};

const semantic = Object.entries(tokens.color.semantic);
const atomic = Object.entries(tokens.color.atomic);
const elevation = Object.entries(tokens.elevation);
const radius = Object.entries(tokens.radius);
const typography = Object.entries(tokens.typography);
const spacing = Object.entries(tokens.spacing).sort(([a], [b]) => Number(a) - Number(b));
const fontFamily = Object.entries(tokens.fontFamily);

for (const [key, t] of semantic) {
  check(HEX.test(t.light), `color.semantic.${key}.light 형식 오류: ${t.light}`);
  check(HEX.test(t.dark), `color.semantic.${key}.dark 형식 오류: ${t.dark}`);
}
for (const [key, t] of atomic) check(HEX.test(t.light), `color.atomic.${key} 형식 오류: ${t.light}`);
for (const [key, t] of elevation) check(t.light && t.dark, `elevation.${key} 값 없음`);
for (const [key, t] of radius) check(t.value, `radius.${key} 값 없음`);
for (const [key, t] of spacing) check(/^[\d.]+px$/.test(t.value), `spacing.${key} 형식 오류: ${t.value}`);
for (const [key, t] of fontFamily) check(t.value, `fontFamily.${key} 값 없음`);
for (const [key, t] of typography) {
  for (const f of ['fontSize', 'lineHeight', 'letterSpacing']) check(t[f], `typography.${key}.${f} 값 없음`);
  for (const w of ['regular', 'medium', 'bold']) check(t.fontWeight?.[w], `typography.${key}.fontWeight.${w} 값 없음`);
}

const names = [
  ...semantic.map(([k]) => `--color-${toName(k)}`),
  ...atomic.map(([k]) => `--atomic-${toName(k)}`),
  ...elevation.map(([k]) => `--elevation-${toName(k)}`),
  ...radius.map(([k]) => `--radius-${toRadiusName(k)}`),
  ...spacing.map(([k]) => `--spacing-${toSpacingName(k)}`),
  ...fontFamily.map(([k]) => `--font-family-${toName(k)}`),
];
const dup = names.filter((n, i) => names.indexOf(n) !== i);
check(dup.length === 0, `변수 이름 중복: ${dup.join(', ')}`);

if (errors.length) {
  console.error('tokens.css 를 만들지 않았습니다.\n' + errors.join('\n'));
  process.exit(1);
}

const lines = [];
const out = (s = '') => lines.push(s);

out('/* 자동 생성 파일입니다. 직접 수정하지 말고 npm run tokens 로 다시 만드세요. */');
out('/* 원본: design/montage.tokens.json */');
out();
out(':root {');
out('  /* 색 (semantic, light) */');
for (const [k, t] of semantic) out(`  --color-${toName(k)}: ${t.light};`);
out();
out('  /* 원색 팔레트 (atomic, light/dark 공통) */');
for (const [k, t] of atomic) out(`  --atomic-${toName(k)}: ${t.light};`);
out();
out('  /* 그림자 (light). normal, spread 는 box-shadow, drop 은 filter 에 쓴다 */');
for (const [k, t] of elevation) out(`  --elevation-${toName(k)}: ${t.light};`);
out();
out('  /* 모서리 */');
for (const [k, t] of radius) out(`  --radius-${toRadiusName(k)}: ${t.value};`);
out();
out('  /* 간격 */');
for (const [k, t] of spacing) out(`  --spacing-${toSpacingName(k)}: ${t.value};`);
out();
out('  /* 글꼴. 글꼴 파일은 따로 불러와야 한다 */');
for (const [k, t] of fontFamily) out(`  --font-family-${toName(k)}: ${t.value};`);
out('}');
out();
out('[data-theme="dark"] {');
out('  /* 색 (semantic, dark) */');
for (const [k, t] of semantic) out(`  --color-${toName(k)}: ${t.dark};`);
out();
out('  /* 그림자 (dark) */');
for (const [k, t] of elevation) out(`  --elevation-${toName(k)}: ${t.dark};`);
out('}');
out();
out('/* 타입 스타일. 기본 굵기는 regular. 굵기는 .medium, .bold 를 함께 붙인다. 예: class="title1 bold" */');
for (const [k, t] of typography) {
  out(`.${k} {`);
  out(`  font-size: ${t.fontSize};`);
  out(`  line-height: ${t.lineHeight};`);
  out(`  letter-spacing: ${t.letterSpacing};`);
  out(`  font-weight: ${t.fontWeight.regular};`);
  out(`  --font-weight-medium: ${t.fontWeight.medium};`);
  out(`  --font-weight-bold: ${t.fontWeight.bold};`);
  out('}');
}
out();
out('.medium {');
out('  font-weight: var(--font-weight-medium);');
out('}');
out('.bold {');
out('  font-weight: var(--font-weight-bold);');
out('}');

writeFileSync(outputPath, lines.join('\n') + '\n');
console.log(
  `src/tokens.css 생성: 색 ${semantic.length}개(light/dark), 원색 ${atomic.length}개, 그림자 ${elevation.length}개, 모서리 ${radius.length}개, 간격 ${spacing.length}개, 글꼴 ${fontFamily.length}개, 타입 ${typography.length}개`,
);
