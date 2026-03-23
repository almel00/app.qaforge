import { useState } from "react";
import {
  LayoutDashboard, FlaskConical, Activity, BarChart3, Plus, ChevronRight,
  CheckCircle2, XCircle, Clock, ShieldAlert, Circle, Search, Trash2,
  ChevronLeft, Users, AlertTriangle, ArrowRight, ClipboardList,
  Settings, Bell, Target, ListChecks, Layers, Globe, ChevronDown,
  FolderKanban, X, PlayCircle, TrendingUp, CalendarDays, Timer,
  ChevronUp, RotateCcw, Zap
} from "lucide-react";

const V = {
  50:"#f4f4fe",100:"#edeafd",200:"#dcd8fc",300:"#c2b9f9",
  400:"#a391f4",500:"#8564ee",600:"#7444e4",700:"#6431d0",
  800:"#5429ae",900:"#46238f",950:"#2a1461",
};

const STATUS_CONFIG = {
  "Passed":      { color:"#16a34a", bg:"#f0fdf4", border:"#bbf7d0", icon:CheckCircle2,  label:"Passed"      },
  "Failed":      { color:"#dc2626", bg:"#fef2f2", border:"#fecaca", icon:XCircle,       label:"Failed"      },
  "In Progress": { color:"#d97706", bg:"#fffbeb", border:"#fde68a", icon:Clock,         label:"In Progress" },
  "Blocked":     { color:V[700],    bg:V[50],     border:V[200],    icon:ShieldAlert,   label:"Blocked"     },
  "Not Run":     { color:"#6b7280", bg:"#f9fafb", border:"#e5e7eb", icon:Circle,        label:"Not Run"     },
};

const PRIORITY_CONFIG = {
  "High":   { color:"#dc2626", bg:"#fef2f2", border:"#fecaca" },
  "Medium": { color:"#d97706", bg:"#fffbeb", border:"#fde68a" },
  "Low":    { color:"#6b7280", bg:"#f9fafb", border:"#e5e7eb" },
};

const ASSIGNEES = ["Mia","Leo","Sam","Alex"];

const PROJECT_COLORS = [
  { bg:`linear-gradient(135deg,${V[600]},${V[800]})`, dot:V[600] },
  { bg:"linear-gradient(135deg,#0891b2,#0e7490)",     dot:"#0891b2" },
  { bg:"linear-gradient(135deg,#16a34a,#15803d)",     dot:"#16a34a" },
  { bg:"linear-gradient(135deg,#d97706,#b45309)",     dot:"#d97706" },
  { bg:"linear-gradient(135deg,#dc2626,#b91c1c)",     dot:"#dc2626" },
  { bg:"linear-gradient(135deg,#7c3aed,#6d28d9)",     dot:"#7c3aed" },
];

const INITIAL_PROJECTS = [
  {
    id:"p1", name:"Marketing Website", url:"marketing.acme.com",
    colorIdx:0, description:"Main company marketing site and landing pages",
    suites:[
      { id:"s1", name:"Authentication", tag:"Core", progress:78, cases:[
        { id:"tc1", title:"Valid login with email/password", priority:"High", status:"Passed", assignee:"Mia", steps:[
          { id:"st1", action:"Navigate to /login", expected:"Login page renders correctly", status:"Passed" },
          { id:"st2", action:"Enter valid credentials", expected:"Fields accept input", status:"Passed" },
          { id:"st3", action:"Click Sign In", expected:"Redirect to /dashboard", status:"Passed" },
        ]},
        { id:"tc2", title:"Invalid password shows error", priority:"High", status:"Passed", assignee:"Mia", steps:[] },
        { id:"tc3", title:"Forgot password flow", priority:"Medium", status:"Failed", assignee:"Leo", steps:[
          { id:"st4", action:"Click Forgot Password", expected:"Email form appears", status:"Passed" },
          { id:"st5", action:"Submit email", expected:"Reset link sent", status:"Failed" },
        ]},
        { id:"tc4", title:"OAuth Google sign-in", priority:"Medium", status:"In Progress", assignee:"Sam", steps:[] },
        { id:"tc5", title:"Session timeout 30min", priority:"Low", status:"Blocked", assignee:"Leo", steps:[] },
      ]},
      { id:"s2", name:"Checkout Flow", tag:"Revenue", progress:55, cases:[
        { id:"tc6", title:"Add item to cart", priority:"High", status:"Passed", assignee:"Sam", steps:[] },
        { id:"tc7", title:"Apply discount code", priority:"High", status:"Failed", assignee:"Mia", steps:[] },
        { id:"tc8", title:"Payment with Stripe", priority:"High", status:"In Progress", assignee:"Alex", steps:[] },
        { id:"tc9", title:"Order confirmation email", priority:"Medium", status:"Not Run", assignee:"Alex", steps:[] },
      ]},
    ]
  },
  {
    id:"p2", name:"Customer Portal", url:"portal.acme.com",
    colorIdx:1, description:"Self-service customer dashboard and account management",
    suites:[
      { id:"s5", name:"User Profile", tag:"UX", progress:90, cases:[
        { id:"tc10", title:"Update profile photo", priority:"Low", status:"Passed", assignee:"Alex", steps:[] },
        { id:"tc11", title:"Change email address", priority:"Medium", status:"Passed", assignee:"Mia", steps:[] },
        { id:"tc12", title:"Delete account flow", priority:"High", status:"Passed", assignee:"Leo", steps:[] },
      ]},
      { id:"s6", name:"Notifications", tag:"Feature", progress:40, cases:[
        { id:"tc16", title:"Email notification on order", priority:"High", status:"Passed", assignee:"Sam", steps:[] },
        { id:"tc17", title:"Push notification opt-in", priority:"Medium", status:"In Progress", assignee:"Sam", steps:[] },
        { id:"tc18", title:"Digest email weekly", priority:"Low", status:"Not Run", assignee:"Leo", steps:[] },
        { id:"tc19", title:"Notification preferences save", priority:"Medium", status:"Failed", assignee:"Mia", steps:[] },
        { id:"tc20", title:"Unsubscribe from all emails", priority:"High", status:"Not Run", assignee:"Alex", steps:[] },
      ]},
    ]
  },
  {
    id:"p3", name:"Mobile App", url:"iOS + Android",
    colorIdx:2, description:"Native mobile application for iOS and Android",
    suites:[
      { id:"s7", name:"Search & Filter", tag:"Feature", progress:30, cases:[
        { id:"tc13", title:"Full-text search returns results", priority:"High", status:"Failed", assignee:"Sam", steps:[] },
        { id:"tc14", title:"Filter by category", priority:"Medium", status:"Not Run", assignee:"Sam", steps:[] },
        { id:"tc15", title:"Sort by date and price", priority:"Medium", status:"Not Run", assignee:"Alex", steps:[] },
      ]},
      { id:"s8", name:"Onboarding", tag:"Core", progress:66, cases:[
        { id:"tc21", title:"Welcome screens render", priority:"High", status:"Passed", assignee:"Mia", steps:[] },
        { id:"tc22", title:"Account creation mobile", priority:"High", status:"Passed", assignee:"Leo", steps:[] },
        { id:"tc23", title:"Biometric login setup", priority:"Medium", status:"In Progress", assignee:"Sam", steps:[] },
      ]},
    ]
  },
];

const uid = () => Math.random().toString(36).slice(2,9);

const INITIAL_RUNS = [
  {
    id:"r1", name:"Daily Regression – Mar 11", projectId:"p1", runBy:"Mia",
    date:"2026-03-11", time:"09:14 AM", environment:"Production",
    notes:"Morning run before deploy. All auth passed.",
    results: {
      "tc1":"Passed","tc2":"Passed","tc3":"Failed","tc4":"In Progress",
      "tc5":"Blocked","tc6":"Passed","tc7":"Failed","tc8":"In Progress","tc9":"Not Run",
    }
  },
  {
    id:"r2", name:"Daily Regression – Mar 10", projectId:"p1", runBy:"Leo",
    date:"2026-03-10", time:"10:02 AM", environment:"Staging",
    notes:"Checkout suite had 2 failures. Discount code bug persists.",
    results: {
      "tc1":"Passed","tc2":"Passed","tc3":"Passed","tc4":"Not Run",
      "tc5":"Blocked","tc6":"Passed","tc7":"Failed","tc8":"Not Run","tc9":"Not Run",
    }
  },
  {
    id:"r3", name:"Weekly Full – Mar 09", projectId:"p1", runBy:"Sam",
    date:"2026-03-09", time:"03:30 PM", environment:"Staging",
    notes:"Full suite pass. OAuth still in progress.",
    results: {
      "tc1":"Passed","tc2":"Passed","tc3":"Passed","tc4":"In Progress",
      "tc5":"Not Run","tc6":"Passed","tc7":"Passed","tc8":"In Progress","tc9":"Passed",
    }
  },
  {
    id:"r4", name:"Daily Regression – Mar 11", projectId:"p2", runBy:"Alex",
    date:"2026-03-11", time:"08:45 AM", environment:"Production",
    notes:"Portal checks. Push notification issue flagged.",
    results: {
      "tc10":"Passed","tc11":"Passed","tc12":"Passed",
      "tc16":"Passed","tc17":"In Progress","tc18":"Not Run","tc19":"Failed","tc20":"Not Run",
    }
  },
];

function calcRunStats(run) {
  const vals = Object.values(run.results);
  const total = vals.length;
  const passed = vals.filter(v=>v==="Passed").length;
  const failed = vals.filter(v=>v==="Failed").length;
  const blocked = vals.filter(v=>v==="Blocked").length;
  const inProg = vals.filter(v=>v==="In Progress").length;
  const notRun = vals.filter(v=>v==="Not Run").length;
  const passRate = total ? Math.round(passed/total*100) : 0;
  return { total, passed, failed, blocked, inProg, notRun, passRate };
}

function calcStats(suites) {
  const all = suites.flatMap(s=>s.cases);
  const counts = { Passed:0,Failed:0,"In Progress":0,Blocked:0,"Not Run":0 };
  all.forEach(c=>{ counts[c.status]=(counts[c.status]||0)+1; });
  const total = all.length;
  return { total, counts, passRate: total?Math.round((counts.Passed/total)*100):0 };
}

function avatarColor(name) {
  const hues={M:262,L:200,S:330,A:160};
  return `hsl(${hues[name[0]]||240},60%,55%)`;
}

// ── Shared UI components ──────────────────────────────────────────────────────

function StatusBadge({ status, size="sm" }) {
  const cfg=STATUS_CONFIG[status]||STATUS_CONFIG["Not Run"];
  const Icon=cfg.icon;
  const pad=size==="sm"?"3px 10px":"5px 14px";
  const fs=size==="sm"?11:12;
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:pad,borderRadius:99,background:cfg.bg,color:cfg.color,fontSize:fs,fontWeight:600,border:`1px solid ${cfg.border}`,whiteSpace:"nowrap"}}>
      <Icon size={fs} strokeWidth={2.2}/>{cfg.label}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const cfg=PRIORITY_CONFIG[priority]||{};
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:99,background:cfg.bg,color:cfg.color,border:`1px solid ${cfg.border}`,fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>
      <Target size={10} strokeWidth={2.5}/>{priority}
    </span>
  );
}

function ProgressBar({ value, height=6 }) {
  const color=value>=70?"#16a34a":value>=40?"#d97706":"#dc2626";
  const track=value>=70?"#dcfce7":value>=40?"#fef9c3":"#fee2e2";
  return (
    <div style={{width:"100%",height,background:track,borderRadius:99,overflow:"hidden"}}>
      <div style={{height:"100%",width:`${value}%`,borderRadius:99,background:color,transition:"width .6s cubic-bezier(.4,0,.2,1)"}}/>
    </div>
  );
}

function Avatar({ name, size=28 }) {
  return (
    <div title={name} style={{width:size,height:size,borderRadius:"50%",background:avatarColor(name),display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,fontWeight:700,color:"#fff",flexShrink:0,border:"2px solid #fff",boxShadow:"0 1px 4px rgba(0,0,0,.12)"}}>
      {name[0]}
    </div>
  );
}

function ProjectIcon({ colorIdx, size=28 }) {
  const col=PROJECT_COLORS[colorIdx%PROJECT_COLORS.length];
  const r=size<=24?6:8;
  return (
    <div style={{width:size,height:size,borderRadius:r,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:`0 2px 8px ${col.dot}44`}}>
      <FolderKanban size={size*.5} color="#fff" strokeWidth={2}/>
    </div>
  );
}

function Modal({ title, onClose, children, icon:Icon }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(42,20,97,.2)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:"#fff",borderRadius:20,width:"min(580px,95vw)",maxHeight:"90vh",overflow:"auto",padding:32,boxShadow:"0 32px 80px rgba(42,20,97,.18)",animation:"slideUp .22s cubic-bezier(.34,1.56,.64,1)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:28}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            {Icon&&<div style={{width:38,height:38,borderRadius:10,background:V[100],display:"flex",alignItems:"center",justifyContent:"center"}}><Icon size={18} color={V[600]} strokeWidth={2}/></div>}
            <span style={{fontFamily:"'Outfit',sans-serif",fontSize:18,fontWeight:700,color:V[950]}}>{title}</span>
          </div>
          <button onClick={onClose} style={{background:"#f3f4f6",border:"none",color:"#6b7280",cursor:"pointer",width:30,height:30,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}><X size={14}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div style={{marginBottom:18}}>
      <label style={{display:"block",fontSize:12,color:"#374151",marginBottom:7,fontWeight:600,letterSpacing:".03em"}}>{label}</label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder }) {
  return (
    <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{width:"100%",boxSizing:"border-box",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,outline:"none",fontFamily:"inherit"}}
      onFocus={e=>{e.target.style.borderColor=V[500];e.target.style.boxShadow=`0 0 0 3px ${V[100]}`;}}
      onBlur={e=>{e.target.style.borderColor="#e5e7eb";e.target.style.boxShadow="none";}}/>
  );
}

function SelectInput({ value, onChange, options }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,outline:"none",fontFamily:"inherit",cursor:"pointer"}}>
      {options.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function Btn({ children, onClick, variant="primary", icon:Icon, small }) {
  const s={
    primary:{background:`linear-gradient(135deg,${V[600]},${V[700]})`,color:"#fff",border:"none",shadow:`0 2px 8px ${V[400]}55`},
    ghost:  {background:"transparent",color:"#6b7280",border:"1.5px solid #e5e7eb",shadow:"none"},
    light:  {background:V[50],color:V[700],border:`1.5px solid ${V[200]}`,shadow:"none"},
    danger: {background:"#fef2f2",color:"#dc2626",border:"1.5px solid #fecaca",shadow:"none"},
  }[variant];
  return (
    <button onClick={onClick} style={{display:"inline-flex",alignItems:"center",gap:7,padding:small?"7px 14px":"10px 18px",borderRadius:10,border:s.border,background:s.background,color:s.color,fontSize:small?12:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",boxShadow:s.shadow,transition:"all .15s",whiteSpace:"nowrap"}}
      onMouseEnter={e=>{e.currentTarget.style.opacity=".85";e.currentTarget.style.transform="translateY(-1px)";}}
      onMouseLeave={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.transform="translateY(0)";}}>
      {Icon&&<Icon size={14} strokeWidth={2.2}/>}{children}
    </button>
  );
}

function DonutChart({ counts, total, passRate }) {
  const size=148,cx=74,cy=74,r=54,sw=16,circ=2*Math.PI*r;
  const statuses=["Passed","Failed","In Progress","Blocked","Not Run"];
  let offset=0;
  const segs=statuses.map(s=>{
    const dash=total?counts[s]/total*circ:0;
    const seg={s,dash,offset};
    offset+=dash;
    return seg;
  });
  return (
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={V[100]} strokeWidth={sw}/>
        {segs.map(seg=>(
          <circle key={seg.s} cx={cx} cy={cy} r={r} fill="none"
            stroke={STATUS_CONFIG[seg.s].color} strokeWidth={sw} strokeLinecap="round"
            strokeDasharray={`${Math.max(seg.dash-2,0)} ${circ}`}
            strokeDashoffset={-seg.offset}/>
        ))}
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <div style={{fontSize:26,fontWeight:800,color:V[700],fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{passRate}%</div>
        <div style={{fontSize:10,color:"#9ca3af",marginTop:3,fontWeight:500,letterSpacing:".05em",textTransform:"uppercase"}}>Pass Rate</div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function QAApp() {
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [regressionRuns, setRegressionRuns] = useState(INITIAL_RUNS);
  const [activeRunId, setActiveRunId] = useState(null);
  const [showLogRun, setShowLogRun] = useState(false);
  const [newRun, setNewRun] = useState({name:"",environment:"Production",runBy:"Mia",notes:"",results:{}});
  const [activeProjectId, setActiveProjectId] = useState("p1"); // null = All Projects
  const [view, setView] = useState("dashboard");
  const [activeSuite, setActiveSuite] = useState(null);
  const [activeCase, setActiveCase] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddSuite, setShowAddSuite] = useState(false);
  const [showAddCase, setShowAddCase] = useState(false);
  const [newProject, setNewProject] = useState({name:"",url:"",description:"",colorIdx:0});
  const [newSuite, setNewSuite] = useState({name:"",tag:""});
  const [newCase, setNewCase] = useState({title:"",priority:"Medium",assignee:"Mia",status:"Not Run"});
  const [toast, setToast] = useState(null);

  const activeProject = activeProjectId ? projects.find(p=>p.id===activeProjectId) : null;
  const suites = activeProject ? activeProject.suites : [];
  const stats = activeProject
    ? calcStats(activeProject.suites)
    : calcStats(projects.flatMap(p=>p.suites));

  function showToast(msg) { setToast(msg); setTimeout(()=>setToast(null),3000); }

  function switchProject(id) {
    setActiveProjectId(id);
    setProjectDropdownOpen(false);
    setView("dashboard");
    setActiveSuite(null);
    setActiveCase(null);
  }

  // mutations
  function addProject() {
    if (!newProject.name.trim()) return;
    const p={id:uid(),...newProject,suites:[]};
    setProjects(prev=>[...prev,p]);
    switchProject(p.id);
    setNewProject({name:"",url:"",description:"",colorIdx:0});
    setShowAddProject(false);
    showToast(`Project "${p.name}" created`);
  }

  function addSuite() {
    if (!newSuite.name.trim()||!activeProject) return;
    const s={id:uid(),name:newSuite.name,tag:newSuite.tag||"General",progress:0,cases:[]};
    setProjects(prev=>prev.map(p=>p.id!==activeProjectId?p:{...p,suites:[...p.suites,s]}));
    setNewSuite({name:"",tag:""});
    setShowAddSuite(false);
    showToast(`Suite "${s.name}" created`);
  }

  function addCase() {
    if (!newCase.title.trim()||!activeSuite||!activeProject) return;
    const c={id:uid(),...newCase,steps:[]};
    setProjects(prev=>prev.map(p=>p.id!==activeProjectId?p:{
      ...p,suites:p.suites.map(s=>s.id!==activeSuite.id?s:{...s,cases:[...s.cases,c]})
    }));
    setShowAddCase(false);
    setActiveCase(c);
    setNewCase({title:"",priority:"Medium",assignee:"Mia",status:"Not Run"});
    showToast("Test case added");
  }

  function updateCaseStatus(suiteId, caseId, status) {
    setProjects(prev=>prev.map(p=>p.id!==activeProjectId?p:{
      ...p,suites:p.suites.map(s=>{
        if (s.id!==suiteId) return s;
        const cases=s.cases.map(c=>c.id===caseId?{...c,status}:c);
        const passed=cases.filter(c=>c.status==="Passed").length;
        return {...s,cases,progress:cases.length?Math.round(passed/cases.length*100):0};
      })
    }));
    setActiveCase(p=>p?.id===caseId?{...p,status}:p);
  }

  function addStep(suiteId, caseId) {
    const step={id:uid(),action:"",expected:"",status:"Not Run"};
    setProjects(prev=>prev.map(p=>p.id!==activeProjectId?p:{
      ...p,suites:p.suites.map(s=>s.id!==suiteId?s:{...s,cases:s.cases.map(c=>c.id!==caseId?c:{...c,steps:[...c.steps,step]})})
    }));
    setActiveCase(p=>p?{...p,steps:[...(p.steps||[]),step]}:p);
  }

  function updateStep(suiteId, caseId, stepId, field, val) {
    setProjects(prev=>prev.map(p=>p.id!==activeProjectId?p:{
      ...p,suites:p.suites.map(s=>s.id!==suiteId?s:{...s,cases:s.cases.map(c=>c.id!==caseId?c:{...c,steps:c.steps.map(st=>st.id!==stepId?st:{...st,[field]:val})})})
    }));
    setActiveCase(p=>p?{...p,steps:p.steps.map(st=>st.id!==stepId?st:{...st,[field]:val})}:p);
  }

  function deleteStep(suiteId, caseId, stepId) {
    setProjects(prev=>prev.map(p=>p.id!==activeProjectId?p:{
      ...p,suites:p.suites.map(s=>s.id!==suiteId?s:{...s,cases:s.cases.map(c=>c.id!==caseId?c:{...c,steps:c.steps.filter(st=>st.id!==stepId)})})
    }));
    setActiveCase(p=>p?{...p,steps:p.steps.filter(st=>st.id!==stepId)}:p);
  }

  function addRun() {
    if (!newRun.name.trim() || !activeProjectId) return;
    const now = new Date();
    const r = {
      id: uid(),
      name: newRun.name,
      projectId: activeProjectId,
      runBy: newRun.runBy,
      date: now.toISOString().slice(0,10),
      time: now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}),
      environment: newRun.environment,
      notes: newRun.notes,
      results: {...newRun.results},
    };
    setRegressionRuns(prev=>[r,...prev]);
    setActiveRunId(r.id);
    setNewRun({name:"",environment:"Production",runBy:"Mia",notes:"",results:{}});
    setShowLogRun(false);
    showToast(`Run "${r.name}" logged`);
  }

  const currentSD = activeSuite ? suites.find(s=>s.id===activeSuite.id) : null;

  const NAV = [
    {id:"dashboard",  icon:LayoutDashboard, label:"Dashboard"},
    {id:"suites",     icon:FlaskConical,    label:"Test Suites"},
    {id:"regression", icon:PlayCircle,      label:"Regression Runs"},
    {id:"activity",   icon:Activity,        label:"Activity"},
    {id:"analytics",  icon:BarChart3,       label:"Analytics"},
  ];

  // ── Regression Runs View ─────────────────────────────────────────────────────
  const RegressionRunsView = () => {
    const projectRuns = activeProject
      ? regressionRuns.filter(r=>r.projectId===activeProjectId)
      : regressionRuns;
    const activeRun = activeRunId ? projectRuns.find(r=>r.id===activeRunId) : null;

    const TrendBar = ({ runs }) => {
      const pts = [...runs].reverse().slice(-7);
      return (
        <div style={{display:"flex",gap:3,alignItems:"flex-end",height:28}}>
          {pts.map((run,i)=>{
            const s=calcRunStats(run);
            const h=Math.max(4,Math.round(s.passRate/100*28));
            const c=s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626";
            return <div key={i} title={`${run.date}: ${s.passRate}%`} style={{width:8,height:h,borderRadius:3,background:c,opacity:.85}}/>;
          })}
        </div>
      );
    };

    if (activeRun) {
      const s = calcRunStats(activeRun);
      const proj = projects.find(p=>p.id===activeRun.projectId);
      const groupedBySuite = proj ? proj.suites.map(su=>({
        suite: su,
        cases: su.cases.filter(c=>Object.prototype.hasOwnProperty.call(activeRun.results,c.id))
      })).filter(g=>g.cases.length>0) : [];

      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <button onClick={()=>setActiveRunId(null)} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:16,padding:0}}><ChevronLeft size={14}/>Back to Runs</button>
          <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:18,padding:26,marginBottom:20,boxShadow:"0 2px 16px rgba(100,49,208,.06)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                  <div style={{width:38,height:38,borderRadius:10,background:V[100],display:"flex",alignItems:"center",justifyContent:"center"}}><PlayCircle size={18} color={V[600]} strokeWidth={2}/></div>
                  <div>
                    <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:800,color:V[950]}}>{activeRun.name}</h1>
                    <div style={{display:"flex",gap:12,marginTop:4,fontSize:11,color:"#9ca3af",flexWrap:"wrap"}}>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><CalendarDays size={11}/>{activeRun.date} · {activeRun.time}</span>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><Users size={11}/>{activeRun.runBy}</span>
                      <span style={{display:"flex",alignItems:"center",gap:4}}><Zap size={11}/>{activeRun.environment}</span>
                    </div>
                  </div>
                </div>
                {activeRun.notes&&<div style={{fontSize:13,color:"#6b7280",background:"#f9fafb",borderRadius:8,padding:"8px 12px",border:"1px solid #e5e7eb",maxWidth:480}}>{activeRun.notes}</div>}
              </div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                {[
                  {label:"Pass Rate",val:`${s.passRate}%`,color:s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626"},
                  {label:"Passed",val:s.passed,color:"#16a34a"},
                  {label:"Failed",val:s.failed,color:"#dc2626"},
                  {label:"Total",val:s.total,color:V[700]},
                ].map(k=>(
                  <div key={k.label} style={{textAlign:"center",background:"#fafafa",border:"1px solid #e5e7eb",borderRadius:12,padding:"12px 18px",minWidth:70}}>
                    <div style={{fontSize:22,fontWeight:800,color:k.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{k.val}</div>
                    <div style={{fontSize:11,color:"#9ca3af",marginTop:4,fontWeight:500}}>{k.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {groupedBySuite.map(({suite,cases})=>(
            <div key={suite.id} style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:22,marginBottom:14,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                <span style={{fontFamily:"'Outfit',sans-serif",fontSize:15,fontWeight:700,color:V[900]}}>{suite.name}</span>
                <span style={{fontSize:10,background:V[50],color:V[700],padding:"3px 10px",borderRadius:99,fontWeight:700,letterSpacing:".05em",textTransform:"uppercase",border:`1px solid ${V[200]}`}}>{suite.tag}</span>
                <span style={{fontSize:11,color:"#9ca3af",marginLeft:"auto"}}>{cases.length} cases</span>
              </div>
              {cases.map(c=>{
                const resultStatus=activeRun.results[c.id]||"Not Run";
                const cfg=STATUS_CONFIG[resultStatus];
                const Icon=cfg.icon;
                return (
                  <div key={c.id} style={{display:"flex",alignItems:"center",gap:14,padding:"10px 14px",borderRadius:10,marginBottom:6,background:cfg.bg,border:`1px solid ${cfg.border}`}}>
                    <Icon size={15} color={cfg.color} strokeWidth={2}/>
                    <span style={{flex:1,fontSize:13,color:"#111827",fontWeight:500}}>{c.title}</span>
                    <PriorityBadge priority={c.priority}/>
                    <Avatar name={c.assignee} size={24}/>
                    <StatusBadge status={resultStatus}/>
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
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
          <div>
            <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],letterSpacing:"-.02em"}}>Regression Runs</h1>
            <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{projectRuns.length} run{projectRuns.length!==1?"s":""} recorded{activeProject?` · ${activeProject.name}`:""}</p>
          </div>
          {activeProject&&<Btn onClick={()=>setShowLogRun(true)} icon={PlayCircle}>Log New Run</Btn>}
        </div>

        {projectRuns.length>=2&&(
          <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:22,marginBottom:20,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
            <div style={{fontSize:13,fontWeight:700,color:V[900],marginBottom:14,display:"flex",alignItems:"center",gap:8}}><TrendingUp size={15} color={V[600]} strokeWidth={2}/> Pass Rate Trend</div>
            <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
              {(activeProject?[{proj:activeProject,runs:projectRuns}]:projects.map(p=>({proj:p,runs:regressionRuns.filter(r=>r.projectId===p.id)}))).filter(x=>x.runs.length>0).map(({proj,runs})=>{
                const latest=calcRunStats(runs[0]);
                const prev=runs[1]?calcRunStats(runs[1]):null;
                const delta=prev?latest.passRate-prev.passRate:0;
                return (
                  <div key={proj.id} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 18px",background:"#fafafa",borderRadius:12,border:`1px solid ${V[100]}`,flex:"1 1 200px"}}>
                    <ProjectIcon colorIdx={proj.colorIdx} size={30}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:600,color:V[800],marginBottom:6}}>{proj.name}</div>
                      <TrendBar runs={runs}/>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:22,fontWeight:800,fontFamily:"'Outfit',sans-serif",color:latest.passRate>=70?"#16a34a":latest.passRate>=40?"#d97706":"#dc2626",lineHeight:1}}>{latest.passRate}%</div>
                      {prev&&<div style={{fontSize:11,color:delta>0?"#16a34a":delta<0?"#dc2626":"#9ca3af",fontWeight:600,marginTop:3,display:"flex",alignItems:"center",gap:2,justifyContent:"flex-end"}}>
                        {delta>0?<ChevronUp size={12}/>:delta<0?<ChevronDown size={12}/>:null}{delta!==0?`${Math.abs(delta)}%`:"—"}
                      </div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {projectRuns.length===0?(
          <div style={{background:"#fff",border:`2px dashed ${V[200]}`,borderRadius:16,padding:"48px 24px",textAlign:"center"}}>
            <PlayCircle size={40} strokeWidth={1.2} style={{margin:"0 auto 12px",display:"block",color:V[300]}}/>
            <div style={{fontSize:16,fontWeight:700,color:V[700],marginBottom:6}}>No runs logged yet</div>
            <div style={{fontSize:13,color:"#9ca3af",marginBottom:20}}>Log a regression run to start tracking quality over time</div>
            {activeProject&&<Btn onClick={()=>setShowLogRun(true)} icon={PlayCircle}>Log First Run</Btn>}
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {projectRuns.map(run=>{
              const s=calcRunStats(run);
              const proj=projects.find(p=>p.id===run.projectId);
              return (
                <div key={run.id} onClick={()=>setActiveRunId(run.id)}
                  style={{background:"#fff",border:`1.5px solid ${V[100]}`,borderRadius:14,padding:"16px 20px",cursor:"pointer",transition:"all .18s",boxShadow:"0 2px 8px rgba(100,49,208,.04)",display:"flex",alignItems:"center",gap:16}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.boxShadow=`0 6px 24px rgba(100,49,208,.1)`;e.currentTarget.style.transform="translateY(-1px)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.boxShadow="0 2px 8px rgba(100,49,208,.04)";e.currentTarget.style.transform="";}}>
                  <div style={{width:50,height:50,borderRadius:"50%",border:`3px solid ${s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626"}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:s.passRate>=70?"#f0fdf4":s.passRate>=40?"#fffbeb":"#fef2f2"}}>
                    <span style={{fontSize:13,fontWeight:800,color:s.passRate>=70?"#16a34a":s.passRate>=40?"#d97706":"#dc2626",fontFamily:"'Outfit',sans-serif"}}>{s.passRate}%</span>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                      <span style={{fontFamily:"'Outfit',sans-serif",fontSize:14,fontWeight:700,color:V[950]}}>{run.name}</span>
                      <span style={{fontSize:10,background:"#f0fdf4",color:"#16a34a",padding:"2px 8px",borderRadius:99,fontWeight:600,border:"1px solid #bbf7d0"}}>{run.environment}</span>
                      {!activeProject&&proj&&<span style={{fontSize:10,background:V[50],color:V[600],padding:"2px 8px",borderRadius:99,fontWeight:600,border:`1px solid ${V[200]}`}}>{proj.name}</span>}
                    </div>
                    <div style={{display:"flex",gap:12,fontSize:11,color:"#9ca3af",flexWrap:"wrap"}}>
                      <span style={{display:"flex",alignItems:"center",gap:3}}><CalendarDays size={10}/>{run.date} · {run.time}</span>
                      <span style={{display:"flex",alignItems:"center",gap:3}}><Users size={10}/>{run.runBy}</span>
                      <span style={{display:"flex",alignItems:"center",gap:3,color:"#16a34a",fontWeight:600}}><CheckCircle2 size={10}/>{s.passed} passed</span>
                      {s.failed>0&&<span style={{display:"flex",alignItems:"center",gap:3,color:"#dc2626",fontWeight:600}}><XCircle size={10}/>{s.failed} failed</span>}
                      {s.blocked>0&&<span style={{display:"flex",alignItems:"center",gap:3,color:V[600],fontWeight:600}}><ShieldAlert size={10}/>{s.blocked} blocked</span>}
                      <span style={{display:"flex",alignItems:"center",gap:3}}><Timer size={10}/>{s.total} cases</span>
                    </div>
                    {run.notes&&<div style={{fontSize:11,color:"#9ca3af",marginTop:4,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:500}}>{run.notes}</div>}
                  </div>
                  <div style={{display:"flex",gap:3,flexShrink:0}}>
                    {Object.values(run.results).slice(0,12).map((v,i)=>{
                      const c=STATUS_CONFIG[v]?.color||"#e5e7eb";
                      return <div key={i} style={{width:6,height:6,borderRadius:2,background:c}}/>;
                    })}
                  </div>
                  <ChevronRight size={16} color="#d1d5db"/>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // ── All Projects overview ──────────────────────────────────────────────────
  const AllProjectsView = () => {
    const gs = calcStats(projects.flatMap(p=>p.suites));
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <div style={{marginBottom:28}}>
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],letterSpacing:"-.02em"}}>All Projects</h1>
          <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{projects.length} projects · {gs.total} test cases total</p>
        </div>

        {/* Global KPIs */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:24}}>
          {Object.entries(STATUS_CONFIG).map(([status,cfg])=>{
            const Icon=cfg.icon; const n=gs.counts[status];
            return (
              <div key={status} style={{background:"#fff",borderRadius:14,padding:"18px 20px",border:`1px solid ${V[100]}`,boxShadow:"0 2px 12px rgba(100,49,208,.04)",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:cfg.color,borderRadius:"14px 14px 0 0"}}/>
                <div style={{width:36,height:36,borderRadius:10,background:cfg.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12,border:`1px solid ${cfg.border}`}}>
                  <Icon size={17} color={cfg.color} strokeWidth={2}/>
                </div>
                <div style={{fontSize:28,fontWeight:800,color:cfg.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{n}</div>
                <div style={{fontSize:12,color:"#374151",marginTop:5,fontWeight:500}}>{cfg.label}</div>
              </div>
            );
          })}
        </div>

        {/* Project cards */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16,marginBottom:8}}>
          {projects.map(proj=>{
            const ps=calcStats(proj.suites);
            const col=PROJECT_COLORS[proj.colorIdx%PROJECT_COLORS.length];
            return (
              <div key={proj.id} onClick={()=>switchProject(proj.id)}
                style={{background:"#fff",border:`1.5px solid ${V[100]}`,borderRadius:16,padding:24,cursor:"pointer",transition:"all .2s",boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 8px 28px rgba(100,49,208,.12)`;}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 2px 12px rgba(100,49,208,.04)";}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:42,height:42,borderRadius:11,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 12px ${col.dot}44`}}>
                      <FolderKanban size={21} color="#fff" strokeWidth={2}/>
                    </div>
                    <div>
                      <div style={{fontFamily:"'Outfit',sans-serif",fontSize:15,fontWeight:700,color:V[950]}}>{proj.name}</div>
                      <div style={{fontSize:11,color:"#9ca3af",display:"flex",alignItems:"center",gap:4,marginTop:2}}><Globe size={10}/>{proj.url}</div>
                    </div>
                  </div>
                  <div style={{fontSize:24,fontWeight:800,fontFamily:"'Outfit',sans-serif",color:ps.passRate>=70?"#16a34a":ps.passRate>=40?"#d97706":"#dc2626"}}>{ps.passRate}%</div>
                </div>
                <ProgressBar value={ps.passRate} height={6}/>
                <div style={{display:"flex",gap:12,marginTop:12,fontSize:11,alignItems:"center"}}>
                  <span style={{color:"#16a34a",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><CheckCircle2 size={11}/>{ps.counts.Passed}</span>
                  {ps.counts.Failed>0&&<span style={{color:"#dc2626",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><XCircle size={11}/>{ps.counts.Failed}</span>}
                  {ps.counts.Blocked>0&&<span style={{color:V[700],fontWeight:600,display:"flex",alignItems:"center",gap:3}}><ShieldAlert size={11}/>{ps.counts.Blocked}</span>}
                  <span style={{color:"#d1d5db",marginLeft:"auto"}}>{ps.total} cases · {proj.suites.length} suites</span>
                </div>
              </div>
            );
          })}
          {/* New project card */}
          <div onClick={()=>setShowAddProject(true)}
            style={{background:"transparent",border:`2px dashed ${V[200]}`,borderRadius:16,padding:24,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:10,color:V[400],minHeight:130,transition:"all .2s"}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=V[400];e.currentTarget.style.color=V[600];e.currentTarget.style.background=V[50];}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=V[200];e.currentTarget.style.color=V[400];e.currentTarget.style.background="transparent";}}>
            <div style={{width:40,height:40,borderRadius:11,border:"2px dashed currentColor",display:"flex",alignItems:"center",justifyContent:"center"}}><Plus size={20} strokeWidth={2}/></div>
            <span style={{fontSize:13,fontWeight:600}}>New Project</span>
          </div>
        </div>
      </div>
    );
  };

  // ── Project Dashboard ──────────────────────────────────────────────────────
  const ProjectDashboard = () => {
    const col = PROJECT_COLORS[activeProject.colorIdx%PROJECT_COLORS.length];
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28}}>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <div style={{width:52,height:52,borderRadius:14,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 4px 16px ${col.dot}44`}}>
              <FolderKanban size={26} color="#fff" strokeWidth={1.8}/>
            </div>
            <div>
              <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],letterSpacing:"-.02em"}}>{activeProject.name}</h1>
              <div style={{display:"flex",alignItems:"center",gap:10,marginTop:5}}>
                <span style={{fontSize:12,color:"#9ca3af",display:"flex",alignItems:"center",gap:4}}><Globe size={12}/>{activeProject.url}</span>
                <span style={{fontSize:12,color:"#9ca3af"}}>· {suites.length} suites · {stats.total} cases</span>
              </div>
            </div>
          </div>
          <Btn onClick={()=>setShowAddSuite(true)} icon={Plus} small>New Suite</Btn>
        </div>

        {/* KPIs */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:22}}>
          {Object.entries(STATUS_CONFIG).map(([status,cfg])=>{
            const Icon=cfg.icon; const n=stats.counts[status];
            const pct=stats.total?Math.round(n/stats.total*100):0;
            return (
              <div key={status} style={{background:"#fff",borderRadius:14,padding:"18px 20px",border:`1px solid ${V[100]}`,boxShadow:"0 2px 12px rgba(100,49,208,.04)",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:cfg.color,borderRadius:"14px 14px 0 0"}}/>
                <div style={{width:36,height:36,borderRadius:10,background:cfg.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12,border:`1px solid ${cfg.border}`}}><Icon size={17} color={cfg.color} strokeWidth={2}/></div>
                <div style={{fontSize:28,fontWeight:800,color:cfg.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{n}</div>
                <div style={{fontSize:12,color:"#374151",marginTop:5,fontWeight:500}}>{cfg.label}</div>
                <div style={{fontSize:10,color:"#9ca3af",marginTop:2}}>{pct}% of total</div>
              </div>
            );
          })}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"340px 1fr",gap:20,marginBottom:20}}>
          {/* Donut */}
          <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
            <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:20}}>Execution Overview</div>
            <div style={{display:"flex",alignItems:"center",gap:22}}>
              <DonutChart counts={stats.counts} total={stats.total} passRate={stats.passRate}/>
              <div style={{flex:1}}>
                {Object.entries(STATUS_CONFIG).map(([s,cfg])=>{
                  const n=stats.counts[s]; const pct=stats.total?Math.round(n/stats.total*100):0;
                  const Icon=cfg.icon;
                  return (
                    <div key={s} style={{display:"flex",alignItems:"center",gap:8,marginBottom:9,padding:"6px 8px",borderRadius:8,background:cfg.bg}}>
                      <Icon size={13} color={cfg.color} strokeWidth={2}/>
                      <span style={{fontSize:12,color:"#374151",flex:1,fontWeight:500}}>{s}</span>
                      <span style={{fontSize:12,fontWeight:700,color:cfg.color}}>{n}</span>
                      <span style={{fontSize:10,color:"#9ca3af"}}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Suite progress */}
          <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontSize:14,fontWeight:700,color:V[900]}}>Suite Progress</div>
              <button onClick={()=>{setView("suites");setActiveSuite(null);}} style={{display:"flex",alignItems:"center",gap:4,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>View all <ArrowRight size={12}/></button>
            </div>
            {suites.map(suite=>{
              const passed=suite.cases.filter(c=>c.status==="Passed").length;
              const failed=suite.cases.filter(c=>c.status==="Failed").length;
              return (
                <div key={suite.id} style={{marginBottom:16,paddingBottom:16,borderBottom:`1px solid ${V[50]}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:13,color:V[900],fontWeight:600}}>{suite.name}</span>
                      <span style={{fontSize:10,background:V[50],color:V[600],padding:"2px 8px",borderRadius:99,fontWeight:600,border:`1px solid ${V[200]}`}}>{suite.tag}</span>
                    </div>
                    <div style={{display:"flex",gap:8,fontSize:11}}>
                      <span style={{color:"#16a34a",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><CheckCircle2 size={11}/>{passed}</span>
                      {failed>0&&<span style={{color:"#dc2626",fontWeight:600,display:"flex",alignItems:"center",gap:3}}><XCircle size={11}/>{failed}</span>}
                    </div>
                  </div>
                  <ProgressBar value={suite.progress} height={7}/>
                  <div style={{fontSize:10,color:"#9ca3af",marginTop:4}}>{suite.progress}% · {suite.cases.length} cases</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Failures */}
        <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:24,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}>
            <div style={{width:30,height:30,borderRadius:8,background:"#fef2f2",display:"flex",alignItems:"center",justifyContent:"center"}}><AlertTriangle size={15} color="#dc2626" strokeWidth={2}/></div>
            <div style={{fontSize:14,fontWeight:700,color:V[900]}}>Needs Attention</div>
          </div>
          {suites.flatMap(s=>s.cases.filter(c=>c.status==="Failed"||c.status==="Blocked").map(c=>({...c,suiteName:s.name,suiteId:s.id}))).length===0
            ? <div style={{textAlign:"center",padding:"28px 0",color:"#9ca3af"}}><CheckCircle2 size={30} color="#16a34a" strokeWidth={1.5} style={{margin:"0 auto 8px",display:"block"}}/><div style={{fontSize:14,fontWeight:500}}>No failures or blockers</div></div>
            : suites.flatMap(s=>s.cases.filter(c=>c.status==="Failed"||c.status==="Blocked").map(c=>({...c,suiteName:s.name,suiteId:s.id}))).map(c=>(
              <div key={c.id} onClick={()=>{setActiveSuite({id:c.suiteId,name:c.suiteName});setActiveCase(c);setView("suites");}}
                style={{display:"flex",alignItems:"center",gap:14,padding:"11px 14px",background:"#fafafa",borderRadius:10,cursor:"pointer",border:"1.5px solid transparent",transition:"all .15s",marginBottom:7}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[200];e.currentTarget.style.background=V[50];}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor="transparent";e.currentTarget.style.background="#fafafa";}}>
                <StatusBadge status={c.status}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,color:"#111827",fontWeight:500}}>{c.title}</div>
                  <div style={{fontSize:11,color:"#9ca3af",marginTop:2}}>{c.suiteName}</div>
                </div>
                <PriorityBadge priority={c.priority}/>
                <Avatar name={c.assignee} size={26}/>
                <ChevronRight size={14} color="#d1d5db"/>
              </div>
            ))
          }
        </div>
      </div>
    );
  };

  return (
    <div style={{display:"flex",height:"100vh",background:"#f8f7ff",color:"#111827",fontFamily:"'DM Sans','Segoe UI',sans-serif",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;} ::-webkit-scrollbar-track{background:#f4f4fe;} ::-webkit-scrollbar-thumb{background:#dcd8fc;border-radius:99px;}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      `}</style>

      {/* ── SIDEBAR ── */}
      <aside style={{width:240,background:"#fff",borderRight:`1px solid ${V[100]}`,display:"flex",flexDirection:"column",flexShrink:0}}>

        {/* Project switcher */}
        <div style={{padding:"14px 12px",borderBottom:`1px solid ${V[100]}`,position:"relative"}}>
          <button onClick={()=>setProjectDropdownOpen(o=>!o)}
            style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,border:`1.5px solid ${projectDropdownOpen?V[300]:V[100]}`,background:projectDropdownOpen?V[50]:"#fff",cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all .15s"}}>
            {activeProject
              ? <ProjectIcon colorIdx={activeProject.colorIdx} size={24}/>
              : <div style={{width:24,height:24,borderRadius:7,background:`linear-gradient(135deg,${V[500]},${V[700]})`,display:"flex",alignItems:"center",justifyContent:"center"}}><Layers size={12} color="#fff"/></div>
            }
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:700,color:V[950],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{activeProject?activeProject.name:"All Projects"}</div>
              <div style={{fontSize:10,color:"#9ca3af"}}>{activeProject?activeProject.url:`${projects.length} projects`}</div>
            </div>
            <ChevronDown size={14} color="#9ca3af" style={{flexShrink:0,transform:projectDropdownOpen?"rotate(180deg)":"none",transition:"transform .2s"}}/>
          </button>

          {projectDropdownOpen&&(
            <div style={{position:"absolute",top:"calc(100% - 4px)",left:12,right:12,background:"#fff",border:`1px solid ${V[200]}`,borderRadius:12,boxShadow:`0 8px 32px rgba(100,49,208,.18)`,zIndex:200,overflow:"hidden",animation:"fadeIn .15s ease"}}>
              {/* All projects */}
              <button onClick={()=>switchProject(null)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 14px",border:"none",background:!activeProjectId?V[50]:"#fff",cursor:"pointer",fontFamily:"inherit",borderBottom:`1px solid ${V[50]}`}}>
                <div style={{width:22,height:22,borderRadius:6,background:`linear-gradient(135deg,${V[500]},${V[700]})`,display:"flex",alignItems:"center",justifyContent:"center"}}><Layers size={10} color="#fff"/></div>
                <div style={{flex:1,textAlign:"left"}}>
                  <div style={{fontSize:12,fontWeight:600,color:V[950]}}>All Projects</div>
                  <div style={{fontSize:10,color:"#9ca3af"}}>{projects.length} projects</div>
                </div>
                {!activeProjectId&&<CheckCircle2 size={13} color={V[600]} strokeWidth={2}/>}
              </button>

              <div style={{padding:"4px 10px 2px",fontSize:9,color:V[400],fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",background:"#fafafa"}}>Projects</div>

              {projects.map(proj=>{
                const ps=calcStats(proj.suites);
                return (
                  <button key={proj.id} onClick={()=>switchProject(proj.id)}
                    style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 14px",border:"none",background:activeProjectId===proj.id?V[50]:"#fff",cursor:"pointer",fontFamily:"inherit"}}>
                    <ProjectIcon colorIdx={proj.colorIdx} size={22}/>
                    <div style={{flex:1,textAlign:"left",minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:600,color:V[950],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{proj.name}</div>
                      <div style={{fontSize:10,color:"#9ca3af"}}>{ps.total} cases · {ps.passRate}% pass</div>
                    </div>
                    {activeProjectId===proj.id&&<CheckCircle2 size={13} color={V[600]} strokeWidth={2}/>}
                  </button>
                );
              })}

              <div style={{padding:"8px 14px",borderTop:`1px solid ${V[100]}`}}>
                <button onClick={()=>{setShowAddProject(true);setProjectDropdownOpen(false);}}
                  style={{width:"100%",display:"flex",alignItems:"center",gap:7,padding:"7px 10px",borderRadius:8,border:`1.5px dashed ${V[200]}`,background:"transparent",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.background=V[50];e.currentTarget.style.borderColor=V[400];}}
                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor=V[200];}}>
                  <Plus size={13} strokeWidth={2.5}/> New Project
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{padding:"14px 12px",flex:1,overflowY:"auto"}}>
          {NAV.map(item=>{
            const active=view===item.id&&!activeSuite;
            const Icon=item.icon;
            return (
              <button key={item.id} onClick={()=>{setView(item.id);setActiveSuite(null);setActiveCase(null);}}
                style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:9,border:"none",cursor:"pointer",background:active?V[50]:"transparent",color:active?V[700]:"#9ca3af",fontSize:13,fontWeight:active?600:500,textAlign:"left",marginBottom:2,transition:"all .15s",boxShadow:active?`inset 3px 0 0 ${V[500]}`:"none"}}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background=V[50];e.currentTarget.style.color=V[600];}}}
                onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#9ca3af";}}}>
                <Icon size={15} strokeWidth={active?2.2:1.8}/>{item.label}
              </button>
            );
          })}

          {activeProject&&(
            <>
              <div style={{margin:"18px 0 8px 12px",fontSize:10,color:V[400],fontWeight:700,letterSpacing:".1em",textTransform:"uppercase"}}>Suites</div>
              {suites.map(suite=>{
                const active=activeSuite?.id===suite.id;
                const dot=suite.progress>=70?"#16a34a":suite.progress>=40?"#d97706":"#dc2626";
                return (
                  <button key={suite.id} onClick={()=>{setView("suites");setActiveSuite(suite);setActiveCase(null);}}
                    style={{width:"100%",display:"flex",alignItems:"center",gap:9,padding:"8px 12px",borderRadius:9,border:"none",cursor:"pointer",background:active?V[50]:"transparent",color:active?V[800]:"#6b7280",fontSize:12,fontWeight:active?600:400,textAlign:"left",marginBottom:1,transition:"all .15s",boxShadow:active?`inset 3px 0 0 ${V[500]}`:"none"}}
                    onMouseEnter={e=>{if(!active){e.currentTarget.style.background=V[50];e.currentTarget.style.color=V[700];}}}
                    onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#6b7280";}}}>
                    <div style={{width:7,height:7,borderRadius:"50%",background:dot,flexShrink:0}}/>
                    <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{suite.name}</span>
                    <span style={{fontSize:10,color:active?V[500]:"#d1d5db",fontWeight:600}}>{suite.progress}%</span>
                  </button>
                );
              })}
              <button onClick={()=>setShowAddSuite(true)}
                style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:9,border:`1.5px dashed ${V[200]}`,cursor:"pointer",background:"transparent",color:V[400],fontSize:12,marginTop:8,fontFamily:"inherit",transition:"all .15s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=V[400];e.currentTarget.style.color=V[600];e.currentTarget.style.background=V[50];}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=V[200];e.currentTarget.style.color=V[400];e.currentTarget.style.background="transparent";}}>
                <Plus size={13} strokeWidth={2.5}/> Add Suite
              </button>
            </>
          )}
        </nav>

        <div style={{padding:16,borderTop:`1px solid ${V[100]}`}}>
          <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:10,background:V[50]}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:`linear-gradient(135deg,${V[500]},${V[700]})`,display:"flex",alignItems:"center",justifyContent:"center"}}><Users size={14} color="#fff" strokeWidth={2}/></div>
            <div><div style={{fontSize:12,fontWeight:600,color:V[800]}}>Team Workspace</div><div style={{fontSize:10,color:V[400]}}>4 members active</div></div>
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>

        {/* Topbar */}
        <header style={{padding:"0 28px",height:62,display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${V[100]}`,background:"#fff",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13,color:"#9ca3af"}}>
            {!activeProject
              ? <span style={{color:V[800],fontWeight:600}}>All Projects</span>
              : activeSuite
                ? <>
                    <button onClick={()=>{setActiveSuite(null);setView("suites");setActiveCase(null);}} style={{background:"none",border:"none",color:V[500],cursor:"pointer",fontSize:13,fontWeight:500,padding:0,fontFamily:"inherit"}}>Suites</button>
                    <ChevronRight size={14}/>
                    {activeCase
                      ? <><button onClick={()=>setActiveCase(null)} style={{background:"none",border:"none",color:V[500],cursor:"pointer",fontSize:13,fontWeight:500,padding:0,fontFamily:"inherit"}}>{activeSuite.name}</button><ChevronRight size={14}/><span style={{color:V[800],fontWeight:600,maxWidth:300,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{activeCase.title}</span></>
                      : <span style={{color:V[800],fontWeight:600}}>{activeSuite.name}</span>
                    }
                  </>
                : <span style={{color:V[800],fontWeight:600}}>{NAV.find(n=>n.id===view)?.label}</span>
            }
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            {/* Project pill */}
            {activeProject&&(
              <div style={{display:"flex",alignItems:"center",gap:7,background:V[50],border:`1px solid ${V[200]}`,borderRadius:99,padding:"4px 12px 4px 7px"}}>
                <ProjectIcon colorIdx={activeProject.colorIdx} size={20}/>
                <span style={{fontSize:12,fontWeight:600,color:V[700]}}>{activeProject.name}</span>
              </div>
            )}
            <div style={{display:"flex",alignItems:"center",gap:8,background:"#f9fafb",border:`1.5px solid ${V[100]}`,borderRadius:10,padding:"7px 14px"}}>
              <Search size={14} color={V[400]} strokeWidth={2}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search cases..."
                style={{background:"none",border:"none",outline:"none",color:"#374151",fontSize:13,width:150,fontFamily:"inherit"}}/>
            </div>
            <div style={{display:"flex"}}>{ASSIGNEES.map((a,i)=><div key={a} style={{marginLeft:i>0?-8:0}}><Avatar name={a}/></div>)}</div>
            <button style={{width:36,height:36,borderRadius:10,background:V[50],border:`1.5px solid ${V[100]}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Bell size={15} color={V[500]} strokeWidth={2}/></button>
            <button style={{width:36,height:36,borderRadius:10,background:V[50],border:`1.5px solid ${V[100]}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Settings size={15} color={V[500]} strokeWidth={2}/></button>
          </div>
        </header>

        <div style={{flex:1,overflow:"auto",padding:28}}>

          {/* All projects dashboard */}
          {!activeProject && view==="dashboard" && <AllProjectsView/>}

          {/* Project dashboard */}
          {activeProject && view==="dashboard" && !activeSuite && <ProjectDashboard/>}

          {/* Suite list */}
          {activeProject && view==="suites" && !activeSuite && (
            <div style={{animation:"slideUp .3s ease"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28}}>
                <div>
                  <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],letterSpacing:"-.02em"}}>Test Suites</h1>
                  <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{suites.length} suites in {activeProject.name}</p>
                </div>
                <Btn onClick={()=>setShowAddSuite(true)} icon={Plus}>New Suite</Btn>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:16}}>
                {suites.map(suite=>{
                  const sc=Object.keys(STATUS_CONFIG).map(s=>({s,n:suite.cases.filter(c=>c.status===s).length}));
                  return (
                    <div key={suite.id} onClick={()=>{setActiveSuite(suite);setActiveCase(null);}}
                      style={{background:"#fff",border:`1.5px solid ${V[100]}`,borderRadius:16,padding:22,cursor:"pointer",transition:"all .2s",boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 8px 28px rgba(100,49,208,.12)`;}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="0 2px 12px rgba(100,49,208,.04)";}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                        <div>
                          <div style={{fontFamily:"'Outfit',sans-serif",fontSize:16,fontWeight:700,color:V[950],marginBottom:6}}>{suite.name}</div>
                          <span style={{fontSize:10,background:V[50],color:V[700],padding:"3px 10px",borderRadius:99,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",border:`1px solid ${V[200]}`}}>{suite.tag}</span>
                        </div>
                        <div style={{fontSize:26,fontWeight:800,fontFamily:"'Outfit',sans-serif",color:suite.progress>=70?"#16a34a":suite.progress>=40?"#d97706":"#dc2626"}}>{suite.progress}%</div>
                      </div>
                      <ProgressBar value={suite.progress} height={6}/>
                      <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
                        {sc.filter(x=>x.n>0).map(({s,n})=>{const Icon=STATUS_CONFIG[s].icon;return(<span key={s} style={{fontSize:11,color:STATUS_CONFIG[s].color,fontWeight:600,display:"flex",alignItems:"center",gap:4}}><Icon size={11} strokeWidth={2}/>{n}</span>);})}
                        <span style={{fontSize:11,color:"#d1d5db",marginLeft:"auto"}}>{suite.cases.length} cases</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Case list */}
          {activeProject && activeSuite && !activeCase && currentSD && (
            <div style={{animation:"slideUp .3s ease"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
                <div>
                  <button onClick={()=>{setActiveSuite(null);setView("suites");}} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:8,padding:0}}><ChevronLeft size={14}/>Back to Suites</button>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:24,fontWeight:800,color:V[950]}}>{currentSD.name}</h1>
                    <span style={{fontSize:10,background:V[50],color:V[700],padding:"4px 12px",borderRadius:99,fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",border:`1px solid ${V[200]}`}}>{currentSD.tag}</span>
                  </div>
                  <p style={{color:"#9ca3af",fontSize:13,marginTop:5}}>{currentSD.cases.length} cases · {currentSD.progress}% complete</p>
                </div>
                <div style={{display:"flex",gap:10,alignItems:"center"}}>
                  <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                    {["All",...Object.keys(STATUS_CONFIG)].map(s=>{
                      const active=filterStatus===s;
                      return(<button key={s} onClick={()=>setFilterStatus(s)} style={{padding:"5px 11px",borderRadius:7,border:`1.5px solid ${active?(STATUS_CONFIG[s]?.border||V[300]):"#e5e7eb"}`,background:active?(STATUS_CONFIG[s]?.bg||V[50]):"#fff",color:active?(STATUS_CONFIG[s]?.color||V[700]):"#9ca3af",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{s}</button>);
                    })}
                  </div>
                  <Btn onClick={()=>setShowAddCase(true)} icon={Plus} small>Add Case</Btn>
                </div>
              </div>

              {/* Stats strip */}
              <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:14,padding:"14px 20px",marginBottom:18,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                  {Object.entries(STATUS_CONFIG).map(([s,cfg])=>{const n=currentSD.cases.filter(c=>c.status===s).length;const Icon=cfg.icon;return(<div key={s} style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:800,color:cfg.color,fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{n}</div><div style={{fontSize:10,color:"#9ca3af",marginTop:3,display:"flex",alignItems:"center",gap:3,justifyContent:"center"}}><Icon size={9} strokeWidth={2}/>{s}</div></div>);})}
                </div>
                <div style={{display:"flex",height:7,borderRadius:99,overflow:"hidden",gap:1.5}}>
                  {Object.entries(STATUS_CONFIG).map(([s,cfg])=>{const n=currentSD.cases.filter(c=>c.status===s).length;const pct=currentSD.cases.length?n/currentSD.cases.length*100:0;return pct>0?<div key={s} style={{width:`${pct}%`,background:cfg.color,borderRadius:2}}/>:null;})}
                </div>
              </div>

              <div style={{display:"grid",gap:8}}>
                {currentSD.cases.filter(c=>c.title.toLowerCase().includes(search.toLowerCase())&&(filterStatus==="All"||c.status===filterStatus)).map((c,idx)=>(
                  <div key={c.id} onClick={()=>setActiveCase(c)}
                    style={{background:"#fff",border:`1.5px solid ${V[100]}`,borderRadius:12,padding:"13px 18px",cursor:"pointer",display:"flex",alignItems:"center",gap:14,transition:"all .15s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=V[300];e.currentTarget.style.boxShadow=`0 4px 16px rgba(100,49,208,.1)`;}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=V[100];e.currentTarget.style.boxShadow="none";}}>
                    <div style={{width:28,height:28,borderRadius:8,background:V[50],display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:V[500],fontWeight:700,flexShrink:0,border:`1px solid ${V[100]}`}}>{idx+1}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,color:"#111827",fontWeight:500,marginBottom:3}}>{c.title}</div>
                      <div style={{display:"flex",gap:10,alignItems:"center"}}>
                        <span style={{fontSize:11,color:"#9ca3af",display:"flex",alignItems:"center",gap:4}}><Users size={10}/>{c.assignee}</span>
                        {c.steps.length>0&&<span style={{fontSize:11,color:"#9ca3af",display:"flex",alignItems:"center",gap:4}}><ListChecks size={10}/>{c.steps.length} steps</span>}
                      </div>
                    </div>
                    <PriorityBadge priority={c.priority}/>
                    <StatusBadge status={c.status}/>
                    <select value={c.status} onClick={e=>e.stopPropagation()} onChange={e=>{e.stopPropagation();updateCaseStatus(currentSD.id,c.id,e.target.value);}}
                      style={{background:"#f9fafb",border:`1.5px solid ${V[100]}`,borderRadius:8,color:"#374151",fontSize:11,padding:"5px 8px",cursor:"pointer",fontFamily:"inherit",outline:"none"}}>
                      {Object.keys(STATUS_CONFIG).map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronRight size={15} color="#d1d5db"/>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Case detail / step editor */}
          {activeProject && activeSuite && activeCase && currentSD && (()=>{
            const cd=currentSD.cases.find(c=>c.id===activeCase.id);
            if (!cd) return null;
            return (
              <div style={{animation:"slideUp .3s ease"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
                  <div>
                    <button onClick={()=>setActiveCase(null)} style={{display:"flex",alignItems:"center",gap:5,background:"none",border:"none",color:V[500],fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginBottom:8,padding:0}}><ChevronLeft size={14}/>Back to {currentSD.name}</button>
                    <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:22,fontWeight:800,color:V[950],maxWidth:600}}>{cd.title}</h1>
                    <div style={{display:"flex",gap:10,alignItems:"center",marginTop:10}}>
                      <StatusBadge status={cd.status} size="md"/>
                      <PriorityBadge priority={cd.priority}/>
                      <span style={{fontSize:12,color:"#9ca3af",display:"flex",alignItems:"center",gap:5}}><Users size={12}/>{cd.assignee}</span>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:10,alignItems:"center",flexShrink:0}}>
                    <span style={{fontSize:12,color:"#9ca3af",fontWeight:500}}>Set status:</span>
                    <select value={cd.status} onChange={e=>updateCaseStatus(currentSD.id,cd.id,e.target.value)}
                      style={{background:"#fff",border:`1.5px solid ${V[200]}`,borderRadius:10,color:"#374151",fontSize:13,padding:"9px 14px",cursor:"pointer",fontFamily:"inherit",outline:"none"}}>
                      {Object.keys(STATUS_CONFIG).map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:26,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:34,height:34,borderRadius:9,background:V[50],display:"flex",alignItems:"center",justifyContent:"center",border:`1px solid ${V[100]}`}}><ListChecks size={16} color={V[600]} strokeWidth={2}/></div>
                      <div><div style={{fontSize:14,fontWeight:700,color:V[900]}}>Test Steps</div><div style={{fontSize:11,color:"#9ca3af"}}>{cd.steps.length} step{cd.steps.length!==1?"s":""}</div></div>
                    </div>
                    <Btn onClick={()=>addStep(currentSD.id,cd.id)} icon={Plus} variant="light" small>Add Step</Btn>
                  </div>

                  {cd.steps.length===0&&(
                    <div style={{textAlign:"center",padding:"48px 0",color:"#9ca3af"}}>
                      <ClipboardList size={36} color={V[200]} strokeWidth={1.5} style={{margin:"0 auto 12px",display:"block"}}/>
                      <div style={{fontSize:14,fontWeight:500,color:"#6b7280"}}>No steps yet</div>
                      <div style={{fontSize:12,marginTop:4}}>Add steps to document the execution procedure</div>
                    </div>
                  )}

                  {cd.steps.length>0&&(
                    <div style={{display:"grid",gridTemplateColumns:"40px 1fr 1fr 140px 40px",gap:10,padding:"0 0 8px",borderBottom:`1px solid ${V[100]}`,marginBottom:6}}>
                      <div/><div style={{fontSize:11,fontWeight:700,color:"#9ca3af",letterSpacing:".06em",textTransform:"uppercase"}}>Action</div>
                      <div style={{fontSize:11,fontWeight:700,color:"#9ca3af",letterSpacing:".06em",textTransform:"uppercase"}}>Expected Result</div>
                      <div style={{fontSize:11,fontWeight:700,color:"#9ca3af",letterSpacing:".06em",textTransform:"uppercase"}}>Status</div><div/>
                    </div>
                  )}

                  {cd.steps.map((step,idx)=>{
                    const scfg=STATUS_CONFIG[step.status]||STATUS_CONFIG["Not Run"];
                    return (
                      <div key={step.id} style={{display:"grid",gridTemplateColumns:"40px 1fr 1fr 140px 40px",gap:10,alignItems:"start",padding:"11px 0",borderBottom:`1px solid ${V[50]}`}}>
                        <div style={{width:26,height:26,borderRadius:7,background:V[50],display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:V[500],fontWeight:700,marginTop:4,border:`1px solid ${V[100]}`,flexShrink:0}}>{idx+1}</div>
                        <textarea value={step.action} onChange={e=>updateStep(currentSD.id,cd.id,step.id,"action",e.target.value)} placeholder="Describe the action..."
                          style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:9,padding:"9px 12px",color:"#374151",fontSize:12,resize:"vertical",minHeight:66,outline:"none",fontFamily:"inherit"}}
                          onFocus={e=>{e.target.style.borderColor=V[400];e.target.style.background="#fff";}} onBlur={e=>{e.target.style.borderColor="#e5e7eb";e.target.style.background="#fafafa";}}/>
                        <textarea value={step.expected} onChange={e=>updateStep(currentSD.id,cd.id,step.id,"expected",e.target.value)} placeholder="Expected outcome..."
                          style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:9,padding:"9px 12px",color:"#374151",fontSize:12,resize:"vertical",minHeight:66,outline:"none",fontFamily:"inherit"}}
                          onFocus={e=>{e.target.style.borderColor=V[400];e.target.style.background="#fff";}} onBlur={e=>{e.target.style.borderColor="#e5e7eb";e.target.style.background="#fafafa";}}/>
                        <select value={step.status} onChange={e=>updateStep(currentSD.id,cd.id,step.id,"status",e.target.value)}
                          style={{width:"100%",background:scfg.bg,border:`1.5px solid ${scfg.border}`,borderRadius:9,color:scfg.color,fontSize:12,padding:"9px 10px",fontFamily:"inherit",cursor:"pointer",fontWeight:600,outline:"none"}}>
                          {Object.keys(STATUS_CONFIG).map(s=><option key={s} value={s}>{s}</option>)}
                        </select>
                        <button onClick={()=>deleteStep(currentSD.id,cd.id,step.id)}
                          style={{background:"none",border:"none",color:"#d1d5db",cursor:"pointer",width:28,height:28,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",marginTop:4,transition:"all .15s"}}
                          onMouseEnter={e=>{e.currentTarget.style.background="#fef2f2";e.currentTarget.style.color="#dc2626";}}
                          onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.color="#d1d5db";}}>
                          <Trash2 size={13} strokeWidth={2}/>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Analytics */}
          {view==="analytics" && !activeSuite && (
            <div style={{animation:"slideUp .3s ease"}}>
              <div style={{marginBottom:28}}>
                <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],letterSpacing:"-.02em"}}>Analytics</h1>
                <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{activeProject?activeProject.name:"All Projects"}</p>
              </div>

              {!activeProject&&(
                <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:26,marginBottom:20,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
                  <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:18,display:"flex",alignItems:"center",gap:8}}><FolderKanban size={16} color={V[600]} strokeWidth={2}/> By Project</div>
                  {projects.map(proj=>{
                    const ps=calcStats(proj.suites);
                    const col=PROJECT_COLORS[proj.colorIdx%PROJECT_COLORS.length];
                    return (
                      <div key={proj.id} style={{display:"grid",gridTemplateColumns:"200px 1fr 56px 60px",gap:16,alignItems:"center",marginBottom:14,padding:"12px 16px",borderRadius:10,background:"#fafafa",border:`1px solid ${V[50]}`}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div style={{width:26,height:26,borderRadius:7,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center"}}><FolderKanban size={12} color="#fff" strokeWidth={2}/></div>
                          <span style={{fontSize:13,fontWeight:600,color:V[800],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{proj.name}</span>
                        </div>
                        <div><ProgressBar value={ps.passRate} height={8}/><div style={{fontSize:10,color:"#9ca3af",marginTop:3}}>{ps.counts.Passed} passed · {ps.counts.Failed} failed · {ps.total} total</div></div>
                        <span style={{fontSize:12,color:"#9ca3af",textAlign:"right"}}>{ps.total} cases</span>
                        <span style={{fontSize:16,fontWeight:800,color:ps.passRate>=70?"#16a34a":ps.passRate>=40?"#d97706":"#dc2626",textAlign:"right",fontFamily:"'Outfit',sans-serif"}}>{ps.passRate}%</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:26,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
                <div style={{fontSize:14,fontWeight:700,color:V[900],marginBottom:18,display:"flex",alignItems:"center",gap:8}}><Users size={16} color={V[600]} strokeWidth={2}/> By Assignee</div>
                {ASSIGNEES.map(a=>{
                  const allCases=activeProject?activeProject.suites.flatMap(s=>s.cases).filter(c=>c.assignee===a):projects.flatMap(p=>p.suites.flatMap(s=>s.cases)).filter(c=>c.assignee===a);
                  const passed=allCases.filter(c=>c.status==="Passed").length;
                  const failed=allCases.filter(c=>c.status==="Failed").length;
                  const pct=allCases.length?Math.round(passed/allCases.length*100):0;
                  return (
                    <div key={a} style={{display:"grid",gridTemplateColumns:"140px 1fr 56px 56px",gap:16,alignItems:"center",marginBottom:14,padding:"12px 16px",borderRadius:10,background:"#fafafa",border:`1px solid ${V[50]}`}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}><Avatar name={a}/><span style={{fontSize:13,fontWeight:600,color:V[800]}}>{a}</span></div>
                      <div><ProgressBar value={pct} height={8}/><div style={{fontSize:10,color:"#9ca3af",marginTop:3,display:"flex",gap:8}}><span style={{color:"#16a34a",fontWeight:600}}>{passed} passed</span>{failed>0&&<span style={{color:"#dc2626",fontWeight:600}}>{failed} failed</span>}</div></div>
                      <span style={{fontSize:12,color:"#9ca3af",textAlign:"right"}}>{allCases.length} cases</span>
                      <span style={{fontSize:16,fontWeight:800,color:pct>=70?"#16a34a":pct>=40?"#d97706":"#dc2626",textAlign:"right",fontFamily:"'Outfit',sans-serif"}}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Regression Runs */}
          {view==="regression" && !activeSuite && <RegressionRunsView/>}

          {/* Activity */}
          {view==="activity" && !activeSuite && (
            <div style={{animation:"slideUp .3s ease"}}>
              <div style={{marginBottom:28}}>
                <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],letterSpacing:"-.02em"}}>Activity Log</h1>
                <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>Recent changes across {activeProject?activeProject.name:"all projects"}</p>
              </div>
              <div style={{background:"#fff",border:`1px solid ${V[100]}`,borderRadius:16,padding:26,boxShadow:"0 2px 12px rgba(100,49,208,.04)"}}>
                {[
                  {user:"Mia", action:"marked 'Invalid password shows error' as Passed",        time:"2 min ago",  status:"Passed",      project:"Marketing Website"},
                  {user:"Leo", action:"added 3 steps to 'Forgot password flow'",                time:"14 min ago", status:null,          project:"Marketing Website"},
                  {user:"Sam", action:"marked 'OAuth Google sign-in' as In Progress",           time:"1 hr ago",   status:"In Progress", project:"Marketing Website"},
                  {user:"Alex",action:"created suite 'Notifications' in Customer Portal",       time:"2 hrs ago",  status:null,          project:"Customer Portal"},
                  {user:"Mia", action:"marked 'Notification preferences save' as Failed",       time:"3 hrs ago",  status:"Failed",      project:"Customer Portal"},
                  {user:"Sam", action:"added 'Biometric login setup' to Mobile App",            time:"5 hrs ago",  status:null,          project:"Mobile App"},
                  {user:"Alex",action:"marked 'Email notification on order' as Passed",         time:"6 hrs ago",  status:"Passed",      project:"Customer Portal"},
                ].map((item,idx)=>(
                  <div key={idx} style={{display:"flex",gap:14,paddingBottom:16,marginBottom:16,borderBottom:`1px solid ${V[50]}`}}>
                    <Avatar name={item.user} size={34}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,color:"#111827"}}><span style={{fontWeight:600}}>{item.user}</span><span style={{color:"#6b7280"}}> {item.action}</span></div>
                      <div style={{display:"flex",gap:10,marginTop:6,alignItems:"center",flexWrap:"wrap"}}>
                        <span style={{fontSize:11,color:"#9ca3af"}}>{item.time}</span>
                        {!activeProject&&<span style={{fontSize:11,background:V[50],color:V[600],padding:"2px 8px",borderRadius:99,fontWeight:600,border:`1px solid ${V[200]}`}}>{item.project}</span>}
                        {item.status&&<StatusBadge status={item.status}/>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Toast */}
      {toast&&(
        <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,background:"#fff",border:`1.5px solid ${V[200]}`,borderRadius:12,padding:"12px 20px",fontSize:13,fontWeight:500,color:V[800],boxShadow:`0 8px 32px rgba(100,49,208,.18)`,animation:"slideUp .22s ease",display:"flex",alignItems:"center",gap:10}}>
          <CheckCircle2 size={16} color="#16a34a" strokeWidth={2}/>{toast}
        </div>
      )}

      {/* Add Project Modal */}
      {showAddProject&&(
        <Modal title="New Project" onClose={()=>setShowAddProject(false)} icon={FolderKanban}>
          <FormField label="Project Name"><TextInput value={newProject.name} onChange={v=>setNewProject(p=>({...p,name:v}))} placeholder="e.g. Marketing Website, Mobile App"/></FormField>
          <FormField label="URL / Platform"><TextInput value={newProject.url} onChange={v=>setNewProject(p=>({...p,url:v}))} placeholder="e.g. app.company.com or iOS + Android"/></FormField>
          <FormField label="Description"><TextInput value={newProject.description} onChange={v=>setNewProject(p=>({...p,description:v}))} placeholder="Brief description"/></FormField>
          <FormField label="Project Color">
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              {PROJECT_COLORS.map((col,i)=>(
                <div key={i} onClick={()=>setNewProject(p=>({...p,colorIdx:i}))}
                  style={{width:36,height:36,borderRadius:9,background:col.bg,cursor:"pointer",border:newProject.colorIdx===i?`3px solid ${V[700]}`:"3px solid transparent",transition:"all .15s",boxShadow:newProject.colorIdx===i?`0 0 0 2px ${V[200]}`:"none"}}/>
              ))}
            </div>
          </FormField>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddProject(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addProject} icon={Plus}>Create Project</Btn>
          </div>
        </Modal>
      )}

      {/* Add Suite Modal */}
      {showAddSuite&&(
        <Modal title="Create Test Suite" onClose={()=>setShowAddSuite(false)} icon={Layers}>
          <FormField label="Suite Name"><TextInput value={newSuite.name} onChange={v=>setNewSuite(p=>({...p,name:v}))} placeholder="e.g. Payment Flow, Onboarding"/></FormField>
          <FormField label="Tag / Category"><TextInput value={newSuite.tag} onChange={v=>setNewSuite(p=>({...p,tag:v}))} placeholder="e.g. Revenue, Core, Regression"/></FormField>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddSuite(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addSuite} icon={Plus}>Create Suite</Btn>
          </div>
        </Modal>
      )}

      {/* Add Case Modal */}
      {showAddCase&&(
        <Modal title="Add Test Case" onClose={()=>setShowAddCase(false)} icon={ClipboardList}>
          <FormField label="Test Case Title"><TextInput value={newCase.title} onChange={v=>setNewCase(p=>({...p,title:v}))} placeholder="e.g. User can reset password via email"/></FormField>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <FormField label="Priority"><SelectInput value={newCase.priority} onChange={v=>setNewCase(p=>({...p,priority:v}))} options={["High","Medium","Low"]}/></FormField>
            <FormField label="Assignee"><SelectInput value={newCase.assignee} onChange={v=>setNewCase(p=>({...p,assignee:v}))} options={ASSIGNEES}/></FormField>
          </div>
          <FormField label="Initial Status"><SelectInput value={newCase.status} onChange={v=>setNewCase(p=>({...p,status:v}))} options={Object.keys(STATUS_CONFIG)}/></FormField>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddCase(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addCase} icon={Plus}>Add Test Case</Btn>
          </div>
        </Modal>
      )}

      {/* Log Regression Run Modal */}
      {showLogRun&&activeProject&&(
        <Modal title="Log Regression Run" onClose={()=>setShowLogRun(false)} icon={PlayCircle}>
          <FormField label="Run Name"><TextInput value={newRun.name} onChange={v=>setNewRun(p=>({...p,name:v}))} placeholder="e.g. Daily Regression – Mar 12, Hotfix Smoke Test"/></FormField>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <FormField label="Run By"><SelectInput value={newRun.runBy} onChange={v=>setNewRun(p=>({...p,runBy:v}))} options={ASSIGNEES}/></FormField>
            <FormField label="Environment"><SelectInput value={newRun.environment} onChange={v=>setNewRun(p=>({...p,environment:v}))} options={["Production","Staging","Development","QA"]}/></FormField>
          </div>
          <FormField label="Notes (optional)"><TextInput value={newRun.notes} onChange={v=>setNewRun(p=>({...p,notes:v}))} placeholder="Any observations, blockers, or context..."/></FormField>
          <div style={{marginBottom:18}}>
            <label style={{display:"block",fontSize:12,color:"#374151",marginBottom:10,fontWeight:600,letterSpacing:".03em"}}>Test Case Results</label>
            <div style={{maxHeight:300,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
              {activeProject.suites.map(suite=>(
                <div key={suite.id}>
                  <div style={{fontSize:11,fontWeight:700,color:V[500],letterSpacing:".06em",textTransform:"uppercase",padding:"6px 0 4px",marginTop:4}}>{suite.name}</div>
                  {suite.cases.map(c=>{
                    const cur = newRun.results[c.id] || "Not Run";
                    const cfg = STATUS_CONFIG[cur];
                    return (
                      <div key={c.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:9,background:"#fafafa",border:`1px solid ${V[50]}`,marginBottom:4}}>
                        <span style={{flex:1,fontSize:12,color:"#374151",fontWeight:500}}>{c.title}</span>
                        <select value={cur} onChange={e=>setNewRun(p=>({...p,results:{...p.results,[c.id]:e.target.value}}))}
                          style={{background:cfg.bg,border:`1.5px solid ${cfg.border}`,borderRadius:8,color:cfg.color,fontSize:11,padding:"5px 8px",fontFamily:"inherit",cursor:"pointer",fontWeight:600,outline:"none"}}>
                          {Object.keys(STATUS_CONFIG).map(s=><option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowLogRun(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addRun} icon={PlayCircle}>Save Run</Btn>
          </div>
        </Modal>
      )}

    </div>
  );
}
