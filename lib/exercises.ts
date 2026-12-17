export type Exercise = {
  name: string;
  muscle: string;
  group: string;
  equipment: string;
  sets: number;
  reps: string;
  rest: number;
  weight?: number;
  tip: string;
  videoId?: string;
  videoTitle?: string;
  videoChannel?: string;
  sharedWeightImplement?: "barbell" | "dumbbells" | "curl bar";
  kind?: "run";
  setDetails?: ExerciseSetDetail[];
};

export type ExerciseSetDetail = { reps: string; weight: number };

type CatalogGroup = readonly [group: string, muscle: string, equipment: string, names: readonly string[]];

const catalogGroups: readonly CatalogGroup[] = [
  ["Abs & Core", "Core", "Barbell", [
    "Barbell rollout", "Landmine rotation", "Barbell Russian twist", "Overhead barbell march", "Barbell side bend", "Straight-leg sit-up",
  ]],
  ["Abs & Core", "Core", "Curl bar", ["EZ-bar rollout", "EZ-bar weighted sit-up", "EZ-bar Russian twist"]],
  ["Abs & Core", "Core", "Dumbbells", [
    "Dumbbell Russian twist", "Weighted crunch", "Dumbbell side bend", "Suitcase carry", "Renegade row", "Dumbbell woodchopper (high-to-low)", "Dumbbell woodchopper (low-to-high)", "Weighted dead bug", "Dumbbell pullover crunch", "Turkish get-up", "Dumbbell V-up", "Weighted plank pull-through",
  ]],
  ["Abs & Core", "Core", "Bench", [
    "Decline crunch", "Decline sit-up", "Decline Russian twist", "Bench dragon flag", "Lying bench leg raise", "Bench reverse crunch", "Seated bench knee tuck", "Copenhagen plank",
  ]],
  ["Abs & Core", "Core", "Dip / ab station", [
    "Hanging straight-leg raise", "Supported straight-leg raise", "Hanging knee raise", "Supported knee raise", "Twisting oblique knee raise", "Twisting oblique leg raise", "L-sit hold", "Windshield wipers",
  ]],
  ["Abs & Core", "Core", "Resistance bands", [
    "Pallof press", "Banded kneeling crunch", "Banded woodchopper", "Banded bicycle crunch", "Banded dead bug", "Banded plank row",
  ]],
  ["Abs & Core", "Core", "BOSU balance trainer", [
    "BOSU crunch", "BOSU reverse crunch", "BOSU mountain climbers", "BOSU plank (dome up)", "BOSU plank (flat side up)", "BOSU Russian twist", "BOSU V-sit hold", "BOSU bird-dog",
  ]],
  ["Abs & Core", "Core", "Foam roller", [
    "Foam roller plank", "Foam roller dead bug", "Foam roller knee tuck", "Foam roller pike", "Foam roller rollout",
  ]],
  ["Abs & Core", "Core", "Bodyweight", [
    "Plank", "Side plank", "Dead bug", "Bird-dog", "Bicycle crunch", "Hollow body hold", "V-up", "Flutter kicks", "Scissor kicks", "Reverse crunch", "Mountain climbers", "Bear crawl", "RKC plank", "Toe touches",
  ]],

  ["Back", "Lats · traps · rhomboids · erectors", "Barbell", [
    "Bent-over barbell row (overhand)", "Bent-over barbell row (underhand / Yates)", "Pendlay row", "Barbell deadlift", "Romanian deadlift (RDL)", "Snatch-grip deadlift", "Barbell shrug", "Rack pull", "Barbell pullover", "Seal row", "Good morning",
  ]],
  ["Back", "Lats · traps · rhomboids · erectors", "Curl bar", ["EZ-bar bent-over row", "EZ-bar pullover", "EZ-bar shrug"]],
  ["Back", "Lats · traps · rhomboids · erectors", "Dumbbells", [
    "Single-arm dumbbell row", "Chest-supported incline dumbbell row", "Bent-over two-arm dumbbell row", "Renegade row", "Dumbbell deadlift", "Dumbbell RDL", "Dumbbell shrug", "Dumbbell pullover", "Dumbbell reverse fly (bent-over)", "Dumbbell reverse fly (incline chest-supported)", "Dumbbell W-raise", "Dumbbell Y-raise", "Dumbbell T-raise", "Kroc row",
  ]],
  ["Back", "Lats · traps · rhomboids · erectors", "Bench", ["Chest-supported row", "Incline prone rear-delt fly", "Incline prone mid-back fly", "Hyperextension"]],
  ["Back", "Lats · traps · rhomboids · erectors", "Dip / ab station", ["Scapular depression hold", "Inverted bodyweight row (dip bars)"]],
  ["Back", "Lats · traps · rhomboids · erectors", "Resistance bands", [
    "Seated band row", "Banded lat pulldown", "Straight-arm band pulldown", "Banded face pull", "Banded pull-apart", "Banded good morning", "Banded deadlift", "Banded single-arm row", "Banded shrug",
  ]],
  ["Back", "Lats · traps · rhomboids · erectors", "BOSU balance trainer", ["BOSU back extension", "BOSU superman", "BOSU renegade row"]],
  ["Back", "Lats · traps · rhomboids · erectors", "Foam roller", ["Thoracic extension mobilization", "Prone foam roller Y-T-W slides"]],
  ["Back", "Lats · traps · rhomboids · erectors", "Bodyweight", ["Superman hold", "Superman reps", "Prone cobra", "Reverse snow angels", "Aquaman", "Bird-dog", "Inverted row (squat rack)"]],

  ["Biceps", "Biceps", "Barbell", [
    "Standard barbell curl", "Wide-grip barbell curl", "Close-grip barbell curl", "Barbell drag curl", "Barbell cheat curl", "Reverse-grip barbell curl", "Barbell spider curl",
  ]],
  ["Biceps", "Biceps", "Curl bar", [
    "Standard EZ-bar curl (outer grip)", "Close-grip EZ-bar curl (inner grip)", "EZ-bar preacher curl", "EZ-bar spider curl", "EZ-bar drag curl", "EZ-bar reverse curl", "EZ-bar 21s",
  ]],
  ["Biceps", "Biceps", "Dumbbells", [
    "Alternating dumbbell curl", "Simultaneous dumbbell curl", "Hammer curl", "Cross-body hammer curl", "Incline dumbbell curl", "Concentration curl", "Dumbbell spider curl", "Zottman curl", "Dumbbell preacher curl", "Waiter curl",
  ]],
  ["Biceps", "Biceps", "Resistance bands", [
    "Standing band bicep curl", "Band hammer curl", "High-anchor band curl", "Band concentration curl", "Band drag curl", "Band reverse curl", "Band-plus-weight curl",
  ]],
  ["Biceps", "Biceps", "Bodyweight / squat rack", ["Chin-up", "Bodyweight supine rack curl"]],

  ["Chest", "Chest", "Barbell", [
    "Flat barbell bench press", "Incline barbell bench press", "Decline barbell bench press", "Close-grip barbell bench press", "Guillotine press", "Spoto press", "Barbell floor press", "Reverse-grip bench press",
  ]],
  ["Chest", "Chest", "Curl bar", ["Close-grip EZ-bar bench press", "EZ-bar floor press", "EZ-bar pullover"]],
  ["Chest", "Chest", "Dumbbells", [
    "Flat dumbbell bench press", "Incline dumbbell bench press", "Decline dumbbell bench press", "Dumbbell squeeze press", "Flat dumbbell fly", "Incline dumbbell fly", "Decline dumbbell fly", "Dumbbell pullover", "Dumbbell floor press", "Neutral-grip dumbbell press", "Single-arm dumbbell bench press", "Dumbbell around-the-worlds",
  ]],
  ["Chest", "Chest", "Dip / ab station", ["Chest dip"]],
  ["Chest", "Chest", "Resistance bands", [
    "Banded chest press", "Banded chest fly", "Banded push-up", "Low-to-high band crossover", "High-to-low band crossover", "Banded bench press",
  ]],
  ["Chest", "Chest", "BOSU balance trainer", ["BOSU push-up (hands on dome)", "BOSU push-up (hands on flat side)", "BOSU plyometric push-up", "BOSU single-arm elevated push-up"]],
  ["Chest", "Chest", "Bodyweight", [
    "Standard push-up", "Wide-grip push-up", "Diamond push-up", "Decline push-up", "Incline push-up", "Archer push-up", "Pike push-up", "Hindu / dive-bomber push-up", "Clap / plyometric push-up", "Deficit push-up",
  ]],

  ["Forearms & Grip", "Forearms · grip", "Barbell", [
    "Barbell wrist curl", "Barbell reverse wrist curl", "Behind-the-back barbell wrist curl", "Barbell static hold", "Reverse-grip barbell curl",
  ]],
  ["Forearms & Grip", "Forearms · grip", "Curl bar", ["EZ-bar reverse curl", "EZ-bar wrist curl", "EZ-bar reverse wrist curl"]],
  ["Forearms & Grip", "Forearms · grip", "Dumbbells", [
    "Dumbbell farmer’s walk", "Dumbbell wrist curl", "Dumbbell reverse wrist curl", "Dumbbell radial deviation", "Dumbbell ulnar deviation", "Dumbbell pinch hold", "Zottman curl", "Hammer curl", "Towel dumbbell hold",
  ]],
  ["Forearms & Grip", "Forearms · grip", "Resistance bands", ["Banded wrist curl", "Banded reverse wrist curl", "Band finger extensions"]],
  ["Forearms & Grip", "Forearms · grip", "Bodyweight / rack", ["Dead hang", "Fingertip push-up", "Plank on fists / knuckles", "Bar hang with towel"]],

  ["Glutes", "Glutes", "Barbell", [
    "Barbell hip thrust", "Barbell glute bridge", "Barbell back squat (low-bar / wide stance)", "Barbell sumo deadlift", "Barbell Romanian deadlift (RDL)", "Barbell Bulgarian split squat", "Barbell reverse lunge", "Barbell step-up", "Barbell good morning", "Barbell band pull-through",
  ]],
  ["Glutes", "Glutes", "Curl bar", ["EZ-bar hip thrust", "EZ-bar glute bridge", "EZ-bar Romanian deadlift"]],
  ["Glutes", "Glutes", "Dumbbells", [
    "Dumbbell hip thrust", "Single-leg dumbbell hip thrust", "Dumbbell glute bridge", "Dumbbell sumo squat", "Dumbbell RDL", "Single-leg dumbbell RDL", "Dumbbell Bulgarian split squat", "Dumbbell reverse lunge", "Dumbbell walking lunge", "Dumbbell curtsy lunge", "Dumbbell step-up", "Dumbbell frog pump",
  ]],
  ["Glutes", "Glutes", "Bench", ["Elevated glute bridge", "Reverse hyperextension", "Bulgarian split squat (bench)", "Step-up (bench)"]],
  ["Glutes", "Glutes", "Resistance bands", [
    "Banded glute kickback", "Banded hip abduction", "Banded clamshell", "Banded monster walk", "Banded lateral band walk", "Banded pull-through", "Banded hip thrust", "Banded frog pump", "Banded fire hydrant",
  ]],
  ["Glutes", "Glutes", "BOSU balance trainer", ["BOSU glute bridge", "BOSU single-leg glute bridge", "BOSU hip thrust", "BOSU reverse lunge"]],
  ["Glutes", "Glutes", "Foam roller", ["Foam roller glute bridge"]],
  ["Glutes", "Glutes", "Bodyweight", [
    "Glute bridge", "Single-leg glute bridge", "Frog pump", "Donkey kick", "Fire hydrant", "Bodyweight hip thrust", "Curtsy lunge", "Side-lying hip abduction", "Clamshell",
  ]],

  ["Shoulders", "Anterior · lateral · posterior deltoids", "Barbell", [
    "Standing barbell overhead press", "Standing barbell military press", "Seated barbell shoulder press", "Push press", "Behind-the-neck press", "Barbell front raise", "Barbell upright row", "Landmine single-arm press",
  ]],
  ["Shoulders", "Anterior · lateral · posterior deltoids", "Curl bar", ["EZ-bar upright row", "EZ-bar front raise", "EZ-bar overhead press"]],
  ["Shoulders", "Anterior · lateral · posterior deltoids", "Dumbbells", [
    "Seated dumbbell shoulder press", "Standing dumbbell overhead press", "Arnold press", "Dumbbell lateral raise", "Seated dumbbell lateral raise", "Incline side-lying lateral raise", "Dumbbell front raise", "Dumbbell rear delt fly", "Dumbbell upright row", "Cuban press", "Dumbbell Y-raise", "Dumbbell shrug", "Single-arm dumbbell press",
  ]],
  ["Shoulders", "Anterior · lateral · posterior deltoids", "Resistance bands", [
    "Banded overhead press", "Banded lateral raise", "Banded front raise", "Banded face pull", "Banded rear delt fly", "Banded pull-apart", "Banded upright row", "Banded external shoulder rotation", "Banded internal shoulder rotation",
  ]],
  ["Shoulders", "Anterior · lateral · posterior deltoids", "BOSU balance trainer", ["BOSU pike push-up", "BOSU shoulder tap plank"]],
  ["Shoulders", "Anterior · lateral · posterior deltoids", "Bodyweight", [
    "Pike push-up", "Elevated pike push-up", "Wall handstand push-up", "Hindu push-up", "Prone Y-T-I raises", "Plank shoulder taps",
  ]],

  ["Triceps", "Triceps", "Barbell", [
    "Close-grip barbell bench press", "Barbell skull crusher", "Barbell lying triceps extension", "Barbell overhead triceps extension", "Barbell JM press", "Close-grip barbell floor press",
  ]],
  ["Triceps", "Triceps", "Curl bar", ["EZ-bar skull crusher", "EZ-bar overhead triceps extension", "Close-grip EZ-bar bench press", "EZ-bar reverse-grip skull crusher"]],
  ["Triceps", "Triceps", "Dumbbells", [
    "Dumbbell skull crusher", "Two-arm overhead dumbbell triceps extension", "Single-arm overhead dumbbell triceps extension", "Dumbbell triceps kickback", "Close-grip dumbbell press", "Tate press", "Dumbbell floor press", "Single-arm lying cross-body triceps extension",
  ]],
  ["Triceps", "Triceps", "Bench", ["Bench dips"]],
  ["Triceps", "Triceps", "Dip / ab station", ["Upright triceps dips"]],
  ["Triceps", "Triceps", "Resistance bands", [
    "Banded triceps pushdown", "Banded overhead triceps extension", "Banded triceps kickback", "Banded single-arm reverse-grip pushdown", "Banded close-grip push-up",
  ]],
  ["Triceps", "Triceps", "BOSU balance trainer", ["BOSU close-grip / diamond push-up", "BOSU bench dip"]],
  ["Triceps", "Triceps", "Bodyweight", ["Diamond push-up", "Close-grip push-up", "Bodyweight triceps extension", "Bench dip", "Cobra push-up"]],

  ["Upper Leg", "Quadriceps · hamstrings", "Barbell", [
    "Barbell back squat (high-bar)", "Barbell back squat (low-bar)", "Barbell front squat", "Barbell hack squat", "Barbell Zercher squat", "Barbell split squat", "Barbell Bulgarian split squat", "Barbell forward lunge", "Barbell reverse lunge", "Barbell Romanian deadlift (RDL)", "Barbell stiff-leg deadlift", "Barbell good morning", "Barbell step-up", "Barbell landmine squat",
  ]],
  ["Upper Leg", "Quadriceps · hamstrings", "Curl bar", ["EZ-bar Zercher squat", "EZ-bar front squat", "EZ-bar Romanian deadlift", "EZ-bar lunge"]],
  ["Upper Leg", "Quadriceps · hamstrings", "Dumbbells", [
    "Dumbbell goblet squat", "Dual dumbbell front squat", "Dumbbell sumo squat", "Dumbbell Bulgarian split squat", "Dumbbell forward lunge", "Dumbbell reverse lunge", "Dumbbell walking lunge", "Dumbbell step-up", "Dumbbell Romanian deadlift", "Single-leg dumbbell RDL", "Dumbbell hamstring curl", "Heels-elevated dumbbell squat",
  ]],
  ["Upper Leg", "Quadriceps · hamstrings", "Bench", ["Bulgarian split squat (bench)", "Step-ups (bench)", "Pistol squat to bench", "Lying dumbbell leg curl"]],
  ["Upper Leg", "Quadriceps · hamstrings", "Resistance bands", [
    "Banded leg extension", "Lying banded hamstring curl", "Seated banded hamstring curl", "Banded front squat", "Banded terminal knee extension (TKE)", "Banded RDL",
  ]],
  ["Upper Leg", "Quadriceps · hamstrings", "BOSU balance trainer", [
    "BOSU squat (dome up)", "BOSU squat (flat side up)", "BOSU single-leg squat", "BOSU lunge", "BOSU hamstring curl", "BOSU wall sit",
  ]],
  ["Upper Leg", "Quadriceps · hamstrings", "Foam roller", ["Foam roller wall squat", "Foam roller hamstring curl"]],
  ["Upper Leg", "Quadriceps · hamstrings", "Bodyweight", [
    "Air squat", "Squat jump", "Wall sit", "Reverse lunge", "Walking lunge", "Curtsy lunge", "Bulgarian split squat", "Pistol squat", "Shrimp squat", "Sissy squat", "Nordic hamstring curl", "Sliding hamstring curl",
  ]],

  ["Lower Leg", "Calves · tibialis", "Barbell", ["Standing barbell calf raise", "Seated barbell calf raise", "Barbell donkey calf raise"]],
  ["Lower Leg", "Calves · tibialis", "Curl bar", ["Standing EZ-bar calf raise", "Seated EZ-bar calf raise"]],
  ["Lower Leg", "Calves · tibialis", "Dumbbells", [
    "Standing dumbbell calf raise", "Single-leg standing dumbbell calf raise", "Seated dumbbell calf raise", "Farmer’s walk on tiptoes",
  ]],
  ["Lower Leg", "Calves · tibialis", "Bench", ["Seated calf raise (bench)", "Elevated calf stretch / raise"]],
  ["Lower Leg", "Calves · tibialis", "Resistance bands", ["Banded ankle plantarflexion", "Banded tibialis raise", "Banded standing calf raise"]],
  ["Lower Leg", "Calves · tibialis", "BOSU balance trainer", ["BOSU calf raise", "BOSU single-leg balance hold"]],
  ["Lower Leg", "Calves · tibialis", "Foam roller", ["Calf / soleus foam rolling", "Peroneal foam rolling", "Anterior tibialis foam rolling"]],
  ["Lower Leg", "Calves · tibialis", "Bodyweight", [
    "Standing bodyweight calf raise", "Single-leg bodyweight calf raise", "Donkey calf raise", "Tibialis wall raise", "Pogo hops / ankle jumps", "Farmer’s tiptoe walk",
  ]],

  ["Cardio & Conditioning", "Cardio · conditioning", "Treadmill", [
    "Steady-state walking", "Incline walking", "Treadmill steady-state jogging", "Distance running", "HIIT treadmill sprints", "Treadmill hill intervals", "Backward treadmill walking", "Treadmill side shuffles / carioca",
  ]],
  ["Cardio & Conditioning", "Cardio · conditioning", "Barbell / curl bar", [
    "Barbell complex", "Barbell thruster", "Barbell hang clean", "Barbell power clean", "Barbell high pull", "Curl-bar complex", "Curl-bar thruster",
  ]],
  ["Cardio & Conditioning", "Cardio · conditioning", "Dumbbells", [
    "Dumbbell thruster", "Dumbbell devil press", "Alternating dumbbell snatch", "Dumbbell clean and press", "Dumbbell swing", "Farmer’s carry", "Dumbbell man-maker",
  ]],
  ["Cardio & Conditioning", "Cardio · conditioning", "Bench", [
    "Fast bench step-ups", "Alternating bench step-overs", "Lateral bench hops", "Box jumps to bench", "Decline mountain climbers", "Incline mountain climbers",
  ]],
  ["Cardio & Conditioning", "Cardio · conditioning", "Resistance bands", [
    "Banded shadow boxing", "Banded high knees", "Banded sprint in place", "Banded jumping jacks", "Banded woodchopper intervals",
  ]],
  ["Cardio & Conditioning", "Cardio · conditioning", "BOSU balance trainer", [
    "BOSU burpee", "BOSU fast toe taps", "BOSU mountain climbers", "BOSU squat jumps", "BOSU lateral shuffle / hop-overs",
  ]],
  ["Cardio & Conditioning", "Cardio · conditioning", "Bodyweight", [
    "Burpees", "Jumping jacks", "High knees", "Butt kicks", "Mountain climbers", "Squat jumps", "Jumping lunges / split jumps", "Skater hops", "Bear crawls", "Crab walks", "Shadow boxing", "Star jumps", "Inchworms",
  ]],
];

export const additionalExercises: Exercise[] = catalogGroups.flatMap(([group, muscle, equipment, names]) =>
  names.map((name) => ({
    name,
    muscle,
    group,
    equipment,
    sets: group === "Cardio & Conditioning" ? 1 : 3,
    reps: group !== "Cardio & Conditioning" ? "8–12" : equipment === "Treadmill" ? "10–20 min" : "30–60 sec",
    rest: group === "Cardio & Conditioning" ? 0 : 60,
    tip: "Start with a comfortable variation and a light load. Keep the setup stable, move with control, and stop if you feel pain.",
    ...(equipment === "Treadmill" ? { kind: "run" as const } : {}),
  })),
).filter((exercise, index, all) =>
  all.findIndex((candidate) => candidate.name === exercise.name && candidate.group === exercise.group && candidate.equipment === exercise.equipment) === index,
);