// MindMate AI smart router
// - Detects intent from user message (study vs emotional)
// - Routes to Gemini (Lovable AI Gateway) for study/academic
// - Routes to Grok (xAI) for emotional support
// - Returns the assistant reply + which model was used + detected mood
// deno-lint-ignore-file no-explicit-any

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const STUDY_KEYWORDS = [
  "study", "syllabus", "exam", "homework", "assignment", "question", "explain",
  "solve", "math", "physics", "chemistry", "biology", "history", "english",
  "science", "computer", "programming", "code", "algorithm", "formula",
  "topic", "chapter", "revision", "revise", "plan", "schedule", "test",
  "quiz", "lecture", "notes", "learn", "understand", "concept", "theorem",
];

const EMOTION_KEYWORDS = [
  "stressed", "stress", "tired", "exhausted", "burnout", "burned out",
  "sad", "depressed", "depression", "anxious", "anxiety", "worried",
  "overwhelmed", "lonely", "alone", "scared", "afraid", "nervous",
  "frustrated", "angry", "upset", "cry", "crying", "hopeless", "lost",
  "demotivated", "motivation", "feel", "feeling", "mood", "give up",
  "can't", "cannot do", "too much", "panic", "hate", "fail", "failure",
];

const STRESS_KEYWORDS = [
  "stressed", "stress", "burnout", "burned out", "overwhelmed", "panic",
  "exhausted", "anxious", "anxiety", "depressed", "hopeless", "give up",
];

function detectIntent(message: string): {
  intent: "study" | "emotional";
  mood: { label: string; score: number; isStressed: boolean } | null;
} {
  const lower = message.toLowerCase();
  const emotionScore = EMOTION_KEYWORDS.filter((k) => lower.includes(k)).length;
  const studyScore = STUDY_KEYWORDS.filter((k) => lower.includes(k)).length;

  const isStressed = STRESS_KEYWORDS.some((k) => lower.includes(k));
  let mood: { label: string; score: number; isStressed: boolean } | null = null;

  if (emotionScore > 0) {
    if (isStressed) mood = { label: "Stressed", score: 1, isStressed: true };
    else if (lower.match(/sad|down|low|depress/))
      mood = { label: "Low", score: 2, isStressed: false };
    else mood = { label: "Okay", score: 3, isStressed: false };
  }

  // Emotional wins ties; pure study question goes to Gemini
  const intent: "study" | "emotional" =
    emotionScore > studyScore ? "emotional" : "study";

  return { intent, mood };
}

const GEMINI_SYSTEM = `You are MindMate Study, an AI tutor for students.
Be concise, structured, and encouraging. When asked to plan or schedule,
return clear daily breakdowns. Use bullet points and short paragraphs.
Always assume the student is preparing for exams under time pressure.`;

const GROK_SYSTEM = `You are MindMate Companion, a warm, empathetic friend for students.
The student is sharing how they feel. Validate their emotions first, never
lecture. Offer one small, doable next step (a 2-min breath, a short walk,
journaling one sentence). Keep replies under 120 words. Never give medical
advice; if they describe self-harm or crisis, gently suggest contacting
a trusted adult or local helpline.`;

async function callGemini(messages: any[]) {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) throw new Error("LOVABLE_API_KEY not configured");

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [{ role: "system", content: GEMINI_SYSTEM }, ...messages],
    }),
  });

  if (!res.ok) {
    if (res.status === 429)
      throw new Response(
        JSON.stringify({ error: "Rate limit reached. Try again in a moment." }),
        { status: 429, headers: { ...CORS, "Content-Type": "application/json" } },
      );
    if (res.status === 402)
      throw new Response(
        JSON.stringify({ error: "AI credits exhausted. Add funds in Workspace settings." }),
        { status: 402, headers: { ...CORS, "Content-Type": "application/json" } },
      );
    const t = await res.text();
    console.error("Gemini gateway error", res.status, t);
    throw new Error("Gemini call failed");
  }

  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? "";
}

async function callGrok(messages: any[]) {
  const apiKey = Deno.env.get("XAI_API_KEY");
  if (!apiKey) {
    // Soft fallback so demo never breaks if key missing
    console.warn("XAI_API_KEY missing, falling back to Gemini for emotional reply");
    return await callGemini([
      { role: "system", content: GROK_SYSTEM },
      ...messages,
    ]);
  }

  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "grok-2-latest",
      messages: [{ role: "system", content: GROK_SYSTEM }, ...messages],
      temperature: 0.8,
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    console.error("Grok error", res.status, t);
    // Fallback to Gemini with warm prompt so chat keeps working
    return await callGemini([
      { role: "system", content: GROK_SYSTEM },
      ...messages,
    ]);
  }

  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });

  try {
    const body = await req.json();
    const { messages, forceModel } = body as {
      messages: { role: "user" | "assistant"; content: string }[];
      forceModel?: "gemini" | "grok";
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages required" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const detection = lastUser
      ? detectIntent(lastUser.content)
      : { intent: "study" as const, mood: null };

    const model = forceModel ?? (detection.intent === "emotional" ? "grok" : "gemini");
    const reply =
      model === "grok" ? await callGrok(messages) : await callGemini(messages);

    return new Response(
      JSON.stringify({
        reply,
        model,
        intent: detection.intent,
        mood: detection.mood,
      }),
      { headers: { ...CORS, "Content-Type": "application/json" } },
    );
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("ai-router error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...CORS, "Content-Type": "application/json" } },
    );
  }
});
