// The model layer. One function: send a sub-agent its persona + knowledge base +
// the code slice, get back findings as JSON validated against the finding schema.
//
// This is where the honesty contract is enforced at the boundary: we ask for the
// schema shape, and if the model returns something off-shape we retry once, then
// drop the result rather than report garbage. A dropped check is recorded as
// skipped coverage, never silently swallowed.

const MODEL = process.env.SOTERIA_MODEL || "claude-opus-4-8";

// The SDK is imported lazily so `soteria help` / `--version` and unit-level loads
// work even before `npm install`. Only an actual audit needs the dependency.
let client = null;
async function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Soteria runs the audit agents through the " +
      "Anthropic API. Set the key and re-run. Each run spends tokens."
    );
  }
  if (!client) {
    let Anthropic;
    try {
      ({ default: Anthropic } = await import("@anthropic-ai/sdk"));
    } catch {
      throw new Error(
        "The @anthropic-ai/sdk dependency is not installed. Run via `npx soteria` " +
        "or `npm install` first."
      );
    }
    client = new Anthropic();
  }
  return client;
}

// Run one sub-agent. `system` is the persona + knowledge base. `prompt` is the
// task plus the code slice. Returns a parsed object or null (on a hard failure).
export async function runAgent({ system, prompt, maxTokens = 4096 }) {
  const c = await getClient();
  for (let attempt = 0; attempt < 2; attempt++) {
    const msg = await c.messages.create({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: prompt }],
    });
    const text = msg.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    const parsed = extractJson(text);
    if (parsed) return parsed;
    // one retry with a sharper instruction before giving up
    prompt = prompt + "\n\nYour previous reply was not valid JSON. Reply with ONLY " +
             "the JSON object, no prose, no code fences.";
  }
  return null;
}

// Pull the first JSON object out of a model reply, tolerating code fences and
// stray prose. Returns null if nothing parses.
function extractJson(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

export { MODEL };
