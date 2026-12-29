import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { bank, question } from '../../../supabase/functions/_shared/bank.ts';
import { blocks, type Item } from '../../../supabase/functions/_shared/data.ts';
import { correct } from '../../fixtures/assessment.ts';

test('each block serves the required skills and its own recording',() => {
  assert.deepEqual(Object.keys(bank).sort(),Object.keys(correct).sort());
  for (const block of blocks) {
    const items = ([1,2,3,4,5] as const).map(n => question(`${block}-${n}`,42,0));
    assert.deepEqual(items.map(q => q.skill),['VOC','GRA','GRA','LEC','AUD']);
    assert.ok(items[3].passage);
    assert.ok(items.slice(0,4).every(q => !q.audio));
    assert.equal(items[4].audio,`${block}/audio_${block}-5.mp3`);
    assert.ok(statSync(`public/audios/${items[4].audio}`).size > 0);
  }
});
test('seeded shuffling preserves the official key and never exposes it to participants',() => {
  for (const id of Object.keys(correct) as Item[]) {
    assert.equal(bank[id][5],correct[id],id);
    const orders = new Set<string>();
    for (const seed of [0,1,42,12345,4294967295]) {
      const q = question(id,seed,0);
      assert.deepEqual(q.options,question(id,seed,1).options);
      assert.deepEqual(q.options.at(-1),['none','Não sei']);
      assert.deepEqual(q.options.slice(0,3).sort(),[['a',bank[id][2]],['b',bank[id][3]],['c',bank[id][4]]]);
      assert.ok(Object.keys(q).every(k => ['id','skill','prompt','passage','options','audio','plays'].includes(k)));
      orders.add(q.options.map(([key]) => key).join());
    }
    assert.ok(orders.size > 1,id);
  }
});
