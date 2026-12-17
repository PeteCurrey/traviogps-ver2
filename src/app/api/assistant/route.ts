import Anthropic from "@anthropic-ai/sdk";
import { ASSISTANT_SYSTEM, catalogueGrounding } from "@/lib/store/assistant-context";

/**
 * The storefront advisor.
 *
 * Runs server-side because the API key must never reach the browser, and
 * because the grounding is the product: the catalogue is sent as a cached
 * system block and the model is told it may state nothing else. See
 * assistant-context.ts for the rules.
 *
 * Degrades rather than breaks. With no ANTHROPIC_API_KEY set this answers 503
 * and the UI hides itself, so the store works exactly as it does today until
 * somebody adds a key.
 */

export const runtime = "nodejs";
// The grounding is static, but the answers are not: never cache a response.
export const dynamic = "force-dynamic";

/** Keep a public, paid endpoint from being used as a free chat service. */
const MAX_MESSAGE_CHARS = 1500;
const MAX_TURNS = 16;

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

function bad(status: number, error: string) {
  return Response.json({ error }, { status });
}

/**
 * Whether the advisor can answer at all.
 *
 * The UI asks this before drawing its launcher. Without it a visitor on a site
 * with no key sees "Ask about a tracker", types a question, and watches the
 * whole thing disappear, which is worse than never offering it. Returns only a
 * boolean: it reveals nothing about the key itself.
 */
export async function GET() {
  return Response.json(
    { configured: Boolean(process.env.ANTHROPIC_API_KEY) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return bad(503, "The advisor is not configured on this site yet.");
  }

  let body: { messages?: unknown };
  try {
    body = await request.json();
  } catch {
    return bad(400, "Malformed request.");
  }

  const raw = Array.isArray(body.messages) ? body.messages : null;
  if (!raw || raw.length === 0) return bad(400, "No messages sent.");
  if (raw.length > MAX_TURNS) return bad(400, "This conversation is too long. Start a new one.");

  const messages: Anthropic.MessageParam[] = [];
  for (const entry of raw as IncomingMessage[]) {
    if (entry?.role !== "user" && entry?.role !== "assistant") {
      return bad(400, "Unknown message role.");
    }
    const content = typeof entry.content === "string" ? entry.content.trim() : "";
    if (!content) return bad(400, "Empty message.");
    if (content.length > MAX_MESSAGE_CHARS) {
      return bad(400, "That message is too long. Please shorten it.");
    }
    messages.push({ role: entry.role, content });
  }
  if (messages[0].role !== "user") return bad(400, "A conversation must start with a question.");

  const client = new Anthropic({ apiKey });

  try {
    const stream = client.beta.messages.stream({
      model: "claude-opus-5-5",
      // A shop answer is two or three short paragraphs. The cap is deliberately
      // low for a public endpoint: it bounds what one visitor can spend, and
      // the system prompt already asks for brevity.
      max_tokens: 2048,
      // Thinking is always on and adaptive on this model, so it is not passed.
      // Effort is explicit because this model defaults to medium, and picking
      // which of four trackers suits a van is not work that repays it.
      output_config: { effort: "low" },
      // If a safety classifier declines, the same request runs on a fallback
      // model inside this call rather than the customer getting silence.
      betas: ["server-side-fallback-2026-07-01"],
      // The array form rather than the simpler `fallbacks: "default"`, because
      // the installed SDK (0.106) only types the array: `"default"` is
      // rejected at compile time. Revisit when the SDK is upgraded.
      fallbacks: [{ model: "claude-opus-4-8" }],
      system: [
        {
          type: "text",
          text: ASSISTANT_SYSTEM,
        },
        {
          type: "text",
          text: catalogueGrounding(),
          // The catalogue is identical on every request, so it is charged once
          // and read from cache after that. It is the last stable block: the
          // conversation goes after it and changes every turn.
          cache_control: { type: "ephemeral" },
        },
      ],
      messages,
    });

    // Pull the first event before answering.
    //
    // `stream()` does not throw: it returns immediately and the request fails
    // during iteration. Measured with a deliberately invalid key, that meant a
    // misconfigured site answered 200 with a generic apology while the typed
    // handlers below never ran. Awaiting the first event moves authentication
    // and rate-limit failures back in front of the response, where they can
    // still set a status the client can act on. Once a byte is sent the status
    // is fixed, so later failures can only be written into the body.
    const iterator = stream[Symbol.asyncIterator]();
    const first = await iterator.next();

    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for (let step = first; !step.done; step = await iterator.next()) {
            const event = step.value;
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }

          const final = await stream.finalMessage();
          // A refusal arrives as a normal 200 with no usable content, so it has
          // to be checked rather than assumed away.
          if (final.stop_reason === "refusal") {
            controller.enqueue(
              encoder.encode(
                "\n\nI can't help with that one. Call us on 0800 058 4001 and somebody will."
              )
            );
          }
        } catch (error) {
          console.error("[assistant] stream failed", error);
          controller.enqueue(
            encoder.encode(
              "\n\nSomething went wrong at our end. Please try again, or call 0800 058 4001."
            )
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    // Typed first, so a rate limit is not reported as a bad request.
    if (error instanceof Anthropic.RateLimitError) {
      return bad(429, "The advisor is busy. Try again in a moment.");
    }
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("[assistant] bad credentials");
      return bad(503, "The advisor is not configured correctly.");
    }
    if (error instanceof Anthropic.APIError) {
      console.error("[assistant] api error", error.status, error.message);
      return bad(502, "The advisor is unavailable right now.");
    }
    console.error("[assistant] unexpected", error);
    return bad(500, "Something went wrong.");
  }
}
