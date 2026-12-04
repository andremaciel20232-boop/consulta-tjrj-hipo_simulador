import { useState } from 'react';
import { useData, posInfo, projCalc, KC, chipLabel, fmt, dmy, joinE, mesLabel } from './logic.js';
import { Head, Acc, useUI, Icon } from './ui.jsx';

// "Empate em 42 pts · grupo de 15 · você é o 7º" → {pts, n, pos}
export const tieInfo = r => {
  const m = /(\d+) pts · grupo de (\d+) · você é o (\d+)/.exec((r && r.empate) || '');
  return m ? {pts: +m[1], n: +m[2], pos: +m[3]} : null;
};

export function QueueDots({ahead, pend}){
  // cada bolinha é uma pessoa à frente, 10 por linha; vazadas em âmbar = podem sair, na posição real; dourada = você
  const ps = new Set(pend), cells = [];
  for (let i = 1; i <= ahead; i++) cells.push(<i key={i} className={ps.has(i) ? 'p' : ''} />);
  cells.push(<i key="me" className="y" />);
  return <div className="vdots" role="img" aria-label={`Fila: ${ahead} pessoas na sua frente, ${pend.length} podem sair`}>{cells}</div>;
}
export function QueueRule({pe, max, pend}){
  // alternativa leve para quem está mais atrás: uma régua da fila efetiva inteira
  const x = p => `${Math.max(1, Math.min(99, (p - 0.5) / max * 100))}%`;
  return (<div className="qr">
    <div className="qrt"><span className="f" style={{width: x(pe)}}></span>{pend.map(p => <i key={p} style={{left: x(p)}} />)}<b style={{left: x(pe)}} /></div>
    <div className="qrl"><span>1º</span><span>{max}º</span></div>
    <div className="qry" style={{left: x(pe), transform: pe/max > .8 ? 'translateX(-100%)' : pe/max < .2 ? 'none' : 'translateX(-50%)'}}>você, {pe}º</div></div>);
}

// "Como saímos de 80 para 22" (mesmas contas da aba original)
export function Extrato({p}){
  const {r, cnt, called, ms, msLab, pn} = p;
  return (<div className="vex">
    <div className="er"><span>Classificação oficial</span><b>{r.cl}</b></div>
    {cnt('conv')>0 && <div className="er"><span>Convocados para Técnico</span><b>−{cnt('conv')}</b></div>}
    {cnt('desist')>0 && <div className="er"><span>Desistências<small>Publicadas no Dje ou por TD</small></span><b>−{cnt('desist')}</b></div>}
    {called.length>0 && <div className="er"><span>Chamados, aguardando posse ou TD<small>Cl. {joinE(called.map(x => x.cl))}</small></span><b>−{called.length}</b></div>}
    {ms>0 && <div className="er"><span>{msLab}</span><b>−{ms}</b></div>}
    <div className="er tot"><span>Sua posição efetiva</span><b>{r.pe}</b></div>
    {pn>0 && <div className="er nt"><span>Pendências TD à frente<small>Continuam na fila até o TD ser computado</small></span><b>{pn}</b></div>}
  </div>);
}
export function Desempate({r}){
  return (<div className="vex">
    <div className="kv"><span>Nota final</span><b>{fmt(r.nota)}</b></div>
    <div className="kv"><span>Português · Legisl. · Específicos</span><b>{fmt(r.port)} · {fmt(r.legis)} · {fmt(r.esp)}</b></div>
    <div className="kv"><span>Grupo de empate</span><b className="sm">{r.empate}</b></div>
  </div>);
}

export default function Posicoes(){
  const {ROWS, MAXQ, FNMAX, updated, base} = useData();
  const ui = useUI();
  const p = ui.cl != null ? posInfo(ROWS, ui.cl) : null;
  const [mode, setMode] = useState(() => { try { const m = localStorage.getItem('hipo_qmode'); return m==='pessoas' || m==='regua' ? m : null; } catch(e) { return null; } });
  const setM = m => { setMode(m); try { localStorage.setItem('hipo_qmode', m); } catch(e) {} };
  const foot = <div className="vft">{updated ? `Atualizado em ${dmy(updated)}` : 'Dados da planilha de 30/10/2026'}{base.conv ? `, com base na convocação nº ${base.conv}${base.dje ? ` (Dje de ${base.dje})` : ''}` : ''}.</div>;
  const head = <Head kicker="Consulte sua classificação · Hipo 1ªR" title="Minhas Posições" />;

  if (!p) return (<>
    {head}
    <div className="vbd"><section className="vcd vemp">
      <Icon n="target" size={30} />
      <p>Informe sua classificação oficial (1 a {ROWS.length}) para ver sua posição efetiva na fila.</p>
      <button className="vb1" onClick={ui.openPick}>Informar classificação</button></section></div></>);

  const {r, nAhead, provL, inQ, best} = p;
  const vmode = mode || (nAhead <= 100 ? 'pessoas' : 'regua');
  const sk = KC[r.k];
  const stTxt = r.ultSaida ? 'Já chamado oficialmente · pode sair' : r.k==='prov' ? 'Aprovado em Analista · pode sair' : r.fila ? 'Candidato aguardando na fila ativa' : chipLabel(r.status);
  const tie = tieInfo(r);
  const pc = projCalc(ui.prem, r.fila ? r.pe : null);

  const hero = inQ ? (
    <section className="vcd">
      <span className="vst" style={{color:sk[2], borderColor:sk[4]}}>{stTxt}</span>
      <div className="vhero"><b>{r.pe}</b><sup>º</sup><span>na fila efetiva,<br/>de {MAXQ} candidatos</span></div>
      {provL.length>0 && <div className="vbn"><i></i><div>Pode chegar a <b>{best}º</b> se {provL.length===1 ? 'o pendente sair' : `os ${provL.length} pendentes saírem`}</div></div>}
      {nAhead>0 && <div className="vtabs" role="tablist"><button className={vmode==='pessoas' ? 'on' : ''} onClick={()=>setM('pessoas')}>Pessoas</button><button className={vmode==='regua' ? 'on' : ''} onClick={()=>setM('regua')}>Régua</button></div>}
      {nAhead>0 && (vmode==='pessoas' ? <QueueDots ahead={nAhead} pend={provL.map(x => x.pe)} /> : <QueueRule pe={r.pe} max={MAXQ} pend={provL.map(x => x.pe)} />)}
      <div className="vlg">{nAhead>0 && <span><i></i>Na sua frente ({nAhead})</span>}{provL.length>0 && <span><i className="p"></i>Pode sair ({provL.length})</span>}<span><i className="y"></i>Você</span></div>
      {provL.length>0 && <div className="vpn">Pendentes à sua frente:<div>{provL.map(x => <span key={x.cl}>Cl. {x.cl}</span>)}</div>
        <p>{provL.length===1 ? 'Ele continua' : 'Eles continuam'} na sua frente até o Tribunal publicar a desistência ou o moderador confirmar.</p></div>}
    </section>)
    : (<section className="vcd vemp"><span className="vst" style={{color:sk[2], borderColor:sk[4]}}>{stTxt}</span>
        <p>Não se aplica: este candidato está fora da fila efetiva ({chipLabel(r.status)}).</p></section>);

  const tiles = (r.fn!=null || tie) && (
    <div className="vtw">
      {r.fn!=null && <div className="vtl"><small>Fila ativa</small><b>#{r.fn}</b><span>de {FNMAX} · faltam {r.fn-1}</span></div>}
      {tie && <div className="vtl"><small>Empate</small><b>{tie.pos}º</b><span>de {tie.n} com {tie.pts} pts</span></div>}
    </div>);

  const go = pc.meses && <div className="vgo"><div><small>Previsão no ritmo real</small><b>≈ {pc.meses} {pc.meses===1 ? 'mês' : 'meses'} · {mesLabel(pc.meses)}</b></div>
    <button onClick={() => ui.go('projecoes')}>Ver projeção</button></div>;

  const ext = inQ && <Acc title={`Como saímos de ${r.cl} para ${r.pe}`} sub="" open always={ui.wide}><Extrato p={p} /></Acc>;
  const des = <Acc title="Desempate" sub={tie ? `Nota ${fmt(r.nota)} · ${tie.pos}º de ${tie.n}` : `Nota ${fmt(r.nota)}`} always={ui.wide}><Desempate r={r} /></Acc>;

  return (<>
    {head}
    {ui.wide
      ? <div className="vbd v2c"><div className="vcol">{hero}{tiles}{go}</div><div className="vcol">{ext}{des}{foot}</div></div>
      : <div className="vbd">{hero}{tiles}{go}{ext}{des}{foot}</div>}
  </>);
}
