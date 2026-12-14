# RAGForge — Chat With Your Documents, 100% In Your Browser

**Live demo:** https://ragforge-dilawars-projects-825d5766.vercel.app/

A private Retrieval-Augmented Generation (RAG) playground. Paste your documents, ask questions, and get answers with citations — chunking, local TF-IDF embeddings and cosine vector search all run entirely in your browser. No API keys, no sign-up, nothing is uploaded.

## Features
- 📚 Knowledge base: 3 sample documents pre-indexed, add/remove your own
- 🧠 Local embeddings: documents are chunked and embedded as TF-IDF vectors client-side
- 🔍 Vector search: your question is embedded the same way; cosine similarity ranks chunks
- 📌 Cited answers: composed from the closest chunks, each source shown with its similarity score
- 🔎 Source explorer: see exactly which chunks matched and why
- 🔒 Zero uploads: your text never leaves the device

## Tech stack
Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS. Fully client-side, no backend, no API keys.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Tests
```bash
node --experimental-strip-types test-lib.mts
```
