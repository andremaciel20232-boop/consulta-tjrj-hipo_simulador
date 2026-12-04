import { useState } from 'react';
import { useData, NOM0, GRUPOS, GCOL, adj, gcount, dmyhm } from './logic.js';
import { Head, Acc, useUI } from './ui.jsx';

export default function Simulador(){
  const {ROWS, QMAP, MAXQ, PEND, migN, desN, desDje, reps, ult, updated} = useData();
  const ui = useUI();
  const [nom, setNom] = useState(NOM0);
  const counts = GRUPOS.map(g => gcount(ROWS, g));
  let lastG = 3; counts.forEach((c,i) => { if (c>0 && i>lastG) lastG = i; });   // mostra G1–G5 e, se houver, os grupos seguintes
  const shown = GRUPOS.slice(0, lastG+1);
  const totG = counts.slice(0, lastG+1).reduce((a,b)=>a+b, 0);
  const simIdx = []; for (let i=lastG+1; i<GRUPOS.length; i++) simIdx.push(i);
  const labs = simIdx.map(i => GRUPOS[i]), cols = simIdx.map(i => GCOL[i]);
  const eff = simIdx.map(i => nom[i] + adj(nom[i]));
  const acc = []; eff.reduce((s,n,i)=>(acc[i]=s+n, s+n), 0);
  const TOT = acc.length ? acc[acc.length-1] : 0;
  const DES = TOT>0 ? TOT + PEND : 0;
  const R = TOT>0 ? QMAP[Math.min(TOT,MAXQ)] : null;
  const RD = TOT>0 ? QMAP[Math.min(DES,MAXQ)] : null;
  const me = ui.cl != null ? ROWS.find(x => x.cl === ui.cl) : null;
  const USERQ = me && me.fila ? me.pe : null;
  const prevIdx = USERQ!=null && TOT>0 ? acc.findIndex(a => a>=USERQ) : -1;
  const setN = (i, d) => setNom(nom.map((v,j) => j===i ? Math.max(0, Math.min(300, v+d)) : v));
  const zero = () => setNom(NOM0);
  const pct = MAXQ ? Math.round(TOT/MAXQ*100) : 0;

  const cells = [];
  for (let p=1; p<=MAXQ; p++){
    let bg;
    if (p<=TOT) bg = cols[acc.findIndex(a => p<=a)];
    else if (p<=DES) bg = 'repeating-linear-gradient(45deg,#674EA7 0 2px,transparent 2px 4px)';
    else bg = 'var(--bE7E3D6)';
    const st = {background:bg};
    if (p===USERQ){ st.outline='2px solid var(--l8A6D1D)'; st.outlineOffset='1px'; st.position='relative'; st.zIndex=2; }
    cells.push(<i key={p} style={st} />);
  }
  const prev = USERQ!=null ? (prevIdx>=0 ? <>sua chamada prevista: <b>{labs[prevIdx]}</b></> : TOT>0 ? <>você fica <b>além</b> do cenário</> : null) : null;
  const sub = (updated ? `Atualizado pelo moderador em ${dmyhm(updated)}` : 'Dados atualizados em 30/10/2026 · cota Hipo 1ªR')
    + ` · ${totG} convocações realizadas`;

  const stk = (
    <section className="vstk" aria-label="Resultado do cenário">
      <div className="r">
        <div><small>Cenário simulado</small><b className="n">{TOT} <span>nomeações</span></b></div>
        <div className="rt">alcança <b>{pct}%</b> da fila efetiva<br/>({TOT} de {MAXQ}){USERQ!=null && <> · você é a <b>{USERQ}ª</b></>}{prev && <><br/>{prev}</>}</div>
      </div>
      <div className="pb"><i style={{width: pct + '%'}}></i>{USERQ!=null && <b style={{left: Math.max(0, Math.min(99, USERQ/MAXQ*100)) + '%'}}></b>}</div>
      <div className="pl"><span>início</span>{USERQ!=null ? <span>você ({USERQ})</span> : <span>{me ? 'fora da fila ativa' : 'informe sua classificação'}</span>}<span>{MAXQ}</span></div>
    </section>);

  const sim = (
    <section className="vcd">
      <div className="vlab">Simular novas convocações{labs.length ? ` · ${labs[0]} a ${labs[labs.length-1]}` : ''}{labs.length>0 && <button className="vzero" onClick={zero}>Zerar</button>}</div>
      {labs.length===0 && <div className="empnote">Todas as chamadas até a G12 já foram realizadas.</div>}
      {simIdx.map((gi, k) => (
        <div className="vst2" key={gi}>
          <i className="d" style={{background:GCOL[gi]}}></i>
          <div className="n">{GRUPOS[gi]}{adj(nom[gi])>0 && <span className="adj">+1 arred.</span>}<small>calendário a confirmar</small></div>
          <div className="sp"><button aria-label={`Diminuir ${GRUPOS[gi]}`} onClick={()=>setN(gi,-1)}>−</button><b>{nom[gi]}</b><button className="p2" aria-label={`Aumentar ${GRUPOS[gi]}`} onClick={()=>setN(gi,1)}>+</button></div>
          <div className="o" title="acumulado">{acc[k]}</div>
        </div>))}
    </section>);

  const mapa = (
    <section className="vcd">
      <div className="vlab">Mapa da fila efetiva <span>· {MAXQ} candidatos</span></div>
      <div className="vmap" role="img" aria-label={`Mapa com ${MAXQ} quadrados${USERQ!=null ? `, o seu na posição ${USERQ}` : ''}`}>{cells}</div>
      <div className="vlg">{labs.map((g,i)=><span key={g}><i style={{background:cols[i]}}></i>{g}</span>)}
        <span><i style={{background:'#674EA7'}}></i>+{PEND} reposições pendentes</span><span><i style={{background:'var(--bE7E3D6)'}}></i>além</span>
        {USERQ!=null && <span><i style={{background:'var(--bE4C56A)', border:'2px solid var(--l8A6D1D)'}}></i>você ({USERQ})</span>}</div>
      <div className="vres2">
        <div className="rt n"><div className="k">Último alcançado</div><div className="v">{R ? `Cl. ${R.cl}` : '—'}</div><div className="s">{R ? R.nome : ''}</div></div>
        <div className="rt g"><div className="k">Com reposições pendentes</div><div className="v">{RD ? `até Cl. ${RD.cl}` : '—'}</div><div className="s">{RD ? RD.nome : ''}</div></div></div>
    </section>);

  const real = (
    <Acc title={`Convocações realizadas · G1 a ${GRUPOS[lastG]}`} sub={`total ${totG}`} open always={ui.wide}>
      <div className="vchs">{shown.map((g,i) => <span key={g}><b>{counts[i]}</b>{g}</span>)}</div>
    </Acc>);
  const rep = (
    <Acc title="Reposições pendentes" sub={`+${PEND} ${PEND===1 ? 'vaga' : 'vagas'} · ${DES} chamadas`} always={ui.wide}>
      <div className="eqr"><div className="q" style={{background:'var(--bEAF1FC)',color:'var(--t2E5AAC)'}}><b>{migN}</b><small>{migN===1?'migração':'migrações'}</small></div><span>+</span>
        <div className="q" style={{background:'var(--bFDEDED)',color:'var(--tD64545)'}}><b>{desN}</b><small>desist. TD</small></div><span>−</span>
        <div className="q" style={{background:'var(--bEFEAF8)',color:'var(--t674EA7)'}}><b>{reps}</b><small>{reps===1?'reposição feita':'reposições feitas'}</small></div><span>=</span>
        <div className="q" style={{background:'var(--b674EA7)',color:'var(--tFFFFFF)'}}><b>{PEND}</b><small>{PEND===1?'pendente':'pendentes'}</small></div></div>
      <div className="vnote">Cada pendente é uma vaga que o Tribunal ainda vai repor, e por isso avança a fila. Contam só as desistências por TD depois da convocação, até a Cl. {ult}.{desDje.length>0 && <> Desistências já publicadas na própria lista do Dje (Cl. {desDje.join(', ')}) não entram: o Tribunal chamou o seguinte na mesma convocação.</>} PROV. ANAL entram quando confirmados como Desistência TD. Sai AC não entra na conta: a contagem começa na Cl. 2 (Shanti).</div>
    </Acc>);
  const prem = (
    <Acc title="Premissas fixas" sub="6:1 · conversor 9.1.1" always={ui.wide}>
      <div className="fx3"><span>Alternância Ampla : Hipo</span><span>6 : 1 · ≈ {TOT*6}</span></div>
      <div className="fx3"><span>Reposições pendentes</span><span>+{PEND} vagas · {DES} chamadas</span></div>
      <div className="fx3"><span>Conversor 9.1.1 (30 vagas)</span><span>→ 3 à Hipo</span></div>
      <div className="vnote">Arredondamento: unidade ≥ 6 soma +1 (ex.: 18 → 19). Premissas de cenário, não regras confirmadas. Calendário das chamadas a confirmar.</div>
    </Acc>);

  return (<>
    <Head kicker="Cota Hipossuficiência · 1ª Região" title="Simulador de Convocações" sub={sub} who="bar" />
    {ui.wide
      ? <div className="vbd v2c"><div className="vcol">{stk}{sim}{real}</div><div className="vcol">{mapa}{rep}{prem}</div></div>
      : <><div className="vstkw">{stk}</div><div className="vbd">{sim}{mapa}{real}{rep}{prem}</div></>}
  </>);
}
