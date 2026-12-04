import { createContext, useContext, useEffect, useState } from 'react';
import { DATA } from './data.js';
import { useData } from './logic.js';

// ---------- ícones (traço simples, herdam a cor do texto) ----------
const P = {
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" /></>,
  chart: <><path d="M3 3v18h18" /><path d="M7 15l4-5 3 3 5-7" /></>,
  calc: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" /></>,
  moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  chev: <path d="M9 6l6 6-6 6" />,
};
export const Icon = ({n, size}) => (
  <svg className="vic" viewBox="0 0 24 24" aria-hidden="true" style={size ? {width:size, height:size} : undefined}>{P[n]}</svg>);

export const NAV = [['lista','Lista','list'],['posicoes','Posições','target'],['projecoes','Projeções','chart'],['simulador','Simulador','calc']];

// ---------- tamanho da tela: celular (<900px), computador (≥900px) e painel lateral (≥1180px) ----------
export function useMQ(q){
  const get = () => typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q).matches : false;
  const [m, setM] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(q), f = () => setM(mq.matches);
    f();
    if (mq.addEventListener) mq.addEventListener('change', f); else mq.addListener(f);
    return () => { if (mq.removeEventListener) mq.removeEventListener('change', f); else mq.removeListener(f); };
  }, [q]);
  return m;
}

// estado compartilhado da interface (classificação informada, navegação, tela)
export const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

export function ThemeToggle({cls}){
  const {thm} = useData();
  const dk = thm.theme === 'dark';
  return <button className={cls || 'vib'} onClick={thm.toggle} aria-label={dk ? 'Ativar modo claro' : 'Ativar modo escuro'} title={dk ? 'Modo claro' : 'Modo escuro'}>
    <Icon n={dk ? 'sun' : 'moon'} /></button>;
}

// cabeçalho antigo (usado na Lista do celular, que continua como era)
export function Top({kicker, title, sub, children}){
  const {thm} = useData();
  const dk = thm.theme === 'dark';
  return <div className="top"><button className="thm" onClick={thm.toggle} aria-label={dk ? 'Ativar modo claro' : 'Ativar modo escuro'} title={dk ? 'Modo claro' : 'Modo escuro'}>
    <Icon n={dk ? 'sun' : 'moon'} /></button><div className="k">{kicker}</div><h2>{title}</h2>{sub && <div className="tsub">{sub}</div>}{children}</div>;
}

// cabeçalho novo (Posições, Projeções, Simulador): faixa azul no celular, título simples no computador
export function Head({kicker, title, sub, who}){
  const ui = useUI();
  if (ui.wide) return <div className="vpg"><div className="vpk">{kicker}</div><h1>{title}</h1>{sub && <div className="vps">{sub}</div>}</div>;
  return (
    <header className="vhd">
      <div className="vhr"><div><div className="vk">{kicker}</div><h1>{title}</h1></div><ThemeToggle cls="vib vib-d" /></div>
      {sub && <div className="vsub">{sub}</div>}
      <Who mode={who || 'card'} />
    </header>);
}

// "Quem é você": classificação informada uma vez, vale em todas as abas
export function Who({mode}){
  const {ROWS} = useData();
  const ui = useUI();
  const r = ui.cl != null ? ROWS.find(x => x.cl === ui.cl) : null;
  if (!r) return mode === 'chip'
    ? <button className="vme vme-e" onClick={ui.openPick}>Informar classificação</button>
    : <div className={'vwho vwho-' + mode + ' vwho-empty'}><div><small>Sua classificação</small><b>Informe para ver as previsões</b></div><button onClick={ui.openPick}>Informar</button></div>;
  const ef = r.pe != null && r.fila ? <>→ <b>{r.pe}ª</b> efetiva</> : <>· fora da fila ativa</>;
  if (mode === 'chip') return <div className="vme">Classificação {r.cl} <span>{ef}</span><button onClick={ui.openPick}>Trocar</button></div>;
  if (mode === 'bar') return <div className="vwho vwho-bar"><span>Classificação {r.cl} {ef}</span><button onClick={ui.openPick}>Trocar</button></div>;
  return (
    <div className="vwho vwho-card">
      <div><small>Classificação {r.cl} · nota {String(r.nota).replace('.', ',')}</small><b>{r.nome}</b></div>
      <button onClick={ui.openPick}>Trocar</button></div>);
}

// janela para informar/trocar a classificação
export function ClassModal(){
  const ui = useUI();
  const [v, setV] = useState('');
  useEffect(() => { if (ui.pickOpen) setV(ui.cl == null ? '' : String(ui.cl)); }, [ui.pickOpen]);
  if (!ui.pickOpen) return null;
  const n = parseInt(v, 10);
  const okv = n >= 1 && n <= DATA.length;
  const submit = () => { if (okv) { ui.setCl(n); ui.closePick(); } };
  return (
    <div className="vmod" role="dialog" aria-modal="true" aria-label="Informar classificação" onClick={ui.closePick}>
      <div className="vmc" onClick={e => e.stopPropagation()}>
        <div className="vmh"><b>Sua classificação oficial</b><button className="vib vib-l" onClick={ui.closePick} aria-label="Fechar"><Icon n="close" /></button></div>
        <label className="vmi"><span>Número de 1 a {DATA.length}</span>
          <input autoFocus type="number" inputMode="numeric" min="1" max={DATA.length} value={v} placeholder="Ex.: 80"
            onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(); }} /></label>
        {v !== '' && !okv && <div className="vmerr">Use um número entre 1 e {DATA.length}.</div>}
        <div className="vmb">
          {ui.cl != null && <button className="vb2" onClick={() => { ui.setCl(null); ui.closePick(); }}>Limpar</button>}
          <button className="vb1" disabled={!okv} onClick={submit}>Confirmar</button></div>
      </div>
    </div>);
}

// bloco recolhível; em tela larga fica sempre aberto
export function Acc({title, sub, open, always, children}){
  const [o, setO] = useState(!!open);
  const show = always || o;
  return (
    <section className={'vacc' + (show ? ' on' : '')}>
      {always
        ? <div className="vat"><b>{title}</b>{sub && <span>{sub}</span>}</div>
        : <button className="vat" onClick={() => setO(!o)} aria-expanded={show}><b>{title}</b><span>{sub}<i className="vchv"><Icon n="chev" size={16} /></i></span></button>}
      {show && <div className="vacb">{children}</div>}
    </section>);
}
