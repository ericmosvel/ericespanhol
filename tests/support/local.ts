import type { IncomingMessage, ServerResponse } from 'node:http';
import { handle } from '../../supabase/functions/_shared/api.ts';
import { memoryStore } from '../helpers/memory-store.ts';

export function localAssessment() {
  const store = memoryStore();
  return async (req:IncomingMessage,res:ServerResponse) => {
    const origin = `http://${req.headers.host}`;
    if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || req.method !== 'POST') {
      res.writeHead(403).end();
      return;
    }
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 8192) { res.writeHead(413).end(); return; }
    }
    const request = new Request(origin,{ method:'POST',headers:{ origin:req.headers.origin ?? '' },body });
    const response = await handle(request,origin,'local',store);
    res.writeHead(response.status,Object.fromEntries(response.headers)).end(await response.text());
  };
}
