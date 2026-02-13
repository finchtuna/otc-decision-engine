import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const hasKey = !!apiKey;
  const keyPrefix = apiKey ? apiKey.slice(0, 12) + "..." : "NOT SET";

  // Try a raw fetch to Anthropic API (bypass SDK)
  let rawResult = "not tested";
  try {
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey || "",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 20,
        messages: [{ role: "user", content: "say hi" }],
      }),
    });
    const data = await resp.json();
    if (data.content) {
      rawResult = `OK: ${data.content[0]?.text}`;
    } else {
      rawResult = `API responded ${resp.status}: ${JSON.stringify(data).slice(0, 200)}`;
    }
  } catch (e) {
    rawResult = `Fetch failed: ${e instanceof Error ? e.message : String(e)}`;
  }

  // Try with SDK
  let sdkResult = "not tested";
  try {
    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const client = new Anthropic({ apiKey });
    const msg = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 20,
      messages: [{ role: "user", content: "say hello" }],
    });
    sdkResult = `OK: ${msg.content[0].type === "text" ? msg.content[0].text : "non-text"}`;
  } catch (e) {
    sdkResult = `SDK error: ${e instanceof Error ? `${e.constructor.name}: ${e.message}` : String(e)}`;
  }

  return Response.json({
    hasKey,
    keyPrefix,
    rawResult,
    sdkResult,
    nodeVersion: process.version,
    timestamp: new Date().toISOString(),
  });
}
