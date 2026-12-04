import React from 'react';
import { DATA } from './data.js';


export const ULT0 = 58;                       // última posição alcançada oficialmente (padrão; o moderador pode mudar)
export const REPS0 = Math.max(0, ...DATA.map(r => r.rep || 0));   // reposições já feitas na planilha
export const NOM0 = [0,0,0,0,0,0,0,0,0,0,0];  // simulação zerada (índices = G1/G2 … G12; só G6+ é usado)
export const TOTAL_GERAL = 3000;
export const START_M = 10, START_Y = 2026;    // nov/2026 = mês 1 das projeções
export const MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
export const mesLabel = m => { const i = START_M + m - 1; return MESES[i % 12] + '/' + String((START_Y + Math.floor(i/12)) % 100).padStart(2,'0'); };
export const REPOS = 'andremaciel20232-boop/consulta-tjrj-hipo_simulador', FILE = 'status.json';
// Desistências que já saíram publicadas como "Desistência" na própria lista do Dje (Conv. 31: Cl. 28 e 29; Conv. 35: Cl. 40; Conv. 40: Cl. 50).
// Nesses casos o Tribunal pulou o nome e chamou o seguinte na mesma convocação, então a vaga não fica pendente de reposição.
export const DJE_DES = [28, 29, 40, 50];
export const DJE0 = DJE_DES;                                        // padrão até o moderador publicar outra lista
export const BASE0 = {conv:'40', dje:'17/11/2026', chk:[]};         // convocação usada como base (editável no painel do moderador)
export const CHK = ['Lista hipo da 1ª Região conferida no Dje','Convocados marcados com o grupo da convocação','Desistências publicadas no Dje registradas',
  'Reposições (↻) marcadas nos convocados','Última chamada oficial atualizada','Pendentes até a última chamada revisados'];
export const SRC = [['dje','Dje'],['cand','Candidato']];
export const cleanBase = b => (!b || typeof b !== 'object') ? null : {conv: String(b.conv||'').replace(/\D/g,'').slice(0,3), dje: String(b.dje||'').slice(0,10),
  chk: Array.isArray(b.chk) ? [...new Set(b.chk.filter(i => Number.isInteger(i) && i>=0 && i<CHK.length))] : []};
export const cleanDje = a => Array.isArray(a) ? [...new Set(a.map(n => parseInt(n,10)).filter(n => n>=1 && n<=DATA.length))].sort((x,y)=>x-y) : null;
export const cleanNotes = o => { const out = {}; Object.keys(o||{}).forEach(k => { const cl = +k, v = o[k]; if (BASE[cl]==null || !v || typeof v!=='object') return;
  const n = {src: ['dje','cand'].includes(v.src) ? v.src : '', date: String(v.date||'').slice(0,10), txt: String(v.txt||'').slice(0,90)};
  if (n.src || n.date || n.txt) out[cl] = n; }); return out; };
export const joinE = a => a.length <= 1 ? a.join('') : a.slice(0,-1).join(', ') + ' e ' + a[a.length-1];
export const srcTxt = s => s==='dje' ? 'Dje' : s==='cand' ? 'candidato' : 'informado';

export const norm = s => (s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
// PROV. ANAL só sai da conta quando o moderador o muda para Desistência TD; até lá continua contado na fila
export const OUTS = s => /CONVOCADO|Desist|MIGRA|SAI|Sai AC/.test(s);
export function kind(st){
  if (st.includes('CONVOCADO')) return 'conv';
  if (st.includes('Pendência')) return 'pend';
  if (st.includes('Desist')) return 'desist';
  if (st.includes('MIGRA')) return 'mig';
  if (/SAI|Sai AC/.test(st)) return 'sai';
  if (st.includes('PROV')) return 'prov';
  return 'fila';
}
// faixa forte, fundo claro, texto do selo, fundo do selo, borda do selo, risco do nome
export const KC = {
  conv:  ['#2E9E5B','var(--bEAF7EE)','var(--t1E6B3A)','var(--bD3EFDC)','var(--l8FD0A8)',null],
  pend:  ['#E0B100','var(--bFFF8D6)','var(--t7A5F00)','var(--bFFEBA3)','var(--lE6CB62)',null],
  desist:['#D64545','var(--bFDEDED)','var(--tB3261E)','var(--bF8D3D1)','var(--lE79A96)','var(--tB3261E)'],
  mig:   ['#2E5AAC','var(--bEAF1FC)','var(--t2E5AAC)','var(--bD4E2F8)','var(--l92B1E3)','var(--t2E5AAC)'],
  sai:   ['#E8731A','var(--bFFF1E2)','var(--t9A3B08)','var(--bFFDDB8)','var(--lEDAE72)','var(--tC2410C)'],
  prov:  ['#E8731A','var(--bFFF1E2)','var(--t8A4A00)','var(--bFFDDB8)','var(--lEDAE72)',null],
  fila:  ['#1F3B57','var(--bFFFFFF)','var(--t1F3B57)','var(--bEEF2F6)','var(--lBAC6D3)',null],
};
export const chipLabel = st => /SAI|Sai AC/.test(st) ? 'Sai AC ✅' : st.includes('PROV') ? 'Pode sair' : st;
export const fmt = n => n==null ? '—' : Number(n).toFixed(1).replace('.',',');
export const pt = n => Number(n).toLocaleString('pt-BR');

// ---------- STATUS (iguais às opções da planilha mestre) ----------
export const STATUS_OPTS = ['Na fila ativa','Pendência TD ⏳','Desistência via TD ✖',
  'CONVOCADO G1/G2 ✔','CONVOCADO G3 ✔','CONVOCADO G4 ✔','CONVOCADO G5 ✔','CONVOCADO G6 ✔','CONVOCADO G7 ✔',
  'CONVOCADO G8 ✔','CONVOCADO G9 ✔','CONVOCADO G10 ✔','CONVOCADO G11 ✔','CONVOCADO G12 ✔','MIGRAÇÃO ↔ ✅','Sai AC ✅','PROVÁVEL – Analista ⚠️'];
export const REP_N = Array.from({length:20}, (_, i) => i + 1);
export const BASE = {}, BASEREP = {};
DATA.forEach(r => { BASE[r.cl] = r.status; BASEREP[r.cl] = r.rep || 0; });
export const cleanOver = o => { const out = {}; Object.keys(o||{}).forEach(k => {
  const cl = +k; if (BASE[cl]!=null && STATUS_OPTS.includes(o[k]) && o[k]!==BASE[cl]) out[cl] = o[k]; }); return out; };
export const cleanRp = o => { const out = {}; Object.keys(o||{}).forEach(k => {
  const cl = +k, v = parseInt(o[k],10); if (BASE[cl]!=null && v>=0 && v<=20 && v!==BASEREP[cl]) out[cl] = v; }); return out; };

// POSIÇÃO EFETIVA (azul) = classificação − (convocados + desist. TD + migrações + Sai AC) à frente.
//   Os PROV. ANAL à frente continuam contados até o moderador mudá-los para "Desistência via TD"
//   — exceto os PROV. ANAL já alcançados pela chamada oficial (Cl. ≤ última oficial): já foram convocados e contam como saída.
// FILA ATIVA (#) = melhor cenário: contagem corrida de quem está "Na fila ativa" (os PROV. ANAL já contam como desistência).
// SIMULADOR = parte da posição efetiva (fila efetiva: inclui os prováveis ainda não confirmados).
// REPOSIÇÕES PENDENTES = migrações + desistências por TD após a convocação (até a última oficial, sem as publicadas no Dje) − reposições feitas.
// Tudo é recalculado a cada alteração do moderador e vale para todas as abas.
export function build(over, rp, ult, repsInput, dje){
  dje = dje || DJE0;
  let out = 0, fn = 0, maxRep = 0;
  const rows = DATA.map(r => {
    const status = over[r.cl] || r.status;
    const k = kind(status);
    const ultSaida = k === 'prov' && r.cl <= ult;                   // PROV. ANAL já alcançado pela chamada oficial (Cl. ≤ última): foi convocado, conta como saída
    const fila = (status === 'Na fila ativa' || k === 'prov') && !ultSaida;   // quem ainda está na fila (PROV. ANAL só sai quando confirmado)
    const rep = k === 'conv' ? ((r.cl in rp) ? rp[r.cl] : (r.rep || 0)) : 0;
    if (rep > maxRep) maxRep = rep;
    const inq = !OUTS(status) && !ultSaida;                                        // presente na fila efetiva (inclui prováveis e pendências TD)
    const pe = inq ? r.cl - out : null;
    if (!inq) out++;
    // fn = FILA ATIVA (melhor cenário): prováveis contam como se já tivessem desistido
    return {...r, status, fila, ultSaida, pe, fn: status === 'Na fila ativa' ? ++fn : null, k, rep};
  });
  const qmap = {}; let qn = 0; rows.forEach(r => { if (r.pe != null) { qmap[r.pe] = r; qn++; } });
  const reps = Math.max(repsInput, maxRep);          // o contador nunca fica abaixo da maior reposição marcada
  const migN = rows.filter(r => r.k==='mig' && r.cl<=ult).length;
  const desN = rows.filter(r => r.k==='desist' && r.cl<=ult && !dje.includes(r.cl)).length;
  const desDje = rows.filter(r => r.k==='desist' && r.cl<=ult && dje.includes(r.cl)).map(r => r.cl);
  const PEND = Math.max(0, migN + desN - reps);
  const cnt = k => rows.filter(r => r.k===k).length;
  return {ROWS: rows, QMAP: qmap, MAXQ: qn, FNMAX: fn, reps, migN, desN, desDje, PEND, totConv: cnt('conv'),
          mob: {conv: cnt('conv'), desist: cnt('desist'), pend: cnt('pend'), mig: cnt('mig'), sai: cnt('sai'), prov: cnt('prov'), fila: fn}};
}
export const DataCtx = React.createContext(null);
export const useData = () => React.useContext(DataCtx);
export const dmy = iso => { try { return new Date(iso).toLocaleDateString('pt-BR'); } catch(e) { return '30/10'; } };
export const dmyhm = iso => new Date(iso).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});

// ---------- AUXILIARES COMPARTILHADOS (movidos do app original, sem mudar regras) ----------
export const CHIPS = [
  ['Todos', () => true],
  ['Na fila', r => r.fn!=null],
  ['Convocados', r => r.k==='conv'],
  ['Pendências TD', r => r.k==='pend'],
  ['Desistências', r => r.k==='desist'],
  ['Migr. · Sai AC · Prov.', r => ['mig','sai','prov'].includes(r.k)],
];
export const GRUPOS = ['G1/G2','G3','G4','G5','G6','G7','G8','G9','G10','G11','G12'];
export const GCOL = ['#1F3B57','#1F3B57','#1F3B57','#1F3B57','#1F3B57','#2E5AAC','#0F766E','#B8860B','#1E6B3A','#B83280','#64748B'];
// Arredondamento: se a casa das unidades for 6 ou mais, soma-se +1 (16→17, 26→27, 36→37…)
export const adj = n => (n % 10) >= 6 ? 1 : 0;
export const gcount = (rows, g) => rows.filter(r => r.status.startsWith('CONVOCADO '+g+' ')).length;
export const b64e = s => btoa(unescape(encodeURIComponent(s)));
export const b64d = s => decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
export const GH = tk => ({Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json'});
export const TABS = [['lista','Lista'],['posicoes','Posições'],['projecoes','Projeções'],['simulador','Simulador']];
export const clampN = (v, lo, hi) => { const n = parseInt(v,10); return (n>=lo && n<=hi) ? n : null; };
export const repTxt = n => `${n} ${n===1 ? 'reposição feita' : 'reposições feitas'}`;

// Quem está à frente de uma classificação, e como a posição efetiva é composta (mesma conta da aba Posições original)
export function posInfo(ROWS, cl){
  const idx = ROWS.findIndex(r => r.cl===cl);
  if (idx < 0) return null;
  const r = ROWS[idx];
  const ahead = ROWS.slice(0, idx);
  const cnt = k => ahead.filter(x => x.k===k && !x.ultSaida).length;
  const called = ahead.filter(x => x.ultSaida);                       // PROV. ANAL já alcançados pela chamada oficial
  const provL = ahead.filter(x => x.k==='prov' && !x.ultSaida);       // ainda podem sair
  const inQ = r.pe != null;
  const nAhead = inQ ? r.pe - 1 : 0;
  const best = inQ ? r.pe - provL.length : null;
  const ms = cnt('mig') + cnt('sai');
  const msLab = cnt('mig') && cnt('sai') ? 'Migração e ampla concorrência' : cnt('mig') ? 'Migração de cota' : 'Saída pela ampla concorrência';
  return {r, idx, ahead, cnt, called, provL, inQ, nAhead, best, ms, msLab, pn: cnt('pend')};
}
// Premissas das projeções (mesma conta da aba Projeções original)
export const PREM0 = {pr: 40, pt: 40, ph: 10};
export function projCalc(p, pe){
  const n1 = Math.round(TOTAL_GERAL*p.pr/100), n2 = Math.round(TOTAL_GERAL*p.pr/100*p.pt/100);
  const real = Math.round(TOTAL_GERAL * p.pr/100 * p.pt/100 * p.ph/100);
  const vel = Math.round(real/5);
  const glob = Math.round(TOTAL_GERAL*0.08);
  const meses = pe && vel>0 ? Math.ceil(pe/vel) : null;
  return {n1, n2, real, vel, glob, meses};
}
