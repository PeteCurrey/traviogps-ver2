"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The storefront advisor.
 *
 * Deliberately modest. It answers questions about what to buy, and it hides
 * itself entirely when the server has no API key, so the store is never
 * showing a chat window that cannot reply.
 *
 * Replies stream as plain text. Links are the only markup the model is asked
 * for, and they are parsed into real elements rather than injected as HTML,
 * because the text ultimately originates from a model and
 * dangerouslySetInnerHTML on model output is how a storefront ends up serving
 * somebody else's script.
 */

interface Turn {
  role: "user" | "assistant";
  content: string;
}

const OPENERS = [
  "Which tracker suits a motorhome?",
  "My insurer wants a Thatcham S5. What do I need?",
  "Can I fit one myself?",
];

export function StoreAssistant() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /**
   * Null until the probe answers, so nothing is drawn before we know whether
   * the advisor can reply. False hides it for good.
   */
  const [available, setAvailable] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Ask once whether the server can answer, before offering to.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/assistant")
      .then((r) => (r.ok ? r.json() : { configured: false }))
      .then((d) => !cancelled && setAvailable(Boolean(d?.configured)))
      .catch(() => !cancelled && setAvailable(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, busy]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;

    const next: Turn[] = [...turns, { role: "user", content: question }];
    setTurns(next);
    setDraft("");
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      if (response.status === 503) {
        // Key removed or broken since the probe: stop offering it.
        setAvailable(false);
        setOpen(false);
        return;
      }
      if (!response.ok || !response.body) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? "The advisor is unavailable right now.");
        return;
      }

      // Show the reply as it arrives rather than after it finishes.
      setTurns([...next, { role: "assistant", content: "" }]);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setTurns([...next, { role: "assistant", content: reply }]);
      }
    } catch {
      setError("We could not reach the advisor. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (available !== true) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 r-card border border-av-line bg-av-panel px-4 py-3 text-sm font-light text-av-ivory shadow-lg transition-colors hover:border-av-accent"
        >
          <MessageCircle className="h-4 w-4 text-av-accent" />
          Ask about a tracker
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[32rem] w-[min(24rem,calc(100vw-3rem))] flex-col r-card border border-av-line bg-av-canvas shadow-2xl">
          <header className="flex items-center justify-between border-b border-av-line px-4 py-3">
            <div>
              <p className="text-sm font-light text-av-ivory">Travio advisor</p>
              <p className="text-[11px] font-light text-av-mist">
                Answers from our catalogue only
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close the advisor"
              className="text-av-mist transition-colors hover:text-av-ivory"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {turns.length === 0 && (
              <div className="space-y-3">
                <p className="text-xs font-light leading-relaxed text-av-mist">
                  Tell me what the vehicle is and what you are worried about, and I will
                  say which of our products fits. I can&rsquo;t see your orders, and for
                  anything about one of those the number is 0800 058 4001.
                </p>
                <div className="space-y-2">
                  {OPENERS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => send(q)}
                      className="w-full r-card border border-av-line px-3 py-2 text-left text-xs font-light text-av-mist transition-colors hover:border-av-accent hover:text-av-ivory"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {turns.map((turn, i) => (
              <div
                key={i}
                className={cn(
                  "text-xs font-light leading-relaxed",
                  turn.role === "user" ? "text-av-ivory" : "text-av-mist"
                )}
              >
                {turn.role === "user" ? (
                  <p className="r-card border border-av-line bg-av-panel px-3 py-2">
                    {turn.content}
                  </p>
                ) : (
                  <Rendered text={turn.content} />
                )}
              </div>
            ))}

            {busy && turns[turns.length - 1]?.role === "user" && (
              <p className="text-xs font-light text-av-mist">Thinking</p>
            )}

            {error && (
              <p className="r-card border border-av-warn/40 bg-av-warn/10 px-3 py-2 text-xs font-light text-av-warn">
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            className="flex items-center gap-2 border-t border-av-line px-3 py-3"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="What are you trying to protect?"
              maxLength={1500}
              className="flex-1 bg-transparent text-xs font-light text-av-ivory placeholder:text-av-mist focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Send"
              className="text-av-accent transition-opacity disabled:opacity-30"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

/**
 * Renders the reply, turning markdown links into real links.
 *
 * Only internal paths become links. A model that has been told to link to
 * /store/p/... should only ever produce those, but "should" is not a security
 * property, so anything else is left as plain text rather than trusted into an
 * href.
 */
function Rendered({ text }: { text: string }) {
  const paragraphs = text.split(/\n{2,}/).filter(Boolean);

  return (
    <div className="space-y-2">
      {paragraphs.map((para, pi) => {
        const parts: React.ReactNode[] = [];
        const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
        let last = 0;
        let match: RegExpExecArray | null;

        while ((match = pattern.exec(para)) !== null) {
          if (match.index > last) parts.push(para.slice(last, match.index));
          const [, label, href] = match;
          if (href.startsWith("/")) {
            parts.push(
              <Link
                key={`${pi}-${match.index}`}
                href={href}
                className="text-av-accent underline underline-offset-2"
              >
                {label}
              </Link>
            );
          } else {
            parts.push(label);
          }
          last = match.index + match[0].length;
        }
        if (last < para.length) parts.push(para.slice(last));

        return <p key={pi}>{parts}</p>;
      })}
    </div>
  );
}
