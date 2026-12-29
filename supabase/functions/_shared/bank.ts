import type { Choice, Item, Question } from './data.ts';

type Row = [Question['skill'], string, string, string, string, Exclude<Choice,'none'>, string?];
// §5–6. Server only. Keys refer to stable IDs before shuffling.
export const bank: Record<Item,Row> = {
  'A1-1': ['VOC','Quieres pagar en un restaurante. Le dices al mesero: «¿Me trae la ______, por favor?»','cuenta','propina','carta','a'],
  'A1-2': ['GRA','El hotel ______ cerca del aeropuerto.','hay','es','está','c'],
  'A1-3': ['GRA','Nosotros ______ en una tienda en Medellín.','trabajamos','trabajan','trabajo','a'],
  'A1-4': ['LEC','¿Dónde trabaja Laura?','En una escuela','En un restaurante','En un hotel','c','Hola, me llamo Laura. Soy de Cali y trabajo en un hotel. Mi día empieza a las siete de la mañana.'],
  'A1-5': ['AUD','¿Por cuántas noches quiere la habitación?','Dos','Tres','Cinco','b'],
  'A2-1': ['VOC','En la tienda, la vendedora dice: «Son cuarenta mil pesos». Esa información es el ______.','premio','pedido','precio','c'],
  'A2-2': ['GRA','El año pasado ______ a Cartagena de vacaciones.','viajaré','viajé','viajo','b'],
  'A2-3': ['GRA','Mañana ______ a llamar al hotel para confirmar la reserva.','voy','tengo','quiero','a'],
  'A2-4': ['LEC','¿Qué cambió?','El lugar','La hora','El día','b','Hola, Andrés: la reunión de mañana cambió. Ahora es a las 10:30 y no a las 9:00. Nos vemos en la sala 3 del segundo piso. Saludos, Marta.'],
  'A2-5': ['AUD','¿Dónde está el museo?','Frente a un banco','Detrás de un hotel','Al lado de una farmacia','c'],
  'B1-1': ['VOC','Necesito ______ la reunión de hoy porque tengo otro compromiso.','aplicar','aplazar','aplaudir','b'],
  'B1-2': ['GRA','Cuando yo era niño, mi familia siempre ______ a la costa en vacaciones.','viajó','ha viajado','viajaba','c'],
  'B1-3': ['GRA','Espero que mañana ______ buen tiempo para la excursión.','haga','hace','hará','a'],
  'B1-4': ['LEC','¿Cuál es el propósito del correo?','Cancelar un pedido','Pedir un descuento por pago anticipado','Avisar que el pedido llegó incompleto y preguntar cuándo llegará lo que falta','c','Estimado señor Ruiz: Le escribo porque el pedido que recibimos ayer llegó incompleto: faltan dos de las cinco cajas que solicitamos. Le agradecería que nos informara cuándo podrán enviarlas. Cordialmente, Paula Gómez.'],
  'B1-5': ['AUD','¿Por qué la persona no puede ir el viernes?','Tiene que terminar un trabajo','Está enfermo','Viaja a otra ciudad','a'],
  'B2-1': ['VOC','Después de analizar los resultados, el comité decidió ______ el presupuesto del próximo año.','recordar','recorrer','recortar','c'],
  'B2-2': ['GRA','Es importante que todos los empleados ______ la política de seguridad antes de empezar.','conocen','conozcan','conocerán','b'],
  'B2-3': ['GRA','La nueva sede ______ por el presidente de la empresa el año pasado.','fue inaugurada','inauguró','estaba inaugurando','a'],
  'B2-4': ['LEC','¿Qué plantea la dirección?','Que las ventas ya cayeron','Reducir el personal de la empresa','Renegociar los contratos con los proveedores para evitar que el crecimiento se frene','c','Aunque las ventas aumentaron un 5 % en el primer semestre, la dirección advirtió que el crecimiento podría frenarse si los costos de importación siguen subiendo. Por ello, propone renegociar los contratos con los proveedores antes de fin de año.'],
  'B2-5': ['AUD','¿Cuál es la opinión de quien habla?','Prefiere lanzar el producto de inmediato','Cree que conviene esperar al próximo trimestre','Quiere cancelar el producto definitivamente','b'],
  'P-1': ['PORT','Mi hermana está *embarazada*.','Envergonhada','Grávida','Cansada','b'],
  'P-2': ['PORT','Esta sopa está *exquisita*.','Estranha','Muito quente','Deliciosa','c'],
  'P-3': ['PORT','Trabajo en una *oficina*.','Escritório','Oficina mecânica','Fábrica','a'],
};

export function question(id: Item, seed: number, plays: number): Question {
  const [skill,prompt,a,b,c,,passage] = bank[id];
  const options: Question['options'] = [['a',a],['b',b],['c',c]];
  // Reproducible Fisher–Yates, independent of the path through the test.
  let n = seed;
  for (const ch of id) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  for (let i = options.length - 1; i > 0; i--) {
    n = Math.imul(n,1664525) + 1013904223;
    const j = Math.floor((n >>> 0) / 2 ** 32 * (i+1));
    [options[i],options[j]] = [options[j],options[i]];
  }
  options.push(['none','Não sei']);
  const audio = skill === 'AUD' ? `${id.split('-')[0]}/audio_${id}.mp3` : undefined;
  return { id, skill, prompt, passage, options, audio, plays };
}
