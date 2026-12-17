import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

function normalizeSetDetails(value: unknown, count: number, reps: string, weight: number) {
  const entries = Array.isArray(value) ? value : [];
  return Array.from({ length: count }, (_, index) => {
    const entry = entries[index] && typeof entries[index] === "object" ? entries[index] as Record<string, unknown> : {};
    return { reps: String(entry.reps ?? reps), weight: Math.max(0, Number(entry.weight ?? weight) || 0) };
  });
}

function validExercise(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  const exercise = value as Record<string, unknown>;
  return typeof exercise.name === "string" && exercise.name.trim().length > 0
    && typeof exercise.group === "string" && exercise.group.trim().length > 0
    && typeof exercise.equipment === "string" && exercise.equipment.trim().length > 0;
}

function serializeSession(session: Awaited<ReturnType<typeof prisma.customSession.findMany>>[number] & { exercises: { id: string; name: string; group: string; muscle: string; equipment: string; sets: number; reps: string; weightLbs: number; restSeconds: number; setDetails: unknown; order: number }[] }) {
  return {
    id: session.id,
    name: session.name,
    exercises: [...session.exercises].sort((a, b) => a.order - b.order).map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      group: exercise.group,
      muscle: exercise.muscle,
      equipment: exercise.equipment,
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weightLbs,
      rest: exercise.restSeconds,
      setDetails: Array.isArray(exercise.setDetails) ? exercise.setDetails : undefined,
    })),
  };
}

export async function GET() {
  try {
    const sessions = await prisma.customSession.findMany({ include: { exercises: true }, orderBy: { updatedAt: "desc" } });
    return NextResponse.json(sessions.map(serializeSession));
  } catch {
    return NextResponse.json({ error: "Could not load custom sessions. Check DATABASE_URL and apply the Prisma schema." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: unknown; exercises?: unknown };
    if (typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json({ error: "A session name is required." }, { status: 400 });
    }
    if (!Array.isArray(body.exercises) || body.exercises.length === 0 || !body.exercises.every(validExercise)) {
      return NextResponse.json({ error: "Add at least one valid exercise to the session." }, { status: 400 });
    }

    const session = await prisma.customSession.create({
      data: {
        name: body.name.trim(),
        exercises: { create: body.exercises.map((exercise, order) => {
          const sets = Math.max(1, Math.min(30, Math.round(Number(exercise.sets) || 1)));
          const reps = String(exercise.reps ?? "8–12").slice(0, 24);
          const weight = Math.max(0, Number(exercise.weight) || 0);
          return {
            name: String(exercise.name).trim().slice(0, 100),
            group: String(exercise.group).trim().slice(0, 80),
            muscle: String(exercise.muscle ?? exercise.group).trim().slice(0, 100),
            equipment: String(exercise.equipment).trim().slice(0, 200),
            sets,
            reps,
            weightLbs: weight,
            restSeconds: Math.max(0, Math.min(900, Math.round(Number(exercise.rest) || 0))),
            setDetails: normalizeSetDetails(exercise.setDetails, sets, reps, weight),
            order,
          };
        }) },
      },
      include: { exercises: true },
    });
    return NextResponse.json(serializeSession(session), { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save custom session. Check DATABASE_URL and apply the Prisma schema." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "A session id is required." }, { status: 400 });
    await prisma.customSession.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the custom session." }, { status: 503 });
  }
}