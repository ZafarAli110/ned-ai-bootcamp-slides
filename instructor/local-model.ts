// Loopback-only inference for the rehearsal. No cloud clients or keys.
import type { Env } from "../worker/src/index";
import { basename } from "node:path";

export async function startLocalModel(path: string): Promise<Env["AI"]> {
  if (!path || !path.endsWith(".gguf") || !(await Bun.file(path).exists()))
    throw Error("Pass --local-model followed by an existing GGUF file.");
  const localModel = basename(path, ".gguf");
  const endpoint = "http://127.0.0.1:18475";
  const key = crypto.randomUUID();
  const headers = {
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
  };
  const child = Bun.spawn(
    [
      "llama-server",
      "-m",
      path,
      "--alias",
      localModel,
      "--host",
      "127.0.0.1",
      "--port",
      "18475",
      "--api-key",
      key,
      "--reasoning",
      "off",
      "-c",
      "8192",
      "-np",
      "1",
      "--no-webui",
      "--no-slots",
      "--cache-ram",
      "0",
      "--no-cache-prompt",
      "--log-disable",
    ],
    { stdout: "ignore", stderr: "ignore" },
  );
  process.on("exit", () => child.kill());
  for (const signal of ["SIGINT", "SIGTERM"] as const)
    process.once(signal, () => {
      child.kill();
      process.exit(0);
    });
  for (let attempt = 0; attempt < 120; attempt++) {
    if (child.exitCode !== null)
      throw Error("llama-server exited. Check the model and port 18475.");
    const res = await fetch(endpoint + "/v1/models", {
      headers,
      redirect: "error",
    }).catch(() => null);
    if (res?.ok && (await res.text()).includes(localModel)) {
      console.log("Local inference ready", localModel);
      return {
        localModel,
        async run(model, input) {
          const classify = model.includes("granite");
          const response = await fetch(endpoint + "/v1/chat/completions", {
            method: "POST",
            headers,
            redirect: "error",
            signal: AbortSignal.timeout(classify ? 4400 : 90000),
            body: JSON.stringify({
              model: localModel,
              messages: input.messages,
              max_tokens: input.max_tokens,
              temperature: classify ? 0 : 0.35,
              cache_prompt: false,
              chat_template_kwargs: { enable_thinking: false },
              ...(classify ? { response_format: { type: "json_object" } } : {}),
            }),
          });
          if (!response.ok)
            throw Error("Local inference failed " + response.status);
          return response.json();
        },
      };
    }
    await Bun.sleep(500);
  }
  throw Error("Local model startup timed out");
}
