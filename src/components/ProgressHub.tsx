import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Star, Zap, Target, Medal, BookOpen, Brain } from "lucide-react";
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../integrations/supabase/AuthContext";

const subjects = [
  { name: "Mathematics", color: "gradient-primary" },
  { name: "Physics", color: "gradient-wellness" },
  { name: "Computer Science", color: "gradient-primary" },
  { name: "English", color: "gradient-warm" },
  { name: "Chemistry", color: "gradient-wellness" },
];

export function ProgressHub() {
  const { user } = useAuth();
  const [xp, setXp] = useState({ xp_points: 0, current_streak: 0, longest_streak: 0, level: 1 });
  const [subjectProgress, setSubjectProgress] = useState<{ name: string; progress: number; color: string }[]>([]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("xp_progress").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("study_plans").select("subject, status").eq("user_id", user.id),
    ]).then(([xpRes, plansRes]) => {
      if (xpRes.data) setXp(xpRes.data);
      const plans = plansRes.data ?? [];
      setSubjectProgress(
        subjects.map((s) => {
          const items = plans.filter((p: any) => p.subject === s.name);
          const done = items.filter((p: any) => p.status === "done").length;
          return { ...s, progress: items.length ? Math.round((done / items.length) * 100) : 0 };
        })
      );
    });
  }, [user]);

  const nextLevel = xp.level * 500;
  const progressToNext = Math.min(100, ((xp.xp_points % 500) / 500) * 100);

  const badges = [
    { icon: Flame, label: "7-Day Streak", earned: xp.current_streak >= 7 },
    { icon: Star, label: "First 100 XP", earned: xp.xp_points >= 100 },
    { icon: BookOpen, label: "500 XP", earned: xp.xp_points >= 500 },
    { icon: Brain, label: "Level 5", earned: xp.level >= 5 },
    { icon: Medal, label: "30-Day Streak", earned: xp.current_streak >= 30 },
    { icon: Target, label: "1000 XP", earned: xp.xp_points >= 1000 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Progress Hub</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track XP, streaks, and badges</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl gradient-primary p-6">
        <div className="flex items-center gap-2 text-primary-foreground/80">
          <Zap className="h-4 w-4" />
          <span className="text-sm font-medium">Total XP</span>
        </div>
        <p className="mt-1 font-display text-4xl font-bold text-primary-foreground">{xp.xp_points.toLocaleString()}</p>
        <p className="mt-1 text-sm text-primary-foreground/80">Level {xp.level} Scholar · {nextLevel - xp.xp_points} XP to next level</p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-primary-foreground/20">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressToNext}%` }} transition={{ duration: 0.8 }} className="h-full bg-primary-foreground" />
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-5 shadow-card">
          <div className="flex items-center gap-2 text-streak-foreground">
            <Flame className="h-5 w-5" />
            <span className="text-sm font-medium text-muted-foreground">Current Streak</span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-card-foreground">{xp.current_streak} <span className="text-base font-normal text-muted-foreground">days</span></p>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-card">
          <div className="flex items-center gap-2">
            <Medal className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Longest Streak</span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-card-foreground">{xp.longest_streak} <span className="text-base font-normal text-muted-foreground">days</span></p>
        </div>
      </div>

      <div className="rounded-2xl bg-card p-6 shadow-card">
        <h2 className="mb-4 font-display text-lg font-semibold text-card-foreground">Badges</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {badges.map((b, i) => (
            <div key={i} className={`flex flex-col items-center gap-2 rounded-xl p-3 text-center ${b.earned ? "bg-accent" : "opacity-40"}`}>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${b.earned ? "gradient-primary" : "bg-secondary"}`}>
                <b.icon className={`h-5 w-5 ${b.earned ? "text-primary-foreground" : "text-muted-foreground"}`} />
              </div>
              <span className="text-[10px] font-medium text-muted-foreground">{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-card p-6 shadow-card">
        <h2 className="mb-4 font-display text-lg font-semibold text-card-foreground">Subject Progress</h2>
        <div className="space-y-4">
          {subjectProgress.map((s) => (
            <div key={s.name}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-card-foreground">{s.name}</span>
                <span className="text-muted-foreground">{s.progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div initial={{ width: 0 }} animate={{ width: `${s.progress}%` }} transition={{ duration: 0.6 }} className={`h-full rounded-full ${s.color}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
