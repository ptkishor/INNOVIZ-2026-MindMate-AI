// Generates a structured study plan using Gemini via Lovable AI Gateway.
// Returns { tasks: [{date, time, subject, topic, duration_minutes}] }
// deno-lint-ignore-file no-explicit-any

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SYSTEM = `You are an expert study planner for students. Build a realistic,
adaptive day-by-day plan from now until the exam date. Distribute hours,
prioritize weak topics earlier, and add at least one revision pass before exam day.
Return ONLY valid JSON via the tool call. No prose.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });

  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) throw new Error("LOVABLE_API_KEY missing");

    const { subjects, topics, examDate, dailyHours, weakTopics } = await req.json();

    const userPrompt = `Subjects: ${subjects}
Topics to cover: ${topics}
Exam date: ${examDate}
Daily study hours available: ${dailyHours}
Weak topics (revise more): ${weakTopics || "none specified"}
Today's date: ${new Date().toISOString().slice(0, 10)}

Generate a day-by-day study plan with 2-4 sessions per day.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "save_study_plan",
              description: "Save the structured study plan",
              parameters: {
                type: "object",
                properties: {
                  tasks: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        scheduled_date: { type: "string", description: "YYYY-MM-DD" },
                        scheduled_time: { type: "string", description: "HH:MM AM/PM" },
                        subject: { type: "string" },
                        topic: { type: "string" },
                        duration_minutes: { type: "integer" },
                        priority: { type: "integer", description: "1=high,2=med,3=low" },
                      },
                      required: ["scheduled_date", "scheduled_time", "subject", "topic", "duration_minutes", "priority"],
                    },
                  },
                },
                required: ["tasks"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "save_study_plan" } },
      }),
    });

    if (!res.ok) {
      if (res.status === 429)
        return new Response(JSON.stringify({ error: "Rate limit reached." }), {
          status: 429,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      if (res.status === 402)
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      const t = await res.text();
      console.error("study-plan gateway error", res.status, t);
      throw new Error("Plan generation failed");
    }

    const json = await res.json();
    const args = json.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    const parsed = args ? JSON.parse(args) : { tasks: [] };

    return new Response(JSON.stringify(parsed), {
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("study-plan error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }),
      { status: 500, headers: { ...CORS, "Content-Type": "application/json" } },
    );
  }
});
