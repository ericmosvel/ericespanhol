import type { Choice, Entry, Item, Level } from '../../supabase/functions/_shared/data.ts';

// Independent expected answers from specification v2 §§5–6, never imported by the app.
export const correct: Record<Item,Exclude<Choice,'none'>> = {
  'A1-1':'a','A1-2':'c','A1-3':'a','A1-4':'c','A1-5':'b',
  'A2-1':'c','A2-2':'b','A2-3':'a','A2-4':'b','A2-5':'c',
  'B1-1':'b','B1-2':'c','B1-3':'a','B1-4':'c','B1-5':'a',
  'B2-1':'c','B2-2':'b','B2-3':'a','B2-4':'c','B2-5':'b',
  'P-1':'b','P-2':'c','P-3':'a',
};

// §9.5 T-01 through T-14, in order.
export const cases: [Entry,number[],Level,number,boolean?][] = [
  ['E1-POCO',[5,5,2],'A2',0],
  ['E1-POCO',[1],'L0',0],
  ['E1-POCO',[3],'L1B',0],
  ['E1-POCO',[2],'L1B',0],
  ['E1-ALGO',[2,5],'A1',1],
  ['E1-REGULAR',[2,2],'L0',1,true],
  ['E1-REGULAR',[5,5],'B2P',0],
  ['E1-REGULAR',[4,3],'B1_B2',0],
  ['E1-ALGO',[3],'A1_A2',0],
  ['E1-NUNCA',[4],'A1',0],
  ['E1-POCO',[4,4,4,2],'B1',0],
  ['E1-REGULAR',[3],'A2_B1',0],
  ['E1-ALGO',[4,2],'A2',0],
  ['E1-REGULAR',[2,3],'A1_A2',1],
];
export const likert = (a=3,b=3,c=3) => [...Array<number>(12).fill(3),a,b,c];
