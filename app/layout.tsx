import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "RAGForge — Chat With Your Documents, 100% In Your Browser",
  description: "A private RAG playground: paste documents, ask questions, get answers with citations. Local embeddings and vector search run entirely in your browser — no API keys, no uploads.",
  keywords: ["rag playground","chat with documents","local embeddings","vector search","ai in browser","retrieval augmented generation"],
  openGraph: { title: "RAGForge — Chat With Your Documents", description: "Private in-browser RAG with citations. No API keys, nothing uploaded.", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="bg-slate-950 text-slate-100 antialiased">{children}</body></html>);
}
