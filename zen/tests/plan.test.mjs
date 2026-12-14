import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildPlan, tools} from '../plan.mjs';
const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('all 126 valid combinations including no selection', () => {
  let runs = 0;
  for (let mask = 0; mask < 64; ++mask) {
    const chosen = tools.filter((_, i) => mask & (1 << i));
    if (chosen.length > 3) continue;
    const intents = new Set();
    for (const pause of ['feed', 'inbox', 'video']) {
      const plan = buildPlan(chosen, pause);
      assert.equal(plan.full, chosen.length === 3);
      for (const t of tools) assert.equal(plan.list.includes(t), chosen.includes(t));
      intents.add(plan.intention); runs++;
    }
    assert.equal(intents.size, 3);
  }
  assert.equal(runs, 126);
});
test('no free-form data or invalid output', () => {
  for (const rows of [null, tools, ['Maps', 'Maps'], ['bad']]) {
    assert.throws(() => buildPlan(rows, 'video'), RangeError);
  }
  assert.throws(() => buildPlan([], '__proto__'), RangeError);
});
test('indexable guide links back, matches canonical and uses local resources', () => {
  const html = read('home-screen.html');
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema['@type'], 'WebPage');
  assert.equal(schema.url, html.match(/rel="canonical" href="([^"]+)"/)[1]);
  assert.match(html, /<ol>[\s\S]*<li>.*<\/li>/);
  assert.ok(html.includes('href="../"') && read('view.mjs').includes("new URL('./home-screen.html', import.meta.url)"));
  for (const doc of [html, read('view.mjs')]) {
    assert.ok(doc.includes('https://apps.apple.com/us/app/simple-zen-dumb-phone/id6760552860'));
    assert.ok(doc.includes('noreferrer'));
  }
  for (const r of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)) assert.ok(read(r[1]).length);
  assert.doesNotMatch(read('home-screen.mjs') + read('plan.mjs'), /innerHTML|fetch\(|localStorage|sessionStorage|sendBeacon/);
});
