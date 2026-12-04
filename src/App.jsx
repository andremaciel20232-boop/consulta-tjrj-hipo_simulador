import { useState, useEffect, useMemo } from 'react';
import { DATA } from './data.js';
import { ULT0, REPS0, REPOS, FILE, DJE0, BASE0, BASE, BASEREP, DataCtx, build, cleanOver, cleanRp, cleanBase, cleanDje, cleanNotes,
  clampN, b64e, b64d, GH, PREM0, TABS, useData } from './logic.js';
import { Icon, NAV, ThemeToggle, Who, ClassModal, UICtx, useMQ } from './ui.jsx';
import Lista from './Lista.jsx';
import Posicoes from './Posicoes.jsx';
import Projecoes from './Projecoes.jsx';
import Simulador from './Simulador.jsx';

function Topbar({tab, go}){
  return (
    <header className="vtp">
      <div className="vlogo"><i>H</i><div>Lista Hipossuficientes<small>Capital · TJRJ 1ª Região</small></div></div>
      <nav className="vtn" aria-label="Seções">{NAV.map(([k,l,ic]) =>
        <button key={k} className={tab===k ? 'on' : ''} onClick={()=>go(k)} aria-current={tab===k ? 'page' : undefined}><Icon n={ic} />{l}</button>)}</nav>
      <div className="vrt"><Who mode="chip" /><ThemeToggle cls="vib" /></div>
    </header>);
}

export default function App(){
  const [tab, setTab] = useState('lista');
  const [cl, setClS] = useState(() => { try { const n = parseInt(localStorage.getItem('hipo_cl'), 10); return n >= 1 && n <= DATA.length ? n : null; } catch(e) { return null; } });   // classificação informada (lembrada neste aparelho)
  const setCl = c => { setClS(c); try { if (c == null) localStorage.removeItem('hipo_cl'); else localStorage.setItem('hipo_cl', String(c)); } catch(e) {} };
  const [pickOpen, setPickOpen] = useState(false);
  const [prem, setPrem] = useState(PREM0);                                      // premissas das projeções (valem para Posições e Lista também)
  const wide = useMQ('(min-width: 900px)');
  const [remote, setRemote] = useState({over:{}, rp:{}, ult:ULT0, reps:REPS0, updated:null, base:BASE0, dje:DJE0, notes:{}});   // o que todos veem
  const [pending, setPending] = useState({}), [pendRp, setPendRp] = useState({});               // alterações do moderador ainda não publicadas
  const [ultP, setUltP] = useState(null), [repsP, setRepsP] = useState(null);
  const [baseP, setBaseP] = useState(null), [djeP, setDjeP] = useState(null), [notesP, setNotesP] = useState({});   // convocação base, desistências do Dje e anotações ainda não publicadas
  const [token, setToken] = useState(() => { try { return localStorage.getItem('hipo_mod') || ''; } catch(e) { return ''; } });
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  const toggleTheme = () => setTheme(t => {
    const n = t === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', n);
    try { localStorage.setItem('hipo_theme', n); } catch(e) {}
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', n === 'dark' ? '#0B121B' : '#1F3B57');
    return n;
  });
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [ok, setOk] = useState(false);

  const parse = j => ({over: cleanOver(j.over), rp: cleanRp(j.rp), ult: clampN(j.ult,1,DATA.length) || ULT0,
    reps: clampN(j.reps,0,20) != null ? clampN(j.reps,0,20) : REPS0, updated: j.updated || null,
    base: cleanBase(j.base) || BASE0, dje: cleanDje(j.dje) || DJE0, notes: cleanNotes(j.notes)});
  // lê o status.json publicado (visitantes e moderador)
  const load = async () => {
    try {
      const res = await fetch('status.json?t=' + Date.now(), {cache:'no-store'});
      if (!res.ok) return;
      const j = await res.json();
      setRemote(cur => (j.updated && cur.updated && j.updated < cur.updated) ? cur : parse(j));
    } catch(e) {}
  };
  useEffect(() => {
    load();
    const iv = setInterval(load, 90000);
    const vis = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const over = useMemo(() => cleanOver({...remote.over, ...pending}), [remote, pending]);
  const rp = useMemo(() => cleanRp({...remote.rp, ...pendRp}), [remote, pendRp]);
  const ult = ultP != null ? ultP : remote.ult;
  const repsIn = repsP != null ? repsP : remote.reps;
  const base = baseP || remote.base;
  const djeDes = djeP || remote.dje;
  const notes = useMemo(() => cleanNotes({...remote.notes, ...notesP}), [remote, notesP]);
  const data = useMemo(() => build(over, rp, ult, repsIn, djeDes), [over, rp, ult, repsIn, djeDes]);
  const nPend = Object.keys(pending).length + Object.keys(pendRp).length + (ultP!=null ? 1 : 0) + (repsP!=null ? 1 : 0)
    + (baseP ? 1 : 0) + (djeP ? 1 : 0) + Object.keys(notesP).length;

  const mod = {
    on: !!token, busy, msg, ok, nPend, ult, reps: data.reps, pendOver: pending, pendRp,
    setStatus: (c, st) => {
      const curSt = remote.over[c] != null ? remote.over[c] : BASE[c];
      setMsg('');
      setPending(p => { const n = {...p}; if (st === curSt) delete n[c]; else n[c] = st; return n; });
    },
    setRep: (c, v) => {
      const n = clampN(v,0,20); if (n==null) return;
      const curRp = remote.rp[c] != null ? remote.rp[c] : BASEREP[c];
      setMsg('');
      setPendRp(p => { const q = {...p}; if (n === curRp) delete q[c]; else q[c] = n; return q; });
    },
    setUlt: v => { const n = clampN(v,1,DATA.length); if (n!=null) { setMsg(''); setUltP(n === remote.ult ? null : n); } },
    setReps: v => { const n = clampN(v,0,20); if (n!=null) { setMsg(''); setRepsP(n === remote.reps ? null : n); } },
    setBase: b => { setMsg(''); setBaseP(cleanBase(b)); },
    setDje: txt => { const a = cleanDje(String(txt).split(/[^0-9]+/).filter(Boolean)) || []; setMsg(''); setDjeP(a.join() === remote.dje.join() ? null : a); },
    setNote: (c, n) => { setMsg(''); setNotesP(p => ({...p, [c]: n})); },
    discard: () => { setPending({}); setPendRp({}); setUltP(null); setRepsP(null); setBaseP(null); setDjeP(null); setNotesP({}); setMsg(''); },
    logout: () => { try { localStorage.removeItem('hipo_mod'); } catch(e) {} setToken(''); mod.discard(); },
    login: async tk => {
      setBusy(true); setMsg('');
      try {
        const r = await fetch(`https://api.github.com/repos/${REPOS}`, {headers: GH(tk)});
        if (!r.ok) throw new Error('Token inválido ou sem acesso a este repositório.');
        const j = await r.json();
        if (!(j.permissions && j.permissions.push)) throw new Error('Este token não tem permissão de escrita.');
        try { localStorage.setItem('hipo_mod', tk); } catch(e) {}
        setToken(tk);
      } catch(e) { setOk(false); setMsg(e.message || 'Erro ao entrar.'); }
      finally { setBusy(false); }
    },
    reset: () => mod.publish(true),
    publish: async (resetAll) => {
      resetAll = resetAll === true;
      setBusy(true); setMsg('');
      try {
        const url = `https://api.github.com/repos/${REPOS}/contents/${FILE}`;
        for (let attempt = 0; attempt < 2; attempt++) {
          let sha, cur = {};
          const g = await fetch(url + '?ref=main&t=' + Date.now(), {headers: GH(token), cache:'no-store'});
          if (g.ok) { const j = await g.json(); sha = j.sha; try { cur = JSON.parse(b64d(j.content)); } catch(e) {} }
          else if (g.status !== 404) throw new Error(g.status===401||g.status===403 ? 'Sem permissão para publicar. Verifique o token.' : `Falha ao ler o arquivo (${g.status}).`);
          const over2 = resetAll ? {} : cleanOver({...(cur.over || {}), ...pending});
          const rp2 = resetAll ? {} : cleanRp({...(cur.rp || {}), ...pendRp});
          Object.keys(rp2).forEach(k => { if (!(over2[k] || BASE[k]).includes('CONVOCADO')) delete rp2[k]; });   // reposição só vale para convocado
          const body = {v:2, ult: resetAll ? ULT0 : ultP != null ? ultP : (clampN(cur.ult,1,DATA.length) || remote.ult),
            reps: resetAll ? REPS0 : repsP != null ? repsP : (clampN(cur.reps,0,20) != null ? clampN(cur.reps,0,20) : remote.reps),
            over: over2, rp: rp2, updated: new Date().toISOString(),
            base: resetAll ? BASE0 : (baseP || cleanBase(cur.base) || remote.base),
            dje: resetAll ? DJE0 : (djeP || cleanDje(cur.dje) || remote.dje),
            notes: resetAll ? {} : cleanNotes({...(cur.notes || {}), ...notesP})};
          const p = await fetch(url, {method:'PUT', headers: {...GH(token), 'Content-Type':'application/json'},
            body: JSON.stringify({message:'Atualiza status (moderador)', content: b64e(JSON.stringify(body, null, 1)), sha, branch:'main'})});
          if (p.ok) {
            setRemote({over: over2, rp: rp2, ult: body.ult, reps: body.reps, updated: body.updated, base: body.base, dje: body.dje, notes: body.notes});
            setPending({}); setPendRp({}); setUltP(null); setRepsP(null); setBaseP(null); setDjeP(null); setNotesP({});
            setOk(true); setMsg(resetAll ? 'Dados da planilha restaurados para todos (cerca de 1 minuto).' : 'Publicado! Aparece para todos em cerca de 1 minuto.'); return;
          }
          if (p.status !== 409 && p.status !== 422) throw new Error(p.status===401||p.status===403||p.status===404 ? 'Sem permissão para publicar. Verifique o token.' : `Falha ao publicar (${p.status}).`);
        }
        throw new Error('Outra alteração foi publicada ao mesmo tempo. Toque em Publicar de novo.');
      } catch(e) { setOk(false); setMsg(e.message || 'Erro ao publicar.'); }
      finally { setBusy(false); }
    },
  };

  const go = (k) => { setTab(k); window.scrollTo(0,0); };
  const pick = (c, to) => { setCl(c); go(to || 'posicoes'); };
  const ui = {cl, setCl, pick, go, tab, wide, prem, setPrem, pickOpen, openPick: () => setPickOpen(true), closePick: () => setPickOpen(false)};
  return (
    <DataCtx.Provider value={{...data, ult, updated: remote.updated, base, djeDes, notes, mod, thm: {theme, toggle: toggleTheme}}}>
      <UICtx.Provider value={ui}>
        <div className={'vapp' + (wide ? ' wide' : '')}>
          {wide && <Topbar tab={tab} go={go} />}
          <main className="vmain">
            <div style={{display: tab==='lista' ? 'block' : 'none'}}><Lista /></div>
            <div style={{display: tab==='posicoes' ? 'block' : 'none'}}><Posicoes /></div>
            <div style={{display: tab==='projecoes' ? 'block' : 'none'}}><Projecoes /></div>
            <div style={{display: tab==='simulador' ? 'block' : 'none'}}><Simulador /></div>
          </main>
          {!wide && <nav className="vnav" aria-label="Seções">{NAV.map(([k,l,ic]) =>
            <button key={k} className={tab===k ? 'on' : ''} onClick={()=>go(k)} aria-current={tab===k ? 'page' : undefined}><Icon n={ic} />{l}</button>)}</nav>}
          <ClassModal />
        </div>
      </UICtx.Provider>
    </DataCtx.Provider>);
}
