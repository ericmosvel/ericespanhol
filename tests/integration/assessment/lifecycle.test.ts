import test from 'node:test';
import assert from 'node:assert/strict';
import type { Item } from '../../../supabase/functions/_shared/data.ts';
import { advance, createSession, type Action, Invalid } from '../../../supabase/functions/_shared/session.ts';
import { cases, correct } from '../../fixtures/assessment.ts';

for (const [i,[value,scores,code,descents,early_stop=false]] of cases.entries()) {
  test(`T-${String(i+1).padStart(2,'0')} ${value} → ${code}`,() => {
    let s = createSession(0,12345);
    const step = (a: Action) => s = advance(s,a,s.entered+2000);
    step({ type:'begin' });
    step({ type:'experience',value });
    step({ type:'goals',values:['E2-DIA','E2-VIAJE'],other:'' });
    if (value !== 'E1-NUNCA') {
      for (const n of [6,6,3]) step({ type:'likert',values:Array(n).fill(3) });
    }
    const current = ():Item => {
      assert.equal(s.view.kind,'item');
      assert.equal(s.view.question.options.at(-1)?.[0],'none');
      return s.view.question.id;
    };
    for (const score of scores) {
      for (let j=0;j<5;j++) {
        const id = current();
        assert.equal(id.at(-1),String(j+1));
        step({ type:'answer',id,answer:j<score ? correct[id] : 'none' });
      }
    }
    assert.deepEqual(s.level,{ code,descents,early_stop });
    assert.deepEqual(Object.values(s.scores),scores);
    assert.equal(s.answers.length,5*scores.length);
    if (code !== 'L0' && code !== 'L1B') {
      for (const id of ['P-1','P-2','P-3']) {
        assert.equal(current(),id);
        step({ type:'answer',id,answer:'none' });
      }
    }
    assert.throws(() => advance(s,{ type:'finish',email:'x@example.org',note:'',consent:false },1),Invalid);
    const done = step({ type:'finish',email:'',note:'',consent:false });
    assert.equal(done.view.kind,'result');
    assert.equal(Boolean(done.report?.result.profile),value !== 'E1-NUNCA');
    assert.equal(done.report?.messages_shown[0],`MSG-NIVEL-${code}${early_stop ? '-EARLY' : ''}`);
    assert.match(done.report!.result.next.lines[0],/viagens e turismo e também em conversas/);
    if (i === 10) assert.equal(done.report!.result.friends?.lines.length,4);
  });
}
