import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../../../supabase/functions/_shared/api.ts';
import { client, origin } from '../../helpers/client.ts';
import { memoryStore } from '../../helpers/memory-store.ts';

test('origin, method, malformed and oversized payloads are rejected before storage',async () => {
  const store = memoryStore();
  store.limit = async () => { throw new Error('unexpected write'); };
  const request = (method:string,body?:string,from=origin) =>
    handle(new Request(origin,{ method,body,headers:{ origin:from } }),origin,'local',store);
  assert.equal((await request('POST','{}','https://other.example')).status,403);
  assert.equal((await request('OPTIONS')).status,204);
  assert.equal((await request('GET')).status,405);
  for (const body of [undefined,'{','{}','á'.repeat(4097)]) {
    assert.equal((await request('POST',body)).status,400);
  }
});
test('rate limiting, unavailable storage and concurrent write conflicts are distinct',async () => {
  for (const [overrides,status] of [
    [{ limit:async () => false },429],
    [{ load:async () => { throw new Error('private DB detail'); } },503],
    [{ commit:async () => false },409],
  ] as const) {
    const c = client({ ...memoryStore(),...overrides });
    const response = await c.post(c.packet({ type:'start' }));
    assert.equal(response.status,status);
    assert.equal(await response.text(),'');
  }
});
test('only the owning session can advance; retries are idempotent and stale revisions cannot overwrite',async () => {
  const c = client(memoryStore());
  const start = c.packet({ type:'start' });
  const initial = await c.post(start);
  assert.equal(initial.status,200);
  assert.equal(initial.headers.get('cache-control'),'no-store');
  assert.deepEqual(await (await c.post(start)).json(),await initial.json());
  const begin = { ...c.packet({ type:'begin' }),revision:1 };
  assert.equal((await c.post({ ...begin,token:crypto.randomUUID() })).status,409);
  assert.equal((await c.post(begin)).status,200);
  assert.equal((await c.post({ ...begin,request:crypto.randomUUID() })).status,409);
});
test('invalid input, out-of-order answers and forged scores never advance the revision',async () => {
  const c = client(memoryStore());
  await c.send({ type:'start' });
  await c.send({ type:'begin' });
  await c.send({ type:'experience',value:'E1-NUNCA' });
  assert.equal((await c.post(c.packet({ type:'goals',values:[],other:'' }))).status,400);
  await c.send({ type:'goals',values:['E2-DIA'],other:'' });
  for (const action of [
    { type:'answer',id:'A1-2',answer:'a' },
    { type:'answer',id:'A1-1',answer:'a',score:5 },
    { type:'finish',note:'',email:'',consent:false },
  ]) assert.equal((await c.post(c.packet(action))).status,400);
  await c.send({ type:'answer',id:'A1-1',answer:'none' });
});
test('third audio play is refused; abandoned sessions cannot resume',async () => {
  const c = client(memoryStore());
  await c.startShort();
  for (let i=1;i<=4;i++) await c.send({ type:'answer',id:`A1-${i}`,answer:'none' });
  const play = { type:'play',id:'A1-5' };
  await c.send(play);
  await c.send(play);
  assert.equal((await c.post(c.packet(play))).status,400);
  await c.send({ type:'abandon' });
  assert.equal((await c.post(c.packet({ type:'answer',id:'A1-5',answer:'a' }))).status,400);
});
test('REG-008: two simultaneous submissions produce exactly one transition',async () => {
  const c = client(memoryStore());
  await c.startShort();
  const requests = ['a','none'].map(answer => c.packet({ type:'answer',id:'A1-1',answer }));
  const results = await Promise.all(requests.map(c.post));
  assert.deepEqual(results.map(r => r.status).sort(),[200,409]);
  const saved = requests[results.findIndex(r => r.ok)];
  const replay = await c.post({ ...saved,action:{ type:'answer',id:'A1-1',answer:'b' } });
  const reply = await replay.json();
  assert.equal(reply.previousAnswerSaved,true);
  assert.equal(reply.view.question.id,'A1-2');
  assert.equal(reply.revision,saved.revision+1);
});
