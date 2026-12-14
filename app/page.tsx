"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bell, Check,
  ChevronDown, ChevronRight, CircleHelp, Clock3, Dumbbell, Flame,
  HeartPulse, History, House, Menu, Minus, MoreHorizontal, Pause, Play, Plus, RotateCcw,
  Search, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, Timer, Trash2,
  TrendingDown, Waves, Weight, X,
} from "lucide-react";

type Exercise = { name: string; muscle: string; group: string; equipment: string; sets: number; reps: string; rest: number; weight?: number; tip: string; kind?: "run" };
type Log = { name: string; type: "Strength" | "Run"; date: string; duration: number; volume: number; distance?: number; pace?: number };
type Measurement = { date: string; weight: number };
type EquipmentItem = { name: string; detail: string; icon: string; custom?: boolean };
type Tab = "Overview" | "Workouts" | "Library" | "Progress" | "Equipment";

const initialEquipment: EquipmentItem[] = [
  { name: "Powerblock dumbbells", detail: "Pair · adjustable 5–50 lb", icon: "dumbbells" },
  { name: "Barbell + rack", detail: "30–115 lb · 2.5 lb increments", icon: "barbell" },
  { name: "Adjustable bench", detail: "Flat · incline · decline", icon: "bench" },
  { name: "Curl bar", detail: "25–112.5 lb", icon: "curl" },
  { name: "Treadmill", detail: "Indoor running & walking", icon: "treadmill" },
  { name: "Resistance bands", detail: "5 bands · 5–35 lb · D-handles + ankle straps", icon: "bands" },
  { name: "Dip / ab station", detail: "Bodyweight", icon: "station" },
  { name: "BOSU + foam roller", detail: "Balance · recovery", icon: "recovery" },
];

const exercises: Exercise[] = [
  { name: "Barbell back squat", muscle: "Quads · glutes", group: "Lower body", equipment: "Barbell + rack", sets: 4, reps: "6–8", rest: 120, tip: "Brace your core; sit between your hips and keep your whole foot planted." },
  { name: "Dumbbell Romanian deadlift", muscle: "Hamstrings · glutes", group: "Lower body", equipment: "Dumbbells", sets: 3, reps: "8–10", rest: 90, tip: "Push your hips back with a soft knee bend; let the dumbbells glide down your legs." },
  { name: "Dumbbell bench press", muscle: "Chest · triceps", group: "Chest", equipment: "Dumbbells + bench", sets: 4, reps: "8–10", rest: 90, tip: "Lower with control, wrists stacked above elbows; press without bouncing." },
  { name: "Barbell bent-over row", muscle: "Back · biceps", group: "Back", equipment: "Barbell", sets: 3, reps: "8–10", rest: 90, tip: "Hinge at the hips, brace, and pull the bar toward your lower ribs." },
  { name: "Seated dumbbell shoulder press", muscle: "Shoulders · triceps", group: "Shoulders", equipment: "Dumbbells + bench", sets: 3, reps: "8–10", rest: 90, tip: "Keep ribs down; press overhead without arching your low back." },
  { name: "Barbell hip thrust", muscle: "Glutes", group: "Lower body", equipment: "Barbell + bench", sets: 3, reps: "10–12", rest: 75, tip: "Drive through your heels and finish with a gentle glute squeeze, not a back arch." },
  { name: "Dumbbell biceps curl", muscle: "Biceps", group: "Arms", equipment: "Dumbbells", sets: 3, reps: "10–12", rest: 60, tip: "Keep elbows by your sides and lower the dumbbells slowly." },
  { name: "Lying dumbbell triceps extension", muscle: "Triceps", group: "Arms", equipment: "Dumbbells + bench", sets: 3, reps: "10–12", rest: 60, tip: "Keep upper arms still and move through your elbows; use a comfortable range." },
  { name: "Dumbbell reverse lunge", muscle: "Quads · glutes", group: "Lower body", equipment: "Dumbbells", sets: 3, reps: "8 each", rest: 90, tip: "Step back softly, keep your front knee tracking over your toes, and hold a stable stance." },
  { name: "Resistance-band face pull", muscle: "Rear delts · upper back", group: "Shoulders", equipment: "Resistance bands", sets: 3, reps: "12–15", rest: 60, tip: "Anchor the band at face height; pull toward your temples with elbows out." },
  { name: "Dead bug", muscle: "Core", group: "Core", equipment: "Bodyweight", sets: 3, reps: "8 each", rest: 45, tip: "Keep your lower back gently pressed into the floor as opposite arm and leg reach away." },
  { name: "Treadmill easy run", muscle: "Cardio · heart health", group: "Cardio", equipment: "Treadmill", sets: 1, reps: "20 min · easy", rest: 0, tip: "Keep a conversational pace. A brisk incline walk is a great lower-impact option, too.", kind: "run" },
  { name: "Incline dumbbell press", muscle: "Upper chest · triceps", group: "Chest", equipment: "Dumbbells + bench", sets: 3, reps: "8–12", rest: 90, tip: "Set bench to a low incline, keep shoulder blades gently tucked, and lower under control." },
  { name: "Curl-bar biceps curl", muscle: "Biceps · forearms", group: "Arms", equipment: "Curl bar", sets: 3, reps: "10–12", rest: 60, tip: "Grip comfortably, keep your elbows in, and avoid swinging the weight." },
  { name: "Plank", muscle: "Core", group: "Core", equipment: "Bodyweight", sets: 3, reps: "30–45 sec", rest: 45, tip: "Make a straight line from head to heels and breathe steadily; stop if your form slips." },
];

const routineA = ["Barbell back squat", "Barbell bent-over row", "Dumbbell bench press", "Dumbbell Romanian deadlift", "Dead bug"];
const routineB = ["Dumbbell reverse lunge", "Incline dumbbell press", "Seated dumbbell shoulder press", "Resistance-band face pull", "Plank"];
const starterLogs: Log[] = [];
const storageKeys = { equipment: "forma-equipment-v1", logs: "forma-logs-v1", weight: "forma-bodyweight-v1", measurements: "forma-measurements-v1" };

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getLocal<T>(key: string, fallback: T): T {
  try { const value = window.localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
function dateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(`${date}T12:00:00`));
}
function formatTime(seconds: number) { return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`; }

function DumbbellMark({ size = 28 }: { size?: number }) {
  return <div className="brand-mark" style={{ width: size, height: size }}><Dumbbell size={size * .56} strokeWidth={2.1} /></div>;
}

function ProgressChart({ compact = false, measurements = [] }: { compact?: boolean; measurements?: Measurement[] }) {
  const sortedMeasurements = [...measurements].sort((a, b) => a.date.localeCompare(b.date)).slice(-12);
  const values = sortedMeasurements.map((item) => item.weight);
  const minWeight = values.length ? Math.min(...values) : 0;
  const maxWeight = values.length ? Math.max(...values) : 0;
  const range = Math.max(maxWeight - minWeight, 5);
  const points = values.map((value) => 228 - ((value - minWeight + range * .1) / (range * 1.2)) * 160);
  const spacing = points.length > 1 ? 429 / (points.length - 1) : 0;
  const path = points.map((y, i) => `${i ? "L" : "M"}${Math.round(36 + i * spacing)},${y.toFixed(1)}`).join(" ");
  const xLabels = values.length > 0 ? [0, Math.floor((values.length - 1) / 2), values.length - 1].filter((value, index, array) => array.indexOf(value) === index) : [];
  return <svg className={`progress-svg ${compact ? "compact" : ""}`} viewBox="0 0 490 278" preserveAspectRatio="none" role="img" aria-label={values.length ? `Body-weight trend from ${values[0]} to ${values[values.length - 1]} pounds` : "No weigh-ins recorded yet"}>
    <defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#b4fb57" stopOpacity=".18" /><stop offset="100%" stopColor="#b4fb57" stopOpacity="0" /></linearGradient></defs>
    {[45, 104, 163, 222].map((y) => <g key={y}><line x1="36" x2="475" y1={y} y2={y} stroke="#2a2e29" strokeDasharray="4 6" /><text x="0" y={y + 4} className="chart-y-label">{values.length ? `${(maxWeight + range * .15 - ((y - 45) / 177) * range * 1.3).toFixed(0)}` : "—"} lb</text></g>)}
    {points.length > 0 && <><path d={`${path} L${Math.round(36 + (points.length - 1) * spacing)},240 L36,240 Z`} fill="url(#chart-fill)" /><path d={path} fill="none" stroke="#b4fb57" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></>}
    {points.map((y, i) => <circle key={i} cx={Math.round(36 + i * spacing)} cy={y} r={i === points.length - 1 ? 5 : 3} fill={i === points.length - 1 ? "#b4fb57" : "#161916"} stroke="#b4fb57" strokeWidth="2" />)}
    {!values.length && <text x="255" y="139" fill="#92968a" fontSize="12" fontFamily="DM Sans, sans-serif" textAnchor="middle">Log a weigh-in to start your personal trend</text>}
    {!compact && xLabels.map((index) => <text key={index} x={Math.round(36 + index * spacing)} y="264" className="chart-x-label" textAnchor={index === values.length - 1 ? "end" : index === 0 ? "start" : "middle"}>{dateLabel(sortedMeasurements[index].date)}</text>)}
    {compact && xLabels.map((index) => <text key={index} x={Math.round(36 + index * spacing)} y="264" className="chart-x-label" textAnchor={index === values.length - 1 ? "end" : index === 0 ? "start" : "middle"}>{new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(`${sortedMeasurements[index].date}T12:00:00`))}</text>)}
  </svg>;
}

function DemoFigure({ exercise }: { exercise: Exercise }) {
  const isLower = exercise.group === "Lower body";
  const isRun = exercise.group === "Cardio";
  return <div className="demo-scene" aria-label={`Movement illustration for ${exercise.name}`}>
    <div className="demo-grid" />
    <div className={`demo-person ${isLower ? "lower" : ""} ${isRun ? "run" : ""}`}>
      <span className="demo-head" /><span className="demo-torso" /><span className="demo-arm left" /><span className="demo-arm right" /><span className="demo-leg left" /><span className="demo-leg right" />
      <span className="demo-weight one" /><span className="demo-weight two" />
    </div>
    <div className="demo-floor" />
    <div className="demo-caption"><span className="live-dot" /> MOVEMENT PREVIEW</div>
  </div>;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [equipment, setEquipment] = useState<EquipmentItem[]>(initialEquipment);
  const [logs, setLogs] = useState<Log[]>(starterLogs);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [bodyWeight, setBodyWeight] = useState(225);
  const [timeAvailable, setTimeAvailable] = useState(45);
  const [activeMuscle, setActiveMuscle] = useState("All exercises");
  const [query, setQuery] = useState("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [routine, setRoutine] = useState<Exercise[]>([]);
  const [generatedRoutine, setGeneratedRoutine] = useState<Exercise[]>([]);
  const [isWorkoutOpen, setWorkoutOpen] = useState(false);
  const [workoutName, setWorkoutName] = useState("Full body A");
  const [workoutMinutes, setWorkoutMinutes] = useState(45);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionRest, setSessionRest] = useState(90);
  const [elapsed, setElapsed] = useState(0);
  const [completedSets, setCompletedSets] = useState<number[]>([]);
  const [runDistance, setRunDistance] = useState(0);
  const [runPace, setRunPace] = useState(0);
  const [equipmentModal, setEquipmentModal] = useState(false);
  const [newEquipment, setNewEquipment] = useState({ name: "", detail: "" });
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [expandedDays, setExpandedDays] = useState(false);
  const [todayLabel, setTodayLabel] = useState("TODAY");
  // Hydrate browser-only personal data after the server-rendered shell, avoiding localStorage access during SSR.
  useEffect(() => {
    const hydrationFrame = window.requestAnimationFrame(() => {
      setTodayLabel(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase());
      setEquipment(getLocal(storageKeys.equipment, initialEquipment));
      setLogs(getLocal(storageKeys.logs, starterLogs));
      const savedMeasurements = getLocal<Measurement[]>(storageKeys.measurements, []);
      setMeasurements(savedMeasurements);
      setBodyWeight(getLocal(storageKeys.weight, savedMeasurements.at(-1)?.weight ?? 225));
      setHydrated(true);
    });
    fetch("/api/workouts").then(async (response) => {
      if (!response.ok) return;
      const savedWorkouts = await response.json();
      if (!Array.isArray(savedWorkouts)) return;
      setLogs((localLogs) => {
        const fromDatabase: Log[] = savedWorkouts.map((workout: { name: string; type: string; date: string; completedAt: string; durationMins: number; distanceMiles?: number | null; paceMinutesPerMile?: number | null }) => ({
          name: workout.name, type: workout.type === "running" ? "Run" : "Strength", date: workout.date ?? localDateKey(new Date(workout.completedAt)), duration: workout.durationMins, volume: 0,
          distance: workout.distanceMiles ?? undefined, pace: workout.paceMinutesPerMile ?? undefined,
        }));
        const savedLocalLogs = getLocal(storageKeys.logs, localLogs);
        const savedKeys = new Set(savedLocalLogs.map((log) => `${log.name}|${log.date}|${log.type}`));
        const merged = [...savedLocalLogs, ...fromDatabase.filter((log) => !savedKeys.has(`${log.name}|${log.date}|${log.type}`))];
        return merged.length !== localLogs.length ? merged : localLogs;
      });
    }).catch(() => { /* Use this device's local workout history when the database is not configured. */ });
    fetch("/api/measurements").then(async (response) => {
      if (!response.ok) return;
      const saved = await response.json();
      if (!Array.isArray(saved) || !saved.length) return;
      setMeasurements((local) => {
        const byDate = new Map(getLocal<Measurement[]>(storageKeys.measurements, local).map((item) => [item.date, item]));
        saved.forEach((item: { date: string; recordedAt: string; weightLbs: number }) => {
          const date = item.date ?? item.recordedAt.slice(0, 10);
          byDate.set(date, { date, weight: item.weightLbs });
        });
        const merged = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
        if (merged.length) setBodyWeight(merged[merged.length - 1].weight);
        return merged;
      });
    }).catch(() => { /* Measurements remain available from local storage. */ });
    return () => window.cancelAnimationFrame(hydrationFrame);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.equipment, JSON.stringify(equipment)); }, [equipment, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.logs, JSON.stringify(logs)); }, [logs, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.weight, JSON.stringify(bodyWeight)); }, [bodyWeight, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.measurements, JSON.stringify(measurements)); }, [measurements, hydrated]);
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setTimeout(() => {
      setTimerSeconds((current) => Math.max(0, current - 1));
      setTimerRunning((running) => timerSeconds > 1 && running);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, timerSeconds]);
  useEffect(() => {
    if (!isWorkoutOpen) return;
    const id = window.setInterval(() => setElapsed((current) => current + 1), 1000);
    return () => window.clearInterval(id);
  }, [isWorkoutOpen]);
  useEffect(() => { if (!notice) return; const id = window.setTimeout(() => setNotice(""), 3200); return () => window.clearTimeout(id); }, [notice]);

  const muscleGroups = ["All exercises", "Chest", "Back", "Shoulders", "Arms", "Lower body", "Core", "Cardio"];
  const filteredExercises = useMemo(() => exercises.filter((exercise) =>
    (activeMuscle === "All exercises" || exercise.group === activeMuscle) &&
    `${exercise.name} ${exercise.muscle} ${exercise.equipment}`.toLowerCase().includes(query.toLowerCase())), [activeMuscle, query]);
  const latestLogs = useMemo(() => [...logs].sort((a, b) => b.date.localeCompare(a.date)), [logs]);
  const strengthSessions = logs.filter((log) => log.type === "Strength").length;
  const durationTotal = logs.reduce((sum, log) => sum + log.duration, 0);

  function createRoutine() {
    const names = timeAvailable <= 30 ? ["Barbell back squat", "Barbell bent-over row", "Dead bug"] : timeAvailable <= 45 ? routineA : [...routineA, ...routineB.slice(0, 2)];
    const nextRoutine = names.map((name) => exercises.find((exercise) => exercise.name === name)!).filter(Boolean);
    setGeneratedRoutine(nextRoutine);
    const name = `Full body ${timeAvailable <= 30 ? "express" : "strength"}`;
    setWorkoutName(name);
    setRoutine(nextRoutine);
  }
  function openWorkout(list: Exercise[], name: string) {
    const nextRoutine = list.length ? list : exercises.slice(0, 4);
    setRoutine(nextRoutine);
    setWorkoutName(name);
    const isCardio = /run|cardio|walk/i.test(name);
    setWorkoutMinutes(isCardio ? 25 : timeAvailable);
    setTimerSeconds(0);
    setTimerRunning(false);
    setElapsed(0);
    setSessionRest(nextRoutine[0]?.rest || 90);
    setCompletedSets(nextRoutine.map(() => 0));
    setRunDistance(0);
    setRunPace(0);
    setWorkoutOpen(true);
  }
  function updateRoutineExercise(index: number, updates: Partial<Exercise>) {
    setRoutine((current) => current.map((exercise, i) => i === index ? { ...exercise, ...updates } : exercise));
  }
  async function finishWorkout() {
    const sessionType = /run|cardio|walk/i.test(workoutName) ? "Run" : "Strength";
    const nextLog: Log = { name: workoutName, type: sessionType, date: localDateKey(), duration: Math.max(1, Math.ceil(elapsed / 60) || workoutMinutes), volume: routine.reduce((sum, item) => sum + (item.weight ?? 0) * item.sets * (Number.parseInt(String(item.reps), 10) || 10), 0), ...(sessionType === "Run" ? { distance: runDistance || undefined, pace: runPace || undefined } : {}) };
    setLogs((current) => [nextLog, ...current]);
    setWorkoutOpen(false);
    setTimerRunning(false);
    setNotice("Workout saved. Nice work showing up.");
    try {
      const response = await fetch("/api/workouts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: nextLog.name, type: sessionType === "Run" ? "running" : "strength", date: nextLog.date, durationMins: nextLog.duration, distanceMiles: runDistance || undefined, paceMinutesPerMile: runPace || undefined, exercises: routine.map((item) => ({ name: item.name, sets: item.sets, reps: item.reps, weightLbs: item.weight ?? 0, restSeconds: item.rest })) }) });
      if (!response.ok) setNotice("Workout saved on this device. Connect PostgreSQL to sync between devices.");
    } catch { /* Local storage keeps the log available when the database is not configured. */ }
  }
  function saveEquipment() {
    if (!newEquipment.name.trim()) return;
    setEquipment((current) => [...current, { name: newEquipment.name.trim(), detail: newEquipment.detail.trim() || "Custom equipment", icon: "custom", custom: true }]);
    setNewEquipment({ name: "", detail: "" }); setEquipmentModal(false); setNotice("Equipment added to your home setup.");
  }
  function updateWeight(delta: number) {
    setBodyWeight((value) => Math.max(50, Math.round((value + delta) * 10) / 10));
  }
  function logBodyWeight() {
    const measurement = { date: localDateKey(), weight: bodyWeight };
    setMeasurements((current) => [...current.filter((item) => item.date !== measurement.date), measurement].sort((a, b) => a.date.localeCompare(b.date)));
    setNotice(`Logged ${bodyWeight} lb for today.`);
    fetch("/api/measurements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ weightLbs: bodyWeight, date: measurement.date }) }).then((response) => {
      if (!response.ok) setNotice("Weigh-in saved on this device. Connect PostgreSQL to sync between devices.");
    }).catch(() => { /* The measurement is retained in local storage. */ });
  }

  const monthSessions = logs.filter((log) => log.date.slice(0, 7) === localDateKey().slice(0, 7)).length;
  const weekSessions = logs.filter((log) => {
    const day = new Date(`${localDateKey()}T12:00:00`);
    const monday = new Date(day);
    monday.setDate(day.getDate() - ((day.getDay() + 6) % 7));
    const date = new Date(`${log.date}T12:00:00`);
    return date >= monday && date <= day;
  });
  const lastMeasurement = measurements.at(-1);
  const firstMeasurement = measurements[0];
  const weightChange = firstMeasurement && lastMeasurement ? Math.round((lastMeasurement.weight - firstMeasurement.weight) * 10) / 10 : null;

  const navItems: { label: Tab; icon: typeof House }[] = [
    { label: "Overview", icon: House }, { label: "Workouts", icon: Activity }, { label: "Library", icon: Dumbbell }, { label: "Progress", icon: BarChart3 }, { label: "Equipment", icon: SlidersHorizontal },
  ];

    return <main className="app-shell">
    <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
      <a className="brand" href="#top" onClick={() => setTab("Overview")}><DumbbellMark size={36} /><span>FORMA<span className="brand-period">.</span><small>YOUR TRAINING SPACE</small></span></a>
      <div className="side-eyebrow">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{navItems.map(({ label, icon: Icon }) => <button key={label} onClick={() => { setTab(label); setMobileMenu(false); }} className={`nav-link ${tab === label ? "active" : ""}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === "Workouts" && <span className="nav-count">{logs.length}</span>}</button>)}</nav>
      <div className="side-divider" />
      <div className="side-eyebrow">YOUR FOCUS</div>
      <div className="focus-card"><span className="focus-icon"><HeartPulse size={17} /></span><div><strong>Stronger, healthier you</strong><span>Steady progress wins.</span></div><ArrowUpRight size={15} /></div>
      <div className="side-spacer" />
      <div className="coach-card"><div className="coach-sparkle"><Sparkles size={15} /></div><strong>Built around your setup.</strong><p>Your shared plates and adjustable dumbbells are factored into each session.</p><button onClick={() => setTab("Workouts")}>See your plan <ArrowRight size={14} /></button></div>
      <button className="profile-button"><div className="avatar">A</div><div className="profile-copy"><strong>My training</strong><span>Personal workspace</span></div><MoreHorizontal size={19} /></button>
    </aside>

    <section className="main-panel" id="top">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu-btn icon-button" aria-label="Open menu" onClick={() => setMobileMenu((value) => !value)}><Menu size={20} /></button><span className="breadcrumb">TRAINING <ChevronRight size={13} /> <strong>{tab.toUpperCase()}</strong></span></div><div className="topbar-actions"><span className="date-display">{todayLabel}</span><button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><span /></button><button className="avatar top-avatar" aria-label="Profile">A</button></div></header>

      <div className="page-content">
        {tab === "Overview" && <>
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" /> YOUR PERSONAL TRAINING SPACE</div><h1>Show up. <span>Get stronger.</span></h1><p className="page-subtitle">Your starting point: 6′2″ · 225 lb. Your plan, your pace—a little progress goes a long way.</p></div><button className="button button-primary start-top" onClick={() => openWorkout(exercises.filter((exercise) => routineA.slice(0, 4).includes(exercise.name)), "Full body A")}><Play size={15} fill="currentColor" /> Start workout</button></section>
          <section className="hero-card"><div className="hero-content"><span className="hero-tag"><Sparkles size={13} /> TODAY’S RECOMMENDATION</span><h2>Full body.<br /><span>No wasted setup.</span></h2><p>A balanced strength session built for your home gym—with your shared plates in mind.</p><div className="hero-meta"><span><Clock3 size={14} /> {timeAvailable} min</span><span><Dumbbell size={14} /> 5 exercises</span><span><Flame size={14} /> Full body</span></div><button className="button button-primary hero-button" onClick={() => openWorkout(exercises.filter((exercise) => routineA.includes(exercise.name)), "Full body A")}>Let’s get into it <ArrowRight size={16} /></button></div><div className="hero-visual"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-star star-one">✳</div><div className="hero-star star-two">✳</div><div className="hero-dumbbell"><span className="plate plate-l" /><span className="handle" /><span className="plate plate-r" /></div><div className="hero-visual-label">SESSION 01 <span>—</span> FULL BODY</div></div><div className="hero-card-index">01 <span>/ 03</span></div></section>

          <section className="stats-grid"><article className="stat-card"><div className="stat-top"><span className="stat-label">CURRENT WEIGHT</span><span className="stat-icon lime-icon"><Weight size={17} /></span></div><div className="stat-value">{bodyWeight}<span> lbs</span></div><div className="stat-foot">{weightChange === null ? <span className="trend-neutral">Not logged yet</span> : <><span className={weightChange <= 0 ? "trend-good" : "trend-neutral"}>{weightChange <= 0 ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />} {weightChange > 0 ? "+" : ""}{weightChange} lbs</span><span>since first weigh-in</span></>}<button className="mini-edit" aria-label="Decrease weight" onClick={() => updateWeight(-1)}><Minus size={12} /></button><button className="mini-edit" aria-label="Increase weight" onClick={() => updateWeight(1)}><Plus size={12} /></button></div></article><article className="stat-card"><div className="stat-top"><span className="stat-label">SESSIONS THIS MONTH</span><span className="stat-icon blue-icon"><Activity size={17} /></span></div><div className="stat-value">{monthSessions}<span> <small>sessions</small></span></div><div className="stat-foot"><span className="trend-neutral">{monthSessions ? "Showing up counts" : "Ready when you are"}</span><span>logged this month</span></div></article><article className="stat-card"><div className="stat-top"><span className="stat-label">TIME WELL SPENT</span><span className="stat-icon amber-icon"><Timer size={17} /></span></div><div className="stat-value">{Math.floor(durationTotal / 60)}<span>h </span>{durationTotal % 60}<span>m</span></div><div className="stat-foot"><span className="trend-neutral">Training is a win</span><span>time logged</span></div></article><article className="stat-card stat-focus"><div className="stat-top"><span className="stat-label">YOUR LONG GAME</span><span className="stat-icon red-icon"><HeartPulse size={17} /></span></div><div className="stat-value text-value">Health<span> first.</span></div><div className="stat-foot"><span className="trend-neutral">Move more. Get stronger.</span></div></article></section>

          <div className="dashboard-grid"><section className="panel progress-panel"><div className="panel-heading"><div><div className="eyebrow muted">THE BIG PICTURE</div><h3>Your progress, over time</h3></div><button className="select-chip" onClick={() => setTab("Progress")}>Your trend <ChevronDown size={13} /></button></div><div className="chart-summary"><span className="chart-number">{lastMeasurement ? lastMeasurement.weight.toFixed(1) : "—"} <small>lbs</small></span><span className="chart-change">{weightChange === null ? <small>Log your first weigh-in in Progress</small> : <><ArrowDownRight size={14} /> {weightChange > 0 ? "+" : ""}{weightChange.toFixed(1)} lbs <small>since first weigh-in</small></>}</span></div><div className="dashboard-chart"><ProgressChart compact measurements={measurements} /></div><div className="chart-legend"><span><i /> Body weight</span><span className="chart-disclaimer">Your logged weigh-ins · private on this device</span></div></section>
          <section className="panel week-panel"><div className="panel-heading"><div><div className="eyebrow muted">A ROUTINE THAT ADDS UP</div><h3>This week</h3></div><button className="text-link" onClick={() => setExpandedDays((value) => !value)}>{expandedDays ? "Less" : "See plan"} <ArrowRight size={14} /></button></div><div className="week-summary"><div className="week-ring"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" /><circle className="week-ring-progress" cx="24" cy="24" r="19" style={{ strokeDasharray: `${Math.min(119, (weekSessions.length / 4) * 119)} 119` }} /></svg><span>{weekSessions.length}<span>/4</span></span></div><div><strong>{weekSessions.length ? `${weekSessions.length} session${weekSessions.length === 1 ? "" : "s"} this week.` : "A fresh week awaits."}</strong><span>{weekSessions.length >= 4 ? "A solid rhythm. Rest is part of it." : "There’s no rush—start when you’re ready."}</span></div></div><div className="week-days">{Array.from({ length: 7 }, (_, i) => { const today = new Date(); const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7)); const date = new Date(monday); date.setDate(monday.getDate() + i); const key = localDateKey(date); const done = logs.some((log) => log.date === key); return <div key={key} className={`day-col ${key === localDateKey() ? "day-current" : ""}`}><span>{new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(date)}</span><i className={done ? "day-done" : ""}>{done ? <Check size={12} /> : ""}</i></div>; })}</div>{expandedDays && <div className="week-plan-expanded"><span><b>STRENGTH</b> Full body A or B · 2–3 days/week</span><span><b>CARDIO</b> Easy treadmill walk or jog · 1–2 days/week</span></div>}<button className="week-cta" onClick={() => openWorkout(exercises.filter((exercise) => routineB.includes(exercise.name)), "Full body B")}>Start your next session <ArrowRight size={14} /></button></section></div>

          <section className="bottom-grid"><div className="panel recent-panel"><div className="panel-heading"><div><div className="eyebrow muted">THE WORK YOU’VE PUT IN</div><h3>Recent sessions</h3></div><button className="text-link" onClick={() => setTab("Workouts")}>All workouts <ArrowRight size={14} /></button></div>{latestLogs.length ? latestLogs.slice(0, 3).map((log, index) => <div className="recent-row" key={`${log.name}-${index}`}><span className={`recent-icon ${log.type === "Run" ? "run-color" : "lift-color"}`}>{log.type === "Run" ? <Waves size={17} /> : <Dumbbell size={17} />}</span><div className="recent-name"><strong>{log.name}</strong><span>{dateLabel(log.date)} · {log.type}</span></div><div className="recent-duration">{log.duration} <span>min</span></div><ChevronRight size={15} className="recent-arrow" /></div>) : <div className="recent-empty">Your first session will show up here. No rush.</div>}</div><div className="tip-card"><div className="tip-top"><span className="tip-icon"><HeartPulse size={17} /></span><span className="eyebrow">A GENTLE REMINDER</span></div><h3>Consistency beats intensity.</h3><p>Start at a pace you can recover from. Strength, regular movement, and habits you can keep are a great foundation for long-term health.</p><div className="tip-footer"><ShieldCheck size={15} /><span>Move in a way that feels good for you.</span></div></div></section>
        </>}

        {tab === "Workouts" && <><PageHeading eyebrow="MADE FOR YOUR HOME GYM" title="Your training plan." subtitle="Thoughtful sessions, matched to your equipment, schedule, and energy." /><section className="workout-builder panel"><div className="builder-heading"><div className="builder-icon"><Sparkles size={19} /></div><div><span className="eyebrow muted">QUICK SESSION BUILDER</span><h3>How much time have you got?</h3></div></div><div className="time-options">{[20, 30, 45, 60].map((mins) => <button key={mins} onClick={() => { setTimeAvailable(mins); setGeneratedRoutine([]); }} className={timeAvailable === mins ? "selected" : ""}>{mins}<span> min</span></button>)}</div><div className="setup-note"><span className="live-dot" /> Gear transitions are minimized: each plan groups shared-weight exercises together.</div><button className="button button-primary build-button" onClick={createRoutine}><Sparkles size={15} /> Build my session <ArrowRight size={15} /></button></section>{generatedRoutine.length > 0 && <section className="panel generated-panel"><div className="panel-heading"><div><div className="eyebrow muted">YOUR SESSION · {timeAvailable} MINUTES</div><h3>{workoutName}</h3></div><button className="button button-primary" onClick={() => openWorkout(generatedRoutine, workoutName)}><Play size={14} fill="currentColor" /> Start session</button></div><div className="generated-exercises">{generatedRoutine.map((exercise, index) => <div key={exercise.name}><span className="generated-index">{String(index + 1).padStart(2, "0")}</span><strong>{exercise.name}</strong><span>{exercise.equipment}</span><span>{exercise.sets} × {exercise.reps}</span></div>)}</div></section>}<div className="routine-section-heading"><div><div className="eyebrow muted">YOUR 4-WEEK FOUNDATION</div><h2>A plan you can stick with.</h2><p>Alternate strength and low-impact cardio. Rest or walk on off days—recovery counts.</p></div><span className="plan-badge"><ShieldCheck size={14} /> Beginner-friendly</span></div><div className="routine-grid"><RoutineCard number="01" title="Full body A" desc="Squat · pull · push · hinge" duration="40–45 min" exercisesList={routineA} onStart={() => openWorkout(exercises.filter((exercise) => routineA.includes(exercise.name)), "Full body A")} /><RoutineCard number="02" title="Easy movement" desc="Conversational treadmill walk or jog" duration="20–30 min" exercisesList={["Treadmill easy run"]} onStart={() => openWorkout(exercises.filter((exercise) => exercise.kind === "run"), "Easy treadmill run")} /><RoutineCard number="03" title="Full body B" desc="Single leg · incline push · shoulders · core" duration="35–45 min" exercisesList={routineB} onStart={() => openWorkout(exercises.filter((exercise) => routineB.includes(exercise.name)), "Full body B")} /><RoutineCard number="04" title="Optional cardio" desc="Easy walk, light jog, or take a rest day" duration="20–30 min" exercisesList={["Treadmill easy run"]} onStart={() => openWorkout(exercises.filter((exercise) => exercise.kind === "run"), "Optional treadmill cardio")} /></div><div className="plan-footnote"><CircleHelp size={15} /><span>Start with a weight that lets you finish each set with a few good reps left. Rest longer if you need to. If something hurts, stop and adjust.</span></div><section className="panel history-panel"><div className="panel-heading"><div><div className="eyebrow muted">SHOWING UP IS THE WIN</div><h3>Session history</h3></div><span className="history-count">{logs.length} logged</span></div>{latestLogs.length === 0 ? <div className="history-empty">No sessions yet. Start your first workout when you’re ready.</div> : latestLogs.map((log, index) => <div className="history-row" key={`${log.name}-${index}`}><History size={16} /><span>{log.name}</span><span className="history-date">{dateLabel(log.date)}</span><span>{log.duration} min{log.type === "Run" && log.distance ? ` · ${log.distance} mi` : ""}{log.type === "Run" && log.pace ? ` · ${log.pace} min/mi` : ""}</span><span className={`history-type ${log.type === "Run" ? "run-type" : ""}`}>{log.type}</span></div>)}</section></>}

        {tab === "Library" && <><PageHeading eyebrow="MOVE WELL, GET STRONGER" title="The movement library." subtitle="Simple, practical exercise guides for the equipment you actually own." /><div className="library-toolbar"><label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exercises, muscles, equipment…" /><kbd>⌘ K</kbd></label><span className="result-count">{filteredExercises.length} movements</span></div><div className="filter-chips">{muscleGroups.map((group) => <button key={group} className={activeMuscle === group ? "selected" : ""} onClick={() => setActiveMuscle(group)}>{group}</button>)}</div><div className="exercise-grid">{filteredExercises.map((exercise) => <button className="exercise-card" key={exercise.name} onClick={() => setSelectedExercise(exercise)}><div className={`exercise-art ${exercise.group === "Cardio" ? "art-cardio" : exercise.group === "Lower body" ? "art-legs" : exercise.group === "Core" ? "art-core" : ""}`}><span className="art-overline">{exercise.group.toUpperCase()}</span><span className="art-figure"><Dumbbell size={30} strokeWidth={1.3} /></span><span className="art-muscle">{exercise.muscle}</span><span className="art-play"><Play size={13} fill="currentColor" /></span></div><div className="exercise-card-info"><strong>{exercise.name}</strong><span>{exercise.equipment} <i /> {exercise.sets} sets · {exercise.reps}</span></div><ArrowUpRight size={16} className="exercise-open" /></button>)}</div>{filteredExercises.length === 0 && <div className="empty-state"><Search size={24} /><strong>No exercises found.</strong><span>Try a different muscle, lift, or piece of equipment.</span></div>}</>}

        {tab === "Progress" && <><PageHeading eyebrow="THE LONG VIEW" title="Progress takes practice." subtitle="Track the trends. Celebrate the habits. Your health is more than a number on a scale." /><section className="progress-top-stats"><article className="panel weight-edit-card"><span className="eyebrow muted">CURRENT BODY WEIGHT</span><div className="weight-display">{bodyWeight}<span> lbs</span></div><div className="weight-adjust"><button onClick={() => updateWeight(-0.5)} aria-label="Decrease weight by half a pound">−</button><span>{measurements.some((item) => item.date === localDateKey()) ? "Update today’s weigh-in" : "Adjust, then log today"}</span><button onClick={() => updateWeight(0.5)} aria-label="Increase weight by half a pound">+</button><button className="weight-save" onClick={logBodyWeight}><Check size={14} /> Log</button></div><div className="progress-note"><CircleHelp size={14} /> Weigh-ins save privately on this device. No pressure to weigh in daily.</div></article><article className="panel progress-insight"><span className="insight-icon"><TrendingDown size={20} /></span><span className="eyebrow muted">THE TREND MATTERS MORE</span><strong>{weightChange === null ? "Give your trend time to form." : weightChange === 0 ? "Your weight trend is holding steady." : `${Math.abs(weightChange)} lb ${weightChange < 0 ? "down" : "up"} from your first log.`}</strong><p>Body weight naturally moves around day to day. Weekly averages and habits tell a more useful story.</p><span className="illustrative-pill">{measurements.length ? `${measurements.length} personal weigh-in${measurements.length === 1 ? "" : "s"}` : "Waiting for your first weigh-in"}</span></article><article className="panel progress-insight sessions-insight"><span className="insight-icon blue-icon"><Activity size={20} /></span><span className="eyebrow muted">TRAINING ADDS UP</span><strong>{logs.length} session{logs.length === 1 ? "" : "s"} logged</strong><p>That’s {durationTotal} minutes spent showing up for yourself.</p><span className="illustrative-pill">{strengthSessions} strength · {logs.filter((log) => log.type === "Run").length} cardio</span></article></section><section className="panel full-chart-panel"><div className="panel-heading"><div><div className="eyebrow muted">BODY WEIGHT · LBS</div><h3>Your weigh-ins, over time</h3></div><span className="chart-window">{measurements.length} logged</span></div><div className="full-chart-summary"><span>{firstMeasurement ? `${firstMeasurement.weight.toFixed(1)} lb` : "—"} <small>first weigh-in</small></span><ArrowRight size={15} /><span>{lastMeasurement ? `${lastMeasurement.weight.toFixed(1)} lb` : "—"} <small>most recent</small></span></div><div className="full-chart"><ProgressChart measurements={measurements} /></div><div className="chart-legend"><span><i /> Your logged body weight</span><span className="chart-disclaimer">Personal weigh-ins stored locally on this device</span></div></section><section className="panel progress-note-card"><ShieldCheck size={18} /><div><strong>Health is the goal—not a perfect graph.</strong><span>For long-term blood-pressure and health goals, pair gradual activity with guidance from your healthcare professional. This app does not track or diagnose blood pressure.</span></div></section></>}

        {tab === "Equipment" && <><PageHeading eyebrow="YOUR HOME GYM, YOUR RULES" title="Your equipment." subtitle="Routines are built around what you have—and how you like to train." /><section className="equipment-summary panel"><div className="equipment-summary-icon"><Dumbbell size={19} /></div><div><strong>Your personal training setup</strong><span>{equipment.length} pieces of gear · workouts respect your shared weight plates</span></div><span className="setup-ready"><i /> Ready</span></section><div className="equipment-heading"><div><div className="eyebrow muted">WHAT YOU TRAIN WITH</div><h2>Home gym inventory</h2></div><button className="button button-outline" onClick={() => setEquipmentModal(true)}><Plus size={15} /> Add equipment</button></div><div className="equipment-grid">{equipment.map((item, index) => <EquipmentCard key={`${item.name}-${index}`} item={item} onRemove={() => { setEquipment((current) => current.filter((_, i) => i !== index)); setNotice("Custom equipment removed."); }} />)}</div><section className="panel shared-plates-card"><span className="plates-icon"><Settings2 size={19} /></span><div><div className="eyebrow muted">SMART SESSION DESIGN</div><h3>One set of plates, less setup.</h3><p>Your barbell, curl bar, and dumbbells share weights. That’s built into your plan: we group lifts by equipment so you can spend less time swapping plates and more time moving.</p></div><span className="smart-badge"><Sparkles size={13} /> ACCOUNTED FOR</span></section></>}
      </div>
      <footer className="app-footer"><span><DumbbellMark size={19} /> FORMA<span className="footer-period">.</span></span><span>Built for your long game.</span><button onClick={() => setNotice("For medical advice, consult your healthcare professional.")}>Training is personal. Listen to your body.</button></footer>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{navItems.slice(0, 5).map(({ label, icon: Icon }) => <button key={label} onClick={() => setTab(label)} className={tab === label ? "active" : ""}><Icon size={19} /><span>{label === "Overview" ? "Home" : label === "Workouts" ? "Train" : label}</span></button>)}</nav>
    </section>

    {notice && <div className="toast"><span><Check size={15} /></span>{notice}<button aria-label="Dismiss" onClick={() => setNotice("")}><X size={15} /></button></div>}

    {isWorkoutOpen && <div className="modal-backdrop" role="presentation"><section className="workout-modal" role="dialog" aria-modal="true" aria-label="Active workout"><header className="modal-header"><div><span className="eyebrow muted">YOUR SESSION · {workoutMinutes} MIN TARGET</span><h2>{workoutName}</h2></div><button className="icon-button" aria-label="Close workout" onClick={() => { setWorkoutOpen(false); setTimerRunning(false); }}><X size={20} /></button></header>{/run|cardio|walk/i.test(workoutName) && <div className="run-logger"><label><span>DISTANCE · MILES</span><input type="number" min="0" step="0.1" placeholder="e.g. 2.5" value={runDistance || ""} onChange={(event) => setRunDistance(Math.max(0, Number(event.target.value) || 0))} /></label><label><span>PACE · MIN/MI</span><input type="number" min="0" step="0.1" placeholder="optional" value={runPace || ""} onChange={(event) => setRunPace(Math.max(0, Number(event.target.value) || 0))} /></label><span>Easy, conversational effort is a great place to start.</span></div>}<div className="active-timer"><div className="timer-readout"><span className="eyebrow muted">REST TIMER</span><strong className={timerSeconds === 0 ? "timer-ready" : ""}>{formatTime(timerSeconds)}</strong><span>{timerSeconds === 0 ? "READY WHEN YOU ARE" : "TAKE YOUR TIME. BREATHE."}</span></div><div className="timer-controls"><button className="timer-adjust" onClick={() => setTimerSeconds((value) => value + 15)}>+15s</button><button className="timer-start" onClick={() => { if (timerSeconds === 0) setTimerSeconds(sessionRest); setTimerRunning((value) => !value); }}>{timerRunning ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}{timerRunning ? "Pause" : timerSeconds ? "Resume" : "Start rest"}</button><button className="timer-reset" aria-label="Reset timer" onClick={() => { setTimerSeconds(0); setTimerRunning(false); }}><RotateCcw size={16} /></button></div><div className="rest-presets">REST BETWEEN SETS <div>{[60, 90, 120].map((seconds) => <button key={seconds} onClick={() => { setSessionRest(seconds); setTimerSeconds(seconds); setTimerRunning(false); }} className={sessionRest === seconds ? "selected" : ""}>{seconds / 60}:00</button>)}</div></div></div><div className="session-list-heading"><span>YOUR MOVEMENTS · LOG EACH SET</span><span>{routine.length} exercises</span></div><div className="session-exercises">{routine.map((exercise, index) => <div className="session-exercise" key={exercise.name}><span className={`session-number ${completedSets[index] >= exercise.sets ? "completed" : ""}`}>{completedSets[index] >= exercise.sets ? <Check size={14} /> : String(index + 1).padStart(2, "0")}</span><div className="session-ex-info"><strong>{exercise.name}</strong><span>{exercise.equipment} · {exercise.rest}s rest</span></div><label className="session-field"><span>SETS</span><input aria-label={`${exercise.name} number of sets`} type="number" min="1" max="12" value={exercise.sets} onChange={(event) => updateRoutineExercise(index, { sets: Math.max(1, Number(event.target.value) || 1) })} /></label><label className="session-field"><span>REPS</span><input aria-label={`${exercise.name} reps per set`} type="number" min="1" max="100" value={Number.parseInt(String(exercise.reps), 10) || 10} onChange={(event) => updateRoutineExercise(index, { reps: String(Math.max(1, Number(event.target.value) || 1)) })} /></label><label className="session-field"><span>LB</span><input aria-label={`${exercise.name} weight in pounds`} type="number" min="0" max="500" step="2.5" value={exercise.weight ?? 0} onChange={(event) => updateRoutineExercise(index, { weight: Math.max(0, Number(event.target.value) || 0) })} /></label><button className="set-done" aria-label={`Complete next set of ${exercise.name}`} disabled={completedSets[index] >= exercise.sets} onClick={() => { setCompletedSets((current) => current.map((count, itemIndex) => itemIndex === index ? count + 1 : count)); setSessionRest(exercise.rest || 90); setTimerSeconds(exercise.rest || 90); setTimerRunning(true); }}>{completedSets[index] >= exercise.sets ? <Check size={15} /> : <Plus size={15} />}</button></div>)}</div><div className="modal-bottom"><span><Timer size={14} /> SESSION ELAPSED <b>{formatTime(elapsed)}</b></span><button className="button button-primary" onClick={finishWorkout}>Finish workout <Check size={15} /></button></div></section></div>}

    {selectedExercise && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedExercise(null); }}><section className="exercise-modal" role="dialog" aria-modal="true" aria-label={selectedExercise.name}><button className="exercise-modal-close icon-button" aria-label="Close exercise details" onClick={() => setSelectedExercise(null)}><X size={19} /></button><DemoFigure exercise={selectedExercise} /><div className="exercise-modal-copy"><span className="eyebrow muted">{selectedExercise.group.toUpperCase()} · {selectedExercise.muscle.toUpperCase()}</span><h2>{selectedExercise.name}</h2><div className="detail-chips"><span><Dumbbell size={14} /> {selectedExercise.equipment}</span><span><Activity size={14} /> {selectedExercise.sets} × {selectedExercise.reps}</span>{selectedExercise.rest > 0 && <span><Timer size={14} /> {selectedExercise.rest}s rest</span>}</div><div className="how-to"><span className="eyebrow muted">A FEW CUES TO GET STARTED</span><p>{selectedExercise.tip}</p><span className="safety-note"><ShieldCheck size={15} /> Start light and use a comfortable range of motion.</span></div><button className="button button-primary full-button" onClick={() => { const exercise = selectedExercise; setSelectedExercise(null); openWorkout([exercise], exercise.name); }}>Add to a workout <Plus size={15} /></button></div></section></div>}

    {equipmentModal && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setEquipmentModal(false); }}><section className="small-modal" role="dialog" aria-modal="true" aria-label="Add equipment"><div className="small-modal-head"><span className="eyebrow muted">EXPAND YOUR HOME GYM</span><button className="icon-button" aria-label="Close" onClick={() => setEquipmentModal(false)}><X size={19} /></button></div><h2>Add your equipment.</h2><p>Add the gear you have. Your updated setup is saved on this device.</p><label className="form-label">EQUIPMENT NAME<input autoFocus value={newEquipment.name} onChange={(event) => setNewEquipment((item) => ({ ...item, name: event.target.value }))} placeholder="e.g. Kettlebell" /></label><label className="form-label">DETAILS <span>OPTIONAL</span><input value={newEquipment.detail} onChange={(event) => setNewEquipment((item) => ({ ...item, detail: event.target.value }))} placeholder="e.g. 20 lb cast iron" onKeyDown={(event) => { if (event.key === "Enter") saveEquipment(); }} /></label><div className="small-modal-actions"><button className="button button-outline" onClick={() => setEquipmentModal(false)}>Cancel</button><button className="button button-primary" onClick={saveEquipment} disabled={!newEquipment.name.trim()}><Plus size={15} /> Add equipment</button></div></section></div>}
  </main>;
}

function PageHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <section className="page-heading"><div className="eyebrow"><span className="live-dot" /> {eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></section>;
}

function RoutineCard({ number, title, desc, duration, exercisesList, onStart }: { number: string; title: string; desc: string; duration: string; exercisesList: string[]; onStart: () => void }) {
  return <article className="routine-card"><div className="routine-card-top"><span className="routine-index">SESSION {number}</span><span className="routine-duration"><Clock3 size={13} /> {duration}</span></div><h3>{title}</h3><p>{desc}</p><div className="routine-exercises">{exercisesList.slice(0, 4).map((name) => <span key={name}><i />{name}</span>)}{exercisesList.length > 4 && <span className="more-exercises">+{exercisesList.length - 4} more</span>}</div><button className="routine-start" onClick={onStart}>Start session <ArrowRight size={15} /></button></article>;
}

function EquipmentCard({ item, onRemove }: { item: EquipmentItem; onRemove: () => void }) {
  const iconMap: Record<string, typeof Dumbbell> = { dumbbells: Dumbbell, barbell: Dumbbell, bench: Activity, curl: Dumbbell, treadmill: Waves, bands: Activity, station: Activity, recovery: HeartPulse, custom: Plus };
  const Icon = iconMap[item.icon] ?? Dumbbell;
  return <article className="equipment-card"><div className="equipment-card-top"><span className={`equipment-item-icon equipment-${item.icon}`}><Icon size={19} /></span>{item.custom ? <button aria-label={`Remove ${item.name}`} className="remove-equipment" onClick={onRemove}><Trash2 size={15} /></button> : <span className="equipment-check"><Check size={13} /></span>}</div><strong>{item.name}</strong><span className="equipment-detail">{item.detail}</span>{item.name === "Barbell + rack" || item.name === "Curl bar" ? <span className="shared-plate-tag"><Settings2 size={11} /> SHARED WEIGHT SET</span> : item.custom ? <span className="custom-tag">CUSTOM</span> : null}</article>;
}