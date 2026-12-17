"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Accessibility, Activity, ArrowDownRight, ArrowRight, ArrowUpDown,
  ArrowUpRight, BarChart3, BicepsFlexed, CalendarDays, CalendarPlus, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Cylinder, Dumbbell, Flame, Gauge, Hand,
  HeartPulse, House, Menu, Minus, MoreHorizontal, Move3D, Pause,
  PanelsTopLeft, PersonStanding, Play, Plus, RotateCcw, ScanLine, Search, Settings2,
  ShieldCheck, Sparkles, Timer, Trash2,
  TrendingDown, Waves, Weight, X, type LucideIcon,
} from "lucide-react";
import { additionalExercises, type Exercise, type ExerciseSetDetail } from "../lib/exercises";

type TrackedExercise = { name: string; sets: number; reps: string; weight: number; equipment?: string; setDetails?: ExerciseSetDetail[] };
type ExerciseProgressEntry = { date: string; workout: string; sets: number; reps: string; weight: number };
type ExerciseProgressMovement = { name: string; entries: ExerciseProgressEntry[] };
type Log = { name: string; type: "Strength" | "Run"; date: string; duration: number; volume: number; distance?: number; pace?: number; exercises?: TrackedExercise[] };
type ScheduledSession = { id: string; title: string; date: string; time: string; type: "Strength" | "Run"; duration: number; notes: string };
type CalendarViewMode = "Month" | "Week" | "Day";
type Measurement = { date: string; weight: number };
type RunStreakData = { current: number; record: number; totalMiles: number; lastRunDate: string };
type WeeklyStreakSummary = { current: number; record: number; thisWeekCount: number; target: number };
type ExerciseEdit = { name?: string; tip?: string; equipment?: string; equipmentOptions?: string[] };
type LibraryExerciseEntry = { base: Exercise; exercise: Exercise; equipmentOptions: string[] };
type NewExerciseDraft = { name: string; muscle: string; tip: string; bodyParts: string[]; equipment: string[]; sets: string; reps: string; rest: string };
type EquipmentItem = { name: string; detail: string; icon: string; custom?: boolean; sharedWeightSet?: boolean };
type SavedCustomSession = { id: string; name: string; exercises: Exercise[] };
type SessionSetDetail = { reps: string; weight: number };
type Tab = "Overview" | "Workouts" | "Library" | "Progress" | "Calendar";

const initialEquipment: EquipmentItem[] = [
  { name: "PowerBlock dumbbells", detail: "Pair · adjustable 5–50 lb · 2.5 lb increments", icon: "dumbbells", sharedWeightSet: true },
  { name: "PowerBlock barbell + rack", detail: "30–115 lb · 2.5 lb increments", icon: "barbell", sharedWeightSet: true },
  { name: "Adjustable bench", detail: "Flat · incline · decline", icon: "bench" },
  { name: "PowerBlock curl bar", detail: "25–112.5 lb · 2.5 lb increments", icon: "curl", sharedWeightSet: true },
  { name: "Treadmill", detail: "Indoor running & walking", icon: "treadmill" },
  { name: "Resistance bands", detail: "5 bands · 5–35 lb · D-handles + ankle straps", icon: "bands" },
  { name: "Dip / ab station", detail: "Bodyweight", icon: "station" },
  { name: "BOSU + foam roller", detail: "Balance · recovery", icon: "recovery" },
];

const featuredExercises: Exercise[] = [
  { name: "Barbell back squat", muscle: "Quads · glutes", group: "Upper Leg", equipment: "PowerBlock barbell + rack", sets: 4, reps: "6–8", rest: 120, tip: "Brace your core; sit between your hips and keep your whole foot planted.", videoId: "-bJIpOq-LWk", videoTitle: "How to do a Barbell Back Squat", videoChannel: "National Academy of Sports Medicine (NASM)", sharedWeightImplement: "barbell" },
  { name: "Dumbbell Romanian deadlift", muscle: "Hamstrings · glutes", group: "Upper Leg", equipment: "PowerBlock dumbbells", sets: 3, reps: "8–10", rest: 90, tip: "Push your hips back with a soft knee bend; let the dumbbells glide down your legs.", videoId: "hQgFixeXdZo", videoTitle: "Dumbbell Romanian (RDL) Deadlift | Technique for Beginners", videoChannel: "Mike | J2FIT Strength & Conditioning", sharedWeightImplement: "dumbbells" },
  { name: "Dumbbell bench press", muscle: "Chest · triceps", group: "Chest", equipment: "PowerBlock dumbbells + bench", sets: 4, reps: "8–10", rest: 90, tip: "Lower with control, wrists stacked above elbows; press without bouncing.", videoId: "O7ECGhZj_Hc", videoTitle: "How to do flat dumbbell bench press", videoChannel: "Zealous Coaching", sharedWeightImplement: "dumbbells" },
  { name: "Barbell bent-over row", muscle: "Back · biceps", group: "Back", equipment: "PowerBlock barbell", sets: 3, reps: "8–10", rest: 90, tip: "Hinge at the hips, brace, and pull the bar toward your lower ribs.", videoId: "vT2GjY_Umpw", videoTitle: "How To: Bent Over Barbell Row", videoChannel: "Gabriel Sey", sharedWeightImplement: "barbell" },
  { name: "Seated dumbbell shoulder press", muscle: "Shoulders · triceps", group: "Shoulders", equipment: "PowerBlock dumbbells + bench", sets: 3, reps: "8–10", rest: 90, tip: "Keep ribs down; press overhead without arching your low back.", videoId: "qEwKCR5JCog", videoTitle: "How To: Dumbbell Shoulder Press", videoChannel: "ScottHermanFitness", sharedWeightImplement: "dumbbells" },
  { name: "Barbell hip thrust", muscle: "Glutes", group: "Glutes", equipment: "PowerBlock barbell + bench", sets: 3, reps: "10–12", rest: 75, tip: "Drive through your heels and finish with a gentle glute squeeze, not a back arch.", videoId: "Zp26q4BY5HE", videoTitle: "How To Do a Barbell Hip Thrust", videoChannel: "Girls Gone Strong", sharedWeightImplement: "barbell" },
  { name: "Dumbbell biceps curl", muscle: "Biceps", group: "Biceps", equipment: "PowerBlock dumbbells", sets: 3, reps: "10–12", rest: 60, tip: "Keep elbows by your sides and lower the dumbbells slowly.", videoId: "-gJUapufC7Y", videoTitle: "How to Do Dumbbell Curls (Biceps) | Proper Form & Technique", videoChannel: "LivingFit", sharedWeightImplement: "dumbbells" },
  { name: "Lying dumbbell triceps extension", muscle: "Triceps", group: "Triceps", equipment: "PowerBlock dumbbells + bench", sets: 3, reps: "10–12", rest: 60, tip: "Keep upper arms still and move through your elbows; use a comfortable range.", videoId: "kfdUAHsapA0", videoTitle: "Lying Triceps Extension with Dumbbells", videoChannel: "Casper Hessellund - Trainer & Athlete", sharedWeightImplement: "dumbbells" },
  { name: "Dumbbell reverse lunge", muscle: "Quads · glutes", group: "Upper Leg", equipment: "PowerBlock dumbbells", sets: 3, reps: "8 each", rest: 90, tip: "Step back softly, keep your front knee tracking over your toes, and hold a stable stance.", videoId: "RZKXLMxPF_I", videoTitle: "Dumbbell Reverse Lunges | Proper Form & Technique", videoChannel: "FITTR", sharedWeightImplement: "dumbbells" },
  { name: "Resistance-band face pull", muscle: "Rear delts · upper back", group: "Shoulders", equipment: "Resistance bands", sets: 3, reps: "12–15", rest: 60, tip: "Anchor the band at face height; pull toward your temples with elbows out.", videoId: "guG4eqBOfwA", videoTitle: "Resistance Band Face Pull", videoChannel: "Fitness Freedom Athletes" },
  { name: "Dead bug", muscle: "Core", group: "Abs & Core", equipment: "Bodyweight", sets: 3, reps: "8 each", rest: 45, tip: "Keep your lower back gently pressed into the floor as opposite arm and leg reach away.", videoId: "GbSC02oU3To", videoTitle: "How to Do a Dead Bug: A Guide from Physical Therapists", videoChannel: "Hinge Health" },
  { name: "Treadmill easy run", muscle: "Cardio · heart health", group: "Cardio & Conditioning", equipment: "Treadmill", sets: 1, reps: "20 min · easy", rest: 0, tip: "Keep a conversational pace. A brisk incline walk is a great lower-impact option, too.", videoId: "G7QjU44eBvA", videoTitle: "How To Run On A Treadmill Properly And Improve Your Running Form", videoChannel: "TreadmillReviewGuru", kind: "run" },
  { name: "Incline dumbbell press", muscle: "Upper chest · triceps", group: "Chest", equipment: "PowerBlock dumbbells + bench", sets: 3, reps: "8–12", rest: 90, tip: "Set bench to a low incline, keep shoulder blades gently tucked, and lower under control.", videoId: "OC7Qs_SAO2E", videoTitle: "How To Do Incline Dumbbell Press Correctly", videoChannel: "Jack Hanrahan Fitness", sharedWeightImplement: "dumbbells" },
  { name: "Curl-bar biceps curl", muscle: "Biceps · forearms", group: "Biceps", equipment: "PowerBlock curl bar", sets: 3, reps: "10–12", rest: 60, tip: "Grip comfortably, keep your elbows in, and avoid swinging the weight.", videoId: "zzQJmA2C9XY", videoTitle: "EZ Bar Bicep Curls - How to Perform", videoChannel: "Allison Ethier", sharedWeightImplement: "curl bar" },
  { name: "Plank", muscle: "Core", group: "Abs & Core", equipment: "Bodyweight", sets: 3, reps: "30–45 sec", rest: 45, tip: "Make a straight line from head to heels and breathe steadily; stop if your form slips.", videoId: "mwlp75MS6Rg", videoTitle: "How to do a Plank | Proper Form & Technique", videoChannel: "National Academy of Sports Medicine (NASM)" },
];

const exercises: Exercise[] = [...featuredExercises, ...additionalExercises].filter((exercise, index, all) =>
  all.findIndex((candidate) => candidate.name === exercise.name && candidate.group === exercise.group) === index,
);
const libraryEquipmentOptions = ["Barbell", "Curl bar", "Dumbbells", "Bench", "Dip / ab station", "Resistance bands", "BOSU", "Foam roller", "Bodyweight", "Treadmill", "Squat rack"];

const bodyPartPlaceholderIcons: Record<string, LucideIcon> = {
  "Abs & Core": ScanLine,
  Back: Accessibility,
  Biceps: BicepsFlexed,
  "Cardio & Conditioning": Activity,
  Chest: HeartPulse,
  "Forearms & Grip": Hand,
  Glutes: PersonStanding,
  Shoulders: Move3D,
  Triceps: PanelsTopLeft,
  "Upper Leg": ArrowUpDown,
  "Lower Leg": Gauge,
};

const equipmentPlaceholderIcons: Record<string, LucideIcon> = {
  "Barbell / curl bar": Cylinder,
  "Bodyweight / squat rack": PersonStanding,
  "Forearms & Grip": Hand,
};

const equipmentAssetFiles: Record<string, string> = {
  Barbell: "barbell_oneplate_mask.png",
  "Barbell / curl bar": "barbell_oneplate_mask.png",
  "Curl bar": "curlbar_cutout_mask.png",
  Dumbbells: "dumbbell_x_mask.png",
  Bench: "bench_cutout_mask.png",
  "Dip / ab station": "dipab_noseat_cutout_mask.png",
  "Resistance bands": "resistancebands_cutout_mask.png",
  BOSU: "bosu_cutout_mask.png",
  "BOSU balance trainer": "bosu_cutout_mask.png",
  "Foam roller": "foamroller_cutout_mask.png",
  "Bodyweight / rack": "bodyweight_cutout_mask.png",
  Bodyweight: "bodyweight_cutout_mask.png",
  "Bodyweight / squat rack": "bodyweight_cutout_mask.png",
  Treadmill: "treadmill_cutout_mask.png",
  "Squat rack": "squatrack_cutout_mask.png",
};

const bodyPartAssetFiles: Record<string, string> = {
  "Abs & Core": "abs_fixed_cutout.png",
  Back: "back_fixed_cutout.png",
  Biceps: "biceps_fixed_cutout_choke15.png",
  "Cardio & Conditioning": "cardio_cutout.png",
  Chest: "chest_fixed_cutout_choke15.png",
  "Forearms & Grip": "forearms_cutout.png",
  Glutes: "glutes_cutout.png",
  Shoulders: "shoulders_fixed_cutout.png",
  Triceps: "triceps_cutout.png",
  "Upper Leg": "upper_leg_cutout.png",
  "Lower Leg": "lower_leg_cutout.png",
};

function categoryAssetKey(name: string) {
  return name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function LibraryCategoryIcon({ category, name, size = 16, showAsset = false }: { category: "body_parts" | "equipment"; name: string; size?: number; showAsset?: boolean }) {
  const icons = category === "body_parts" ? bodyPartPlaceholderIcons : equipmentPlaceholderIcons;
  const Icon = icons[name] ?? CircleHelp;
  const bodyPartAsset = category === "body_parts" ? bodyPartAssetFiles[name] : undefined;
  const equipmentAsset = category === "equipment" ? equipmentAssetFiles[name] : undefined;
  return <span className={`library-category-icon ${category === "body_parts" ? "body-part-icon-placeholder" : "equipment-icon-placeholder"}`} data-asset-key={`${category}/${categoryAssetKey(name)}`} aria-hidden="true">{equipmentAsset ? <Image src={`/assets/equipment/${equipmentAsset}`} alt="" width={size * 2} height={size * 2} className="library-category-image equipment-category-image" /> : showAsset && bodyPartAsset ? <Image src={`/assets/body_parts/${bodyPartAsset}`} alt="" width={size * 2} height={size * 3} className="library-category-image" /> : <Icon size={size} strokeWidth={1.7} />}</span>;
}

function equipmentMatchesOption(equipment: string, option: string) {
  const value = equipment.toLowerCase();
  if (option === "Barbell") return value.includes("barbell");
  if (option === "Curl bar") return value.includes("curl bar") || value.includes("curl-bar") || value.includes("ez-bar");
  if (option === "Dumbbells") return value.includes("dumbbell");
  if (option === "Bench") return value.includes("bench");
  if (option === "Dip / ab station") return value.includes("dip") || value.includes("ab station");
  if (option === "Resistance bands") return value.includes("band");
  if (option === "BOSU") return value.includes("bosu");
  if (option === "Foam roller") return value.includes("foam roller");
  if (option === "Bodyweight") return value.includes("bodyweight");
  if (option === "Treadmill") return value.includes("treadmill");
  return option === "Squat rack" && value.includes("rack");
}

function getExerciseEquipmentOptions(exercise: Exercise) {
  const matchedOptions = libraryEquipmentOptions.filter((option) => equipmentMatchesOption(exercise.equipment, option));
  if (!matchedOptions.length && exercise.equipment) return [exercise.equipment];
  return matchedOptions;
}

function groupExercisesBySharedImplement(list: Exercise[]) {
  const groups = new Map<string, Exercise[]>();
  for (const exercise of list) {
    const key = exercise.sharedWeightImplement ?? `exercise:${exercise.name}`;
    const group = groups.get(key) ?? [];
    group.push(exercise);
    groups.set(key, group);
  }
  const ordered: Exercise[] = [];
  const processed = new Set<string>();
  for (const exercise of list) {
    const key = exercise.sharedWeightImplement ?? `exercise:${exercise.name}`;
    if (processed.has(key)) continue;
    processed.add(key);
    ordered.push(...(groups.get(key) ?? []));
  }
  return ordered;
}

function migrateEquipment(items: EquipmentItem[]) {
  const sharedDefaults = new Map(initialEquipment.filter((item) => item.sharedWeightSet).map((item) => [item.icon, item]));
  return items.map((item) => {
    const sharedDefault = sharedDefaults.get(item.icon);
    if (sharedDefault && !item.custom) return { ...item, name: sharedDefault.name, detail: sharedDefault.detail, sharedWeightSet: true };
    if (item.sharedWeightSet) return { ...item, sharedWeightSet: false };
    return item;
  });
}

const routineA = ["Barbell back squat", "Barbell bent-over row", "Dumbbell bench press", "Dumbbell Romanian deadlift", "Dead bug"];
const routineB = ["Dumbbell reverse lunge", "Incline dumbbell press", "Seated dumbbell shoulder press", "Resistance-band face pull", "Plank"];
const starterLogs: Log[] = [];
const starterRunStreak: RunStreakData = { current: 1564, record: 1564, totalMiles: 2100, lastRunDate: localDateKey() };
const bodyPartGroups = ["Abs & Core", "Back", "Biceps", "Chest", "Forearms & Grip", "Glutes", "Shoulders", "Triceps", "Upper Leg", "Lower Leg"];
const storageKeys = { equipment: "forma-equipment-v1", logs: "forma-logs-v1", weight: "forma-bodyweight-v1", measurements: "forma-measurements-v1", customSessions: "forma-custom-sessions-v1", exerciseVideos: "forma-exercise-videos-v1", exerciseEdits: "forma-exercise-edits-v1", customExercises: "forma-custom-exercises-v1", scheduledSessions: "forma-scheduled-sessions-v1", runStreak: "forma-run-streak-v1" };

const newExerciseDefaults: NewExerciseDraft = { name: "", muscle: "", tip: "", bodyParts: [], equipment: [], sets: "3", reps: "8–12", rest: "90" };

function exerciseKey(exercise: Exercise) {
  return `${exercise.name}|${exercise.group}|${exercise.equipment}`;
}

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function shiftCalendarDate(date: Date, view: CalendarViewMode, amount: number) {
  const shifted = new Date(date);
  if (view === "Month") shifted.setMonth(shifted.getMonth() + amount);
  else if (view === "Week") shifted.setDate(shifted.getDate() + amount * 7);
  else shifted.setDate(shifted.getDate() + amount);
  return shifted;
}

function formatCalendarHeading(date: Date, view: CalendarViewMode) {
  if (view === "Day") return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
  if (view === "Week") {
    const start = new Date(date);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const startMonth = new Intl.DateTimeFormat("en-US", { month: "short" }).format(start);
    const endMonth = new Intl.DateTimeFormat("en-US", { month: "short" }).format(end);
    return start.getFullYear() === end.getFullYear()
      ? `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}, ${end.getFullYear()}`
      : `${startMonth} ${start.getDate()}, ${start.getFullYear()} – ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
  }
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
}

function getExerciseSetDetails(exercise: Exercise): SessionSetDetail[] {
  const count = Math.max(1, Math.min(30, Number(exercise.sets) || 1));
  const saved = Array.isArray(exercise.setDetails) ? exercise.setDetails : [];
  return Array.from({ length: count }, (_, index) => ({
    reps: String(saved[index]?.reps ?? exercise.reps ?? "10"),
    weight: Math.max(0, Number(saved[index]?.weight ?? exercise.weight ?? 0) || 0),
  }));
}

function updateExerciseSetDetails(exercise: Exercise, setIndex: number, updates: Partial<SessionSetDetail>): Exercise {
  const setDetails = getExerciseSetDetails(exercise).map((detail, index) => index === setIndex ? { ...detail, ...updates } : detail);
  return { ...exercise, setDetails };
}

function weekStartKey(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDateKey(date);
}

function consecutiveWeekCount(qualifiedWeeks: Set<string>, anchorWeek: string) {
  let count = 0;
  const week = new Date(`${anchorWeek}T12:00:00`);
  while (qualifiedWeeks.has(localDateKey(week))) {
    count += 1;
    week.setDate(week.getDate() - 7);
  }
  return count;
}

function summarizeWeeklyStreak(qualifiedWeeks: Set<string>, thisWeekCount: number, target: number): WeeklyStreakSummary {
  const sortedWeeks = [...qualifiedWeeks].sort();
  let record = 0;
  let sequence = 0;
  let previousWeek = "";
  for (const week of sortedWeeks) {
    const previous = new Date(`${previousWeek}T12:00:00`);
    previous.setDate(previous.getDate() + 7);
    if (previousWeek && localDateKey(previous) === week) sequence += 1;
    else sequence = 1;
    record = Math.max(record, sequence);
    previousWeek = week;
  }

  const currentWeek = weekStartKey(localDateKey());
  const previousWeekDate = new Date(`${currentWeek}T12:00:00`);
  previousWeekDate.setDate(previousWeekDate.getDate() - 7);
  const lastCompletedWeek = localDateKey(previousWeekDate);
  const anchorWeek = qualifiedWeeks.has(currentWeek) ? currentWeek : lastCompletedWeek;
  const current = qualifiedWeeks.has(anchorWeek) ? consecutiveWeekCount(qualifiedWeeks, anchorWeek) : 0;
  return { current, record, thisWeekCount, target };
}

function activeRunStreak(runStreak: RunStreakData) {
  const today = new Date(`${localDateKey()}T12:00:00`);
  const lastRun = new Date(`${runStreak.lastRunDate}T12:00:00`);
  const daysSinceRun = Math.round((today.getTime() - lastRun.getTime()) / 86400000);
  return daysSinceRun <= 1 ? runStreak.current : 0;
}

function updateRunStreak(runStreak: RunStreakData, distance: number, runDate: string) {
  const previousRun = new Date(`${runStreak.lastRunDate}T12:00:00`);
  const currentRun = new Date(`${runDate}T12:00:00`);
  const daysSinceRun = Math.round((currentRun.getTime() - previousRun.getTime()) / 86400000);
  const current = daysSinceRun === 1 ? runStreak.current + 1 : daysSinceRun === 0 ? runStreak.current : 1;
  return {
    current,
    record: Math.max(runStreak.record, current),
    totalMiles: runStreak.totalMiles + distance,
    lastRunDate: daysSinceRun >= 0 ? runDate : runStreak.lastRunDate,
  };
}

function buildWeeklyStreakSummaries(logs: Log[], exerciseEdits: Record<string, ExerciseEdit>) {
  const liftingDays = new Map<string, Set<string>>();
  const bodyPartLifts = new Map<string, Map<string, Set<string>>>(bodyPartGroups.map((group) => [group, new Map()]));
  const thisWeek = weekStartKey(localDateKey());

  for (const log of logs) {
    if (log.type !== "Strength") continue;
    const week = weekStartKey(log.date);
    const days = liftingDays.get(week) ?? new Set<string>();
    days.add(log.date);
    liftingDays.set(week, days);

    for (const tracked of log.exercises ?? []) {
      const catalogExercise = exercises.find((exercise) => exercise.name === tracked.name || exerciseEdits[exerciseKey(exercise)]?.name === tracked.name);
      if (!catalogExercise || !bodyPartLifts.has(catalogExercise.group)) continue;
      const groupWeeks = bodyPartLifts.get(catalogExercise.group)!;
      const lifts = groupWeeks.get(week) ?? new Set<string>();
      lifts.add(catalogExercise.name);
      groupWeeks.set(week, lifts);
    }
  }

  const liftingWeeks = new Set([...liftingDays.entries()].filter(([, days]) => days.size >= 4).map(([week]) => week));
  const lifting = summarizeWeeklyStreak(liftingWeeks, liftingDays.get(thisWeek)?.size ?? 0, 4);
  const bodyParts = bodyPartGroups.map((group) => {
    const weeks = bodyPartLifts.get(group)!;
    const qualifiedWeeks = new Set([...weeks.entries()].filter(([, lifts]) => lifts.size >= 2).map(([week]) => week));
    return { group, ...summarizeWeeklyStreak(qualifiedWeeks, weeks.get(thisWeek)?.size ?? 0, 2) };
  });
  return { lifting, bodyParts };
}

function StreakTracker({ logs, runStreak, exerciseEdits }: { logs: Log[]; runStreak: RunStreakData; exerciseEdits: Record<string, ExerciseEdit> }) {
  const weekly = buildWeeklyStreakSummaries(logs, exerciseEdits);
  const currentRun = activeRunStreak(runStreak);
  const bodyPartIcons: Record<string, string> = {
    "Abs & Core": "CORE", Back: "BACK", Biceps: "ARMS", Chest: "CHEST", "Forearms & Grip": "GRIP",
    Glutes: "GLUTES", Shoulders: "DELTS", Triceps: "ARMS", "Upper Leg": "LEGS", "Lower Leg": "CALVES",
  };

  return <section className="panel streak-tracker">
    <div className="streak-tracker-heading"><div><span className="eyebrow muted">SHOW UP, KEEP GOING</span><h3>Streak tracker</h3></div><span className="streak-week-note">Weeks run Monday–Sunday</span></div>
    <div className="streak-feature-grid">
      <article className="streak-feature streak-run"><div className="streak-card-label"><Waves size={15} /> DAILY RUN</div><div className="streak-current"><strong>{currentRun.toLocaleString()}</strong><span>day streak</span></div><div className="streak-card-meta"><span><b>{runStreak.totalMiles.toLocaleString(undefined, { maximumFractionDigits: 1 })}</b> total miles</span><span>Record <b>{Math.max(runStreak.record, currentRun).toLocaleString()} days</b></span></div></article>
      <article className="streak-feature streak-lifting"><div className="streak-card-label"><Dumbbell size={15} /> LIFTING DAYS</div><div className="streak-current"><strong>{weekly.lifting.current}</strong><span>week streak</span></div><div className="streak-card-meta"><span>This week <b>{weekly.lifting.thisWeekCount}/4 days</b></span><span>Record <b>{weekly.lifting.record} weeks</b></span></div><div className="streak-progress-track"><i style={{ width: `${Math.min(100, weekly.lifting.thisWeekCount / weekly.lifting.target * 100)}%` }} /></div></article>
    </div>
    <div className="streak-section-label"><span>BODY-PART STREAKS</span><small>2 different lifts in a week</small></div>
    <div className="body-part-streak-grid">{weekly.bodyParts.map((item) => <article className="body-part-streak" key={item.group}><div className="body-part-streak-top"><strong>{item.group}</strong><span>{bodyPartIcons[item.group]}</span></div><div className="body-part-streak-current"><b>{item.current}</b><span>wk</span><small>Record {item.record} wk</small></div><div className="body-part-streak-progress"><i style={{ width: `${Math.min(100, item.thisWeekCount / item.target * 100)}%` }} /></div><small className="body-part-streak-count">{item.thisWeekCount}/2 different lifts this week</small></article>)}</div>
    <p className="streak-tracker-footnote">Lift streaks count distinct training days or different lifts—not sets. Keep logging your runs and lifts to build your records.</p>
  </section>;
}

function CalendarView({ logs, scheduledSessions, onSchedule, onDeleteScheduled }: { logs: Log[]; scheduledSessions: ScheduledSession[]; onSchedule: (session: ScheduledSession) => void; onDeleteScheduled: (id: string) => void }) {
  const [view, setView] = useState<CalendarViewMode>("Month");
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [draft, setDraft] = useState({ title: "", date: localDateKey(), time: "17:00", type: "Strength" as "Strength" | "Run", duration: "45", notes: "" });
  const anchorKey = localDateKey(anchorDate);
  const calendarLogs = logs.filter((log) => log.date && !Number.isNaN(new Date(`${log.date}T12:00:00`).getTime()));
  const logsByDate = new Map<string, Log[]>();
  for (const log of calendarLogs) logsByDate.set(log.date, [...(logsByDate.get(log.date) ?? []), log]);
  const scheduledByDate = new Map<string, ScheduledSession[]>();
  for (const session of scheduledSessions) scheduledByDate.set(session.date, [...(scheduledByDate.get(session.date) ?? []), session]);

  function saveSchedule() {
    const title = draft.title.trim();
    if (!title || !draft.date || draft.date < localDateKey()) return;
    onSchedule({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title, date: draft.date, time: draft.time, type: draft.type, duration: Math.max(1, Number.parseInt(draft.duration, 10) || 45), notes: draft.notes.trim() });
    setDraft({ title: "", date: draft.date, time: "17:00", type: "Strength", duration: "45", notes: "" });
    setShowScheduleForm(false);
  }

  function renderDayEvents(dateKey: string) {
    const completed = logsByDate.get(dateKey) ?? [];
    const planned = scheduledByDate.get(dateKey) ?? [];
    return <div className="calendar-event-list">
      {completed.map((log, index) => <article className={`calendar-event completed ${log.type === "Run" ? "run-event" : "strength-event"}`} key={`log-${log.name}-${index}`}><span className="calendar-event-kind">{log.type === "Run" ? "RUN" : "LIFT"} · DONE</span><strong>{log.name}</strong><small>{log.duration} min{log.distance ? ` · ${log.distance} mi` : ""}</small></article>)}
      {planned.map((session) => <article className={`calendar-event scheduled ${session.type === "Run" ? "run-event" : "strength-event"}`} key={session.id}><span className="calendar-event-kind">{session.time} · PLANNED</span><strong>{session.title}</strong><small>{session.duration} min · {session.type}</small><button className="calendar-delete-event" aria-label={`Remove ${session.title}`} onClick={(event) => { event.stopPropagation(); onDeleteScheduled(session.id); }}><X size={12} /></button></article>)}
    </div>;
  }

  const monthCells = (() => {
    const first = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
    const start = new Date(first);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  })();

  const weekStart = new Date(anchorDate);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  return <>
    <PageHeading eyebrow="YOUR TRAINING SCHEDULE" title="Your calendar." subtitle="Review completed workouts and plan upcoming sessions." />
    <section className="panel calendar-panel">
      <div className="calendar-toolbar"><div className="calendar-toolbar-left"><div className="calendar-view-switch">{(["Month", "Week", "Day"] as const).map((option) => <button key={option} className={view === option ? "selected" : ""} aria-pressed={view === option} onClick={() => setView(option)}>{option}</button>)}</div><button className="calendar-today-button" onClick={() => setAnchorDate(new Date())}>Today</button></div><div className="calendar-toolbar-right"><button className="calendar-nav-button" aria-label="Previous period" onClick={() => setAnchorDate((date) => shiftCalendarDate(date, view, -1))}><ChevronLeft size={17} /></button><h2>{formatCalendarHeading(anchorDate, view)}</h2><button className="calendar-nav-button" aria-label="Next period" onClick={() => setAnchorDate((date) => shiftCalendarDate(date, view, 1))}><ChevronRight size={17} /></button><button className="button button-primary calendar-add-button" onClick={() => { setDraft((current) => ({ ...current, date: anchorKey })); setShowScheduleForm(true); }}><CalendarPlus size={15} /> Schedule</button></div></div>
      {view === "Month" && <div className="calendar-month-grid"><div className="calendar-weekday-row">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}</div>{monthCells.map((date) => {
        const dateKey = localDateKey(date);
        return <div role="button" tabIndex={0} key={dateKey} className={`calendar-month-day ${date.getMonth() !== anchorDate.getMonth() ? "outside-month" : ""} ${dateKey === localDateKey() ? "is-today" : ""}`} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { setAnchorDate(date); setView("Day"); } }} onClick={() => { setAnchorDate(date); setView("Day"); }}><span className="calendar-day-number">{date.getDate()}</span>{renderDayEvents(dateKey)}</div>;
      })}</div>}
      {view === "Week" && <div className="calendar-week-grid">{weekDays.map((date) => {
        const dateKey = localDateKey(date);
        return <div role="button" tabIndex={0} key={dateKey} className={`calendar-week-day ${dateKey === localDateKey() ? "is-today" : ""}`} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { setAnchorDate(date); setView("Day"); } }} onClick={() => { setAnchorDate(date); setView("Day"); }}><span className="calendar-day-heading">{new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date)}<b>{date.getDate()}</b></span>{renderDayEvents(dateKey)}</div>;
      })}</div>}
      {view === "Day" && <div className="calendar-day-view"><div className="calendar-day-summary"><span className="eyebrow muted">{new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(anchorDate).toUpperCase()}</span><strong>{anchorDate.getDate()}</strong><span>{new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(anchorDate)}</span></div><div className="calendar-day-events">{renderDayEvents(anchorKey)}{!(logsByDate.get(anchorKey)?.length || scheduledByDate.get(anchorKey)?.length) && <div className="calendar-empty-day"><CalendarDays size={25} /><strong>No sessions this day</strong><span>Schedule a workout to add it to your calendar.</span></div>}</div></div>}
      <div className="calendar-legend"><span><i className="completed-legend" /> Completed workout</span><span><i className="scheduled-legend" /> Scheduled session</span></div>
    </section>
    {showScheduleForm && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setShowScheduleForm(false); }}><section className="small-modal schedule-session-modal" role="dialog" aria-modal="true" aria-label="Schedule a workout"><div className="small-modal-head"><span className="eyebrow muted">PLAN A SESSION</span><button className="icon-button" aria-label="Close" onClick={() => setShowScheduleForm(false)}><X size={19} /></button></div><h2>Schedule a workout.</h2><p>Add a future session to your calendar. You can still adjust the plan when it’s time to train.</p><label className="form-label">SESSION NAME<input autoFocus maxLength={80} value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Upper body strength" /></label><div className="schedule-session-fields"><label className="form-label">DATE<input type="date" min={localDateKey()} value={draft.date} onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))} /></label><label className="form-label">TIME<input type="time" value={draft.time} onChange={(event) => setDraft((current) => ({ ...current, time: event.target.value }))} /></label></div><div className="schedule-session-fields"><label className="form-label">SESSION TYPE<select value={draft.type} onChange={(event) => setDraft((current) => ({ ...current, type: event.target.value as "Strength" | "Run" }))}><option>Strength</option><option>Run</option></select></label><label className="form-label">DURATION · MIN<input type="number" min="1" max="600" value={draft.duration} onChange={(event) => setDraft((current) => ({ ...current, duration: event.target.value }))} /></label></div><label className="form-label">NOTES <span>OPTIONAL</span><textarea rows={3} maxLength={500} value={draft.notes} onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))} placeholder="Exercises, goals, or anything to remember" /></label><div className="small-modal-actions"><button className="button button-outline" onClick={() => setShowScheduleForm(false)}>Cancel</button><button className="button button-primary" disabled={!draft.title.trim() || !draft.date || draft.date < localDateKey()} onClick={saveSchedule}><CalendarPlus size={15} /> Schedule session</button></div></section></div>}
  </>;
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

function ExerciseProgressChart({ entries, exerciseName }: { entries: { date: string; sets: number; reps: string; weight: number }[]; exerciseName: string }) {
  const points = entries.map((entry, index) => ({
    x: entries.length === 1 ? 300 : 42 + index * (516 / (entries.length - 1)),
    y: 158 - ((entry.weight - Math.min(...entries.map((item) => item.weight))) / Math.max(5, Math.max(...entries.map((item) => item.weight)) - Math.min(...entries.map((item) => item.weight)))) * 112,
  }));
  const line = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const weights = entries.map((entry) => entry.weight);
  const range = Math.max(5, Math.max(...weights) - Math.min(...weights));
  const labels = entries.length <= 4 ? entries.map((_, index) => index) : [0, Math.floor((entries.length - 1) / 2), entries.length - 1];

  return <svg className="exercise-progress-svg" viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label={`${exerciseName} logged weight progression: ${entries.map((entry) => `${entry.sets} sets of ${entry.reps} at ${entry.weight} pounds on ${dateLabel(entry.date)}`).join(", ")}`}>
    {[46, 102, 158].map((y, index) => <g key={y}><line x1="42" x2="570" y1={y} y2={y} stroke="#2a2e29" strokeDasharray="4 6" /><text x="35" y={y + 4} className="exercise-progress-axis" textAnchor="end">{(Math.max(...weights) - range * index / 2).toLocaleString()} lb</text></g>)}
    {points.length > 1 && <path d={line} fill="none" stroke="#f04452" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
    {points.map((point, index) => <circle key={`${entries[index].date}-${index}`} cx={point.x} cy={point.y} r="5" fill="#171915" stroke="#f04452" strokeWidth="2.5"><title>{`${dateLabel(entries[index].date)} · ${entries[index].sets} × ${entries[index].reps} · ${entries[index].weight} lb`}</title></circle>)}
    {labels.map((index) => <text key={index} x={points[index].x} y="188" className="exercise-progress-axis" textAnchor={index === 0 ? "start" : index === entries.length - 1 ? "end" : "middle"}>{dateLabel(entries[index].date)}</text>)}
  </svg>;
}

function ExerciseProgressPanel({ movements, selectedName, onSelect }: { movements: ExerciseProgressMovement[]; selectedName: string; onSelect: (name: string) => void }) {
  const selected = movements.find((movement) => movement.name === selectedName) ?? movements[0];
  const entries = selected?.entries ?? [];
  const first = entries[0];
  const latest = entries[entries.length - 1];
  const bestWeight = Math.max(...entries.map((entry) => entry.weight));

  return <section className="panel exercise-progress-panel">
    <div className="panel-heading"><div><div className="eyebrow muted">STRENGTH OVER TIME</div><h3>Exercise progress</h3></div><span className="chart-window">{movements.length} tracked</span></div>
    {movements.length ? <>
      <label className="exercise-progress-select-label">TRACKED EXERCISE<select value={selected?.name ?? ""} onChange={(event) => onSelect(event.target.value)} aria-label="Choose a tracked exercise">{movements.map((movement) => <option key={movement.name} value={movement.name}>{movement.name} · {movement.entries.length} workout{movement.entries.length === 1 ? "" : "s"}</option>)}</select></label>
      {selected && <>
        <div className="exercise-progress-summary"><div><span>FIRST LOGGED</span><strong>{first?.sets} × {first?.reps} <i>at</i> {first?.weight} lb</strong><small>{first ? dateLabel(first.date) : ""}</small></div><ArrowRight size={16} /><div><span>MOST RECENT</span><strong>{latest?.sets} × {latest?.reps} <i>at</i> {latest?.weight} lb</strong><small>{latest ? dateLabel(latest.date) : ""}</small></div><div className="exercise-progress-best"><span>BEST WEIGHT</span><strong>{bestWeight} lb</strong><small>logged</small></div></div>
        {entries.length > 1 ? <div className="exercise-progress-chart"><ExerciseProgressChart entries={entries} exerciseName={selected.name} /></div> : <div className="exercise-progress-single"><TrendingDown size={17} /><span>This lift has one completed workout logged. Your next workout will add a comparison point.</span></div>}
        <div className="exercise-progress-history"><div className="exercise-progress-history-head"><span>WORKOUT</span><span>SETS × REPS</span><span>WEIGHT</span></div>{[...entries].reverse().map((entry, index) => <div className="exercise-progress-history-row" key={`${entry.date}-${entry.workout}-${index}`}><span><strong>{dateLabel(entry.date)}</strong><small>{entry.workout}</small></span><strong>{entry.sets} × {entry.reps}</strong><strong>{entry.weight} lb</strong></div>)}</div>
      </>}
    </> : <div className="exercise-progress-empty"><Dumbbell size={22} /><strong>No exercise progress yet</strong><span>Complete a workout that includes a lift and it will appear here. Only completed, logged workouts are counted.</span></div>}
  </section>;
}

type ExerciseVideo = { id: string; title: string; channel: string; description?: string };

function MovementVideo({ exercise, lookupName, savedVideo, onSaveVideo }: { exercise: Exercise; lookupName: string; savedVideo?: ExerciseVideo; onSaveVideo: (video: ExerciseVideo) => void }) {
  const [videos, setVideos] = useState<ExerciseVideo[]>(() => exercise.videoId
    ? [{ id: exercise.videoId, title: exercise.videoTitle ?? `${exercise.name} demonstration`, channel: exercise.videoChannel ?? "YouTube" }]
    : savedVideo ? [savedVideo] : []);
  const [selectedVideoId, setSelectedVideoId] = useState(exercise.videoId ?? savedVideo?.id ?? "");
  const [savedVideoId, setSavedVideoId] = useState(savedVideo?.id ?? "");
  const [loading, setLoading] = useState(!exercise.videoId && !savedVideo);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (exercise.videoId || savedVideo) return;
    let cancelled = false;

    fetch(`/api/exercise-videos?exercise=${encodeURIComponent(lookupName)}`)
      .then(async (response) => {
        const data = await response.json() as { videos?: ExerciseVideo[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Unable to load exercise videos.");
        if (!cancelled) {
          const results = data.videos ?? [];
          setVideos(results);
          setSelectedVideoId(results[0]?.id ?? "");
          if (!results.length) setLookupError("No embeddable demo was found for this exercise.");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setLookupError(error instanceof Error ? error.message : "Unable to load exercise videos.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [exercise.name, exercise.videoId, lookupName, savedVideo]);

  const selectedVideo = videos.find((video) => video.id === selectedVideoId);
  const selectedVideoIsSaved = Boolean(selectedVideo && savedVideoId === selectedVideo.id);
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} exercise tutorial proper form`)}`;

  if (!selectedVideo) return <div className="movement-video-placeholder">
    {loading ? <><Dumbbell size={30} strokeWidth={1.3} /><span>Finding exercise demos…</span></> : <><Dumbbell size={30} strokeWidth={1.3} /><span>{lookupError || "Exercise demo unavailable"}</span><a href={searchUrl} target="_blank" rel="noreferrer">Search YouTube for this movement <ArrowUpRight size={13} /></a></>}
  </div>;

  return <div className="movement-video">
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}`}
      title={`${exercise.name} demonstration — ${selectedVideo.channel}`}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
    {!exercise.videoId && <div className={`movement-video-savebar ${selectedVideoIsSaved ? "is-saved" : ""}`}>
      <div><strong>{selectedVideoIsSaved ? "This demo is saved." : "Want to keep this demo?"}</strong><span>{selectedVideoIsSaved ? "It will open automatically next time you view this exercise." : "Save it and it will open automatically next time you view this exercise."}</span></div>
      {selectedVideoIsSaved
        ? <span className="movement-video-saved"><Check size={15} /> Saved for next time</span>
        : <button className="save-movement-video" onClick={() => { onSaveVideo(selectedVideo); setSavedVideoId(selectedVideo.id); }}><Plus size={15} /> Save this video for next time</button>}
    </div>}
    <div className="movement-video-credit">
      <span>{selectedVideo.title} · {selectedVideo.channel}</span>
      <a href={`https://www.youtube.com/watch?v=${selectedVideo.id}`} target="_blank" rel="noreferrer">Open on YouTube</a>
    </div>
    {videos.length > 1 && <div className="movement-video-alternatives" aria-label="Other exercise demos">{videos.map((video) => <button key={video.id} className={video.id === selectedVideo.id ? "selected" : ""} onClick={() => setSelectedVideoId(video.id)} title={`${video.title} — ${video.channel}`}>{video.title} · {video.channel}</button>)}</div>}
  </div>;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [equipment, setEquipment] = useState<EquipmentItem[]>(initialEquipment);
  const [logs, setLogs] = useState<Log[]>(starterLogs);
  const [scheduledSessions, setScheduledSessions] = useState<ScheduledSession[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [runStreak, setRunStreak] = useState<RunStreakData>(starterRunStreak);
  const [hydrated, setHydrated] = useState(false);
  const [bodyWeight, setBodyWeight] = useState(225);
  const [timeAvailable, setTimeAvailable] = useState(45);
  const [activeMuscle, setActiveMuscle] = useState("All exercises");
  const [activeEquipment, setActiveEquipment] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [selectedExerciseKey, setSelectedExerciseKey] = useState("");
  const [selectedExerciseBaseName, setSelectedExerciseBaseName] = useState("");
  const [exerciseEdits, setExerciseEdits] = useState<Record<string, ExerciseEdit>>({});
  const [isEditingExercise, setIsEditingExercise] = useState(false);
  const [exerciseNameDraft, setExerciseNameDraft] = useState("");
  const [exerciseTipDraft, setExerciseTipDraft] = useState("");
  const [exerciseEquipmentDraft, setExerciseEquipmentDraft] = useState<string[]>([]);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);
  const [isNewExerciseOpen, setIsNewExerciseOpen] = useState(false);
  const [newExerciseDraft, setNewExerciseDraft] = useState<NewExerciseDraft>(newExerciseDefaults);
  const [routine, setRoutine] = useState<Exercise[]>([]);
  const [generatedRoutine, setGeneratedRoutine] = useState<Exercise[]>([]);
  const [customSessions, setCustomSessions] = useState<SavedCustomSession[]>([]);
  const [expandedRoutineSets, setExpandedRoutineSets] = useState<number[]>([]);
  const [savedExerciseVideos, setSavedExerciseVideos] = useState<Record<string, ExerciseVideo>>({});
  const [customSessionName, setCustomSessionName] = useState("");
  const [customSessionExercises, setCustomSessionExercises] = useState<Exercise[]>([]);
  const [isWorkoutOpen, setWorkoutOpen] = useState(false);
  const [workoutName, setWorkoutName] = useState("Full body A");
  const [workoutMinutes, setWorkoutMinutes] = useState(45);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionRest, setSessionRest] = useState(90);
  const [elapsed, setElapsed] = useState(0);
  const [completedSets, setCompletedSets] = useState<number[]>([]);
  const [selectedProgressExercise, setSelectedProgressExercise] = useState("");
  const [runDistance, setRunDistance] = useState(0);
  const [runPace, setRunPace] = useState(0);
  const [equipmentModal, setEquipmentModal] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newEquipment, setNewEquipment] = useState({ name: "", detail: "" });
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [expandedDays, setExpandedDays] = useState(false);
  const [todayLabel, setTodayLabel] = useState("TODAY");
  // Hydrate browser-only personal data after the server-rendered shell, avoiding localStorage access during SSR.
  useEffect(() => {
    const hydrationFrame = window.requestAnimationFrame(() => {
      setTodayLabel(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase());
      const savedEquipment = migrateEquipment(getLocal(storageKeys.equipment, initialEquipment));
      setEquipment(savedEquipment);
      if (JSON.stringify(savedEquipment) !== JSON.stringify(getLocal(storageKeys.equipment, initialEquipment))) {
        localStorage.setItem(storageKeys.equipment, JSON.stringify(savedEquipment));
      }
      setLogs(getLocal(storageKeys.logs, starterLogs));
      setScheduledSessions(getLocal<ScheduledSession[]>(storageKeys.scheduledSessions, []));
      setRunStreak(getLocal(storageKeys.runStreak, { ...starterRunStreak, lastRunDate: localDateKey() }));
      const savedMeasurements = getLocal<Measurement[]>(storageKeys.measurements, []);
      setMeasurements(savedMeasurements);
      setBodyWeight(getLocal(storageKeys.weight, savedMeasurements.at(-1)?.weight ?? 225));
      setCustomSessions(getLocal<SavedCustomSession[]>(storageKeys.customSessions, []));
      fetch("/api/custom-sessions").then(async (response) => {
        if (!response.ok) return;
        const saved = await response.json() as SavedCustomSession[];
        if (Array.isArray(saved)) setCustomSessions(saved);
      }).catch(() => { /* Keep local custom-session copies if database sync is unavailable. */ });
      fetch("/api/custom-sessions").then(async (response) => {
        if (!response.ok) return;
        const saved = await response.json() as SavedCustomSession[];
        if (Array.isArray(saved)) setCustomSessions(saved);
      }).catch(() => { /* Reusable sessions still work from the local copy when the database is unavailable. */ });
      setSavedExerciseVideos(getLocal<Record<string, ExerciseVideo>>(storageKeys.exerciseVideos, {}));
      setExerciseEdits(getLocal<Record<string, ExerciseEdit>>(storageKeys.exerciseEdits, {}));
      setCustomExercises(getLocal<Exercise[]>(storageKeys.customExercises, []));
      setHydrated(true);
    });
    fetch("/api/workouts").then(async (response) => {
      if (!response.ok) return;
      const savedWorkouts = await response.json();
      if (!Array.isArray(savedWorkouts)) return;
      setLogs((localLogs) => {
        const fromDatabase: Log[] = savedWorkouts.map((workout: { name: string; type: string; date: string; completedAt: string; durationMins: number; distanceMiles?: number | null; paceMinutesPerMile?: number | null; exercises?: { name: string; sets: number; reps: number; weightLbs: number }[] }) => ({
          name: workout.name, type: workout.type === "running" ? "Run" : "Strength", date: workout.date ?? localDateKey(new Date(workout.completedAt)), duration: workout.durationMins, volume: 0,
          distance: workout.distanceMiles ?? undefined, pace: workout.paceMinutesPerMile ?? undefined,
          exercises: workout.exercises?.map((exercise) => ({ name: exercise.name, sets: exercise.sets, reps: String(exercise.reps), weight: exercise.weightLbs })),
        }));
        const savedLocalLogs = getLocal<Log[]>(storageKeys.logs, localLogs);
        const savedByKey = new Map(savedLocalLogs.map((log) => [`${log.name}|${log.date}|${log.type}`, log]));
        const merged = [...savedLocalLogs];
        for (const databaseLog of fromDatabase) {
          const key = `${databaseLog.name}|${databaseLog.date}|${databaseLog.type}`;
          const localLog = savedByKey.get(key);
          if (localLog) {
            if (!localLog.exercises?.length && databaseLog.exercises?.length) {
              const index = merged.findIndex((log) => `${log.name}|${log.date}|${log.type}` === key);
              if (index >= 0) merged[index] = { ...localLog, exercises: databaseLog.exercises };
            }
          } else merged.push(databaseLog);
        }
        return merged;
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
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.scheduledSessions, JSON.stringify(scheduledSessions)); }, [scheduledSessions, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.runStreak, JSON.stringify(runStreak)); }, [runStreak, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.weight, JSON.stringify(bodyWeight)); }, [bodyWeight, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.measurements, JSON.stringify(measurements)); }, [measurements, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.customSessions, JSON.stringify(customSessions)); }, [customSessions, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.exerciseVideos, JSON.stringify(savedExerciseVideos)); }, [savedExerciseVideos, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.exerciseEdits, JSON.stringify(exerciseEdits)); }, [exerciseEdits, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem(storageKeys.customExercises, JSON.stringify(customExercises)); }, [customExercises, hydrated]);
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

  const muscleGroups = ["All exercises", "Abs & Core", "Back", "Biceps", "Chest", "Forearms & Grip", "Glutes", "Shoulders", "Triceps", "Upper Leg", "Lower Leg", "Cardio & Conditioning"];
  const libraryExercises = useMemo(() => [...exercises, ...customExercises].map((base) => {
    const edit = exerciseEdits[exerciseKey(base)];
    return {
      base,
      exercise: {
        ...base,
        name: edit?.name ?? base.name,
        tip: edit?.tip ?? base.tip,
        equipment: edit?.equipmentOptions?.join(" + ") ?? edit?.equipment ?? base.equipment,
      },
      equipmentOptions: edit?.equipmentOptions ?? getExerciseEquipmentOptions(base),
    };
  }), [exerciseEdits, customExercises]);
  const filteredExercises = useMemo(() => libraryExercises.filter(({ exercise, base }) =>
    (activeMuscle === "All exercises" || exercise.group === activeMuscle) &&
    (!activeEquipment.length || activeEquipment.some((item) => {
      const equipmentOptions = exerciseEdits[exerciseKey(base)]?.equipmentOptions ?? getExerciseEquipmentOptions(base);
      return equipmentOptions.includes(item) || equipmentMatchesOption(exercise.equipment, item);
    })) &&
    `${exercise.name} ${exercise.muscle} ${exercise.equipment}`.toLowerCase().includes(query.toLowerCase())), [libraryExercises, exerciseEdits, activeMuscle, activeEquipment, query]);
  const latestLogs = useMemo(() => [...logs].sort((a, b) => b.date.localeCompare(a.date)), [logs]);
  const exerciseProgress = useMemo<ExerciseProgressMovement[]>(() => {
    const byExercise = new Map<string, ExerciseProgressEntry[]>();
    for (const log of logs) {
      if (log.type !== "Strength") continue;
      for (const exercise of log.exercises ?? []) {
        const entries = byExercise.get(exercise.name) ?? [];
        entries.push({ date: log.date, workout: log.name, sets: exercise.sets, reps: exercise.reps, weight: exercise.weight });
        byExercise.set(exercise.name, entries);
      }
    }
    return [...byExercise.entries()]
      .map(([name, entries]) => ({ name, entries: entries.sort((a, b) => a.date.localeCompare(b.date) || a.workout.localeCompare(b.workout)) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [logs]);
  const strengthSessions = logs.filter((log) => log.type === "Strength").length;
  const durationTotal = logs.reduce((sum, log) => sum + log.duration, 0);

  function createRoutine() {
    const names = timeAvailable <= 30 ? ["Barbell back squat", "Barbell bent-over row", "Dead bug"] : timeAvailable <= 45 ? routineA : [...routineA, ...routineB.slice(0, 2)];
    const nextRoutine = groupExercisesBySharedImplement(names.map((name) => exercises.find((exercise) => exercise.name === name)!).filter(Boolean));
    setGeneratedRoutine(nextRoutine);
    const name = `Full body ${timeAvailable <= 30 ? "express" : "strength"}`;
    setWorkoutName(name);
    setRoutine(nextRoutine);
  }
  function openWorkout(list: Exercise[], name: string) {
    const source = list.length ? list : exercises.slice(0, 4);
    const nextRoutine = groupExercisesBySharedImplement(source.map((exercise) => ({ ...exercise, setDetails: getExerciseSetDetails(exercise) })));
    setRoutine(nextRoutine);
    setWorkoutName(name);
    const isCardio = list.some((exercise) => exercise.kind === "run") || /run|cardio|walk|treadmill|jog|sprint/i.test(name);
    setWorkoutMinutes(isCardio ? 25 : timeAvailable);
    setTimerSeconds(0);
    setTimerRunning(false);
    setElapsed(0);
    setSessionRest(nextRoutine[0]?.rest || 90);
    setCompletedSets(nextRoutine.map(() => 0));
    setExpandedRoutineSets([]);
    setRunDistance(0);
    setRunPace(0);
    setWorkoutOpen(true);
  }
  function updateRoutineExercise(index: number, updates: Partial<Exercise>) {
    setRoutine((current) => current.map((exercise, i) => {
      if (i !== index) return exercise;
      const updated = { ...exercise, ...updates };
      if (updates.sets !== undefined) {
        const previous = getExerciseSetDetails(exercise);
        updated.setDetails = Array.from({ length: Math.max(1, Math.min(30, updated.sets)) }, (_, setIndex) => previous[setIndex] ?? { reps: String(exercise.reps), weight: exercise.weight ?? 0 });
      }
      return updated;
    }));
  }
  function addCustomExercise(exercise: Exercise) {
    if (customSessionExercises.some((item) => item.name === exercise.name && item.group === exercise.group && item.equipment === exercise.equipment)) return;
    const added = { ...exercise, sets: 3, reps: "8–12", weight: 0, rest: 90 };
    added.setDetails = getExerciseSetDetails(added);
    setCustomSessionExercises((current) => [...current, added]);
  }
  function updateCustomExercise(index: number, updates: Partial<Exercise>) {
    setCustomSessionExercises((current) => current.map((exercise, itemIndex) => {
      if (itemIndex !== index) return exercise;
      const updated = { ...exercise, ...updates };
      if (updates.sets !== undefined) {
        const previous = getExerciseSetDetails(exercise);
        updated.setDetails = Array.from({ length: Math.max(1, Math.min(30, updated.sets)) }, (_, setIndex) => previous[setIndex] ?? { reps: String(exercise.reps), weight: exercise.weight ?? 0 });
      }
      return updated;
    }));
  }
  function updateCustomExerciseSet(index: number, setIndex: number, updates: Partial<SessionSetDetail>) {
    setCustomSessionExercises((current) => current.map((exercise, itemIndex) => itemIndex === index ? updateExerciseSetDetails(exercise, setIndex, updates) : exercise));
  }
  async function saveCustomSession() {
    const name = customSessionName.trim();
    if (!name || customSessionExercises.length === 0) return;
    const localSession: SavedCustomSession = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      exercises: customSessionExercises.map((exercise) => ({ ...exercise, setDetails: getExerciseSetDetails(exercise).map((set) => ({ ...set })) })),
    };
    setCustomSessions((current) => [...current, localSession]);
    setCustomSessionName("");
    setCustomSessionExercises([]);
    try {
      const response = await fetch("/api/custom-sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(localSession) });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        setNotice(`Saved on this device. ${result?.error ?? "Database sync is unavailable."}`);
        return;
      }
      const databaseSession = await response.json() as SavedCustomSession;
      setCustomSessions((current) => current.map((session) => session.id === localSession.id ? databaseSession : session));
      setNotice(`“${name}” saved to your database.`);
    } catch {
      setNotice(`“${name}” saved on this device. Database sync is unavailable.`);
    }
  }
  function loadCustomSession(session: SavedCustomSession) {
    openWorkout(session.exercises.map((exercise) => ({ ...exercise, setDetails: getExerciseSetDetails(exercise).map((set) => ({ ...set })) })), session.name);
  }
  function startCustomSession() {
    if (customSessionExercises.length === 0) return;
    openWorkout(customSessionExercises.map((exercise) => ({ ...exercise, setDetails: getExerciseSetDetails(exercise).map((set) => ({ ...set })) })), customSessionName.trim() || "Custom session");
  }
  async function deleteCustomSession(id: string) {
    const previous = customSessions;
    setCustomSessions((current) => current.filter((session) => session.id !== id));
    if (id.startsWith("local-")) return;
    try {
      const response = await fetch(`/api/custom-sessions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete session.");
    } catch {
      setCustomSessions(previous);
      setNotice("Could not delete this custom session from the database.");
    }
  }
  async function finishWorkout() {
    const trackedExercises: TrackedExercise[] = routine.filter((item) => item.kind !== "run").map((item) => ({
      name: item.name,
      sets: item.sets,
      reps: String(item.reps),
      weight: item.weight ?? 0,
      equipment: item.equipment,
      setDetails: getExerciseSetDetails(item).map((set) => ({ reps: set.reps, weight: set.weight })),
    }));
    const sessionType = trackedExercises.length ? "Strength" : "Run";
    const workoutVolume = routine.reduce((sum, item) => sum + getExerciseSetDetails(item).reduce((setSum, set) => setSum + set.weight * (Number.parseInt(set.reps, 10) || 10), 0), 0);
    const nextLog: Log = { name: workoutName, type: sessionType, date: localDateKey(), duration: Math.max(1, Math.ceil(elapsed / 60) || workoutMinutes), volume: workoutVolume, ...(trackedExercises.length ? { exercises: trackedExercises } : {}), ...(sessionType === "Run" ? { distance: runDistance || undefined, pace: runPace || undefined } : {}) };
    setLogs((current) => [nextLog, ...current]);
    if (sessionType === "Run") setRunStreak((current) => updateRunStreak(current, runDistance, nextLog.date));
    setWorkoutOpen(false);
    setTimerRunning(false);
    setNotice("Workout saved. Nice work showing up.");
    try {
      const response = await fetch("/api/workouts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: nextLog.name, type: sessionType === "Run" ? "running" : "strength", date: nextLog.date, durationMins: nextLog.duration, distanceMiles: runDistance || undefined, paceMinutesPerMile: runPace || undefined, exercises: routine.filter((item) => item.kind !== "run").map((item) => ({ name: item.name, sets: item.sets, reps: item.reps, weightLbs: item.weight ?? 0, restSeconds: item.rest, setDetails: getExerciseSetDetails(item).map((set) => ({ reps: set.reps, weightLbs: set.weight })) })) }) });
      if (!response.ok) setNotice("Workout saved on this device. Connect PostgreSQL to sync between devices.");
    } catch { /* Local storage keeps the log available when the database is not configured. */ }
  }  function saveEquipment() {
    if (!newEquipment.name.trim()) return;
    setEquipment((current) => [...current, { name: newEquipment.name.trim(), detail: newEquipment.detail.trim() || "Custom equipment", icon: "custom", custom: true }]);
    setNewEquipment({ name: "", detail: "" }); setNotice("Equipment added to your home setup.");
  }

  function scheduleSession(session: ScheduledSession) {
    setScheduledSessions((current) => [...current, session].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)));
    setNotice(`“${session.title}” scheduled for ${dateLabel(session.date)}.`);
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

  function toggleNewExerciseOption(field: "bodyParts" | "equipment", option: string) {
    setNewExerciseDraft((current) => ({
      ...current,
      [field]: current[field].includes(option)
        ? current[field].filter((item) => item !== option)
        : [...current[field], option],
    }));
  }

  function saveNewExercise() {
    const name = newExerciseDraft.name.trim();
    if (!name || !newExerciseDraft.bodyParts.length || !newExerciseDraft.equipment.length) return;
    const sets = Math.max(1, Math.min(20, Number.parseInt(newExerciseDraft.sets, 10) || 3));
    const rest = Math.max(0, Math.min(600, Number.parseInt(newExerciseDraft.rest, 10) || 0));
    const reps = newExerciseDraft.reps.trim() || "8–12";
    const newEntries = newExerciseDraft.bodyParts.map((group) => ({
      name,
      group,
      muscle: newExerciseDraft.muscle.trim() || group,
      equipment: newExerciseDraft.equipment.join(" + "),
      sets,
      reps,
      rest,
      tip: newExerciseDraft.tip.trim(),
    } satisfies Exercise));
    setCustomExercises((current) => [
      ...current.filter((exercise) => !newEntries.some((entry) => exerciseKey(entry) === exerciseKey(exercise))),
      ...newEntries,
    ]);
    setNewExerciseDraft(newExerciseDefaults);
    setIsNewExerciseOpen(false);
    setNotice(`“${name}” added to your exercise library.`);
  }

  function openExerciseDetails(baseExercise: Exercise) {
    const key = exerciseKey(baseExercise);
    const edit = exerciseEdits[key];
    const exercise = { ...baseExercise, ...edit, equipment: edit?.equipmentOptions?.join(" + ") ?? edit?.equipment ?? baseExercise.equipment };
    setSelectedExercise(exercise);
    setSelectedExerciseKey(key);
    setSelectedExerciseBaseName(baseExercise.name);
    setExerciseNameDraft(exercise.name);
    setExerciseTipDraft(exercise.tip);
    setExerciseEquipmentDraft(exerciseEdits[key]?.equipmentOptions ?? getExerciseEquipmentOptions(baseExercise));
    setIsEditingExercise(false);
  }

  function saveExerciseEdit() {
    if (!selectedExercise || !selectedExerciseKey) return;
    const name = exerciseNameDraft.trim();
    if (!name) return;
    const equipmentOptions = libraryEquipmentOptions.filter((option) => exerciseEquipmentDraft.includes(option));
    if (!equipmentOptions.length) return;
    const updated = { ...selectedExercise, name, tip: exerciseTipDraft.trim(), equipment: equipmentOptions.join(" + ") };
    setExerciseEdits((current) => ({ ...current, [selectedExerciseKey]: { ...current[selectedExerciseKey], name, tip: updated.tip, equipmentOptions } }));
    setSelectedExercise(updated);
    setIsEditingExercise(false);
    setNotice("Exercise details saved on this device.");
  }

  function cancelExerciseEdit() {
    if (!selectedExercise) return;
    setExerciseNameDraft(selectedExercise.name);
    setExerciseTipDraft(selectedExercise.tip);
    setExerciseEquipmentDraft(selectedExerciseKey ? exerciseEdits[selectedExerciseKey]?.equipmentOptions ?? getExerciseEquipmentOptions(selectedExercise) : getExerciseEquipmentOptions(selectedExercise));
    setIsEditingExercise(false);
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
    { label: "Overview", icon: House }, { label: "Workouts", icon: Activity }, { label: "Library", icon: Dumbbell }, { label: "Progress", icon: BarChart3 }, { label: "Calendar", icon: CalendarDays },
  ];

    return <main className="app-shell">
    <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
      <a className="brand" href="#top" onClick={() => setTab("Overview")}><DumbbellMark size={36} /><span>FORMARIC<span className="brand-period">.</span><small>YOUR TRAINING SPACE</small></span></a>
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
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu-btn icon-button" aria-label="Open menu" onClick={() => setMobileMenu((value) => !value)}><Menu size={20} /></button><span className="breadcrumb">TRAINING <ChevronRight size={13} /> <strong>{tab.toUpperCase()}</strong></span></div><div className="topbar-actions"><span className="date-display">{todayLabel}</span><button className="avatar top-avatar" aria-label="Open settings" title="Settings" onClick={() => setSettingsOpen(true)}>A</button></div></header>

      <div className="page-content">
        {tab === "Overview" && <>
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" /> YOUR PERSONAL TRAINING SPACE</div><h1>Show up. <span>Get stronger.</span></h1><p className="page-subtitle">Your starting point: 6′2″ · 225 lb. Your plan, your pace—a little progress goes a long way.</p></div><button className="button button-primary start-top" onClick={() => openWorkout(groupExercisesBySharedImplement(exercises.filter((exercise) => routineA.slice(0, 4).includes(exercise.name))), "Full body A")}><Play size={15} fill="currentColor" /> Start workout</button></section>
          <section className="hero-card"><div className="hero-content"><span className="hero-tag"><Sparkles size={13} /> TODAY’S RECOMMENDATION</span><h2>Full body.<br /><span>No wasted setup.</span></h2><p>A balanced strength session built for your home gym—with your shared PowerBlock weights in mind.</p><div className="hero-meta"><span><Clock3 size={14} /> {timeAvailable} min</span><span><Dumbbell size={14} /> 5 exercises</span><span><Flame size={14} /> Full body</span></div><button className="button button-primary hero-button" onClick={() => openWorkout(groupExercisesBySharedImplement(exercises.filter((exercise) => routineA.includes(exercise.name))), "Full body A")}>Let’s get into it <ArrowRight size={16} /></button></div><div className="hero-visual"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-star star-one">✳</div><div className="hero-star star-two">✳</div><div className="hero-dumbbell"><span className="plate plate-l" /><span className="handle" /><span className="plate plate-r" /></div><div className="hero-visual-label">SESSION 01 <span>—</span> FULL BODY</div></div><div className="hero-card-index">01 <span>/ 03</span></div></section>

          <section className="stats-grid"><article className="stat-card"><div className="stat-top"><span className="stat-label">CURRENT WEIGHT</span><span className="stat-icon accent-icon"><Weight size={17} /></span></div><div className="stat-value">{bodyWeight}<span> lbs</span></div><div className="stat-foot">{weightChange === null ? <span className="trend-neutral">Not logged yet</span> : <><span className={weightChange <= 0 ? "trend-good" : "trend-neutral"}>{weightChange <= 0 ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />} {weightChange > 0 ? "+" : ""}{weightChange} lbs</span><span>since first weigh-in</span></>}<button className="mini-edit" aria-label="Decrease weight" onClick={() => updateWeight(-1)}><Minus size={12} /></button><button className="mini-edit" aria-label="Increase weight" onClick={() => updateWeight(1)}><Plus size={12} /></button></div></article><article className="stat-card"><div className="stat-top"><span className="stat-label">SESSIONS THIS MONTH</span><span className="stat-icon blue-icon"><Activity size={17} /></span></div><div className="stat-value">{monthSessions}<span> <small>sessions</small></span></div><div className="stat-foot"><span className="trend-neutral">{monthSessions ? "Showing up counts" : "Ready when you are"}</span><span>logged this month</span></div></article><article className="stat-card"><div className="stat-top"><span className="stat-label">TIME WELL SPENT</span><span className="stat-icon amber-icon"><Timer size={17} /></span></div><div className="stat-value">{Math.floor(durationTotal / 60)}<span>h </span>{durationTotal % 60}<span>m</span></div><div className="stat-foot"><span className="trend-neutral">Training is a win</span><span>time logged</span></div></article><article className="stat-card stat-focus"><div className="stat-top"><span className="stat-label">YOUR LONG GAME</span><span className="stat-icon red-icon"><HeartPulse size={17} /></span></div><div className="stat-value text-value">Health<span> first.</span></div><div className="stat-foot"><span className="trend-neutral">Keep showing up</span><span>one session at a time</span></div></article></section>

          <div className="dashboard-grid"><section className="panel progress-panel"><div className="panel-heading"><div><div className="eyebrow muted">THE BIG PICTURE</div><h3>Your progress, over time</h3></div><button className="select-chip" onClick={() => setTab("Progress")}>Your trend <ChevronDown size={13} /></button></div><div className="chart-summary"><span className="chart-number">{lastMeasurement ? lastMeasurement.weight.toFixed(1) : "—"} <small>lbs</small></span><span className="chart-change">{weightChange === null ? <small>Log your first weigh-in in Progress</small> : <><ArrowDownRight size={14} /> {weightChange > 0 ? "+" : ""}{weightChange.toFixed(1)} lbs <small>since first weigh-in</small></>}</span></div><div className="dashboard-chart"><ProgressChart compact measurements={measurements} /></div><div className="chart-legend"><span><i /> Body weight</span><span className="chart-disclaimer">Your logged weigh-ins · private on this device</span></div></section>
          <section className="panel week-panel"><div className="panel-heading"><div><div className="eyebrow muted">A ROUTINE THAT ADDS UP</div><h3>This week</h3></div><button className="text-link" onClick={() => setExpandedDays((value) => !value)}>{expandedDays ? "Less" : "See plan"} <ArrowRight size={14} /></button></div><div className="week-summary"><div className="week-ring"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" /><circle className="week-ring-progress" cx="24" cy="24" r="19" style={{ strokeDasharray: `${Math.min(119, (weekSessions.length / 4) * 119)} 119` }} /></svg><span>{weekSessions.length}<span>/4</span></span></div><div><strong>{weekSessions.length ? `${weekSessions.length} session${weekSessions.length === 1 ? "" : "s"} this week.` : "A fresh week awaits."}</strong><span>{weekSessions.length >= 4 ? "A solid rhythm. Rest is part of it." : "There’s no rush—start when you’re ready."}</span></div></div><div className="week-days">{Array.from({ length: 7 }, (_, i) => { const today = new Date(); const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7)); const date = new Date(monday); date.setDate(monday.getDate() + i); const key = localDateKey(date); const done = logs.some((log) => log.date === key); return <div key={key} className={`day-col ${key === localDateKey() ? "day-current" : ""}`}><span>{new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(date)}</span><i className={done ? "day-done" : ""}>{done ? <Check size={12} /> : ""}</i></div>; })}</div>{expandedDays && <div className="week-plan-expanded"><span><b>STRENGTH</b> Full body A or B · 2–3 days/week</span><span><b>CARDIO</b> Easy treadmill walk or jog · 1–2 days/week</span></div>}<button className="week-cta" onClick={() => openWorkout(groupExercisesBySharedImplement(exercises.filter((exercise) => routineB.includes(exercise.name))), "Full body B")}>Start your next session <ArrowRight size={14} /></button></section></div>

          <section className="bottom-grid"><div className="panel recent-panel"><div className="panel-heading"><div><div className="eyebrow muted">THE WORK YOU’VE PUT IN</div><h3>Recent sessions</h3></div><button className="text-link" onClick={() => setTab("Workouts")}>All workouts <ArrowRight size={14} /></button></div>{latestLogs.length ? latestLogs.slice(0, 3).map((log, index) => <div className="recent-row" key={`${log.name}-${index}`}><span className={`recent-icon ${log.type === "Run" ? "run-color" : "lift-color"}`}>{log.type === "Run" ? <Waves size={17} /> : <Dumbbell size={17} />}</span><div className="recent-name"><strong>{log.name}</strong><span>{dateLabel(log.date)} · {log.type}</span></div><div className="recent-duration">{log.duration} <span>min</span></div><ChevronRight size={15} className="recent-arrow" /></div>) : <div className="recent-empty">Your first session will show up here. No rush.</div>}</div><div className="tip-card"><div className="tip-top"><span className="tip-icon"><HeartPulse size={17} /></span><span className="eyebrow">A GENTLE REMINDER</span></div><h3>Consistency beats intensity.</h3><p>Start at a pace you can recover from. Strength, regular movement, and habits you can keep are a great foundation for long-term health.</p><div className="tip-footer"><ShieldCheck size={15} /><span>Move in a way that feels good for you.</span></div></div></section>
        </>}

        {tab === "Workouts" && <><PageHeading eyebrow="MADE FOR YOUR HOME GYM" title="Your training plan." subtitle="Thoughtful sessions, matched to your equipment, schedule, and energy." /><section className="workout-builder panel"><div className="builder-heading"><div className="builder-icon"><Sparkles size={19} /></div><div><span className="eyebrow muted">QUICK SESSION BUILDER</span><h3>How much time have you got?</h3></div></div><div className="time-options">{[20, 30, 45, 60].map((mins) => <button key={mins} onClick={() => { setTimeAvailable(mins); setGeneratedRoutine([]); }} className={timeAvailable === mins ? "selected" : ""}>{mins}<span> min</span></button>)}</div><div className="setup-note"><span className="live-dot" /> PowerBlock barbell, dumbbells, and curl bar share one weight set. We group exercises by implement, and every load adjusts in 2.5 lb increments.</div><button className="button button-primary build-button" onClick={createRoutine}><Sparkles size={15} /> Build my session <ArrowRight size={15} /></button></section><CustomSessionBuilder sessions={customSessions} libraryExercises={libraryExercises} name={customSessionName} setName={setCustomSessionName} selectedExercises={customSessionExercises} updateExercise={updateCustomExercise} removeExercise={(index) => setCustomSessionExercises((current) => current.filter((_, itemIndex) => itemIndex !== index))} addExercise={addCustomExercise} onSave={saveCustomSession} onStart={startCustomSession} onLoad={loadCustomSession} onDelete={(id) => setCustomSessions((current) => current.filter((session) => session.id !== id))} />{generatedRoutine.length > 0 && <section className="panel generated-panel"><div className="panel-heading"><div><div className="eyebrow muted">YOUR SESSION · {timeAvailable} MINUTES</div><h3>{workoutName}</h3></div><button className="button button-primary" onClick={() => openWorkout(generatedRoutine, workoutName)}><Play size={14} fill="currentColor" /> Start session</button></div><div className="generated-exercises">{generatedRoutine.map((exercise, index) => <div key={exercise.name}><span className="generated-index">{String(index + 1).padStart(2, "0")}</span><strong>{exercise.name}</strong><span>{exercise.equipment}</span><span>{exercise.sets} × {exercise.reps}</span></div>)}</div></section>}<div className="routine-section-heading"><div><div className="eyebrow muted">YOUR 4-WEEK FOUNDATION</div><h2>A plan you can stick with.</h2><p>Alternate strength and low-impact cardio. Rest or walk on off days—recovery counts.</p></div><span className="plan-badge"><ShieldCheck size={14} /> Beginner-friendly</span></div><div className="routine-grid"><RoutineCard number="01" title="Full body A" desc="A thoughtful, balanced strength session." duration="~35–45 min" exercisesList={routineA} onStart={() => openWorkout(groupExercisesBySharedImplement(exercises.filter((exercise) => routineA.includes(exercise.name))), "Full body A")} /><RoutineCard number="02" title="Full body B" desc="Different angles, same steady progress." duration="~35–45 min" exercisesList={routineB} onStart={() => openWorkout(groupExercisesBySharedImplement(exercises.filter((exercise) => routineB.includes(exercise.name))), "Full body B")} /><RoutineCard number="03" title="Recovery & cardio" desc="Gentle movement counts, too." duration="~20–30 min" exercisesList={["Treadmill easy run", "Dead bug", "Plank"]} onStart={() => openWorkout(exercises.filter((exercise) => exercise.kind === "run" || ["Dead bug", "Plank"].includes(exercise.name)), "Recovery & cardio")} /></div><section className="panel workout-tip"><ShieldCheck size={15} /><span>Start light and add weight only when the movement feels comfortable and controlled.</span></section></>}

        {tab === "Library" && <><PageHeading eyebrow="MOVE WELL, GET STRONGER" title="The movement library." subtitle="Simple, practical exercise guides for the equipment you actually own." /><div className="library-toolbar"><label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exercises, muscles, equipment…" /><kbd>⌘ K</kbd></label><span className="result-count">{filteredExercises.length} movements</span><button className="button button-primary library-add-exercise" onClick={() => setIsNewExerciseOpen(true)}><Plus size={14} /> New exercise</button></div><div className="library-filters"><div className="library-filter-group"><span className="library-filter-label">BODY PART</span><div className="filter-chips">{muscleGroups.map((group) => <button key={group} className={activeMuscle === group ? "selected" : ""} onClick={() => setActiveMuscle(group)}>{group}</button>)}</div></div><div className="library-filter-group"><div className="library-filter-heading"><span className="library-filter-label">EQUIPMENT <span>· SELECT ANY</span></span>{activeEquipment.length > 0 && <button className="clear-equipment-filters" onClick={() => setActiveEquipment([])}>Clear ({activeEquipment.length})</button>}</div><div className="filter-chips equipment-filter-chips">{libraryEquipmentOptions.map((item) => <button key={item} aria-pressed={activeEquipment.includes(item)} className={activeEquipment.includes(item) ? "selected" : ""} onClick={() => setActiveEquipment((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item])}>{item}</button>)}</div></div></div><div className="exercise-grid">{filteredExercises.map(({ exercise, base, equipmentOptions }, index) => {
        const hasEmbeddedVideo = Boolean(base.videoId || savedExerciseVideos[base.name]?.id);
        return <button className="exercise-card" key={exerciseKey(base) + "-" + index} onClick={() => openExerciseDetails(base)}><div className={"exercise-card-info art-" + categoryAssetKey(exercise.group)}><div className="exercise-card-heading"><strong className="exercise-card-title">{exercise.name}</strong><span className={"art-play " + (hasEmbeddedVideo ? "has-embedded-video" : "needs-video")} aria-label={hasEmbeddedVideo ? "Exercise video available" : "Exercise video not saved yet"}><Play size={13} fill="currentColor" /></span></div><div className="exercise-card-section"><span className="exercise-body-part-icon"><LibraryCategoryIcon category="body_parts" name={exercise.group} size={48} showAsset /><span className="body-part-name">{exercise.group}</span></span></div><div className="exercise-card-section equipment-card-section"><span className="exercise-equipment-list">{equipmentOptions.map((option) => <span className="exercise-equipment-item" key={option}><LibraryCategoryIcon category="equipment" name={option} size={12} /><span>{option}</span></span>)}</span></div><span className="exercise-card-meta">{exercise.muscle} <i /> {exercise.sets} {exercise.kind === "run" ? "block" : "sets"} · {exercise.reps}</span></div><ArrowUpRight size={16} className="exercise-open" /></button>;
      })}</div>{filteredExercises.length === 0 && <div className="empty-state"><Search size={24} /><strong>No exercises found.</strong><span>Try a different muscle, lift, or piece of equipment.</span></div>}</>}

        {tab === "Progress" && <><PageHeading eyebrow="THE LONG VIEW" title="Progress takes practice." subtitle="Track the trends. Celebrate the habits. Your health is more than a number on a scale." /><section className="progress-top-stats"><article className="panel weight-edit-card"><span className="eyebrow muted">CURRENT BODY WEIGHT</span><div className="weight-display">{bodyWeight}<span> lbs</span></div><div className="weight-adjust"><button onClick={() => updateWeight(-0.5)} aria-label="Decrease weight by half a pound">−</button><span>{measurements.some((item) => item.date === localDateKey()) ? "Update today’s weigh-in" : "Adjust, then log today"}</span><button onClick={() => updateWeight(0.5)} aria-label="Increase weight by half a pound">+</button><button className="weight-save" onClick={logBodyWeight}><Check size={14} /> Log</button></div><div className="progress-note"><CircleHelp size={14} /> Weigh-ins save privately on this device. No pressure to weigh in daily.</div></article><StreakTracker logs={logs} runStreak={runStreak} exerciseEdits={exerciseEdits} /><article className="panel progress-insight sessions-insight"><span className="insight-icon blue-icon"><Activity size={20} /></span><span className="eyebrow muted">TRAINING ADDS UP</span><strong>{logs.length} session{logs.length === 1 ? "" : "s"} logged</strong><p>That’s {durationTotal} minutes spent showing up for yourself.</p><span className="illustrative-pill">{strengthSessions} strength · {logs.filter((log) => log.type === "Run").length} cardio</span></article></section><section className="panel full-chart-panel"><div className="panel-heading"><div><div className="eyebrow muted">BODY WEIGHT · LBS</div><h3>Your weigh-ins, over time</h3></div><span className="chart-window">{measurements.length} logged</span></div><div className="full-chart-summary"><span>{firstMeasurement ? `${firstMeasurement.weight.toFixed(1)} lb` : "—"} <small>first weigh-in</small></span><ArrowRight size={15} /><span>{lastMeasurement ? `${lastMeasurement.weight.toFixed(1)} lb` : "—"} <small>most recent</small></span></div><div className="full-chart"><ProgressChart measurements={measurements} /></div><div className="chart-legend"><span><i /> Your logged body weight</span><span className="chart-disclaimer">Personal weigh-ins stored locally on this device</span></div></section><ExerciseProgressPanel movements={exerciseProgress} selectedName={selectedProgressExercise} onSelect={setSelectedProgressExercise} /><section className="panel progress-note-card"><ShieldCheck size={18} /><div><strong>Health is the goal—not a perfect graph.</strong><span>For long-term blood-pressure and health goals, pair gradual activity with guidance from your healthcare professional. This app does not track or diagnose blood pressure.</span></div></section></>}

        {tab === "Calendar" && <CalendarView logs={logs} scheduledSessions={scheduledSessions} onSchedule={scheduleSession} onDeleteScheduled={(id) => setScheduledSessions((current) => current.filter((session) => session.id !== id))} />}
      </div>
      <footer className="app-footer"><span><DumbbellMark size={19} /> FORMARIC<span className="footer-period">.</span></span><span>Built for your long game.</span><button onClick={() => setNotice("For medical advice, consult your healthcare professional.")}>Training is personal. Listen to your body.</button></footer>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{navItems.map(({ label, icon: Icon }) => <button key={label} onClick={() => setTab(label)} className={tab === label ? "active" : ""}><Icon size={19} /><span>{label === "Overview" ? "Home" : label === "Workouts" ? "Train" : label}</span></button>)}</nav>
    </section>

    {settingsOpen && <div className="modal-backdrop settings-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSettingsOpen(false); }}><section className="settings-modal" role="dialog" aria-modal="true" aria-label="Settings"><header className="modal-header"><div><span className="eyebrow muted">PREFERENCES & EQUIPMENT</span><h2>Settings</h2></div><button className="icon-button" aria-label="Close settings" onClick={() => setSettingsOpen(false)}><X size={20} /></button></header><div className="settings-content"><PageHeading eyebrow="YOUR HOME GYM, YOUR RULES" title="Your equipment." subtitle="Routines are built around what you have—and how you like to train." /><section className="equipment-summary panel"><div className="equipment-summary-icon"><Dumbbell size={19} /></div><div><strong>Your personal training setup</strong><span>{equipment.length} pieces of gear · one shared PowerBlock weight set · 2.5 lb increments on all three implements</span></div><span className="setup-ready"><i /> Ready</span></section><div className="equipment-heading"><div><div className="eyebrow muted">WHAT YOU TRAIN WITH</div><h2>Home gym inventory</h2></div><button className="button button-outline" onClick={() => setEquipmentModal(true)}><Plus size={15} /> Add equipment</button></div><div className="equipment-grid">{equipment.map((item, index) => <EquipmentCard key={`${item.name}-${index}`} item={item} onRemove={() => { setEquipment((current) => current.filter((_, i) => i !== index)); setNotice("Custom equipment removed."); }} />)}</div><section className="panel shared-plates-card"><span className="plates-icon"><Settings2 size={19} /></span><div><div className="eyebrow muted">SMART SESSION DESIGN</div><h3>One shared PowerBlock weight set.</h3><p>Your PowerBlock barbell, dumbbells, and curl bar all use the same weights, so only one implement can be loaded at a time. Every implement adjusts in 2.5 lb increments. Workout plans group exercises by implement to reduce swaps.</p></div><span className="smart-badge"><Sparkles size={13} /> ACCOUNTED FOR</span></section></div></section></div>}

    {notice && <div className="toast"><span><Check size={15} /></span>{notice}<button aria-label="Dismiss" onClick={() => setNotice("")}><X size={15} /></button></div>}

    {isWorkoutOpen && <div className="modal-backdrop" role="presentation"><section className="workout-modal" role="dialog" aria-modal="true" aria-label="Active workout"><header className="modal-header"><div><span className="eyebrow muted">YOUR SESSION · {workoutMinutes} MIN TARGET</span><h2>{workoutName}</h2></div><button className="icon-button" aria-label="Close workout" onClick={() => { setWorkoutOpen(false); setTimerRunning(false); }}><X size={20} /></button></header>{/run|cardio|walk|treadmill|jog|sprint/i.test(workoutName) && <div className="run-logger"><label><span>DISTANCE · MILES</span><input type="number" min="0" step="0.1" placeholder="e.g. 2.5" value={runDistance || ""} onChange={(event) => setRunDistance(Math.max(0, Number(event.target.value) || 0))} /></label><label><span>PACE · MIN/MI</span><input type="number" min="0" step="0.1" placeholder="optional" value={runPace || ""} onChange={(event) => setRunPace(Math.max(0, Number(event.target.value) || 0))} /></label><span>Easy, conversational effort is a great place to start.</span></div>}<div className="active-timer"><div className="timer-readout"><span className="eyebrow muted">REST TIMER</span><strong className={timerSeconds === 0 ? "timer-ready" : ""}>{formatTime(timerSeconds)}</strong><span>{timerSeconds === 0 ? "READY WHEN YOU ARE" : "TAKE YOUR TIME. BREATHE."}</span></div><div className="timer-controls"><button className="timer-adjust" onClick={() => setTimerSeconds((value) => value + 15)}>+15s</button><button className="timer-start" onClick={() => { if (timerSeconds === 0) setTimerSeconds(sessionRest); setTimerRunning((value) => !value); }}>{timerRunning ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}{timerRunning ? "Pause" : timerSeconds ? "Resume" : "Start rest"}</button><button className="timer-reset" aria-label="Reset timer" onClick={() => { setTimerSeconds(0); setTimerRunning(false); }}><RotateCcw size={16} /></button></div><div className="rest-presets">REST BETWEEN SETS <div>{[60, 90, 120].map((seconds) => <button key={seconds} onClick={() => { setSessionRest(seconds); setTimerSeconds(seconds); setTimerRunning(false); }} className={sessionRest === seconds ? "selected" : ""}>{seconds / 60}:00</button>)}</div></div></div><div className="session-list-heading"><span>YOUR MOVEMENTS · LOG EACH SET</span><span>{routine.length} exercises</span></div><div className="session-exercises">{routine.map((exercise, index) => <div className="session-exercise" key={exercise.name}><span className={`session-number ${completedSets[index] >= exercise.sets ? "completed" : ""}`}>{completedSets[index] >= exercise.sets ? <Check size={14} /> : String(index + 1).padStart(2, "0")}</span><div className="session-ex-info"><strong>{exercise.name}</strong><span>{exercise.equipment} · {exercise.rest}s rest</span></div><label className="session-field"><span>SETS</span><input aria-label={`${exercise.name} number of sets`} type="number" min="1" max="12" value={exercise.sets} onChange={(event) => updateRoutineExercise(index, { sets: Math.max(1, Number(event.target.value) || 1) })} /></label><label className="session-field"><span>REPS</span><input aria-label={`${exercise.name} reps per set`} type="number" min="1" max="100" value={Number.parseInt(String(exercise.reps), 10) || 10} onChange={(event) => updateRoutineExercise(index, { reps: String(Math.max(1, Number(event.target.value) || 1)) })} /></label><label className="session-field"><span>LB - 2.5</span><input aria-label={`${exercise.name} weight in pounds, in 2.5 pound increments`} type="number" min="0" max="500" step="2.5" value={exercise.weight ?? 0} onChange={(event) => { const weight = Math.max(0, Number(event.target.value) || 0); updateRoutineExercise(index, { weight: Math.round(weight / 2.5) * 2.5 }); }} /></label><button className="set-done" aria-label={`Complete next set of ${exercise.name}`} disabled={completedSets[index] >= exercise.sets} onClick={() => { setCompletedSets((current) => current.map((count, itemIndex) => itemIndex === index ? count + 1 : count)); setSessionRest(exercise.rest || 90); setTimerSeconds(exercise.rest || 90); setTimerRunning(true); }}>{completedSets[index] >= exercise.sets ? <Check size={15} /> : <Plus size={15} />}</button></div>)}</div><div className="modal-bottom"><span><Timer size={14} /> SESSION ELAPSED <b>{formatTime(elapsed)}</b></span><button className="button button-primary" onClick={finishWorkout}>Finish workout <Check size={15} /></button></div></section></div>}

    {selectedExercise && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) { setSelectedExercise(null); setIsEditingExercise(false); } }}><section className="exercise-modal" role="dialog" aria-modal="true" aria-label={selectedExercise.name}><button className="exercise-modal-close icon-button" aria-label="Close exercise details" onClick={() => setSelectedExercise(null)}><X size={19} /></button><MovementVideo key={selectedExerciseBaseName} exercise={selectedExercise} lookupName={selectedExerciseBaseName} savedVideo={savedExerciseVideos[selectedExerciseBaseName]} onSaveVideo={(video) => setSavedExerciseVideos((current) => ({ ...current, [selectedExerciseBaseName]: video }))} /><div className="exercise-modal-copy"><span className="eyebrow muted">{selectedExercise.group.toUpperCase()} · {selectedExercise.muscle.toUpperCase()}</span><div className="exercise-title-row"><h2>{selectedExercise.name}</h2><button className="exercise-edit-toggle" onClick={() => setIsEditingExercise((editing) => !editing)}><Settings2 size={14} /> {isEditingExercise ? "Close editor" : "Edit details"}</button></div><div className="detail-chips"><span><Dumbbell size={14} /> {selectedExercise.equipment}</span><span><Activity size={14} /> {selectedExercise.sets} × {selectedExercise.reps}</span>{selectedExercise.rest > 0 && <span><Timer size={14} /> {selectedExercise.rest}s rest</span>}</div>{isEditingExercise ? <div className="exercise-edit-form"><label className="form-label">EXERCISE NAME<input autoFocus maxLength={100} value={exerciseNameDraft} onChange={(event) => setExerciseNameDraft(event.target.value)} /></label><fieldset className="exercise-equipment-field"><legend>NEEDED EQUIPMENT <span>Select all that work for this lift</span></legend><div className="exercise-equipment-options">{libraryEquipmentOptions.map((option) => <button key={option} type="button" aria-pressed={exerciseEquipmentDraft.includes(option)} className={exerciseEquipmentDraft.includes(option) ? "selected" : ""} onClick={() => setExerciseEquipmentDraft((current) => current.includes(option) ? current.filter((item) => item !== option) : [...current, option])}>{exerciseEquipmentDraft.includes(option) && <Check size={12} />}{option}</button>)}</div>{exerciseEquipmentDraft.length === 0 && <small className="exercise-equipment-error">Select at least one equipment option.</small>}</fieldset><label className="form-label">A FEW CUES TO GET STARTED<textarea maxLength={1000} rows={4} value={exerciseTipDraft} onChange={(event) => setExerciseTipDraft(event.target.value)} /></label><div className="exercise-edit-actions"><button className="button button-outline" onClick={cancelExerciseEdit}>Cancel</button><button className="button button-primary" onClick={saveExerciseEdit} disabled={!exerciseNameDraft.trim() || !exerciseEquipmentDraft.length}><Check size={15} /> Save changes</button></div></div> : <div className="how-to"><span className="eyebrow muted">A FEW CUES TO GET STARTED</span><p>{selectedExercise.tip || "No cues added yet."}</p><span className="safety-note"><ShieldCheck size={15} /> Start light and use a comfortable range of motion.</span></div>}<button className="button button-primary full-button" onClick={() => { const exercise = selectedExercise; setSelectedExercise(null); openWorkout([exercise], exercise.name); }}>Add to a workout <Plus size={15} /></button></div></section></div>}

    {isNewExerciseOpen && <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setIsNewExerciseOpen(false); }}><section className="small-modal new-exercise-modal" role="dialog" aria-modal="true" aria-label="Create a new exercise"><div className="small-modal-head"><span className="eyebrow muted">GROW YOUR MOVEMENT LIBRARY</span><button className="icon-button" aria-label="Close" onClick={() => setIsNewExerciseOpen(false)}><X size={19} /></button></div><h2>Add a new exercise.</h2><p>Choose the body parts and equipment so it appears in the right Library filters and Workouts categories.</p><label className="form-label">EXERCISE NAME<input autoFocus maxLength={100} value={newExerciseDraft.name} onChange={(event) => setNewExerciseDraft((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Kettlebell swing" /></label><label className="form-label">MUSCLE FOCUS <span>OPTIONAL</span><input maxLength={80} value={newExerciseDraft.muscle} onChange={(event) => setNewExerciseDraft((current) => ({ ...current, muscle: event.target.value }))} placeholder="e.g. Glutes ? hamstrings" /></label><fieldset className="exercise-equipment-field new-exercise-options"><legend>BODY PARTS <span>Select all that apply</span></legend><div className="exercise-equipment-options">{muscleGroups.filter((group) => group !== "All exercises").map((group) => <button key={group} type="button" aria-pressed={newExerciseDraft.bodyParts.includes(group)} className={newExerciseDraft.bodyParts.includes(group) ? "selected" : ""} onClick={() => toggleNewExerciseOption("bodyParts", group)}>{newExerciseDraft.bodyParts.includes(group) && <Check size={12} />}{group}</button>)}</div>{!newExerciseDraft.bodyParts.length && <small className="exercise-equipment-error">Select at least one body part.</small>}</fieldset><fieldset className="exercise-equipment-field new-exercise-options"><legend>EQUIPMENT <span>Select all that apply</span></legend><div className="exercise-equipment-options">{libraryEquipmentOptions.map((option) => <button key={option} type="button" aria-pressed={newExerciseDraft.equipment.includes(option)} className={newExerciseDraft.equipment.includes(option) ? "selected" : ""} onClick={() => toggleNewExerciseOption("equipment", option)}>{newExerciseDraft.equipment.includes(option) && <Check size={12} />}{option}</button>)}</div>{!newExerciseDraft.equipment.length && <small className="exercise-equipment-error">Select at least one equipment option.</small>}</fieldset><label className="form-label">A FEW CUES TO GET STARTED <span>OPTIONAL</span><textarea maxLength={1000} rows={3} value={newExerciseDraft.tip} onChange={(event) => setNewExerciseDraft((current) => ({ ...current, tip: event.target.value }))} placeholder="Add a helpful form cue" /></label><div className="new-exercise-targets"><label className="form-label">SETS<input type="number" min="1" max="20" value={newExerciseDraft.sets} onChange={(event) => setNewExerciseDraft((current) => ({ ...current, sets: event.target.value }))} /></label><label className="form-label">REPS<input value={newExerciseDraft.reps} maxLength={16} onChange={(event) => setNewExerciseDraft((current) => ({ ...current, reps: event.target.value }))} /></label><label className="form-label">REST ? SEC<input type="number" min="0" max="600" step="15" value={newExerciseDraft.rest} onChange={(event) => setNewExerciseDraft((current) => ({ ...current, rest: event.target.value }))} /></label></div><div className="small-modal-actions"><button className="button button-outline" onClick={() => { setIsNewExerciseOpen(false); setNewExerciseDraft(newExerciseDefaults); }}>Cancel</button><button className="button button-primary" onClick={saveNewExercise} disabled={!newExerciseDraft.name.trim() || !newExerciseDraft.bodyParts.length || !newExerciseDraft.equipment.length}><Plus size={15} /> Add exercise</button></div></section></div>}
    {settingsOpen && equipmentModal && <div className="modal-backdrop equipment-settings-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setEquipmentModal(false); }}><section className="small-modal" role="dialog" aria-modal="true" aria-label="Add equipment"><div className="small-modal-head"><span className="eyebrow muted">EXPAND YOUR HOME GYM</span><button className="icon-button" aria-label="Close" onClick={() => setEquipmentModal(false)}><X size={19} /></button></div><h2>Add your equipment.</h2><p>Add the gear you have. Your updated setup is saved on this device.</p><label className="form-label">EQUIPMENT NAME<input autoFocus value={newEquipment.name} onChange={(event) => setNewEquipment((item) => ({ ...item, name: event.target.value }))} placeholder="e.g. Kettlebell" /></label><label className="form-label">DETAILS <span>OPTIONAL</span><input value={newEquipment.detail} onChange={(event) => setNewEquipment((item) => ({ ...item, detail: event.target.value }))} placeholder="e.g. 20 lb cast iron" onKeyDown={(event) => { if (event.key === "Enter") saveEquipment(); }} /></label><div className="small-modal-actions"><button className="button button-outline" onClick={() => setEquipmentModal(false)}>Cancel</button><button className="button button-primary" onClick={saveEquipment} disabled={!newEquipment.name.trim()}><Plus size={15} /> Add equipment</button></div></section></div>}
  </main>;
}

function CustomSessionBuilder({
  sessions,
  libraryExercises,
  name,
  setName,
  selectedExercises,
  updateExercise,
  removeExercise,
  addExercise,
  onSave,
  onStart,
  onLoad,
  onDelete,
}: {
  sessions: SavedCustomSession[];
  libraryExercises: LibraryExerciseEntry[];
  name: string;
  setName: (value: string) => void;
  selectedExercises: Exercise[];
  updateExercise: (index: number, updates: Partial<Exercise>) => void;
  removeExercise: (index: number) => void;
  addExercise: (exercise: Exercise) => void;
  onSave: () => void;
  onStart: () => void;
  onLoad: (session: SavedCustomSession) => void;
  onDelete: (id: string) => void;
}) {
  const [openBodyParts, setOpenBodyParts] = useState<string[]>([]);
  const [openEquipment, setOpenEquipment] = useState<string[]>([]);
  const exercisesByBodyPart = new Map<string, Map<string, Exercise[]>>();
  for (const { exercise, equipmentOptions } of libraryExercises) {
    const equipmentGroups = exercisesByBodyPart.get(exercise.group) ?? new Map<string, Exercise[]>();
    for (const equipment of equipmentOptions) {
      const groupExercises = equipmentGroups.get(equipment) ?? [];
      groupExercises.push({ ...exercise, equipment });
      equipmentGroups.set(equipment, groupExercises);
    }
    exercisesByBodyPart.set(exercise.group, equipmentGroups);
  }
  const toggleAccordion = (value: string, open: string[], setOpen: (update: (current: string[]) => string[]) => void) => {
    setOpen((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  return <>
    <section className="panel custom-session-builder">
      <div className="custom-session-heading"><div><span className="eyebrow muted">YOUR PLAN, YOUR WAY</span><h2>Build a custom session.</h2><p>Choose movements from the library and set your own targets for each one.</p></div><span className="custom-session-count">{selectedExercises.length} selected</span></div>
      <label className="form-label custom-session-name">SESSION NAME<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Upper body strength" maxLength={60} /></label>
      <div className="custom-exercise-picker">
        <div className="custom-picker-label">CHOOSE EXERCISES BY BODY PART AND EQUIPMENT</div>
        <div className="custom-body-part-accordions">{[...exercisesByBodyPart.entries()].map(([bodyPart, equipmentGroups]) => {
          const bodyPartIsOpen = openBodyParts.includes(bodyPart);
          const bodyPartCount = new Set([...equipmentGroups.values()].flat().map((exercise) => exercise.name)).size;
          return <section className="custom-body-part-accordion" key={bodyPart}>
            <button className="custom-body-part-trigger" aria-expanded={bodyPartIsOpen} onClick={() => toggleAccordion(bodyPart, openBodyParts, setOpenBodyParts)}><span><strong>{bodyPart}</strong><small>{bodyPartCount} available</small></span><ChevronDown size={16} /></button>
            {bodyPartIsOpen && <div className="custom-equipment-accordions">{[...equipmentGroups.entries()].map(([equipment, items]) => {
              const equipmentKey = `${bodyPart}|${equipment}`;
              const equipmentIsOpen = openEquipment.includes(equipmentKey);
              return <section className="custom-equipment-accordion" key={equipmentKey}>
                <button className="custom-equipment-trigger" aria-expanded={equipmentIsOpen} onClick={() => toggleAccordion(equipmentKey, openEquipment, setOpenEquipment)}><span>{equipment}<small>{items.length}</small></span><ChevronDown size={14} /></button>
                {equipmentIsOpen && <div className="custom-exercise-results">{items.map((exercise) => <div className="custom-exercise-option" key={exerciseKey(exercise)}><div><strong>{exercise.name}</strong><span>{exercise.muscle}</span></div><button className="custom-add-exercise" aria-label={`Add ${exercise.name}`} onClick={() => addExercise(exercise)}><Plus size={15} /> Add</button></div>)}</div>}
              </section>;
            })}</div>}
          </section>;
        })}</div>
      </div>
      {selectedExercises.length > 0 && <div className="custom-selected-exercises">
        <div className="custom-exercise-columns"><span>EXERCISE</span><span>SETS</span><span>REPS</span><span>WEIGHT · LB</span><span>REST · SEC</span><span /></div>
        {selectedExercises.map((exercise, index) => <div className="custom-selected-row" key={exerciseKey(exercise)}>
          <div className="custom-selected-name"><strong>{exercise.name}</strong><span>{exercise.equipment}</span></div>
          <label><span className="custom-mobile-label">SETS</span><input aria-label={`${exercise.name} sets`} type="number" min="1" max="20" step="1" value={exercise.sets} onChange={(event) => updateExercise(index, { sets: Math.max(1, Math.min(20, Number(event.target.value) || 1)) })} /></label>
          <label><span className="custom-mobile-label">REPS</span><input aria-label={`${exercise.name} reps`} type="text" maxLength={16} value={exercise.reps} onChange={(event) => updateExercise(index, { reps: event.target.value })} /></label>
          <label><span className="custom-mobile-label">WEIGHT · LB</span><input aria-label={`${exercise.name} weight in pounds`} type="number" min="0" max="1000" step="2.5" value={exercise.weight ?? 0} onChange={(event) => updateExercise(index, { weight: Math.max(0, Number(event.target.value) || 0) })} /></label>
          <label><span className="custom-mobile-label">REST · SEC</span><input aria-label={`${exercise.name} rest seconds`} type="number" min="0" max="900" step="15" value={exercise.rest} onChange={(event) => updateExercise(index, { rest: Math.max(0, Math.min(900, Number(event.target.value) || 0)) })} /></label>
          <button className="custom-remove-exercise" aria-label={`Remove ${exercise.name}`} onClick={() => removeExercise(index)}><X size={15} /></button>
        </div>)}
      </div>}
      <div className="custom-session-actions"><button className="button button-outline" onClick={onStart} disabled={!selectedExercises.length}><Play size={14} fill="currentColor" /> Start session</button><button className="button button-primary" onClick={onSave} disabled={!name.trim() || !selectedExercises.length}><Check size={15} /> Save session</button></div>
    </section>
    {sessions.length > 0 && <section className="panel saved-custom-sessions"><div className="panel-heading"><div><span className="eyebrow muted">SAVED ON THIS DEVICE</span><h3>Your custom sessions</h3></div><span className="custom-session-count">{sessions.length} saved</span></div><div className="saved-custom-session-list">{sessions.map((session) => <article className="saved-custom-session" key={session.id}><div className="saved-custom-session-info"><strong>{session.name}</strong><span>{session.exercises.length} movements · {session.exercises.map((exercise) => exercise.name).slice(0, 3).join(", ")}{session.exercises.length > 3 ? ` +${session.exercises.length - 3} more` : ""}</span></div><button className="button button-primary saved-session-start" onClick={() => onLoad(session)}><Play size={13} fill="currentColor" /> Use again</button><button className="custom-remove-exercise" aria-label={`Delete ${session.name}`} onClick={() => onDelete(session.id)}><Trash2 size={15} /></button></article>)}</div></section>}
  </>;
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
  return <article className="equipment-card"><div className="equipment-card-top"><span className={`equipment-item-icon equipment-${item.icon}`}><Icon size={19} /></span>{item.custom ? <button aria-label={`Remove ${item.name}`} className="remove-equipment" onClick={onRemove}><Trash2 size={15} /></button> : <span className="equipment-check"><Check size={13} /></span>}</div><strong>{item.name}</strong><span className="equipment-detail">{item.detail}</span>{item.sharedWeightSet ? <span className="shared-plate-tag"><Settings2 size={11} /> SHARES SET - 2.5 LB STEPS</span> : item.custom ? <span className="custom-tag">CUSTOM</span> : null}</article>;
}