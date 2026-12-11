import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it } from "vitest";
import { DEEP_PATTERN_CONTENT } from "@/lib/curriculum/deepPatternContent";

describe("DEEP_PATTERN_CONTENT schema and C++17 compilation", () => {
  const entries = Object.values(DEEP_PATTERN_CONTENT);

  it("includes at least 10 complete core patterns with all required sections", () => {
    expect(entries.length).toBeGreaterThanOrEqual(10);

    for (const content of entries) {
      expect(content.isComplete).toBe(true);
      expect(content.oneSentenceDefinition.trim().length).toBeGreaterThan(20);
      expect(content.reachForItClues.length).toBe(3);
      expect(content.intuitionParagraphs.length).toBeGreaterThanOrEqual(2);
      expect(content.variations.length).toBeGreaterThanOrEqual(1);
      expect(content.dryRuns.length).toBeGreaterThanOrEqual(2);
      expect(content.whenNotToUse.length).toBeGreaterThanOrEqual(1);
      expect(content.commonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(content.complexityCheatSheet.length).toBeGreaterThanOrEqual(1);
      expect(content.edgeCases.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("compiles every variation C++17 template with g++ -std=c++17", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "grabdsa-cpp-"));
    try {
      for (const content of entries) {
        for (const variation of content.variations) {
          const filePath = path.join(tmpDir, `${content.slug}-${variation.id}.cpp`);
          fs.writeFileSync(filePath, `${variation.cppTemplate}\nint main() { return 0; }\n`, "utf-8");
          execFileSync("g++", ["-std=c++17", "-fsyntax-only", "-Wall", "-Wextra", filePath], {
            stdio: "pipe",
          });
        }
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
