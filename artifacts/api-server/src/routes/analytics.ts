import { Router } from "express";
import { db, confusionsTable } from "@workspace/db";
import { requireUser } from "../middlewares/requireUser";
import { eq, and, gte, count, sql } from "drizzle-orm";

const router = Router();

router.get("/analytics/dashboard", requireUser, async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;

  const allConfusions = await db
    .select()
    .from(confusionsTable)
    .where(eq(confusionsTable.userId, userId));

  const total = allConfusions.length;
  const resolved = allConfusions.filter((c) => c.status === "resolved").length;
  const unresolved = allConfusions.filter((c) => c.status === "unresolved").length;
  const reviewing = allConfusions.filter((c) => c.status === "reviewing").length;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const weeklyConfusions = allConfusions.filter(
    (c) => c.createdAt >= sevenDaysAgo
  );
  const weeklyAdded = weeklyConfusions.length;
  const weeklyResolved = allConfusions.filter(
    (c) => c.resolvedAt && c.resolvedAt >= sevenDaysAgo
  ).length;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  // Compute study streak (consecutive days with activity)
  const activityDates = new Set(
    allConfusions.map((c) => c.createdAt.toISOString().split("T")[0])
  );
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    if (activityDates.has(dateStr)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  // Productivity score (0-100 based on resolution rate + streak)
  const productivityScore = Math.min(
    100,
    Math.round(resolutionRate * 0.6 + Math.min(streak * 5, 40))
  );

  // Top weak subject (most unresolved)
  const subjectCounts: Record<string, number> = {};
  allConfusions
    .filter((c) => c.status === "unresolved")
    .forEach((c) => {
      subjectCounts[c.subject] = (subjectCounts[c.subject] ?? 0) + 1;
    });
  const topWeakSubject =
    Object.entries(subjectCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  res.json({
    totalConfusions: total,
    resolvedConfusions: resolved,
    unresolvedConfusions: unresolved,
    reviewingConfusions: reviewing,
    studyStreak: streak,
    productivityScore,
    resolutionRate,
    weeklyAdded,
    weeklyResolved,
    topWeakSubject,
  });
});

router.get("/analytics/weekly", requireUser, async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const allConfusions = await db
    .select()
    .from(confusionsTable)
    .where(eq(confusionsTable.userId, userId));

  const days: { day: string; added: number; resolved: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });

    const added = allConfusions.filter(
      (c) => c.createdAt.toISOString().split("T")[0] === dateStr
    ).length;
    const resolved = allConfusions.filter(
      (c) => c.resolvedAt && c.resolvedAt.toISOString().split("T")[0] === dateStr
    ).length;

    days.push({ day: dayLabel, added, resolved });
  }

  res.json(days);
});

router.get("/analytics/subjects", requireUser, async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;

  const allConfusions = await db
    .select()
    .from(confusionsTable)
    .where(eq(confusionsTable.userId, userId));

  const subjectMap: Record<string, { total: number; resolved: number; unresolved: number }> = {};
  allConfusions.forEach((c) => {
    if (!subjectMap[c.subject]) {
      subjectMap[c.subject] = { total: 0, resolved: 0, unresolved: 0 };
    }
    subjectMap[c.subject].total++;
    if (c.status === "resolved") subjectMap[c.subject].resolved++;
    else subjectMap[c.subject].unresolved++;
  });

  const breakdown = Object.entries(subjectMap).map(([subject, data]) => ({
    subject,
    ...data,
  }));

  res.json(breakdown);
});

router.get("/analytics/activity", requireUser, async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;

  const recent = await db
    .select()
    .from(confusionsTable)
    .where(eq(confusionsTable.userId, userId))
    .orderBy(sql`updated_at DESC`)
    .limit(10);

  const activity = recent.map((c) => ({
    id: c.id,
    type: c.status === "resolved" ? "resolved" : c.status === "reviewing" ? "reviewing" : "created",
    confusionTitle: c.title,
    subject: c.subject,
    timestamp: c.updatedAt,
  }));

  res.json(activity);
});

export default router;
