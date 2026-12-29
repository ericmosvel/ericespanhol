import type { Level, Port } from './data.ts';
import type { Contrast, Dimension } from './scoring.ts';

// §8.1: label, position on the half-step scale, message, suggested focus.
export const levels: Record<Level,[string,number,string,string]> = {
  L0:['Começando do zero',0,'Você está dando os primeiros passos, e isso já é um começo importante. Todo mundo começa de algum lugar, e o espanhol tem a vantagem de ser próximo do português.','Saudações, apresentações, números e frases úteis para viagens.'],
  L1B:['A1 em construção',1,'Você já reconhece algumas palavras e estruturas básicas e está construindo sua base. Com prática regular, essa base se consolida.','Vocabulário essencial e frases curtas do dia a dia.'],
  A1:['A1',2,'Seu resultado indica que você entende e usa o espanhol em situações muito simples, como se apresentar e fazer pedidos básicos.','Mais vocabulário, perguntas e respostas simples e primeiros passos com o passado e os planos.'],
  A1_A2:['A1 → A2',3,'Você está na transição entre o básico e o nível seguinte: já domina boa parte das bases e começa a lidar com situações um pouco mais variadas.','Consolidar o passado e ampliar o vocabulário de viagens e rotina.'],
  A2:['A2',4,'Seu resultado indica que você lida com situações cotidianas simples, como viagens, compras e rotina.','Falar com mais naturalidade, contar experiências e usar o passado com segurança.'],
  A2_B1:['A2 → B1',5,'Você está na transição para um nível mais independente: já se comunica em situações comuns e começa a ir além de frases prontas.','Contar histórias com mais detalhes e começar a dar opiniões.'],
  B1:['B1',6,'Seu resultado indica que você se comunica em situações do dia a dia e sobre temas familiares, com certa autonomia.','Opinar, argumentar e ganhar naturalidade em conversas mais longas.'],
  B1_B2:['B1 → B2',7,'Você está perto de um nível mais avançado: já lida bem com temas variados e começa a se expressar com mais precisão.','Precisão no vocabulário, conectores e registro formal.'],
  B2P:['B2 ou superior',8,'Seu resultado indica boa autonomia em espanhol. Este teste curto não mede níveis mais avançados com precisão, por isso mostramos B2 ou superior.','Vocabulário mais variado, nuances e uso profissional do idioma.'],
};
export const early = 'Adoramos que você tenha participado deste teste. Temos uma notícia incrível: mesmo que o teste tenha terminado para você, queremos dizer que você tem um potencial enorme para aprender espanhol do zero, como um caderno novo.';
// §8.2 and §8.5: attention, strength, focus.
export const dimensions: Record<Dimension,[string,string,string]> = {
  A:['Você indicou que sabe o que quer dizer, mas nem sempre encontra as palavras.','Você indicou que costuma encontrar as palavras de que precisa.','Ampliar o vocabulário por temas e revisar com repetição espaçada.'],
  B:['Você indicou que o português ainda influencia bastante a forma como você monta as frases.','Você indicou que pensa em espanhol sem depender tanto do português.','Comparar português e espanhol, com atenção aos falsos amigos.'],
  C:['Você indicou que montar frases corretas ainda exige muito esforço.','Você indicou que monta frases com segurança.','Praticar estruturas frequentes em frases completas.'],
  D:['Você indicou que responde, mas tem dificuldade para desenvolver e continuar a conversa.','Você indicou que desenvolve suas ideias com facilidade.','Praticar respostas mais longas e perguntas para continuar a conversa.'],
  'E-PRON':['Você indicou que algumas palavras ainda são difíceis de pronunciar com clareza.','Você indicou que se sente bem com sua pronúncia.','Treinar sons difíceis imitando falantes nativos (shadowing).'],
  'E-FLU':['Você indicou que precisa fazer muitas pausas para pensar antes de falar.','Você indicou que fala sem precisar de muitas pausas.','Usar frases-modelo para falar com mais ritmo.'],
  'E-CONF':['Você indicou que o medo de errar faz você falar menos do que poderia.','Você indicou que se sente confiante para falar, mesmo cometendo erros.','Falar em um ambiente seguro, em que errar faz parte do processo.'],
  F:['Você indicou que entender o espanhol em velocidade natural ainda é um desafio.','Você indicou que entende bem o espanhol falado.','Escutar áudios curtos e aumentar a velocidade aos poucos.'],
  G:['Você indicou que, quando falta uma palavra ou você não entende algo, é difícil sair da situação.','Você indicou que sabe se virar quando falta uma palavra.','Aprender frases para pedir repetição e reformular ideias.'],
};
export const neutral = 'Você não indicou grandes dificuldades. Vamos continuar avançando!';
export const capacity = {
  EN_DESARROLLO:'Você indicou que ainda está começando a se expressar em espanhol, e tudo bem.',
  INTERMEDIA:'Você indicou que já consegue se comunicar em algumas situações, mas ainda com esforço.',
  ALTA:'Você indicou que se sente bem para se expressar em espanhol em várias situações.',
};
export const contrasts: Record<Contrast,[string,string]> = {
  SOBRE:['Seu resultado ficou abaixo do que você imaginava','Isso costuma acontecer: como o espanhol é parecido com o português, entender com facilidade pode dar a sensação de saber mais do que se consegue usar ao falar ou escrever. Praticar a produção ajuda a ajustar essa percepção.'],
  INSEG:['Você sabe mais do que acha','Seu resultado ficou acima do que você percebe em si mesmo. Isso costuma acontecer com quem é exigente ou tem medo de errar. Praticar a fala em um ambiente tranquilo pode ajudar a ganhar confiança.'],
  'COMP-EXPR':['Você entende mais do que consegue expressar','Seu desempenho em compreensão foi bom, mas você indicou dificuldade para desenvolver suas ideias ao falar. O foco ideal é a produção: falar e escrever mais, com frases-modelo e prática guiada.'],
  AUTONOMIA:['Aprenda a se virar quando faltar uma palavra','Você indicou dificuldade para pedir repetição ou explicar de outra maneira. Frases-ponte como «¿Puedes repetir, por favor?» e técnicas para reformular trazem muita segurança em conversas reais.'],
  COHERENTE:['Sua percepção e seu resultado estão alinhados','Você conhece bem o seu momento no idioma, e isso ajuda muito a escolher o que praticar primeiro.'],
};
export const counts = ['Sem sinais relevantes de falsos amigos','Alguns falsos amigos para revisar','Atenção ao portunhol: vale a pena trabalhar os falsos amigos'];
export const explanations: Record<Port,string> = {
  'P-1':'«Embarazada» significa grávida. Não tem o sentido de «embaraçada» (constrangida) em português.',
  'P-2':'«Exquisito» significa delicioso, não esquisito. Para dizer esquisito, use «raro» ou «extraño».',
  'P-3':'No uso mais comum, «oficina» é escritório. A oficina mecânica, em espanhol, é «taller».',
};
export const notice = 'Este resultado é uma estimativa orientativa, baseada em um teste curto de autopercepção e de múltipla escolha. Não é uma certificação oficial nem equivale a um exame como o DELE ou o SIELE. Para uma avaliação mais precisa, uma conversa com um professor ajuda a confirmar seu nível.';
