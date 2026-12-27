import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const home = fs.readFileSync('app/home.module.css', 'utf8');
const cv = fs.readFileSync('app/cv/cv.module.css', 'utf8');
const page = fs.readFileSync('app/page.tsx', 'utf8');

const phone = (css) => css.slice(css.indexOf('@media (max-width: 799px) {'));

// Safari on iPhone paints a flat strip behind its address bar as soon as anything is sticky,
// and keeps it in the colour of an earlier section.
test('nothing is sticky on phones', () => {
  assert.doesNotMatch(phone(home), /position: sticky/);
  assert.doesNotMatch(phone(cv), /position: sticky/);
  assert.match(phone(home), /\.side, \.indexSide \{ display: none; \}/);
  assert.match(phone(cv), /\.strip \{ position: static;/);
});

test('every step of a chapter carries its own drawing for phones', () => {
  const beats = [...page.matchAll(/className=\{styles\.beat\} data-beat="(\w+)">\s*<Stage scene="(\w+)" className=\{styles\.inline\}/g)];
  assert.equal(beats.length, page.match(/className=\{styles\.beat\}/g).length);
  for (const [, beat, scene] of beats) assert.equal(scene, beat);
});
