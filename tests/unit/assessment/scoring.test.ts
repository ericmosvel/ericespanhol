import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, estimate, portResult, profile, showPort } from '../../../supabase/functions/_shared/scoring.ts';
import { likert } from '../../fixtures/assessment.ts';

test('R2: all six block scores on the short path',() => {
  for (const [A1,code] of ['L0','L0','L1B','L1B','A1','A1'].entries()) {
    assert.deepEqual(estimate('E1-NUNCA',{ A1 }),{ code,descents:0,early_stop:false });
  }
});
test('R3: an incomplete block is not a zero; A1 after descent has its own cutoff',() => {
  assert.deepEqual(estimate('E1-ALGO',{}),{ next:'A2' });
  assert.deepEqual(estimate('E1-ALGO',{ A2:2 }),{ next:'A1' });
  assert.deepEqual(estimate('E1-ALGO',{ A2:2,A1:2 }),{ code:'L1B',descents:1,early_stop:false });
});
test('invalid scores and Likert inputs are rejected, not rounded',() => {
  for (const score of [-1,6,3.5,NaN,Infinity]) assert.throws(() => estimate('E1-POCO',{ A1:score }),RangeError);
  for (const values of [[],likert().slice(1),[...likert(),1],likert(0),likert(6),likert(2.5),likert(NaN)]) {
    assert.throws(() => profile(values),RangeError);
  }
});
test('R4: classify exact boundaries and sort strengths by lowest difficulty',() => {
  const p = profile([2,3,4,2,1,1,5,2,3,3,2,3,2,2,3]);
  assert.deepEqual(p.attention,['E-PRON','B']);
  assert.deepEqual(p.strengths,['D','E-FLU']);
  assert.equal(p.means.B,3.5);
  assert.equal(p.means.G,2.5);
});
test('R4: capacity bands and perception ranks have different boundaries',() => {
  for (const [last,band,rank] of [
    [[1,1,1],'EN_DESARROLLO',1],[[2,2,3],'EN_DESARROLLO',2],
    [[2,3,3],'INTERMEDIA',2],[[3,4,4],'INTERMEDIA',3],
    [[4,4,4],'ALTA',4],[[5,5,5],'ALTA',4],
  ] as const) {
    const p = profile(likert(...last));
    assert.deepEqual([p.band,p.p_value],[band,rank]);
  }
});
for (const [id,level,n,p,r,msg] of [
  [15,'A1',4,4,1,'SOBRE'],[16,'B2P',2,2,4,'INSEG'],[17,'B1',3,3,3,'COHERENTE'],
] as const) {
  test(`T-${id} ${msg}`,() => {
    const v = contrast(level,likert(n,n,n),0,2);
    assert.deepEqual([v.p_mean,v.p_value,v.r_value,v.d,v.messages],[n,p,r,p-r,[msg]]);
  });
}
test('T-18 comprehension and expression',() => {
  const a = likert(2,2,2);
  a[4] = a[5] = 4;
  const v = contrast('A2',a,4,4);
  assert.deepEqual([v.p_value,v.r_value,v.d,v.messages],[2,2,0,['COMP-EXPR']]);
});
test('T-19 no premature rounding',() => {
  const a = likert(2,3,2);
  a[10] = 4;
  const v = contrast('A2',a,2,4);
  assert.deepEqual([v.p_mean,v.p_value,v.d,v.messages],[7/3,2,0,['AUTONOMIA']]);
});
test('T-20 stable priority',() => {
  const v = profile([3,4,4,3,3,3,4,2,4,3,3,3,3,3,3]);
  assert.deepEqual(v.attention,['B','E-CONF']);
  assert.deepEqual(v.strengths,['E-FLU']);
});
test('R5 priority at 75% and 3.5; max two messages',() => {
  const a = [3,3,3,3,3,4,3,3,3,3,4,3,4,4,4];
  assert.deepEqual(contrast('A1',a,3,4).messages,['SOBRE','COMP-EXPR']);
  assert.deepEqual(contrast('A1',a,2,2).messages,['SOBRE','AUTONOMIA']);
  assert.equal(contrast('A1',a,0,0).comprehension_rate,0);
});
test('R6: introductory levels skip false friends; two or three errors share a band',() => {
  assert.deepEqual([showPort('L0'),showPort('L1B'),showPort('A1')],[false,false,true]);
  assert.equal(portResult([]).count,0);
  assert.equal(portResult(['P-2']).count,1);
  assert.equal(portResult(['P-2','P-3']).count,2);
  assert.deepEqual(portResult(['P-1','P-2','P-3']),{ count:2,errors:['P-1','P-2','P-3'] });
});
