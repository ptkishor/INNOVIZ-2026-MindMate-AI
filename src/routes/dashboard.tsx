import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { StatsRow, TodaySchedule, MoodTracker, WeeklyProgress, RecoveryBanner, useDashboardData } from "../components/DashboardWidgets";
import { useAuth } from "../integrations/supabase/AuthContext";
import { supabase } from "../integrations/supabase/client";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "MindMate AI — Smart Study & Wellness Platform" },
      { name: "description", content: "AI-powered student platform combining personalized study plans (Gemini) with mental wellness support (Grok)." },
      { property: "og:title", content: "MindMate AI — Smart Study & Wellness Platform" },
      { property: "og:description", content: "Study smarter, feel better." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const { stats, todayTasks, weekData, toggleTask, refresh } = useDashboardData();
  const [name, setName] = useState("Student");

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("name").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data?.name) setName(data.name.split(" ")[0]);
    });
  }, [user]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          {greeting}, {name} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Here's your daily overview</p>
      </div>
      <RecoveryBanner recovery={stats.recovery} />
      <StatsRow stats={stats} />
      <div className="grid gap-6 lg:grid-cols-2">
        <TodaySchedule tasks={todayTasks} onToggle={toggleTask} />
        <div className="space-y-6">
          <MoodTracker onLogged={refresh} />
          <WeeklyProgress data={weekData} />
        </div>
      </div>
    </div>
  );
}
