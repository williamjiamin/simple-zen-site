import test from 'node:test';
import assert from 'node:assert/strict';
import { BreathPacer } from '../pacer.mjs';

for (const [preset, duration] of [['478',19000], ['box',16000]]) {
  for (const rounds of [1, 3]) {
    test(preset + ': stop after ' + rounds + ' rounds and restart cleanly', () => {
      let now = 0;
      const tones = [];
      const p = new BreathPacer({ preset, clock: () => now, onTransition: f => tones.push(f.phase) });
      p.start(); p.tick(rounds);
      now = duration * rounds - 1;
      assert.equal(p.tick(rounds).phaseRemainingMs, 1);
      const before = tones.length;
      now++;
      const end = p.tick(rounds);
      assert.equal(end.phase, 'complete');
      assert.equal(end.elapsedMs, now);
      assert.equal(tones.length, before);
      assert.equal(p.running, false);
      assert.equal(p.elapsedMs, 0);
      p.start(); assert.equal(p.tick(rounds).phase, 'inhale');
      assert.equal(tones.length, before + 1);
    });
  }
}
test('background pause excluded; late tick never replays tones', () => {
  let ms = 0;
  const tones = [];
  const p = new BreathPacer({clock: () => ms, onTransition: f => tones.push(f.phase)});
  p.start(); p.tick(1); ms = 12000; p.pause();
  ms += 100000; p.start();
  assert.equal(p.tick(1).phase, 'exhale');
  ms += 999999;
  assert.equal(p.tick(1).elapsedMs, 19000);
  assert.deepEqual(tones, ['inhale', 'exhale']);
});
test('pause exactly on the deadline completes silently without a phantom second round', () => {
  let ms = 0;
  const tones = [];
  const p = new BreathPacer({clock: () => ms, onTransition: f => tones.push(f.phase)});
  p.start(); p.tick(1); ms = 19000; p.pause();
  assert.equal(p.tick(1).phase, 'complete');
  assert.deepEqual(tones, ['inhale']);
  assert.equal(p.elapsedMs, 0);
});
test('continuous mode and invalid round input', () => {
  let ms = 0;
  const p = new BreathPacer({clock: () => ms});
  p.start(); ms = 19000 * 8000;
  assert.equal(p.tick(0).cycleIndex, 8000);
  assert.equal(p.running, true);
  for (const value of [-1, 0.5, Infinity, NaN, '1']) assert.throws(() => p.tick(value), RangeError);
});
