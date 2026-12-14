export interface Doc { id: string; title: string; text: string; }
export interface Chunk { id: string; docTitle: string; text: string; vector: Record<string, number>; }
export interface Hit { chunk: Chunk; score: number; }
const STOP = new Set("the a an and or of to in is are was were for on with as by at from this that it be can you your i we they he she what how when where which who why do does did not no yes if then than so such into about over under more most other some any only own same too very just".split(" "));
export const tokenize = (s: string): string[] => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 2 && !STOP.has(w));
export function chunkText(text: string, size = 420): string[] {
  const sentences = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+|\S[^.!?]*$/g) || [text];
  const chunks: string[] = []; let cur = "";
  for (const s of sentences) {
    if ((cur + " " + s).trim().length > size && cur) { chunks.push(cur.trim()); cur = s; }
    else cur = (cur + " " + s).trim();
  }
  if (cur) chunks.push(cur.trim());
  return chunks.filter(Boolean);
}
export function buildIndex(docs: Doc[]): Chunk[] {
  const raw: { docTitle: string; text: string; tokens: string[] }[] = [];
  docs.forEach(d => chunkText(d.text).forEach(t => raw.push({ docTitle: d.title, text: t, tokens: tokenize(t) })));
  const df: Record<string, number> = {};
  raw.forEach(r => new Set(r.tokens).forEach(w => df[w] = (df[w] || 0) + 1));
  const N = Math.max(1, raw.length);
  return raw.map((r, i) => {
    const tf: Record<string, number> = {};
    r.tokens.forEach(w => tf[w] = (tf[w] || 0) + 1);
    const vector: Record<string, number> = {};
    Object.entries(tf).forEach(([w, c]) => vector[w] = (c / Math.max(1, r.tokens.length)) * Math.log(1 + N / (df[w] || 1)));
    return { id: `c${i}`, docTitle: r.docTitle, text: r.text, vector };
  });
}
const norm = (v: Record<string, number>) => Math.sqrt(Object.values(v).reduce((a, b) => a + b * b, 0)) || 1;
export function search(index: Chunk[], query: string, topK = 4): Hit[] {
  const qTokens = tokenize(query);
  if (!qTokens.length || !index.length) return [];
  const q: Record<string, number> = {};
  qTokens.forEach(w => q[w] = (q[w] || 0) + 1);
  return index.map(chunk => {
    let dot = 0;
    Object.entries(q).forEach(([w, c]) => dot += c * (chunk.vector[w] || 0));
    return { chunk, score: dot / (norm(q) * norm(chunk.vector)) };
  }).filter(h => h.score > 0).sort((a, b) => b.score - a.score).slice(0, topK);
}
export function answer(query: string, hits: Hit[]): string {
  if (!hits.length) return "I couldn't find anything about that in your documents. Try adding more text or rephrasing the question.";
  const q = new Set(tokenize(query));
  const sentences: { s: string; score: number; src: string }[] = [];
  hits.forEach(h => (h.chunk.text.match(/[^.!?]+[.!?]+/g) || [h.chunk.text]).forEach(s => {
    const overlap = tokenize(s).filter(w => q.has(w)).length;
    sentences.push({ s: s.trim(), score: overlap + h.score, src: h.chunk.docTitle });
  }));
  const best = sentences.sort((a, b) => b.score - a.score).slice(0, 3);
  return best.map(b => `${b.s} [${b.src}]`).join(" ");
}
export const SAMPLE_DOCS: Doc[] = [
  { id: "d1", title: "Company Handbook", text: "Remote work policy: Employees may work remotely up to three days per week with manager approval. Core hours are 10am to 4pm in your local timezone, and everyone must be reachable on Slack during core hours. Annual leave is 20 days per year plus public holidays. Leave requests should be submitted at least two weeks in advance through the HR portal. Sick leave does not require a doctor note for the first two days. The company provides a laptop, a monitor, and a yearly learning budget of 1000 dollars for courses and conferences." },
  { id: "d2", title: "Product FAQ", text: "Pricing: The Starter plan costs 12 dollars per user per month and includes unlimited projects. The Pro plan costs 29 dollars per user per month and adds advanced analytics, priority support, and custom roles. You can cancel anytime from Settings, and refunds are available within 30 days of purchase. Data is encrypted in transit with TLS and at rest with AES-256. We offer a free 14 day trial with no credit card required. Integrations include Slack, GitHub, Google Drive, and Zapier." },
  { id: "d3", title: "Engineering Guide", text: "Our stack is Next.js with TypeScript on the frontend and Node.js services backed by PostgreSQL. Deployments happen automatically when code merges to the main branch, after CI passes lint, type checks, and unit tests. Feature flags should guard risky releases so they can be rolled back instantly. Database migrations must be backward compatible and reviewed by two engineers. On-call rotations run weekly, and incidents are documented in postmortems within 48 hours." },
];
