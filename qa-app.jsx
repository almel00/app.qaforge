import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, FlaskConical, Activity, BarChart3, Plus, ChevronRight,
  CheckCircle2, XCircle, Clock, ShieldAlert, Circle, Search, Trash2,
  ChevronLeft, Users, AlertTriangle, ArrowRight, ClipboardList,
  Settings, Bell, Target, ListChecks, Layers, Globe, ChevronDown,
  FolderKanban, X, PlayCircle, TrendingUp, CalendarDays, Timer,
  ChevronUp, Zap, User, UserPlus, Sparkles, Download, WandSparkles
} from "lucide-react";
import { loadWorkspace } from "./src/workspace-store";
import { archiveProject as archiveProjectApi, createProject } from "./src/lib/api/projects";
import { createSuite } from "./src/lib/api/suites";
import { createCase, updateCaseStatus } from "./src/lib/api/cases";
import { createStep, updateStep as updateStepApi, deleteStep as deleteStepApi } from "./src/lib/api/steps";
import { generateTestCases } from "./src/lib/api/ai";
import { importSuiteBundle } from "./src/lib/api/import";
import { uploadProfileAvatar } from "./src/lib/api/storage";
import { acceptInvite, cancelInvitation, ensureCurrentUserWorkspace, getInvitationLink, getInvitations, inviteMember, recreateInvitation, removeMember, resendInvitation, updateMemberRole, updateMyProfile } from "./src/lib/api/workspace";
import { getRuns, getRunResults, createRunWithResults, getRunTrend } from "./src/lib/api/runs";
import { getActivity } from "./src/lib/api/activity";
import { getStatsByAssignee, getStatsByProject, getStatsForProject } from "./src/lib/api/analytics";
import { signIn, signUp, signOut as authSignOut, getSession, getUser, updateCurrentUser } from "./src/lib/api/auth";
import { isSupabaseConfigured, supabase } from "./src/supabase-client";
import { buildImportPreview } from "./src/lib/import";
import { exportProjectToCsv } from "./src/lib/export";
const V = {
  50:"#f4f4fe",100:"#edeafd",200:"#dcd8fc",300:"#c2b9f9",
  400:"#a391f4",500:"#8564ee",600:"#7444e4",700:"#6431d0",
  800:"#5429ae",900:"#46238f",950:"#2a1461"
};
const ENTRY_PAGE_BY_SCREEN = {
  landing: "/qaforge-landing.html",
  login: "/qaforge-login.html",
  signup: "/qaforge-signup.html",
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

const AVATAR_COLOR_OPTIONS = [
  "linear-gradient(135deg,#7444e4,#5429ae)",
  "linear-gradient(135deg,#0891b2,#0e7490)",
  "linear-gradient(135deg,#16a34a,#15803d)",
  "linear-gradient(135deg,#d97706,#b45309)",
  "linear-gradient(135deg,#dc2626,#b91c1c)",
  "linear-gradient(135deg,#db2777,#9d174d)",
];
const PROFILE_AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const PROFILE_AVATAR_MIME_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const OPENROUTER_MODEL = "qwen/qwen3-next-80b-a3b-instruct:free";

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
  { id:"r1", name:"Daily Regression - Mar 11", projectId:"p1", runBy:"Mia", date:"2026-03-11", time:"09:14 AM", environment:"Production", notes:"Morning run before deploy.", results:{"tc1":"Passed","tc2":"Passed","tc3":"Failed","tc4":"In Progress","tc5":"Blocked","tc6":"Passed","tc7":"Failed","tc8":"In Progress","tc9":"Not Run"} },
  { id:"r2", name:"Daily Regression - Mar 10", projectId:"p1", runBy:"Leo", date:"2026-03-10", time:"10:02 AM", environment:"Staging", notes:"Checkout had 2 failures.", results:{"tc1":"Passed","tc2":"Passed","tc3":"Passed","tc4":"Not Run","tc5":"Blocked","tc6":"Passed","tc7":"Failed","tc8":"Not Run","tc9":"Not Run"} },
  { id:"r3", name:"Weekly Full - Mar 09", projectId:"p1", runBy:"Sam", date:"2026-03-09", time:"03:30 PM", environment:"Staging", notes:"Full suite pass.", results:{"tc1":"Passed","tc2":"Passed","tc3":"Passed","tc4":"In Progress","tc5":"Not Run","tc6":"Passed","tc7":"Passed","tc8":"In Progress","tc9":"Passed"} },
  { id:"r4", name:"Daily Regression - Mar 11", projectId:"p2", runBy:"Alex", date:"2026-03-11", time:"08:45 AM", environment:"Production", notes:"Push notification issue flagged.", results:{"tc10":"Passed","tc11":"Passed","tc12":"Passed","tc16":"Passed","tc17":"In Progress","tc18":"Not Run","tc19":"Failed","tc20":"Not Run"} }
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

function relativeTimeLabel(value) {
  if (!value) return "Just now";
  const diffMs = Date.now() - new Date(value).getTime();
  const absDiffMins = Math.max(0, Math.round(Math.abs(diffMs) / 60000));
  if (absDiffMins < 1) return "Just now";
  if (diffMs < 0) {
    if (absDiffMins < 60) return `in ${absDiffMins}m`;
    const diffHours = Math.round(absDiffMins / 60);
    if (diffHours < 24) return `in ${diffHours}h`;
    const diffDays = Math.round(diffHours / 24);
    return `in ${diffDays}d`;
  }
  if (absDiffMins < 60) return `${absDiffMins}m ago`;
  const diffHours = Math.round(absDiffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

function activityConfig(row) {
  const entityLabel = row?.payload?.name || `${row?.entity_type || "item"} updated`;
  const customDetail = row?.payload?.detail;
  const statusValue = row?.payload?.status;
  if (statusValue && SC[statusValue]) {
    return {
      action: row.action === "insert" ? "created" : "updated status",
      label: entityLabel,
      detail: `Status: ${statusValue}`,
      icon: SC[statusValue].icon,
      color: SC[statusValue].color,
    };
  }

  const byEntity = {
    project: { icon: FolderKanban, color: V[600] },
    suite: { icon: FlaskConical, color: "#0891b2" },
    case: { icon: ClipboardList, color: "#16a34a" },
    run: { icon: PlayCircle, color: V[600] },
    invite: { icon: UserPlus, color: "#d97706" },
  };
  const base = byEntity[row?.entity_type] || { icon: Activity, color: V[600] };
  const actionMap = {
    insert: "created",
    update: "updated",
    delete: "deleted",
  };

  return {
    action: actionMap[row?.action] || "updated",
    label: entityLabel,
    detail: customDetail || (row?.entity_type ? `${row.entity_type} activity` : "Workspace activity"),
    icon: base.icon,
    color: base.color,
  };
}

function withTimeout(promise, ms, message) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), ms);
    }),
  ]);
}

function avatarBg(name) {
  const h = { M:262, L:200, S:330, A:160, Y:280 };
  return "hsl(" + (h[name[0]]||240) + ",60%,55%)";
}

// Tiny shared components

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

function Av({ name, size=28, solo, avatarUrl, avatarColor }) {
  const bg = avatarColor || (solo ? "linear-gradient(135deg,"+V[500]+","+V[700]+")" : avatarBg(name));
  return (
    <div title={solo?"You":name} style={{width:size,height:size,borderRadius:"50%",background:bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,fontWeight:700,color:"#fff",flexShrink:0,border:"2px solid #fff",boxShadow:"0 1px 4px rgba(0,0,0,.12)",overflow:"hidden"}}>
      {avatarUrl
        ? <img src={avatarUrl} alt={name} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
        : solo ? <User size={size*.44} strokeWidth={2.5}/>
        : name[0]}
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

function Btn({ children, onClick, variant="primary", icon:I, small, disabled=false }) {
  const styles = {
    primary: { background:"linear-gradient(135deg,"+V[600]+","+V[700]+")", color:"#fff", border:"none" },
    ghost:   { background:"transparent", color:"#6b7280", border:"1.5px solid #e5e7eb" },
    light:   { background:V[50], color:V[700], border:"1.5px solid "+V[200] },
    danger:  { background:"#fef2f2", color:"#dc2626", border:"1.5px solid #fecaca" }
  };
  const s = styles[variant] || styles.primary;
  return (
    <button disabled={disabled} onClick={disabled ? undefined : onClick} style={{display:"inline-flex",alignItems:"center",gap:7,padding:small?"7px 14px":"10px 18px",borderRadius:10,border:s.border,background:s.background,color:s.color,fontSize:small?12:13,fontWeight:600,cursor:disabled?"not-allowed":"pointer",fontFamily:"inherit",transition:"all .15s",whiteSpace:"nowrap",opacity:disabled?0.55:1}}
      onMouseEnter={e=>{if (disabled) return; e.currentTarget.style.opacity=".85";e.currentTarget.style.transform="translateY(-1px)";}}
      onMouseLeave={e=>{if (disabled) return; e.currentTarget.style.opacity="1";e.currentTarget.style.transform="none";}}>
      {I && <I size={14} strokeWidth={2.2}/>}{children}
    </button>
  );
}

function Modal({ title, onClose, children, icon:I, width="min(560px,95vw)" }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(42,20,97,.22)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}
      onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={{background:"#fff",borderRadius:20,width, maxHeight:"90vh",overflow:"auto",padding:32,boxShadow:"0 32px 80px rgba(42,20,97,.18)",animation:"slideUp .22s cubic-bezier(.34,1.56,.64,1)"}}>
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

// Solo Banner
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

// Upgrade CTA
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

// App
function AuthPanel({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  authError,
  authInfo,
  authBusy,
  onSubmit,
}) {
  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#f8f7ff,#edeafd)",padding:24,fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>
      <div style={{width:"100%",maxWidth:460,background:"#fff",border:"1px solid #edeafd",borderRadius:18,padding:28,boxShadow:"0 20px 56px rgba(100,49,208,.14)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
          <div style={{width:36,height:36,borderRadius:11,background:"linear-gradient(135deg,#7444e4,#5429ae)",display:"flex",alignItems:"center",justifyContent:"center"}}><Zap size={18} color="#fff"/></div>
          <div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:18,fontWeight:800,color:V[950]}}>QAForge</div>
            <div style={{fontSize:11,color:V[400],fontWeight:600}}>Supabase Auth</div>
          </div>
        </div>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>{authMode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p style={{fontSize:13,color:"#6b7280",marginBottom:18}}>{authMode === "login" ? "Sign in to continue to your workspace." : "Create your workspace and start tracking quality."}</p>

        <div style={{display:"flex",gap:8,marginBottom:16}}>
          <button onClick={()=>setAuthMode("login")} style={{flex:1,padding:"9px 12px",borderRadius:9,border:"1px solid "+(authMode==="login"?V[300]:"#e5e7eb"),background:authMode==="login"?V[50]:"#fff",color:authMode==="login"?V[700]:"#6b7280",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Login</button>
          <button onClick={()=>setAuthMode("signup")} style={{flex:1,padding:"9px 12px",borderRadius:9,border:"1px solid "+(authMode==="signup"?V[300]:"#e5e7eb"),background:authMode==="signup"?V[50]:"#fff",color:authMode==="signup"?V[700]:"#6b7280",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Sign up</button>
        </div>

        {authMode === "signup" && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <input placeholder="First name" value={authForm.firstName} onChange={e=>setAuthForm(p=>({...p,firstName:e.target.value}))} style={{padding:"10px 12px",borderRadius:9,border:"1px solid #e5e7eb",fontSize:13,fontFamily:"inherit"}}/>
            <input placeholder="Last name" value={authForm.lastName} onChange={e=>setAuthForm(p=>({...p,lastName:e.target.value}))} style={{padding:"10px 12px",borderRadius:9,border:"1px solid #e5e7eb",fontSize:13,fontFamily:"inherit"}}/>
          </div>
        )}

        {authMode === "signup" && (
          <input placeholder="Workspace name" value={authForm.workspace} onChange={e=>setAuthForm(p=>({...p,workspace:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:9,border:"1px solid #e5e7eb",fontSize:13,fontFamily:"inherit",marginBottom:10}}/>
        )}

        <input placeholder="Email" type="email" value={authForm.email} onChange={e=>setAuthForm(p=>({...p,email:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:9,border:"1px solid #e5e7eb",fontSize:13,fontFamily:"inherit",marginBottom:10}}/>
        <input placeholder="Password" type="password" value={authForm.password} onChange={e=>setAuthForm(p=>({...p,password:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:9,border:"1px solid #e5e7eb",fontSize:13,fontFamily:"inherit",marginBottom:12}}/>

        {authError && <div style={{fontSize:12,color:"#dc2626",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:8,padding:"8px 10px",marginBottom:10}}>{authError}</div>}
        {authInfo && <div style={{fontSize:12,color:"#1f2937",background:"#eff6ff",border:"1px solid #bfdbfe",borderRadius:8,padding:"8px 10px",marginBottom:10}}>{authInfo}</div>}

        <button onClick={onSubmit} disabled={authBusy} style={{width:"100%",padding:"12px 14px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#7444e4,#5429ae)",color:"#fff",fontSize:14,fontWeight:700,cursor:authBusy?"not-allowed":"pointer",opacity:authBusy?0.75:1,fontFamily:"inherit",marginBottom:10}}>
          {authBusy ? "Please wait..." : authMode === "login" ? "Sign in" : "Create account"}
        </button>
      </div>
    </div>
  );
}
function EntryScreenFrame({ screen }) {
  const src = ENTRY_PAGE_BY_SCREEN[screen] || ENTRY_PAGE_BY_SCREEN.landing;
  return (
    <div style={{ minHeight:"100vh", width:"100%", background:"#fff" }}>
      <iframe
        title={"qaforge-" + screen}
        src={src}
        style={{ width:"100%", height:"100vh", border:"none", display:"block" }}
      />
    </div>
  );
}
export default function QAApp() {
  const allowLocalDevBypass =
    typeof window !== "undefined" &&
    window.location.hostname === "localhost" &&
    new URLSearchParams(window.location.search).get("dev-local") === "1";
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1280,
  );
  const backendEnabled = isSupabaseConfigured && !allowLocalDevBypass;
  const demoMode = !isSupabaseConfigured || allowLocalDevBypass;
  const isMobile = viewportWidth < 900;
  const shellPadding = isMobile ? 16 : 28;
  const localDevMember = demoMode
    ? {
        id: "local-owner-member",
        user_id: "local-owner-user",
        email: "local@qaforge.dev",
        display_name: "You",
        avatar_color: AVATAR_COLOR_OPTIONS[0],
        avatar_url: "",
        role: "owner",
        status: "active",
      }
    : null;
  const [solo, setSolo] = useState(false);
  const [projects, setProjects] = useState(demoMode ? INIT_PROJECTS : []);
  const [runs, setRuns] = useState(demoMode ? INIT_RUNS : []);
  const [activeRunId, setActiveRunId] = useState(null);
  const [showLogRun, setShowLogRun] = useState(false);
  const [newRun, setNewRun] = useState({name:"",env:"Production",runBy:"Mia",notes:"",results:{}});
  const [activeProjId, setActiveProjId] = useState(demoMode ? "p1" : null);
  const [view, setView] = useState("dashboard");
  const [activeSuiteId, setActiveSuiteId] = useState(null);
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [projDropOpen, setProjDropOpen] = useState(false);
  const [showAddProj, setShowAddProj] = useState(false);
  const [showAddSuite, setShowAddSuite] = useState(false);
  const [showAddCase, setShowAddCase] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [newProj, setNewProj] = useState({name:"",url:"",desc:"",ci:0});
  const [newSuite, setNewSuite] = useState({name:"",tag:""});
  const [newCase, setNewCase] = useState({title:"",priority:"Medium",assignee:"Mia",status:"Not Run"});
  const [aiForm, setAiForm] = useState({ suiteId: "", prompt: "", caseCount: 5 });
  const [aiBusy, setAiBusy] = useState(false);
  const [importText, setImportText] = useState("");
  const [importFileName, setImportFileName] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [invEmail, setInvEmail] = useState("");
  const [invRole, setInvRole] = useState("member");
  const [invSent, setInvSent] = useState(false);
  const [inviteLink, setInviteLink] = useState("");
  const [inviteEmailSent, setInviteEmailSent] = useState(false);
  const [inviteEmailError, setInviteEmailError] = useState("");
  const [toast, setToast] = useState(null);
  const [workspaceId, setWorkspaceId] = useState(null);
  const [members, setMembers] = useState(localDevMember ? [localDevMember] : []);
  const [workspaceInvitations, setWorkspaceInvitations] = useState([]);
  const [pendingInviteFeedback, setPendingInviteFeedback] = useState({});
  const [authLoading, setAuthLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(localDevMember ? { id: localDevMember.user_id, email: localDevMember.email } : null);
  const [authMode, setAuthMode] = useState("login");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const [entryScreen, setEntryScreen] = useState("landing");
  const [authTransitioning, setAuthTransitioning] = useState(false);
  const [inviteToken, setInviteToken] = useState(null);
  const [inviteAccepting, setInviteAccepting] = useState(false);
  const [memberActionBusyId, setMemberActionBusyId] = useState(null);
  const [pendingInviteBusyId, setPendingInviteBusyId] = useState(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [avatarUploadBusy, setAvatarUploadBusy] = useState(false);
  const [profileForm, setProfileForm] = useState({ displayName: "", avatarUrl: "", avatarColor: AVATAR_COLOR_OPTIONS[0], password: "", confirmPassword: "" });
  const [activityFeed, setActivityFeed] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [assigneeStats, setAssigneeStats] = useState([]);
  const [projectStats, setProjectStats] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [runTrend, setRunTrend] = useState([]);
  const [authForm, setAuthForm] = useState({
    firstName: "",
    lastName: "",
    workspace: "",
    email: "",
    password: "",
  });

  const teamNames = useMemo(() => {
    const active = members
      .filter((m) => m.status === "active")
      .map((m) => m.display_name || m.email)
      .filter(Boolean);
    return active.length ? active : TEAM;
  }, [members]);
  const activeMembers = useMemo(
    () => (members || []).filter((m) => m.status === "active"),
    [members],
  );
  const currentMember = useMemo(
    () => activeMembers.find((m) => m.user_id === user?.id) || (demoMode ? activeMembers[0] || null : null),
    [activeMembers, demoMode, user?.id],
  );
  const canManageMembers = currentMember?.role === "owner" || currentMember?.role === "admin";
  const canChangeRoles = currentMember?.role === "owner";
  const memberNameById = useMemo(() => {
    return new Map((members || []).map((m) => [m.id, m.display_name || m.email || "Member"]));
  }, [members]);
  const pendingInviteRows = useMemo(() => {
    const now = Date.now();
    return (workspaceInvitations || [])
      .filter((invite) => invite.status === "pending")
      .sort((a, b) => {
        const aExpired = a.expires_at ? new Date(a.expires_at).getTime() < now : false;
        const bExpired = b.expires_at ? new Date(b.expires_at).getTime() < now : false;
        if (aExpired !== bExpired) return aExpired ? -1 : 1;
        const aExpiry = a.expires_at ? new Date(a.expires_at).getTime() : Number.MAX_SAFE_INTEGER;
        const bExpiry = b.expires_at ? new Date(b.expires_at).getTime() : Number.MAX_SAFE_INTEGER;
        return aExpiry - bExpiry;
      });
  }, [workspaceInvitations]);
  const inactiveInviteRows = useMemo(
    () =>
      (workspaceInvitations || [])
        .filter((invite) => invite.status !== "pending")
        .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()),
    [workspaceInvitations],
  );
  const importPreview = useMemo(
    () => buildImportPreview(importText, { members: activeMembers }),
    [importText, activeMembers],
  );

  useEffect(() => {
    if (!currentMember) return;
    setProfileForm({
      displayName: currentMember.display_name || user?.user_metadata?.full_name || currentMember.email || "",
      avatarUrl: currentMember.avatar_url || user?.user_metadata?.avatar_url || "",
      avatarColor: currentMember.avatar_color || AVATAR_COLOR_OPTIONS[0],
      password: "",
      confirmPassword: "",
    });
  }, [currentMember, user?.user_metadata?.avatar_url, user?.user_metadata?.full_name]);

  const activeProj = activeProjId ? projects.find(p => p.id === activeProjId) : null;
  const suites = activeProj ? activeProj.suites : [];
  const activeSuite = activeSuiteId ? suites.find(s => s.id === activeSuiteId) : null;
  const activeCase = activeSuite && activeCaseId ? activeSuite.cases.find(c => c.id === activeCaseId) : null;
  const stats = activeProj ? calcStats(activeProj.suites) : calcStats(projects.flatMap(p => p.suites));

  useEffect(() => {
    if (!activeProj) return;
    setAiForm((prev) => ({
      ...prev,
      suiteId: activeSuiteId || activeProj.suites?.[0]?.id || "",
    }));
  }, [activeProj, activeSuiteId]);

  function toast_(msg) { setToast(msg); setTimeout(() => setToast(null), 3000); }
  function pushLocalActivity({ entityType, action, name, status, priority, tag, detail }) {
    setActivityFeed((prev) => [
      {
        id: `local-activity-${uid()}`,
        actor_name: "You",
        entity_type: entityType,
        action,
        payload: {
          ...(name ? { name } : {}),
          ...(status ? { status } : {}),
          ...(priority ? { priority } : {}),
          ...(tag ? { tag } : {}),
          ...(detail ? { detail } : {}),
        },
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  }
  async function handleAuthSubmit() {
    setAuthError("");
    setAuthInfo("");
    if (!authForm.email.trim() || !authForm.password) {
      setAuthError("Email and password are required.");
      return;
    }

    if (authMode === "signup" && (!authForm.firstName.trim() || !authForm.lastName.trim())) {
      setAuthError("First name and last name are required.");
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === "login") {
        const data = await signIn(authForm.email.trim(), authForm.password);
        setSession(data.session || null);
        setUser(data.user || data.session?.user || null);
      } else {
        const data = await signUp(
          authForm.firstName.trim(),
          authForm.lastName.trim(),
          authForm.email.trim(),
          authForm.password,
          authForm.workspace.trim(),
        );
        if (data.session) {
          setSession(data.session);
          setUser(data.user || data.session?.user || null);
        } else {
          setAuthInfo("Account created. Check your email to verify, then sign in.");
          setAuthMode("login");
        }
      }
    } catch (error) {
      setAuthError(error?.message || "Authentication failed.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    try {
      await authSignOut();
    } catch (error) {
      toast_(error?.message || "Sign out failed");
    }
    setSession(null);
    setUser(localDevMember ? { id: localDevMember.user_id, email: localDevMember.email } : null);
    setWorkspaceId(null);
    setMembers(localDevMember ? [localDevMember] : []);
    setProjects(demoMode ? INIT_PROJECTS : []);
    setRuns(demoMode ? INIT_RUNS : []);
    setActiveProjId(demoMode ? "p1" : null);
    setActiveSuiteId(null);
    setActiveCaseId(null);
    setActiveRunId(null);
    setAuthMode("login");
    setEntryScreen("landing");
    setAuthTransitioning(false);
  }

  useEffect(() => {
    let mounted = true;

    const currentUrl = new URL(window.location.href);
    const tokenFromUrl = currentUrl.searchParams.get("token");
    if (currentUrl.pathname.includes("accept-invite") && tokenFromUrl) {
      setInviteToken(tokenFromUrl);
    }

    async function initAuth() {
      if (allowLocalDevBypass) {
        if (mounted) {
          setEntryScreen("app");
          setAuthLoading(false);
          setAuthInfo("Running in localhost dev bypass mode.");
        }
        return;
      }

      if (!backendEnabled) {
        if (mounted) {
          setAuthLoading(false);
          setAuthInfo(
            allowLocalDevBypass
              ? "Running in localhost dev bypass mode."
              : "Supabase is not configured. Running in local preview mode.",
          );
        }
        return;
      }

      try {
        const [currentSession, currentUser] = await Promise.all([getSession(), getUser()]);
        if (!mounted) return;
        setSession(currentSession || null);
        setUser(currentUser || currentSession?.user || null);
        if (currentSession) {
          setEntryScreen("app");
        } else if (tokenFromUrl) {
          setEntryScreen("login");
          setAuthInfo("Sign in to accept your workspace invitation.");
        }
      } catch (error) {
        if (!mounted) return;
        setAuthError(error?.message || "Failed to initialize auth session.");
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }

    initAuth();

    const subscription = supabase?.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
      setUser(nextSession?.user || null);
    });

    return () => {
      mounted = false;
      subscription?.data?.subscription?.unsubscribe();
    };
  }, [allowLocalDevBypass, backendEnabled]);

  function toUiProjects(rawProjects, memberRows) {
    const memberMap = new Map((memberRows || []).map((m) => [m.id, m.display_name || m.email || "Member"]));
    return (rawProjects || []).map((project) => ({
      id: project.id,
      name: project.name,
      url: project.url || "",
      colorIdx: Number.isInteger(project.color_idx) ? project.color_idx : (project.colorIdx || 0),
      suites: (project.suites || []).map((suite) => ({
        id: suite.id,
        name: suite.name,
        tag: suite.tag || "General",
        cases: (suite.cases || []).map((testCase) => ({
          id: testCase.id,
          title: testCase.title,
          priority: testCase.priority || "Medium",
          status: testCase.status || "Not Run",
          assignee: memberMap.get(testCase.assignee_id) || "Unassigned",
          steps: (testCase.steps || []).map((step) => ({
            id: step.id,
            action: step.action || "",
            expected: step.expected || "",
            status: step.status || "Not Run",
          })),
        })),
      })),
    }));
  }

  async function hydrateFromBackend(preferredWorkspaceId = null) {
    try {
      const data = await loadWorkspace(preferredWorkspaceId);
      if (!data || !data.workspace) {
        setWorkspaceId(null);
        setMembers([]);
        setProjects([]);
        setRuns([]);
        setActiveProjId(null);
        setActiveSuiteId(null);
        setActiveCaseId(null);
        setActiveRunId(null);
        return;
      }
      const uiProjects = toUiProjects(data.projects || [], data.members || []);
      setWorkspaceId(data.workspace.id);
      setMembers(data.members || []);
      setProjects(uiProjects);
      setRuns([]);
      setActiveProjId(uiProjects[0]?.id || null);
      setSolo((data.members || []).filter((m) => m.status === "active").length <= 1);
    } catch (error) {
      console.error("Workspace hydration failed", error);
      setWorkspaceId(null);
      setMembers([]);
      setProjects([]);
      setRuns([]);
      setActiveProjId(null);
      setActiveSuiteId(null);
      setActiveCaseId(null);
      setActiveRunId(null);
      toast_("Backend hydration failed.");
    }
  }

  async function hydrateWorkspaceInvitations(targetWorkspaceId = workspaceId, options = {}) {
    if (!targetWorkspaceId) return [];

    try {
      const invitations = await getInvitations(targetWorkspaceId);
      setWorkspaceInvitations(invitations || []);
      if (!options.preserveFeedback) {
        setPendingInviteFeedback({});
      }
      return invitations || [];
    } catch (error) {
      console.error(error);
      if (!options.silent) {
        toast_("Failed to load pending invitations");
      }
      return [];
    }
  }

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    async function handleBridgeMessage(event) {
      const type = event?.data?.type;
      if (!type) return;
      if (type === "qaforge:open-login") {
        setAuthTransitioning(false);
        setEntryScreen("login");
        return;
      }
      if (type === "qaforge:open-signup") {
        setAuthTransitioning(false);
        setEntryScreen("signup");
        return;
      }
      if (type === "qaforge:auth-success" || type === "qaforge:start") {
        setAuthError("");
        const liveSession = await getSession().catch(() => null);
        if (liveSession) {
          setSession(liveSession);
          setUser(liveSession.user || null);
          setAuthTransitioning(true);
          setEntryScreen("app");
          return;
        }
        setAuthTransitioning(false);
        setAuthInfo("Check your email to verify your account, then sign in.");
        setEntryScreen("login");
      }
    }
    window.addEventListener("message", handleBridgeMessage);
    return () => window.removeEventListener("message", handleBridgeMessage);
  }, []);
  useEffect(() => {
    if (session) {
      setAuthTransitioning(false);
      if (entryScreen !== "app") setEntryScreen("app");
    }
  }, [entryScreen, session]);

  useEffect(() => {
    if (backendEnabled && !session) return;
    if (allowLocalDevBypass) return;
    hydrateFromBackend();
  }, [allowLocalDevBypass, backendEnabled, session]);

  useEffect(() => {
    if (!inviteToken || !session) return;

    let cancelled = false;

    async function processInvite() {
      setInviteAccepting(true);
      setAuthInfo("Accepting workspace invitation...");
      try {
        const membership = await withTimeout(
          acceptInvite(inviteToken),
          12000,
          "Invitation acceptance timed out. Try opening the link again after signing in.",
        );
        if (cancelled) return;
        await withTimeout(
          hydrateFromBackend(membership?.workspace_id || null),
          12000,
          "Workspace loading timed out after accepting the invitation.",
        );
        if (cancelled) return;
        const cleanUrl = new URL(window.location.href);
        cleanUrl.pathname = "/";
        cleanUrl.searchParams.delete("token");
        window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search);
        setInviteToken(null);
        setAuthInfo("");
        toast_("Invitation accepted");
      } catch (error) {
        if (cancelled) return;
        setAuthError(error?.message || "Failed to accept invitation.");
        setAuthInfo("");
        setInviteToken(null);
        const cleanUrl = new URL(window.location.href);
        cleanUrl.pathname = "/";
        cleanUrl.searchParams.delete("token");
        window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search);
      } finally {
        if (!cancelled) {
          setInviteAccepting(false);
        }
      }
    }

    processInvite();

    return () => {
      cancelled = true;
    };
  }, [inviteToken, session]);

  useEffect(() => {
    if (solo || !teamNames.length) return;
    setNewCase((prev) => ({ ...prev, assignee: teamNames.includes(prev.assignee) ? prev.assignee : teamNames[0] }));
    setNewRun((prev) => ({ ...prev, runBy: teamNames.includes(prev.runBy) ? prev.runBy : teamNames[0] }));
  }, [solo, teamNames]);
  useEffect(() => {
    setSolo(activeMembers.length <= 1);
  }, [activeMembers.length]);

  useEffect(() => {
    if (!showSettings || !workspaceId) return;
    let cancelled = false;

    async function hydrateInvitations() {
      const invitations = await hydrateWorkspaceInvitations(workspaceId, { silent: true });
      if (cancelled) return;
      setWorkspaceInvitations(invitations || []);
      setPendingInviteFeedback({});
    }

    hydrateInvitations();
    return () => {
      cancelled = true;
    };
  }, [showSettings, workspaceId]);
  useEffect(() => {
    hydrateRunsForProject(activeProjId);
  }, [workspaceId, activeProjId, memberNameById]);

  useEffect(() => {
    if (!workspaceId || view !== "activity") return;
    let cancelled = false;

    async function hydrateActivityFeed() {
      setActivityLoading(true);
      try {
        const rows = await getActivity(workspaceId, activeProjId || null, 30);
        if (!cancelled) setActivityFeed(rows || []);
      } catch (error) {
        console.error(error);
        if (!cancelled) toast_("Failed to load activity from backend");
      } finally {
        if (!cancelled) setActivityLoading(false);
      }
    }

    hydrateActivityFeed();
    return () => {
      cancelled = true;
    };
  }, [workspaceId, activeProjId, view]);

  useEffect(() => {
    if (!workspaceId || view !== "analytics") return;
    let cancelled = false;

    async function hydrateAnalytics() {
      setAnalyticsLoading(true);
      try {
        const [byAssignee, byProject] = await Promise.all([
          getStatsByAssignee(workspaceId, activeProjId || null),
          getStatsByProject(workspaceId),
        ]);
        if (cancelled) return;
        setAssigneeStats(byAssignee || []);
        setProjectStats(byProject || []);
      } catch (error) {
        console.error(error);
        if (!cancelled) toast_("Failed to load analytics from backend");
      } finally {
        if (!cancelled) setAnalyticsLoading(false);
      }
    }

    hydrateAnalytics();
    return () => {
      cancelled = true;
    };
  }, [workspaceId, activeProjId, view]);

  useEffect(() => {
    if (!workspaceId || !activeProjId || view !== "runs") return;
    let cancelled = false;

    async function hydrateTrend() {
      try {
        const trend = await getRunTrend(activeProjId, 7);
        if (!cancelled) setRunTrend(trend || []);
      } catch (error) {
        console.error(error);
        if (!cancelled) setRunTrend([]);
      }
    }

    hydrateTrend();
    return () => {
      cancelled = true;
    };
  }, [workspaceId, activeProjId, view]);

  useEffect(() => {
    if (!workspaceId || !supabase) return;

    const channel = supabase
      .channel(`qaforge-workspace:${workspaceId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "regression_runs", filter: `workspace_id=eq.${workspaceId}` },
        async (payload) => {
          const changedProjectId = payload.new?.project_id || payload.old?.project_id || activeProjId;
          if (changedProjectId) {
            await hydrateRunsForProject(changedProjectId);
            if (view === "runs" && changedProjectId === activeProjId) {
              try {
                const trend = await getRunTrend(changedProjectId, 7);
                setRunTrend(trend || []);
              } catch (error) {
                console.error(error);
              }
            }
          }
          if (view === "activity") {
            try {
              const rows = await getActivity(workspaceId, activeProjId || null, 30);
              setActivityFeed(rows || []);
            } catch (error) {
              console.error(error);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "activity_log", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          if (view !== "activity") return;
          try {
            const rows = await getActivity(workspaceId, activeProjId || null, 30);
            setActivityFeed(rows || []);
          } catch (error) {
            console.error(error);
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "workspace_members", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          await hydrateFromBackend(workspaceId);
          if (showSettings) {
            await hydrateWorkspaceInvitations(workspaceId, { preserveFeedback: false, silent: true });
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "invitations", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          if (!showSettings) return;
          await hydrateWorkspaceInvitations(workspaceId, { preserveFeedback: false, silent: true });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "projects", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          await hydrateFromBackend(workspaceId);
          if (view === "activity") {
            try {
              const rows = await getActivity(workspaceId, activeProjId || null, 30);
              setActivityFeed(rows || []);
            } catch (error) {
              console.error(error);
            }
          }
          if (view === "analytics") {
            try {
              const [byAssignee, byProject] = await Promise.all([
                getStatsByAssignee(workspaceId, activeProjId || null),
                getStatsByProject(workspaceId),
              ]);
              setAssigneeStats(byAssignee || []);
              setProjectStats(byProject || []);
            } catch (error) {
              console.error(error);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "test_suites", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          await hydrateFromBackend(workspaceId);
          if (view === "activity") {
            try {
              const rows = await getActivity(workspaceId, activeProjId || null, 30);
              setActivityFeed(rows || []);
            } catch (error) {
              console.error(error);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "test_cases", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          await hydrateFromBackend(workspaceId);
          if (view === "activity") {
            try {
              const rows = await getActivity(workspaceId, activeProjId || null, 30);
              setActivityFeed(rows || []);
            } catch (error) {
              console.error(error);
            }
          }
          if (view === "analytics") {
            try {
              const [byAssignee, byProject] = await Promise.all([
                getStatsByAssignee(workspaceId, activeProjId || null),
                getStatsByProject(workspaceId),
              ]);
              setAssigneeStats(byAssignee || []);
              setProjectStats(byProject || []);
            } catch (error) {
              console.error(error);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "test_steps", filter: `workspace_id=eq.${workspaceId}` },
        async () => {
          await hydrateFromBackend(workspaceId);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, activeProjId, view, memberNameById, showSettings]);

  function switchProj(id) {
    setActiveProjId(id); setProjDropOpen(false);
    setView("dashboard"); setActiveSuiteId(null); setActiveCaseId(null);
  }

  async function addProj() {
    if (!newProj.name.trim()) return;

    if (backendEnabled) {
      try {
        let targetWorkspaceId = workspaceId;
        if (!targetWorkspaceId) {
          targetWorkspaceId = await ensureCurrentUserWorkspace();
          await hydrateFromBackend(targetWorkspaceId);
        }

        if (!targetWorkspaceId) {
          throw new Error("No workspace is available for this account.");
        }

        const dbProject = await createProject({
          workspaceId: targetWorkspaceId,
          name: newProj.name,
          url: newProj.url,
          description: newProj.desc,
          colorIdx: newProj.ci,
        });

        const p = { id: dbProject.id, name: dbProject.name, url: dbProject.url || "", colorIdx: dbProject.color_idx || 0, suites: [] };
        setProjects(prev => [...prev, p]);
        switchProj(p.id);
        setNewProj({name:"",url:"",desc:"",ci:0});
        setShowAddProj(false);
        toast_("Project created");
        return;
      } catch (error) {
        console.error(error);
        toast_(error?.message || "Failed to create project in backend");
        return;
      }
    }

    const p = { id:uid(), name:newProj.name, url:newProj.url, colorIdx:newProj.ci, suites:[] };
    setProjects(prev => [...prev, p]);
    pushLocalActivity({
      entityType: "project",
      action: "insert",
      name: p.name,
      detail: p.url ? p.url : "Project created",
    });
    switchProj(p.id);
    setNewProj({name:"",url:"",desc:"",ci:0});
    setShowAddProj(false);
    toast_("Project created");
  }

  async function addSuite() {
    if (!newSuite.name.trim() || !activeProj) return;

    if (workspaceId) {
      try {
        const dbSuite = await createSuite({
          workspaceId,
          projectId: activeProjId,
          name: newSuite.name,
          tag: newSuite.tag || "General",
        });

        const s = { id: dbSuite.id, name: dbSuite.name, tag: dbSuite.tag || "General", cases: [] };
        setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {...p, suites:[...p.suites, s]}));
        setNewSuite({name:"",tag:""}); setShowAddSuite(false);
        toast_("Suite created");
        return;
      } catch (error) {
        console.error(error);
        toast_("Failed to create suite in backend");
      }
    }

    const s = { id:uid(), name:newSuite.name, tag:newSuite.tag||"General", cases:[] };
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {...p, suites:[...p.suites, s]}));
    pushLocalActivity({
      entityType: "suite",
      action: "insert",
      name: s.name,
      tag: s.tag,
      detail: activeProj ? `${activeProj.name} · ${s.tag}` : s.tag,
    });
    setNewSuite({name:"",tag:""}); setShowAddSuite(false);
    toast_("Suite created");
  }

  async function addCase() {
    if (!newCase.title.trim() || !activeSuite) return;

    if (workspaceId) {
      try {
        const assigneeMember = members.find((m) => (m.display_name || m.email) === newCase.assignee);
        const dbCase = await createCase({
          workspaceId,
          projectId: activeProjId,
          suiteId: activeSuiteId,
          title: newCase.title,
          priority: newCase.priority,
          status: newCase.status,
          assigneeId: solo ? null : assigneeMember?.id || null,
        });

        const c = {
          id: dbCase.id,
          title: dbCase.title,
          priority: dbCase.priority,
          status: dbCase.status,
          assignee: solo ? "You" : (assigneeMember?.display_name || assigneeMember?.email || "Unassigned"),
          steps: [],
        };

        setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
          ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {...s, cases:[...s.cases, c]})
        }));
        setActiveCaseId(c.id);
        setNewCase({title:"",priority:"Medium",assignee:teamNames[0]||"Mia",status:"Not Run"});
        setShowAddCase(false);
        toast_("Test case added");
        return;
      } catch (error) {
        console.error(error);
        toast_("Failed to create case in backend");
      }
    }

    const c = { id:uid(), title:newCase.title, priority:newCase.priority, status:newCase.status, assignee:solo?"You":newCase.assignee, steps:[] };
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {...s, cases:[...s.cases, c]})
    }));
    pushLocalActivity({
      entityType: "case",
      action: "insert",
      name: c.title,
      status: c.status,
      priority: c.priority,
      detail: activeSuite ? `${activeSuite.name} · ${c.priority}` : c.priority,
    });
    setActiveCaseId(c.id);
    setNewCase({title:"",priority:"Medium",assignee:teamNames[0]||"Mia",status:"Not Run"});
    setShowAddCase(false);
    toast_("Test case added");
  }

  function resetImportState() {
    setImportText("");
    setImportFileName("");
    setImportBusy(false);
    setShowImportModal(false);
  }

  function applyLocalImport(preview) {
    const importedSuites = (preview.suites || []).map((suite) => ({
      id: uid(),
      name: suite.name,
      tag: suite.tag || "General",
      cases: (suite.cases || []).map((testCase) => ({
        id: uid(),
        title: testCase.title,
        priority: testCase.priority || "Medium",
        status: testCase.status || "Not Run",
        assignee: solo ? "You" : (testCase.assignee || "Unassigned"),
        steps: (testCase.steps || []).map((step) => ({
          id: uid(),
          action: step.action || "",
          expected: step.expected || "",
          status: step.status || "Not Run",
        })),
      })),
    }));

    setProjects((prev) =>
      prev.map((project) =>
        project.id !== activeProjId
          ? project
          : { ...project, suites: [...project.suites, ...importedSuites] },
      ),
    );
  }

  function handleImportFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setImportText(String(reader.result || ""));
    };
    reader.onerror = () => {
      toast_("Failed to read import file");
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  async function runImport() {
    if (!activeProj || !importPreview.suites.length || importPreview.errors.length) return;

    try {
      setImportBusy(true);
      const currentProjectId = activeProjId;

      if (workspaceId) {
        await importSuiteBundle({
          workspaceId,
          projectId: currentProjectId,
          suites: importPreview.suites,
          createdBy: user?.id || null,
        });
        await hydrateFromBackend(workspaceId);
        setActiveProjId(currentProjectId);
      } else {
        applyLocalImport(importPreview);
      }

      setActiveSuiteId(null);
      setActiveCaseId(null);
      setView("suites");
      resetImportState();
      toast_(
        `Imported ${importPreview.totals.suiteCount} suites, ${importPreview.totals.caseCount} cases, and ${importPreview.totals.stepCount} steps`,
      );
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Import failed");
      setImportBusy(false);
    }
  }

  async function insertGeneratedCases(targetSuiteId, generatedCases) {
    const targetSuite = suites.find((suite) => suite.id === targetSuiteId);
    if (!targetSuite || !generatedCases.length) return;

    if (workspaceId) {
      for (const generatedCase of generatedCases) {
        const dbCase = await createCase({
          workspaceId,
          projectId: activeProjId,
          suiteId: targetSuiteId,
          title: generatedCase.title,
          priority: generatedCase.priority || "Medium",
          status: generatedCase.status || "Not Run",
          assigneeId: null,
        });

        for (let index = 0; index < (generatedCase.steps || []).length; index += 1) {
          const step = generatedCase.steps[index];
          await createStep({
            workspaceId,
            caseId: dbCase.id,
            stepOrder: index + 1,
            action: step.action || "",
            expected: step.expected || "",
            status: step.status || "Not Run",
          });
        }
      }

      await hydrateFromBackend(workspaceId);
      setActiveProjId(activeProjId);
      setActiveSuiteId(targetSuiteId);
      return;
    }

    const localCases = generatedCases.map((generatedCase) => ({
      id: uid(),
      title: generatedCase.title,
      priority: generatedCase.priority || "Medium",
      status: generatedCase.status || "Not Run",
      assignee: solo ? "You" : "Unassigned",
      steps: (generatedCase.steps || []).map((step) => ({
        id: uid(),
        action: step.action || "",
        expected: step.expected || "",
        status: step.status || "Not Run",
      })),
    }));

    setProjects((prev) => prev.map((project) => project.id !== activeProjId ? project : {
      ...project,
      suites: project.suites.map((suite) => suite.id !== targetSuiteId ? suite : {
        ...suite,
        cases: [...suite.cases, ...localCases],
      }),
    }));
    setActiveSuiteId(targetSuiteId);
  }

  async function runAIGeneration() {
    const targetSuite = suites.find((suite) => suite.id === aiForm.suiteId);
    if (!activeProj || !targetSuite) {
      toast_("Select a target suite first");
      return;
    }

    if (!aiForm.prompt.trim()) {
      toast_("Describe what you want the AI to generate");
      return;
    }

    if (!workspaceId) {
      toast_("AI generation requires the Supabase backend and OpenRouter edge function.");
      return;
    }

    try {
      setAiBusy(true);
      const result = await generateTestCases({
        projectName: activeProj.name,
        suiteName: targetSuite.name,
        suiteTag: targetSuite.tag || "General",
        prompt: aiForm.prompt.trim(),
        caseCount: aiForm.caseCount,
        model: OPENROUTER_MODEL,
      });

      await insertGeneratedCases(targetSuite.id, result?.cases || []);
      setShowAIModal(false);
      setAiForm((prev) => ({ ...prev, prompt: "", caseCount: 5 }));
      toast_(`Generated ${result?.cases?.length || 0} test cases with AI`);
    } catch (error) {
      console.error(error);
      toast_(error?.message || "AI generation failed");
    } finally {
      setAiBusy(false);
    }
  }

  function exportCsv() {
    if (!activeProj) return;

    const csv = exportProjectToCsv(activeProj);
    const stamp = new Date().toISOString().slice(0, 10);
    const safeProjectName = (activeProj.name || "project")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project";
    const fileName = `qaforge-${safeProjectName}-test-cases-${stamp}.csv`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast_("CSV export downloaded");
  }

  async function updateStatus(suiteId, caseId, status) {
    if (workspaceId) {
      try {
        await updateCaseStatus(caseId, status);
      } catch (error) {
        console.error(error);
        toast_("Failed to update status in backend");
      }
    }

    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==suiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==caseId ? c : {...c, status})
      })
    }));
    const caseTitle = activeProj?.suites
      ?.find((suite) => suite.id === suiteId)
      ?.cases?.find((testCase) => testCase.id === caseId)?.title;
    const suiteName = activeProj?.suites?.find((suite) => suite.id === suiteId)?.name;
    pushLocalActivity({
      entityType: "case",
      action: "update",
      name: caseTitle || "Test case",
      status,
      detail: suiteName ? `${suiteName} · Status changed` : "Status changed",
    });
  }

  async function addStep() {
    if (!activeSuite || !activeCase) return;

    if (workspaceId) {
      try {
        const dbStep = await createStep({ workspaceId, caseId: activeCaseId, action: "", expected: "", status: "Not Run" });
        const st = { id: dbStep.id, action: dbStep.action || "", expected: dbStep.expected || "", status: dbStep.status || "Not Run" };
        setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
          ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
            ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {...c, steps:[...c.steps, st]})
          })
        }));
        return;
      } catch (error) {
        console.error(error);
        toast_("Failed to add step in backend");
      }
    }

    const st = { id:uid(), action:"", expected:"", status:"Not Run" };
    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {...c, steps:[...c.steps, st]})
      })
    }));
  }

  async function updateStep(stepId, field, val) {
    if (!activeSuite || !activeCase) return;

    if (workspaceId) {
      try {
        await updateStepApi(stepId, { [field]: val });
      } catch (error) {
        console.error(error);
        toast_("Failed to update step in backend");
      }
    }

    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {
          ...c, steps: c.steps.map(st => st.id!==stepId ? st : {...st, [field]:val})
        })
      })
    }));
  }

  async function deleteStep(stepId) {
    if (!activeSuite || !activeCase) return;

    if (workspaceId) {
      try {
        await deleteStepApi(stepId);
      } catch (error) {
        console.error(error);
        toast_("Failed to delete step in backend");
      }
    }

    setProjects(prev => prev.map(p => p.id!==activeProjId ? p : {
      ...p, suites: p.suites.map(s => s.id!==activeSuiteId ? s : {
        ...s, cases: s.cases.map(c => c.id!==activeCaseId ? c : {
          ...c, steps: c.steps.filter(st => st.id!==stepId)
        })
      })
    }));
  }

  async function addRun() {
    if (!newRun.name.trim() || !activeProjId) return;
    const now = new Date();

    if (workspaceId) {
      try {
        const runMember = members.find((m) => (m.display_name || m.email) === newRun.runBy);
        const runById = solo ? (members.find((m) => m.status === "active")?.id || null) : (runMember?.id || null);
        const resultsPayload = Object.entries(newRun.results).map(([caseId, status]) => ({
          case_id: caseId,
          status,
          note: null,
        }));

        const runId = await createRunWithResults({
          projectId: activeProjId,
          name: newRun.name,
          runBy: runById,
          environment: newRun.env,
          notes: newRun.notes,
          results: resultsPayload,
        });

        const r = {
          id: runId,
          name: newRun.name,
          projectId: activeProjId,
          runBy: solo ? "You" : newRun.runBy,
          date: now.toISOString().slice(0, 10),
          time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          environment: newRun.env,
          notes: newRun.notes,
          results: { ...newRun.results },
        };
        setRuns((prev) => [r, ...prev.filter((x) => x.id !== runId)]);
        setActiveRunId(r.id);
        setNewRun({name:"",env:"Production",runBy:teamNames[0]||"Mia",notes:"",results:{}});
        setShowLogRun(false);
        toast_("Run logged");
        return;
      } catch (error) {
        console.error(error);
        toast_("Failed to log run in backend");
      }
    }

    const r = {
      id: uid(), name: newRun.name, projectId: activeProjId,
      runBy: solo ? "You" : newRun.runBy,
      date: now.toISOString().slice(0,10),
      time: now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),
      environment: newRun.env, notes: newRun.notes, results: {...newRun.results}
    };
    setRuns(prev => [r, ...prev]);
    pushLocalActivity({
      entityType: "run",
      action: "insert",
      name: r.name,
      detail: `${activeProj?.name || "Project"} · ${r.environment}`,
    });
    setActiveRunId(r.id);
    setNewRun({name:"",env:"Production",runBy:teamNames[0]||"Mia",notes:"",results:{}});
    setShowLogRun(false);
    toast_("Run logged");
  }

  async function handleInvite() {
    if (!invEmail.includes("@")) return;
    if (workspaceId) {
      try {
        const invitation = await inviteMember({ workspaceId, email: invEmail, role: invRole });
        setInviteLink(invitation?.invite_url || "");
        setInviteEmailSent(Boolean(invitation?.email_sent));
        setInviteEmailError(invitation?.email_error || "");
        setWorkspaceInvitations((prev) => {
          const nextInvite = invitation
            ? {
                ...invitation,
                email: invitation.email || invEmail,
                role: invitation.role || invRole,
                status: invitation.status || "pending",
              }
            : null;
          const filtered = prev.filter((item) => item.email !== (invitation?.email || invEmail));
          return nextInvite ? [nextInvite, ...filtered] : filtered;
        });
        setPendingInviteFeedback((prev) => ({
          ...prev,
          [invitation.id]: invitation?.email_sent
            ? { tone: "success", message: "Email sent." }
            : { tone: "warning", message: invitation?.email_error || "Link created. Share it manually." },
        }));
        setInvSent(true);
        toast_(invitation?.email_sent ? "Invite email sent" : "Invite link created");
        return;
      } catch (error) {
        console.error(error);
        toast_(error?.message || "Failed to send invite from backend");
        return;
      }
    }
    if (!workspaceId) {
      const localInvitation = {
        id: `local-invite-${uid()}`,
        workspace_id: "local-workspace",
        email: invEmail.trim().toLowerCase(),
        role: invRole,
        status: "pending",
        token: `local-${uid()}`,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      };
      const localInviteUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/accept-invite?token=${localInvitation.token}`
          : "";
      setInviteLink(localInviteUrl);
      setInviteEmailSent(false);
      setInviteEmailError("Local preview mode does not send email. Share the generated link manually.");
      setWorkspaceInvitations((prev) => [localInvitation, ...prev.filter((item) => item.email !== localInvitation.email)]);
      setPendingInviteFeedback((prev) => ({
        ...prev,
        [localInvitation.id]: { tone: "warning", message: "Local preview invite created." },
      }));
      pushLocalActivity({
        entityType: "invite",
        action: "insert",
        name: localInvitation.email,
        detail: `${localInvitation.role} access · Invitation created`,
      });
      setInvSent(true);
      toast_("Invite link created");
    }
  }

  async function handleMemberRoleChange(memberId, role) {
    if (!workspaceId) return;
    try {
      setMemberActionBusyId(memberId);
      const updated = await updateMemberRole(memberId, role);
      setMembers((prev) => prev.map((member) => (member.id === memberId ? { ...member, role: updated.role } : member)));
      toast_("Member role updated");
    } catch (error) {
      console.error(error);
      toast_("Failed to update member role");
    } finally {
      setMemberActionBusyId(null);
    }
  }

  async function handleResendInvitation(invitation) {
    if (!workspaceId) return;
    try {
      setPendingInviteBusyId(invitation.id);
      const resent = await resendInvitation(invitation, { workspaceId });
      setWorkspaceInvitations((prev) =>
        prev.map((item) =>
          item.id === invitation.id
            ? {
                ...item,
                ...resent,
              }
            : item,
        ),
      );
      setPendingInviteFeedback((prev) => ({
        ...prev,
        [invitation.id]: resent?.email_sent
          ? { tone: "success", message: "Invite email resent." }
          : { tone: "warning", message: resent?.email_error || "Link refreshed. Share it manually." },
      }));
      setInviteLink(resent?.invite_url || "");
      setInviteEmailSent(Boolean(resent?.email_sent));
      setInviteEmailError(resent?.email_error || "");
      toast_(resent?.email_sent ? `Invite resent to ${invitation.email}` : `Invite link refreshed for ${invitation.email}`);
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Failed to resend invitation");
    } finally {
      setPendingInviteBusyId(null);
    }
  }

  async function handleRecreateInvitation(invitation) {
    if (!workspaceId) return;
    try {
      setPendingInviteBusyId(invitation.id);
      const replacement = await recreateInvitation(invitation, { workspaceId });
      setWorkspaceInvitations((prev) => {
        const expiredInvite = { ...invitation, status: "expired" };
        const withoutReplacement = prev.filter((item) => item.id !== replacement.id);
        return [
          {
            ...replacement,
            email: replacement.email || invitation.email,
            role: replacement.role || invitation.role,
            status: replacement.status || "pending",
          },
          ...withoutReplacement.map((item) => (item.id === invitation.id ? expiredInvite : item)),
        ];
      });
      setPendingInviteFeedback((prev) => {
        const next = { ...prev };
        delete next[invitation.id];
        next[replacement.id] = replacement?.email_sent
          ? { tone: "success", message: "Replacement invite sent." }
          : { tone: "warning", message: replacement?.email_error || "Replacement link created. Share it manually." };
        return next;
      });
      setInviteLink(replacement?.invite_url || "");
      setInviteEmailSent(Boolean(replacement?.email_sent));
      setInviteEmailError(replacement?.email_error || "");
      toast_(replacement?.email_sent ? `Replacement invite sent to ${invitation.email}` : `Replacement invite created for ${invitation.email}`);
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Failed to create a replacement invitation");
    } finally {
      setPendingInviteBusyId(null);
    }
  }

  async function handleCancelInvitation(invitationId) {
    if (!workspaceId) return;
    try {
      setPendingInviteBusyId(invitationId);
      const cancelledInvite = await cancelInvitation(invitationId);
      setWorkspaceInvitations((prev) =>
        prev.map((invite) =>
          invite.id === invitationId
            ? {
                ...invite,
                ...cancelledInvite,
              }
            : invite,
        ),
      );
      setPendingInviteFeedback((prev) => {
        const next = { ...prev };
        delete next[invitationId];
        return next;
      });
      toast_("Invitation cancelled");
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Failed to cancel invitation");
    } finally {
      setPendingInviteBusyId(null);
    }
  }

  async function handleCopyInvitationLink(invitation) {
    try {
      const link = invitation?.invite_url || getInvitationLink(invitation);
      await navigator.clipboard.writeText(link);
      setInviteLink(link);
      setPendingInviteFeedback((prev) => ({
        ...prev,
        [invitation.id]: { tone: "success", message: "Invite link copied." },
      }));
      toast_("Invite link copied");
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Failed to copy invite link");
    }
  }

  async function hydrateRunsForProject(projectId) {
    if (!workspaceId || !projectId) return;
    try {
      const dbRuns = await getRuns(projectId, 50);
      const allResults = await Promise.all((dbRuns || []).map((run) => getRunResults(run.id)));
      const mappedRuns = (dbRuns || []).map((run, idx) => {
        const createdAt = run.created_at ? new Date(run.created_at) : new Date();
        const runResults = allResults[idx] || [];
        return {
          id: run.id,
          name: run.name,
          projectId: run.project_id,
          runBy: run.run_by ? (memberNameById.get(run.run_by) || "Member") : "You",
          date: run.created_at ? run.created_at.slice(0, 10) : createdAt.toISOString().slice(0, 10),
          time: createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          environment: run.environment || "Production",
          notes: run.notes || "",
          results: Object.fromEntries(runResults.map((r) => [r.case_id, r.status])),
        };
      });
      setRuns((prev) => {
        const otherProjects = prev.filter((r) => r.projectId !== projectId);
        return [...mappedRuns, ...otherProjects];
      });
    } catch (error) {
      console.error(error);
      toast_("Failed to load regression runs from backend");
    }
  }

  async function handleRemoveMember(memberId) {
    if (!workspaceId) return;
    try {
      setMemberActionBusyId(memberId);
      const removedMember = members.find((member) => member.id === memberId);
      const removedName = removedMember?.display_name || removedMember?.email || "Member";
      await removeMember(memberId);
      setMembers((prev) => prev.filter((member) => member.id !== memberId));
      setProjects((prev) =>
        prev.map((project) => ({
          ...project,
          suites: project.suites.map((suite) => ({
            ...suite,
            cases: suite.cases.map((testCase) =>
              testCase.assignee === removedName
                ? { ...testCase, assignee: "Unassigned" }
                : testCase,
            ),
          })),
        })),
      );
      toast_("Member removed");
    } catch (error) {
      console.error(error);
      toast_("Failed to remove member");
    } finally {
      setMemberActionBusyId(null);
    }
  }

  async function handleArchiveProject(projectId) {
    if (!workspaceId || !projectId) return;
    try {
      await archiveProjectApi(projectId);
      setProjects((prev) => prev.filter((project) => project.id !== projectId));
      setRuns((prev) => prev.filter((run) => run.projectId !== projectId));
      if (activeProjId === projectId) {
        switchProj(null);
      }
      toast_("Project archived");
    } catch (error) {
      console.error(error);
      toast_("Failed to archive project");
    }
  }

  async function handleProfileSave() {
    if (!currentMember) return;

    const displayName = profileForm.displayName.trim();
    const avatarUrl = profileForm.avatarUrl.trim();
    const avatarColor = profileForm.avatarColor || AVATAR_COLOR_OPTIONS[0];

    if (!displayName) {
      toast_("Display name is required");
      return;
    }

    if (profileForm.password && profileForm.password.length < 6) {
      toast_("Password must be at least 6 characters");
      return;
    }

    if (profileForm.password !== profileForm.confirmPassword) {
      toast_("Passwords do not match");
      return;
    }

    try {
      setProfileBusy(true);

      if (workspaceId) {
        await updateMyProfile({
          memberId: currentMember.id,
          displayName,
          avatarColor,
          avatarUrl,
        });
      }

      if (workspaceId && (profileForm.password || displayName !== (user?.user_metadata?.full_name || "") || avatarUrl !== (user?.user_metadata?.avatar_url || ""))) {
        const updatedUser = await updateCurrentUser({
          ...(profileForm.password ? { password: profileForm.password } : {}),
          fullName: displayName,
          avatarUrl,
        });
        if (updatedUser) {
          setUser(updatedUser);
        }
      }

      if (!workspaceId) {
        setMembers((prev) => prev.map((member) => member.id !== currentMember.id ? member : {
          ...member,
          display_name: displayName,
          avatar_color: avatarColor,
          avatar_url: avatarUrl,
        }));
        setUser((prev) => prev ? {
          ...prev,
          user_metadata: {
            ...(prev.user_metadata || {}),
            full_name: displayName,
            avatar_url: avatarUrl,
          },
        } : prev);
      } else {
        await hydrateFromBackend(workspaceId);
      }

      setProfileForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));
      toast_(profileForm.password ? "Profile and password updated" : "Profile updated");
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Failed to update profile");
    } finally {
      setProfileBusy(false);
    }
  }

  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !currentMember) return;

    if (!PROFILE_AVATAR_MIME_TYPES.includes(file.type)) {
      toast_("Use PNG, JPG, WEBP, or GIF");
      return;
    }

    if (file.size > PROFILE_AVATAR_MAX_BYTES) {
      toast_("Profile image must be 2 MB or smaller");
      return;
    }

    try {
      setAvatarUploadBusy(true);

      if (!workspaceId) {
        const localUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Failed to read image"));
          reader.readAsDataURL(file);
        });
        setProfileForm((prev) => ({ ...prev, avatarUrl: localUrl }));
        toast_("Profile image selected");
        return;
      }

      const targetUserId = user?.id || currentMember.user_id;
      if (!targetUserId) {
        throw new Error("Current user is missing");
      }

      const uploaded = await uploadProfileAvatar(targetUserId, file);
      setProfileForm((prev) => ({ ...prev, avatarUrl: uploaded.publicUrl }));
      toast_("Profile image uploaded");
    } catch (error) {
      console.error(error);
      toast_(error?.message || "Failed to upload profile image");
    } finally {
      setAvatarUploadBusy(false);
    }
  }

  const NAV = [
    {id:"dashboard", icon:LayoutDashboard, label:"Dashboard"},
    {id:"suites",    icon:FlaskConical,    label:"Test Suites"},
    {id:"runs",      icon:PlayCircle,      label:"Regression Runs"},
    {id:"activity",  icon:Activity,        label:"Activity"},
    {id:"analytics", icon:BarChart3,       label:"Analytics"}
  ];

  const projRuns = activeProj ? runs.filter(r => r.projectId === activeProjId) : runs;

  // Views

  function renderDashboard() {
    if (!activeProj) {
      const gs = calcStats(projects.flatMap(p => p.suites));
      if (!projects.length) {
        return (
          <div style={{animation:"slideUp .3s ease"}}>
            {solo && <SoloBanner onInvite={()=>setShowInvite(true)}/>}
            <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],marginBottom:6}}>Set up your workspace</h1>
            <p style={{color:"#9ca3af",fontSize:14,marginBottom:24}}>Create your first project to start organizing suites, cases, and regression runs.</p>
            <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:20,padding:isMobile?"24px 20px":"36px 32px",display:"grid",gridTemplateColumns:isMobile?"1fr":"1.2fr .8fr",gap:isMobile?18:24,alignItems:"center"}}>
              <div>
                <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"6px 12px",borderRadius:999,border:"1px solid "+V[200],background:V[50],fontSize:11,fontWeight:700,color:V[700],letterSpacing:".04em",textTransform:"uppercase",marginBottom:16}}>
                  <Sparkles size={12}/> First-time setup
                </div>
                <div style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],lineHeight:1.1,marginBottom:12}}>Start with one project, then layer in suites and cases.</div>
                <div style={{fontSize:14,color:"#6b7280",lineHeight:1.7,marginBottom:18,maxWidth:560}}>
                  QAForge works best when each product area has a single top-level project. From there you can invite teammates, add suites, and log your first regression run.
                </div>
                <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
                  <Btn onClick={()=>setShowAddProj(true)} icon={Plus}>Create First Project</Btn>
                  {solo && <Btn onClick={()=>setShowInvite(true)} variant="light" icon={UserPlus}>Invite Teammate</Btn>}
                </div>
              </div>
              <div style={{background:"linear-gradient(135deg,"+V[50]+","+V[100]+")",border:"1px solid "+V[200],borderRadius:18,padding:22}}>
                {[
                  "Create a project",
                  "Add suites for major flows",
                  "Add test cases and steps",
                  "Log your first run",
                ].map((step, index) => (
                  <div key={step} style={{display:"flex",alignItems:"center",gap:12,padding:index < 3 ? "0 0 14px" : "0"}}>
                    <div style={{width:28,height:28,borderRadius:9,background:"#fff",border:"1px solid "+V[200],display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:V[700],flexShrink:0}}>
                      {index + 1}
                    </div>
                    <div style={{fontSize:13,fontWeight:600,color:V[900]}}>{step}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          {solo && <SoloBanner onInvite={()=>setShowInvite(true)}/>}
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],marginBottom:6}}>All Projects</h1>
          <p style={{color:"#9ca3af",fontSize:14,marginBottom:24}}>{projects.length} projects - {gs.total} test cases</p>
          <div style={{display:"grid",gridTemplateColumns:isMobile?"repeat(2,minmax(0,1fr))":"repeat(5,1fr)",gap:14,marginBottom:24}}>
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
        <div style={{display:"flex",justifyContent:"space-between",alignItems:isMobile?"stretch":"flex-start",flexDirection:isMobile?"column":"row",gap:isMobile?16:0,marginBottom:26}}>
          <div style={{display:"flex",alignItems:isMobile?"flex-start":"center",gap:16}}>
            <div style={{width:52,height:52,borderRadius:14,background:col.bg,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 16px "+col.dot+"44"}}><FolderKanban size={26} color="#fff" strokeWidth={1.8}/></div>
            <div>
              <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950]}}>{activeProj.name}</h1>
              <div style={{fontSize:12,color:"#9ca3af",marginTop:4,display:"flex",gap:10,flexWrap:"wrap"}}>
                <span style={{display:"flex",alignItems:"center",gap:4}}><Globe size={12}/>{activeProj.url}</span>
                <span>- {suites.length} suites - {stats.total} cases</span>
              </div>
            </div>
          </div>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <Btn onClick={()=>handleArchiveProject(activeProj.id)} variant="ghost" icon={Trash2} small>Archive Project</Btn>
            <Btn onClick={exportCsv} variant="ghost" icon={Download} small>Export CSV</Btn>
            <Btn onClick={()=>setShowAIModal(true)} variant="light" icon={WandSparkles} small>Generate With AI</Btn>
            <Btn onClick={()=>setShowImportModal(true)} variant="light" icon={ClipboardList} small>Import Cases</Btn>
            <Btn onClick={()=>setShowAddSuite(true)} icon={Plus} small>New Suite</Btn>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:isMobile?"repeat(2,minmax(0,1fr))":"repeat(5,1fr)",gap:14,marginBottom:22}}>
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
        <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"340px 1fr",gap:20,marginBottom:20}}>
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
                  <div style={{fontSize:10,color:"#9ca3af",marginTop:3}}>{prog}% - {s.cases.length} cases</div>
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
          <div style={{display:"flex",justifyContent:"space-between",alignItems:isMobile?"stretch":"flex-start",flexDirection:isMobile?"column":"row",gap:isMobile?14:0,marginBottom:22}}>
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
              <div key={st.id} style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"28px 1fr 1fr auto auto",gap:12,alignItems:"start",padding:"14px 0",borderBottom:notLast?"1px solid "+V[50]:"none"}}>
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
              <p style={{color:"#9ca3af",fontSize:13,marginTop:5}}>{activeSuite.cases.length} cases - {suiteProgress(activeSuite.cases)}% complete</p>
            </div>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {["All",...Object.keys(SC)].map(s => (
                  <button key={s} onClick={()=>setFilterStatus(s)}
                    style={{padding:"5px 11px",borderRadius:7,border:"1.5px solid "+(filterStatus===s ? (SC[s]?.border||V[300]) : "#e5e7eb"),background:filterStatus===s ? (SC[s]?.bg||V[50]) : "#fff",color:filterStatus===s ? (SC[s]?.color||V[700]) : "#9ca3af",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{s}</button>
                ))}
              </div>
              <Btn onClick={()=>setShowAIModal(true)} variant="light" icon={WandSparkles} small>Generate With AI</Btn>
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
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <Btn onClick={exportCsv} variant="ghost" icon={Download}>Export CSV</Btn>
            <Btn onClick={()=>setShowAIModal(true)} variant="light" icon={WandSparkles}>Generate With AI</Btn>
            <Btn onClick={()=>setShowImportModal(true)} variant="light" icon={ClipboardList}>Import Cases</Btn>
            <Btn onClick={()=>setShowAddSuite(true)} icon={Plus}>New Suite</Btn>
          </div>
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
          {!suites.length && (
            <div style={{background:"transparent",border:"2px dashed "+V[200],borderRadius:16,padding:"32px 24px",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",textAlign:"center",minHeight:220}}>
              <ClipboardList size={28} color={V[300]} strokeWidth={1.6} style={{marginBottom:12}}/>
              <div style={{fontSize:15,fontWeight:700,color:V[900],marginBottom:6}}>Import your existing QA suite</div>
              <div style={{fontSize:13,color:"#9ca3af",lineHeight:1.6,maxWidth:260,marginBottom:18}}>
                Paste rows from Excel or upload a CSV to create suites, cases, and steps in one pass.
              </div>
              <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center"}}>
                <Btn onClick={exportCsv} variant="ghost" icon={Download}>Export CSV</Btn>
                <Btn onClick={()=>setShowAIModal(true)} variant="light" icon={WandSparkles}>Generate With AI</Btn>
                <Btn onClick={()=>setShowImportModal(true)} variant="light" icon={ClipboardList}>Import Cases</Btn>
                <Btn onClick={()=>setShowAddSuite(true)} icon={Plus}>Create Suite</Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  function renderRuns() {
    if (!activeProj && !projects.length) {
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:V[950],marginBottom:6}}>Regression Runs</h1>
          <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>Runs appear after you create a project and start logging execution results.</p>
          <div style={{background:"#fff",border:"1.5px dashed "+V[200],borderRadius:16,padding:"48px 24px",textAlign:"center"}}>
            <PlayCircle size={32} color={V[300]} strokeWidth={1.5} style={{margin:"0 auto 14px",display:"block"}}/>
            <div style={{fontSize:15,fontWeight:600,color:V[800],marginBottom:6}}>No projects yet</div>
            <div style={{fontSize:13,color:"#9ca3af",marginBottom:20}}>Create a project first, then suites and cases, before logging regression runs.</div>
            <Btn onClick={()=>setShowAddProj(true)} icon={Plus}>Create First Project</Btn>
          </div>
        </div>
      );
    }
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
                      <span style={{display:"flex",alignItems:"center",gap:4}}><CalendarDays size={11}/>{activeRun.date} - {activeRun.time}</span>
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
            <p style={{color:"#9ca3af",fontSize:14,marginTop:5}}>{projRuns.length} run{projRuns.length!==1?"s":""} recorded{activeProj?" - "+activeProj.name:""}</p>
          </div>
          {activeProj && <Btn onClick={()=>setShowLogRun(true)} icon={PlayCircle}>Log New Run</Btn>}
        </div>
        {projRuns.length>=2 && (
          <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:22,marginBottom:20}}>
            <div style={{fontSize:13,fontWeight:700,color:V[900],marginBottom:14,display:"flex",alignItems:"center",gap:8}}><TrendingUp size={15} color={V[600]}/> Pass Rate Trend</div>
            <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
              {(activeProj
                ? [{proj:activeProj,rs:projRuns,trend:runTrend}]
                : projects.map(p=>({proj:p,rs:runs.filter(r=>r.projectId===p.id),trend:[]})))
                .filter(x=>x.rs.length>0)
                .map(({proj,rs,trend}) => {
                const latestRate = trend?.[0]?.pass_rate ?? runStats(rs[0]).passRate;
                const prevRate = trend?.[1]?.pass_rate ?? (rs[1] ? runStats(rs[1]).passRate : null);
                const delta = prevRate !== null ? latestRate - prevRate : 0;
                return (
                  <div key={proj.id} style={{display:"flex",alignItems:"center",gap:14,background:"#fafafa",border:"1px solid "+V[100],borderRadius:12,padding:"12px 16px",flex:"1 1 200px",minWidth:200}}>
                    <ProjIcon ci={proj.colorIdx} size={32}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:600,color:V[800],marginBottom:6}}>{proj.name}</div>
                      <div style={{display:"flex",gap:3,alignItems:"flex-end",height:28}}>
                        {(trend?.length ? [...trend].reverse() : [...rs].reverse().slice(-7)).map((run,i) => {
                          const passRate = run.pass_rate ?? runStats(run).passRate;
                          const label = run.run_date ? String(run.run_date).slice(0, 10) : run.date;
                          const h = Math.max(4,Math.round(passRate/100*28));
                          const c = passRate>=70?"#16a34a":passRate>=40?"#d97706":"#dc2626";
                          return <div key={i} title={label+": "+passRate+"%"} style={{width:8,height:h,borderRadius:3,background:c,opacity:.85}}/>;
                        })}
                      </div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:20,fontWeight:800,color:latestRate>=70?"#16a34a":latestRate>=40?"#d97706":"#dc2626",fontFamily:"'Outfit',sans-serif",lineHeight:1}}>{latestRate}%</div>
                      {prevRate !== null && <div style={{fontSize:10,color:delta>0?"#16a34a":delta<0?"#dc2626":"#9ca3af",fontWeight:600,marginTop:3,display:"flex",alignItems:"center",gap:2,justifyContent:"flex-end"}}>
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
                      <span style={{display:"flex",alignItems:"center",gap:3}}><CalendarDays size={10}/>{run.date} - {run.time}</span>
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
    if (!projects.length) {
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>Activity</h1>
          <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>Team activity will appear once your workspace starts changing.</p>
          <div style={{background:"#fff",border:"1.5px dashed "+V[200],borderRadius:16,padding:"44px 24px",textAlign:"center"}}>
            <Activity size={30} color={V[300]} strokeWidth={1.5} style={{margin:"0 auto 12px",display:"block"}}/>
            <div style={{fontSize:15,fontWeight:600,color:V[800],marginBottom:6}}>Nothing to show yet</div>
            <div style={{fontSize:13,color:"#9ca3af"}}>Create your first project or invite a teammate to start generating workspace activity.</div>
          </div>
        </div>
      );
    }
    const fallbackEvents = [
      {id:1,actor:"Mia",action:"marked Failed",label:"Forgot password flow",detail:"Status: Failed",time:"2h ago",icon:XCircle,color:"#dc2626"},
      {id:2,actor:"Sam",action:"logged run",label:"Daily Regression - Mar 11",detail:"Marketing Website - Production",time:"3h ago",icon:PlayCircle,color:V[600]},
      {id:3,actor:"Alex",action:"added case",label:"Biometric login setup",detail:"Mobile App - Onboarding",time:"5h ago",icon:Plus,color:"#16a34a"},
    ];
    const events = activityFeed.length
      ? activityFeed.map((row) => {
          const cfg = activityConfig(row);
          return {
            id: row.id,
            actor: row.actor_name || "You",
            action: cfg.action,
            label: cfg.label,
            detail: cfg.detail,
            time: relativeTimeLabel(row.created_at),
            icon: cfg.icon,
            color: cfg.color,
          };
        })
      : fallbackEvents;
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>Activity</h1>
        <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>{solo?"Your recent testing activity":"Recent team activity"}</p>
        <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:16,padding:24}}>
          {activityLoading && <div style={{fontSize:12,color:"#9ca3af",marginBottom:14}}>Loading activity...</div>}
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
                  <div style={{fontSize:11,color:"#9ca3af"}}>{e.detail} - {e.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderAnalytics() {
    if (!projects.length) {
      return (
        <div style={{animation:"slideUp .3s ease"}}>
          <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>Analytics</h1>
          <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>Analytics unlock as soon as your workspace has test cases.</p>
          <div style={{background:"#fff",border:"1.5px dashed "+V[200],borderRadius:16,padding:"44px 24px",textAlign:"center"}}>
            <BarChart3 size={30} color={V[300]} strokeWidth={1.5} style={{margin:"0 auto 12px",display:"block"}}/>
            <div style={{fontSize:15,fontWeight:600,color:V[800],marginBottom:6}}>No analytics yet</div>
            <div style={{fontSize:13,color:"#9ca3af",marginBottom:20}}>Create a project and add some test cases to start seeing pass rates and workload breakdowns.</div>
            <Btn onClick={()=>setShowAddProj(true)} icon={Plus}>Create First Project</Btn>
          </div>
        </div>
      );
    }
    const allCases = (activeProj ? activeProj.suites : projects.flatMap(p => p.suites)).flatMap(s => s.cases);
    const fallbackByA = {};
    allCases.forEach(c => {
      const k = solo ? "You" : c.assignee;
      if (!fallbackByA[k]) fallbackByA[k] = {name:k,total:0,passed:0,failed:0,inProg:0,blocked:0,notRun:0};
      fallbackByA[k].total++;
      if(c.status==="Passed")fallbackByA[k].passed++;
      else if(c.status==="Failed")fallbackByA[k].failed++;
      else if(c.status==="In Progress")fallbackByA[k].inProg++;
      else if(c.status==="Blocked")fallbackByA[k].blocked++;
      else fallbackByA[k].notRun++;
    });
    const aList = assigneeStats.length
      ? assigneeStats.map((row) => ({
          name: row.display_name || "You",
          total: row.total || 0,
          passed: row.passed || 0,
          failed: row.failed || 0,
          inProg: Math.max((row.total || 0) - (row.passed || 0) - (row.failed || 0), 0),
          blocked: 0,
          notRun: 0,
        }))
      : Object.values(fallbackByA).sort((a,b) => b.passed-a.passed);
    const priCounts = {"High":0,"Medium":0,"Low":0};
    allCases.forEach(c => priCounts[c.priority]++);
    const summaryStats = activeProj
      ? getStatsForProject(activeProj)
      : {
          total: projectStats.reduce((sum, row) => sum + (row.total || 0), 0),
          counts: {
            Passed: projectStats.reduce((sum, row) => sum + (row.passed || 0), 0),
            Failed: projectStats.reduce((sum, row) => sum + (row.failed || 0), 0),
            Blocked: projectStats.reduce((sum, row) => sum + (row.blocked || 0), 0),
            "In Progress": projectStats.reduce((sum, row) => sum + (row.inProgress || 0), 0),
            "Not Run": projectStats.reduce((sum, row) => sum + (row.notRun || 0), 0),
          },
          passRate: 0,
        };
    summaryStats.passRate = summaryStats.total ? Math.round((summaryStats.counts.Passed / summaryStats.total) * 100) : 0;
    return (
      <div style={{animation:"slideUp .3s ease"}}>
        <h1 style={{fontFamily:"'Outfit',sans-serif",fontSize:26,fontWeight:800,color:V[950],marginBottom:6}}>Analytics</h1>
        <p style={{color:"#9ca3af",fontSize:14,marginBottom:22}}>{activeProj?activeProj.name:"All Projects"} - {summaryStats.total} cases</p>
        {analyticsLoading && <div style={{fontSize:12,color:"#9ca3af",marginBottom:14}}>Loading analytics...</div>}
        <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:20,marginBottom:20}}>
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
              const I = c.icon; const n = summaryStats.counts[s] || 0;
              const pct = summaryStats.total ? Math.round(n/summaryStats.total*100) : 0;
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

  // Main render

  if (entryScreen !== "app") {
    return <EntryScreenFrame screen={entryScreen} />;
  }

  if (backendEnabled && authLoading) {
    return (
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#f8f7ff",fontFamily:"'DM Sans','Segoe UI',sans-serif",color:"#6b7280",fontSize:14}}>
        Checking session...
      </div>
    );
  }

  if (backendEnabled && !session) {
    if (!authTransitioning) {
      return <EntryScreenFrame screen="login" />;
    }
    return (
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#f8f7ff",fontFamily:"'DM Sans','Segoe UI',sans-serif",color:"#6b7280",fontSize:14}}>
        Completing sign in...
      </div>
    );
  }

  if (inviteAccepting) {
    return (
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#f8f7ff",fontFamily:"'DM Sans','Segoe UI',sans-serif",color:"#6b7280",fontSize:14}}>
        Accepting invitation...
      </div>
    );
  }

  return (
    <div style={{display:isMobile?"block":"flex",minHeight:"100vh",background:"#f8f7ff",fontFamily:"'DM Sans','Segoe UI',sans-serif",overflow:isMobile?"auto":"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;} ::-webkit-scrollbar-track{background:#f4f4fe;} ::-webkit-scrollbar-thumb{background:#dcd8fc;border-radius:99px;}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      `}</style>

      {/* SIDEBAR */}
      <aside style={{width:isMobile?"100%":240,background:"#fff",borderRight:isMobile?"none":"1px solid "+V[100],borderBottom:isMobile?"1px solid "+V[100]:"none",display:"flex",flexDirection:"column",flexShrink:0}}>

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
                      <div style={{fontSize:10,color:"#9ca3af"}}>{ps.total} cases - {ps.passRate}% pass</div>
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
        <nav style={{padding:"14px 12px",flex:isMobile?"none":1,overflowX:isMobile?"auto":"hidden",overflowY:isMobile?"hidden":"auto",display:isMobile?"flex":"block",gap:isMobile?8:0}}>
          {NAV.map(item => {
            const active = view===item.id && !activeSuiteId;
            const I = item.icon;
            return (
              <button key={item.id} onClick={()=>{setView(item.id);setActiveSuiteId(null);setActiveCaseId(null);setActiveRunId(null);}}
                style={{width:isMobile?"auto":"100%",minWidth:isMobile?120:undefined,display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:9,border:"none",cursor:"pointer",background:active?V[50]:"transparent",color:active?V[700]:"#9ca3af",fontSize:13,fontWeight:active?600:500,textAlign:"left",marginBottom:isMobile?0:2,transition:"all .15s",boxShadow:active?"inset 3px 0 0 "+V[500]:"none",flexShrink:0}}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background=V[50];e.currentTarget.style.color=V[600];}}}
                onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#9ca3af";}}}>
                <I size={15} strokeWidth={active?2.2:1.8}/>{item.label}
              </button>
            );
          })}
          {activeProj && (
            <>
              <div style={{margin:isMobile?"0 0 0 4px":"18px 0 8px 12px",fontSize:10,color:V[400],fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",display:isMobile?"inline-flex":"block",alignItems:"center"}}>Suites</div>
              {suites.map(s => {
                const active = activeSuiteId===s.id;
                const prog = suiteProgress(s.cases);
                const dot = prog>=70?"#16a34a":prog>=40?"#d97706":"#dc2626";
                return (
                  <button key={s.id} onClick={()=>{setView("suites");setActiveSuiteId(s.id);setActiveCaseId(null);}}
                    style={{width:isMobile?"auto":"100%",minWidth:isMobile?160:undefined,display:"flex",alignItems:"center",gap:9,padding:"8px 12px",borderRadius:9,border:"none",cursor:"pointer",background:active?V[50]:"transparent",color:active?V[800]:"#6b7280",fontSize:12,fontWeight:active?600:400,textAlign:"left",marginBottom:isMobile?0:1,transition:"all .15s",boxShadow:active?"inset 3px 0 0 "+V[500]:"none",flexShrink:0}}
                    onMouseEnter={e=>{if(!active){e.currentTarget.style.background=V[50];e.currentTarget.style.color=V[700];}}}
                    onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#6b7280";}}}>
                    <div style={{width:7,height:7,borderRadius:"50%",background:dot,flexShrink:0}}/>
                    <span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name}</span>
                    <span style={{fontSize:10,color:active?V[500]:"#d1d5db",fontWeight:600}}>{prog}%</span>
                  </button>
                );
              })}
              <button onClick={()=>setShowAddSuite(true)}
                style={{width:isMobile?"auto":"100%",display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:9,border:"1.5px dashed "+V[200],cursor:"pointer",background:"transparent",color:V[400],fontSize:12,marginTop:isMobile?0:8,fontFamily:"inherit",transition:"all .15s",flexShrink:0}}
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
                    {teamNames.slice(0,3).map((m,i) => <div key={m} style={{marginLeft:i>0?-6:0,width:16,height:16,borderRadius:"50%",background:avatarBg(m),border:"1.5px solid #fff",fontSize:8,fontWeight:700,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}>{m[0]}</div>)}
                  </div>
                  {activeMembers.length} members active
                </div>
              </div>
            </div>
          )}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 10px",borderRadius:8,background:"#f9fafb",border:"1px solid #e5e7eb"}}>
            <span style={{fontSize:11,color:"#6b7280",fontWeight:500}}>
              {solo ? "Invite teammates to unlock team features" : `${currentMember?.role || "member"} access`}
            </span>
            <button
              onClick={() => setShowSettings(true)}
              style={{padding:"3px 10px",borderRadius:6,border:"1px solid "+V[200],background:V[50],color:V[700],fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}
            >
              Manage
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
        {/* Topbar */}
        <header style={{padding:isMobile?"12px 16px":"0 28px",minHeight:isMobile?88:62,display:"flex",alignItems:isMobile?"flex-start":"center",justifyContent:"space-between",flexDirection:isMobile?"column":"row",gap:isMobile?12:0,borderBottom:"1px solid "+V[100],background:"#fff",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13,color:"#9ca3af"}}>
            {!activeProj ? <span style={{color:V[800],fontWeight:600}}>All Projects</span>
              : activeSuiteId
                ? activeCaseId
                  ? <><button onClick={()=>setActiveCaseId(null)} style={{background:"none",border:"none",color:V[500],cursor:"pointer",fontSize:13,fontWeight:500,padding:0,fontFamily:"inherit"}}>{activeSuite&&activeSuite.name}</button><ChevronRight size={14}/><span style={{color:V[800],fontWeight:600,maxWidth:280,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{activeCase&&activeCase.title}</span></>
                  : <span style={{color:V[800],fontWeight:600}}>{activeSuite&&activeSuite.name}</span>
                : <span style={{color:V[800],fontWeight:600}}>{NAV.find(n=>n.id===view)&&NAV.find(n=>n.id===view).label}</span>
            }
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",width:isMobile?"100%":"auto"}}>
            {activeProj && (
              <div style={{display:"flex",alignItems:"center",gap:7,background:V[50],border:"1px solid "+V[200],borderRadius:99,padding:"4px 12px 4px 7px"}}>
                <ProjIcon ci={activeProj.colorIdx} size={20}/>
                <span style={{fontSize:12,fontWeight:600,color:V[700]}}>{activeProj.name}</span>
              </div>
            )}
            <div style={{display:"flex",alignItems:"center",gap:8,background:"#f9fafb",border:"1.5px solid "+V[100],borderRadius:10,padding:"7px 14px"}}>
              <Search size={14} color={V[400]}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search cases..."
                style={{background:"none",border:"none",outline:"none",color:"#374151",fontSize:13,width:isMobile?110:150,fontFamily:"inherit"}}/>
            </div>
            {solo
              ? <Av name={currentMember?.display_name || "You"} size={28} solo avatarUrl={currentMember?.avatar_url} avatarColor={currentMember?.avatar_color}/>
              : <div style={{display:"flex"}}>{teamNames.map((a,i)=><div key={a} style={{marginLeft:i>0?-8:0}}><Av name={a} size={28}/></div>)}</div>}
            <button style={{width:36,height:36,borderRadius:10,background:V[50],border:"1.5px solid "+V[100],cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Bell size={15} color={V[500]}/></button>
            <button onClick={()=>setShowSettings(true)} style={{width:36,height:36,borderRadius:10,background:V[50],border:"1.5px solid "+V[100],cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Settings size={15} color={V[500]}/></button>
            <button onClick={handleSignOut} style={{padding:"8px 12px",borderRadius:10,border:"1.5px solid "+V[200],background:"#fff",color:V[700],fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Sign out</button>
          </div>
        </header>

        <div style={{flex:1,overflow:"auto",padding:shellPadding}}>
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
            {!solo && <Field label="Assignee"><SInput value={newCase.assignee} onChange={v=>setNewCase(p=>({...p,assignee:v}))} options={teamNames}/></Field>}
          </div>
          <Field label="Initial Status"><SInput value={newCase.status} onChange={v=>setNewCase(p=>({...p,status:v}))} options={Object.keys(SC)}/></Field>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:12}}>
            <Btn onClick={()=>setShowAddCase(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={addCase} icon={Plus}>Add Test Case</Btn>
          </div>
        </Modal>
      )}

      {/* AI Generation */}
      {showAIModal && activeProj && (
        <Modal title="Generate Test Cases With AI" onClose={()=>{setShowAIModal(false); setAiBusy(false);}} icon={WandSparkles} width="min(720px,95vw)">
          <div style={{background:"linear-gradient(135deg,"+V[50]+","+V[100]+")",border:"1px solid "+V[200],borderRadius:14,padding:"14px 16px",marginBottom:18}}>
            <div style={{fontSize:13,fontWeight:700,color:V[900],marginBottom:4}}>OpenRouter model</div>
            <div style={{fontSize:12,color:V[700]}}>{OPENROUTER_MODEL}</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 120px",gap:16}}>
            <Field label="Target Suite">
              <select
                value={aiForm.suiteId}
                onChange={(e)=>setAiForm((prev)=>({...prev,suiteId:e.target.value}))}
                style={{width:"100%",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,outline:"none",fontFamily:"inherit",cursor:"pointer"}}
              >
                {suites.map((suite) => (
                  <option key={suite.id} value={suite.id}>{suite.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Case Count">
              <SInput value={String(aiForm.caseCount)} onChange={(v)=>setAiForm((prev)=>({...prev,caseCount:Number(v)}))} options={["3","5","7","10"]} />
            </Field>
          </div>
          <div style={{fontSize:11,color:"#9ca3af",marginTop:-8,marginBottom:14}}>
            {suites.find((suite)=>suite.id===aiForm.suiteId)?.name || "Select a suite"} in {activeProj.name}
          </div>
          <Field label="Generation Prompt">
            <textarea
              value={aiForm.prompt}
              onChange={(e)=>setAiForm((prev)=>({...prev,prompt:e.target.value}))}
              placeholder="Example: Generate high-priority checkout tests for guest checkout, failed card handling, taxes, coupons, and order confirmation."
              style={{width:"100%",minHeight:180,boxSizing:"border-box",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:12,padding:"12px 14px",color:"#111827",fontSize:13,outline:"none",fontFamily:"inherit",lineHeight:1.6,resize:"vertical"}}
            />
          </Field>
          <div style={{background:"#f9fafb",border:"1px solid #e5e7eb",borderRadius:12,padding:"12px 14px",fontSize:12,color:"#6b7280",lineHeight:1.7}}>
            The AI will return structured manual test cases with steps and insert them into the selected suite as <strong>Not Run</strong> items.
          </div>
          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:18}}>
            <Btn onClick={()=>setShowAIModal(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={runAIGeneration} icon={WandSparkles} disabled={aiBusy || !aiForm.prompt.trim() || !aiForm.suiteId}>
              {aiBusy ? "Generating..." : "Generate Cases"}
            </Btn>
          </div>
        </Modal>
      )}

      {/* Import Cases */}
      {showImportModal && (
        <Modal title="Import Suites, Cases, and Steps" onClose={resetImportState} icon={ClipboardList} width="min(840px,96vw)">
          <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1.1fr .9fr",gap:24}}>
            <div>
              <Field label="Paste from Excel or CSV">
                <textarea
                  value={importText}
                  onChange={(e)=>setImportText(e.target.value)}
                  placeholder={"suite_name\tsuite_tag\tcase_title\tcase_priority\tcase_status\tcase_assignee\tstep_order\tstep_action\tstep_expected\tstep_status\nAuthentication\tCore\tValid login with email/password\tHigh\tPassed\tmia@company.com\t1\tNavigate to /login\tLogin page renders\tPassed"}
                  style={{width:"100%",minHeight:260,boxSizing:"border-box",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:12,padding:"12px 14px",color:"#111827",fontSize:13,outline:"none",fontFamily:"inherit",lineHeight:1.55,resize:"vertical"}}
                />
              </Field>
              <div style={{display:"flex",alignItems:isMobile?"stretch":"center",justifyContent:"space-between",gap:12,flexDirection:isMobile?"column":"row"}}>
                <label style={{display:"inline-flex",alignItems:"center",gap:8,padding:"10px 16px",borderRadius:10,border:"1.5px solid "+V[200],background:V[50],color:V[700],fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
                  <input type="file" accept=".csv,text/csv" onChange={handleImportFileChange} style={{display:"none"}} />
                  Upload CSV
                </label>
                <div style={{fontSize:12,color:"#9ca3af",textAlign:isMobile?"left":"right"}}>
                  {importFileName ? `Loaded ${importFileName}` : "CSV upload is optional. Copy-paste from Excel works too."}
                </div>
              </div>
              <div style={{marginTop:18,padding:14,borderRadius:12,background:"#f9fafb",border:"1px solid #e5e7eb"}}>
                <div style={{fontSize:12,fontWeight:700,color:V[900],marginBottom:8}}>Expected columns</div>
                <div style={{fontSize:12,color:"#6b7280",lineHeight:1.7}}>
                  Required: <code>suite_name</code>, <code>case_title</code><br/>
                  Optional: <code>suite_tag</code>, <code>case_priority</code>, <code>case_status</code>, <code>case_assignee</code>, <code>step_order</code>, <code>step_action</code>, <code>step_expected</code>, <code>step_status</code>
                </div>
              </div>
            </div>

            <div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12,marginBottom:16}}>
                {[
                  { label:"Suites", value:importPreview.totals.suiteCount, color:V[700], bg:V[50], border:V[200] },
                  { label:"Cases", value:importPreview.totals.caseCount, color:"#16a34a", bg:"#f0fdf4", border:"#bbf7d0" },
                  { label:"Steps", value:importPreview.totals.stepCount, color:"#d97706", bg:"#fffbeb", border:"#fde68a" },
                  { label:"Rows", value:importPreview.totals.rowCount, color:"#6b7280", bg:"#f9fafb", border:"#e5e7eb" },
                ].map((item) => (
                  <div key={item.label} style={{border:"1px solid "+item.border,borderRadius:12,padding:"14px 16px",background:item.bg}}>
                    <div style={{fontSize:11,fontWeight:700,color:"#6b7280",letterSpacing:".05em",textTransform:"uppercase",marginBottom:6}}>{item.label}</div>
                    <div style={{fontFamily:"'Outfit',sans-serif",fontSize:28,fontWeight:800,color:item.color,lineHeight:1}}>{item.value}</div>
                  </div>
                ))}
              </div>

              <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:14,padding:16,marginBottom:16}}>
                <div style={{fontSize:12,fontWeight:700,color:V[900],marginBottom:10}}>Detected columns</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {importPreview.recognizedHeaders.length
                    ? importPreview.recognizedHeaders.map((header) => (
                        <span key={header} style={{fontSize:11,padding:"4px 8px",borderRadius:999,border:"1px solid "+V[200],background:V[50],color:V[700],fontWeight:600}}>
                          {header}
                        </span>
                      ))
                    : <span style={{fontSize:12,color:"#9ca3af"}}>Paste data to inspect columns.</span>}
                </div>
                {importPreview.ignoredHeaders.length > 0 && (
                  <div style={{fontSize:11,color:"#9ca3af",marginTop:10}}>
                    Ignored: {importPreview.ignoredHeaders.join(", ")}
                  </div>
                )}
              </div>

              {importPreview.errors.length > 0 && (
                <div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:14,padding:16,marginBottom:16}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#991b1b",marginBottom:8}}>Import errors</div>
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {importPreview.errors.map((error) => (
                      <div key={error} style={{fontSize:12,color:"#b91c1c"}}>{error}</div>
                    ))}
                  </div>
                </div>
              )}

              {importPreview.warnings.length > 0 && (
                <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:14,padding:16,marginBottom:16}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#92400e",marginBottom:8}}>Warnings</div>
                  <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:140,overflowY:"auto"}}>
                    {importPreview.warnings.map((warning) => (
                      <div key={warning} style={{fontSize:12,color:"#b45309"}}>{warning}</div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{background:"#fff",border:"1px solid "+V[100],borderRadius:14,padding:16}}>
                <div style={{fontSize:12,fontWeight:700,color:V[900],marginBottom:10}}>Preview</div>
                {!importPreview.suites.length ? (
                  <div style={{fontSize:12,color:"#9ca3af"}}>Valid imported suites will appear here.</div>
                ) : (
                  <div style={{display:"flex",flexDirection:"column",gap:12,maxHeight:240,overflowY:"auto"}}>
                    {importPreview.suites.map((suite) => (
                      <div key={suite.key} style={{padding:"12px 14px",borderRadius:12,background:"#fafafa",border:"1px solid "+V[100]}}>
                        <div style={{display:"flex",justifyContent:"space-between",gap:10,marginBottom:6}}>
                          <div style={{fontSize:13,fontWeight:700,color:V[950]}}>{suite.name}</div>
                          <span style={{fontSize:10,background:V[50],color:V[700],padding:"3px 8px",borderRadius:99,fontWeight:700,border:"1px solid "+V[200]}}>{suite.tag}</span>
                        </div>
                        <div style={{display:"flex",flexDirection:"column",gap:8}}>
                          {suite.cases.slice(0, 4).map((testCase) => (
                            <div key={testCase.key} style={{fontSize:12,color:"#374151"}}>
                              <span style={{fontWeight:700,color:V[900]}}>{testCase.title}</span>
                              <span style={{color:"#9ca3af"}}> · {testCase.priority} · {testCase.status}</span>
                              <span style={{color:"#9ca3af"}}> · {testCase.steps.length} step{testCase.steps.length === 1 ? "" : "s"}</span>
                            </div>
                          ))}
                          {suite.cases.length > 4 && (
                            <div style={{fontSize:11,color:"#9ca3af"}}>+ {suite.cases.length - 4} more cases</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}>
            <Btn onClick={resetImportState} variant="ghost">Cancel</Btn>
            <Btn onClick={runImport} icon={ClipboardList} disabled={importBusy || !importPreview.suites.length || importPreview.errors.length > 0}>
              {importBusy ? "Importing..." : "Import Into Project"}
            </Btn>
          </div>
        </Modal>
      )}

      {/* Log Run */}
      {showLogRun && activeProj && (
        <Modal title="Log Regression Run" onClose={()=>setShowLogRun(false)} icon={PlayCircle}>
          <Field label="Run Name"><TInput value={newRun.name} onChange={v=>setNewRun(p=>({...p,name:v}))} placeholder="e.g. Daily Regression - Mar 12"/></Field>
          <div style={{display:"grid",gridTemplateColumns:solo?"1fr":"1fr 1fr",gap:16}}>
            {!solo && <Field label="Run By"><SInput value={newRun.runBy} onChange={v=>setNewRun(p=>({...p,runBy:v}))} options={teamNames}/></Field>}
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
        <Modal title="Invite Teammate" onClose={()=>{setShowInvite(false);setInvSent(false);setInvEmail("");setInviteLink("");setInviteEmailSent(false);setInviteEmailError("");}} icon={UserPlus}>
          {invSent ? (
            <div style={{textAlign:"center",padding:"16px 0"}}>
              <div style={{width:52,height:52,borderRadius:16,background:inviteEmailSent ? "#f0fdf4" : "#fffbeb",border:`2px solid ${inviteEmailSent ? "#bbf7d0" : "#fde68a"}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}>
                <CheckCircle2 size={26} color={inviteEmailSent ? "#16a34a" : "#d97706"}/>
              </div>
              <div style={{fontSize:17,fontWeight:700,color:V[900],marginBottom:6}}>
                {inviteEmailSent ? "Invite email sent" : "Invite link ready"}
              </div>
              <div style={{fontSize:13,color:"#6b7280",marginBottom:16}}>
                {inviteEmailSent
                  ? `An invitation email was sent to ${invEmail}. Keep this link as a fallback in case they need it again.`
                  : `Share this link with ${invEmail} so they can join your workspace.`}
              </div>
              {inviteEmailError && (
                <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:12,padding:"12px 14px",fontSize:12,color:"#b45309",textAlign:"left",marginBottom:16}}>
                  {inviteEmailError}
                </div>
              )}
              {inviteLink && (
                <div style={{background:"#fafafa",border:"1px solid "+V[100],borderRadius:12,padding:"12px 14px",fontSize:12,color:V[700],wordBreak:"break-all",textAlign:"left",marginBottom:16}}>
                  {inviteLink}
                </div>
              )}
              <div style={{display:"flex",justifyContent:"center",gap:10,flexWrap:"wrap"}}>
                <Btn
                  onClick={async ()=>{
                    if (inviteLink) {
                      try {
                        await navigator.clipboard.writeText(inviteLink);
                        toast_("Invite link copied");
                      } catch {
                        toast_("Copy failed. Copy the link manually.");
                      }
                    }
                  }}
                  icon={Sparkles}
                >
                  Copy link
                </Btn>
                <Btn onClick={()=>{setInvSent(false);setInvEmail("");setInviteLink("");setInviteEmailSent(false);setInviteEmailError("");setShowInvite(false);toast_(inviteEmailSent ? "Invite sent" : "Invite created");}} variant="ghost">Done</Btn>
              </div>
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
                <Btn onClick={handleInvite} icon={UserPlus}>Send Invite</Btn>
              </div>
            </>
          )}
        </Modal>
      )}

      {showSettings && (
        <Modal title="Workspace Settings" onClose={()=>setShowSettings(false)} icon={Settings}>
          {currentMember && (
            <div style={{marginBottom:20,padding:"16px 18px",borderRadius:16,background:"linear-gradient(135deg,"+V[50]+","+V[100]+")",border:"1px solid "+V[200]}}>
              <div style={{fontSize:17,fontWeight:700,color:V[900],marginBottom:4}}>My profile</div>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:16}}>
                Update the name, avatar, and password tied to your QAForge account.
              </div>
              <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"96px 1fr",gap:16,alignItems:"start"}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
                  <Av
                    name={profileForm.displayName || currentMember.email || "You"}
                    size={72}
                    solo={solo}
                    avatarUrl={profileForm.avatarUrl}
                    avatarColor={profileForm.avatarColor}
                  />
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center"}}>
                    {AVATAR_COLOR_OPTIONS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setProfileForm((prev) => ({ ...prev, avatarColor: color }))}
                        style={{width:24,height:24,borderRadius:"50%",border:profileForm.avatarColor===color?"2px solid "+V[900]:"2px solid #fff",background:color,boxShadow:"0 0 0 1px "+V[200],cursor:"pointer"}}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:14}}>
                    <Field label="Display Name">
                      <TInput value={profileForm.displayName} onChange={(v)=>setProfileForm((prev)=>({...prev,displayName:v}))} placeholder="Your name"/>
                    </Field>
                    <Field label="Email Address">
                      <input
                        value={currentMember.email || user?.email || ""}
                        readOnly
                        style={{width:"100%",boxSizing:"border-box",background:"#f3f4f6",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#6b7280",fontSize:14,fontFamily:"inherit"}}
                      />
                    </Field>
                  </div>
                  <Field label="Profile Picture">
                    <div style={{display:"flex",alignItems:isMobile?"stretch":"center",gap:10,flexDirection:isMobile?"column":"row",flexWrap:"wrap"}}>
                      <label style={{display:"inline-flex",alignItems:"center",gap:8,padding:"10px 16px",borderRadius:10,border:"1.5px solid "+V[200],background:V[50],color:V[700],fontSize:13,fontWeight:600,cursor:avatarUploadBusy?"not-allowed":"pointer",fontFamily:"inherit",opacity:avatarUploadBusy ? 0.6 : 1}}>
                        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleAvatarUpload} disabled={avatarUploadBusy} style={{display:"none"}} />
                        {avatarUploadBusy ? "Uploading..." : "Upload Image"}
                      </label>
                      {profileForm.avatarUrl && (
                        <Btn onClick={()=>setProfileForm((prev)=>({...prev,avatarUrl:""}))} variant="ghost" small>
                          Remove Image
                        </Btn>
                      )}
                      <div style={{fontSize:12,color:"#9ca3af"}}>
                        PNG, JPG, WEBP, or GIF up to 2 MB
                      </div>
                    </div>
                  </Field>
                  <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:14}}>
                    <Field label="New Password">
                      <input
                        type="password"
                        value={profileForm.password}
                        onChange={(e)=>setProfileForm((prev)=>({...prev,password:e.target.value}))}
                        placeholder="Leave blank to keep current password"
                        style={{width:"100%",boxSizing:"border-box",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,fontFamily:"inherit"}}
                      />
                    </Field>
                    <Field label="Confirm Password">
                      <input
                        type="password"
                        value={profileForm.confirmPassword}
                        onChange={(e)=>setProfileForm((prev)=>({...prev,confirmPassword:e.target.value}))}
                        placeholder="Repeat new password"
                        style={{width:"100%",boxSizing:"border-box",background:"#fafafa",border:"1.5px solid #e5e7eb",borderRadius:10,padding:"10px 14px",color:"#111827",fontSize:14,fontFamily:"inherit"}}
                      />
                    </Field>
                  </div>
                  <div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}>
                    <Btn onClick={handleProfileSave} icon={Settings} disabled={profileBusy}>
                      {profileBusy ? "Saving..." : "Save Profile"}
                    </Btn>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div style={{marginBottom:18}}>
            <div style={{fontSize:17,fontWeight:700,color:V[900],marginBottom:4}}>Team members</div>
            <div style={{fontSize:12,color:"#6b7280"}}>
              {solo ? "You are currently in solo mode. Invite teammates to collaborate." : `${activeMembers.length} active members in this workspace.`}
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:18}}>
            {activeMembers.map((member) => {
              const label = member.display_name || member.email || "Member";
              const isCurrent = member.id === currentMember?.id;
              const isOwner = member.role === "owner";
              const canRemove = canManageMembers && !isCurrent && !isOwner;
              const canEditRole = canChangeRoles && !isCurrent && !isOwner;
              return (
                <div key={member.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:12,background:"#fafafa",border:"1px solid "+V[100]}}>
                  <Av name={label} size={34} solo={solo && isCurrent} avatarUrl={member.avatar_url} avatarColor={member.avatar_color}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:13,fontWeight:700,color:V[900],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                      {label}{isCurrent ? " (You)" : ""}
                    </div>
                    <div style={{fontSize:11,color:"#9ca3af"}}>{member.email}</div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    {isOwner ? (
                      <span style={{display:"inline-flex",alignItems:"center",padding:"6px 10px",borderRadius:8,background:V[50],border:"1px solid "+V[200],fontSize:12,fontWeight:700,color:V[700]}}>
                        owner
                      </span>
                    ) : (
                      <select
                        disabled={!canEditRole || memberActionBusyId === member.id}
                        value={member.role}
                        onChange={(e) => handleMemberRoleChange(member.id, e.target.value)}
                        style={{background:"#fff",border:"1px solid "+V[200],borderRadius:8,padding:"6px 10px",fontSize:12,color:"#374151",fontFamily:"inherit"}}
                      >
                        <option value="admin">admin</option>
                        <option value="member">member</option>
                      </select>
                    )}
                    <button
                      disabled={!canRemove || memberActionBusyId === member.id}
                      onClick={() => handleRemoveMember(member.id)}
                      style={{padding:"7px 10px",borderRadius:8,border:"1px solid #fecaca",background:"#fef2f2",color:"#dc2626",fontSize:12,fontWeight:700,cursor:canRemove?"pointer":"not-allowed",fontFamily:"inherit",opacity:canRemove?1:.45}}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {!!pendingInviteRows.length && (
            <>
              <div style={{marginBottom:12}}>
                <div style={{fontSize:15,fontWeight:700,color:V[900],marginBottom:4}}>Pending invites</div>
                <div style={{fontSize:12,color:"#6b7280"}}>
                  These teammates have not accepted their invitation yet.
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:18}}>
                {pendingInviteRows.map((invite) => {
                  const isExpired = invite.expires_at ? new Date(invite.expires_at).getTime() < Date.now() : false;
                  return (
                  <div key={invite.id || invite.token || invite.email} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:12,background:isExpired ? "#fff7ed" : "#fffbeb",border:`1px solid ${isExpired ? "#fdba74" : "#fde68a"}`}}>
                    <div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,#f59e0b,#d97706)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",flexShrink:0}}>
                      <UserPlus size={15} strokeWidth={2.3}/>
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:700,color:V[900],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                        {invite.email}
                      </div>
                      <div style={{fontSize:11,color:"#a16207"}}>
                        {invite.role} access · sent {relativeTimeLabel(invite.created_at)}
                        {invite.expires_at ? ` · ${isExpired ? "expired" : "expires"} ${relativeTimeLabel(invite.expires_at)}` : ""}
                      </div>
                      {pendingInviteFeedback[invite.id]?.message && (
                        <div style={{fontSize:11,color:pendingInviteFeedback[invite.id].tone === "success" ? "#166534" : "#b45309",marginTop:4}}>
                          {pendingInviteFeedback[invite.id].message}
                        </div>
                      )}
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <span style={{display:"inline-flex",alignItems:"center",padding:"6px 10px",borderRadius:8,background:isExpired ? "#ffedd5" : "#fff7ed",border:`1px solid ${isExpired ? "#fdba74" : "#fed7aa"}`,fontSize:12,fontWeight:700,color:"#c2410c"}}>
                        {isExpired ? "expired" : "pending"}
                      </span>
                      {canManageMembers && (
                        <>
                          <button
                            disabled={isExpired || pendingInviteBusyId === invite.id}
                            onClick={() => handleCopyInvitationLink(invite)}
                            style={{padding:"7px 10px",borderRadius:8,border:"1px solid "+V[200],background:"#fff",color:isExpired ? "#9ca3af" : V[700],fontSize:12,fontWeight:700,cursor:isExpired || pendingInviteBusyId===invite.id?"not-allowed":"pointer",fontFamily:"inherit",opacity:(pendingInviteBusyId && pendingInviteBusyId !== invite.id) || isExpired ? .65 : 1}}
                          >
                            Copy link
                          </button>
                          <button
                            disabled={pendingInviteBusyId === invite.id}
                            onClick={() => (isExpired ? handleRecreateInvitation(invite) : handleResendInvitation(invite))}
                            style={{padding:"7px 10px",borderRadius:8,border:"1px solid "+V[200],background:"#fff",color:V[700],fontSize:12,fontWeight:700,cursor:pendingInviteBusyId===invite.id?"wait":"pointer",fontFamily:"inherit",opacity:pendingInviteBusyId && pendingInviteBusyId !== invite.id ? .65 : 1}}
                          >
                            {isExpired ? "Create new invite" : "Resend"}
                          </button>
                          <button
                            disabled={pendingInviteBusyId === invite.id}
                            onClick={() => handleCancelInvitation(invite.id)}
                            style={{padding:"7px 10px",borderRadius:8,border:"1px solid #fecaca",background:"#fef2f2",color:"#dc2626",fontSize:12,fontWeight:700,cursor:pendingInviteBusyId===invite.id?"wait":"pointer",fontFamily:"inherit",opacity:pendingInviteBusyId && pendingInviteBusyId !== invite.id ? .65 : 1}}
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )})}
              </div>
            </>
          )}
          {!!inactiveInviteRows.length && (
            <>
              <div style={{marginBottom:12}}>
                <div style={{fontSize:15,fontWeight:700,color:V[900],marginBottom:4}}>Invite history</div>
                <div style={{fontSize:12,color:"#6b7280"}}>
                  Recently accepted or cancelled invitations.
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:18}}>
                {inactiveInviteRows.slice(0, 6).map((invite) => (
                  <div key={invite.id || invite.token || invite.email} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:12,background:"#fafafa",border:"1px solid "+V[100]}}>
                    <div style={{width:34,height:34,borderRadius:"50%",background:"#e5e7eb",display:"flex",alignItems:"center",justifyContent:"center",color:"#6b7280",flexShrink:0}}>
                      <UserPlus size={15} strokeWidth={2.3}/>
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:700,color:V[900],overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                        {invite.email}
                      </div>
                      <div style={{fontSize:11,color:"#6b7280"}}>
                        {invite.role} access · {invite.status} · sent {relativeTimeLabel(invite.created_at)}
                      </div>
                    </div>
                    <span style={{display:"inline-flex",alignItems:"center",padding:"6px 10px",borderRadius:8,background:"#f3f4f6",border:"1px solid #e5e7eb",fontSize:12,fontWeight:700,color:"#6b7280"}}>
                      {invite.status}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <div style={{fontSize:12,color:"#6b7280"}}>
              {canManageMembers ? "Owner/admins can manage invites and members." : "Only owners and admins can manage members."}
            </div>
            <div style={{display:"flex",gap:10}}>
              {canManageMembers && <Btn onClick={()=>{setShowSettings(false);setShowInvite(true);}} icon={UserPlus}>Invite member</Btn>}
              <Btn onClick={()=>setShowSettings(false)} variant="ghost">Close</Btn>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}



















