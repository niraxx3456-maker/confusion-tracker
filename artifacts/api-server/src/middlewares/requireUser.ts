import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

export function requireUser(req: Request, res: Response, next: NextFunction): void {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}
