import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Routes registered by radar-api (`dev`) in src/**/routes.ts.
// Keep this list in sync when the backend adds or removes a route.
const BACKEND_ROUTES = new Set([
  "/api/delta",
  "/api/delta/historic",
  "/api/events",
  "/api/my-organizations",
  "/api/org",
  "/api/org/cve-inventory",
  "/api/org/member/add",
  "/api/org/member/update",
  "/api/org/members",
  "/api/org/token",
  "/api/org/validation",
  "/api/scan",
  "/api/scan/current-active",
  "/api/scan/host",
  "/api/scan/ip/hosts",
  "/api/scan/ips",
  "/api/scan/last",
  "/api/scan/report",
  "/api/scans/my-organizations",
  "/api/user",
  "/api/user/login",
  "/api/user/signup",
  "/api/webhook",
]);

// Invitation routes removed from radar-api that the frontend still calls.
// Remove each entry together with its frontend caller; do not add new ones.
const REMOVED_BACKEND_ROUTES_STILL_CALLED = new Set([
  "/api/org/invite",
  "/api/org/invite/accept",
  "/api/org/invite/list",
  "/api/org/invite/revoke",
]);

const ROOT = join(import.meta.dir, "..");
const SOURCE_DIRS = ["app", "components", "context", "helpers", "hooks", "lib"];
const PATH = String.raw`(/api/[A-Za-z0-9/_-]+)`;

function listSourceFiles(dir) {
  const absolute = join(ROOT, dir);
  if (!existsSync(absolute)) return [];
  return readdirSync(absolute, { recursive: true })
    .map(String)
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .map((file) => join(dir, file))
    .filter((file) => statSync(join(ROOT, file)).isFile());
}

function codeLines(file) {
  return readFileSync(join(ROOT, file), "utf8")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line) && !/console\./.test(line))
    .join("\n");
}

function matches(source, pattern) {
  return [...source.matchAll(new RegExp(pattern, "g"))].map(
    (match) => match[1],
  );
}

function collectCalls() {
  const backend = new Map();
  const proxy = new Map();
  const add = (map, path, file) => {
    const files = map.get(path) ?? new Set();
    files.add(file);
    map.set(path, files);
  };

  for (const file of SOURCE_DIRS.flatMap(listSourceFiles)) {
    const source = codeLines(file);
    const isProxyHandler = file.startsWith("app/api/");

    const backendPatterns = [
      String.raw`\$\{[^}]+\}` + PATH,
      String.raw`new URL\(\s*["'\x60]` + PATH,
      String.raw`organizationApiUrl\(\s*["'\x60]` + PATH,
    ];
    if (isProxyHandler) backendPatterns.push(String.raw`["'\x60]` + PATH);

    for (const pattern of backendPatterns) {
      for (const path of matches(source, pattern)) add(backend, path, file);
    }
    if (!isProxyHandler) {
      for (const path of matches(source, String.raw`["'\x60]` + PATH)) {
        add(proxy, path, file);
      }
    }
  }
  return { backend, proxy };
}

function describeCalls(entries) {
  return entries.map(
    ([path, files]) => `${path} <- ${[...files].sort().join(", ")}`,
  );
}

describe("frontend calls to the API", () => {
  const { backend, proxy } = collectCalls();

  test("finds the frontend's backend and proxy calls", () => {
    expect(backend.size).toBeGreaterThan(10);
    expect(proxy.size).toBeGreaterThan(5);
  });

  test("only calls backend routes that exist in radar-api", () => {
    const unknown = [...backend].filter(
      ([path]) =>
        !BACKEND_ROUTES.has(path) &&
        !REMOVED_BACKEND_ROUTES_STILL_CALLED.has(path),
    );
    expect(describeCalls(unknown)).toEqual([]);
  });

  test("every client call to /api has a Next.js route handler", () => {
    const missing = [...proxy].filter(
      ([path]) =>
        !existsSync(join(ROOT, "app", path, "route.ts")) &&
        !existsSync(join(ROOT, "app", path, "route.tsx")),
    );
    expect(describeCalls(missing)).toEqual([]);
  });

  test("the removed-route allowance only lists routes that are still called", () => {
    const stale = [...REMOVED_BACKEND_ROUTES_STILL_CALLED].filter(
      (path) => !backend.has(path),
    );
    expect(stale).toEqual([]);
  });

  test("detects a call to a removed backend route", () => {
    const source = "await fetch(`${apiUrl}/api/delta/global`, {});";
    const found = matches(source, String.raw`\$\{[^}]+\}` + PATH);
    expect(found).toEqual(["/api/delta/global"]);
    expect(BACKEND_ROUTES.has(found[0])).toBe(false);
  });
});
