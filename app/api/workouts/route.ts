import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function normalizeSetDetails(value: unknown, setCount: number, defaultReps: string | number, defaultWeight: number) {
  const input = Array.isArray(value) ? value : [];
  return Array.from({ length: setCount }, (_, index) => {
    const candidate = input[index] && typeof input[index] === "object" ? input[index] as Record<string, unknown> : {};
    return {
      reps: String(candidate.reps ?? defaultReps),
      weightLbs: Math.max(0, Number(candidate.weightLbs ?? defaultWeight) || 0),
    };
  });
}

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const records = await prisma.workout.findMany({
      include: { exercises: { orderBy: { order: "asc" } } },
      orderBy: { completedAt: "desc" },
      take: 100,
    });
    return NextResponse.json(records.map((workout) => ({ ...workout, date: workout.completedAt.toISOString().slice(0, 10) })));
  } catch {
    return NextResponse.json({ error: "Could not load workouts. Check DATABASE_URL and run prisma db push." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "A workout name is required." }, { status: 400 });
    }
    const workout = await prisma.workout.create({
      data: {
        name: body.name.trim(),
        type: body.type === "running" ? "running" : "strength",
        completedAt: typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? new Date(`${body.date}T12:00:00.000Z`) : undefined,
        durationMins: Math.max(1, Math.round(Number(body.durationMins) || 1)),
        distanceMiles: Number.isFinite(Number(body.distanceMiles)) && Number(body.distanceMiles) > 0 ? Number(body.distanceMiles) : undefined,
        paceMinutesPerMile: Number.isFinite(Number(body.paceMinutesPerMile)) && Number(body.paceMinutesPerMile) > 0 ? Number(body.paceMinutesPerMile) : undefined,
        notes: typeof body.notes === "string" ? body.notes : undefined,
        exercises: {
          create: Array.isArray(body.exercises) ? body.exercises.map((exercise: Record<string, unknown>, order: number) => {
            const sets = Math.max(1, Number(exercise.sets) || 1);
            const reps = String(exercise.reps ?? 1);
            const weightLbs = Math.max(0, Number(exercise.weightLbs) || 0);
            return {
              name: String(exercise.name ?? "Exercise"),
              sets,
              reps: Math.max(1, Number.parseInt(reps, 10) || 1),
              weightLbs,
              restSeconds: Math.max(0, Number(exercise.restSeconds) || 0),
              setDetails: normalizeSetDetails(exercise.setDetails, sets, reps, weightLbs),
              order,
            };
          }) : [],
        },
      },
      include: { exercises: true },
    });
    return NextResponse.json(workout, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save workout. Check your database connection." }, { status: 503 });
  }
}