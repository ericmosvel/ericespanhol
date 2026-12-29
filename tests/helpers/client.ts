import assert from 'node:assert/strict';
import { handle, type Store } from '../../supabase/functions/_shared/api.ts';
import type { Reply } from '../../supabase/functions/_shared/data.ts';

export const origin = 'https://example.org';
export function client(store:Store) {
  const token = crypto.randomUUID();
  let revision = 0;
  function packet(action:object) {
    return { action,token,revision,request:crypto.randomUUID() };
  }
  function post(body:object) {
    return handle(new Request(origin,{ method:'POST',headers:{ origin },body:JSON.stringify(body) }),origin,'local',store);
  }
  async function send(action:object):Promise<Reply> {
    const response = await post(packet(action));
    assert.equal(response.status,200,JSON.stringify(action));
    const reply:Reply = await response.json();
    assert.equal(reply.revision,revision+1);
    revision = reply.revision;
    if (reply.view.kind !== 'result') {
      assert.doesNotMatch(JSON.stringify(reply),/"(scores|correct|seed|email|events|level|token)":/);
    }
    return reply;
  }
  async function startShort() {
    await send({ type:'start' });
    await send({ type:'begin' });
    await send({ type:'experience',value:'E1-NUNCA' });
    await send({ type:'goals',values:['E2-DIA'],other:'' });
  }
  return { packet,post,send,startShort };
}
