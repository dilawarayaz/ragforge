"use client";
import { useMemo, useState } from "react";
import { Doc, SAMPLE_DOCS, buildIndex, search, answer, Hit } from "../lib/rag";

interface Msg { role: "user" | "ai"; text: string; hits?: Hit[]; }
const SUGGESTIONS = ["How much does the Pro plan cost?", "How many remote days per week?", "What is the refund policy?", "How do deployments work?"];

export default function Home() {
  const [docs, setDocs] = useState<Doc[]>(SAMPLE_DOCS);
  const [title, setTitle] = useState(""); const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "Hi! I indexed 3 sample documents locally. Ask me anything about them — or paste your own document on the left. Nothing leaves your browser. 🔒" }]);
  const index = useMemo(() => buildIndex(docs), [docs]);

  const ask = (question: string) => {
    const query = question.trim(); if (!query) return;
    const hits = search(index, query);
    setMsgs(m => [...m, { role: "user", text: query }, { role: "ai", text: answer(query, hits), hits }]);
    setQ("");
  };
  const addDoc = () => {
    if (!text.trim()) return;
    setDocs(d => [...d, { id: Math.random().toString(36).slice(2), title: title.trim() || `Document ${d.length + 1}`, text: text.trim() }]);
    setTitle(""); setText("");
    setMsgs(m => [...m, { role: "ai", text: "Document added and indexed locally. Ask me about it!" }]);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold">🤖 RAGForge</h1>
        <p className="text-slate-400 mt-2 max-w-2xl mx-auto">Chat with your documents — privately. Chunking, local embeddings and vector search run <b className="text-slate-200">100% in your browser</b>. No API keys, no uploads, answers come with citations.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          {["🧠 Local embeddings","🔍 Vector search","📌 Cited answers","🔒 Zero uploads"].map(b => <span key={b} className="rounded-full bg-violet-900/50 text-violet-200 px-3 py-1">{b}</span>)}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-2 rounded-2xl bg-slate-900/60 border border-slate-800 p-5 h-fit">
          <h2 className="font-semibold">📚 Knowledge base <span className="text-slate-500 text-sm">({docs.length} docs · {index.length} chunks)</span></h2>
          <div className="space-y-2 mt-3">
            {docs.map(d => (
              <div key={d.id} className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-sm">
                <span className="truncate">{d.title}</span>
                <span className="text-slate-500 text-xs ml-auto">{d.text.split(/\s+/).length} words</span>
                <button onClick={() => setDocs(ds => ds.filter(x => x.id !== d.id))} className="text-red-300 px-1">✕</button>
              </div>
            ))}
          </div>
          <input className="w-full mt-4 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-violet-400" placeholder="Document title" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="w-full mt-2 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-violet-400" rows={6} placeholder="Paste document text here — a policy, FAQ, notes, anything…" value={text} onChange={e => setText(e.target.value)} />
          <button onClick={addDoc} className="mt-3 w-full rounded-lg bg-violet-600 py-2.5 font-medium hover:bg-violet-500">＋ Add &amp; index document</button>
          <p className="text-xs text-slate-500 mt-3">How it works: text is split into chunks → each chunk becomes a TF-IDF embedding vector → your question is embedded the same way → cosine similarity finds the closest chunks → the answer is composed from them with citations.</p>
        </section>

        <section className="lg:col-span-3 rounded-2xl bg-slate-900/60 border border-slate-800 p-5 flex flex-col">
          <h2 className="font-semibold mb-3">💬 Ask your documents</h2>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[520px] pr-1">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <div className={`inline-block max-w-[90%] rounded-2xl px-4 py-3 text-sm text-left ${m.role === "user" ? "bg-violet-600 text-white" : "bg-slate-800 text-slate-100"}`}>{m.text}</div>
                {m.hits && m.hits.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {m.hits.map(h => (
                      <div key={h.chunk.id} className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-400">
                        <span className="text-violet-300 font-medium">{h.chunk.docTitle}</span> · similarity {(h.score * 100).toFixed(0)}%
                        <div className="mt-1 line-clamp-2">{h.chunk.text}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {SUGGESTIONS.map(s => <button key={s} onClick={() => ask(s)} className="rounded-full bg-slate-800 px-3 py-1.5 text-xs hover:bg-slate-700">{s}</button>)}
          </div>
          <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); ask(q); }}>
            <input className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm outline-none focus:border-violet-400" placeholder="Ask a question about your documents…" value={q} onChange={e => setQ(e.target.value)} />
            <button className="rounded-lg bg-violet-600 px-5 font-medium hover:bg-violet-500">Ask</button>
          </form>
        </section>
      </div>
      <footer className="text-center text-slate-500 text-sm mt-10">Built with Next.js, TypeScript and Tailwind CSS · Retrieval-Augmented Generation, entirely client-side</footer>
    </main>
  );
}
