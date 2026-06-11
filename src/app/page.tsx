"use client";

import { useEffect, useRef, useState } from "react";

type Provider = "demo" | "gemini" | "groq";
type HistoryItem = { id: number; prompt: string; html: string; mode: string };

const EXAMPLES = [
  "A todo list app with checkboxes",
  "A calculator with a dark theme",
  "A pomodoro timer (25 min)",
  "A landing page for a coffee startup",
  "A personal portfolio page",
  "A 3-question quiz about web dev",
];

const PROVIDER_INFO: Record<Provider, { label: string; keyUrl?: string; help?: string }> = {
  demo: { label: "Demo Mode (free, no key)" },
  gemini: { label: "Google Gemini (free key)", keyUrl: "https://aistudio.google.com/apikey", help: "Free tier, no credit card needed." },
  groq: { label: "Groq (free key, fast)", keyUrl: "https://console.groq.com/keys", help: "Free and very fast." },
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<Provider>("demo");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [current, setCurrent] = useState<HistoryItem | null>(null);
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [showSettings, setShowSettings] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Load persisted settings after mount (kept in an effect to avoid SSR/CSR
  // hydration mismatches, since localStorage is only available in the browser).
  useEffect(() => {
    const p = localStorage.getItem("provider") as Provider | null;
    const k = localStorage.getItem("apiKey");
    /* eslint-disable react-hooks/set-state-in-effect */
    if (p) setProvider(p);
    if (k) setApiKey(k);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    localStorage.setItem("provider", provider);
  }, [provider]);

  useEffect(() => {
    localStorage.setItem("apiKey", apiKey);
  }, [apiKey]);

  async function generate(text: string) {
    const value = text.trim();
    if (!value || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: value, provider, apiKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed.");
      const item: HistoryItem = { id: Date.now(), prompt: value, html: data.html, mode: data.mode };
      setHistory((h) => [item, ...h]);
      setCurrent(item);
      setTab("preview");
      setPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!current) return;
    const blob = new Blob([current.html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "app.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyCode() {
    if (current) navigator.clipboard.writeText(current.html);
  }

  function openInNewTab() {
    if (!current) return;
    const blob = new Blob([current.html], { type: "text/html" });
    window.open(URL.createObjectURL(blob), "_blank");
  }

  const needsKey = provider !== "demo" && !apiKey;

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">✦</span>
          <span className="text-lg font-bold">Spark</span>
          <span className="hidden text-sm text-slate-400 sm:inline">— AI App Builder</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
            {PROVIDER_INFO[provider].label}
          </span>
          <button
            onClick={() => setShowSettings((s) => !s)}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium hover:bg-slate-700"
          >
            ⚙ Settings
          </button>
        </div>
      </header>

      {/* Settings panel */}
      {showSettings && (
        <div className="border-b border-slate-800 bg-slate-900 px-5 py-4">
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            <label className="text-sm font-medium">AI Provider</label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PROVIDER_INFO) as Provider[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setProvider(p)}
                  className={`rounded-lg px-3 py-1.5 text-sm ${
                    provider === p ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {PROVIDER_INFO[p].label}
                </button>
              ))}
            </div>
            {provider !== "demo" && (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">API Key</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={`Paste your ${provider} API key`}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <p className="text-xs text-slate-400">
                  {PROVIDER_INFO[provider].help}{" "}
                  <a href={PROVIDER_INFO[provider].keyUrl} target="_blank" rel="noreferrer" className="text-indigo-400 underline">
                    Get a free key →
                  </a>{" "}
                  Stored only in your browser.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main body */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Left: prompt + history */}
        <div className="flex w-full flex-col border-b border-slate-800 md:w-[380px] md:border-b-0 md:border-r">
          <div className="p-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) generate(prompt);
              }}
              placeholder="Describe the app you want to build... (Ctrl+Enter to generate)"
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm outline-none focus:border-indigo-500"
            />
            {needsKey && (
              <p className="mt-2 text-xs text-amber-400">
                Add your {provider} API key in Settings, or switch to Demo Mode.
              </p>
            )}
            <button
              onClick={() => generate(prompt)}
              disabled={loading || !prompt.trim()}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? "Building..." : "✨ Generate App"}
            </button>
            {error && <p className="mt-2 rounded-lg bg-red-950 p-2 text-xs text-red-300">{error}</p>}

            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-slate-400">Try an example:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => generate(ex)}
                    disabled={loading}
                    className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:border-indigo-500 hover:text-white disabled:opacity-50"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {history.length > 0 && (
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-slate-800 p-4">
              <p className="mb-2 text-xs font-medium text-slate-400">History</p>
              <div className="flex flex-col gap-2">
                {history.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => {
                      setCurrent(h);
                      setTab("preview");
                    }}
                    className={`truncate rounded-lg px-3 py-2 text-left text-sm ${
                      current?.id === h.id ? "bg-indigo-600/20 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {h.prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: preview / code */}
        <div className="flex min-h-0 flex-1 flex-col">
          {current ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
                <div className="flex gap-1">
                  <button
                    onClick={() => setTab("preview")}
                    className={`rounded-lg px-3 py-1 text-sm ${tab === "preview" ? "bg-slate-800 text-white" : "text-slate-400"}`}
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => setTab("code")}
                    className={`rounded-lg px-3 py-1 text-sm ${tab === "code" ? "bg-slate-800 text-white" : "text-slate-400"}`}
                  >
                    Code
                  </button>
                </div>
                <div className="flex gap-2">
                  <button onClick={openInNewTab} className="rounded-lg bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700">
                    Open ↗
                  </button>
                  <button onClick={copyCode} className="rounded-lg bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700">
                    Copy
                  </button>
                  <button onClick={download} className="rounded-lg bg-slate-800 px-3 py-1 text-xs hover:bg-slate-700">
                    Download
                  </button>
                </div>
              </div>
              {tab === "preview" ? (
                <iframe
                  ref={iframeRef}
                  title="preview"
                  srcDoc={current.html}
                  sandbox="allow-scripts allow-modals"
                  className="min-h-0 flex-1 bg-white"
                />
              ) : (
                <pre className="min-h-0 flex-1 overflow-auto bg-slate-950 p-4 text-xs text-slate-300">
                  <code>{current.html}</code>
                </pre>
              )}
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="text-5xl">✦</div>
              <h1 className="mt-4 text-2xl font-bold">Build an app from a prompt</h1>
              <p className="mt-2 max-w-md text-slate-400">
                Describe what you want in plain words and Spark generates a working app you can preview, edit, and download.
                Works free in Demo Mode — add a free Gemini or Groq key for full AI generation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
