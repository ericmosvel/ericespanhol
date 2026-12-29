import { blocks, type Block, type Entry, type Level, type Port } from './data.ts';

export const start: Record<Entry,Block> = {
  'E1-NUNCA':'A1', 'E1-POCO':'A1', 'E1-ALGO':'A2', 'E1-REGULAR':'B1',
};
const pass = ['A1','A2','B1','B2P'] as const;
const borderline = ['L1B','A1_A2','A2_B1','B1_B2'] as const;
const ranks: Record<Level,number> = { L0:1,L1B:1,A1:1,A1_A2:2,A2:2,A2_B1:3,B1:3,B1_B2:4,B2P:4 };
export type Estimate = { code: Level; descents: 0|1; early_stop: boolean };
export type Scores = Partial<Record<Block,number>>;

// R2–3: replay only completed blocks. A missing score is the next block to serve.
export function estimate(entry: Entry, scores: Scores): Estimate | { next: Block } {
  const first = blocks.indexOf(start[entry]);
  let i = first;
  let descents: 0|1 = 0;
  const finish = (code: Level, early_stop = false): Estimate => ({ code, descents, early_stop });
  for (;;) {
    const score = scores[blocks[i]];
    if (score === undefined) return { next: blocks[i] };
    if (!Number.isInteger(score) || score < 0 || score > 5) throw new RangeError('Invalid score');
    if (score >= 4) {
      if (entry === 'E1-NUNCA' || descents || i === blocks.length - 1) return finish(pass[i]);
      i++;
    } else if (score === 3) return finish(borderline[i]);
    else if (i === 0) return finish(score <= 1 ? 'L0' : 'L1B');
    else if (i === first && !descents) {
      descents = 1;
      i--;
    } else return descents ? finish('L0',true) : finish(pass[i-1]);
  }
}

// R4: insertion order is the tie-break order for both stable sorts.
const dimensions = {
  B:[2,3], D:[5,6], G:[11,12], 'E-CONF':[9], 'E-FLU':[8], 'E-PRON':[7], C:[4], A:[1], F:[10],
};
export type Dimension = keyof typeof dimensions;
export function profile(values: number[]) {
  if (values.length !== 15 || values.some(v => !Number.isInteger(v) || v < 1 || v > 5))
    throw new RangeError('Invalid Likert scale');
  const mean = (ids: number[]) => ids.reduce((sum,id) => sum + values[id-1],0) / ids.length;
  const keys = Object.keys(dimensions) as Dimension[];
  const means = {} as Record<Dimension,number>;
  for (const key of keys) means[key] = mean(dimensions[key]);
  const attention = keys.filter(k => means[k] >= 3.5).sort((a,b) => means[b]-means[a]).slice(0,2);
  const strengths = keys.filter(k => means[k] <= 2).sort((a,b) => means[a]-means[b]).slice(0,2);
  const p_mean = mean([13,14,15]);
  const band = p_mean < 2.5 ? 'EN_DESARROLLO' : p_mean < 4 ? 'INTERMEDIA' : 'ALTA';
  return { means, attention, strengths, p_mean, p_value: Math.min(4,Math.floor(p_mean)), band } as const;
}

export type Contrast = 'SOBRE'|'INSEG'|'COMP-EXPR'|'AUTONOMIA'|'COHERENTE';
export function contrast(level: Level, values: number[], hits: number, total: number) {
  const p = profile(values);
  const r_value = ranks[level];
  const d = p.p_value - r_value;
  const rate = total ? hits / total : 0;
  const messages: Contrast[] = [];
  if (d >= 2) messages.push('SOBRE');
  if (d <= -2) messages.push('INSEG');
  if (total >= 4 && rate >= .75 && p.means.D >= 3.5) messages.push('COMP-EXPR');
  if (p.means.G >= 3.5) messages.push('AUTONOMIA');
  if (!messages.length) messages.push('COHERENTE');
  return { ...p, r_value, d, comprehension_rate:rate, messages:messages.slice(0,2) };
}

export const showPort = (code: Level) => code !== 'L0' && code !== 'L1B';
export const ports: Port[] = ['P-1','P-2','P-3'];
export function portResult(errors: Port[]) {
  return { count: Math.min(2,errors.length), errors };
}
