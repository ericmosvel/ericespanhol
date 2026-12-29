import { z } from 'zod';
import { bank, question } from './bank.ts';
import { experience, goals, maxPlays, pages, type Choice, type Entry, type Goal, type Item, type View } from './data.ts';
import { estimate, ports, showPort, start, type Estimate, type Scores } from './scoring.ts';
import { report } from './report.ts';

const text = z.string().trim().max(300);
const command = z.discriminatedUnion('type',[
  z.strictObject({ type:z.literal('start') }),
  z.strictObject({ type:z.literal('begin') }),
  z.strictObject({ type:z.literal('experience'), value:z.enum(Object.keys(experience) as Entry[]) }),
  z.strictObject({ type:z.literal('goals'), values:z.array(z.enum(Object.keys(goals) as Goal[])).min(1).max(8), other:text }),
  z.strictObject({ type:z.literal('likert'), values:z.array(z.int().min(1).max(5)).max(6) }),
  z.strictObject({ type:z.literal('back') }),
  z.strictObject({ type:z.literal('play'), id:z.string() }),
  z.strictObject({ type:z.literal('answer'), id:z.string(), answer:z.enum(['a','b','c','none']) }),
  z.strictObject({ type:z.literal('finish'), note:text, email:z.union([z.literal(''),z.email().max(254)]), consent:z.boolean() }),
  z.strictObject({ type:z.literal('abandon') }),
  z.strictObject({ type:z.literal('cta'), button:z.enum(['BTN-PRINCIPAL','BTN-EMAIL','BTN-REPETIR']) }),
]);
export const envelope = z.strictObject({
  token:z.uuidv4(), request:z.uuidv4(), revision:z.int().min(0), action:command,
});
export type Action = z.infer<typeof command>;
type EventName = 'test_started'|'screen_viewed'|'item_answered'|'block_completed'|'level_estimated'|'result_viewed'|'cta_clicked'|'test_abandoned';
type Answer = { id:Item; answer:Choice; correct:boolean; ms:number; plays:number };
export interface Session {
  started:number; entered:number; seed:number; view:View;
  entry?:Entry; goals:Goal[]; other:string; likert:number[]; answers:Answer[];
  scores:Scores; level?:Estimate; report?:ReturnType<typeof report>;
  note?:string; email?:string; consentAt?:number; duration_s?:number;
  events:{ name:EventName; at:number; data:object }[];
}
export class Invalid extends Error {}
function requireState(ok: unknown): asserts ok {
  if (!ok) throw new Invalid();
}
function screen(view: View) {
  if (view.kind === 'item') return view.question.id;
  if (view.kind === 'likert') return `S-LIKERT-P${view.page+1}`;
  return view.kind;
}
export function createSession(now: number, seed: number): Session {
  return {
    started:now, entered:now, seed, view:{ kind:'welcome' }, goals:[], other:'', likert:[], answers:[], scores:{},
    events:[{ name:'test_started',at:now,data:{} },{ name:'screen_viewed',at:now,data:{ screen_id:'welcome' } }],
  };
}

// Work on a private copy. The store atomically commits it only at the expected revision.
export function advance(original: Session, action: Action, now: number): Session {
  const s = structuredClone(original);
  const v = s.view;
  const log = (name: EventName, data: object) => s.events.push({ name,at:now,data });
  const item = (id: Item): View => ({ kind:'item',question:question(id,s.seed,0) });
  switch (action.type) {
    case 'begin':
      requireState(v.kind === 'welcome');
      s.view = { kind:'experience' };
      break;
    case 'experience':
      requireState(v.kind === 'experience');
      s.entry = action.value;
      s.view = { kind:'goals' };
      break;
    case 'goals':
      requireState(v.kind === 'goals' && s.entry && new Set(action.values).size === action.values.length);
      requireState(action.values.includes('E2-OTRAS') === Boolean(action.other));
      s.goals = action.values;
      s.other = action.other;
      s.view = s.entry === 'E1-NUNCA' ? item('A1-1') : { kind:'likert',page:0 };
      break;
    case 'back':
      requireState(v.kind === 'likert' && v.page > 0);
      s.view = { kind:'likert',page:v.page-1 };
      break;
    case 'likert':
      requireState(v.kind === 'likert' && s.entry && action.values.length === Object.keys(pages[v.page].items).length);
      s.likert.splice(v.page * 6,action.values.length,...action.values);
      s.view = v.page === pages.length-1 ? item(`${start[s.entry]}-1`) : { kind:'likert',page:v.page+1 };
      break;
    case 'play':
      requireState(v.kind === 'item' && v.question.id === action.id && v.question.audio && v.question.plays < maxPlays);
      v.question.plays++;
      return s;
    case 'answer': {
      requireState(v.kind === 'item' && v.question.id === action.id && s.entry);
      const { id,plays,skill } = v.question;
      const answer = { id, answer:action.answer, correct:action.answer === bank[id][5], ms:now-s.entered, plays };
      s.answers.push(answer);
      log('item_answered',answer);
      if (skill === 'PORT') {
        const next = ports[s.answers.filter(a => bank[a.id][0] === 'PORT').length];
        s.view = next ? item(next) : { kind:'close' };
        break;
      }
      const step = estimate(s.entry,s.scores);
      requireState('next' in step);
      const block = step.next;
      const answers = s.answers.filter(a => a.id.startsWith(block));
      const next = ([1,2,3,4,5] as const)[answers.length];
      if (next) {
        s.view = item(`${block}-${next}`);
        break;
      }
      const score = answers.filter(a => a.correct).length;
      s.scores[block] = score;
      log('block_completed',{ block,score });
      const decision = estimate(s.entry,s.scores);
      if ('next' in decision) s.view = item(`${decision.next}-1`);
      else {
        s.level = decision;
        log('level_estimated',decision);
        s.view = showPort(decision.code) ? item('P-1') : { kind:'close' };
      }
      break;
    }
    case 'finish': {
      requireState(v.kind === 'close' && s.level && (!action.email || action.consent));
      if (action.email) {
        s.email = action.email;
        s.consentAt = now;
      }
      s.note = action.note;
      const comprehension = s.answers.filter(a => ['LEC','AUD'].includes(bank[a.id][0]));
      const errors = ports.filter(id => s.answers.some(a => a.id === id && !a.correct));
      s.report = report(s.level,s.goals,s.other,s.likert,comprehension.filter(a => a.correct).length,
        comprehension.length,errors,Boolean(s.email));
      s.view = { kind:'result',result:s.report.result };
      s.duration_s = Math.round((now-s.started)/1000);
      log('result_viewed',{ messages_shown:s.report.messages_shown });
      break;
    }
    case 'abandon':
      requireState(v.kind !== 'result' && v.kind !== 'abandoned');
      log('test_abandoned',{ last_screen_id:screen(v) });
      s.view = { kind:'abandoned' };
      return s;
    case 'cta':
      requireState(v.kind === 'result' && (action.button !== 'BTN-EMAIL' || s.email));
      requireState(!s.events.some(e => e.name === 'cta_clicked' && 'button_id' in e.data && e.data.button_id === action.button));
      log('cta_clicked',{ button_id:action.button });
      return s;
    default: throw new Invalid();
  }
  s.entered = now;
  log('screen_viewed',{ screen_id:screen(s.view) });
  return s;
}
