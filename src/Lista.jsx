import { useState } from 'react';
import { useData, CHIPS, KC, chipLabel, fmt, norm, dmyhm, STATUS_OPTS, REP_N, posInfo, projCalc, mesLabel } from './logic.js';
import { ModBar, LRow } from './mod.jsx';
import { Top, Icon, useUI } from './ui.jsx';
import { Extrato, Desempate, tieInfo } from './Posicoes.jsx';

const LEG = [['conv','Convocado'],['fila','Na fila ativa'],['pend','Pendência TD'],['desist','Desistência TD'],['prov','Pode sair'],['mig','Migração'],['sai','Sai AC']];

// busca + filtros (iguais nas duas versões)
function useFiltro(){
  const {ROWS, mob} = useData();
  const [q, setQ] = useState('');
  const [chip, setChip] = useState('Todos');
  const f = CHIPS.find(c => c[0]===chip)[1];
  const term = norm(q.trim());
  const searching = !!term || chip !== 'Todos';
  const list = ROWS.filter(r => f(r) && (!term || String(r.cl)===term || norm(r.nome).includes(term)));
  const counts = {'Todos':ROWS.length,'Na fila':mob.fila,'Convocados':mob.conv,'Pendências TD':mob.pend,'Desistências':mob.desist,'Migr. · Sai AC · Prov.':mob.mig+mob.sai+mob.prov};
  return {q, setQ, chip, setChip, term, searching, list, counts};
}

// ---------- celular: lista como sempre foi ----------
function ListaCompacta(){
  const {ROWS, ult: ultCl, updated, mob, base} = useData();
  const ui = useUI();
  const {q, setQ, chip, setChip, searching, list, counts} = useFiltro();
  const ult = ROWS.find(r => r.cl===ultCl) || ROWS[0];
  const done = list.filter(r => r.cl <= ultCl), next = list.filter(r => r.cl > ultCl);
  const row = r => <LRow key={r.cl} r={r} onPick={ui.pick} me={r.cl===ui.cl} />;
  return (<>
    <Top kicker="TJRJ · Técnico · Hipo 1ª Região" title="Lista Hipossuficientes - Capital"
      sub={updated ? `${ROWS.length} aprovados · atualizada pelo moderador em ${dmyhm(updated)}` : `${ROWS.length} aprovados · planilha de 30/10/2026 · consulta`}>
      <div className="stats"><div><b>{mob.conv}</b><small>convocados</small></div><div><b>{mob.fila}</b><small>na fila ativa</small></div><div><b>{ultCl}</b><small>última oficial</small></div></div>
    </Top>
    <div className="body">
      <ModBar />
      <label className="search"><span>⌕</span><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar nome ou classificação" /></label>
      <div className="seg">{CHIPS.map(([c]) =>
        <button key={c} className={c===chip?'on':''} onClick={()=>setChip(c)}>{c}{c==='Todos'||c==='Na fila'||c==='Convocados'||c==='Desistências' ? ' '+counts[c] : ''}</button>)}</div>
      {list.length===0 && <div className="empnote">Nenhum resultado para essa busca.</div>}
      {!searching && <>
        <div className="sec"><b>Já alcançados</b><span>Cl. 1 a {ultCl}</span></div>
        {done.map(row)}
        <div className="gold"><div className="gn">{ult.cl}</div><div>
          <div className="gl2">★ Última posição alcançada oficialmente</div>
          <div className="gnm">{ult.nome}</div><div className="gst">{chipLabel(ult.status)}{base.conv ? ` · convocação nº ${base.conv}` : ''}</div></div></div>
        <div className="sec"><b>Próximos da fila</b><span>a partir da Cl. {ultCl+1}</span></div>
        {next.map(row)}
      </>}
      {searching && list.map(row)}
      <div className="leg">{LEG.map(([k,t]) => <span key={k}><i style={{background:KC[k][0]}}></i>{t}</span>)}<span><i style={{background:'#674EA7'}}></i>↻ reposição</span></div>
      <div className="foot2">Toque em um candidato para ver a posição em “Posições”</div>
    </div>
  </>);
}

// ---------- computador: tabela colorida + painel de detalhe ----------
function ModSel({r}){
  const {mod} = useData();
  const opts = STATUS_OPTS.includes(r.status) ? STATUS_OPTS : [r.status, ...STATUS_OPTS];
  return (
    <div className="rcol" onClick={e=>e.stopPropagation()}>
      <select className="sel" value={r.status} onChange={e=>mod.setStatus(r.cl, e.target.value)}>
        {opts.map(o => <option key={o} value={o}>{o.includes('PROV') ? 'Pode sair (Analista) ⚠️' : chipLabel(o)}</option>)}</select>
      {r.k==='conv' && <select className="sel2" value={r.rep} onChange={e=>mod.setRep(r.cl, e.target.value)}>
        <option value={0}>↻ —</option>{REP_N.map(n => <option key={n} value={n}>↻ {n}ª</option>)}</select>}
    </div>);
}

function Linha({r, me, on, onSel}){
  const {mod, ult: ultCl} = useData();
  const s = KC[r.k];
  const st = s[5] ? {textDecoration:'line-through',textDecorationThickness:'2px',textDecorationColor:s[5],color:'var(--t6B7785)'} : {};
  const changed = mod.on && (mod.pendOver[r.cl]!=null || mod.pendRp[r.cl]!=null);
  const pv = r.k==='prov';
  return (
    <tr className={'vtr' + (me ? ' me2' : '') + (on ? ' vcur' : '') + (changed ? ' vchg' : '')} style={{'--rb': s[1], '--rs': s[0]}} onClick={() => onSel(r.cl)}>
      <td className="c">{r.cl}</td>
      <td className="nm"><span style={st}>{r.nome}</span>{r.rep>0 && <span className="rpm">↻{r.rep}ª</span>}{me && <span className="vyou">você</span>}</td>
      <td className="hm">{r.nasc}</td>
      <td className="n">{fmt(r.nota)}</td>
      <td className="n hm">{fmt(r.port)}</td>
      <td className="n hm">{fmt(r.legis)}</td>
      <td className="n hm">{fmt(r.esp)}</td>
      <td className="n">{r.pe != null ? r.pe : '—'}</td>
      <td className="n hm2">{r.fn != null ? '#' + r.fn : '—'}</td>
      <td>{mod.on ? <ModSel r={r} />
        : <span className="vcp" style={pv ? {color:'#FFFFFF',background:'var(--lE8731A)',borderColor:'var(--lE8731A)'} : {color:s[2],background:s[3],borderColor:s[4]}}>
            {pv && r.ultSaida ? 'Já chamado' : chipLabel(r.status)}</span>}</td>
    </tr>);
}

function Detalhe({cl}){
  const {ROWS, MAXQ, FNMAX, ult: ultCl} = useData();
  const ui = useUI();
  const p = cl != null ? posInfo(ROWS, cl) : null;
  if (!p) return <aside className="vdt vdt-e"><Icon n="list" size={28} /><p>Selecione um candidato na tabela para ver a posição efetiva, o extrato e a previsão.</p></aside>;
  const {r, inQ, provL, best} = p;
  const s = KC[r.k];
  const tie = tieInfo(r);
  const pc = projCalc(ui.prem, r.fila ? r.pe : null);
  return (
    <aside className="vdt" aria-label="Detalhe do candidato selecionado">
      <div className="vdh"><small>Classificação {r.cl} · nota {fmt(r.nota)}</small><h3>{r.nome}</h3>
        <span className="vcp" style={{color:s[2], background:s[3], borderColor:s[4]}}>{r.ultSaida ? 'Já chamado' : chipLabel(r.status)}</span>
        {r.cl===ultCl && <span className="vcp vcp-g">★ última oficial</span>}</div>
      <div className="vdb">
        {inQ ? <div className="vbig"><b>{r.pe}º</b><span>na fila efetiva,<br/>de {MAXQ} candidatos</span></div>
          : <div className="vnt0">Fora da fila efetiva ({chipLabel(r.status)}).</div>}
        {provL.length>0 && <div className="vbn"><i></i><div>Pode chegar a <b>{best}º</b> se {provL.length===1 ? 'o pendente sair' : `os ${provL.length} pendentes saírem`}</div></div>}
        {r.fn!=null && <div className="vpr"><span>Fila ativa</span><b>#{r.fn} <small>de {FNMAX}</small></b></div>}
        {inQ && <Extrato p={p} />}
        <Desempate r={r} />
        {tie && <div className="vpr"><span>Desempate</span><b>{tie.pos}º <small>de {tie.n} com {tie.pts} pts</small></b></div>}
        {pc.meses && <div className="vpr y"><span>Previsão no ritmo real</span><b>≈ {pc.meses} {pc.meses===1 ? 'mês' : 'meses'} <small>{mesLabel(pc.meses)}</small></b></div>}
        <div className="vbt">
          <button className="p" onClick={() => ui.pick(r.cl)}>Ver em Posições</button>
          {pc.meses && <button onClick={() => ui.pick(r.cl, 'projecoes')}>Projeção</button>}
        </div>
      </div>
    </aside>);
}

function ListaLarga(){
  const {ROWS, ult: ultCl, mob, updated, base, mod} = useData();
  const ui = useUI();
  const {q, setQ, chip, setChip, searching, list, counts} = useFiltro();
  const [sel, setSel] = useState(null);
  const cur = sel != null ? sel : ui.cl;
  const rows = [];
  list.forEach((r, i) => {
    rows.push(<Linha key={r.cl} r={r} me={r.cl===ui.cl} on={r.cl===cur} onSel={setSel} />);
    if (!searching && r.cl===ultCl) rows.push(<tr key="ult" className="vsep"><td colSpan={mod.on ? 10 : 10}><span>★ Última posição alcançada oficialmente · Cl. {ultCl}{base.conv ? ` · convocação nº ${base.conv}` : ''}</span></td></tr>);
  });
  return (
    <div className="vlw">
      <section className="vlf">
        <div className="vkp">
          <div><small>Aprovados</small><b>{ROWS.length}</b></div>
          <div><small>Convocados</small><b>{mob.conv}</b></div>
          <div><small>Na fila ativa</small><b>{mob.fila}</b></div>
          <div><small>Última chamada oficial</small><b>Cl. {ultCl}</b></div>
        </div>
        <ModBar />
        <div className="vtb">
          <div className="vtl3">
            <label className="vsr"><Icon n="search" size={17} /><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar nome ou classificação" /></label>
            <div className="vfl">{CHIPS.map(([c]) =>
              <button key={c} className={c===chip?'on':''} onClick={()=>setChip(c)}>{c==='Migr. · Sai AC · Prov.' ? 'Outros' : c}{c==='Todos'||c==='Na fila'||c==='Convocados'||c==='Desistências' ? ' '+counts[c] : ''}</button>)}</div>
          </div>
          <div className="vlgd">{LEG.map(([k,t]) => <span key={k}><i style={{background:KC[k][0]}}></i>{t}</span>)}
            <span><i style={{background:'var(--bE4C56A)', border:'2px solid var(--l8A6D1D)'}}></i>Você</span><span><i style={{background:'#674EA7'}}></i>↻ reposição</span></div>
          <div className="vts">
            <table className="vt">
              <thead><tr><th>Cl.</th><th>Nome</th><th className="hm">Nascimento</th><th className="n">Nota</th><th className="n hm">Port.</th><th className="n hm">Legis.</th><th className="n hm">Espec.</th><th className="n" title="Posição efetiva">Ef.</th><th className="n hm2" title="Posição na fila ativa">Fila</th><th>{mod.on ? 'Situação (moderador)' : 'Situação'}</th></tr></thead>
              <tbody>{rows}</tbody>
            </table>
            {list.length===0 && <div className="empnote">Nenhum resultado para essa busca.</div>}
          </div>
          <div className="vtf">{updated ? `Atualizada pelo moderador em ${dmyhm(updated)}` : 'Planilha de 30/10/2026'} · clique em uma linha para ver o detalhe</div>
        </div>
      </section>
      <Detalhe cl={cur} />
    </div>);
}

export default function Lista(){
  const ui = useUI();
  return ui.wide ? <ListaLarga /> : <ListaCompacta />;
}
