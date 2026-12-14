import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const measurements = await prisma.bodyMeasurement.findMany({ orderBy: { recordedAt: "asc" } });
    return NextResponse.json(measurements.map((measurement) => ({ ...measurement, date: measurement.recordedAt.toISOString().slice(0, 10) })));
  } catch {
    return NextResponse.json({ error: "Could not load weigh-ins. Check your database connection." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const weightLbs = Number(body.weightLbs);
    if (!Number.isFinite(weightLbs) || weightLbs < 50 || weightLbs > 1000) {
      return NextResponse.json({ error: "Enter a valid weight between 50 and 1,000 lb." }, { status: 400 });
    }
    const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? new Date(`${body.date}T12:00:00.000Z`) : new Date();
    if (Number.isNaN(date.getTime())) return NextResponse.json({ error: "Enter a valid weigh-in date." }, { status: 400 });
    const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const existing = await prisma.bodyMeasurement.findFirst({ where: { recordedAt: { gte: dayStart, lt: dayEnd } } });
    const measurement = existing
      ? await prisma.bodyMeasurement.update({ where: { id: existing.id }, data: { weightLbs, recordedAt: date } })
      : await prisma.bodyMeasurement.create({ data: { weightLbs, recordedAt: date } });
    return NextResponse.json(measurement, { status: existing ? 200 : 201 });
  } catch {
    return NextResponse.json({ error: "Could not save weigh-in. Check your database connection." }, { status: 503 });
  }
}