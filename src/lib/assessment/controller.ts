import { maxPlays, pages, type Entry, type Goal, type Choice, type View, type Reply, type Question, type Result } from '../../../supabase/functions/_shared/data';
import type { Action } from '../../../supabase/functions/_shared/session';
import { prepareAudio } from './audio';

const get = <T extends HTMLElement = HTMLElement>(id:string) => document.querySelector<T>(`#${id}`)!;
const button = (id:string) => get<HTMLButtonElement>(id);
const form = get<HTMLFormElement>('steps');
const screens = form.querySelectorAll<HTMLElement>('[data-screen]');
const dialog = document.querySelector('dialog')!;
const input = (name:string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
const configured = document.querySelector<HTMLElement>('.assessment')!.dataset.endpoint;
const endpoint = configured || (['localhost','127.0.0.1'].includes(location.hostname) ? '/__assessment' : '');
const state = {
  token:crypto.randomUUID(), revision:0, view:{ kind:'welcome' } as View,
  busy:false, pending:'', leaving:false,
};
const status = get('status');
const error = get('error');
const listen = button('listen');
const retry = button('retry');

function packet(action:Action, request:string = crypto.randomUUID()) {
  return JSON.stringify({ token:state.token, revision:state.revision, request, action });
}
function notify(action:Action) {
  if (state.revision) navigator.sendBeacon(endpoint,packet(action));
}
function renderQuestion(q:Question) {
  get('instruction').textContent = q.skill === 'PORT' ? 'Qual é o significado da palavra destacada nesta frase em espanhol?'
    : q.skill === 'LEC' ? 'Leia o texto e escolha a resposta correta.'
    : q.audio ? 'Ouça o áudio (até 2 vezes) e escolha a resposta correta.'
    : 'Escolha a resposta correta. Se não souber, selecione Não sei: isso nos ajuda a medir seu nível com mais precisão.';
  const passage = get('passage');
  passage.hidden = !q.passage;
  passage.textContent = q.passage ?? '';
  listen.hidden = !q.audio;
  listen.textContent = `▶ Ouvir áudio · ${q.plays}/${maxPlays}`;
  const [before,word,after] = q.prompt.split('*');
  const title = get('question');
  title.textContent = before;
  if (word) {
    const mark = document.createElement('mark');
    mark.textContent = word;
    title.append(mark,after);
  }
  get('options').replaceChildren(...q.options.map(([id,text]) => {
    const node = get<HTMLTemplateElement>('choice').content.cloneNode(true) as DocumentFragment;
    node.querySelector('input')!.value = id;
    const label = node.querySelector('span')!;
    label.lang = id === 'none' || q.skill === 'PORT' ? 'pt-BR' : 'es';
    label.textContent = text;
    return node;
  }));
}
function renderResult(r:Result) {
  get('level').textContent = r.label;
  get('meter').style.setProperty('--marker',`${r.marker*12.5}%`);
  get('summary').textContent = r.summary;
  let index = 1;
  for (const key of ['profile','contrast','friends','next'] as const) {
    const card = document.querySelector<HTMLElement>(`[data-card="${key}"]`)!;
    const data = r[key];
    card.hidden = !data;
    if (!data) continue;
    card.style.setProperty('--reveal-index',String(index++));
    card.querySelector('h2')!.textContent = data.title;
    card.querySelector('div')!.replaceChildren(...data.lines.map((line,i) => {
      const p = document.createElement('p');
      if (key === 'contrast' && i%2 === 0) p.className = 'subtitle';
      p.textContent = line;
      return p;
    }));
  }
  button('send').hidden = !r.email;
  get('notice').textContent = r.notice;
}
function render(v:View) {
  const stage = v.kind === 'result' ? 3 : v.kind === 'item' || v.kind === 'close' ? 2 : v.kind === 'likert' ? 1 : 0;
  get('welcome').hidden = true;
  get('progress').hidden = v.kind === 'welcome';
  get('progress').querySelectorAll('li').forEach((li,i) => {
    li.classList.toggle('done',i < stage);
    if (i === stage) li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
  get('results').hidden = v.kind !== 'result';
  form.hidden = v.kind === 'result';
  if (v.kind === 'result') renderResult(v.result);
  if (v.kind === 'item') renderQuestion(v.question);
  const screenId = v.kind === 'likert' ? `likert${v.page}` : v.kind;
  for (const panel of screens) {
    panel.hidden = panel.dataset.screen !== screenId;
  }
  button('back').hidden = v.kind !== 'likert' || v.page === 0;
  const panel = v.kind === 'result' ? get('results') : form.querySelector<HTMLElement>('[data-screen]:not([hidden])')!;
  panel.querySelector('h1')!.focus({ preventScroll:true });
  window.scrollTo(0,0);
  if (v.kind !== 'result' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    panel.animate([{ opacity:0, transform:'translateY(10px)' },{ opacity:1, transform:'none' }],
      { duration:275,easing:getComputedStyle(panel).getPropertyValue('--motion-ease').trim() });
  }
}
function updateControls(busy:boolean, action:Action) {
  state.busy = busy;
  const pending = Boolean(state.pending);
  const editableRetry = pending && action.type === 'answer';
  const saving = busy && action.type !== 'play';
  form.setAttribute('aria-busy',String(busy));
  // Audio and failed answer submissions must not block pointer or keyboard input.
  for (const panel of screens) {
    const disabled = Boolean(panel.hidden) || saving || (pending && state.view.kind !== 'item');
    panel.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('input,textarea').forEach(el => el.disabled = disabled);
  }
  button('next').disabled = busy || (pending && !editableRetry);
  button('next').textContent = saving ? 'Enviando…' : editableRetry ? 'Tentar novamente'
    : state.view.kind === 'close' ? 'Ver meu resultado' : 'Continuar →';
  button('back').disabled = busy || pending;
  button('begin').disabled = busy || pending || !state.revision;
  button('send').disabled = busy || pending;
  button('restart').disabled = busy;
  retry.disabled = busy;
  if (state.view.kind === 'item') {
    const exhausted = state.view.question.plays >= maxPlays;
    listen.disabled = busy || pending || exhausted;
    listen.textContent = exhausted ? 'Limite de reproduções atingido' : `▶ Ouvir áudio · ${state.view.question.plays}/${maxPlays}`;
  }
}
async function submit(action:Action) {
  if (state.busy) return;
  updateControls(true,action);
  error.textContent = '';
  retry.hidden = true;
  retry.onclick = null;
  status.textContent = action.type === 'play' ? 'Preparando áudio…' : 'Carregando…';
  let player:Awaited<ReturnType<typeof prepareAudio>>|undefined;
  try {
    if (action.type === 'play' && state.view.kind === 'item' && state.view.question.audio) {
      player = await prepareAudio(state.view.question.audio);
    }
    // Keep the operation ID across retries, but read the current selection on each submit.
    state.pending ||= crypto.randomUUID();
    const response = await fetch(endpoint,{ method:'POST',body:packet(action,state.pending),signal:AbortSignal.timeout(15000) });
    if (response.status === 400) {
      state.pending = '';
      error.textContent = 'Confira suas respostas e tente novamente.';
      return;
    }
    if (!response.ok) throw new Error();
    const reply:Reply = await response.json();
    if (!reply.view || reply.revision !== state.revision+1) throw new Error();
    state.pending = '';
    state.revision = reply.revision;
    state.view = reply.view;
    status.textContent = '';
    if (player) {
      status.textContent = 'Reproduzindo áudio…';
      await player.play();
    } else if (action.type === 'cta') {
      button('send').hidden = true;
      status.textContent = configured ? 'Solicitação de envio registrada.' : 'Prévia local: nenhum e-mail foi enviado.';
    } else if (action.type !== 'start') {
      render(reply.view);
      if (reply.previousAnswerSaved) {
        status.textContent = 'A primeira resposta já havia sido registrada antes da interrupção. A alteração não foi aplicada.';
      }
    }
  } catch {
    if (state.pending) {
      if (action.type === 'answer') {
        error.textContent = 'Não foi possível confirmar o envio. Confira a opção marcada e tente novamente.';
      } else {
        error.textContent = 'Não foi possível conectar. Confira sua conexão e tente novamente.';
        retry.hidden = false;
        retry.onclick = () => void submit(action);
      }
    } else if (action.type === 'play') {
      error.textContent = 'Não foi possível reproduzir o áudio. Tente novamente.';
    } else {
      error.textContent = 'Não foi possível exibir esta etapa. Recarregue a página para reiniciar.';
    }
  } finally {
    void player?.close().catch(() => {});
    if (status.textContent.endsWith('…')) status.textContent = '';
    updateControls(false,action);
    if (state.pending) {
      (action.type === 'answer' ? button('next') : retry).focus();
    } else if (action.type === 'play' && document.activeElement === document.body) {
      (listen.disabled ? input('answer') : listen).focus();
    }
  }
}
function syncFields() {
  const other = form.querySelector<HTMLInputElement>('[value="E2-OTRAS"]')!.checked;
  get('other-label').hidden = !other;
  input('other').required = other;
  const email = Boolean(input('email').value);
  get('permission').hidden = !email;
  input('consent').required = email;
  input('goals').setCustomValidity(form.querySelector('[name="goals"]:checked') ? '' : 'Selecione pelo menos uma opção.');
}
form.oninput = syncFields;
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const v = state.view;
  if (v.kind === 'experience') void submit({ type:'experience',value:data.get('experience') as Entry });
  if (v.kind === 'goals') void submit({ type:'goals',values:data.getAll('goals') as Goal[],other:input('other').required ? input('other').value.trim() : '' });
  if (v.kind === 'likert') void submit({ type:'likert',values:Object.keys(pages[v.page].items).map(k => Number(data.get(k))) });
  if (v.kind === 'item') void submit({ type:'answer',id:v.question.id,answer:data.get('answer') as Choice });
  if (v.kind === 'close') void submit({ type:'finish',note:String(data.get('note')),email:input('email').value,consent:input('consent').checked });
};
listen.onclick = () => {
  if (state.view.kind === 'item') void submit({ type:'play',id:state.view.question.id });
};
button('begin').onclick = () => void submit({ type:'begin' });
button('back').onclick = () => void submit({ type:'back' });
button('send').onclick = () => void submit({ type:'cta',button:'BTN-EMAIL' });
get('contact').onclick = () => notify({ type:'cta',button:'BTN-PRINCIPAL' });
button('restart').onclick = () => {
  notify({ type:'cta',button:'BTN-REPETIR' });
  form.reset();
  syncFields();
  state.token = crypto.randomUUID();
  state.revision = 0;
  state.view = { kind:'welcome' };
  state.pending = '';
  get('results').hidden = get('progress').hidden = true;
  get('welcome').hidden = false;
  window.scrollTo(0,0);
  void submit({ type:'start' });
};
document.querySelectorAll('header a').forEach(link => link.addEventListener('click',event => {
  if (!['welcome','result'].includes(state.view.kind)) {
    event.preventDefault();
    dialog.showModal();
  }
}));
dialog.onclose = () => { if (dialog.returnValue === 'leave') location.assign('/'); };
window.addEventListener('pagehide',() => {
  if (!state.leaving && state.view.kind !== 'result') notify({ type:'abandon' });
  state.leaving = true;
});
window.addEventListener('pageshow',event => { if (event.persisted) location.reload(); });
form.reset();
syncFields();
if (endpoint) void submit({ type:'start' });
else status.textContent = 'O teste ainda não está disponível nesta prévia.';
