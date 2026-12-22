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
      const { data } = await fetchWithAuth("/ai/chat", { method: "POST", body: JSON.stringify({ messages: next.slice(-19) }) });
      setMessages([...next, { role: "model", text: data.reply }]);
    } catch (err) {
      setMessages(messages);
      setText(question);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-3 p-4 md:p-8">
      <button type="button" onClick={() => window.history.back()} className="self-start text-sm font-semibold text-primary">Back</button>
      <h1 className="text-2xl font-bold">AI assistant</h1>
      <div className="min-h-64 space-y-3 rounded-2xl border bg-white p-4 text-sm" aria-live="polite">
        {messages.length === 0 && <p className="text-slate-500">Ask how to sort your waste, what a pickup costs, or which areas we serve.</p>}
        {messages.map((m, i) => (
          <p key={i} className={`whitespace-pre-wrap rounded-xl p-3 ${m.role === "user" ? "ml-8 bg-primary text-white" : "mr-8 bg-ivory"}`}>{m.text}</p>
        ))}
        {busy && <p className="text-slate-500">Thinking...</p>}
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <form onSubmit={ask} className="flex gap-2">
        <input className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm" aria-label="Your question" placeholder="Type your question" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
        <button disabled={busy} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Send</button>
      </form>
    </main>
  );
}
