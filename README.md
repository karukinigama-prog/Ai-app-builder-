# ✦ Spark — AI App Builder

Describe an app in plain words and Spark builds a working, single-file web app you can **preview, copy, and download** — instantly.

Think "Replit / Lovable / Bolt", but it runs **free out of the box**:

- **Demo Mode (no API key, 100% free):** a smart template generator detects what you asked for (todo app, calculator, timer, counter, notes, portfolio, quiz, landing page, …) and produces a complete app.
- **Real AI Mode (free-tier key):** plug in a free **Google Gemini** or **Groq** API key to generate fully custom apps with a real LLM.

## Features

- Prompt box + example chips to generate apps in one click
- Live preview in a sandboxed iframe
- Code view with **Copy**, **Download** (`app.html`), and **Open in new tab**
- Generation history
- Provider/API-key settings stored only in your browser (`localStorage`)

## Getting a free API key (optional)

| Provider | Where | Notes |
| --- | --- | --- |
| Google Gemini | https://aistudio.google.com/apikey | Free tier, no credit card |
| Groq | https://console.groq.com/keys | Free and very fast |

Paste the key into **Settings** in the app. Keys never leave your browser except to call the chosen provider directly. You can also set `GEMINI_API_KEY` / `GROQ_API_KEY` as server env vars instead.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

Build for production:

```bash
npm run build
npm run start
```

## How it works

```
src/
  app/
    page.tsx              # UI: prompt, preview, code, history, settings
    api/generate/route.ts # POST { prompt, provider, apiKey } -> { html }
  lib/
    templates.ts          # Demo-mode keyword template generator (no key)
    providers.ts          # Gemini / Groq calls (real AI mode)
```

The API route returns a self-contained HTML document. In Demo Mode it comes from `templates.ts`; in AI Mode the LLM is prompted to return one complete HTML file, which is sanitized and rendered.

## Tech

Next.js (App Router) · React · TypeScript · Tailwind CSS
