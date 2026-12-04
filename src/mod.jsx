import { useState, useEffect } from 'react';
import { DATA } from './data.js';
import { useData, KC, STATUS_OPTS, REP_N, SRC, CHK, fmt, srcTxt, chipLabel } from './logic.js';

// Campo numérico do moderador: ao tocar, o campo esvazia (o valor atual fica de dica);
// o número digitado só vale ao tocar fora ou em OK/Enter. Valor inválido é descartado.
export function NumField({value, min, max, onCommit, color}){
  const [txt, setTxt] = useState(String(value));
  const [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setTxt(String(value)); }, [value, focus]);
  const commit = () => {
    const n = parseInt(txt, 10);
    const ok = n >= min && n <= max;
    if (ok && n !== value) onCommit(n);
    setFocus(false); setTxt(String(ok ? n : value));
  };
  return <input className="inp" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="done"
    style={color ? {color} : undefined} value={txt} placeholder={String(value)}
    onFocus={() => { setFocus(true); setTxt(''); }}
    onChange={e => setTxt(e.target.value.replace(/\D/g, '').slice(0, 3))}
    onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); }}
    onBlur={commit} />;
}

export function ModCase({r}){
  const {mod, notes} = useData();
  const n = notes[r.cl] || {};
  const set = (k, v) => mod.setNote(r.cl, {...n, [k]: v});
  return (
    <details className="mcase">
      <summary><div className="mc1"><b>{r.nome}</b><span>Cl. {r.cl}</span></div>
        <div className="mc2">{n.txt ? <>{n.txt}{n.date ? ` (${srcTxt(n.src)}, ${n.date})` : ''}</> : r.ultSaida ? 'Já chamado oficialmente, aguarda posse ou TD' : <>Aprovado em Analista, pode sair<span className="mtag">sem registro</span></>}</div></summary>
      <div className="msrc">{SRC.map(([k,l]) => <button key={k} className={n.src===k ? 'on' : ''} onClick={()=>set('src', n.src===k ? '' : k)}>{l}</button>)}
        <input className="mdate" value={n.date||''} placeholder="dd/mm/aaaa" inputMode="numeric" onChange={e=>set('date', e.target.value)} /></div>
      <input className="mtxt" value={n.txt||''} placeholder="O que foi informado (aparece na lista)" onChange={e=>set('txt', e.target.value)} />
      <div className="mact"><button className="pri" onClick={()=>mod.setStatus(r.cl, 'Desistência via TD ✖')}>Confirmar desistência</button>
        <button onClick={()=>mod.setStatus(r.cl, 'Na fila ativa')}>Voltar para a fila</button></div>
    </details>);
}

export function ModBar(){
  const {mod, ROWS, base, djeDes} = useData();
  const [open, setOpen] = useState(false);
  const [tk, setTk] = useState('');
  const [conf, setConf] = useState(false);
  const [djeTxt, setDjeTxt] = useState(djeDes.join(', '));
  useEffect(() => { setDjeTxt(djeDes.join(', ')); }, [djeDes.join(',')]);
  if (!mod.on) return !open
    ? <div className="modlink" role="button" onClick={()=>setOpen(true)}>🔒 Acesso do moderador</div>
    : <div className="modon">
        <div className="mt"><b>Acesso do moderador</b></div>
        <input type="password" autoComplete="off" value={tk} placeholder="Cole aqui o token do moderador" onChange={e=>setTk(e.target.value)} />
        <div className="mb">
          <button className="b1" onClick={()=>mod.login(tk.trim())} disabled={mod.busy || !tk.trim()}>{mod.busy ? 'Verificando…' : 'Entrar'}</button>
          <button onClick={()=>{setOpen(false);setTk('');}}>Cancelar</button>
        </div>
        {mod.msg && <div className="modmsg err">{mod.msg}</div>}
      </div>;
  const n = mod.nPend;
  const cases = ROWS.filter(r => r.k==='prov');
  const toggle = i => mod.setBase({...base, chk: base.chk.includes(i) ? base.chk.filter(x => x!==i) : [...base.chk, i]});
  return (
    <div className="modon">
      <div className="mt"><b>Modo moderador</b><span>{n ? `${n} alteração(ões) não publicada(s)` : 'sem alterações pendentes'}</span></div>
      <details className="mblk" open>
        <summary>Convocação base<span>{base.chk.length} de {CHK.length} conferidos</span></summary>
        <div className="mrow">Convocação nº <input className="inp sm" inputMode="numeric" value={base.conv} onChange={e=>mod.setBase({...base, conv: e.target.value.replace(/\D/g,'').slice(0,3), chk: []})} /></div>
        <div className="mrow">Data do Dje <input className="inp sm2" placeholder="dd/mm/aaaa" value={base.dje} onChange={e=>mod.setBase({...base, dje: e.target.value.slice(0,10)})} /></div>
        <div className="mrow">Última posição oficial <NumField value={mod.ult} min={1} max={DATA.length} onCommit={mod.setUlt} /></div>
        <div className="mrow">Reposições feitas pelo tribunal <NumField value={mod.reps} min={0} max={20} onCommit={mod.setReps} color="var(--t674EA7)" /></div>
        <div className="mrow col">Desistências publicadas na lista do Dje (Cl.)
          <input className="inp wide" value={djeTxt} placeholder="ex.: 28, 29, 40" onChange={e=>setDjeTxt(e.target.value)} onBlur={()=>mod.setDje(djeTxt)} /></div>
        <div className="mchk">{CHK.map((t,i) => <label key={i}><input type="checkbox" checked={base.chk.includes(i)} onChange={()=>toggle(i)} />{t}</label>)}
          <div className="done">Trocar o número da convocação limpa o checklist.</div></div>
      </details>
      <details className="mblk">
        <summary>Para conferir<span>{cases.length} {cases.length===1 ? 'caso' : 'casos'} marcados como “pode sair”</span></summary>
        {cases.length===0 && <div className="mc2" style={{marginTop:8}}>Nenhum candidato marcado como “pode sair” na lista.</div>}
        {cases.map(r => <ModCase key={r.cl} r={r} />)}
      </details>
      <div className="mh">Na lista, escolha o status de cada candidato. Quem for marcado como “PROVÁVEL – Analista” aparece aqui em “Para conferir”. Nada vale para os outros até tocar em “Publicar”.</div>
      <div className="mb">
        <button className="b1" onClick={()=>mod.publish()} disabled={mod.busy || !n}>{mod.busy ? 'Publicando…' : 'Publicar para todos'}</button>
        <button onClick={mod.discard} disabled={!n || mod.busy}>Descartar</button>
        <button onClick={mod.logout}>Sair</button>
      </div>
      <div className="mreset">{!conf
        ? <button onClick={()=>setConf(true)} disabled={mod.busy}>↺ Restaurar dados da planilha (desfaz tudo que foi publicado)</button>
        : <><span>Isso volta todos os status, reposições, anotações e a convocação base para os dados do arquivo. Confirmar?</span>
            <button className="b3" onClick={()=>{setConf(false); mod.reset();}}>Sim, restaurar para todos</button>
            <button onClick={()=>setConf(false)}>Cancelar</button></>}</div>
      {mod.msg && <div className={'modmsg ' + (mod.ok ? 'ok' : 'err')}>{mod.msg}</div>}
    </div>);
}

export function LRow({r, onPick, me}){
  const {mod, notes} = useData();
  const s = KC[r.k];
  const pv = r.k==='prov';
  const st = s[5] ? {textDecoration:'line-through',textDecorationThickness:'2px',textDecorationColor:s[5],color:'var(--t6B7785)'} : {};
  const changed = mod.on && (mod.pendOver[r.cl]!=null || mod.pendRp[r.cl]!=null);
  const opts = STATUS_OPTS.includes(r.status) ? STATUS_OPTS : [r.status, ...STATUS_OPTS];
  let sub = `nota ${fmt(r.nota)} · ${r.nasc}`;
  if (pv) {
    const nt = notes[r.cl];
    sub = nt && nt.txt ? nt.txt + (nt.date ? ` (${srcTxt(nt.src)}, ${nt.date})` : '')
        : r.ultSaida ? 'Já chamado oficialmente, aguarda posse ou TD' : 'Aprovado em Analista, pode sair';
    if (!r.ultSaida) sub += ` · ef. ${r.pe}`;
  } else if (r.fila) sub += ` · ef. ${r.pe}` + (r.fn!=null ? ` · fila #${r.fn}` : '');
  const ring = changed ? 'inset 0 0 0 2px var(--l8A6D1D)' : pv ? 'inset 0 0 0 1.5px var(--lE8731A)' : undefined;
  return (
    <div className={'it' + (pv ? ' pv' : '') + (me ? ' me' : '')} role="button" tabIndex={0} onClick={()=>onPick(r.cl)}
      style={{background: pv ? 'var(--bFFFFFF)' : s[1], borderLeftColor:s[0], boxShadow: ring}}>
      <div className="c">{r.cl}</div>
      <div className="m">
        <div className="n"><span style={st}>{r.nome}</span>{r.rep>0 && <span className="rpm">↻{r.rep}ª</span>}</div>
        <div className="s">{sub}{changed && <> · <b style={{color:'var(--t8A6D1D)'}}>alterado</b></>}</div>
      </div>
      {mod.on
        ? <div className="rcol" onClick={e=>e.stopPropagation()}>
            <select className="sel" value={r.status} onChange={e=>mod.setStatus(r.cl, e.target.value)}>
              {opts.map(o => <option key={o} value={o}>{o.includes('PROV') ? 'Pode sair (Analista) ⚠️' : chipLabel(o)}</option>)}</select>
            {r.k==='conv' && <select className="sel2" value={r.rep} onChange={e=>mod.setRep(r.cl, e.target.value)}>
              <option value={0}>↻ —</option>{REP_N.map(n => <option key={n} value={n}>↻ {n}ª</option>)}</select>}
          </div>
        : me ? <span className="chip mechip">Você</span>
        : <span className="chip" style={pv ? {color:'#FFFFFF',background:'var(--lE8731A)',borderColor:'var(--lE8731A)'} : {color:s[2],background:s[3],borderColor:s[4]}}>{pv && r.ultSaida ? 'Já chamado' : chipLabel(r.status)}</span>}
    </div>);
}
