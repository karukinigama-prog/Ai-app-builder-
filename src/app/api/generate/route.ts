import { NextResponse } from "next/server";
import { generateDemoApp } from "@/lib/templates";
import { generateWithAI, type Provider } from "@/lib/providers";

export const runtime = "nodejs";

type Body = {
  prompt?: string;
  provider?: Provider | "demo";
  apiKey?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const prompt = (body.prompt || "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  const provider = body.provider || "demo";

  // Demo mode: no API key needed.
  if (provider === "demo") {
    const result = generateDemoApp(prompt);
    return NextResponse.json({ html: result.html, mode: "demo", matched: result.matched });
  }

  // Real AI mode: key from request body, or fall back to server env vars.
  const envKey = provider === "gemini" ? process.env.GEMINI_API_KEY : process.env.GROQ_API_KEY;
  const apiKey = (body.apiKey || "").trim() || envKey || "";
  if (!apiKey) {
    return NextResponse.json(
      { error: `No API key provided for ${provider}. Add a free key in Settings or switch to Demo Mode.` },
      { status: 400 }
    );
  }

  try {
    const html = await generateWithAI(provider, prompt, apiKey);
    if (!html.toLowerCase().includes("<html") && !html.toLowerCase().includes("<!doctype")) {
      // Model returned something unexpected; wrap it so the preview still shows content.
      return NextResponse.json({
        html: `<!DOCTYPE html><html><body style="font-family:system-ui;padding:24px">${html}</body></html>`,
        mode: provider,
      });
    }
    return NextResponse.json({ html, mode: provider });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error generating app.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
