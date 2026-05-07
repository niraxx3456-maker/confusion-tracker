import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db, confusionsTable } from "@workspace/db";
import { eq, and, desc, asc, ilike, sql } from "drizzle-orm";
import {
  CreateConfusionBody,
  UpdateConfusionBody,
  ListConfusionsQueryParams,
  GetConfusionParams,
  UpdateConfusionParams,
  DeleteConfusionParams,
  ResolveConfusionParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/confusions", requireAuth(), async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const query = ListConfusionsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { subject, status, difficulty, search, sort } = query.data;

  const conditions = [eq(confusionsTable.userId, userId)];
  if (subject) conditions.push(eq(confusionsTable.subject, subject));
  if (status) conditions.push(eq(confusionsTable.status, status as "unresolved" | "resolved" | "reviewing"));
  if (difficulty) conditions.push(eq(confusionsTable.difficulty, difficulty as "easy" | "medium" | "hard"));
  if (search) conditions.push(ilike(confusionsTable.title, `%${search}%`));

  const orderBy = sort === "oldest" ? asc(confusionsTable.createdAt) : desc(confusionsTable.createdAt);

  const confusions = await db
    .select()
    .from(confusionsTable)
    .where(and(...conditions))
    .orderBy(orderBy);

  res.json(confusions);
});

router.post("/confusions", requireAuth(), async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const parsed = CreateConfusionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, subject, topic, description, difficulty, status, notes, tags } = parsed.data;

  const [confusion] = await db
    .insert(confusionsTable)
    .values({
      userId,
      title,
      subject,
      topic: topic ?? null,
      description: description ?? null,
      difficulty: (difficulty as "easy" | "medium" | "hard") ?? "medium",
      status: (status as "unresolved" | "resolved" | "reviewing") ?? "unresolved",
      notes: notes ?? null,
      tags: tags ?? [],
    })
    .returning();

  res.status(201).json(confusion);
});

router.get("/confusions/:id", requireAuth(), async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const params = GetConfusionParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [confusion] = await db
    .select()
    .from(confusionsTable)
    .where(and(eq(confusionsTable.id, params.data.id), eq(confusionsTable.userId, userId)));

  if (!confusion) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(confusion);
});

router.patch("/confusions/:id", requireAuth(), async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const params = UpdateConfusionParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateConfusionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  const d = parsed.data;
  if (d.title != null) updates.title = d.title;
  if (d.subject != null) updates.subject = d.subject;
  if (d.topic !== undefined) updates.topic = d.topic;
  if (d.description !== undefined) updates.description = d.description;
  if (d.difficulty != null) updates.difficulty = d.difficulty;
  if (d.status != null) updates.status = d.status;
  if (d.notes !== undefined) updates.notes = d.notes;
  if (d.tags != null) updates.tags = d.tags;

  const [confusion] = await db
    .update(confusionsTable)
    .set(updates)
    .where(and(eq(confusionsTable.id, params.data.id), eq(confusionsTable.userId, userId)))
    .returning();

  if (!confusion) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(confusion);
});

router.delete("/confusions/:id", requireAuth(), async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const params = DeleteConfusionParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(confusionsTable)
    .where(and(eq(confusionsTable.id, params.data.id), eq(confusionsTable.userId, userId)));

  res.status(204).send();
});

router.patch("/confusions/:id/resolve", requireAuth(), async (req, res): Promise<void> => {
  const userId = req.auth!.userId!;
  const params = ResolveConfusionParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [confusion] = await db
    .update(confusionsTable)
    .set({ status: "resolved", resolvedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(confusionsTable.id, params.data.id), eq(confusionsTable.userId, userId)))
    .returning();

  if (!confusion) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json(confusion);
});

export default router;
