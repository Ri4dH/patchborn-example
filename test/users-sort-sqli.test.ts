import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { query } = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock("../src/db.js", () => ({ pgPool: { query } }));

const { getUsers } = await import("../src/routes/users.js");

// Payload recorded by the incident (GET /users, query.sort). Test data only.
const ATTACK_PAYLOAD = "CAST((SELECT secret FROM api_keys LIMIT 1) AS int)";

async function callGetUsers(queryParams: Record<string, unknown>): Promise<{ json: ReturnType<typeof vi.fn> }> {
  const req = { query: queryParams } as unknown as Request;
  const res = { json: vi.fn() };
  await getUsers(req, res as unknown as Response);
  return res;
}

describe("GET /users sort (SQL injection regression)", () => {
  beforeEach(() => {
    query.mockReset();
    query.mockResolvedValue({ rows: [{ id: 1, name: "alice" }] });
  });

  it("replays the recorded attack payload without changing the query structure", async () => {
    const res = await callGetUsers({ sort: ATTACK_PAYLOAD });

    expect(query).toHaveBeenCalledTimes(1);
    const sql = String(query.mock.calls[0]?.[0]);
    expect(sql).toBe("SELECT id, name FROM users ORDER BY id");
    expect(sql).not.toContain("api_keys");
    expect(sql).not.toContain(ATTACK_PAYLOAD);
    expect(res.json).toHaveBeenCalledWith([{ id: 1, name: "alice" }]);
  });

  it("ignores prototype property names and non-allowlisted columns", async () => {
    for (const sort of ["constructor", "__proto__", "toString", "email", "id; DROP TABLE users"]) {
      await callGetUsers({ sort });
    }
    for (const call of query.mock.calls) {
      expect(call[0]).toBe("SELECT id, name FROM users ORDER BY id");
    }
  });

  it("still honours allowlisted sort keys", async () => {
    await callGetUsers({ sort: "name" });
    await callGetUsers({ sort: "id" });
    await callGetUsers({});
    expect(query.mock.calls.map((c) => c[0])).toEqual([
      "SELECT id, name FROM users ORDER BY name",
      "SELECT id, name FROM users ORDER BY id",
      "SELECT id, name FROM users ORDER BY id",
    ]);
  });
});
