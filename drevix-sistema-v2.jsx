
import { useState, useEffect, useRef, useCallback } from "react";

// ── Supabase config ──────────────────────────────────────────────
const SUPA_URL = "https://matgrvflablyudodmexg.supabase.co";
const SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1hdGdydmZsYWJseXVkb2RtZXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5Mjc3MzMsImV4cCI6MjA5MzUwMzczM30.kN2n3POr1XX0hx0dgrhkGe5_2nxLNjab3YkHeJRWMXA";

const supa = async (path, opts = {}) => {
  const res = await fetch(`${SUPA_URL}/rest/v1/${path}`, {
    headers: {
      "apikey": SUPA_KEY,
      "Authorization": `Bearer ${SUPA_KEY}`,
      "Content-Type": "application/json",
      "Prefer": opts.prefer || "return=representation",
      ...(opts.headers || {}),
    },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

const db = {
  get: (table, query = "") => supa(`${table}?${query}&order=created_at.desc`),
  insert: (table, data) => supa(table, { method: "POST", body: JSON.stringify(data) }),
  update: (table, id, data) => supa(`${table}?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  delete: (table, id) => supa(`${table}?id=eq.${id}`, { method: "DELETE", prefer: "return=minimal" }),
  query: (table, filter) => supa(`${table}?${filter}&order=created_at.desc`),
};

// ── Estilos ──────────────────────────────────────────────────────
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=DM+Sans:wght@300;400;500&family=IBM+Plex+Mono:wght@300;400&display=swap');`;
const C = { ink:"#080808",ink2:"#161616",ink3:"#1e1e1e",gold:"#C9A96E",gold2:"#B8914F",paper:"#F4F1ED",cream:"#E8E3DA",muted:"#7A7570",muted2:"#4A4642" };

const G = `
${FONTS}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body,#root{height:100%;background:${C.ink};color:${C.paper};font-family:'DM Sans',sans-serif}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${C.ink2}}::-webkit-scrollbar-thumb{background:${C.muted2};border-radius:2px}
input,textarea,select{background:${C.ink3};border:1px solid ${C.muted2};color:${C.paper};font-family:'DM Sans',sans-serif;font-size:.875rem;padding:.6rem .8rem;border-radius:3px;width:100%;outline:none;transition:border-color .2s}
input:focus,textarea:focus,select:focus{border-color:${C.gold2}}
input::placeholder,textarea::placeholder{color:${C.muted}}
select option{background:${C.ink2}}
button{cursor:pointer;font-family:'DM Sans',sans-serif}
.pf{font-family:'Playfair Display',serif}
.mono{font-family:'IBM Plex Mono',monospace}
.gold{color:${C.gold}}
.muted{color:${C.muted}}
.tag{font-family:'IBM Plex Mono',monospace;font-size:.6rem;letter-spacing:.1em;text-transform:uppercase;padding:2px 8px;border:1px solid ${C.muted2};border-radius:2px;color:${C.muted};display:inline-block}
.b-alta{background:rgba(220,50,50,.15);border-color:rgba(220,50,50,.4);color:#e07070}
.b-media{background:rgba(200,160,50,.15);border-color:rgba(200,160,50,.4);color:#d4b060}
.b-baixa{background:rgba(60,160,80,.15);border-color:rgba(60,160,80,.4);color:#70c080}
.b-pago{background:rgba(60,160,80,.12);border-color:rgba(60,160,80,.3);color:#70c080}
.b-pendente{background:rgba(220,80,50,.12);border-color:rgba(220,80,50,.3);color:#e08070}
.b-parcial{background:rgba(200,160,50,.12);border-color:rgba(200,160,50,.3);color:#d4b060}
.b-ativo{background:rgba(60,160,80,.12);border-color:rgba(60,160,80,.3);color:#70c080}
.b-lead{background:rgba(200,160,50,.12);border-color:rgba(200,160,50,.3);color:#d4b060}
.divider{height:1px;background:rgba(232,227,218,.08);margin:1rem 0}
.btn-g{background:${C.gold};color:${C.ink};border:none;padding:.55rem 1.2rem;font-size:.75rem;font-weight:500;letter-spacing:.05em;font-family:'IBM Plex Mono',monospace;text-transform:uppercase;transition:background .2s;border-radius:2px}
.btn-g:hover{background:${C.gold2}}
.btn-g:disabled{opacity:.4;cursor:not-allowed}
.btn-gh{background:transparent;color:${C.muted};border:1px solid ${C.muted2};padding:.5rem 1rem;font-size:.72rem;font-family:'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.05em;transition:all .2s;border-radius:2px}
.btn-gh:hover{color:${C.paper};border-color:${C.muted}}
.btn-d{background:transparent;color:#e07070;border:1px solid rgba(220,50,50,.3);padding:.35rem .65rem;font-size:.7rem;font-family:'IBM Plex Mono',monospace;transition:all .2s;border-radius:2px}
.btn-d:hover{background:rgba(220,50,50,.1)}
.card{background:${C.ink2};border:1px solid rgba(232,227,218,.07);padding:1.25rem;border-radius:2px}
.mo{position:fixed;inset:0;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;z-index:999;padding:1rem}
.md{background:${C.ink2};border:1px solid rgba(201,169,110,.18);border-radius:2px;width:100%;max-width:660px;max-height:92vh;overflow-y:auto;padding:2rem}
.tw{overflow-x:auto}
table{width:100%;border-collapse:collapse}
th{font-family:'IBM Plex Mono',monospace;font-size:.58rem;letter-spacing:.1em;text-transform:uppercase;color:${C.muted};padding:.6rem .8rem;text-align:left;border-bottom:1px solid rgba(232,227,218,.08)}
td{padding:.7rem .8rem;font-size:.83rem;border-bottom:1px solid rgba(232,227,218,.04);vertical-align:middle}
tr:hover td{background:rgba(255,255,255,.013)}
.fg{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.ff{grid-column:1/-1}
label{display:block;font-size:.68rem;font-family:'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.08em;color:${C.muted};margin-bottom:.3rem}
.fg2{display:flex;flex-direction:column}
@keyframes spin{to{transform:rotate(360deg)}}
.spin{animation:spin 1s linear infinite}
@media(max-width:640px){.fg{grid-template-columns:1fr}}
`;

// ── Ícones ───────────────────────────────────────────────────────
const Ic = ({ n, s = 16, c = "currentColor" }) => {
  const ic = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></>,
    clients:   <><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></>,
    projects:  <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></>,
    finance:   <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></>,
    settings:  <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></>,
    plus:      <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    logout:    <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    edit:      <><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash:     <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></>,
    x:         <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    alert:     <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
    check:     <><polyline points="20 6 9 17 4 12"/></>,
    attach:    <><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></>,
    db:        <><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></>,
  };
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{ic[n]}</svg>;
};

// ── Utils ────────────────────────────────────────────────────────
const fmtBRL = v => `R$ ${Number(v||0).toLocaleString("pt-BR",{minimumFractionDigits:2})}`;
const fmtDate = d => d ? new Date(d+"T12:00:00").toLocaleDateString("pt-BR") : "—";
const today = () => new Date().toISOString().slice(0,10);
const nowStr = () => new Date().toLocaleString("pt-BR");
const daysUntil = d => { if(!d) return null; const diff = new Date(d+"T12:00:00")-new Date(); return Math.ceil(diff/86400000); };

const Spinner = () => <div style={{width:18,height:18,border:`2px solid ${C.muted2}`,borderTop:`2px solid ${C.gold}`,borderRadius:"50%"}} className="spin" />;

const Confirm = ({msg,onYes,onNo}) => (
  <div className="mo"><div className="md" style={{maxWidth:380}}>
    <p style={{marginBottom:"1.5rem",lineHeight:1.6}}>{msg}</p>
    <div style={{display:"flex",gap:".75rem",justifyContent:"flex-end"}}>
      <button className="btn-gh" onClick={onNo}>Cancelar</button>
      <button className="btn-d" onClick={onYes}>Confirmar exclusão</button>
    </div>
  </div></div>
);

const Toast = ({msg,type}) => (
  <div style={{position:"fixed",bottom:"1.5rem",right:"1.5rem",background:type==="error"?"rgba(220,50,50,.15)":"rgba(60,160,80,.15)",border:`1px solid ${type==="error"?"rgba(220,50,50,.4)":"rgba(60,160,80,.4)"}`,color:type==="error"?"#e07070":"#70c080",padding:".75rem 1.25rem",borderRadius:2,fontFamily:"IBM Plex Mono",fontSize:".72rem",letterSpacing:".05em",zIndex:9999,maxWidth:300}}>
    {msg}
  </div>
);

// ── LOGIN ────────────────────────────────────────────────────────
const Login = ({onLogin}) => {
  const [user,setUser]=useState(""); const [pass,setPass]=useState(""); const [err,setErr]=useState(""); const [loading,setLoading]=useState(false);
  const handle = async () => {
    setLoading(true); setErr("");
    try {
      const rows = await db.query("usuarios", `username=eq.${encodeURIComponent(user)}&password=eq.${encodeURIComponent(pass)}`);
      if(rows && rows.length > 0) onLogin(rows[0]);
      else setErr("Credenciais inválidas.");
    } catch(e) { setErr("Erro de conexão. Verifique o banco."); }
    setLoading(false);
  };
  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:C.ink,padding:"2rem"}}>
      <style>{G}</style>
      <div style={{width:"100%",maxWidth:380}}>
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <div className="mono" style={{color:C.gold,fontSize:".62rem",letterSpacing:".3em",marginBottom:".75rem"}}>SISTEMA DE GESTÃO</div>
          <h1 className="pf" style={{fontSize:"3rem",fontWeight:900,letterSpacing:"-.02em"}}>Drevix</h1>
          <div style={{height:1,background:`linear-gradient(90deg,transparent,${C.gold},transparent)`,margin:"1rem 0"}}/>
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:".4rem"}}>
            <Ic n="db" s={12} c={C.muted}/><span className="mono muted" style={{fontSize:".58rem",letterSpacing:".1em"}}>CONECTADO AO SUPABASE</span>
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
          <div className="fg2"><label>Usuário</label><input value={user} onChange={e=>setUser(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handle()} autoFocus /></div>
          <div className="fg2"><label>Senha</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handle()} /></div>
          {err && <p style={{color:"#e07070",fontSize:".78rem",fontFamily:"IBM Plex Mono",textAlign:"center"}}>{err}</p>}
          <button className="btn-g" style={{marginTop:".5rem",padding:".8rem",display:"flex",alignItems:"center",justifyContent:"center",gap:".5rem"}} onClick={handle} disabled={loading}>
            {loading ? <Spinner/> : "ACESSAR"}
          </button>
        </div>
        <p className="mono muted" style={{textAlign:"center",fontSize:".58rem",marginTop:"2rem",letterSpacing:".1em"}}>DREVIX © 2025 · DOCUMENTO INTERNO</p>
      </div>
    </div>
  );
};

// ── SIDEBAR ──────────────────────────────────────────────────────
const Sidebar = ({active,setActive,onLogout,user}) => {
  const nav = [{id:"dashboard",l:"Dashboard",i:"dashboard"},{id:"clientes",l:"Clientes",i:"clients"},{id:"projetos",l:"Projetos",i:"projects"},{id:"financeiro",l:"Financeiro",i:"finance"},{id:"config",l:"Config.",i:"settings"}];
  return (
    <aside style={{width:200,minHeight:"100vh",background:C.ink2,borderRight:`1px solid rgba(232,227,218,.06)`,display:"flex",flexDirection:"column",flexShrink:0,position:"sticky",top:0,height:"100vh"}}>
      <div style={{padding:"1.5rem 1.25rem",borderBottom:`1px solid rgba(232,227,218,.06)`}}>
        <h2 className="pf" style={{fontSize:"1.4rem",fontWeight:900}}>Drevix</h2>
        <div className="mono" style={{color:C.gold,fontSize:".54rem",letterSpacing:".15em",marginTop:2}}>GESTÃO INTERNA</div>
      </div>
      <nav style={{flex:1,padding:"1rem 0"}}>
        {nav.map(n=>(
          <button key={n.id} onClick={()=>setActive(n.id)} style={{display:"flex",alignItems:"center",gap:".65rem",width:"100%",padding:".7rem 1.25rem",background:active===n.id?"rgba(201,169,110,.08)":"transparent",border:"none",borderLeft:active===n.id?`2px solid ${C.gold}`:"2px solid transparent",color:active===n.id?C.paper:C.muted,fontSize:".82rem",textAlign:"left",transition:"all .15s"}}>
            <Ic n={n.i} s={15} c={active===n.id?C.gold:C.muted}/>{n.l}
          </button>
        ))}
      </nav>
      <div style={{padding:"1rem 1.25rem",borderBottom:`1px solid rgba(232,227,218,.06)`}}>
        <div style={{display:"flex",alignItems:"center",gap:".4rem",marginBottom:".5rem"}}>
          <Ic n="db" s={11} c={C.muted}/><span className="mono muted" style={{fontSize:".55rem",letterSpacing:".08em"}}>SUPABASE</span>
        </div>
        <p style={{fontSize:".75rem",color:C.muted}}>{user.name || user.username}</p>
        <span className="tag" style={{marginTop:".25rem"}}>{user.role}</span>
      </div>
      <div style={{padding:"1rem 1.25rem"}}>
        <button className="btn-gh" style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:".4rem",fontSize:".65rem"}} onClick={onLogout}>
          <Ic n="logout" s={12}/> Sair
        </button>
      </div>
    </aside>
  );
};

// ── DASHBOARD ────────────────────────────────────────────────────
const Dashboard = ({clientes,projetos,financeiro}) => {
  const mes = today().slice(0,7);
  const entradas = financeiro.filter(f=>f.tipo==="entrada"&&f.data?.startsWith(mes)).reduce((s,f)=>s+Number(f.valor),0);
  const saidas   = financeiro.filter(f=>f.tipo==="saida"  &&f.data?.startsWith(mes)).reduce((s,f)=>s+Number(f.valor),0);
  const ativos   = clientes.filter(c=>c.status==="Ativo").length;
  const emAnd    = projetos.filter(p=>!["Entregue","Cancelado"].includes(p.status));
  const alertas  = projetos.filter(p=>{ const d=daysUntil(p.previsao_entrega); return d!==null&&d<=7&&d>=0&&p.status!=="Entregue"; });

  const SC = ({label,value,color,sub}) => (
    <div className="card" style={{borderLeft:`2px solid ${color||C.gold2}`}}>
      <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".12em",textTransform:"uppercase",marginBottom:".5rem"}}>{label}</div>
      <div className="pf" style={{fontSize:"1.75rem",fontWeight:700,color:C.paper}}>{value}</div>
      {sub&&<div style={{fontSize:".73rem",color:C.muted,marginTop:".2rem"}}>{sub}</div>}
    </div>
  );

  return (
    <div>
      <h2 className="pf" style={{fontSize:"1.6rem",fontWeight:700,marginBottom:"1.75rem"}}>Dashboard</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:"1rem",marginBottom:"2rem"}}>
        <SC label="Clientes ativos" value={ativos} color="#70c080"/>
        <SC label="Entradas (mês)" value={fmtBRL(entradas)} color={C.gold}/>
        <SC label="Saídas (mês)" value={fmtBRL(saidas)} color="#e07070"/>
        <SC label="Saldo líquido" value={fmtBRL(entradas-saidas)} color={entradas-saidas>=0?"#70c080":"#e07070"} sub={entradas-saidas>=0?"positivo":"negativo"}/>
      </div>

      {alertas.length>0&&(
        <div className="card" style={{borderColor:"rgba(220,160,50,.3)",marginBottom:"1.5rem",background:"rgba(200,160,50,.04)"}}>
          <div style={{display:"flex",alignItems:"center",gap:".5rem",marginBottom:".75rem"}}>
            <Ic n="alert" s={15} c={C.gold}/><span className="mono" style={{color:C.gold,fontSize:".62rem",letterSpacing:".1em"}}>ENTREGAS NOS PRÓXIMOS 7 DIAS</span>
          </div>
          {alertas.map(p=>{
            const c=clientes.find(c=>c.id===p.cliente_id);
            return <div key={p.id} style={{display:"flex",justifyContent:"space-between",padding:".5rem 0",borderBottom:`1px solid rgba(232,227,218,.05)`,fontSize:".83rem"}}>
              <span>{p.tipo} — {c?.nome||"—"}</span>
              <span style={{color:C.gold}}>{fmtDate(p.previsao_entrega)} <span className="mono" style={{fontSize:".68rem"}}>({daysUntil(p.previsao_entrega)}d)</span></span>
            </div>;
          })}
        </div>
      )}

      <div className="card">
        <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".12em",textTransform:"uppercase",marginBottom:"1rem"}}>Projetos em andamento ({emAnd.length})</div>
        {emAnd.length===0?<p className="muted" style={{fontSize:".84rem"}}>Nenhum projeto ativo.</p>:(
          <div style={{display:"flex",flexDirection:"column",gap:".5rem"}}>
            {emAnd.map(p=>{
              const c=clientes.find(c=>c.id===p.cliente_id);
              const pc={Alta:"b-alta",Média:"b-media",Baixa:"b-baixa"};
              return <div key={p.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:".6rem .8rem",background:C.ink3,borderRadius:2}}>
                <div><span style={{fontWeight:500,fontSize:".84rem"}}>{c?.nome||"—"}</span><span className="muted" style={{fontSize:".76rem",marginLeft:".75rem"}}>{p.tipo}</span></div>
                <div style={{display:"flex",alignItems:"center",gap:".6rem"}}>
                  <span className={`tag ${pc[p.prioridade]||""}`}>{p.prioridade}</span>
                  <span className="tag">{p.status}</span>
                  {p.previsao_entrega&&<span className="mono muted" style={{fontSize:".65rem"}}>{fmtDate(p.previsao_entrega)}</span>}
                </div>
              </div>;
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ── CLIENTES ─────────────────────────────────────────────────────
const Clientes = ({clientes,reload,toast}) => {
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState(null);
  const [search,setSearch]=useState("");
  const [confirmDel,setConfirmDel]=useState(null);
  const [saving,setSaving]=useState(false);
  const blank={nome:"",nicho:"",whatsapp:"",email:"",social:"",origem:"LinkedIn",obs:"",status:"Ativo"};
  const [form,setForm]=useState(blank);
  const F=(k,v)=>setForm(f=>({...f,[k]:v}));

  const openNew=()=>{setEditing(null);setForm(blank);setModal(true)};
  const openEdit=c=>{setEditing(c);setForm({nome:c.nome,nicho:c.nicho||"",whatsapp:c.whatsapp||"",email:c.email||"",social:c.social||"",origem:c.origem||"LinkedIn",obs:c.obs||"",status:c.status||"Ativo"});setModal(true)};
  const close=()=>{setModal(false);setEditing(null)};

  const save=async()=>{
    if(!form.nome.trim()) return;
    setSaving(true);
    try {
      if(editing) { await db.update("clientes",editing.id,form); toast("Cliente atualizado.","ok"); }
      else { await db.insert("clientes",form); toast("Cliente criado.","ok"); }
      await reload(); close();
    } catch(e){ toast("Erro ao salvar cliente.","error"); }
    setSaving(false);
  };

  const del=async id=>{
    try{ await db.delete("clientes",id); toast("Cliente removido.","ok"); await reload(); }
    catch(e){ toast("Erro ao excluir.","error"); }
    setConfirmDel(null);
  };

  const filtered=clientes.filter(c=>c.nome.toLowerCase().includes(search.toLowerCase())||((c.nicho||"").toLowerCase().includes(search.toLowerCase())));

  return (
    <div>
      {confirmDel&&<Confirm msg={`Excluir "${confirmDel.nome}"? Projetos vinculados também serão removidos.`} onYes={()=>del(confirmDel.id)} onNo={()=>setConfirmDel(null)}/>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem",flexWrap:"wrap",gap:"1rem"}}>
        <h2 className="pf" style={{fontSize:"1.6rem",fontWeight:700}}>Clientes</h2>
        <div style={{display:"flex",gap:".75rem",alignItems:"center"}}>
          <input style={{width:220}} placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <button className="btn-g" onClick={openNew} style={{display:"flex",alignItems:"center",gap:".4rem",whiteSpace:"nowrap"}}><Ic n="plus" s={13} c={C.ink}/>Novo</button>
        </div>
      </div>
      <div className="tw card" style={{padding:0}}>
        <table>
          <thead><tr><th>Nome</th><th>Nicho</th><th>WhatsApp</th><th>Origem</th><th>Status</th><th>Cadastro</th><th></th></tr></thead>
          <tbody>
            {filtered.length===0?<tr><td colSpan={7} style={{textAlign:"center",color:C.muted,padding:"2rem"}}>Nenhum cliente.</td></tr>:filtered.map(c=>(
              <tr key={c.id}>
                <td style={{fontWeight:500}}>{c.nome}</td>
                <td className="muted">{c.nicho}</td>
                <td className="mono" style={{fontSize:".76rem"}}>{c.whatsapp}</td>
                <td><span className="tag">{c.origem}</span></td>
                <td><span className={`tag ${c.status==="Ativo"?"b-ativo":c.status==="Lead"?"b-lead":""}`}>{c.status}</span></td>
                <td className="muted" style={{fontSize:".76rem"}}>{fmtDate(c.created_at?.slice(0,10))}</td>
                <td><div style={{display:"flex",gap:".4rem"}}>
                  <button className="btn-gh" style={{padding:".3rem .55rem"}} onClick={()=>openEdit(c)}><Ic n="edit" s={13}/></button>
                  <button className="btn-d" onClick={()=>setConfirmDel(c)}><Ic n="trash" s={13}/></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal&&(
        <div className="mo" onClick={e=>e.target===e.currentTarget&&close()}>
          <div className="md">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem"}}>
              <h3 className="pf" style={{fontSize:"1.3rem"}}>{editing?"Editar cliente":"Novo cliente"}</h3>
              <button style={{background:"none",border:"none",color:C.muted}} onClick={close}><Ic n="x" s={18}/></button>
            </div>
            <div className="fg">
              <div className="fg2 ff"><label>Nome completo *</label><input value={form.nome} onChange={e=>F("nome",e.target.value)}/></div>
              <div className="fg2"><label>Nicho / Área</label><input value={form.nicho} onChange={e=>F("nicho",e.target.value)}/></div>
              <div className="fg2"><label>WhatsApp</label><input value={form.whatsapp} onChange={e=>F("whatsapp",e.target.value)}/></div>
              <div className="fg2"><label>E-mail</label><input value={form.email} onChange={e=>F("email",e.target.value)}/></div>
              <div className="fg2"><label>Instagram / LinkedIn</label><input value={form.social} onChange={e=>F("social",e.target.value)}/></div>
              <div className="fg2"><label>Como chegou</label>
                <select value={form.origem} onChange={e=>F("origem",e.target.value)}>
                  {["LinkedIn","Indicação","Cold email","Instagram","Outro"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Status</label>
                <select value={form.status} onChange={e=>F("status",e.target.value)}>
                  {["Ativo","Inativo","Lead"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2 ff"><label>Observações</label><textarea rows={3} value={form.obs} onChange={e=>F("obs",e.target.value)}/></div>
            </div>
            <div style={{display:"flex",gap:".75rem",justifyContent:"flex-end",marginTop:"1.5rem"}}>
              <button className="btn-gh" onClick={close}>Cancelar</button>
              <button className="btn-g" onClick={save} disabled={saving} style={{display:"flex",alignItems:"center",gap:".4rem"}}>{saving?<Spinner/>:"Salvar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── PROJETOS ─────────────────────────────────────────────────────
const Projetos = ({projetos,clientes,reload,toast}) => {
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState(null);
  const [search,setSearch]=useState("");
  const [confirmDel,setConfirmDel]=useState(null);
  const [saving,setSaving]=useState(false);
  const [updateText,setUpdateText]=useState("");
  const fileRef=useRef();

  const blank={cliente_id:clientes[0]?.id||"",tipo:"Landing Page",briefing:"",status:"Briefing",prioridade:"Média",fechamento:today(),previsao_entrega:"",entrega_real:"",forma_pagamento:"PIX",valor_total:"",status_pagamento:"Pendente",valor_recebido:"",contrato:"",updates:[]};
  const [form,setForm]=useState(blank);
  const F=(k,v)=>setForm(f=>({...f,[k]:v}));

  const openNew=()=>{setEditing(null);setForm({...blank,cliente_id:clientes[0]?.id||""});setUpdateText("");setModal(true)};
  const openEdit=p=>{setEditing(p);setForm({cliente_id:p.cliente_id,tipo:p.tipo,briefing:p.briefing||"",status:p.status,prioridade:p.prioridade,fechamento:p.fechamento||today(),previsao_entrega:p.previsao_entrega||"",entrega_real:p.entrega_real||"",forma_pagamento:p.forma_pagamento,valor_total:p.valor_total||"",status_pagamento:p.status_pagamento,valor_recebido:p.valor_recebido||"",contrato:p.contrato||"",updates:p.updates||[]});setUpdateText("");setModal(true)};
  const close=()=>{setModal(false);setEditing(null)};

  const addUpdate=()=>{
    if(!updateText.trim()) return;
    F("updates",[...(form.updates||[]),{id:Date.now(),texto:updateText,data:nowStr()}]);
    setUpdateText("");
  };

  const save=async()=>{
    if(!form.cliente_id||!form.tipo) return;
    setSaving(true);
    try{
      const payload={...form,valor_total:Number(form.valor_total)||0,valor_recebido:Number(form.valor_recebido)||0,updates:form.updates||[]};
      if(editing){ await db.update("projetos",editing.id,payload); toast("Projeto atualizado.","ok"); }
      else { await db.insert("projetos",payload); toast("Projeto criado.","ok"); }
      await reload(); close();
    }catch(e){ toast("Erro ao salvar projeto.","error"); }
    setSaving(false);
  };

  const del=async id=>{
    try{ await db.delete("projetos",id); toast("Projeto removido.","ok"); await reload(); }
    catch(e){ toast("Erro ao excluir.","error"); }
    setConfirmDel(null);
  };

  const handleFile=e=>{ const f=e.target.files[0]; if(f) F("contrato",f.name); };

  const filtered=projetos.filter(p=>{
    const c=clientes.find(c=>c.id===p.cliente_id);
    return (c?.nome||"").toLowerCase().includes(search.toLowerCase())||p.tipo.toLowerCase().includes(search.toLowerCase());
  });

  const pc={Alta:"b-alta",Média:"b-media",Baixa:"b-baixa"};
  const pgc={Pago:"b-pago",Pendente:"b-pendente",Parcial:"b-parcial"};

  return (
    <div>
      {confirmDel&&<Confirm msg={`Excluir projeto de "${clientes.find(c=>c.id===confirmDel.cliente_id)?.nome}"?`} onYes={()=>del(confirmDel.id)} onNo={()=>setConfirmDel(null)}/>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem",flexWrap:"wrap",gap:"1rem"}}>
        <h2 className="pf" style={{fontSize:"1.6rem",fontWeight:700}}>Projetos</h2>
        <div style={{display:"flex",gap:".75rem",alignItems:"center"}}>
          <input style={{width:220}} placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <button className="btn-g" onClick={openNew} disabled={clientes.length===0} style={{display:"flex",alignItems:"center",gap:".4rem",whiteSpace:"nowrap"}}><Ic n="plus" s={13} c={C.ink}/>Novo</button>
        </div>
      </div>
      <div className="tw card" style={{padding:0}}>
        <table>
          <thead><tr><th>Cliente</th><th>Tipo</th><th>Status</th><th>Prio.</th><th>Entrega</th><th>Valor</th><th>Pgto.</th><th></th></tr></thead>
          <tbody>
            {filtered.length===0?<tr><td colSpan={8} style={{textAlign:"center",color:C.muted,padding:"2rem"}}>Nenhum projeto.</td></tr>:filtered.map(p=>{
              const c=clientes.find(c=>c.id===p.cliente_id);
              return <tr key={p.id}>
                <td style={{fontWeight:500}}>{c?.nome||"—"}</td>
                <td><span className="tag">{p.tipo}</span></td>
                <td><span className="tag">{p.status}</span></td>
                <td><span className={`tag ${pc[p.prioridade]||""}`}>{p.prioridade}</span></td>
                <td style={{fontSize:".78rem"}}>{fmtDate(p.previsao_entrega)}</td>
                <td className="mono" style={{fontSize:".78rem",color:C.gold}}>{fmtBRL(p.valor_total)}</td>
                <td><span className={`tag ${pgc[p.status_pagamento]||""}`}>{p.status_pagamento}</span></td>
                <td><div style={{display:"flex",gap:".4rem"}}>
                  <button className="btn-gh" style={{padding:".3rem .55rem"}} onClick={()=>openEdit(p)}><Ic n="edit" s={13}/></button>
                  <button className="btn-d" onClick={()=>setConfirmDel(p)}><Ic n="trash" s={13}/></button>
                </div></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>

      {modal&&(
        <div className="mo" onClick={e=>e.target===e.currentTarget&&close()}>
          <div className="md" style={{maxWidth:720}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem"}}>
              <h3 className="pf" style={{fontSize:"1.3rem"}}>{editing?"Editar projeto":"Novo projeto"}</h3>
              <button style={{background:"none",border:"none",color:C.muted}} onClick={close}><Ic n="x" s={18}/></button>
            </div>
            <div className="fg">
              <div className="fg2"><label>Cliente *</label>
                <select value={form.cliente_id} onChange={e=>F("cliente_id",e.target.value)}>
                  {clientes.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Tipo de serviço</label>
                <select value={form.tipo} onChange={e=>F("tipo",e.target.value)}>
                  {["Landing Page","Ebook","Gestão de Redes","Outro"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Status</label>
                <select value={form.status} onChange={e=>F("status",e.target.value)}>
                  {["Briefing","Em produção","Em revisão","Entregue","Cancelado"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Prioridade</label>
                <select value={form.prioridade} onChange={e=>F("prioridade",e.target.value)}>
                  {["Alta","Média","Baixa"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Fechamento do contrato</label><input type="date" value={form.fechamento} onChange={e=>F("fechamento",e.target.value)}/></div>
              <div className="fg2"><label>Previsão de entrega</label><input type="date" value={form.previsao_entrega} onChange={e=>F("previsao_entrega",e.target.value)}/></div>
              <div className="fg2"><label>Data real de entrega</label><input type="date" value={form.entrega_real} onChange={e=>F("entrega_real",e.target.value)}/></div>
              <div className="fg2"><label>Forma de pagamento</label>
                <select value={form.forma_pagamento} onChange={e=>F("forma_pagamento",e.target.value)}>
                  {["PIX","Cartão"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Valor total (R$)</label><input type="number" value={form.valor_total} onChange={e=>F("valor_total",e.target.value)}/></div>
              <div className="fg2"><label>Status do pagamento</label>
                <select value={form.status_pagamento} onChange={e=>F("status_pagamento",e.target.value)}>
                  {["Pendente","Parcial","Pago"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2"><label>Valor já recebido (R$)</label><input type="number" value={form.valor_recebido} onChange={e=>F("valor_recebido",e.target.value)}/></div>
              <div className="fg2">
                <label>Contrato (PDF)</label>
                <div style={{display:"flex",gap:".5rem",alignItems:"center"}}>
                  <input readOnly value={form.contrato||"Nenhum arquivo"} style={{flex:1}}/>
                  <button className="btn-gh" style={{padding:".55rem .7rem",whiteSpace:"nowrap"}} onClick={()=>fileRef.current.click()}><Ic n="attach" s={13}/></button>
                  <input type="file" accept=".pdf" ref={fileRef} style={{display:"none"}} onChange={handleFile}/>
                </div>
              </div>
              <div className="fg2 ff"><label>Briefing completo</label><textarea rows={4} value={form.briefing} onChange={e=>F("briefing",e.target.value)} placeholder="Objetivo, público-alvo, referências, tom de voz..."/></div>
            </div>

            <div className="divider"/>
            <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",marginBottom:".75rem"}}>Andamento / Updates</div>
            <div style={{maxHeight:200,overflowY:"auto",marginBottom:".5rem"}}>
              {(form.updates||[]).map(u=>(
                <div key={u.id} style={{background:C.ink3,padding:".55rem .8rem",marginBottom:".35rem",borderRadius:2,borderLeft:`2px solid ${C.muted2}`}}>
                  <div className="mono" style={{fontSize:".58rem",color:C.muted,marginBottom:".15rem"}}>{u.data}</div>
                  <p style={{fontSize:".82rem"}}>{u.texto}</p>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:".5rem"}}>
              <input value={updateText} onChange={e=>setUpdateText(e.target.value)} placeholder="Novo update..." onKeyDown={e=>e.key==="Enter"&&addUpdate()}/>
              <button className="btn-gh" onClick={addUpdate} style={{whiteSpace:"nowrap"}}>+ Add</button>
            </div>

            <div style={{display:"flex",gap:".75rem",justifyContent:"flex-end",marginTop:"1.5rem"}}>
              <button className="btn-gh" onClick={close}>Cancelar</button>
              <button className="btn-g" onClick={save} disabled={saving} style={{display:"flex",alignItems:"center",gap:".4rem"}}>{saving?<Spinner/>:"Salvar projeto"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── FINANCEIRO ───────────────────────────────────────────────────
const Financeiro = ({financeiro,projetos,clientes,reload,toast}) => {
  const [modal,setModal]=useState(false);
  const [mesFiltro,setMesFiltro]=useState(today().slice(0,7));
  const [tipoFiltro,setTipoFiltro]=useState("todos");
  const [confirmDel,setConfirmDel]=useState(null);
  const [saving,setSaving]=useState(false);
  const blank={tipo:"entrada",valor:"",descricao:"",projeto_id:"",data:today(),categoria:"Serviço",fixo:false};
  const [form,setForm]=useState(blank);
  const F=(k,v)=>setForm(f=>({...f,[k]:v}));

  const save=async()=>{
    if(!form.valor||!form.descricao) return;
    setSaving(true);
    try{
      await db.insert("financeiro",{...form,valor:Number(form.valor),projeto_id:form.projeto_id||null});
      toast("Lançamento salvo.","ok"); await reload(); setModal(false); setForm(blank);
    }catch(e){ toast("Erro ao salvar.","error"); }
    setSaving(false);
  };

  const del=async id=>{
    try{ await db.delete("financeiro",id); toast("Removido.","ok"); await reload(); }
    catch(e){ toast("Erro ao excluir.","error"); }
    setConfirmDel(null);
  };

  const filtered=financeiro.filter(f=>{
    const matchMes=f.data?.startsWith(mesFiltro);
    const matchTipo=tipoFiltro==="todos"||f.tipo===tipoFiltro;
    return matchMes&&matchTipo;
  }).sort((a,b)=>b.data?.localeCompare(a.data));

  const totalE=filtered.filter(f=>f.tipo==="entrada").reduce((s,f)=>s+Number(f.valor),0);
  const totalS=filtered.filter(f=>f.tipo==="saida").reduce((s,f)=>s+Number(f.valor),0);

  return (
    <div>
      {confirmDel&&<Confirm msg={`Excluir lançamento "${confirmDel.descricao}"?`} onYes={()=>del(confirmDel.id)} onNo={()=>setConfirmDel(null)}/>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem",flexWrap:"wrap",gap:"1rem"}}>
        <h2 className="pf" style={{fontSize:"1.6rem",fontWeight:700}}>Financeiro</h2>
        <button className="btn-g" onClick={()=>{setForm(blank);setModal(true)}} style={{display:"flex",alignItems:"center",gap:".4rem"}}><Ic n="plus" s={13} c={C.ink}/>Lançamento</button>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:"1rem",marginBottom:"1.5rem"}}>
        {[{l:"Entradas",v:totalE,c:"#70c080"},{l:"Saídas",v:totalS,c:"#e07070"},{l:"Saldo",v:totalE-totalS,c:C.gold}].map(s=>(
          <div key={s.l} className="card" style={{borderLeft:`2px solid ${s.c}`}}>
            <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",marginBottom:".4rem"}}>{s.l}</div>
            <div className="pf" style={{fontSize:"1.45rem",fontWeight:700,color:s.c}}>{fmtBRL(s.v)}</div>
          </div>
        ))}
      </div>

      <div style={{display:"flex",gap:".75rem",marginBottom:"1rem",flexWrap:"wrap",alignItems:"center"}}>
        <input type="month" value={mesFiltro} onChange={e=>setMesFiltro(e.target.value)} style={{width:180}}/>
        {["todos","entrada","saida"].map(t=>(
          <button key={t} className={tipoFiltro===t?"btn-g":"btn-gh"} onClick={()=>setTipoFiltro(t)} style={{padding:".45rem .9rem",fontSize:".68rem"}}>
            {t==="todos"?"Todos":t==="entrada"?"Entradas":"Saídas"}
          </button>
        ))}
      </div>

      <div className="tw card" style={{padding:0}}>
        <table>
          <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Fixo</th><th>Projeto</th><th>Tipo</th><th>Valor</th><th></th></tr></thead>
          <tbody>
            {filtered.length===0?<tr><td colSpan={8} style={{textAlign:"center",color:C.muted,padding:"2rem"}}>Nenhum lançamento neste período.</td></tr>:filtered.map(f=>{
              const p=projetos.find(p=>p.id===f.projeto_id);
              const c=p?clientes.find(c=>c.id===p.cliente_id):null;
              return <tr key={f.id}>
                <td className="mono" style={{fontSize:".76rem"}}>{fmtDate(f.data)}</td>
                <td style={{fontWeight:500}}>{f.descricao}</td>
                <td><span className="tag">{f.categoria}</span></td>
                <td>{f.fixo?<Ic n="check" s={13} c={C.gold}/>:<span className="muted">—</span>}</td>
                <td className="muted" style={{fontSize:".76rem"}}>{c?.nome||"—"}</td>
                <td><span className={`tag ${f.tipo==="entrada"?"b-pago":"b-pendente"}`}>{f.tipo==="entrada"?"Entrada":"Saída"}</span></td>
                <td className="mono" style={{fontSize:".83rem",color:f.tipo==="entrada"?"#70c080":"#e07070",fontWeight:600}}>
                  {f.tipo==="entrada"?"+":"-"}{fmtBRL(f.valor)}
                </td>
                <td><button className="btn-d" onClick={()=>setConfirmDel(f)}><Ic n="trash" s={13}/></button></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>

      {modal&&(
        <div className="mo" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="md" style={{maxWidth:480}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem"}}>
              <h3 className="pf" style={{fontSize:"1.3rem"}}>Novo lançamento</h3>
              <button style={{background:"none",border:"none",color:C.muted}} onClick={()=>setModal(false)}><Ic n="x" s={18}/></button>
            </div>
            <div className="fg">
              <div className="fg2"><label>Tipo</label>
                <select value={form.tipo} onChange={e=>F("tipo",e.target.value)}>
                  <option value="entrada">Entrada</option>
                  <option value="saida">Saída</option>
                </select>
              </div>
              <div className="fg2"><label>Valor (R$)</label><input type="number" value={form.valor} onChange={e=>F("valor",e.target.value)}/></div>
              <div className="fg2 ff"><label>Descrição *</label><input value={form.descricao} onChange={e=>F("descricao",e.target.value)}/></div>
              <div className="fg2"><label>Data</label><input type="date" value={form.data} onChange={e=>F("data",e.target.value)}/></div>
              <div className="fg2"><label>Categoria</label>
                <select value={form.categoria} onChange={e=>F("categoria",e.target.value)}>
                  {["Serviço","Ferramentas","Domínio/Hospedagem","Marketing","Outros"].map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="fg2 ff"><label>Projeto vinculado</label>
                <select value={form.projeto_id} onChange={e=>F("projeto_id",e.target.value)}>
                  <option value="">— nenhum —</option>
                  {projetos.map(p=>{const c=clientes.find(c=>c.id===p.cliente_id);return <option key={p.id} value={p.id}>{c?.nome} — {p.tipo}</option>;})}
                </select>
              </div>
              {form.tipo==="saida"&&(
                <div className="fg2">
                  <label>Gasto fixo?</label>
                  <label style={{display:"flex",alignItems:"center",gap:".5rem",cursor:"pointer",flexDirection:"row",textTransform:"none",fontSize:".82rem",marginTop:".4rem",letterSpacing:"normal"}}>
                    <input type="checkbox" checked={form.fixo} onChange={e=>F("fixo",e.target.checked)} style={{width:"auto"}}/>
                    Sim, é recorrente
                  </label>
                </div>
              )}
            </div>
            <div style={{display:"flex",gap:".75rem",justifyContent:"flex-end",marginTop:"1.5rem"}}>
              <button className="btn-gh" onClick={()=>setModal(false)}>Cancelar</button>
              <button className="btn-g" onClick={save} disabled={saving} style={{display:"flex",alignItems:"center",gap:".4rem"}}>{saving?<Spinner/>:"Salvar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── CONFIG ───────────────────────────────────────────────────────
const Config = ({users,reloadUsers,currentUser,setCurrentUser,toast}) => {
  const [form,setForm]=useState({username:currentUser.username,password:"",name:currentUser.name||""});
  const [newUser,setNewUser]=useState({username:"",password:"",name:"",role:"editor"});
  const [confirmDel,setConfirmDel]=useState(null);
  const [saving,setSaving]=useState(false);
  const F=(k,v)=>setForm(f=>({...f,[k]:v}));
  const FN=(k,v)=>setNewUser(f=>({...f,[k]:v}));

  const saveProfile=async()=>{
    setSaving(true);
    try{
      const payload={username:form.username,name:form.name,...(form.password?{password:form.password}:{})};
      await db.update("usuarios",currentUser.id,payload);
      setCurrentUser({...currentUser,...payload});
      toast("Perfil atualizado.","ok");
      await reloadUsers();
    }catch(e){ toast("Erro ao atualizar.","error"); }
    setSaving(false);
  };

  const addUser=async()=>{
    if(!newUser.username||!newUser.password) return;
    try{
      await db.insert("usuarios",newUser);
      toast("Usuário criado.","ok");
      setNewUser({username:"",password:"",name:"",role:"editor"});
      await reloadUsers();
    }catch(e){ toast("Erro ao criar usuário.","error"); }
  };

  const delUser=async id=>{
    try{ await db.delete("usuarios",id); toast("Usuário removido.","ok"); await reloadUsers(); }
    catch(e){ toast("Erro ao excluir.","error"); }
    setConfirmDel(null);
  };

  return (
    <div>
      {confirmDel&&<Confirm msg={`Excluir usuário "${confirmDel.username}"?`} onYes={()=>delUser(confirmDel.id)} onNo={()=>setConfirmDel(null)}/>}
      <h2 className="pf" style={{fontSize:"1.6rem",fontWeight:700,marginBottom:"1.75rem"}}>Configurações</h2>

      <div className="card" style={{marginBottom:"1.5rem",maxWidth:500}}>
        <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",marginBottom:"1rem"}}>Meu perfil</div>
        <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
          <div className="fg2"><label>Nome de exibição</label><input value={form.name} onChange={e=>F("name",e.target.value)}/></div>
          <div className="fg2"><label>Usuário</label><input value={form.username} onChange={e=>F("username",e.target.value)}/></div>
          <div className="fg2"><label>Nova senha (vazio = mantém atual)</label><input type="password" value={form.password} onChange={e=>F("password",e.target.value)}/></div>
        </div>
        <button className="btn-g" style={{marginTop:"1rem",display:"flex",alignItems:"center",gap:".4rem"}} onClick={saveProfile} disabled={saving}>{saving?<Spinner/>:"Salvar perfil"}</button>
      </div>

      <div className="card" style={{maxWidth:620}}>
        <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",marginBottom:"1rem"}}>Usuários do sistema</div>
        <table style={{marginBottom:"1.25rem"}}>
          <thead><tr><th>Nome</th><th>Usuário</th><th>Perfil</th><th></th></tr></thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.id}>
                <td>{u.name||"—"}</td>
                <td className="mono" style={{fontSize:".76rem"}}>{u.username}</td>
                <td><span className="tag">{u.role}</span></td>
                <td>{u.id!==currentUser.id&&<button className="btn-d" onClick={()=>setConfirmDel(u)}><Ic n="trash" s={13}/></button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="divider"/>
        <div className="mono muted" style={{fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",marginBottom:".75rem"}}>Adicionar usuário</div>
        <div className="fg">
          <div className="fg2"><label>Nome</label><input value={newUser.name} onChange={e=>FN("name",e.target.value)}/></div>
          <div className="fg2"><label>Usuário</label><input value={newUser.username} onChange={e=>FN("username",e.target.value)}/></div>
          <div className="fg2"><label>Senha</label><input type="password" value={newUser.password} onChange={e=>FN("password",e.target.value)}/></div>
          <div className="fg2"><label>Perfil</label>
            <select value={newUser.role} onChange={e=>FN("role",e.target.value)}>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
            </select>
          </div>
        </div>
        <button className="btn-g" style={{marginTop:"1rem"}} onClick={addUser}>Adicionar usuário</button>
      </div>
    </div>
  );
};

// ── APP ──────────────────────────────────────────────────────────
export default function App() {
  const [currentUser,setCurrentUser]=useState(null);
  const [active,setActive]=useState("dashboard");
  const [clientes,setClientes]=useState([]);
  const [projetos,setProjetos]=useState([]);
  const [financeiro,setFinanceiro]=useState([]);
  const [users,setUsers]=useState([]);
  const [loading,setLoading]=useState(false);
  const [toast,setToastState]=useState(null);

  const showToast=(msg,type="ok")=>{ setToastState({msg,type}); setTimeout(()=>setToastState(null),3000); };

  const loadAll=useCallback(async()=>{
    setLoading(true);
    try{
      const [c,p,f,u]=await Promise.all([
        db.get("clientes"),
        db.get("projetos"),
        db.get("financeiro","order=data.desc"),
        db.get("usuarios"),
      ]);
      setClientes(c||[]); setProjetos(p||[]); setFinanceiro(f||[]); setUsers(u||[]);
    }catch(e){ showToast("Erro ao carregar dados. Verifique o banco.","error"); }
    setLoading(false);
  },[]);

  const reloadUsers=async()=>{ const u=await db.get("usuarios"); setUsers(u||[]); };

  useEffect(()=>{ if(currentUser) loadAll(); },[currentUser,loadAll]);

  if(!currentUser) return <Login onLogin={u=>{setCurrentUser(u);}} />;

  const pages={
    dashboard:<Dashboard clientes={clientes} projetos={projetos} financeiro={financeiro}/>,
    clientes:<Clientes clientes={clientes} reload={loadAll} toast={showToast}/>,
    projetos:<Projetos projetos={projetos} clientes={clientes} reload={loadAll} toast={showToast}/>,
    financeiro:<Financeiro financeiro={financeiro} projetos={projetos} clientes={clientes} reload={loadAll} toast={showToast}/>,
    config:<Config users={users} reloadUsers={reloadUsers} currentUser={currentUser} setCurrentUser={setCurrentUser} toast={showToast}/>,
  };

  return (
    <>
      <style>{G}</style>
      {toast&&<Toast msg={toast.msg} type={toast.type}/>}
      <div style={{display:"flex",minHeight:"100vh"}}>
        <Sidebar active={active} setActive={setActive} onLogout={()=>setCurrentUser(null)} user={currentUser}/>
        <main style={{flex:1,padding:"2rem 2.5rem",overflowY:"auto",position:"relative"}}>
          {loading?(
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"60vh",flexDirection:"column",gap:"1rem"}}>
              <Spinner/><span className="mono muted" style={{fontSize:".65rem",letterSpacing:".1em"}}>CARREGANDO DO SUPABASE...</span>
            </div>
          ):pages[active]}
        </main>
      </div>
    </>
  );
}
