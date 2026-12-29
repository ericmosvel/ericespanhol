import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import type { Row, Store } from '../../../supabase/functions/_shared/api.ts';
import { client } from '../../helpers/client.ts';

test('assessment migrations on isolated PostgreSQL',async t => {
  const db = new PGlite();
  t.after(async () => { await db.close(); });
  await db.exec('create role anon; create role authenticated; create role service_role;');
  const migrations = 'supabase/migrations';
  for (const file of (await readdir(migrations)).filter(f => f.endsWith('.sql')).sort()) {
    await db.exec(await readFile(`${migrations}/${file}`,'utf8'));
  }
  async function scalar<T>(sql:string,params:unknown[] = []) {
    const result = await db.query<{ value:T }>(`select ${sql} as value`,params);
    return result.rows[0].value;
  }
  const store:Store = {
    limit:key => scalar<boolean>('assessment_limit($1)',[key]),
    load:async id => await scalar<Row|null>('assessment_load($1)',[id]) ?? undefined,
    commit:row => scalar<boolean>('assessment_commit($1)',[row]),
  };
  await t.test('RLS on every private table; only service role may execute RPCs',async () => {
    assert.equal(await scalar(`(select count(*)::int from pg_class where relnamespace='assessment'::regnamespace and relkind='r' and relrowsecurity)`),3);
    for (const role of ['anon','authenticated','service_role']) {
      for (const rpc of ['assessment_load(text)','assessment_commit(jsonb)','assessment_limit(text)']) {
        assert.equal(await scalar(`has_function_privilege($1,$2,'execute')`,[role,rpc]),role === 'service_role');
      }
      assert.equal(await scalar(`has_schema_privilege($1,'assessment','usage')`,[role]),false);
    }
  });
  await t.test('per-client limit at 120 requests, using a single transaction clock',async () => {
    await db.transaction(async tx => {
      const { rows } = await tx.query<{ allowed:boolean }>(`select assessment_limit('bucket') as allowed from generate_series(1,121)`);
      assert.equal(rows.filter(r => r.allowed).length,120);
      assert.equal(rows[120].allowed,false);
    });
    assert.equal(await store.limit('other'),true);
  });
  await t.test('API persists results, rejects stale commits and queues one consented email',async () => {
    await db.exec('set role service_role');
    const c = client(store);
    await c.startShort();
    for (let n=1;n<=5;n++) await c.send({ type:'answer',id:`A1-${n}`,answer:'none' });
    const done = await c.send({ type:'finish',note:'',email:'test@example.org',consent:true });
    assert.equal(done.view.kind,'result');
    assert.doesNotMatch(JSON.stringify(done),/test@example/);
    await db.exec('reset role');
    const row = (await db.query<Row>('select * from assessment.sessions')).rows[0];
    assert.equal(row.state.level?.code,'L0');
    assert.equal(row.state.answers.length,5);
    assert.equal(await store.commit(row),false);
    assert.equal(await scalar('(select count(*)::int from assessment.mail_queue)'),0);
    await db.exec('set role service_role');
    const mail = c.packet({ type:'cta',button:'BTN-EMAIL' });
    for (let i=0;i<2;i++) assert.equal((await c.post(mail)).status,200);
    await db.exec('reset role');
    assert.equal(await scalar('(select count(*)::int from assessment.mail_queue)'),1);
    assert.equal(await scalar('(select count(*)::int from assessment.item_review where review_none)'),5);
    assert.equal(await scalar(`(select visits::int from assessment.screen_review where screen='result')`),1);
    assert.equal(await scalar('(select median_s from assessment.duration_review)'),row.state.duration_s);
  });
});
