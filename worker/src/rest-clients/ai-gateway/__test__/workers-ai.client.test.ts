import { describe, expect, test } from "bun:test";
import { WorkersAiClient } from "../workers-ai.client";

describe("WorkersAiClient", () => {
  test("rejects with a timeout error when AI binding hangs past timeoutMs", async () => {
    const hangingAi = {
      run: () => new Promise<never>(() => {}),
    };
    const client = new WorkersAiClient(
      hangingAi,
      "@cf/google/gemma-4-26b-a4b-it",
      null,
    );
    await expect(
      client.runAsync([{ role: "user", content: "hi" }], 128, 1000),
    ).rejects.toThrow(/Workers AI timeout after 1000ms/);
  });
});
