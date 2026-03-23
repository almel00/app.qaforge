import { useState } from "react";
import {
  LayoutDashboard, FlaskConical, Activity, BarChart3, Plus, ChevronRight,
  CheckCircle2, XCircle, Clock, ShieldAlert, Circle, Search, Trash2,
  ChevronLeft, Users, AlertTriangle, ArrowRight, ClipboardList,
  Settings, Bell, Target, ListChecks, Layers, Globe, ChevronDown,
  FolderKanban, X, PlayCircle, TrendingUp, CalendarDays, Timer,
  ChevronUp, Zap, User, UserPlus, Sparkles
} from "lucide-react";

const V = {
  50:"#f4f4fe",100:"#edeafd",200:"#dcd8fc",300:"#c2b9f9",
  400:"#a391f4",500:"#8564ee",600:"#7444e4",700:"#6431d0",
  800:"#5429ae",900:"#46238f",950:"#2a1461"
};

const SC = {
  "Passed":      { color:"#16a34a", bg:"#f0fdf4", border:"#bbf7d0", icon:CheckCircle2, label:"Passed" },
  "Failed":      { color:"#dc2626", bg:"#fef2f2", border:"#fecaca", icon:XCircle,      label:"Failed" },
  "In Progress": { color:"#d97706", bg:"#fffbeb", border:"#fde68a", icon:Clock,        label:"In Progress" },
  "Blocked":     { color:V[700],    bg:V[50],     border:V[200],    icon:ShieldAlert,  label:"Blocked" },
  "Not Run":     { color:"#6b7280", bg:"#f9fafb", border:"#e5e7eb", icon:Circle,       label:"Not Run" }
};

const PC = {
  "High":   { color:"#dc2626", bg:"#fef2f2", border:"#fecaca" },
  "Medium": { color:"#d97706", bg:"#fffbeb", border:"#fde68a" },
  "Low":    { color:"#6b7280", bg:"#f9fafb", border:"#e5e7eb" }
};

const TEAM = ["Mia","Leo","Sam","Alex"];

const PROJ_COLORS = [
  { bg:"linear-gradient(135deg,#7444e4,#5429ae)", dot:"#7444e4" },
  { bg:"linear-gradient(135deg,#0891b2,#0e7490)", dot:"#0891b2" },
  { bg:"linear-gradient(135deg,#16a34a,#15803d)", dot:"#16a34a" },
  { bg:"linear-gradient(135deg,#d97706,#b45309)", dot:"#d97706" },
  { bg:"linear-gradient(135deg,#dc2626,#b91c1c)", dot:"#dc2626" },
  { bg:"linear-gradient(135deg,#7c3aed,#6d28d9)", dot:"#7c3aed" }
];

const INIT_PROJECTS = [
  { id:"p1", name:"Marketing Website", url:"marketing.acme.com", colorIdx:0, suites:[
    { id:"s1", name:"Authentication", tag:"Core", cases:[
      { id:"tc1", title:"Valid login with email/password", priority:"High", status:"Passed", assignee:"Mia", steps:[
        { id:"st1", action:"Navigate to /login", expected:"Login page renders", status:"Passed" },
        { id:"st2", action:"Enter valid credentials", expected:"Fields accept input", status:"Passed" },
        { id:"st3", action:"Click Sign In", expected:"Redirect to /dashboard", status:"Passed" }
      ]},
      { id:"tc2", title:"Invalid password shows error", priority:"High", status:"Passed", assignee:"Mia", steps:[] },
      { id:"tc3", title:"Forgot password flow", priority:"Medium", status:"Failed", assignee:"Leo", steps:[
        { id:"st4", action:"Click Forgot Password", expected:"Email form appears", status:"Passed" },
        { id:"st5", action:"Submit email", expected:"Reset link sent", status:"Failed" }
      ]},
      { id:"tc4", title:"OAuth Google sign-in", priority:"Medium", status:"In Progress", assignee:"Sam", steps:[] },
      { id:"tc5", title:"Session timeout 30min", priority:"Low", status:"Blocked", assignee:"Leo", steps:[] }
    ]},
    { id:"s2", name:"Checkout Flow", tag:"Revenue", cases:[
      { id:"tc6", title:"Add item to cart", priority:"High", status:"Passed", assignee:"Sam", steps:[] },
      { id:"tc7", title:"Apply discount code", priority:"High", status:"Failed", assignee:"Mia", steps:[] },
      { id:"tc8", title:"Payment with Stripe", priority:"High", status:"In Progress", assignee:"Alex", steps:[] },
      { id:"tc9", title:"Order confirmation email", priority:"Medium", status:"Not Run", assignee:"Alex", steps:[] }
    ]}
  ]},
  { id:"p2", name:"Customer Portal", url:"portal.acme.com", colorIdx:1, suites:[
    { id:"s5", name:"User Profile", tag:"UX", cases:[
      { id:"tc10", title:"Update profile photo", priority:"Low", status:"Passed", assignee:"Alex", steps:[] },
      { id:"tc11", title:"Change email address", priority:"Medium", status:"Passed", assignee:"Mia", steps:[] },
      { id:"tc12", title:"Delete account flow", priority:"High", status:"Passed", assignee:"Leo", steps:[] }
    ]},
    { id:"s6", name:"Notifications", tag:"Feature", cases:[
      { id:"tc16", title:"Email notification on order", priority:"High", status:"Passed", assignee:"Sam", steps:[] },
      { id:"tc17", title:"Push notification opt-in", priority:"Medium", status:"In Progress", assignee:"Sam", steps:[] },
      { id:"tc18", title:"Digest email weekly", priority:"Low", status:"Not Run", assignee:"Leo", steps:[] },
      { id:"tc19", title:"Notification preferences save", priority:"Medium", status:"Failed", assignee:"Mia", steps:[] },
      { id:"tc20", title:"Unsubscribe from all emails", priority:"High", status:"Not Run", assignee:"Alex", steps:[] }
    ]}
  ]},
  { id:"p3", name:"Mobile App", url:"iOS + Android", colorIdx:2, suites:[
    { id:"s7", name:"Search & Filter", tag:"Feature", cases:[
      { id:"tc13", title:"Full-text search returns results", priority:"High", status:"Failed", assignee:"Sam", steps:[] },
      { id:"tc14", title:"Filter by category", priority:"Medium", status:"Not Run", assignee:"Sam", steps:[] },
      { id:"tc15", title:"Sort by date and price", priority:"Medium", status:"Not Run", assignee:"Alex", steps:[] }
    ]},
    { id:"s8", name:"Onboarding", tag:"Core", cases:[
      { id:"tc21", title:"Welcome screens render", priority:"High", status:"Passed", assignee:"Mia", steps:[] },
      { id:"tc22", title:"Account creation mobile", priority:"High", status:"Passed", assignee:"Leo", steps:[] },
      { id:"tc23", title:"Biometric login setup", priority:"Medium", status:"In Progress", assignee:"Sam", steps:[] }
    ]}
  ]}
];

const INIT_RUNS = [
  { id:"r1", name:"Daily Regression – Mar 11", projectId:"p1", runBy:"Mia", date:"2026-03-11", time:"09:14 AM", environment:"Production", notes:"Morning run before deploy.", results:{"tc1":"Passed","tc2":"Passed","tc3":"Failed","tc4":"In Progress","tc5":"Blocked","tc6":"Passed","tc7":"Failed","tc8":"In Progress","tc9":"Not Run"} },
  { id:"r2", name:"Daily Regression – Mar 10", projectId:"p1", runBy:"Leo", date:"2026-03-10", time:"10:02 AM", environment:"Staging", notes:"Checkout had 2 failures.", results:{"tc1":"Passed","tc2":"Passed","tc3":"Passed","tc4":"Not Run","tc5":"Blocked","tc6":"Passed","tc7":"Failed","tc8":"Not Run","tc9":"Not Run"} },
  { id:"r3", name:"Weekly Full – Mar 09", projectId:"p1", runBy:"Sam", date:"2026-03-09", time:"03:30 PM", environment:"Staging", notes:"Full suite pass.", results:{"tc1":"Passed","tc2":"Passed","tc3":"Passed","tc4":"In Progress","tc5":"Not Run","tc6":"Passed","tc7":"Passed","tc8":"In Progress","tc9":"Passed"} },
  { id:"r4", name:"Daily Regression – Mar 11", projectId:"p2", runBy:"Alex", date:"2026-03-11", time:"08:45 AM", environment:"Production", notes:"Push notification issue flagged.", results:{"tc10":"Passed","tc11":"Passed","tc12":"Passed","tc16":"Passed","tc17":"In Progress","tc18":"Not Run","tc19":"Failed","tc20":"Not Run"} }
];

const uid = () => Math.random().toString(36).slice(2,9);

function suiteProgress(cases) {
  if (!cases.length) return 0;
  return Math.round(cases.filter(c => c.status === "Passed").length / cases.length * 100);
}

function calcStats(suites) {
  const all = suites.flatMap(s => s.cases);
  const counts = { "Passed":0, "Failed":0, "In Progress":0, "Blocked":0, "Not Run":0 };
  all.forEach(c => { counts[c.status] = (counts[c.status]||0) + 1; });
  const total = all.length;
  return { total, counts, passRate: total ? Math.round(counts["Passed"]/total*100) : 0 };
}

function runStats(run) {
  const vals = Object.values(run.results);
  const total = vals.length;
  const passed = vals.filter(v => v === "Passed").length;
  const failed = vals.filter(v => v === "Failed").length;
  const blocked = vals.filter(v => v === "Blocked").length;
  return { total, passed, failed, blocked, passRate: total ? Math.round(passed/total*100) : 0 };
}

function avatarBg(name) {
  const h = { M:262, L:200, S:330, A:160, Y:280 };
  return "hsl(" + (h[name[0]]||240) + ",60%,55%)";
}

// ── Tiny shared components ────────────────────────────────────────────────────

function SBadge({ status, md }) {
  const c = SC[status] || SC["Not Run"];
  const I = c.icon;
  const p = md ? "5px 14px" : "3px 10px";
  const f = md ? 12 : 11;
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:p,borderRadius:99,background:c.bg,color:c.color,fontSize:f,fontWeight:600,border:"1px solid "+c.border,whiteSpace:"nowrap"}}>
      <I size={f} strokeWidth={2.2}/>{c.label}
    </span>
  );
}

function PBadge({ priority }) {
  const c = PC[priority] || PC["Low"];
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:99,background:c.bg,color:c.color,border:"1px solid "+c.border,fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>
      <Target size={10} strokeWidth={2.5}/>{priority}
    </span>
  );
}

function Bar({ value, h=6 }) {
  const color = value>=70 ? "#16a34a" : value>=40 ? "#d97706" : "#dc2626";
  const track = value>=70 ? "#dcfce7" : value>=40 ? "#fef9c3" : "#fee2e2";
  return (
    <div style={{width:"100%",height:h,background:track,borderRadius:99,overflow:"hidden"}}>
      <div style={{height:"100%",width:value+"%",borderRadius:99,background:color,transition:"width .5s ease"}}/>
    </div>
  );
}

function Av({ name, size=28, solo }) {
  const bg = solo ? "linear-gradient(135deg,"+V[500]+","+V[700]+")" : avatarBg(name);
  return (
    <div title={solo?"You":name} style={{width:size,height:size,borderRadius:"50%",background:bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,fontWeight:700,color:"#fff",flexShrink:0,border:"2px solid #fff",boxShadow:"0 1px 4px rgba(0,0,0,.12)"}}>
      {solo ? <User size={size*.44} strokeWidth={2.5}/> : name[0]}
    </div>
  );
}

function ProjIcon({ ci, size=28 }) {
  const c = PROJ_COLORS[ci % PROJ_COLORS.length];
  return (
    <div style={{width:size,height:size,borderRadius:size<=24?6:8,background:c.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:"0 2px 8px "+c.dot+"44"}}>
      <FolderKanban size={size*.5} color="#fff" strokeWidth={2}/>
    </div>
  );
}

function Btn({ children, onClick, variant="primary", icon:I, small }) {
  const styles = {
    primary: { background:"linear-gradient(135deg,"+V[600]+","+V[700]+")", color:"#fff", border:"none" },
    ghost:   { background:"transparent", color:"#6b7280", border:"1.5px solid #e5e7eb" },
    light:   { background:V[50], color:V[700], border:"1.5px solid "+V[200] },
    danger:  { background:"#fef2f2", color:"#dc2626", border:"1.5px solid #fecaca" }
  };
  const s = styles[variant] || styles.primary;
  return (
    <button onClick={onClick} style={{display:"inline-flex",alignItems:"center",gap:7,padding:small?"7px 14px":"10px 18px",borderRadius:10,border:s.border,background:s.background,color:s.color,fontSize:small?12:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .15s",whiteSpace:"nowrap"}}
      onMouseEnter={e=>{e.currentTarget.style.opacity=".85";e.currentTarget.style.transform="translateY(-1px)";}}
      onMouseLeave={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.transform="none";}}>
      {I && <I size={14} strokeWidth={2.2}/>}{children}
    </button>
  );
}

function Modal({ title, onClose, children, icon:I }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(42,20,97,.22)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}
      onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={{background:"#fff",borderRadius:20,width:"min(560px,95vw)",maxHeight:"90vh",overflow:"auto",padding:32,boxShadow:"0 32px 80px rgba(42,20,97,.18)",animation:"slideUp .22s cubic-bezier(.34,1.56,.64,1)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            {I && <div style={{width:36,height:36,borderRadius:10,background:V[100],display:"flex",alignItems:"center",justifyContent:"center"}}><I size={17} color={V[600]}/></div>}
            <span style={{fontFamily:"'Outfit',sans-serif",fontSize:18,fontWeight:700,color:V[950]}}>{title}</span>
          </div>
          <button onClick={onClose} style={{background:"#f3f4f6",border:"none",color:"#6b7280",cursor:"pointer",width:30,height:30,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}><X size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{marginBottom:16}}>
      <label style={{display:"block",fontSize:12,color:"#374151",marginBottom:6,fontWeight:600}}>{label}</label>
      {children}
    </div>
  );
}

function TInput({ value, onChange, placeholder }) {
  return (
    <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{width:"100%",boxSizing:"border-box",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,outline:"none",fontFamily:"inherit"}}
      onFocus={e=>{e.target.style.borderColor=V[500];e.target.style.boxShadow="0 0 0 3px "+V[100];}}
      onBlur={e=>{e.target.style.borderColor="#e5e7eb";e.target.style.boxShadow="none";}}/>
  );
}

function SInput({ value, onChange, options }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,outline:"none",fontFamily:"inherit",cursor:"pointer"}}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function Donut({ counts, total, passRate }) {
  const sz=148, cx=74, cy=74, r=54, sw=16, circ=2*Math.PI*r;
  const keys = ["Passed","Failed","In Progress","Blocked","Not Run"];
  let off = 0;
  const segs = keys.map(k => {
    const dash = total ? counts[k]/total*circ : 0;
    const seg = { k, dash, off };
    off += dash;
    return seg;
  });
  return (
    <div style={{position:"relative",width:sz,height:sz,flexShrink:0}}>
      <svg width={sz} height={sz} style={{transform:"rotate(-90deg)"}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={V[100]} strokeWidth={sw}/>
        {segs.map(seg => (
          <circle key={seg.k} cx={cx} cy={cy} r={r} fill="none"
            stroke={SC[seg.k].color} strokeWidth={sw} strokeLinecap="round"
            strokeDasharray={(Math.max(seg.dash-2,0))+" "+circ}
            strokeDashoffset={-seg.off}/>
        ))}
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <div style={{fontSize:26,fontWeight:800,color:V[700],fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{passRate}%</div>
        <div style={{fontSize:10,color:"#9ca3af",marginTop:3,fontWeight:500,letterSpacing:".05em",textTransform:"uppercase"}}>Pass Rate</div>
      </div>
    </div>
  );
}

// ── Solo Banner ───────────────────────────────────────────────────────────────
function SoloBanner({ onInvite }) {
  return (
    <div style={{background:"linear-gradient(135deg,#fffbeb,#fef3c7)",border:"1.5px solid #fde68a",borderRadius:14,padding:"13px 18px",marginBottom:20,display:"flex",alignItems:"center",gap:14}}>
      <div style={{width:34,height:34,borderRadius:9,background:"linear-gradient(135deg,#f59e0b,#d97706)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <User size={16} color="#fff" strokeWidth={2.2}/>
      </div>
      <div style={{flex:1}}>
        <div style={{fontSize:13,fontWeight:700,color:"#92400e",marginBottom:2}}>Solo QA Mode</div>
        <div style={{fontSize:12,color:"#b45309"}}>Assignees and team features are hidden. Invite teammates to unlock them.</div>
      </div>
      <button onClick={onInvite} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 14px",borderRadius:9,border:"none",background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}>
        <UserPlus size={13}/> Invite Teammate
      </button>
    </div>
  );
}

// ── Upgrade CTA ───────────────────────────────────────────────────────────────
function UpgradeCTA({ onInvite }) {
  return (
    <div style={{background:"linear-gradient(135deg,"+V[50]+","+V[100]+")",border:"1.5px dashed "+V[300],borderRadius:14,padding:"28px 24px",textAlign:"center",marginTop:16}}>
      <div style={{width:44,height:44,borderRadius:12,background:V[100],border:"1.5px solid "+V[200],display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}>
        <Users size={20} color={V[600]} strokeWidth={1.8}/>
      </div>
      <div style={{fontSize:15,fontWeight:700,color:V[900],marginBottom:6}}>By Assignee Analytics</div>
      <div style={{fontSize:13,color:V[500],marginBottom:18}}>Add teammates to see per-person pass rates and workload breakdown.</div>
      <button onClick={onInvite} style={{display:"inline-flex",alignItems:"center",gap:7,padding:"9px 20px",borderRadius:10,border:"none",background:"linear-gradient(135deg,"+V[600]+","+V[700]+")",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
        <UserPlus size={14}/> Invite Your First Teammate
      </button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function QAApp() {
  const [solo, setSolo] = useState(false);
  const [projects, setProjects] = useState(INIT_PROJECTS);
  const [runs, setRuns] = useState(INIT_RUNS);
  const [activeRunId, setActiveRunId] = useState(null);
  const [showLogRun, setShowLogRun] = useState(false);
  const [newRun, setNewRun] = useState({name:"",env:"Production",runBy:"Mia",notes:"",results:{}});
  const [activeProjId, setActiveProjId] = useState("p1");
  const [view, setView] = useState("dashboard");
  const [activeSuiteId, setActiveSuiteId] = useState(null);
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [projDropOpen, setProjDropOpen] = useState(false);
  const [showAddProj, setShowAddProj] = useState(false);
  const [showAddSuite, setShowAddSuite] = useState(false);
  const [showAddCase, setShowAddCase] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [newProj, setNewProj] = useState({name:"",url:"",desc:"",ci:0});
  const [newSuite, setNewSuite] = useState({name:"",tag:""});
  const [newCase, setNewCase] = useState({title:"",priority:"Medium",assignee:"Mia",status:"Not Run"});
  const [invEmail, setInvEmail] = useState("");
  const [invRole, setInvRole] = useState("member");
  const [invSent, setInvSent] = useState(false);
  const [toast, setToast] = useState(null);

  const activeProj = activeProjId ? projects.find(p => p.id === activeProjId) : null;
  const suites = activeProj ? activeProj.suites : [];
  const activeSuite = activeSuiteId ? suites.find(s => s.id === activeSuiteId) : null;
  const activeCase = activeSuite && activeCaseId ? activeSuite.cases.find(c => c.id === activeCaseId) : null;
  const stats = activeProj ? calcStats(activeProj.suites) : calcStats(projects.flatMap(p => p.suites));

  function toast_(msg) { setToast(msg); setTimeout(() => setToast(null), 3000); }

  function switchProj(id) {
    setActiveProjId(id); setProjDropOpen(false);
    setView("dashboard"); setActiveSuiteId(null); setActiveCaseId(null);
  }

  function addProj() {
    if (!newProj.name.trim()) return;
    const p = { id:uid(), name:newProj.name, url:newProj.url, colorIdx:newProj.ci, suites:[] };
    setProjects(prev => [...prev, p]);
    switchProj(p.id);
    setNewProj({name:"",url:"",desc:"",ci:0});
    setShowAddProj(false);
    toast_("Project created");
  }

  function addSuite() {
    if (!newSuite.name.trim() || !activeProj) return;
    const s = { id:uid(), name:newSuite.name, tag:newSuite.tag||"General", cases:[] };
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {...p, suites:[...p.suites, s]}));
    setNewSuite({name:"",tag:""}); setShowAddSuite(false);
    toast_("Suite created");
  }

  function addCase() {
    if (!newCase.title.trim() || !activeSuite) return;
    const c = { id:uid(), title:newCase.title, priority:newCase.priority, status:newCase.status, assignee:solo?"You":newCase.assignee, steps:[] };
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {...s, cases:[...s.cases, c]})
    }));
    setActiveCaseId(c.id);
    setNewCase({title:"",priority:"Medium",assignee:"Mia",status:"Not Run"});
    setShowAddCase(false);
    toast_("Test case added");
  }

  function updateStatus(suiteId, caseId, status) {
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==suiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==caseId ? c : {...c, status})
      })
    }));
  }

  function addStep() {
    if (!activeSuite || !activeCase) return;
    const st = { id:uid(), action:"", expected:"", status:"Not Run" };
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {...c, steps:[...c.steps, st]})
      })
    }));
  }

  function updateStep(stepId, field, val) {
    if (!activeSuite || !activeCase) return;
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {
          ...c, steps: c.steps.map(st => st.id!==stepId ? st : {...st, [field]:val})
        })
      })
    }));
  }

  function deleteStep(stepId) {
    if (!activeSuite || !activeCase) return;
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {
          ...c, steps: c.steps.filter(st => st.id!==stepId)
        })
      })
    }));
  }

  function addRun() {
    if (!newRun.name.trim() || !activeProjId) return;
    const now = new Date();
    const r = {
      id: uid(), name: newRun.name, projectId: activeProjId,
      runBy: solo ? "You" : newRun.runBy,
      date: now.toISOString().slice(0,10),
      time: now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),
      environment: newRun.env, notes: newRun.notes, results: {...newRun.results}
    };
    setRuns(prev => [r, ...prev]);
    setActiveRunId(r.id);
    setNewRun({name:"",env:"Production",runBy:"Mia",notes:"",results:{}});
    setShowLogRun(false);
    toast_("Run logged");
  }

  const NAV = [
    {id:"dashboard", icon:LayoutDashboard, label:"Dashboard"},
    {id:"suites",    icon:FlaskConical,    label:"Test Suites"},
    {id:"runs",      icon:PlayCircle,      label:"Regression Runs"},
    {id:"activity",  icon:Activity,        label:"Activity"},
    {id:"analytics", icon:BarChart3,       label:"Analytics"}
  ];

  const projRuns = activeProj ? runs.filter(r => r.projectId === activeProjId) : runs;

  // ── VIEWS ─────────────────────────────────────────────────────────────────

  function renderDashboard() {
    if (!activeProj) {
      const gs = calcStats(projects.flatMap(p => p.suites));
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          {solo && <SoloBanner onInvite={()=>setShowInvite(true)}/>}
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],marginBottom:6}}>All Projects</h1>
          <p style={{color:"#9ca3af",fontSize:14,marginBottom:24}}>{projects.length} projects · {gs.total} test cases</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:24}}>
            {Object.entries(SC).map(([st,c]) => {
              const I = c.icon; const n = gs.counts[st];
              return (
                <div key={st} style={{background:"#fff",borderRadius:14,padding:"18px 20px",border:"1px solid "+V[100],position:"relative",overflow:"hidden"}}>
                  <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:c.color,borderRadius:"14px 14px 0 0"}}/>
                  <div style={{width:34,height:34,borderRadius:9,background:c.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,border:"1px solid "+c.border}}><I size={16} color={c.color}/></div>
                  <div style={{fontSize:26,fontWeight:800,color:c.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{n}</div>
                  <div style={{fontSize:12,color:"#374151",marginTop:4,fontWeight:500}}>{c.label}</div>
                </div>
              );
            })}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16}}>
            {projects.map(proj => {
              const ps = calcStats(proj.suites);
              const col = PROJ_COLORS[proj.colorIdx % PROJ_COLORS.length];
              return (
                <div key={proj.id} onClick={()=>switchProj(proj.id)}
                  style={{background:"#fff",border:"1.5px solid "+V[100],borderRadius:16,padding:24,cursor:"pointer",transition:"all .2s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(100,49,208,.12)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:42,height:42,borderRadius:11,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center"}}><FolderKanban size={21} color="#fff"/></div>
                      <div>
                        <div style={{fontFamily:"'Outfit',sans-serif",fontSize:15,fontWeight:700,color:V[950]}}>{proj.name}</div>
                        <div style={{fontSize:11,color:"#9ca3af",display:"flex",alignItems:"center",gap:4,marginTop:2}}><Globe size={10}/>{proj.url}</div>
                      </div>
                    </div>
                    <div style={{fontSize:24,fontWeight:800,fontFamily:"'Outfit',sans-serif",color:ps.passRate>=70?"#16a34a":ps.passRate>=40?"#d97706":"#dc2626"}}>{ps.passRate}%</div>
                  </div>
                  <Bar value={ps.passRate}/>
                  <div style={{display:"flex",gap:12,marginTop:12,fontSize:11}}>
                    <span style={{color:"#16a34a",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><CheckCircle2 size={11}/>{ps.counts["Passed"]}</span>
                    {ps.counts["Failed"]>0 && <span style={{color:"#dc2626",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><XCircle size={11}/>{ps.counts["Failed"]}</span>}
                    <span style={{color:"#d1d5db",marginLeft:"auto"}}>{ps.total} cases</span>
                  </div>
                </div>
              );
            })}
            <div onClick={()=>setShowAddProj(true)}
              style={{background:"transparent",border:"2px dashed "+V[200],borderRadius:16,padding:24,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:10,color:V[400],minHeight:130,transition:"all .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=V[400];e.currentTarget.style.color=V[600];e.currentTarget.style.background=V[50];}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=V[200];e.currentTarget.style.color=V[400];e.currentTarget.style.background="transparent";}}>
              <Plus size={20} strokeWidth={2}/><span style={{fontSize:13,fontWeight:600}}>New Project</span>
            </div>
          </div>
        </div>
      );
    }

    const col = PROJ_COLORS[activeProj.colorIdx % PROJ_COLORS.length];
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        {solo && <SoloBanner onInvite={()=>setShowInvite(true)}/>}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:26}}>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <div style={{width:52,height:52,borderRadius:14,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 16px "+col.dot+"44"}}><FolderKanban size={26} color="#fff" strokeWidth={1.8}/></div>
            <div>
              <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950]}}>{activeProj.name}</h1>
              <div style={{fontSize:12,color:"#9ca3af",marginTop:4,display:"flex",gap:10}}>
                <span style={{display:"flex",alignItems:"center",gap:4}}><Globe size={12}/>{activeProj.url}</span>
                <span>· {suites.length} suites · {stats.total} cases</span>
              </div>
            </div>
          </div>
          <Btn onClick={()=>setShowAddSuite(true)} icon={Plus} small>New Suite</Btn>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:22}}>
          {Object.entries(SC).map(([st,c]) => {
            const I = c.icon; const n = stats.counts[st]; const pct = stats.total ? Math.round(n/stats.total*100) : 0;
            return (
              <div key={st} style={{background:"#fff",borderRadius:14,padding:"18px 20px",border:"1px solid "+V[100],position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:c.color,borderRadius:"14px 14px 0 0"}}/>
                <div style={{width:34,height:34,borderRadius:9,background:c.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10,border:"1px solid "+c.border}}><I size={16} color={c.color}/></div>
                <div style={{fontSize:26,fontWeight:800,color:c.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{n}</div>
                <div style={{fontSize:12,color:"#374151",marginTop:4,fontWeight:500}}>{c.label}</div>
                <div style={{fontSize:10,color:"#9ca3af",marginTop:2}}>{pct}%</div>
              </div>
            );
          })}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:20,marginBottom:20}}>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
            <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:18}}>Overview</div>
            <div style={{display:"flex",alignItems:"center",gap:20}}>
              <Donut counts={stats.counts} total={stats.total} passRate={stats.passRate}/>
              <div style={{flex:1}}>
                {Object.entries(SC).map(([st,c]) => {
                  const I = c.icon; const n = stats.counts[st]; const pct = stats.total ? Math.round(n/stats.total*100) : 0;
                  return (
                    <div key={st} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,padding:"5px 8px",borderRadius:8,background:c.bg}}>
                      <I size={12} color={c.color}/><span style={{fontSize:12,color:"#374151",flex:1}}>{st}</span>
                      <span style={{fontSize:12,fontWeight:700,color:c.color}}>{n}</span><span style={{fontSize:10,color:"#9ca3af"}}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <div style={{fontSize:14,fontWeight:700,color:V[900]}}>Suite Progress</div>
              <button onClick={()=>{setView("suites");setActiveSuiteId(null);}} style={{display:"flex",alignItems:"center",gap:4,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>View all <ArrowRight size={12}/></button>
            </div>
            {suites.map(s => {
              const passed = s.cases.filter(c => c.status==="Passed").length;
              const prog = suiteProgress(s.cases);
              return (
                <div key={s.id} style={{marginBottom:14,paddingBottom:14,borderBottom:"1px solid "+V[50]}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:13,color:V[900],fontWeight:600}}>{s.name}</span>
                      <span style={{fontSize:10,background:V[50],color:V[600],padding:"2px 8px",borderRadius:99,fontWeight:600,border:"1px solid "+V[200]}}>{s.tag}</span>
                    </div>
                    <span style={{fontSize:11,color:"#16a34a",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><CheckCircle2 size={10}/>{passed}</span>
                  </div>
                  <Bar value={prog} h={7}/>
                  <div style={{fontSize:10,color:"#9ca3af",marginTop:3}}>{prog}% · {s.cases.length} cases</div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <div style={{width:28,height:28,borderRadius:8,background:"#fef2f2",display:"flex",alignItems:"center",justifyContent:"center"}}><AlertTriangle size={14} color="#dc2626"/></div>
            <div style={{fontSize:14,fontWeight:700,color:V[900]}}>Needs Attention</div>
          </div>
          {suites.flatMap(s => s.cases.filter(c => c.status==="Failed"||c.status==="Blocked").map(c => ({...c,sn:s.name,si:s.id}))).length===0
            ? <div style={{textAlign:"center",padding:"24px 0",color:"#9ca3af"}}><CheckCircle2 size={28} color="#16a34a" strokeWidth={1.5} style={{margin:"0 auto 8px",display:"block"}}/><div style={{fontSize:13}}>No failures or blockers</div></div>
            : suites.flatMap(s => s.cases.filter(c => c.status==="Failed"||c.status==="Blocked").map(c => ({...c,sn:s.name,si:s.id}))).map(c => (
              <div key={c.id} onClick={()=>{setActiveSuiteId(c.si);setActiveCaseId(c.id);setView("suites");}}
                style={{display:"flex",alignItems:"center",gap:14,padding:"10px 14px",background:"#fafafa",borderRadius:10,cursor:"pointer",marginBottom:6,transition:"all .15s",border:"1.5px solid transparent"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[200];e.currentTarget.style.background=V[50];}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor="transparent";e.currentTarget.style.background="#fafafa";}}>
                <SBadge status={c.status}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,color:"#111827",fontWeight:500}}>{c.title}</div>
                  <div style={{fontSize:11,color:"#9ca3af",marginTop:2}}>{c.sn}</div>
                </div>
                <PBadge priority={c.priority}/>
                {!solo && <Av name={c.assignee} size={24}/>}
                <ChevronRight size={14} color="#d1d5db"/>
              </div>
            ))
          }
        </div>
      </div>
    );
  }

  function renderSuites() {
    if (!activeProj) return null;
    if (activeSuite && activeCase) {
      const cd = activeSuite.cases.find(c => c.id === activeCaseId);
      if (!cd) return null;
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
            <div>
              <button onClick={()=>setActiveCaseId(null)} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:8,padding:0}}><ChevronLeft size={14}/>Back to {activeSuite.name}</button>
              <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:800,color:V[950],maxWidth:600}}>{cd.title}</h1>
              <div style={{display:"flex",gap:10,alignItems:"center",marginTop:10}}>
                <SBadge status={cd.status} md/>
                <PBadge priority={cd.priority}/>
                {!solo && <span style={{fontSize:12,color:"#9ca3af",display:"flex",alignItems:"center",gap:5}}><Users size={12}/>{cd.assignee}</span>}
              </div>
            </div>
            <select value={cd.status} onChange={e=>updateStatus(activeSuiteId,cd.id,e.target.value)}
              style={{background:SC[cd.status].bg,border:"2px solid "+SC[cd.status].border,borderRadius:10,color:SC[cd.status].color,fontSize:12,padding:"8px 12px",cursor:"pointer",fontFamily:"inherit",fontWeight:600,outline:"none"}}>
              {Object.keys(SC).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontSize:14,fontWeight:700,color:V[900],display:"flex",alignItems:"center",gap:8}}><ListChecks size={15} color={V[600]}/> Test Steps</div>
              <Btn onClick={addStep} icon={Plus} small variant="light">Add Step</Btn>
            </div>
            {cd.steps.length===0 ? (
              <div style={{textAlign:"center",padding:"32px 0",color:"#9ca3af"}}>
                <ListChecks size={28} strokeWidth={1.5} style={{margin:"0 auto 10px",display:"block",color:V[200]}}/>
                <div style={{fontSize:13,fontWeight:500,marginBottom:4}}>No steps yet</div>
                <div style={{fontSize:12}}>Break this test into repeatable steps.</div>
              </div>
            ) : cd.steps.map((st,idx) => {
              const notLast = idx !== cd.steps.length-1;
              return (
              <div key={st.id} style={{display:"grid",gridTemplateColumns:"28px 1fr 1fr auto auto",gap:12,alignItems:"start",padding:"14px 0",borderBottom:notLast?"1px solid "+V[50]:"none"}}>
                <div style={{width:28,height:28,borderRadius:8,background:SC[st.status].bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:SC[st.status].color,fontWeight:700,border:"1px solid "+SC[st.status].border,marginTop:2}}>{idx+1}</div>
                <div>
                  <div style={{fontSize:10,color:V[400],fontWeight:700,letterSpacing:".05em",textTransform:"uppercase",marginBottom:5}}>Action</div>
                  <textarea value={st.action} onChange={e=>updateStep(st.id,"action",e.target.value)} placeholder="What does the tester do?"
                    style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:9,padding:"8px 11px",fontSize:12,color:"#374151",resize:"none",fontFamily:"inherit",minHeight:54,outline:"none",lineHeight:1.5}}
                    onFocus={e=>{e.target.style.borderColor=V[400];}} onBlur={e=>{e.target.style.borderColor="#e5e7eb";}}/>
                </div>
                <div>
                  <div style={{fontSize:10,color:V[400],fontWeight:700,letterSpacing:".05em",textTransform:"uppercase",marginBottom:5}}>Expected Result</div>
                  <textarea value={st.expected} onChange={e=>updateStep(st.id,"expected",e.target.value)} placeholder="What should happen?"
                    style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:9,padding:"8px 11px",fontSize:12,color:"#374151",resize:"none",fontFamily:"inherit",minHeight:54,outline:"none",lineHeight:1.5}}
                    onFocus={e=>{e.target.style.borderColor=V[400];}} onBlur={e=>{e.target.style.borderColor="#e5e7eb";}}/>
                </div>
                <select value={st.status} onChange={e=>updateStep(st.id,"status",e.target.value)}
                  style={{background:SC[st.status].bg,border:"1.5px solid "+SC[st.status].border,borderRadius:8,color:SC[st.status].color,fontSize:11,padding:"5px 7px",cursor:"pointer",fontFamily:"inherit",fontWeight:600,outline:"none",alignSelf:"start",marginTop:20}}>
                  {Object.keys(SC).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={()=>deleteStep(st.id)}
                  style={{background:"none",border:"none",color:"#d1d5db",cursor:"pointer",padding:4,borderRadius:6,marginTop:20}}
                  onMouseEnter={e=>e.currentTarget.style.color="#dc2626"}
                  onMouseLeave={e=>e.currentTarget.style.color="#d1d5db"}>
                  <Trash2 size={14}/>
                </button>
              </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (activeSuite) {
      const cases = activeSuite.cases.filter(c =>
        c.title.toLowerCase().includes(search.toLowerCase()) &&
        (filterStatus==="All" || c.status===filterStatus)
      );
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
            <div>
              <button onClick={()=>{setActiveSuiteId(null);setActiveCaseId(null);}} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:8,padding:0}}><ChevronLeft size={14}/>Back to Suites</button>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:24,fontWeight:800,color:V[950]}}>{activeSuite.name}</h1>
                <span style={{fontSize:10,background:V[50],color:V[700],padding:"4px 12px",borderRadius:99,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",border:"1px solid "+V[200]}}>{activeSuite.tag}</span>
              </div>
              <p style={{color:"#9ca3af",fontSize:13,marginTop:5}}>{activeSuite.cases.length} cases · {suiteProgress(activeSuite.cases)}% complete</p>
            </div>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {["All",...Object.keys(SC)].map(s => (
                  <button key={s} onClick={()=>setFilterStatus(s)}
                    style={{padding:"5px 11px",borderRadius:7,border:"1.5px solid "+(filterStatus===s ? (SC[s]?.border||V[300]) : "#e5e7eb"),background:filterStatus===s ? (SC[s]?.bg||V[50]) : "#fff",color:filterStatus===s ? (SC[s]?.color||V[700]) : "#9ca3af",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{s}</button>
                ))}
              </div>
              <Btn onClick={()=>setShowAddCase(true)} icon={Plus} small>Add Case</Btn>
            </div>
          </div>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:14,padding:"14px 20px",marginBottom:16}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
              {Object.entries(SC).map(([s,c]) => {
                const I = c.icon; const n = activeSuite.cases.filter(x => x.status===s).length;
                return <div key={s} style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:800,color:c.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{n}</div><div style={{fontSize:10,color:"#9ca3af",marginTop:3,display:"flex",alignItems:"center",gap:3,justifyContent:"center"}}><I size={9}/>{s}</div></div>;
              })}
            </div>
            <div style={{display:"flex",height:7,borderRadius:99,overflow:"hidden",gap:1.5}}>
              {Object.entries(SC).map(([s,c]) => {
                const n = activeSuite.cases.filter(x => x.status===s).length;
                const pct = activeSuite.cases.length ? n/activeSuite.cases.length*100 : 0;
                return pct>0 ? <div key={s} style={{width:pct+"%",background:c.color,borderRadius:2}}/> : null;
              })}
            </div>
          </div>
          <div style={{display:"grid",gap:8}}>
            {cases.map((c,idx) => (
              <div key={c.id} onClick={()=>setActiveCaseId(c.id)}
                style={{background:"#fff",border:"1.5px solid "+V[100],borderRadius:12,padding:"13px 18px",cursor:"pointer",display:"flex",alignItems:"center",gap:14,transition:"all .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.boxShadow="0 4px 16px rgba(100,49,208,.1)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.boxShadow="none";}}>
                <div style={{width:28,height:28,borderRadius:8,background:V[50],display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:V[500],fontWeight:700,flexShrink:0,border:"1px solid "+V[100]}}>{idx+1}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,color:"#111827",fontWeight:500,marginBottom:3}}>{c.title}</div>
                  <div style={{display:"flex",gap:10,alignItems:"center"}}>
                    {!solo && <span style={{fontSize:11,color:"#9ca3af",display:"flex",alignItems:"center",gap:4}}><Users size={10}/>{c.assignee}</span>}
                    {c.steps.length>0 && <span style={{fontSize:11,color:"#9ca3af",display:"flex",alignItems:"center",gap:4}}><ListChecks size={10}/>{c.steps.length} steps</span>}
                  </div>
                </div>
                <PBadge priority={c.priority}/>
                <SBadge status={c.status}/>
                <select value={c.status} onClick={e=>e.stopPropagation()} onChange={e=>{e.stopPropagation();updateStatus(activeSuiteId,c.id,e.target.value);}}
                  style={{background:"#f9fafb",border:"1.5px solid "+V[100],borderRadius:8,color:"#374151",fontSize:11,padding:"5px 8px",cursor:"pointer",fontFamily:"inherit",outline:"none"}}>
                  {Object.keys(SC).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronRight size={15} color="#d1d5db"/>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:26}}>
          <div>
            <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950]}}>Test Suites</h1>
            <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{suites.length} suites in {activeProj.name}</p>
          </div>
          <Btn onClick={()=>setShowAddSuite(true)} icon={Plus}>New Suite</Btn>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:16}}>
          {suites.map(s => {
            const prog = suiteProgress(s.cases);
            return (
              <div key={s.id} onClick={()=>{setActiveSuiteId(s.id);setActiveCaseId(null);}}
                style={{background:"#fff",border:"1.5px solid "+V[100],borderRadius:16,padding:22,cursor:"pointer",transition:"all .2s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(100,49,208,.12)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                  <div>
                    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:16,fontWeight:700,color:V[950],marginBottom:6}}>{s.name}</div>
                    <span style={{fontSize:10,background:V[50],color:V[700],padding:"3px 10px",borderRadius:99,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",border:"1px solid "+V[200]}}>{s.tag}</span>
                  </div>
                  <div style={{fontSize:26,fontWeight:800,fontFamily:"'Outfit',sans-serif",color:prog>=70?"#16a34a":prog>=40?"#d97706":"#dc2626"}}>{prog}%</div>
                </div>
                <Bar value={prog}/>
                <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
                  {Object.entries(SC).map(([st,c]) => {
                    const n = s.cases.filter(x => x.status===st).length;
                    if (!n) return null;
                    const I = c.icon;
                    return <span key={st} style={{fontSize:11,color:c.color,fontWeight:600,display:"flex",alignItems:"center",gap:4}}><I size={11}/>{n}</span>;
                  })}
                  <span style={{fontSize:11,color:"#d1d5db",marginLeft:"auto"}}>{s.cases.length} cases</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderRuns() {
    const activeRun = activeRunId ? projRuns.find(r => r.id === activeRunId) : null;

    if (activeRun) {
      const s = runStats(activeRun);
      const proj = projects.find(p => p.id === activeRun.projectId);
      const grouped = proj ? proj.suites.map(su => ({
        suite:su, cases:su.cases.filter(c => c.id in activeRun.results)
      })).filter(g => g.cases.length>0) : [];
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <button onClick={()=>setActiveRunId(null)} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:16,padding:0}}><ChevronLeft size={14}/>Back to Runs</button>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:18,padding:26,marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                  <div style={{width:38,height:38,borderRadius:10,background:V[100],display:"flex",alignItems:"center",justifyContent:"center"}}><PlayCircle size={18} color={V[600]}/></div>
                  <div>
                    <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:800,color:V[950]}}>{activeRun.name}</h1>
                    <div style={{display:"flex",gap:12,marginTop:4,fontSize:11,color:"#9ca3af",flexWrap:"wrap"}}>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><CalendarDays size={11}/>{activeRun.date} · {activeRun.time}</span>
                      <span style={{display:"flex",alignItems:"center",gap:4}}>{solo ? <User size={11}/> : <Users size={11}/>}{activeRun.runBy==="You"?"You":activeRun.runBy}</span>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><Zap size={11}/>{activeRun.environment}</span>
                    </div>
                  </div>
                </div>
                {activeRun.notes && <div style={{fontSize:13,color:"#6b7280",background:"#f9fafb",borderRadius:8,padding:"8px 12px",border:"1px solid #e5e7eb",maxWidth:480}}>{activeRun.notes}</div>}
              </div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                {[{l:"Pass Rate",v:s.passRate+"%",c:s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626"},{l:"Passed",v:s.passed,c:"#16a34a"},{l:"Failed",v:s.failed,c:"#dc2626"},{l:"Total",v:s.total,c:V[700]}].map(k => (
                  <div key={k.l} style={{textAlign:"center",background:"#fafafa",border:"1px solid #e5e7eb",borderRadius:12,padding:"12px 18px",minWidth:70}}>
                    <div style={{fontSize:22,fontWeight:800,color:k.c,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{k.v}</div>
                    <div style={{fontSize:11,color:"#9ca3af",marginTop:4,fontWeight:500}}>{k.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {grouped.map(({suite,cases}) => (
            <div key={suite.id} style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:22,marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                <span style={{fontFamily:"'Outfit',sans-serif",fontSize:15,fontWeight:700,color:V[900]}}>{suite.name}</span>
                <span style={{fontSize:10,background:V[50],color:V[700],padding:"3px 10px",borderRadius:99,fontWeight:700,textTransform:"uppercase",border:"1px solid "+V[200]}}>{suite.tag}</span>
                <span style={{fontSize:11,color:"#9ca3af",marginLeft:"auto"}}>{cases.length} cases</span>
              </div>
              {cases.map(c => {
                const rs = activeRun.results[c.id]||"Not Run"; const cfg = SC[rs]; const I = cfg.icon;
                return (
                  <div key={c.id} style={{display:"flex",alignItems:"center",gap:14,padding:"10px 14px",borderRadius:10,marginBottom:6,background:cfg.bg,border:"1px solid "+cfg.border}}>
                    <I size={15} color={cfg.color}/>
                    <span style={{flex:1,fontSize:13,color:"#111827",fontWeight:500}}>{c.title}</span>
                    <PBadge priority={c.priority}/>
                    {!solo && <Av name={c.assignee} size={24}/>}
                    <SBadge status={rs}/>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
          <div>
            <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950]}}>Regression Runs</h1>
            <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{projRuns.length} run{projRuns.length!==1?"s":""} recorded{activeProj?" · "+activeProj.name:""}</p>
          </div>
          {activeProj && <Btn onClick={()=>setShowLogRun(true)} icon={PlayCircle}>Log New Run</Btn>}
        </div>
        {projRuns.length>=2 && (
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:22,marginBottom:20}}>
            <div style={{fontSize:13,fontWeight:700,color:V[900],marginBottom:14,display:"flex",alignItems:"center",gap:8}}><TrendingUp size={15} color={V[600]}/> Pass Rate Trend</div>
            <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
              {(activeProj ? [{proj:activeProj,rs:projRuns}] : projects.map(p=>({proj:p,rs:runs.filter(r=>r.projectId===p.id)}))).filter(x=>x.rs.length>0).map(({proj,rs}) => {
                const latest = runStats(rs[0]);
                const prev = rs[1] ? runStats(rs[1]) : null;
                const delta = prev ? latest.passRate-prev.passRate : 0;
                return (
                  <div key={proj.id} style={{display:"flex",alignItems:"center",gap:14,background:"#fafafa",border:"1px solid "+V[100],borderRadius:12,padding:"12px 16px",flex:"1 1 200px",minWidth:200}}>
                    <ProjIcon ci={proj.colorIdx} size={32}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:600,color:V[800],marginBottom:6}}>{proj.name}</div>
                      <div style={{display:"flex",gap:3,alignItems:"flex-end",height:28}}>
                        {[...rs].reverse().slice(-7).map((run,i) => {
                          const st = runStats(run); const h = Math.max(4,Math.round(st.passRate/100*28));
                          const c = st.passRate>=70?"#16a34a":st.passRate>=40?"#d97706":"#dc2626";
                          return <div key={i} title={run.date+": "+st.passRate+"%"} style={{width:8,height:h,borderRadius:3,background:c,opacity:.85}}/>;
                        })}
                      </div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:20,fontWeight:800,color:latest.passRate>=70?"#16a34a":latest.passRate>=40?"#d97706":"#dc2626",fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{latest.passRate}%</div>
                      {prev && <div style={{fontSize:10,color:delta>0?"#16a34a":delta<0?"#dc2626":"#9ca3af",fontWeight:600,marginTop:3,display:"flex",alignItems:"center",gap:2,justifyContent:"flex-end"}}>
                        {delta>0?<ChevronUp size={10}/>:delta<0?<ChevronDown size={10}/>:null}{Math.abs(delta)}%
                      </div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {projRuns.length===0 ? (
          <div style={{background:"#fff",border:"1.5px dashed "+V[200],borderRadius:16,padding:"48px 24px",textAlign:"center"}}>
            <PlayCircle size={32} color={V[300]} strokeWidth={1.5} style={{margin:"0 auto 14px",display:"block"}}/>
            <div style={{fontSize:15,fontWeight:600,color:V[800],marginBottom:6}}>No runs yet</div>
            <div style={{fontSize:13,color:"#9ca3af",marginBottom:20}}>Log your first regression run to start tracking quality trends.</div>
            {activeProj && <Btn onClick={()=>setShowLogRun(true)} icon={PlayCircle}>Log First Run</Btn>}
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {projRuns.map(run => {
              const s = runStats(run); const proj = projects.find(p=>p.id===run.projectId);
              return (
                <div key={run.id} onClick={()=>setActiveRunId(run.id)}
                  style={{background:"#fff",border:"1.5px solid "+V[100],borderRadius:14,padding:"16px 20px",cursor:"pointer",display:"flex",alignItems:"center",gap:16,transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.boxShadow="0 4px 16px rgba(100,49,208,.1)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.boxShadow="none";}}>
                  <div style={{width:50,height:50,borderRadius:"50%",border:"3px solid "+(s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626"),display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:s.passRate>=70?"#f0fdf4":s.passRate>=40?"#fffbeb":"#fef2f2"}}>
                    <span style={{fontSize:13,fontWeight:800,color:s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626",fontFamily:"'Outfit',sans-serif"}}>{s.passRate}%</span>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                      <span style={{fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:700,color:V[950]}}>{run.name}</span>
                      <span style={{fontSize:10,background:"#f0fdf4",color:"#16a34a",padding:"2px 8px",borderRadius:99,fontWeight:600,border:"1px solid #bbf7d0"}}>{run.environment}</span>
                      {!activeProj && proj && <span style={{fontSize:10,background:V[50],color:V[600],padding:"2px 8px",borderRadius:99,fontWeight:600,border:"1px solid "+V[200]}}>{proj.name}</span>}
                    </div>
                    <div style={{display:"flex",gap:12,fontSize:11,color:"#9ca3af",flexWrap:"wrap"}}>
                      <span style={{display:"flex",alignItems:"center",gap:3}}><CalendarDays size={10}/>{run.date} · {run.time}</span>
                      {solo ? <span style={{display:"flex",alignItems:"center",gap:3}}><User size={10}/>You</span> : <span style={{display:"flex",alignItems:"center",gap:3}}><Users size={10}/>{run.runBy}</span>}
                      <span style={{display:"flex",alignItems:"center",gap:3,color:"#16a34a",fontWeight:600}}><CheckCircle2 size={10}/>{s.passed} passed</span>
                      {s.failed>0 && <span style={{display:"flex",alignItems:"center",gap:3,color:"#dc2626",fontWeight:600}}><XCircle size={10}/>{s.failed} failed</span>}
                    </div>
                    {run.notes && <div style={{fontSize:11,color:"#9ca3af",marginTop:4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:500}}>{run.notes}</div>}
                  </div>
                  <div style={{display:"flex",gap:3,flexShrink:0}}>
                    {Object.values(run.results).slice(0,12).map((v,i) => <div key={i} style={{width:6,height:6,borderRadius:2,background:SC[v]?.color||"#e5e7eb"}}/>)}
                  </div>
                  <ChevronRight size={16} color="#d1d5db"/>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  function renderActivity() {
    const events = [
      {id:1,actor:"Mia",action:"marked Failed",label:"Forgot password flow",detail:"→ Failed",time:"2h ago",icon:XCircle,color:"#dc2626"},
      {id:2,actor:"Sam",action:"logged run",label:"Daily Regression – Mar 11",detail:"Marketing Website · Production",time:"3h ago",icon:PlayCircle,color:V[600]},
      {id:3,actor:"Alex",action:"added case",label:"Biometric login setup",detail:"Mobile App · Onboarding",time:"5h ago",icon:Plus,color:"#16a34a"},
      {id:4,actor:"Leo",action:"updated status",label:"Session timeout 30min",detail:"→ Blocked",time:"6h ago",icon:ShieldAlert,color:V[700]},
      {id:5,actor:"Mia",action:"created suite",label:"Checkout Flow",detail:"Marketing Website",time:"1d ago",icon:FlaskConical,color:"#0891b2"},
      {id:6,actor:"Sam",action:"added step",label:"Submit email",detail:"Forgot password flow",time:"1d ago",icon:ListChecks,color:"#d97706"},
      {id:7,actor:"Alex",action:"logged run",label:"Daily Regression – Mar 11",detail:"Customer Portal · Production",time:"1d ago",icon:PlayCircle,color:V[600]}
    ];
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>Activity</h1>
        <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>{solo?"Your recent testing activity":"Recent team activity"}</p>
        <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
          {events.map((e,i) => {
            const I = e.icon;
            const notLast = i !== events.length-1;
            return (
              <div key={e.id} style={{display:"flex",gap:14,paddingBottom:notLast?18:0,marginBottom:notLast?18:0,borderBottom:notLast?"1px solid "+V[50]:"none"}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <Av name={e.actor} size={32} solo={solo}/>
                  {notLast && <div style={{width:1,flex:1,background:V[100],marginTop:6}}/>}
                </div>
                <div style={{flex:1,paddingTop:4}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                    <span style={{fontSize:13,fontWeight:700,color:V[900]}}>{solo?"You":e.actor}</span>
                    <span style={{fontSize:13,color:"#6b7280"}}>{e.action}</span>
                    <div style={{display:"flex",alignItems:"center",gap:5,background:e.color+"15",border:"1px solid "+e.color+"22",borderRadius:7,padding:"2px 8px"}}>
                      <I size={11} color={e.color}/><span style={{fontSize:12,fontWeight:600,color:e.color}}>{e.label}</span>
                    </div>
                  </div>
                  <div style={{fontSize:11,color:"#9ca3af"}}>{e.detail} · {e.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderAnalytics() {
    const allCases = (activeProj ? activeProj.suites : projects.flatMap(p => p.suites)).flatMap(s => s.cases);
    const byA = {};
    allCases.forEach(c => {
      const k = solo ? "You" : c.assignee;
      if (!byA[k]) byA[k] = {name:k,total:0,passed:0,failed:0,inProg:0,blocked:0,notRun:0};
      byA[k].total++;
      if(c.status==="Passed")byA[k].passed++;
      else if(c.status==="Failed")byA[k].failed++;
      else if(c.status==="In Progress")byA[k].inProg++;
      else if(c.status==="Blocked")byA[k].blocked++;
      else byA[k].notRun++;
    });
    const aList = Object.values(byA).sort((a,b) => b.passed-a.passed);
    const priCounts = {"High":0,"Medium":0,"Low":0};
    allCases.forEach(c => priCounts[c.priority]++);
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>Analytics</h1>
        <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>{activeProj?activeProj.name:"All Projects"} · {allCases.length} cases</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
            <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:18}}>By Priority</div>
            {Object.entries(priCounts).map(([pri,n]) => {
              const c = PC[pri]; const pct = allCases.length ? Math.round(n/allCases.length*100) : 0;
              return (
                <div key={pri} style={{marginBottom:14}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                    <span style={{fontSize:13,color:"#374151",fontWeight:500,display:"flex",alignItems:"center",gap:6}}>
                      <span style={{width:8,height:8,borderRadius:"50%",background:c.color,display:"inline-block"}}/>{pri}
                    </span>
                    <span style={{fontSize:12,fontWeight:700,color:c.color}}>{n} <span style={{color:"#9ca3af",fontWeight:400}}>({pct}%)</span></span>
                  </div>
                  <div style={{height:6,background:"#f3f4f6",borderRadius:99,overflow:"hidden"}}>
                    <div style={{height:"100%",width:pct+"%",background:c.color,borderRadius:99}}/>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
            <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:18}}>By Status</div>
            {Object.entries(SC).map(([s,c]) => {
              const I = c.icon; const n = allCases.filter(x => x.status===s).length;
              const pct = allCases.length ? Math.round(n/allCases.length*100) : 0;
              return (
                <div key={s} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10,padding:"7px 10px",borderRadius:9,background:c.bg}}>
                  <I size={13} color={c.color}/><span style={{fontSize:12,flex:1,color:"#374151",fontWeight:500}}>{s}</span>
                  <div style={{width:80,height:5,background:"#f3f4f6",borderRadius:99,overflow:"hidden"}}>
                    <div style={{height:"100%",width:pct+"%",background:c.color,borderRadius:99}}/>
                  </div>
                  <span style={{fontSize:11,fontWeight:700,color:c.color,minWidth:28,textAlign:"right"}}>{n}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
          <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:18,display:"flex",alignItems:"center",gap:8}}>
            <Users size={15} color={V[600]}/>{solo?"My Stats":"By Assignee"}
          </div>
          {aList.map(a => {
            const pr = a.total ? Math.round(a.passed/a.total*100) : 0;
            return (
              <div key={a.name} style={{display:"flex",alignItems:"center",gap:16,padding:"10px 14px",borderRadius:10,background:"#fafafa",border:"1px solid #f3f4f6",marginBottom:8}}>
                <Av name={a.name} size={32} solo={solo}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:600,color:V[900],marginBottom:5}}>{solo?"You (Solo QA)":a.name}</div>
                  <div style={{display:"flex",gap:3,height:5}}>
                    {["Passed","Failed","In Progress","Blocked","Not Run"].map(s => {
                      const cnt = s==="Passed"?a.passed:s==="Failed"?a.failed:s==="In Progress"?a.inProg:s==="Blocked"?a.blocked:a.notRun;
                      const pct = a.total ? cnt/a.total*100 : 0;
                      return pct>0 ? <div key={s} style={{height:"100%",width:pct+"%",background:SC[s].color,borderRadius:2}}/> : null;
                    })}
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:18,fontWeight:800,color:pr>=70?"#16a34a":pr>=40?"#d97706":"#dc2626",fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{pr}%</div>
                  <div style={{fontSize:10,color:"#9ca3af",marginTop:2}}>{a.total} cases</div>
                </div>
              </div>
            );
          })}
          {solo && <UpgradeCTA onInvite={()=>setShowInvite(true)}/>}
        </div>
      </div>
    );
  }

  // ── MAIN RENDER ───────────────────────────────────────────────────────────

  return (
    <div style={{display:"flex",height:"100vh",background:"#f8f7ff",fontFamily:"'DM Sans','Segoe UI',sans-serif",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;} ::-webkit-scrollbar-track{background:#f4f4fe;} ::-webkit-scrollbar-thumb{background:#dcd8fc;border-radius:99px;}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      `}</style>

      {/* SIDEBAR */}
      <aside style={{width:240,background:"#fff",borderRight:"1px solid "+V[100],display:"flex",flexDirection:"column",flexShrink:0}}>

        {/* Project switcher */}
        <div style={{padding:"14px 12px",borderBottom:"1px solid "+V[100],position:"relative"}}>
          <button onClick={()=>setProjDropOpen(o=>!o)}
            style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,border:"1.5px solid "+(projDropOpen?V[300]:V[100]),background:projDropOpen?V[50]:"#fff",cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all .15s"}}>
            {activeProj ? <ProjIcon ci={activeProj.colorIdx} size={24}/> : <div style={{width:24,height:24,borderRadius:7,background:"linear-gradient(135deg,"+V[500]+","+V[700]+")",display:"flex",alignItems:"center",justifyContent:"center"}}><Layers size={12} color="#fff"/></div>}
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:700,color:V[950],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{activeProj?activeProj.name:"All Projects"}</div>
              <div style={{fontSize:10,color:"#9ca3af"}}>{activeProj?activeProj.url:projects.length+" projects"}</div>
            </div>
            <ChevronDown size={14} color="#9ca3af" style={{flexShrink:0,transform:projDropOpen?"rotate(180deg)":"none",transition:"transform .2s"}}/>
          </button>
          {projDropOpen && (
            <div style={{position:"absolute",top:"calc(100% - 4px)",left:12,right:12,background:"#fff",border:"1px solid "+V[200],borderRadius:12,boxShadow:"0 8px 32px rgba(100,49,208,.18)",zIndex:200,overflow:"hidden",animation:"fadeIn .15s ease"}}>
              <button onClick={()=>switchProj(null)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 14px",border:"none",background:!activeProjId?V[50]:"#fff",cursor:"pointer",fontFamily:"inherit",borderBottom:"1px solid "+V[50]}}>
                <div style={{width:22,height:22,borderRadius:6,background:"linear-gradient(135deg,"+V[500]+","+V[700]+")",display:"flex",alignItems:"center",justifyContent:"center"}}><Layers size={10} color="#fff"/></div>
                <div style={{flex:1,textAlign:"left"}}>
                  <div style={{fontSize:12,fontWeight:600,color:V[950]}}>All Projects</div>
                  <div style={{fontSize:10,color:"#9ca3af"}}>{projects.length} projects</div>
                </div>
                {!activeProjId && <CheckCircle2 size={13} color={V[600]}/>}
              </button>
              <div style={{padding:"4px 10px 2px",fontSize:9,color:V[400],fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",background:"#fafafa"}}>Projects</div>
              {projects.map(proj => {
                const ps = calcStats(proj.suites);
                return (
                  <button key={proj.id} onClick={()=>switchProj(proj.id)}
                    style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 14px",border:"none",background:activeProjId===proj.id?V[50]:"#fff",cursor:"pointer",fontFamily:"inherit"}}>
                    <ProjIcon ci={proj.colorIdx} size={22}/>
                    <div style={{flex:1,textAlign:"left",minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:600,color:V[950],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{proj.name}</div>
                      <div style={{fontSize:10,color:"#9ca3af"}}>{ps.total} cases · {ps.passRate}% pass</div>
                    </div>
                    {activeProjId===proj.id && <CheckCircle2 size={13} color={V[600]}/>}
                  </button>
                );
              })}
              <div style={{padding:"8px 14px",borderTop:"1px solid "+V[100]}}>
                <button onClick={()=>{setShowAddProj(true);setProjDropOpen(false);}}
                  style={{width:"100%",display:"flex",alignItems:"center",gap:7,padding:"7px 10px",borderRadius:8,border:"1.5px dashed "+V[200],background:"transparent",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}
                  onMouseEnter={e=>{e.currentTarget.style.background=V[50];e.currentTarget.style.borderColor=V[400];}}
                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor=V[200];}}>
                  <Plus size={13}/> New Project
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{padding:"14px 12px",flex:1,overflowY:"auto"}}>
          {NAV.map(item => {
            const active = view===item.id && !activeSuiteId;
            const I = item.icon;
            return (
              <button key={item.id} onClick={()=>{setView(item.id);setActiveSuiteId(null);setActiveCaseId(null);setActiveRunId(null);}}
                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:9,border:"none",cursor:"pointer",background:active?V[50]:"transparent",color:active?V[700]:"#9ca3af",fontSize:13,fontWeight:active?600:500,textAlign:"left",marginBottom:2,transition:"all .15s",boxShadow:active?"inset 3px 0 0 "+V[500]:"none"}}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background=V[50];e.currentTarget.style.color=V[600];}}}
                onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#9ca3af";}}}>
                <I size={15} strokeWidth={active?2.2:1.8}/>{item.label}
              </button>
            );
          })}
          {activeProj && (
            <>
              <div style={{margin:"18px 0 8px 12px",fontSize:10,color:V[400],fontWeight:700,letterSpacing:".1em",textTransform:"uppercase"}}>Suites</div>
              {suites.map(s => {
                const active = activeSuiteId===s.id;
                const prog = suiteProgress(s.cases);
                const dot = prog>=70?"#16a34a":prog>=40?"#d97706":"#dc2626";
                return (
                  <button key={s.id} onClick={()=>{setView("suites");setActiveSuiteId(s.id);setActiveCaseId(null);}}
                    style={{width:"100%",display:"flex",alignItems:"center",gap:9,padding:"8px 12px",borderRadius:9,border:"none",cursor:"pointer",background:active?V[50]:"transparent",color:active?V[800]:"#6b7280",fontSize:12,fontWeight:active?600:400,textAlign:"left",marginBottom:1,transition:"all .15s",boxShadow:active?"inset 3px 0 0 "+V[500]:"none"}}
                    onMouseEnter={e=>{if(!active){e.currentTarget.style.background=V[50];e.currentTarget.style.color=V[700];}}}
                    onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#6b7280";}}}>
                    <div style={{width:7,height:7,borderRadius:"50%",background:dot,flexShrink:0}}/>
                    <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name}</span>
                    <span style={{fontSize:10,color:active?V[500]:"#d1d5db",fontWeight:600}}>{prog}%</span>
                  </button>
                );
              })}
              <button onClick={()=>setShowAddSuite(true)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:9,border:"1.5px dashed "+V[200],cursor:"pointer",background:"transparent",color:V[400],fontSize:12,marginTop:8,fontFamily:"inherit",transition:"all .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[400];e.currentTarget.style.color=V[600];e.currentTarget.style.background=V[50];}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=V[200];e.currentTarget.style.color=V[400];e.currentTarget.style.background="transparent";}}>
                <Plus size={13}/> Add Suite
              </button>
            </>
          )}
        </nav>

        {/* Footer */}
        <div style={{padding:12,borderTop:"1px solid "+V[100]}}>
          {solo ? (
            <button onClick={()=>setShowInvite(true)}
              style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,background:"linear-gradient(135deg,#fffbeb,#fef3c7)",border:"1.5px solid #fde68a",cursor:"pointer",fontFamily:"inherit",marginBottom:8}}
              onMouseEnter={e=>e.currentTarget.style.borderColor="#fbbf24"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="#fde68a"}>
              <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#f59e0b,#d97706)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><User size={14} color="#fff"/></div>
              <div style={{flex:1,textAlign:"left"}}>
                <div style={{fontSize:12,fontWeight:700,color:"#92400e"}}>Solo QA Mode</div>
                <div style={{fontSize:10,color:"#b45309"}}>Tap to invite teammates</div>
              </div>
            </button>
          ) : (
            <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:10,background:V[50],marginBottom:8}}>
              <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,"+V[500]+","+V[700]+")",display:"flex",alignItems:"center",justifyContent:"center"}}><Users size={14} color="#fff"/></div>
              <div>
                <div style={{fontSize:12,fontWeight:600,color:V[800]}}>Team Workspace</div>
                <div style={{fontSize:10,color:V[400],display:"flex",alignItems:"center",gap:4}}>
                  <div style={{display:"flex"}}>
                    {TEAM.slice(0,3).map((m,i) => <div key={m} style={{marginLeft:i>0?-6:0,width:16,height:16,borderRadius:"50%",background:avatarBg(m),border:"1.5px solid #fff",fontSize:8,fontWeight:700,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}>{m[0]}</div>)}
                  </div>
                  4 members active
                </div>
              </div>
            </div>
          )}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 10px",borderRadius:8,background:"#f9fafb",border:"1px solid #e5e7eb"}}>
            <span style={{fontSize:11,color:"#6b7280",fontWeight:500}}>Preview: {solo?"Solo":"Team"} mode</span>
            <button onClick={()=>setSolo(s=>!s)}
              style={{padding:"3px 10px",borderRadius:6,border:"1px solid "+(solo?"#fde68a":V[200]),background:solo?"#fffbeb":V[50],color:solo?"#b45309":V[700],fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
              Switch
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {/* Topbar */}
        <header style={{padding:"0 28px",height:62,display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid "+V[100],background:"#fff",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13,color:"#9ca3af"}}>
            {!activeProj ? <span style={{color:V[800],fontWeight:600}}>All Projects</span>
              : activeSuiteId
                ? activeCaseId
                  ? <><button onClick={()=>setActiveCaseId(null)} style={{background:"none",border:"none",color:V[500],cursor:"pointer",fontSize:13,fontWeight:500,padding:0,fontFamily:"inherit"}}>{activeSuite&&activeSuite.name}</button><ChevronRight size={14}/><span style={{color:V[800],fontWeight:600,maxWidth:280,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{activeCase&&activeCase.title}</span></>
                  : <span style={{color:V[800],fontWeight:600}}>{activeSuite&&activeSuite.name}</span>
                : <span style={{color:V[800],fontWeight:600}}>{NAV.find(n=>n.id===view)&&NAV.find(n=>n.id===view).label}</span>
            }
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            {activeProj && (
              <div style={{display:"flex",alignItems:"center",gap:7,background:V[50],border:"1px solid "+V[200],borderRadius:99,padding:"4px 12px 4px 7px"}}>
                <ProjIcon ci={activeProj.colorIdx} size={20}/>
                <span style={{fontSize:12,fontWeight:600,color:V[700]}}>{activeProj.name}</span>
              </div>
            )}
            <div style={{display:"flex",alignItems:"center",gap:8,background:"#f9fafb",border:"1.5px solid "+V[100],borderRadius:10,padding:"7px 14px"}}>
              <Search size={14} color={V[400]}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search cases..."
                style={{background:"none",border:"none",outline:"none",color:"#374151",fontSize:13,width:150,fontFamily:"inherit"}}/>
            </div>
            {solo ? <Av name="You" size={28} solo/> : <div style={{display:"flex"}}>{TEAM.map((a,i)=><div key={a} style={{marginLeft:i>0?-8:0}}><Av name={a} size={28}/></div>)}</div>}
            <button style={{width:36,height:36,borderRadius:10,background:V[50],border:"1.5px solid "+V[100],cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Bell size={15} color={V[500]}/></button>
            <button style={{width:36,height:36,borderRadius:10,background:V[50],border:"1.5px solid "+V[100],cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Settings size={15} color={V[500]}/></button>
          </div>
        </header>

        <div style={{flex:1,overflow:"auto",padding:28}}>
          {view==="dashboard" && !activeSuiteId && renderDashboard()}
          {view==="suites" && renderSuites()}
          {view==="runs" && !activeSuiteId && renderRuns()}
          {view==="activity" && !activeSuiteId && renderActivity()}
          {view==="analytics" && !activeSuiteId && renderAnalytics()}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,background:"#fff",border:"1.5px solid "+V[200],borderRadius:12,padding:"12px 20px",fontSize:13,fontWeight:500,color:V[800],boxShadow:"0 8px 32px rgba(100,49,208,.18)",animation:"slideUp .22s ease",display:"flex",alignItems:"center",gap:10}}>
          <CheckCircle2 size={16} color="#16a34a"/>{toast}
        </div>
      )}

      {/* Add Project */}
      {showAddProj && (
        <Modal title="New Project" onClose={()=>setShowAddProj(false)} icon={FolderKanban}>
          <Field label="Project Name"><TInput value={newProj.name} onChange={v=>setNewProj(p=>({...p,name:v}))} placeholder="e.g. Marketing Website"/></Field>
          <Field label="URL / Platform"><TInput value={newProj.url} onChange={v=>setNewProj(p=>({...p,url:v}))} placeholder="e.g. app.company.com"/></Field>
          <Field label="Color">
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              {PROJ_COLORS.map((col,i) => (
                <div key={i} onClick={()=>setNewProj(p=>({...p,ci:i}))}
                  style={{width:36,height:36,borderRadius:9,background:col.bg,cursor:"pointer",border:newProj.ci===i?"3px solid "+V[700]:"3px solid transparent",transition:"all .15s"}}/>
              ))}
            </div>
          </Field>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddProj(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addProj} icon={Plus}>Create Project</Btn>
          </div>
        </Modal>
      )}

      {/* Add Suite */}
      {showAddSuite && (
        <Modal title="Create Test Suite" onClose={()=>setShowAddSuite(false)} icon={Layers}>
          <Field label="Suite Name"><TInput value={newSuite.name} onChange={v=>setNewSuite(p=>({...p,name:v}))} placeholder="e.g. Payment Flow"/></Field>
          <Field label="Tag"><TInput value={newSuite.tag} onChange={v=>setNewSuite(p=>({...p,tag:v}))} placeholder="e.g. Core, Revenue"/></Field>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddSuite(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addSuite} icon={Plus}>Create Suite</Btn>
          </div>
        </Modal>
      )}

      {/* Add Case */}
      {showAddCase && (
        <Modal title="Add Test Case" onClose={()=>setShowAddCase(false)} icon={ClipboardList}>
          <Field label="Title"><TInput value={newCase.title} onChange={v=>setNewCase(p=>({...p,title:v}))} placeholder="e.g. User can reset password"/></Field>
          <div style={{display:"grid",gridTemplateColumns:solo?"1fr":"1fr 1fr",gap:16}}>
            <Field label="Priority"><SInput value={newCase.priority} onChange={v=>setNewCase(p=>({...p,priority:v}))} options={["High","Medium","Low"]}/></Field>
            {!solo && <Field label="Assignee"><SInput value={newCase.assignee} onChange={v=>setNewCase(p=>({...p,assignee:v}))} options={TEAM}/></Field>}
          </div>
          <Field label="Initial Status"><SInput value={newCase.status} onChange={v=>setNewCase(p=>({...p,status:v}))} options={Object.keys(SC)}/></Field>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddCase(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addCase} icon={Plus}>Add Test Case</Btn>
          </div>
        </Modal>
      )}

      {/* Log Run */}
      {showLogRun && activeProj && (
        <Modal title="Log Regression Run" onClose={()=>setShowLogRun(false)} icon={PlayCircle}>
          <Field label="Run Name"><TInput value={newRun.name} onChange={v=>setNewRun(p=>({...p,name:v}))} placeholder="e.g. Daily Regression – Mar 12"/></Field>
          <div style={{display:"grid",gridTemplateColumns:solo?"1fr":"1fr 1fr",gap:16}}>
            {!solo && <Field label="Run By"><SInput value={newRun.runBy} onChange={v=>setNewRun(p=>({...p,runBy:v}))} options={TEAM}/></Field>}
            <Field label="Environment"><SInput value={newRun.env} onChange={v=>setNewRun(p=>({...p,env:v}))} options={["Production","Staging","Development","QA"]}/></Field>
          </div>
          <Field label="Notes"><TInput value={newRun.notes} onChange={v=>setNewRun(p=>({...p,notes:v}))} placeholder="Any observations..."/></Field>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:12,color:"#374151",marginBottom:10,fontWeight:600}}>Test Case Results</label>
            <div style={{maxHeight:280,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
              {activeProj.suites.map(suite => (
                <div key={suite.id}>
                  <div style={{fontSize:11,fontWeight:700,color:V[500],letterSpacing:".06em",textTransform:"uppercase",padding:"6px 0 4px"}}>{suite.name}</div>
                  {suite.cases.map(c => {
                    const cur = newRun.results[c.id]||"Not Run"; const cfg = SC[cur];
                    return (
                      <div key={c.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:9,background:"#fafafa",border:"1px solid "+V[50],marginBottom:4}}>
                        <span style={{flex:1,fontSize:12,color:"#374151",fontWeight:500}}>{c.title}</span>
                        <select value={cur} onChange={e=>setNewRun(p=>({...p,results:{...p.results,[c.id]:e.target.value}}))}
                          style={{background:cfg.bg,border:"1.5px solid "+cfg.border,borderRadius:8,color:cfg.color,fontSize:11,padding:"5px 8px",fontFamily:"inherit",cursor:"pointer",fontWeight:600,outline:"none"}}>
                          {Object.keys(SC).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10}}>
            <Btn onClick={()=>setShowLogRun(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addRun} icon={PlayCircle}>Save Run</Btn>
          </div>
        </Modal>
      )}

      {/* Invite */}
      {showInvite && (
        <Modal title="Invite Teammate" onClose={()=>{setShowInvite(false);setInvSent(false);setInvEmail("");}} icon={UserPlus}>
          {invSent ? (
            <div style={{textAlign:"center",padding:"16px 0"}}>
              <div style={{width:52,height:52,borderRadius:16,background:"#f0fdf4",border:"2px solid #bbf7d0",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}>
                <CheckCircle2 size={26} color="#16a34a"/>
              </div>
              <div style={{fontSize:17,fontWeight:700,color:V[900],marginBottom:6}}>Invite sent!</div>
              <div style={{fontSize:13,color:"#6b7280",marginBottom:20}}>{invEmail} will receive a link to join your workspace.</div>
              <Btn onClick={()=>{setInvSent(false);setInvEmail("");setSolo(false);toast_("Team mode unlocked!");setShowInvite(false);}} icon={Sparkles}>Switch to Team Mode</Btn>
            </div>
          ) : (
            <>
              <div style={{background:"linear-gradient(135deg,"+V[50]+","+V[100]+")",border:"1px solid "+V[200],borderRadius:12,padding:"12px 16px",marginBottom:20,fontSize:13,color:V[700]}}>
                <strong>You are in Solo QA mode.</strong> Inviting a teammate will unlock assignees, team analytics, and shared activity.
              </div>
              <Field label="Email Address"><TInput value={invEmail} onChange={setInvEmail} placeholder="teammate@company.com"/></Field>
              <Field label="Role"><SInput value={invRole} onChange={setInvRole} options={["member","admin"]}/></Field>
              <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:4}}>
                <Btn onClick={()=>setShowInvite(false)} variant="ghost">Cancel</Btn>
                <Btn onClick={()=>invEmail.includes("@")&&setInvSent(true)} icon={UserPlus}>Send Invite</Btn>
              </div>
            </>
          )}
        </Modal>
      )}

    </div>
  );
}
