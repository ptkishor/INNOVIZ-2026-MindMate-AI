import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, BookOpen, Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../integrations/supabase/AuthContext";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — MindMate AI" },
      { name: "description", content: "Chat with your AI tutor and emotional support companion. Smart routing between Gemini and Grok." },
    ],
  }),
  component: ChatPage,
});

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  created_at?: string;
}

function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load history
  useEffect(() => {
    if (!user) return;
    supabase
      .from("chat_messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(50)
      .then(({ data }) => {
        if (data) setMessages(data as any);
      });
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text: string) => {
    if (!text.trim() || !user || busy) return;
    setBusy(true);

    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    // Persist user message
    await supabase.from("chat_messages").insert({
      user_id: user.id,
      role: "user",
      content: text,
    });

    try {
      const history = [...messages, userMsg].slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const { data, error } = await supabase.functions.invoke("ai-router", {
        body: { messages: history },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const reply: Msg = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.reply,
        model: data.model,
      };
      setMessages((m) => [...m, reply]);

      await supabase.from("chat_messages").insert({
        user_id: user.id,
        role: "assistant",
        content: data.reply,
        model: data.model,
      });

      // Mood detection
      if (data.mood) {
        await supabase.from("mood_logs").insert({
          user_id: user.id,
          mood: data.mood.label,
          score: data.mood.score,
          note: text.slice(0, 200),
        });
        if (data.mood.isStressed) {
          setRecovery(true);
          await supabase.from("profiles").update({ recovery_mode: true }).eq("user_id", user.id);
          toast("Recovery Mode activated 🧘", {
            description: "We've detected stress — switching to a lighter plan.",
          });
        }
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Chat failed");
    } finally {
      setBusy(false);
    }
  };

  const suggestions = [
    { icon: BookOpen, label: "Help me plan my exam revision", color: "gradient-primary" },
    { icon: Sparkles, label: "Explain Newton's third law simply", color: "gradient-wellness" },
    { icon: Heart, label: "I feel stressed about my exams", color: "gradient-warm" },
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">AI Chat</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-3 w-3" />
            Smart routing — Gemini for study, Grok for support
          </p>
        </div>
        {recovery && (
          <span className="rounded-full bg-streak/20 px-3 py-1 text-xs font-semibold text-streak-foreground">
            🧘 Recovery Mode
          </span>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto rounded-2xl bg-card p-4 shadow-card"
      >
        {messages.length === 0 && !busy && (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
              <Sparkles className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Hi! I'm MindMate 👋
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Ask about study or share how you feel — I'll pick the right AI.
              </p>
            </div>
            <div className="grid w-full max-w-md gap-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => send(s.label)}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 text-left text-sm text-foreground transition hover:bg-accent"
                >
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.color}`}>
                    <s.icon className="h-4 w-4 text-primary-foreground" />
                  </div>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "gradient-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {m.role === "assistant" && m.model && (
                  <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase opacity-60">
                    {m.model === "grok" ? (
                      <><Heart className="h-3 w-3" /> Grok · Companion</>
                    ) : (
                      <><BookOpen className="h-3 w-3" /> Gemini · Tutor</>
                    )}
                  </div>
                )}
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {busy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="rounded-2xl bg-secondary px-4 py-3">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          </motion.div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-4 flex gap-2 rounded-2xl bg-card p-2 shadow-card"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything — study help or how you feel…"
          className="flex-1 rounded-xl bg-transparent px-3 py-2 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-primary-foreground disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
