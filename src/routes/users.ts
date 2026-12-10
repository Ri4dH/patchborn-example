import type { Request, Response } from "express";
import { pgPool } from "../db.js";

/** ORDER BY identifiers cannot be bound parameters, so `sort` is mapped through an allowlist. */
const SORTS = { id: "id", name: "name" } as const;

export async function getUsers(req: Request, res: Response): Promise<void> {
  const requested = req.query.sort;
  const sort =
    typeof requested === "string" && Object.hasOwn(SORTS, requested)
      ? SORTS[requested as keyof typeof SORTS]
      : SORTS.id;
  const result = await pgPool.query(`SELECT id, name FROM users ORDER BY ${sort}`);
  res.json(result.rows);
}
