import { goals, type Goal, type Port, type Result } from './data.ts';
import { capacity, contrasts, counts, dimensions, early, explanations, levels, neutral, notice } from './messages.ts';
import { contrast, portResult, type Estimate } from './scoring.ts';

export function report(level: Estimate, selected: Goal[], other: string, values: number[],
  hits: number, total: number, errors: Port[], email: boolean) {
  const [label,marker,message,focus] = levels[level.code];
  const ids = [`MSG-NIVEL-${level.code}${level.early_stop ? '-EARLY' : ''}`];
  const derived = values.length ? contrast(level.code,values,hits,total) : null;
  const choices = (Object.keys(goals) as Goal[]).filter(id => selected.includes(id)).slice(0,2)
    .map(id => id === 'E2-OTRAS' ? [other,other] : goals[id]);
  const objectives = choices.map(([s]) => s[0].toLocaleLowerCase('pt-BR') + s.slice(1)).join(' e também em ');
  const topics = choices.map(([,theme]) => theme).join('; ');
  const list = [focus,...(derived?.attention ?? []).map(k => dimensions[k][2])]
    .map((s,i) => `(${i+1}) ${s.replace(/\.$/,'')}`).join('; ');
  const result: Result = {
    label, marker, summary: level.early_stop ? early : message, email, notice,
    next: { title:'Seu próximo passo', lines:[
      `Para o seu momento, estes são os focos mais úteis agora: ${list}. E, como você quer falar espanhol em ${objectives}, vale praticar ${topics}.`,
    ] },
  };
  if (derived) {
    const lines: string[] = [];
    if (derived.attention.length) {
      for (const k of derived.attention) {
        lines.push(dimensions[k][0]);
        ids.push(`MSG-DIM-${k}-ATENCION`);
      }
      for (const k of derived.strengths) {
        lines.push(dimensions[k][1]);
        ids.push(`MSG-DIM-${k}-FUERTE`);
      }
      lines.push(capacity[derived.band]);
      ids.push(`MSG-CAP-${derived.band}`);
    } else {
      lines.push(neutral);
      ids.push('MSG-PERFIL-SIN-DIFICULTADES');
    }
    result.profile = { title:'Seu perfil', lines };
    result.contrast = { title:'Percepção vs. resultado', lines:derived.messages.flatMap(k => contrasts[k]) };
    ids.push(...derived.messages.map(k => `MSG-CONTRASTE-${k}`));
    // §8: short results omit card 4, even when R6 administered the items (T-10).
    if (errors.length) {
      const { count } = portResult(errors);
      result.friends = { title:'Falsos amigos', lines:[counts[count],...errors.map(k => explanations[k])] };
      ids.push(`MSG-PORTCOUNT-${count}`,...errors.map(k => `MSG-PORT-${k.replace('-','')}`));
    }
  }
  ids.push('MSG-PROXIMO-PLANTILLA','MSG-AVISO');
  return { result, derived, messages_shown:ids };
}
