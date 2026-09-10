import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Clock, CheckCircle2, Circle, Sparkles, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../integrations/supabase/AuthContext";

interface Task {
  id: string;
  subject: string;
  topic: string;
  scheduled_date: string;
  scheduled_time: string | null;
  duration_minutes: number;
  status: "pending" | "done" | "missed";
  priority: number;
}

const subjectColors: Record<string, string> = {
  Mathematics: "bg-chart-1/15 text-chart-1",
  Physics: "bg-chart-2/15 text-chart-2",
  "Computer Science": "bg-chart-4/15 text-chart-4",
  English: "bg-chart-5/15 text-chart-5",
  Chemistry: "bg-chart-3/15 text-chart-3",
};

export function StudyPlanner() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGen, setShowGen] = useState(false);
  const [gen, setGen] = useState({ subjects: "", topics: "", examDate: "", dailyHours: "3", weakTopics: "" });
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("study_plans")
      .select("*")
      .eq("user_id", user.id)
      .order("scheduled_date")
      .order("scheduled_time");
    setTasks((data ?? []) as Task[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [user]);

  const toggle = async (t: Task) => {
    const next = t.status === "done" ? "pending" : "done";
    setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, status: next } : x)));
    await supabase.from("study_plans").update({ status: next }).eq("id", t.id);

    if (next === "done" && user) {
      // +20 XP
      const { data: xp } = await supabase
        .from("xp_progress")
        .select("xp_points, current_streak, level")
        .eq("user_id", user.id)
        .maybeSingle();
      if (xp) {
        const newXp = (xp.xp_points ?? 0) + 20;
        await supabase
          .from("xp_progress")
          .update({
            xp_points: newXp,
            level: Math.floor(newXp / 500) + 1,
            current_streak: (xp.current_streak ?? 0) + 1,
            last_activity_date: new Date().toISOString().slice(0, 10),
          })
          .eq("user_id", user.id);
        toast.success("+20 XP! 🎉");
      }
    }
  };

  const generatePlan = async () => {
    if (!user) return;
    if (!gen.subjects.trim() || !gen.examDate) {
      toast.error("Fill in subjects and exam date");
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("study-plan", {
        body: gen,
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const rows = (data.tasks ?? []).map((t: any) => ({
        user_id: user.id,
        subject: t.subject,
        topic: t.topic,
        scheduled_date: t.scheduled_date,
        scheduled_time: t.scheduled_time,
        duration_minutes: t.duration_minutes,
        priority: t.priority,
        status: "pending",
      }));

      if (rows.length) {
        const { error: insErr } = await supabase.from("study_plans").insert(rows);
        if (insErr) throw insErr;
      }
      toast.success(`Generated ${rows.length} study sessions ✨`);
      setShowGen(false);
      load();
    } catch (e: any) {
      toast.error(e?.message ?? "Plan generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter((t) => t.scheduled_date === today);
  const upcoming = tasks.filter((t) => t.scheduled_date > today);
  const done = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length || 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Study Planner</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {done}/{tasks.length} tasks completed · powered by Gemini
          </p>
        </div>
        <button
          onClick={() => setShowGen(true)}
          className="flex items-center gap-2 rounded-xl gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-soft transition hover:opacity-95"
        >
          <Sparkles className="h-4 w-4" /> Generate Plan
        </button>
      </div>

      <div className="rounded-2xl bg-card p-5 shadow-card">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Overall Progress</span>
          <span className="font-semibold text-card-foreground">{Math.round((done / total) * 100)}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(done / total) * 100}%` }}
            transition={{ duration: 0.8 }}
            className="h-full rounded-full gradient-primary"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl bg-card p-12 text-center shadow-card">
          <Sparkles className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 font-display text-lg font-semibold text-card-foreground">No plan yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tell us about your subjects and exam date — Gemini will build your plan.
          </p>
          <button
            onClick={() => setShowGen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Sparkles className="h-4 w-4" /> Generate my plan
          </button>
        </div>
      ) : (
        <>
          <Section title="Today" tasks={todayTasks} subjectColors={subjectColors} onToggle={toggle} />
          <Section title="Upcoming" tasks={upcoming.slice(0, 10)} subjectColors={subjectColors} onToggle={toggle} />
        </>
      )}

      {showGen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-card p-6 shadow-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">AI Study Plan</h2>
              <button onClick={() => setShowGen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <Field label="Subjects (comma separated)">
                <input
                  value={gen.subjects}
                  onChange={(e) => setGen({ ...gen, subjects: e.target.value })}
                  placeholder="Math, Physics, Chemistry"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 outline-none focus:border-primary"
                />
              </Field>
              <Field label="Topics to cover">
                <textarea
                  value={gen.topics}
                  onChange={(e) => setGen({ ...gen, topics: e.target.value })}
                  rows={2}
                  placeholder="Linear algebra, Wave optics, Organic chemistry…"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 outline-none focus:border-primary"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Exam date">
                  <input
                    type="date"
                    value={gen.examDate}
                    onChange={(e) => setGen({ ...gen, examDate: e.target.value })}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 outline-none focus:border-primary"
                  />
                </Field>
                <Field label="Daily hours">
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={gen.dailyHours}
                    onChange={(e) => setGen({ ...gen, dailyHours: e.target.value })}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 outline-none focus:border-primary"
                  />
                </Field>
              </div>
              <Field label="Weak topics (optional)">
                <input
                  value={gen.weakTopics}
                  onChange={(e) => setGen({ ...gen, weakTopics: e.target.value })}
                  placeholder="Eigenvalues, Aldehydes…"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 outline-none focus:border-primary"
                />
              </Field>
            </div>
            <button
              onClick={generatePlan}
              disabled={generating}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {generating ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating…</> : <><Sparkles className="h-4 w-4" /> Generate</>}
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function Section({
  title,
  tasks,
  subjectColors,
  onToggle,
}: {
  title: string;
  tasks: Task[];
  subjectColors: Record<string, string>;
  onToggle: (t: Task) => void;
}) {
  if (tasks.length === 0) return null;
  return (
    <div>
      <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      <motion.div
        initial="initial"
        animate="animate"
        transition={{ staggerChildren: 0.05 }}
        className="space-y-3"
      >
        {tasks.map((task) => (
          <motion.div
            key={task.id}
            variants={{ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } }}
            className={`flex items-center gap-4 rounded-2xl bg-card p-4 shadow-card transition ${
              task.status === "done" ? "opacity-60" : ""
            }`}
          >
            <button onClick={() => onToggle(task)} className="shrink-0">
              {task.status === "done" ? (
                <CheckCircle2 className="h-5 w-5 text-success" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                    subjectColors[task.subject] ?? "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {task.subject}
                </span>
                <span className="text-[10px] text-muted-foreground">{task.scheduled_date}</span>
              </div>
              <p className={`mt-1 text-sm font-medium ${task.status === "done" ? "line-through text-muted-foreground" : "text-card-foreground"}`}>
                {task.topic}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {task.duration_minutes}m
              </span>
              {task.scheduled_time && <span>{task.scheduled_time}</span>}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
