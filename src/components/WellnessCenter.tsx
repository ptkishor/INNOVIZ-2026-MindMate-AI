import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Wind, Sun, Coffee, Leaf, Activity } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../integrations/supabase/AuthContext";

const moods = [
  { emoji: "😊", label: "Great", value: 5 },
  { emoji: "🙂", label: "Good", value: 4 },
  { emoji: "😐", label: "Okay", value: 3 },
  { emoji: "😔", label: "Low", value: 2 },
  { emoji: "😰", label: "Stressed", value: 1 },
];

const exercises = [
  { icon: Wind, title: "Box Breathing", duration: "4 min", description: "Inhale, hold, exhale, hold — 4 seconds each" },
  { icon: Leaf, title: "Body Scan", duration: "8 min", description: "Progressive relaxation from head to toe" },
  { icon: Sun, title: "Gratitude Journal", duration: "5 min", description: "Write 3 things you're grateful for" },
  { icon: Coffee, title: "Mindful Break", duration: "10 min", description: "Step away, stretch, hydrate" },
];

export function WellnessCenter() {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [weekMoods, setWeekMoods] = useState<{ day: string; value: number | null }[]>([]);
  const [score, setScore] = useState(75);

  const loadHistory = async () => {
    if (!user) return;
    const since = new Date();
    since.setDate(since.getDate() - 6);
    const { data } = await supabase
      .from("mood_logs")
      .select("score, created_at")
      .eq("user_id", user.id)
      .gte("created_at", since.toISOString())
      .order("created_at");

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dayLabel = days[(d.getDay() + 6) % 7];
      const dayLogs = (data ?? []).filter((m: any) => {
        const md = new Date(m.created_at);
        return md.toDateString() === d.toDateString();
      });
      const avg = dayLogs.length
        ? dayLogs.reduce((s: number, m: any) => s + m.score, 0) / dayLogs.length
        : null;
      return { day: dayLabel, value: avg };
    });
    setWeekMoods(week);

    const valid = week.filter((w) => w.value !== null) as { value: number }[];
    if (valid.length) {
      const avg = valid.reduce((s, w) => s + w.value, 0) / valid.length;
      setScore(Math.round((avg / 5) * 100));
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("recovery_mode")
      .eq("user_id", user.id)
      .maybeSingle();
    setRecovery(!!profile?.recovery_mode);
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  const handleMoodSelect = async (m: typeof moods[number]) => {
    if (!user) return;
    setSelectedMood(m.value);
    const stressed = m.value <= 2;
    setRecovery(stressed);

    await supabase.from("mood_logs").insert({
      user_id: user.id,
      mood: m.label,
      score: m.value,
    });
    await supabase
      .from("profiles")
      .update({ recovery_mode: stressed })
      .eq("user_id", user.id);

    toast.success(`Logged: ${m.label} ${m.emoji}`);
    if (stressed) toast("Recovery Mode activated 🧘", { description: "Lighter plan + breathing recommended" });
    loadHistory();
  };

  const dismissRecovery = async () => {
    if (!user) return;
    setRecovery(false);
    await supabase.from("profiles").update({ recovery_mode: false }).eq("user_id", user.id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Wellness Center</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track your mood and manage stress levels</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-card p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-card-foreground">How are you feeling right now?</h2>
        <div className="mt-5 flex justify-between gap-2">
          {moods.map((mood) => (
            <button
              key={mood.value}
              onClick={() => handleMoodSelect(mood)}
              className={`flex flex-1 flex-col items-center gap-2 rounded-xl p-4 transition-all ${
                selectedMood === mood.value
                  ? "bg-accent ring-2 ring-primary shadow-soft"
                  : "hover:bg-accent/50"
              }`}
            >
              <span className="text-3xl">{mood.emoji}</span>
              <span className="text-xs font-medium text-muted-foreground">{mood.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {recovery && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-2xl gradient-warm p-6"
          >
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-streak-foreground" />
              <span className="font-display text-sm font-bold text-streak-foreground">Recovery Mode Activated</span>
            </div>
            <p className="mt-2 text-sm text-streak-foreground/80">
              We've detected stress. Try a breathing exercise, drop the heaviest task today, and chat with the Companion if you need to talk.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => toast.success("Starting Box Breathing — inhale 4 · hold 4 · exhale 4 · hold 4")}
                className="rounded-lg bg-card px-4 py-2 text-xs font-semibold text-card-foreground shadow-card transition hover:shadow-soft"
              >
                Start Breathing
              </button>
              <button
                onClick={dismissRecovery}
                className="rounded-lg px-4 py-2 text-xs font-medium text-streak-foreground/70 underline-offset-2 hover:underline"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl bg-card p-6 shadow-card">
          <h2 className="mb-4 font-display text-lg font-semibold text-card-foreground">This Week's Mood</h2>
          <div className="flex items-end justify-between gap-3" style={{ height: 140 }}>
            {weekMoods.map((item, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                {item.value !== null ? (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(item.value / 5) * 100}%` }}
                    transition={{ delay: 0.2 + i * 0.05, type: "spring", stiffness: 200 }}
                    className={`w-full rounded-lg ${item.value >= 4 ? "gradient-wellness" : item.value >= 3 ? "bg-secondary" : "gradient-warm"}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-border" />
                  </div>
                )}
                <span className="text-[10px] text-muted-foreground">{item.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex flex-col items-center justify-center rounded-2xl bg-card p-6 shadow-card">
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--secondary)" strokeWidth="8" />
              <motion.circle
                cx="60" cy="60" r="52" fill="none"
                stroke="var(--primary)" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - score / 100) }}
                transition={{ delay: 0.4, duration: 1, ease: "easeOut" }}
              />
            </svg>
            <div className="text-center">
              <p className="font-display text-3xl font-bold text-card-foreground">{score}</p>
              <p className="text-[10px] text-muted-foreground">out of 100</p>
            </div>
          </div>
          <p className="mt-4 font-display text-sm font-semibold text-card-foreground">Wellness Score</p>
          <p className="mt-1 text-xs text-muted-foreground">Based on this week's mood logs</p>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Relaxation Exercises</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {exercises.map((ex, i) => (
            <button
              key={i}
              onClick={() => toast.success(`Starting: ${ex.title}`)}
              className="flex items-center gap-4 rounded-2xl bg-card p-4 text-left shadow-card transition-all hover:shadow-soft"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl gradient-calm">
                <ex.icon className="h-5 w-5 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-card-foreground">{ex.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{ex.description}</p>
              </div>
              <span className="ml-auto shrink-0 text-[10px] font-medium text-muted-foreground">{ex.duration}</span>
            </button>
          ))}
        </div>
      </motion.div>

      <div className="rounded-2xl bg-card p-6 text-center shadow-card">
        <Heart className="mx-auto h-6 w-6 text-primary" />
        <p className="mt-2 text-sm text-muted-foreground">
          Need to talk? Open the <strong className="text-foreground">AI Chat</strong> — Grok will listen and respond warmly.
        </p>
      </div>
    </div>
  );
}
