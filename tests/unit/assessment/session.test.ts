import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, createSession, envelope, Invalid, type Action } from '../../../supabase/functions/_shared/session.ts';

function session(...actions:Action[]) {
  return actions.reduce((s,a) => advance(s,a,s.entered+1000),createSession(0,42));
}
const begin:Action = { type:'begin' };
const experience:Action = { type:'experience',value:'E1-POCO' };
const goals:Action = { type:'goals',values:['E2-DIA'],other:'' };
const back:Action = { type:'back' };

test('a second start cannot reset an active session',() => {
  assert.throws(() => advance(session(begin),{ type:'start' },2000),Invalid);
});

test('invalid commands and malformed user input never pass the wire schema',() => {
  const base = { token:crypto.randomUUID(),request:crypto.randomUUID(),revision:1 };
  for (const action of [
    { type:'experience',value:'B2' }, { ...goals,values:[] }, { type:'answer',id:'A1-1',answer:'d' },
    { type:'likert',values:[0] },{ type:'likert',values:[3.5] },{ type:'likert',values:[6] },
    { type:'finish',email:'bad',note:'',consent:true },
    { type:'finish',email:'',note:'x'.repeat(301),consent:false },
    { type:'cta',button:'unknown' },{ type:'begin',level:'B2P' },
  ]) assert.equal(envelope.safeParse({ ...base,action }).success,false,JSON.stringify(action));
  assert.ok(envelope.safeParse({ ...base,action:{ type:'finish',email:'',note:'x'.repeat(300),consent:false } }).success);
});
test('goals reject duplicates and require text exactly when Other is selected',() => {
  const s = session(begin,experience);
  assert.throws(() => advance(s,{ ...goals,values:['E2-DIA','E2-DIA'] },3),Invalid);
  assert.throws(() => advance(s,{ ...goals,values:['E2-OTRAS'] },3),Invalid);
  assert.throws(() => advance(s,{ ...goals,other:'Unexpected' },3),Invalid);
  assert.equal(advance(s,{ ...goals,values:['E2-OTRAS'],other:'Cinema' },3).other,'Cinema');
});
test('Likert back replaces a page without mutating the previous session or duplicating scores',() => {
  const s = session(begin,experience,goals);
  const page:Action = { type:'likert',values:[1,2,3,4,5,1] };
  assert.throws(() => advance(s,back,4000),Invalid);
  assert.throws(() => advance(s,{ type:'likert',values:[1] },4000),Invalid);
  const first = advance(s,page,4000);
  const edit = advance(first,back,5000);
  const revised = advance(edit,{ type:'likert',values:Array(6).fill(4) },6000);
  assert.deepEqual(first.likert,page.values);
  assert.deepEqual(revised.likert,[4,4,4,4,4,4]);
  const exam = advance(advance(revised,page,7000),{ type:'likert',values:[2,3,4] },8000);
  assert.equal(exam.likert.length,15);
  assert.throws(() => advance(exam,back,9000),Invalid);
  assert.throws(() => advance(exam,{ type:'play',id:'A1-1' },9000),Invalid);
});
test('closing requires consent for contact, records CTA once and prevents result changes',() => {
  const answers:Action[] = [1,2,3,4,5].map(n => ({ type:'answer',id:`A1-${n}`,answer:'none' }));
  const s = session(begin,{ type:'experience',value:'E1-NUNCA' },goals,...answers);
  const finish:Action = { type:'finish',email:'test@example.org',consent:true,note:'' };
  const mail:Action = { type:'cta',button:'BTN-EMAIL' };
  assert.throws(() => advance(s,{ ...finish,consent:false },9000),Invalid);
  const anonymous = advance(s,{ ...finish,email:'',consent:false },9000);
  assert.throws(() => advance(anonymous,mail,10000),Invalid);
  const done = advance(s,finish,9000);
  assert.equal(done.consentAt,9000);
  assert.equal(done.duration_s,9);
  assert.equal(done.answers[0].ms,1000);
  const requested = advance(done,mail,10000);
  assert.equal(requested.events.at(-1)?.name,'cta_clicked');
  for (const action of [mail,finish,back,{ type:'abandon' } as const]) {
    assert.throws(() => advance(requested,action,11000),Invalid);
  }
});
