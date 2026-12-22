import { describe, expect, test } from "bun:test";
import {
  extractTraineeIdsFromCsv,
  extractTraineeIdsFromText,
  hashTraineeIds,
} from "../sync-roster";

describe("sync-roster CLI helpers", () => {
  test("extracts and deduplicates TRN IDs from plain text ignoring comments", () => {
    const ids = extractTraineeIdsFromText(`
      # Cohort list
      trn-2026-000001
      TRN-2026-000001
      Student: TRN-2026-000002 (active)
    `);
    expect(ids).toEqual(["TRN-2026-000001", "TRN-2026-000002"]);
  });

  test("extracts Trainee ID column from quoted CSV and hashes without raw values", async () => {
    const csv = [
      '"Student Name","Trainee ID","Cohort"',
      '"Student A","trn-2026-000001","PSEB-AI-KHI-03"',
      '"Student B","TRN-2026-000002","PSEB-AI-KHI-03"',
      '"Dup","TRN-2026-000001","PSEB-AI-KHI-03"',
    ].join("\n");
    const ids = extractTraineeIdsFromCsv(csv);
    expect(ids).toEqual(["TRN-2026-000001", "TRN-2026-000002"]);
    const hashes = await hashTraineeIds(ids);
    expect(hashes).toHaveLength(2);
    expect(hashes[0]).toHaveLength(64);
    expect(hashes[0]).not.toContain("TRN");
  });

  test("returns empty array for CNIC-only attendance CSV", () => {
    const csv = [
      "Student name,CNIC,Cohort",
      "Example Student,0000000000000,PSEB-AI-KHI-03",
    ].join("\n");
    expect(extractTraineeIdsFromCsv(csv)).toEqual([]);
  });
});
