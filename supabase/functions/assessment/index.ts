import { handle, type Row, type Store } from '../_shared/api.ts';

const origin = Deno.env.get('ASSESSMENT_ORIGIN') ?? '';
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const base = `${Deno.env.get('SUPABASE_URL')}/rest/v1`;
async function rpc<T>(name:string, params:object): Promise<T> {
  const res = await fetch(`${base}/rpc/${name}`,{
    method:'POST',
    headers:{ apikey:key, Authorization:`Bearer ${key}`, 'Content-Type':'application/json' },
    body:JSON.stringify(params),
  });
  if (!res.ok) throw new Error('Database unavailable');
  return res.json();
}
const store: Store = {
  limit: key => rpc<boolean>('assessment_limit',{ bucket:key }),
  load: async id => (await rpc<Row|null>('assessment_load',{ sid:id })) ?? undefined,
  commit: row => rpc<boolean>('assessment_commit',{ payload:row }),
};
Deno.serve(req => {
  const ip = req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown';
  return handle(req,origin,ip,store);
});
