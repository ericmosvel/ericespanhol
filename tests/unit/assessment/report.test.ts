import test from 'node:test';
import assert from 'node:assert/strict';
import { report } from '../../../supabase/functions/_shared/report.ts';
import type { Estimate } from '../../../supabase/functions/_shared/scoring.ts';
import { likert } from '../../fixtures/assessment.ts';

const level: Estimate = { code:'A2_B1',descents:0,early_stop:false };
test('result prioritizes two goals in table order, profile and only missed false friends',() => {
  const values = [2,5,5,3,4,4,3,3,3,3,3,3,3,3,3];
  const { result,messages_shown } = report(level,['E2-OTRAS','E2-DIA','E2-VIAJE'],'Música',values,3,4,['P-2'],true);
  assert.equal(result.label,'A2 → B1');
  assert.equal(result.marker,5);
  assert.equal(result.email,true);
  assert.deepEqual(messages_shown,[
    'MSG-NIVEL-A2_B1','MSG-DIM-B-ATENCION','MSG-DIM-D-ATENCION','MSG-DIM-A-FUERTE',
    'MSG-CAP-INTERMEDIA','MSG-CONTRASTE-COMP-EXPR','MSG-PORTCOUNT-1','MSG-PORT-P2',
    'MSG-PROXIMO-PLANTILLA','MSG-AVISO',
  ]);
  assert.equal(result.friends?.lines.length,2);
  assert.match(result.friends!.lines[1],/Exquisito/);
  assert.match(result.next.lines[0],/\(2\) Comparar português.*\(3\) Praticar respostas.*viagens e turismo e também em conversas/);
  assert.doesNotMatch(result.next.lines[0],/Música/);
  assert.match(result.notice,/Não é uma certificação oficial/);
});
test('no difficulties, no errors and custom objective',() => {
  const r = report(level,['E2-OTRAS'],'Música',likert(),0,2,[],false);
  assert.equal(r.result.friends,undefined);
  assert.equal(r.result.profile?.lines.length,1);
  assert.match(r.result.next.lines[0],/em música, vale praticar Música/);
  assert.doesNotMatch(r.result.next.lines[0],/\(2\)/);
});
test('short results omit profile, contrast and explanations; early stop uses its special text',() => {
  const short = report({ ...level,code:'A1' },['E2-DIA'],'',[],1,2,['P-1'],false);
  assert.equal(short.derived,null);
  assert.deepEqual([short.result.profile,short.result.contrast,short.result.friends],[undefined,undefined,undefined]);
  const stopped = report({ code:'L0',descents:1,early_stop:true },['E2-DIA'],'',likert(),0,4,[],false);
  assert.match(stopped.result.summary,/caderno novo/);
  assert.ok(stopped.result.marker < short.result.marker);
});
