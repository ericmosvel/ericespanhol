import { advance, createSession, envelope, Invalid, type Session } from './session.ts';

export interface Row {
  id:string; revision:number; request:string; state:Session;
}
export interface Store {
  limit(key:string):Promise<boolean>;
  load(id:string):Promise<Row|undefined>;
  commit(row:Row):Promise<boolean>;
}
async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes),b => b.toString(16).padStart(2,'0')).join('');
}
async function payload(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw new Invalid();
  const decoder = new TextDecoder();
  let length = 0, body = '';
  for (;;) {
    const { done,value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 8192) {
      await reader.cancel();
      throw new Invalid();
    }
    body += decoder.decode(value,{ stream:true });
  }
  const parsed = envelope.safeParse(JSON.parse(body + decoder.decode()));
  if (!parsed.success) throw new Invalid();
  return parsed.data;
}
export async function handle(req: Request, origin: string, ip: string, store: Store) {
  if (!origin || req.headers.get('origin') !== origin) return new Response(null,{ status:403 });
  const headers = {
    'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'content-type', 'Cache-Control':'no-store', Vary:'Origin',
  };
  const empty = (status:number) => new Response(null,{ headers,status });
  if (req.method === 'OPTIONS') return empty(204);
  if (req.method !== 'POST') return empty(405);
  try {
    const { token,request,revision,action } = await payload(req);
    if (!await store.limit(await digest(`ip:${ip}`))) return empty(429);
    const id = await digest(`session:${token}`);
    const old = await store.load(id);
    const respond = (row:Row,previousAnswerSaved = false) =>
      Response.json({ revision:row.revision,view:row.state.view,previousAnswerSaved },{ headers });
    if (old?.request === request && old.revision === revision+1) {
      // A lost response can prompt an edit after commit. Never score the item twice.
      const last = old.state.answers.at(-1);
      return respond(old,action.type === 'answer' && last?.id === action.id && last.answer !== action.answer);
    }
    if (action.type === 'start' ? old || revision !== 0 : !old || old.revision !== revision) return empty(409);
    const now = Date.now();
    const state = old ? advance(old.state,action,now) : createSession(now,crypto.getRandomValues(new Uint32Array(1))[0]);
    const row = { id, request, revision:revision+1,state };
    if (!await store.commit(row)) return empty(409);
    return respond(row);
  } catch (error) {
    return empty(error instanceof Invalid || error instanceof SyntaxError ? 400 : 503);
  }
}
