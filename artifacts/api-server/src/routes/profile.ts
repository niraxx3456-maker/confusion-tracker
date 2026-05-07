import { Router } from "express";
import { db, userProfilesTable, confusionsTable } from "@workspace/db";
import { requireUser } from "../middlewares/requireUser";
import { eq } from "drizzle-orm";
import { UpdateProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/profile", requireUser, async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;

  let profile = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.userId, userId))
    .then((rows) => rows[0]);

  if (!profile) {
    // Create profile on first access
    const email = (req.auth as any)?.sessionClaims?.email as string ?? "";
    [profile] = await db
      .insert(userProfilesTable)
      .values({ userId, email, studyStreak: 0 })
      .returning();
  }

  // Count resolved confusions
  const allConfusions = await db
    .select()
    .from(confusionsTable)
    .where(eq(confusionsTable.userId, userId));

  const totalResolved = allConfusions.filter((c) => c.status === "resolved").length;
  const total = allConfusions.length;
  const resolutionRate = total > 0 ? Math.round((totalResolved / total) * 100) : 0;
  const productivityScore = Math.min(
    100,
    Math.round(resolutionRate * 0.6 + Math.min(profile.studyStreak * 5, 40))
  );

  // Compute badges
  const badges: { id: string; name: string; description: string; earnedAt: Date }[] = [];
  const now = new Date();

  if (total >= 1) {
    badges.push({
      id: "first_confusion",
      name: "First Step",
      description: "Logged your first confusion",
      earnedAt: allConfusions[0]?.createdAt ?? now,
    });
  }
  if (totalResolved >= 5) {
    badges.push({
      id: "resolver_5",
      name: "Problem Solver",
      description: "Resolved 5 confusions",
      earnedAt: now,
    });
  }
  if (totalResolved >= 25) {
    badges.push({
      id: "resolver_25",
      name: "Clarity Champion",
      description: "Resolved 25 confusions",
      earnedAt: now,
    });
  }
  if (profile.studyStreak >= 7) {
    badges.push({
      id: "streak_7",
      name: "Week Warrior",
      description: "Maintained a 7-day study streak",
      earnedAt: now,
    });
  }
  if (total >= 10) {
    badges.push({
      id: "logger_10",
      name: "Curious Mind",
      description: "Logged 10+ confusions",
      earnedAt: now,
    });
  }

  res.json({
    userId: profile.userId,
    displayName: profile.displayName,
    email: profile.email,
    avatarUrl: profile.avatarUrl,
    studyStreak: profile.studyStreak,
    totalResolved,
    productivityScore,
    badges,
    joinedAt: profile.createdAt,
  });
});

router.patch("/profile", requireUser, async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.displayName !== undefined) updates.displayName = parsed.data.displayName;

  let profile = await db
    .update(userProfilesTable)
    .set(updates)
    .where(eq(userProfilesTable.userId, userId))
    .returning()
    .then((rows) => rows[0]);

  if (!profile) {
    const email = (req.auth as any)?.sessionClaims?.email as string ?? "";
    [profile] = await db
      .insert(userProfilesTable)
      .values({ userId, email, studyStreak: 0, ...updates })
      .returning();
  }

  res.json({
    userId: profile.userId,
    displayName: profile.displayName,
    email: profile.email,
    avatarUrl: profile.avatarUrl,
    studyStreak: profile.studyStreak,
    totalResolved: 0,
    productivityScore: 0,
    badges: [],
    joinedAt: profile.createdAt,
  });
});

export default router;
