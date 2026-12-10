# patchborn-example

> ⚠️ **INTENTIONALLY VULNERABLE.** This Express app contains SQL injection, shell injection,
> path traversal and SSRF on purpose. **Never deploy it or expose it to a network**; it binds
> to `127.0.0.1` only.

This repository is the target for [Patchborn](https://github.com/Ri4dH/Patchborn)'s fix
agent. Patchborn's SDK blocks attacks against this app at runtime, and its fix agent (Claude)
proposes pull requests here: a code fix plus a regression test that replays the real attack.
The pull requests are opened by a GitHub App and are **never merged automatically**. Look at
the [pull requests](../../pulls) to see what the agent produced.

| Route | Vulnerability |
|-------|---------------|
| `GET /users?sort=` | SQL injection in `ORDER BY` (PostgreSQL, `pg`) |
| `GET /products?id=` | SQL injection in `WHERE` (MySQL, `mysql2`) |
| `POST /convert` | Shell injection (`child_process.exec`) |
| `GET /files?name=` | Path traversal (`fs.readFile`) |
| `POST /preview` | SSRF (`fetch` of any URL) |

`private/canary.txt` and the `api_keys` tables hold fake canary values, not secrets.

## Run it locally

```bash
npm install
npm run db:up                  # throwaway Postgres + MySQL on 127.0.0.1
npm run build
npm run start:protected        # with the Patchborn SDK (vendor/, not on npm yet)
```

MIT licence.
