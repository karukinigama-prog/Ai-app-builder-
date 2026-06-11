// Pluggable real-AI providers. Both Gemini and Groq offer free-tier API keys.
// Each provider takes the user prompt and returns a complete single-file HTML app.

export type Provider = "gemini" | "groq";

const SYSTEM_PROMPT = `You are an expert front-end engineer. The user describes an app they want.
Respond with a SINGLE, complete, self-contained HTML document that fully implements the request.
Rules:
- Output ONLY the HTML. No markdown fences, no explanations, no commentary.
- Inline all CSS in a <style> tag and all JS in a <script> tag. Do not reference external files.
- Avoid external network requests/CDNs unless absolutely necessary; prefer vanilla HTML/CSS/JS.
- Make it visually polished, responsive, and immediately functional.
- Start the response with <!DOCTYPE html>.`;

function stripFences(text: string): string {
  let t = text.trim();
  // Remove ```html ... ``` or ``` ... ``` wrappers if the model added them.
  const fence = t.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const idx = t.toLowerCase().indexOf("<!doctype html");
  if (idx > 0) t = t.slice(idx);
  return t.trim();
}

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const model = "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("");
  if (!text) throw new Error("Gemini returned an empty response.");
  return stripFences(text);
}

async function callGroq(prompt: string, apiKey: string): Promise<string> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 8192,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Groq API error (${res.status}): ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  const text: string | undefined = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq returned an empty response.");
  return stripFences(text);
}

export async function generateWithAI(provider: Provider, prompt: string, apiKey: string): Promise<string> {
  if (provider === "gemini") return callGemini(prompt, apiKey);
  if (provider === "groq") return callGroq(prompt, apiKey);
  throw new Error(`Unknown provider: ${provider}`);
}
