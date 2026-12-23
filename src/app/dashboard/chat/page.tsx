"use client";

import { useState } from "react";
import { fetchWithAuth } from "@/services/api";

type Message = { role: "user" | "model"; text: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = text.trim();
    if (!question || busy) return;

    const next: Message[] = [...messages, { role: "user", text: question }];
    setMessages(next);
    setText("");
    setError("");
    setBusy(true);

    try {
      const { data } = await fetchWithAuth("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ messages: next.slice(-20).filter((message, index, history) => !(index === 0 && message.role === "model" && history.length > 1)) }),
      });
      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        throw new Error("The assistant returned an empty response. Please try again.");
      }
      setMessages([...next, { role: "model", text: data.reply }]);
    } catch (err) {
      setMessages(messages);
      setText(question);
      setError(err instanceof Error ? err.message : "Unable to reach the assistant. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-3 p-4 md:p-8">
      <button type="button" onClick={() => window.history.back()} className="self-start text-sm font-semibold text-primary">Back</button>
      <div>
        <h1 className="text-2xl font-bold">GreenLoop Waste Assistant</h1>
        <p className="mt-1 text-sm text-slate-600">Ask about sorting, recycling, accepted waste, or how collection works.</p>
      </div>
      <div className="min-h-64 space-y-3 rounded-2xl border bg-white p-4 text-sm" aria-live="polite" aria-label="Chat messages">
        {messages.length === 0 && (
          <div className="space-y-2 text-slate-600">
            <p className="font-medium text-slate-800">Hi! I can help you recycle more confidently. ♻️</p>
            <p>Try asking:</p>
            <ul className="list-inside list-disc space-y-1">
              <li>Which category does a plastic bottle belong to?</li>
              <li>How is paper recycled?</li>
              <li>What waste does GreenLoop accept?</li>
              <li>How do I request a collection?</li>
            </ul>
            <p className="pt-1 text-xs">I can explain recycling, but I cannot view your personal collection or payment records.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <p key={i} className={`min-w-0 max-w-full break-words [overflow-wrap:anywhere] whitespace-pre-wrap rounded-xl p-3 ${m.role === "user" ? "ml-8 bg-primary text-white" : "mr-8 bg-ivory"}`}>
            {m.text}
          </p>
        ))}
        {busy && (
          <p role="status" className="mr-8 min-w-0 max-w-full break-words [overflow-wrap:anywhere] rounded-xl bg-ivory p-3 text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              GreenLoop Assistant is thinking…
            </span>
          </p>
        )}
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={ask} className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm"
          aria-label="Your question"
          placeholder="Ask a recycling question…"
          maxLength={4000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={busy}
        />
        <button type="submit" disabled={busy || !text.trim()} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? "Sending…" : "Send"}
        </button>
      </form>
    </main>
  );
}
