export const experience = {
  'E1-NUNCA': 'Nunca estudei espanhol',
  'E1-POCO': 'Entendo um pouco, mas falo pouco',
  'E1-ALGO': 'Já converso com alguma frequência',
  'E1-REGULAR': 'Uso o espanhol com regularidade',
};
export const goals = {
  'E2-VIAJE': ['Viagens e turismo', 'situações de viagem: aeroporto, hotel, restaurantes e transporte'],
  'E2-DIA': ['Conversas do dia a dia', 'conversas cotidianas e expressões naturais'],
  'E2-TRABAJO': ['Trabalho e negócios', 'vocabulário e frases para o ambiente profissional'],
  'E2-REUNIONES': ['Reuniões e apresentações profissionais', 'como opinar, concordar e apresentar ideias'],
  'E2-ESTUDIOS': ['Estudos e formação acadêmica', 'leitura e escrita de textos mais formais'],
  'E2-AMIGOS': ['Conversas com amigos ou familiares que falam espanhol', 'conversas informais e expressões naturais'],
  'E2-CLIENTES': ['Relacionamento com clientes ou empresas de países hispanofalantes', 'e-mails, ligações e negociação com clientes'],
  'E2-OTRAS': ['Outras situações', ''],
};
export const scale = ['Discordo totalmente', 'Discordo', 'Nem concordo nem discordo', 'Concordo', 'Concordo totalmente'];
export const pages = [
  { title: 'Quando falo espanhol…', items: {
    L1: 'Tenho dificuldade para encontrar as palavras certas quando preciso responder em espanhol.',
    L2: 'Primeiro penso em português e depois traduzo a frase para o espanhol.',
    L3: 'Construo algumas frases em espanhol seguindo a estrutura do português.',
    L4: 'Mesmo conhecendo as palavras, tenho dificuldade para construir uma frase correta em espanhol.',
    L5: 'Tenho dificuldade para dar mais detalhes quando explico uma ideia em espanhol.',
    L6: 'Às vezes não sei como continuar uma conversa depois de responder a uma pergunta.',
  }},
  { title: 'Quando falo ou escuto espanhol…', items: {
    L7: 'Tenho dificuldade para pronunciar algumas palavras de forma clara em espanhol.',
    L8: 'Faço muitas pausas quando falo espanhol porque preciso pensar antes de falar.',
    L9: 'Às vezes tenho medo de cometer erros e prefiro falar pouco.',
    L10: 'Tenho dificuldade para entender o espanhol quando as pessoas falam em velocidade natural.',
    L11: 'Quando não conheço uma palavra em espanhol, tenho dificuldade para explicar o que quero dizer de outra maneira.',
    L12: 'Quando não entendo algo, tenho dificuldade para pedir que a pessoa repita ou explique de novo.',
  }},
  { title: 'Em espanhol, eu consigo…', items: {
    L13: 'Consigo falar sobre minha rotina e minhas atividades do dia a dia em espanhol.',
    L14: 'Consigo contar em espanhol algo que aconteceu comigo.',
    L15: 'Consigo dar minha opinião em espanhol e explicar por quê.',
  }},
];
export const blocks = ['A1','A2','B1','B2'] as const;
export type Block = typeof blocks[number];
export type Level = 'L0'|'L1B'|'A1'|'A1_A2'|'A2'|'A2_B1'|'B1'|'B1_B2'|'B2P';
export type Entry = keyof typeof experience;
export type Goal = keyof typeof goals;
export type Port = `P-${1|2|3}`;
export type Item = `${Block}-${1|2|3|4|5}` | Port;
export type Choice = 'a'|'b'|'c'|'none';
type Card = { title: string; lines: string[] };
export type Result = {
  label: string; marker: number; summary: string; profile?: Card; contrast?: Card;
  friends?: Card; next: Card; notice: string; email: boolean;
};
export type Question = {
  id: Item; skill: 'VOC'|'GRA'|'LEC'|'AUD'|'PORT'; prompt: string; passage?: string;
  options: [Choice,string][]; audio?: string; plays: number;
};
export const maxPlays = 2;
export type View =
  | { kind: 'welcome'|'experience'|'goals'|'close'|'abandoned' }
  | { kind: 'likert'; page: number }
  | { kind: 'item'; question: Question }
  | { kind: 'result'; result: Result };
export type Reply = { revision: number; view: View; previousAnswerSaved?: boolean };
