import { useData, projCalc, TOTAL_GERAL, mesLabel, pt, dmy } from './logic.js';
import { Head, useUI, Icon } from './ui.jsx';

function Slider({label, v, set, res}){
  return (<div className="vsl"><div className="h"><span>{label}</span><span><b>{v}%</b><em>→ {pt(res)}</em></span></div>
    <input className="vrange" type="range" min="0" max="100" value={v} aria-label={label} style={{'--p': v + '%'}} onChange={e=>set(Number(e.target.value))} /></div>);
}

export default function Projecoes(){
  const {ROWS, mob, updated} = useData();
  const ui = useUI();
  const {prem, setPrem} = ui;
  const r = ui.cl != null ? ROWS.find(x => x.cl === ui.cl) : null;
  const pe = r && r.fila ? r.pe : null;
  const {n1, n2, real, vel, glob, meses} = projCalc(prem, pe);

  // linha do tempo: tudo até 2 meses depois do seu mês; se ficar longa, recolhe os meses do meio
  const rowsTL = []; let last = 0;
  if (meses){
    last = Math.min(meses+2, 60);
    const show = last<=9 ? Array.from({length:last}, (_, i) => i+1)
      : [...new Set([1,2, ...Array.from({length:last-Math.max(3,meses-2)+1}, (_, i) => Math.max(3,meses-2)+i)])].sort((a,b)=>a-b);
    let prev = 0;
    show.forEach(m => {
      if (prev && m-prev>1){ const n = m-prev-1;
        rowsTL.push(<div key={'g'+m} className="gap"><span>⋮ {mesLabel(prev+1)} a {mesLabel(m-1)} · {n} {n===1?'mês':'meses'}</span></div>); }
      if (m===6) rowsTL.push(<div key="cut" className="cutm"><span>fim da base de 5 meses · daqui em diante é estimativa</span></div>);
      rowsTL.push(<div key={m} className={(m<meses ? 'd' : '') + (m===meses ? ' y' : '')}><span>{mesLabel(m)}</span>
        <span>{m===meses ? `você · efetiva ${pe}` : `até a efetiva ${m*vel}`}</span></div>);
      prev = m;
    });
  }
  const tiles = [['#2E9E5B','var(--bEAF7EE)','var(--t1E6B3A)',mob.conv,'convocados'],['#D64545','var(--bFDEDED)','var(--tB3261E)',mob.desist,'desistências TD'],['#E0B100','var(--bFFF8D6)','var(--t6B5212)',mob.pend,'pendências TD'],
    ['#2E5AAC','var(--bEAF1FC)','var(--t2E5AAC)',mob.mig,mob.mig===1 ? 'migração' : 'migrações'],['#E8731A','var(--bFFF1E2)','var(--t9A3B08)',mob.sai,'Sai AC'],['#E8731A','var(--bFFF1E2)','var(--t9A3B08)',mob.prov,'Prov. Analista']];
  const pos = meses && last>1 ? Math.min(100, (meses-1) / (last-1) * 100) : 0;

  const res = meses ? (
    <section className="vres">
      <small>Previsão para a efetiva {pe}</small>
      <div className="v">≈ {meses} {meses===1 ? 'mês' : 'meses'}</div>
      <p>você deve ser alcançado(a) em <b>{mesLabel(meses)}</b></p>
      <div className="vmini"><div><b>{real}</b><span>convocações em 5 meses</span></div><div><b>~{vel}</b><span>posições por mês</span></div></div>
    </section>)
    : (<section className="vcd vemp"><Icon n="chart" size={30} />
        <p>{vel===0 && pe ? 'Sem projeção com essas premissas (0 convocações por mês).'
          : r && !r.fila ? 'Este candidato está fora da fila ativa.'
          : 'Informe sua classificação (na fila ativa) para ver em quantos meses ela seria alcançada.'}</p>
        {!r && <button className="vb1" onClick={ui.openPick}>Informar classificação</button>}
        <div className="vmini"><div><b>{real}</b><span>convocações em 5 meses</span></div><div><b>~{vel}</b><span>posições por mês</span></div></div></section>);

  const ritmo = meses && (
    <section className="vcd">
      <div className="vlab">No ritmo real <span>· ~{vel} por mês · premissas conservadoras</span></div>
      <div className="vtrk"><i style={{width: pos + '%'}}></i><b style={{left: pos + '%'}}></b>
        <em style={{left: pos + '%', transform: pos > 78 ? 'translateX(-100%)' : pos < 22 ? 'none' : 'translateX(-50%)'}}>{mesLabel(meses)} · você</em></div>
      <div className="vml"><span>{mesLabel(1)}</span><span>{mesLabel(last)}</span></div>
      <div className="vtl2">{rowsTL}</div>
    </section>);

  const prm = (
    <section className="vcd">
      <div className="vlab">Ajustar premissas <span>· base {pt(TOTAL_GERAL)} em 5 meses</span></div>
      <Slider label="% Região · 1ªR sobre o total" v={prem.pr} set={v => setPrem({...prem, pr: v})} res={n1} />
      <Slider label="% Técnico · dentro da 1ªR" v={prem.pt} set={v => setPrem({...prem, pt: v})} res={n2} />
      <Slider label="% Hipo · reserva no Técnico" v={prem.ph} set={v => setPrem({...prem, ph: v})} res={real} />
      <div className="vfx">{pt(TOTAL_GERAL)} × <b>{prem.pr}%</b> × <b>{prem.pt}%</b> × <b>{prem.ph}%</b> = <b>{real}</b> convocações Hipo</div>
    </section>);

  const mobil = (
    <section className="vcd">
      <div className="vlab">Mobilidade da lista <span>· atualizada em {updated ? dmy(updated) : '30/10'}</span></div>
      <div className="vtiles">{tiles.map(([c,bg,tc,v,t]) => <div key={t} className="vtile" style={{background:bg, borderColor:c}}><b style={{color:tc}}>{v}</b><span>{t}</span></div>)}</div>
      <div className="vglb" style={{marginTop:10}}>{mob.fila} na fila ativa · {ROWS.length} aprovados</div>
    </section>);

  const gl = <div className="vglb">Global ilustrativo, não usar para a 1ªR: blend único de 8% sobre {pt(TOTAL_GERAL)} = {glob} (~{Math.round(glob/5)}/mês).</div>;

  return (<>
    <Head kicker="Estimativas, não garantias" title="Projeções" sub={`Base de ${pt(TOTAL_GERAL)} convocações gerais · premissas conservadoras`} who="bar" />
    {ui.wide
      ? <div className="vbd v2c"><div className="vcol">{res}{ritmo}</div><div className="vcol">{prm}{mobil}{gl}</div></div>
      : <div className="vbd">{res}{ritmo}{prm}{mobil}{gl}</div>}
  </>);
}
