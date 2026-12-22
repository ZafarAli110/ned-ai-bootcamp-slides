import { describe, expect, test } from "bun:test";
import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

describe("architecture contract", () => {
  test("every handler interface has a matching implementation file", () => {
    const abstractionsDir = resolve(
      import.meta.dir,
      "../../business-logic-abstractions/handlers",
    );
    const implementationsDir = resolve(import.meta.dir, "../handlers");
    const interfaces = walkFiles(abstractionsDir).filter((file) =>
      file.endsWith(".interface.ts"),
    );
    expect(interfaces.length).toBeGreaterThanOrEqual(10);

    for (const ifaceFile of interfaces) {
      const rel = ifaceFile
        .slice(abstractionsDir.length + 1)
        .replace(/\.interface\.ts$/, ".ts");
      const expectedImpl = join(implementationsDir, rel);
      expect(() => statSync(expectedImpl)).not.toThrow();
    }
  });
});
