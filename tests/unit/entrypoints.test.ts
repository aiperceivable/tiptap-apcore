import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REGISTRY_EVENTS, MODULE_ID_PATTERN } from "../../src/index.js";
import {
  serve,
  asyncServe,
  toOpenaiTools,
  resolveRegistry,
  resolveExecutor,
} from "../../src/server.js";

const srcRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../src");

/** Collect runtime (non type-only) external specifiers reachable from an entry. */
function runtimeExternalImports(entry: string): Set<string> {
  const seen = new Set<string>();
  const external = new Set<string>();
  const visit = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    const specifiers: string[] = [];

    // Single-line runtime imports/exports, including multi-line import blocks.
    const statement = /^(?:import|export)\s+(?!type\b)[\s\S]*?\bfrom\s+["']([^"']+)["'];?/gm;
    for (const match of source.matchAll(statement)) {
      specifiers.push(match[1]);
    }
    for (const spec of specifiers) {
      if (spec.startsWith(".")) {
        const target = resolve(dirname(file), spec.replace(/\.js$/, ".ts"));
        if (existsSync(target)) visit(target);
      } else {
        external.add(spec);
      }
    }
  };
  visit(resolve(srcRoot, entry));
  return external;
}

describe("APCore Kit 0.3 entry points", () => {
  it("re-exports Core constants from apcore-kit/core in the browser entry", () => {
    expect(REGISTRY_EVENTS).toEqual({ REGISTER: "register", UNREGISTER: "unregister" });
    expect(MODULE_ID_PATTERN).toBeInstanceOf(RegExp);
  });

  it("browser entry has only browser-safe runtime imports", () => {
    const external = runtimeExternalImports("index.ts");
    expect([...external]).toEqual(["apcore-kit/core"]);
  });

  it("server entry re-exports apcore-kit mcp and openai subpaths", () => {
    expect(typeof serve).toBe("function");
    expect(typeof asyncServe).toBe("function");
    expect(typeof toOpenaiTools).toBe("function");
    expect(typeof resolveRegistry).toBe("function");
    expect(typeof resolveExecutor).toBe("function");

    const external = runtimeExternalImports("server.ts");
    expect(external.has("apcore-kit/mcp")).toBe(true);
    expect(external.has("apcore-kit/mcp/openai")).toBe(true);
  });
});
