import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpen, Brain, Flame, Heart, Target, TrendingUp, Zap, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../integrations/supabase/AuthContext";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

interface Stats {
  streak: number;
  xp: number;
  level: number;
  todayDone: number;
  todayTotal: number;
  wellnessScore: number;
  recovery: boolean;
}

function StatCard({ icon: Icon, label, value, subtitle, gradient }: {
  icon: React.ElementType;
  label: string;
  value: string;
  subtitle: string;
  gradient: string;
}) {
  return (
    <motion.div variants={fadeUp} className="rounded-2xl bg-card p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-2xl font-bold text-card-foreground">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${gradient}`}>
          <Icon className="h-5 w-5 text-primary-foreground" />
        </div>
      </div>
    </motion.div>
  );
}

export function StatsRow({ stats }: { stats: Stats }) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      transition={{ staggerChildren: 0.08 }}
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      <StatCard icon={Flame} label="Study Streak" value={`${stats.streak} days`} subtitle="Keep it going!" gradient="gradient-warm" />
      <StatCard icon={Target} label="Today" value={`${stats.todayDone}/${stats.todayTotal}`} subtitle={`${stats.todayTotal ? Math.round((stats.todayDone / stats.todayTotal) * 100) : 0}% done`} gradient="gradient-primary" />
      <StatCard icon={Heart} label="Wellness" value={`${stats.wellnessScore}%`} subtitle={stats.recovery ? "Recovery mode" : "Feeling good"} gradient="gradient-wellness" />
      <StatCard icon={Zap} label="XP Points" value={stats.xp.toLocaleString()} subtitle={`Level ${stats.level} Scholar`} gradient="gradient-primary" />
    </motion.div>
  );
}

export function TodaySchedule({ tasks, onToggle }: {
  tasks: { id: string; subject: string; topic: string; scheduled_time: string | null; status: string }[];
  onToggle: (id: string, status: string) => void;
}) {
  return (
    <motion.div variants={fadeUp} initial="initial" animate="animate" transition={{ delay: 0.3 }} className="rounded-2xl bg-card p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-card-foreground">Today's Schedule</h2>
        <span className="text-xs text-muted-foreground">{tasks.length} sessions</span>
      </div>
      {tasks.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-muted-foreground">No sessions scheduled for today.</p>
          <Link to="/study-planner" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
            Generate a plan →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.slice(0, 5).map((task) => (
            <button
              key={task.id}
              onClick={() => onToggle(task.id, task.status)}
              className={`flex w-full items-center gap-4 rounded-xl p-3 text-left transition-colors ${
                task.status === "done" ? "opacity-60" : "hover:bg-accent/50"
              }`}
            >
              <span className="w-12 text-xs font-medium text-muted-foreground">{task.scheduled_time ?? "—"}</span>
              <div className={`h-2 w-2 rounded-full ${task.status === "done" ? "bg-success" : "bg-primary"}`} />
              <div className="flex-1">
                <p className="text-sm font-medium text-card-foreground">{task.subject}</p>
                <p className="text-xs text-muted-foreground">{task.topic}</p>
              </div>
              {task.status === "done" && <span className="text-xs text-success">✓</span>}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

const moodOptions = [
  { emoji: "😊", label: "Great", value: 5 },
  { emoji: "🙂", label: "Good", value: 4 },
  { emoji: "😐", label: "Okay", value: 3 },
  { emoji: "😔", label: "Low", value: 2 },
  { emoji: "😰", label: "Stressed", value: 1 },
];

export function MoodTracker({ onLogged }: { onLogged: () => void }) {
  const { user } = useAuth();

  const log = async (m: typeof moodOptions[number]) => {
    if (!user) return;
    await supabase.from("mood_logs").insert({
      user_id: user.id,
      mood: m.label,
      score: m.value,
    });
    if (m.value <= 2) {
      await supabase.from("profiles").update({ recovery_mode: true }).eq("user_id", user.id);
      toast("Recovery Mode activated 🧘", { description: "Switching to a lighter plan" });
    }
    toast.success(`Mood logged: ${m.label}`);
    onLogged();
  };

  return (
    <motion.div variants={fadeUp} initial="initial" animate="animate" transition={{ delay: 0.4 }} className="rounded-2xl bg-card p-6 shadow-card">
      <h2 className="font-display text-lg font-semibold text-card-foreground">How are you feeling?</h2>
      <p className="mt-1 text-xs text-muted-foreground">Helps us tune your plan</p>
      <div className="mt-5 flex justify-between">
        {moodOptions.map((m) => (
          <button
            key={m.label}
            onClick={() => log(m)}
            className="group flex flex-col items-center gap-2 rounded-xl p-3 transition-all hover:bg-accent"
          >
            <span className="text-2xl transition-transform group-hover:scale-110">{m.emoji}</span>
            <span className="text-[10px] font-medium text-muted-foreground">{m.label}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export function WeeklyProgress({ data }: { data: number[] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayIdx = (new Date().getDay() + 6) % 7;
  return (
    <motion.div variants={fadeUp} initial="initial" animate="animate" transition={{ delay: 0.5 }} className="rounded-2xl bg-card p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-card-foreground">Weekly Progress</h2>
        <div className="flex items-center gap-1 text-xs text-success">
          <TrendingUp className="h-3 w-3" />
        </div>
      </div>
      <div className="flex items-end justify-between gap-2" style={{ height: 120 }}>
        {data.map((val, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(5, val)}%` }}
              transition={{ delay: 0.5 + i * 0.05, type: "spring", stiffness: 200, damping: 20 }}
              className={`w-full rounded-lg ${i === todayIdx ? "gradient-primary" : "bg-secondary"}`}
            />
            <span className="text-[10px] text-muted-foreground">{days[i]}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function RecoveryBanner({ recovery }: { recovery: boolean }) {
  if (recovery) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-2xl gradient-warm p-6">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-streak-foreground" />
          <span className="text-sm font-semibold text-streak-foreground">Recovery Mode Active</span>
        </div>
        <p className="mt-2 font-display text-lg font-bold text-streak-foreground">Take it slow today 🧘</p>
        <p className="mt-1 text-sm text-streak-foreground/80">
          Lighter plan + breathing exercises recommended. Open AI Chat to talk it out.
        </p>
        <Link
          to="/chat"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-card px-3 py-1.5 text-xs font-semibold text-card-foreground shadow-card hover:shadow-soft"
        >
          <MessageCircle className="h-3 w-3" /> Talk to Companion
        </Link>
      </motion.div>
    );
  }
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-2xl gradient-wellness p-6">
      <div className="flex items-center gap-2">
        <Brain className="h-5 w-5 text-primary-foreground" />
        <span className="text-sm font-semibold text-primary-foreground">AI Insight</span>
      </div>
      <p className="mt-2 font-display text-lg font-bold text-primary-foreground">You're doing great! 🎉</p>
      <p className="mt-1 text-sm text-primary-foreground/80">
        Keep the momentum — your AI tutor and companion are one tap away.
      </p>
      <Link
        to="/chat"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-card px-3 py-1.5 text-xs font-semibold text-card-foreground shadow-card hover:shadow-soft"
      >
        <BookOpen className="h-3 w-3" /> Ask AI tutor
      </Link>
    </motion.div>
  );
}

// Composite hook for dashboard data
export function useDashboardData() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    streak: 0, xp: 0, level: 1,
    todayDone: 0, todayTotal: 0,
    wellnessScore: 75, recovery: false,
  });
  const [todayTasks, setTodayTasks] = useState<any[]>([]);
  const [weekData, setWeekData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().slice(0, 10);

    Promise.all([
      supabase.from("xp_progress").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("study_plans").select("*").eq("user_id", user.id).eq("scheduled_date", today),
      supabase.from("profiles").select("recovery_mode").eq("user_id", user.id).maybeSingle(),
      supabase.from("mood_logs").select("score, created_at").eq("user_id", user.id).gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()),
      supabase.from("study_plans").select("scheduled_date, status").eq("user_id", user.id).gte("scheduled_date", new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)),
    ]).then(([xpRes, todayRes, profRes, moodRes, weekRes]) => {
      const xp = xpRes.data;
      const today = todayRes.data ?? [];
      const moods = moodRes.data ?? [];
      const week = weekRes.data ?? [];

      setTodayTasks(today);
      const wellness = moods.length
        ? Math.round((moods.reduce((s: number, m: any) => s + m.score, 0) / moods.length / 5) * 100)
        : 75;

      setStats({
        streak: xp?.current_streak ?? 0,
        xp: xp?.xp_points ?? 0,
        level: xp?.level ?? 1,
        todayDone: today.filter((t: any) => t.status === "done").length,
        todayTotal: today.length,
        wellnessScore: wellness,
        recovery: !!profRes.data?.recovery_mode,
      });

      // Week chart: % done per day
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toISOString().slice(0, 10);
      });
      const weekPct = days.map((d) => {
        const dayTasks = week.filter((t: any) => t.scheduled_date === d);
        if (!dayTasks.length) return 0;
        return Math.round((dayTasks.filter((t: any) => t.status === "done").length / dayTasks.length) * 100);
      });
      setWeekData(weekPct);
    });
  }, [user, refresh]);

  const toggleTask = async (id: string, status: string) => {
    const next = status === "done" ? "pending" : "done";
    await supabase.from("study_plans").update({ status: next }).eq("id", id);
    if (next === "done" && user) {
      const { data: xp } = await supabase.from("xp_progress").select("xp_points").eq("user_id", user.id).maybeSingle();
      const newXp = (xp?.xp_points ?? 0) + 20;
      await supabase.from("xp_progress").update({
        xp_points: newXp,
        level: Math.floor(newXp / 500) + 1,
      }).eq("user_id", user.id);
      toast.success("+20 XP! 🎉");
    }
    setRefresh((r) => r + 1);
  };

  return { stats, todayTasks, weekData, toggleTask, refresh: () => setRefresh((r) => r + 1) };
}
